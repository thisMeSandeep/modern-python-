"""Runs learner code and exercise tests.

The same file runs in two places: inside Pyodide in the browser, and in normal
CPython when `pnpm validate:content` checks the content.
"""

import ast
import contextlib
import importlib
import inspect
import io
import linecache
import os
import re
import shutil
import sys
import traceback
import types
from pathlib import Path

FILENAME = "main.py"
FILE_MARK = re.compile(r"^# file: (\S+)\n", re.MULTILINE)


def start_clean(folder):
    """Empty the working folder, and forget modules that were imported from it."""
    # The current folder cannot be deleted, so leave it first.
    os.chdir("/")
    shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(folder, exist_ok=True)
    os.chdir(folder)
    sys.path[:] = [folder] + [path for path in sys.path if path != folder]
    for name, module in list(sys.modules.items()):
        places = [getattr(module, "__file__", None), *(getattr(module, "__path__", None) or [])]
        if name != "__main__" and any(str(place).startswith(folder) for place in places):
            del sys.modules[name]
    importlib.invalidate_caches()


def write_files(code):
    """Split a program that starts with "# file: name" into files. Returns main.py."""
    if not FILE_MARK.match(code):
        return code
    _, *parts = FILE_MARK.split(code)
    files = dict(zip(parts[::2], parts[1::2]))
    main = files.pop(FILENAME, "")
    for name, text in files.items():
        path = Path(name)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text.rstrip() + "\n", encoding="utf-8")
        # As in a new process, the learner's file wins over a loaded standard module.
        sys.modules.pop(path.parts[0].removesuffix(".py"), None)
    importlib.invalidate_caches()
    return main


async def execute(code):
    """Run code as a fresh __main__ module and return the module."""
    code = write_files(code)
    module = types.ModuleType("__main__")
    module.__file__ = FILENAME
    sys.modules["__main__"] = module
    # Lets tracebacks show the source line.
    linecache.cache[FILENAME] = (len(code), None, code.splitlines(True), FILENAME)
    flags = ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
    compiled = compile(code, FILENAME, "exec", flags=flags, dont_inherit=True)
    result = eval(compiled, module.__dict__)
    if inspect.iscoroutine(result):
        await result
    return module


def format_error(error):
    """Format a traceback without the frames that belong to this runner."""
    tb = error.__traceback__
    while tb and tb.tb_frame.f_code.co_filename != FILENAME:
        tb = tb.tb_next
    # A syntax error, or an error raised by the runner, has no learner frame.
    text = "".join(traceback.format_exception(type(error), error, tb))
    return text.replace(os.getcwd() + os.sep, "")


async def run_program(code, folder=None):
    """Run a program. Returns "ok", "error" or "stopped". `folder` is emptied first."""
    if folder:
        start_clean(folder)
    try:
        await execute(code)
    except KeyboardInterrupt:
        return "stopped"
    except SystemExit as error:
        if error.code is None or isinstance(error.code, int):
            return "error" if error.code else "ok"
        print(error.code, file=sys.stderr)
        return "error"
    except BaseException as error:
        print(format_error(error), end="", file=sys.stderr)
        return "error"
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
    return "ok"


def same_output(actual, expected):
    """Compare text, ignoring spaces at line ends and blank lines at the end."""

    def clean(text):
        return [line.rstrip() for line in text.rstrip().splitlines()]

    return clean(actual) == clean(expected)


@contextlib.contextmanager
def captured_io(stdin=""):
    output = io.StringIO()
    old_stdin, sys.stdin = sys.stdin, io.StringIO(stdin)
    try:
        with contextlib.redirect_stdout(output):
            yield output
    finally:
        sys.stdin = old_stdin


async def evaluate(expression, namespace):
    flags = ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
    value = eval(compile(expression, "<test>", "eval", flags=flags), namespace)
    return await value if inspect.iscoroutine(value) else value


async def run_test(code, test):
    """Run one test against a fresh copy of the learner's program."""
    result = {"name": test["name"], "passed": False}
    with captured_io(test.get("stdin", "")) as output:
        namespace = (await execute(code)).__dict__

        if "stdout" in test:
            result["expected"] = test["stdout"].rstrip()
            result["actual"] = output.getvalue().rstrip()
            result["passed"] = same_output(output.getvalue(), test["stdout"])

        elif "raises" in test:
            result["expected"] = f"{test['call']} raises {test['raises']}"
            try:
                value = await evaluate(test["call"], namespace)
                result["actual"] = f"returned {value!r}"
            except Exception as error:
                names = [cls.__name__ for cls in type(error).__mro__]
                result["actual"] = f"raised {type(error).__name__}: {error}"
                result["passed"] = test["raises"] in names

        elif "call" in test:
            # Evaluated first, so a call cannot change the expected value.
            expected = await evaluate(test["expected"], dict(namespace))
            actual = await evaluate(test["call"], namespace)
            result["call"] = test["call"]
            result["expected"] = repr(expected)
            result["actual"] = repr(actual)
            # True == 1 in Python, but a learner should not mix them up.
            same_kind = isinstance(actual, bool) == isinstance(expected, bool)
            result["passed"] = bool(actual == expected) and same_kind

        else:
            try:
                exec(compile(test["code"], "<test>", "exec"), namespace)
                result["passed"] = True
            except AssertionError as error:
                result["actual"] = str(error) or "The check did not pass."
    return result


async def run_tests(code, tests, folder=None):
    """Run all tests and return a list of plain dictionaries. Each starts in an empty folder."""
    results = []
    for test in tests:
        if folder:
            start_clean(folder)
        try:
            results.append(await run_test(code, test))
        except KeyboardInterrupt:
            raise
        except BaseException as error:
            results.append(
                {"name": test["name"], "passed": False, "error": format_error(error)}
            )
    return results


def use_blocking_sleep(block):
    """Replace time.sleep in the browser. `block` pauses the worker for some milliseconds.

    Pyodide's own version switches to its event loop. Stop then interrupts Pyodide
    instead of the learner's program, and the run never ends.
    """
    import time

    def sleep(seconds, /):
        if seconds < 0:
            raise ValueError("sleep length must be non-negative")
        end = time.monotonic() + seconds
        # `block` reacts to Stop after each short step.
        while (remaining := end - time.monotonic()) > 0:
            block(min(remaining * 1000, 50))

    time.sleep = sleep


def take_figures():
    """Return open Matplotlib figures as base64 PNG images, then close them."""
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return []
    import base64

    images = []
    for number in plt.get_fignums():
        buffer = io.BytesIO()
        plt.figure(number).savefig(buffer, format="png", bbox_inches="tight")
        images.append(base64.b64encode(buffer.getvalue()).decode("ascii"))
    plt.close("all")
    return images
