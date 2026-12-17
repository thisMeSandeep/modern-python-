"""Checks the jobs sent by validate-content.mjs. Each job runs in its own process."""

import asyncio
import json
import os
import signal
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RUNNER_DIR = Path(__file__).parent.parent / "src" / "python"
sys.path.insert(0, str(RUNNER_DIR))
import runner  # noqa: E402

TIMEOUT = 30
STARTER_TIMEOUT = 3


def echo_input():
    """Make input() show the typed line, as a terminal does."""
    import builtins

    def read(prompt=""):
        print(prompt, end="")
        line = sys.stdin.readline()
        if not line:
            raise EOFError("EOF when reading a line")
        print(line.rstrip("\n"))
        return line.rstrip("\n")

    builtins.input = read


def child():
    """Runs one job. The program's input is the real standard input."""
    job = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    if job["kind"] == "program":
        echo_input()
        outcome = asyncio.run(runner.run_program(job["code"], os.getcwd()))
        sys.exit(0 if outcome == "ok" else 1)
    solution = asyncio.run(runner.run_tests(job["code"], job["tests"], os.getcwd()))

    def report(starter):
        print(json.dumps({"solution": solution, "starter": starter}), file=sys.__stdout__, flush=True)

    def endless(*_):
        """A starter may contain an endless loop on purpose. That counts as failing."""
        report([{"passed": False}])
        os._exit(0)

    signal.signal(signal.SIGALRM, endless)
    signal.alarm(STARTER_TIMEOUT)
    starter = asyncio.run(runner.run_tests(job["starter"], job["tests"], os.getcwd()))
    signal.alarm(0)
    report(starter)


def check(job):
    """Return a description of the problem, or None."""
    if job["kind"] == "syntax":
        try:
            compile(job["code"], job["where"], "exec")
        except SyntaxError as error:
            return f"{job['where']}: {error}"
        return None

    with tempfile.TemporaryDirectory() as folder:
        job_file = Path(folder, "job.json")
        job_file.write_text(json.dumps(job), encoding="utf-8")
        work = Path(folder, "work")
        work.mkdir()
        try:
            process = subprocess.run(
                [sys.executable, __file__, "--child", str(job_file)],
                input=job.get("stdin", ""),
                capture_output=True,
                encoding="utf-8",
                cwd=work,
                timeout=TIMEOUT,
                env={**os.environ, "PYTHON_COLORS": "0", "PYTHONUTF8": "1", "MPLBACKEND": "agg"},
            )
        except subprocess.TimeoutExpired:
            return f"{job['where']}: did not finish in {TIMEOUT} seconds"

    if job["kind"] == "program":
        return check_program(job, process)
    if process.returncode:
        return f"{job['where']}: {process.stderr}"
    results = json.loads(process.stdout.splitlines()[-1])
    failed = [test for test in results["solution"] if not test["passed"]]
    if failed:
        return f"{job['where']}: the solution fails\n{json.dumps(failed, indent=2)}"
    if all(test["passed"] for test in results["starter"]):
        return f"{job['where']}: the starter code already passes all tests"
    return None


def check_program(job, process):
    actual = process.stdout
    error_line = (process.stderr.strip().splitlines() or [""])[-1]
    if job["raises"]:
        if error_line.split(":")[0].split(".")[-1] != job["raises"]:
            return f"{job['where']}: expected {job['raises']}, got {error_line or 'no error'}"
        actual += error_line
    elif process.returncode:
        return f"{job['where']}: failed\n{process.stderr}"
    if not runner.same_output(actual, job["output"]):
        return (
            f"{job['where']}: the output is different\n"
            f"--- written ---\n{job['output'].rstrip()}\n--- real ---\n{actual.rstrip()}"
        )
    return None


if __name__ == "__main__":
    if sys.argv[1:2] == ["--child"]:
        child()
    else:
        jobs = json.load(sys.stdin)
        with ThreadPoolExecutor() as pool:
            print(json.dumps([problem for problem in pool.map(check, jobs) if problem]))
