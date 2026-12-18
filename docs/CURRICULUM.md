# Curriculum: Complete Python Learning Platform

This document is step 1 and step 2 of the execution plan in `GOAL.md`. It defines the sections, chapters, learning outcomes and prerequisites. It also records the review decisions (duplication, additions, exclusions) and a first proposal for chapter IDs and URLs.

## 1. How to Read This Document

- **Section:** A major area. There are 21 sections.
- **Chapter:** One topic inside a section. Each chapter has a stable slug.
- **Concepts:** The ideas taught in the chapter. These become the `concepts` entries in the content schema, and they are the targets for search and deep links.
- **Outcome:** What the learner can do after the chapter.
- **Needs:** Prerequisite chapters. Everything in earlier sections is assumed unless a more specific dependency is listed.
- **Runs:** Where the examples can run (see section 3 below).
- **Section capstone:** A cumulative exercise set at the end of the section. It mixes concepts from several chapters.

## 2. Baseline Decisions

- **Python version:** Teach Python 3.12 as the baseline. Mark features from 3.13 and later with a version note. The browser version of Python is decided by the Pyodide release we ship, so each chapter must be checked against it. Re-verify the current stable versions when content is written.
- **Modern by default:** Use `pathlib`, f-strings, `X | None`, built-in generics (`list[int]`), `dataclasses`, `uv` and `pyproject.toml`. Older styles are mentioned only so learners can read legacy code.
- **Teach the tool and the reason:** Every chapter explains why the feature exists, when to use it and when not to.
- **Practice mix per chapter:** Aim for 6 to 10 questions. Cover at least four of these types where they fit: implement, predict the output, find and fix the bug, conceptual, real-world problem, interview question, refactor. Order them from easy to hard.

## 3. Runtime Labels

Every code example carries one label. The label tells the learner whether the Run button works in the browser.

| Label | Meaning |
|---|---|
| **Browser** | Runs fully in Pyodide. |
| **Partial** | Some examples run in the browser. Others need a local Python setup. |
| **Local** | Needs a real operating system, real threads or processes, the network, or installed tooling. Shown as code with expected output, plus a "run it locally" note. |

Local chapters are never dropped. They are written in full with static examples and recorded output.

## 4. Learning Path at a Glance

| # | Section | Level | Chapters |
|---|---|---|---|
| 1 | Getting Started | Beginner | 4 |
| 2 | Variables, Data Types and Operators | Beginner | 5 |
| 3 | Control Flow | Beginner | 3 |
| 4 | Built-in Data Structures | Beginner | 9 |
| 5 | Functions and Scope | Beginner | 5 |
| 6 | Exception Handling | Beginner | 3 |
| 7 | File Handling | Beginner | 3 |
| 8 | Modules and Packages | Beginner | 3 |
| 9 | Object-Oriented Programming | Intermediate | 8 |
| 10 | Iterators and Generators | Intermediate | 3 |
| 11 | Closures, Decorators and Context Managers | Intermediate | 3 |
| 12 | Functional Programming | Intermediate | 2 |
| 13 | Type Hints and Modern Typing | Intermediate | 3 |
| 14 | Memory Management and the Object Model | Intermediate | 2 |
| 15 | Concurrency and Asynchronous Programming | Advanced | 6 |
| 16 | Performance and Optimisation | Advanced | 4 |
| 17 | Design Patterns and Pythonic Practices | Advanced | 4 |
| 18 | Important Standard Library Modules | Intermediate | 6 |
| 19 | Environment, Dependencies and Packaging | Intermediate | 5 |
| 20 | Popular Third-Party Libraries | Intermediate | 1 |
| 21 | Interview Preparation | All levels | 6 |

Total: 21 sections and 88 chapters.

**Suggested paths for different learners**

- **Complete beginner:** Sections 1 to 9 in order. Then 10, 11 and 19.
- **Developer from another language:** Skim sections 1 to 3. Start properly at 4.6 (mutability), then 5, 9 to 14.
- **Interview revision:** Section 21 first. Use its links back to the chapters that explain each answer.
- **Typing and tooling:** Sections 13 and 19.

Sections 1 to 21 appear in teaching order. The "needs" lines in each chapter let a learner jump in anywhere.

---

## Section 1. Getting Started

*Level: Beginner. Goal: Run a Python program, understand what happens, and read the first errors.*

### 1.1 How Python Works · `how-python-works` · Browser
- **Concepts:** What Python is and where it is used; interpreter vs compiler (source to bytecode to virtual machine); CPython and other implementations; REPL vs script; how to use the playground and the Run button on this site.
- **Outcome:** Explain in simple words what happens when `python app.py` runs. Run code in the browser.
- **Needs:** None.

### 1.2 Installing Python and Running Programs · `installing-python` · Local
- **Concepts:** Installing a recent Python on Windows, macOS and Linux; the terminal basics needed for Python; `python --version`; running a script; the REPL; choosing an editor (VS Code); a short pointer to `uv` and virtual environments (full treatment in section 19).
- **Outcome:** Run a `.py` file and use the REPL on their own machine.
- **Needs:** 1.1.

### 1.3 Syntax Basics · `syntax-basics` · Browser
- **Concepts:** Statements and expressions; indentation as block structure; comments; `print()` and `input()`; case sensitivity; naming rules and PEP 8 naming style; line continuation; semicolons are not needed.
- **Quirks:** Mixing tabs and spaces; `input()` always returns a string.
- **Outcome:** Write and run a small program that reads input and prints a result.
- **Needs:** 1.1.

### 1.4 Reading Error Messages · `reading-errors` · Browser
- **Concepts:** Syntax errors vs runtime errors; reading a traceback from bottom to top; the common first errors (`SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `ZeroDivisionError`, `ValueError`); how to search for an error message. Handling errors comes in section 6.
- **Outcome:** Find the failing line and the cause from a traceback.
- **Needs:** 1.3.

**Section capstone:** Fix five broken beginner programs and write a small input-driven calculator.

---

## Section 2. Variables, Data Types and Operators

*Level: Beginner. Goal: Understand names, numbers, text, operators and truthiness.*

### 2.1 Variables and Names · `variables-and-names` · Browser
- **Concepts:** A variable is a name bound to an object (box vs label analogy); assignment; multiple assignment and swapping; dynamic typing and `type()`; constants by convention; `del`; good names.
- **Quirks:** Rebinding vs changing an object (full detail in 4.6).
- **Outcome:** Describe what `a = b` really does.
- **Needs:** 1.3.

### 2.2 Numbers and Booleans · `numbers` · Browser
- **Concepts:** `int` (arbitrary size), `float`, `bool` as a subtype of `int`; `/`, `//`, `%`, `**`; `divmod`, `round`, `abs`; underscores in literals; floating-point precision and `math.isclose`; when to use `decimal.Decimal` and `fractions.Fraction`; the `math` module basics.
- **Quirks:** `0.1 + 0.2 != 0.3`; floor division and modulo with negative numbers; banker's rounding in `round()`.
- **Outcome:** Choose between `float` and `Decimal`, and compare floats safely.
- **Needs:** 2.1.

### 2.3 Strings · `strings` · Browser
- **Concepts:** Creating strings; indexing and slicing; immutability; common methods (`split`, `join`, `strip`, `replace`, `startswith`, `find`); case, `is...` checks, `rsplit`, `partition`, `splitlines` and alignment methods; f-strings and format specifiers; raw and multi-line strings; `str` vs `bytes`; Unicode and `encode`/`decode` basics.
- **Quirks:** Strings cannot be changed in place; `+=` in loops; slicing never raises `IndexError`.
- **Outcome:** Clean, search and format text correctly.
- **Needs:** 2.1.

### 2.4 Operators and Expressions · `operators` · Browser
- **Concepts:** Arithmetic, comparison, logical operators and short-circuiting; chained comparisons; `in` and `not in`; `is` vs `==` (introduced here, explained fully in 4.6); augmented assignment; bitwise operators (short); operator precedence; the walrus operator `:=` (3.8+).
- **Quirks:** `and`/`or` return operands, not only `True`/`False`.
- **Outcome:** Read and write compound expressions without guessing precedence.
- **Needs:** 2.2, 2.3.

### 2.5 None, Truthiness and Type Conversion · `none-truthiness-conversion` · Browser
- **Concepts:** `None` and `x is None`; truthy and falsy values; `bool()`; converting with `int()`, `float()`, `str()`; failed conversions; `isinstance` vs `type`; using `or` for defaults and its risk.
- **Quirks:** `0`, `""` and `[]` are falsy, so `if not value` can hide valid input.
- **Outcome:** Write correct checks for missing and empty values.
- **Needs:** 2.4.

**Section capstone:** A bill splitter with correct rounding, a text cleaner, and five predict-the-output questions on precedence and truthiness.

---

## Section 3. Control Flow

*Level: Beginner. Goal: Make decisions and repeat work.*

### 3.1 Conditionals · `conditionals` · Browser
- **Concepts:** `if`/`elif`/`else`; conditional expression; nested conditions vs guard clauses; combining conditions; avoiding repeated comparisons.
- **Outcome:** Write flat, readable decision logic.
- **Needs:** 2.5.

### 3.2 Loops · `loops` · Browser
- **Concepts:** `for` and `while`; `range`; `break`, `continue` and loop `else`; `enumerate`, `zip`, `reversed`; infinite loops and how to avoid them; using `:=` in loops; nested loops.
- **Quirks:** Loop `else` runs when there is no `break`; changing a list while looping over it (detailed in 4.1).
- **Outcome:** Choose the right loop and avoid index-based loops without a reason.
- **Needs:** 3.1.

### 3.3 Pattern Matching · `pattern-matching` · Browser
- **Concepts:** `match`/`case` (3.10+); literal, capture, sequence, mapping and class patterns; guards; wildcard; when `if`/`elif` or a dict is simpler.
- **Quirks:** Names in a `case` capture values; they do not compare with them. Use dotted names for constants.
- **Outcome:** Parse commands and structured data with `match`.
- **Needs:** 3.1, 4.3 (dictionary basics may be previewed).

**Section capstone:** Number guessing game, FizzBuzz variants, a command parser using `match`, and a bug-fix set on loops.

---

## Section 4. Built-in Data Structures

*Level: Beginner. Goal: Use lists, tuples, dicts and sets confidently and know how objects are shared.*

### 4.1 Lists · `lists` · Browser
- **Concepts:** Creating, indexing, slicing; `append`, `extend`, `insert`, `pop`, `remove`, `clear`, `index`, `count`, `reverse`, `copy` (all list methods); `in`, `len`, `sort` vs `sorted`; nested lists; list multiplication.
- **Quirks:** `[[0]*3]*3` shares rows; modifying a list during iteration; `sort()` returns `None`.
- **Outcome:** Use lists correctly and know their cost (`insert(0, x)` is O(n)).
- **Needs:** 3.2.

### 4.2 Tuples and Unpacking · `tuples-and-unpacking` · Browser
- **Concepts:** Tuples as fixed records; single-item tuples; unpacking, starred unpacking (`a, *rest = ...`); swapping; returning multiple values; `count` and `index`; list vs tuple comparison.
- **Quirks:** A tuple of lists is not deeply immutable.
- **Outcome:** Decide between list and tuple and use unpacking fluently.
- **Needs:** 4.1.

### 4.3 Dictionaries · `dictionaries` · Browser
- **Concepts:** Key-value mapping; `get`, `setdefault`, `items`, `update`, `pop`, `popitem`, `clear`, `copy`, `fromkeys` (all dict methods); merge with `|`; insertion order (guaranteed since 3.7); hashable keys; iterating; dict views; nested dicts.
- **Quirks:** `KeyError`; changing a dict while iterating; unhashable keys.
- **Outcome:** Model and look up data by key; count and group items.
- **Needs:** 4.2.

### 4.4 Sets and Frozensets · `sets` · Browser
- **Concepts:** Uniqueness, membership speed, union, intersection, difference, with operators and method names (including the in-place forms); `frozenset`; removing duplicates; set vs list for membership.
- **Quirks:** `{}` is an empty dict, not a set; sets are unordered.
- **Outcome:** Use sets for fast lookup and set algebra.
- **Needs:** 4.3.

### 4.5 Comprehensions · `comprehensions` · Browser
- **Concepts:** List, dict and set comprehensions; conditions; with `zip` and `enumerate`; the walrus operator in a comprehension; nested comprehensions; readability limits; generator expression preview (full in 10.2).
- **Quirks:** Comprehension variables do not leak; a long nested comprehension is worse than a loop.
- **Outcome:** Transform and filter collections in a readable way.
- **Needs:** 4.1 to 4.4.

### 4.6 Mutability, Identity and Copying · `mutability-and-copying` · Browser
- **Concepts:** Mutable vs immutable types; names and objects; aliasing; `id()`; `is` vs `==`; shallow vs deep copy (`copy`, slicing, `list()`, `copy.deepcopy`); how arguments are passed (by object reference); `+=` on lists vs tuples.
- **Quirks:** `a = b = []`; copies that share inner lists; `is` with small integers and strings.
- **Outcome:** Predict when two names share one object and when a copy is needed. Reference counting and memory internals are in section 14.
- **Needs:** 4.1 to 4.4.

### 4.7 Sorting and Searching · `sorting-and-searching` · Browser
- **Concepts:** `sorted` and `list.sort`; `key` and `reverse`; stability and multi-level sorting; `min`/`max` with `key`; `bisect` for sorted data; `heapq` for top-N.
- **Quirks:** Sorting mixed types raises `TypeError`; `key` runs once per item.
- **Outcome:** Sort complex records and find top items efficiently.
- **Needs:** 4.1, 4.3.

### 4.8 The collections Module and Choosing a Structure · `collections-and-choosing` · Browser
- **Concepts:** `Counter`, `defaultdict`, `deque`, `namedtuple`, `ChainMap` (short); time complexity of common operations; decision guide: list vs tuple vs set vs dict vs deque.
- **Outcome:** Pick the right structure for a task and justify it.
- **Needs:** 4.1 to 4.7.

### 4.9 Built-in Functions · `built-in-functions` · Browser
- **Concepts:** What a built-in is; `list()`, `tuple()`, `set()`, `dict()` from iterables; `len` and `range` objects; `enumerate`, `zip`, `reversed`, `sorted` and which give iterators; `sum`, `min`, `max`, `any`, `all` and empty data; `abs`, `round`, `divmod`, `pow`, `int(text, base)`, `bin`, `hex`, `oct`; `ord`, `chr`; `type`, `isinstance`, `id`, `hash`, `callable`; `help`, `dir`, `getattr`, `hasattr`, `setattr`; a map of the built-ins owned by later chapters; why `eval` and `exec` are unsafe.
- **Quirks:** An iterator from `zip` is used once; `list(42)` fails but `list("ab")` splits; `any([])` is `False` and `all([])` is `True`; `sum` cannot add strings; shadowing a built-in name.
- **Outcome:** Reach for the right built-in instead of writing a loop, and predict what it returns.
- **Needs:** 4.1 to 4.8.

**Section capstone:** Word-frequency counter, inventory manager (nested dicts), duplicate finder, a shared-reference bug hunt, and "choose the structure" scenarios.

---

## Section 5. Functions and Scope

*Level: Beginner. Goal: Write reusable functions and understand how names are resolved.*

### 5.1 Defining Functions · `defining-functions` · Browser
- **Concepts:** `def`, parameters, `return`; returning `None` by default; returning several values; docstrings; single responsibility; side effects vs return values; why functions matter.
- **Quirks:** Forgetting `return`; printing instead of returning.
- **Outcome:** Write small, documented, testable functions.
- **Needs:** 3.2, 4.2.

### 5.2 Arguments in Depth · `function-arguments` · Browser
- **Concepts:** Positional and keyword arguments; defaults; `*args` and `**kwargs`; keyword-only (`*`) and positional-only (`/`) parameters; unpacking with `*` and `**` at call time; argument design.
- **Quirks:** Mutable default arguments; argument order rules.
- **Outcome:** Design clear function signatures and avoid the mutable default bug.
- **Needs:** 5.1, 4.6.

### 5.3 Scope and Namespaces · `scope` · Browser
- **Concepts:** Local, enclosing, global and built-in scope (LEGB); `global` and `nonlocal`; shadowing built-ins; why globals are discouraged.
- **Quirks:** `UnboundLocalError`; assignment makes a name local.
- **Outcome:** Explain why a name resolves the way it does.
- **Needs:** 5.1.

### 5.4 First-Class Functions and Lambda · `first-class-functions` · Browser
- **Concepts:** Functions as objects; passing and returning functions; `lambda` and its limits; callbacks; `key=` functions; callable objects.
- **Outcome:** Use functions as values; prefer `def` over complex lambdas.
- **Needs:** 5.2, 5.3.

### 5.5 Recursion · `recursion` · Browser
- **Concepts:** Base case and recursive case; call stack; recursion limit and `RecursionError`; recursion vs iteration; recursion on trees and nested data; memoisation preview (see 12.2).
- **Quirks:** Python does not optimise tail calls.
- **Outcome:** Write and trace recursive functions and know when to convert them to loops.
- **Needs:** 5.1, 5.3.

**Section capstone:** Build a small text-processing toolkit, flatten nested data recursively, a signature-design review, and a bug-fix set (mutable default, scope).

---

## Section 6. Exception Handling

*Level: Beginner. Goal: Handle failures in a controlled way.*

### 6.1 try, except, else and finally · `try-except` · Browser
- **Concepts:** Exception flow; catching specific exceptions; multiple `except`; `else`; `finally`; exception hierarchy basics; reading the exception object.
- **Quirks:** Bare `except:`; catching `Exception` too broadly; `return` inside `finally`.
- **Outcome:** Wrap risky code correctly and clean up reliably.
- **Needs:** 1.4, 5.1.

### 6.2 Raising and Custom Exceptions · `raising-exceptions` · Browser
- **Concepts:** `raise`; re-raising; chaining with `raise ... from`; `__cause__` and `__context__`; custom exception classes (a two-line class primer, with full classes in section 9); exception hierarchies for libraries; useful messages.
- **Outcome:** Raise meaningful errors and define project-level exception types.
- **Needs:** 6.1.

### 6.3 Exception Practices and Modern Features · `exception-practices` · Browser
- **Concepts:** EAFP vs LBYL; when to validate instead of catch; `assert` and its purpose; `add_note` (3.11); `ExceptionGroup` and `except*` (3.11); not swallowing errors; error handling at program boundaries; showing a clear message to the user without exposing technical detail.
- **Outcome:** Follow sound error-handling practice and read exception groups from `asyncio`.
- **Needs:** 6.2.

**Section capstone:** A robust input parser, a retry helper, a custom exception hierarchy for a banking example, and an exception-flow predict-the-output set.

---

## Section 7. File Handling

*Level: Beginner. Goal: Read and write files and structured data safely.*

### 7.1 Reading and Writing Files · `reading-writing-files` · Browser
- **Concepts:** `open` and modes; the `with` statement (used here, explained in 11.3); reading whole file, by line, in chunks; writing and appending; text vs binary; encoding (`utf-8`); newline handling.
- **Quirks:** Forgetting to close; default encoding differences across systems; large files and `read()`.
- **Outcome:** Process text files line by line with explicit encoding.
- **Needs:** 6.1.
- **Note:** The browser runs on an in-memory file system, so examples create their own files first.

### 7.2 Paths and the File System · `paths-and-filesystem` · Partial
- **Concepts:** `pathlib.Path` (join, parent, suffix, exists, glob, `read_text`, `mkdir`); `os.path` only for reading old code; `shutil` for copy and move; `tempfile`; directory walking.
- **Outcome:** Write cross-platform file code without string concatenation.
- **Needs:** 7.1.

### 7.3 JSON, CSV and TOML · `json-csv-toml` · Browser
- **Concepts:** `json.loads/dumps/load/dump`; type mapping; what JSON cannot store; `csv.reader`/`DictReader`/`writer`; `tomllib` (3.11+) for config; why not to use `pickle` for untrusted data.
- **Outcome:** Read, transform and write the three common data formats.
- **Needs:** 7.1, 4.3.

**Section capstone:** A log-file analyser, a CSV-to-JSON converter, a notes app that persists data, and a path-handling bug fix set.

---

## Section 8. Modules and Packages

*Level: Beginner. Goal: Split code into files and import it correctly.*

### 8.1 Modules and Imports · `modules-and-imports` · Browser
- **Concepts:** `import`, `from ... import`, `as`; the standard library; what a module is; `if __name__ == "__main__":`; why `import *` is discouraged; module-level code runs once.
- **Outcome:** Create and import your own module.
- **Needs:** 5.1.

### 8.2 Packages · `packages` · Partial
- **Concepts:** Directories as packages; `__init__.py`; absolute vs relative imports; `__all__`; `python -m package`; `__main__.py`; namespace packages (brief).
- **Outcome:** Organise a multi-file program into a package.
- **Needs:** 8.1, 7.2.

### 8.3 How Imports Are Found, and Common Import Problems · `import-system` · Partial
- **Concepts:** `sys.path` and `sys.modules` (import cache); the current directory; shadowing standard library names (a file named `random.py`); circular imports and fixes; lazy imports; `importlib.reload` for experiments.
- **Outcome:** Diagnose `ModuleNotFoundError` and circular import errors.
- **Needs:** 8.2.

**Section capstone:** Refactor a single 200-line script into a package; fix a circular import.

---

## Section 9. Object-Oriented Programming

*Level: Intermediate. Goal: Model real problems with classes and understand Python's object protocols.*

### 9.1 Classes and Objects · `classes-and-objects` · Browser
- **Concepts:** Why classes; `class`, `__init__`, `self`; instance attributes; `__repr__` and `__str__`; objects as bundles of data and behaviour; when a function or dict is enough.
- **Outcome:** Write a simple class with a useful `repr`.
- **Needs:** 5.2, 4.6.

### 9.2 Attributes and Methods · `attributes-and-methods` · Browser
- **Concepts:** Instance vs class attributes; instance methods, `@classmethod`, `@staticmethod` (comparison and use cases such as alternative constructors); method binding.
- **Quirks:** A mutable class attribute shared across instances; assigning to a class attribute through an instance creates an instance attribute.
- **Outcome:** Pick the correct method type and avoid shared-state bugs.
- **Needs:** 9.1.

### 9.3 Inheritance and super() · `inheritance` · Browser
- **Concepts:** Subclassing; overriding; `super()`; `isinstance` and `issubclass`; method resolution order (MRO); multiple inheritance and mixins; the diamond case.
- **Quirks:** Forgetting `super().__init__()`; deep hierarchies. (Composition vs inheritance guidance is in 17.2.)
- **Outcome:** Extend a class safely and read an MRO.
- **Needs:** 9.2.

### 9.4 Special (Dunder) Methods · `special-methods` · Browser
- **Concepts:** The data model idea; `__eq__` and `__hash__` together; ordering; `__len__`, `__getitem__`, `__contains__`, `__bool__`, `__iter__`; `__call__`; operator overloading (`__add__`); `NotImplemented`; `__enter__`/`__exit__` preview.
- **Quirks:** Defining `__eq__` removes the default `__hash__`.
- **Outcome:** Make custom objects behave like built-in types.
- **Needs:** 9.3.

### 9.5 Properties and Attribute Access · `properties` · Browser
- **Concepts:** Encapsulation by convention (`_name`, `__name` mangling); `@property`, setters, validation; computed attributes; `__getattr__`; the descriptor idea in simple words (how `property` works); not writing Java-style getters.
- **Outcome:** Add validation without changing the public interface.
- **Needs:** 9.2, 6.2.

### 9.6 Dataclasses · `dataclasses` · Browser
- **Concepts:** `@dataclass`; fields and defaults; `field(default_factory=...)`; `frozen`, `order`, `slots` (3.10+); `__post_init__`; dataclass vs regular class vs `namedtuple` vs `TypedDict` vs Pydantic (see 20.1).
- **Quirks:** Mutable defaults are rejected for a reason; `frozen` is shallow.
- **Outcome:** Replace boilerplate classes with dataclasses.
- **Needs:** 9.4, 5.2.

### 9.7 Enums · `enums` · Browser
- **Concepts:** `Enum`, `auto`, `IntEnum`, `StrEnum` (3.11), `Flag`; members, values and lookup by value; enums vs constants vs string literals; use with `match`.
- **Outcome:** Model a fixed set of choices safely.
- **Needs:** 9.1.

### 9.8 Abstract Classes and Protocols · `abstract-classes-and-protocols` · Browser
- **Concepts:** Duck typing; `abc.ABC` and `@abstractmethod`; defining an interface; `typing.Protocol` for structural typing (details in 13.2); `__init_subclass__` (short); why Python rarely needs deep metaclass use.
- **Outcome:** Define and enforce interfaces when a team or library needs them.
- **Needs:** 9.3, 9.4.

**Section capstone:** A library system (classes, inheritance, dunder methods), a refactor from dicts to dataclasses, a shared-class-attribute bug, and interview questions on MRO and `@classmethod`.

---

## Section 10. Iterators and Generators

*Level: Intermediate. Goal: Process data lazily and understand how `for` works.*

### 10.1 Iterables and Iterators · `iterators` · Browser
- **Concepts:** The iteration protocol (`__iter__`, `__next__`, `StopIteration`); how a `for` loop works; `iter()` and `next()`; writing a custom iterator class; iterators are single-use.
- **Quirks:** An exhausted iterator is silently empty; iterable vs iterator.
- **Outcome:** Explain and implement the iteration protocol.
- **Needs:** 9.4, 4.5.

### 10.2 Generators · `generators` · Browser
- **Concepts:** `yield`; generator functions and expressions; lazy evaluation and memory; generator vs list (when each is right); `yield from`; infinite sequences; pipelines; `send` and `close` (short).
- **Quirks:** Generators cannot be reused; errors appear late; `list(gen)` defeats the purpose on large data.
- **Outcome:** Stream large data in constant memory.
- **Needs:** 10.1.

### 10.3 itertools · `itertools` · Browser
- **Concepts:** `chain`, `islice`, `count`, `cycle`, `accumulate`, `groupby`, `product`, `permutations`, `combinations`, `pairwise` (3.10), `batched` (3.12), `zip_longest`.
- **Quirks:** `groupby` needs sorted input.
- **Outcome:** Replace hand-written loops with the right iterator tool.
- **Needs:** 10.2.

**Section capstone:** A chunked file reader, a streaming data pipeline with generators, a custom range iterator, and `groupby` problems.

---

## Section 11. Closures, Decorators and Context Managers

*Level: Intermediate. Goal: Wrap and manage behaviour using functions.*

### 11.1 Closures · `closures` · Browser
- **Concepts:** Functions capturing variables; function factories; `nonlocal`; closures vs classes for small state; inspecting `__closure__`.
- **Quirks:** Late binding in loops (`lambda` in a `for`), and the default-argument fix.
- **Outcome:** Build function factories and avoid late-binding bugs.
- **Needs:** 5.3, 5.4.

### 11.2 Decorators · `decorators` · Browser
- **Concepts:** What `@decorator` means; writing one with `*args, **kwargs`; `functools.wraps`; decorators with arguments; stacking order; class-based decorators; decorating methods; practical decorators (timing, retry, cache, logging, access check); built-in ones (`property`, `staticmethod`, `functools.cache`).
- **Quirks:** Losing metadata without `wraps`; order of stacked decorators.
- **Outcome:** Write and read decorators in real code.
- **Needs:** 11.1.

### 11.3 Context Managers · `context-managers` · Browser
- **Concepts:** The `with` statement; `__enter__` and `__exit__`; `contextlib.contextmanager`; `suppress`, `closing`, `redirect_stdout`, `ExitStack`; multiple managers in one `with`; use cases (files, locks, timers, temporary state, transactions); async context managers (pointer to 15.6).
- **Quirks:** What `__exit__` returning `True` does; code after `yield` runs only with `try/finally`.
- **Outcome:** Write a context manager for any set-up and tear-down task.
- **Needs:** 11.2 (for `contextmanager`), 9.4, 6.1.

**Section capstone:** `@retry`, `@timer` and `@cache` decorators; a temporary-directory context manager; a late-binding bug fix.

---

## Section 12. Functional Programming

*Level: Intermediate. Goal: Use functional ideas where they make Python code simpler.*

### 12.1 Functional Concepts in Python · `functional-concepts` · Browser
- **Concepts:** Pure functions and side effects; immutability in practice; higher-order functions; `map`, `filter`, `reduce` vs comprehensions; `any`, `all`, `sum`; function composition; when functional style helps and when it hurts readability.
- **Outcome:** Write data-transformation pipelines and judge style trade-offs.
- **Needs:** 5.4, 4.5, 10.2.

### 12.2 functools and operator · `functools-and-operator` · Browser
- **Concepts:** `partial`; `reduce`; `lru_cache` and `cache` (memoisation); `cached_property`; `singledispatch`; `total_ordering`; `operator.itemgetter`/`attrgetter`.
- **Quirks:** Cached arguments must be hashable; `lru_cache` on methods holds `self` alive.
- **Outcome:** Speed up recursive functions and simplify callbacks.
- **Needs:** 12.1, 11.2.

**Section capstone:** A functional log-processing pipeline, memoised Fibonacci and edit-distance, and a refactor from loops to comprehensions and back.

---

## Section 13. Type Hints and Modern Typing

*Level: Intermediate. Goal: Annotate code so tools and teammates can understand it.*

### 13.1 Type Hint Basics · `type-hints-basics` · Browser
- **Concepts:** Why hints; annotations are not enforced at run time; hints for variables, parameters and returns; built-in generics (`list[int]`, `dict[str, int]`); `X | None` (3.10+); `Any`; `Callable`; `from __future__ import annotations` and how annotation handling changes in newer versions.
- **Outcome:** Annotate ordinary functions and classes.
- **Needs:** 5.2, 9.6.

### 13.2 Advanced Typing · `advanced-typing` · Browser
- **Concepts:** `TypeVar` and generic functions and classes with 3.12 syntax (`def f[T]`, `type` aliases); `Protocol`; `TypedDict`; `Literal`; `Final`; `Self`; `@overload`; `@override` (3.12); `NewType`; `ParamSpec` for decorators (short).
- **Outcome:** Type generic helpers, decorators and structural interfaces.
- **Needs:** 13.1, 9.8, 11.2.

### 13.3 Static Type Checking in Practice · `static-type-checking` · Local
- **Concepts:** Running `mypy` or `pyright`; reading errors; strict settings; adopting types gradually; `# type: ignore` with a reason; typing in libraries (`py.typed`); static checks vs runtime validation (Pydantic).
- **Outcome:** Add a type checker to a project and fix real errors.
- **Needs:** 13.1, 19.1.

**Section capstone:** Add hints to an untyped module and fix the issues a checker finds; write a generic `Stack[T]`.

---

## Section 14. Memory Management and the Object Model

*Level: Intermediate. Goal: Understand what happens to objects in memory.*

### 14.1 Objects, Reference Counting and Interning · `object-model` · Browser
- **Concepts:** Everything is an object; type, identity and value; reference counting and `sys.getrefcount`; when objects are freed; small-integer cache and string interning (and why not to depend on them); `sys.getsizeof` and its limits.
- **Outcome:** Explain how CPython frees an object. (Mutability and copying behaviour were taught in 4.6 and are not repeated here.)
- **Needs:** 4.6.

### 14.2 Garbage Collection and Weak References · `garbage-collection` · Browser
- **Concepts:** Reference cycles; the cyclic garbage collector and the `gc` module; `weakref` for caches and observers; why `__del__` is unreliable; memory leaks in Python programs and common causes (global caches, closures, cycles).
- **Outcome:** Find and fix a simple memory leak.
- **Needs:** 14.1.

**Section capstone:** Trace reference counts through code, build a weak-reference cache, and predict-the-output questions on `is`, copies and interning.

---

## Section 15. Concurrency and Asynchronous Programming

*Level: Advanced. Goal: Choose the right concurrency model and use it safely.*

### 15.1 Concurrency Overview · `concurrency-overview` · Partial
- **Concepts:** I/O-bound vs CPU-bound work; concurrency vs parallelism; the GIL in simple words; free-threaded builds (experimental in 3.13, supported in 3.14); threading vs multiprocessing vs asyncio comparison and decision guide.
- **Outcome:** Choose a model for a given task.
- **Needs:** 10.2, 16.1 (optional).

### 15.2 Threading · `threading` · Local
- **Concepts:** `Thread`, `join`, daemon threads; shared state and race conditions; `Lock`, `RLock`, `Event`, `Semaphore`; `queue.Queue` producer-consumer; deadlock; thread safety of built-ins.
- **Outcome:** Write safe threaded code for I/O tasks.
- **Needs:** 15.1, 11.3.

### 15.3 Multiprocessing · `multiprocessing` · Local
- **Concepts:** `Process`, `Pool`; start methods (spawn, fork); pickling of arguments; `if __name__ == "__main__"` guard; passing data (queues, pipes, shared memory); cost of process start-up.
- **Quirks:** Lambdas cannot be pickled; the guard is required on Windows and macOS.
- **Outcome:** Parallelise CPU-heavy work.
- **Needs:** 15.1.

### 15.4 concurrent.futures · `concurrent-futures` · Local
- **Concepts:** `ThreadPoolExecutor` and `ProcessPoolExecutor`; `submit`, `map`, `as_completed`; futures, results and exceptions; timeouts; choosing worker counts.
- **Outcome:** Use the high-level API as the default choice.
- **Needs:** 15.2, 15.3.

### 15.5 asyncio Fundamentals · `asyncio-fundamentals` · Browser
- **Concepts:** Event loop; `async def`, `await`, coroutines; `asyncio.run`; tasks and `create_task`; `gather`; `sleep`; async vs blocking code; running async code in the playground.
- **Quirks:** Forgetting `await` returns a coroutine object; a blocking call freezes every task.
- **Outcome:** Write a simple concurrent program with `asyncio`.
- **Needs:** 15.1, 10.2, 11.3.

### 15.6 asyncio in Practice · `asyncio-in-practice` · Partial
- **Concepts:** `TaskGroup` (3.11); `asyncio.timeout`; cancellation; `Semaphore` for limiting concurrency; `asyncio.Queue`; `to_thread` for blocking code; async iterators and context managers; async HTTP with `httpx`; common mistakes.
- **Outcome:** Build and debug a small async service client.
- **Needs:** 15.5, 6.3.

**Section capstone:** A concurrent URL checker three ways (threads, processes, asyncio) with timing comparison; producer-consumer exercise; a race-condition bug fix. Browser version uses simulated I/O with `asyncio.sleep`.

---

## Section 16. Performance and Optimisation

*Level: Advanced. Goal: Measure first, then make the right changes.*

### 16.1 Measuring Performance · `measuring-performance` · Partial
- **Concepts:** Why measure first; `time.perf_counter`; `timeit`; `cProfile` and reading results; sampling profilers (`py-spy`); micro vs real benchmarks.
- **Outcome:** Find the real bottleneck in a program.
- **Needs:** 5.1.

### 16.2 Writing Faster Python · `faster-python` · Browser
- **Concepts:** Big-O in practice; right data structure (set vs list lookups); `"".join` vs repeated `+=`; avoiding repeated work and early exit; built-ins and comprehensions; caching with `functools.cache` (see 12.2); `bisect` and `heapq`; what micro-optimisations are not worth it.
- **Outcome:** Make a slow program ten times faster with simple changes.
- **Needs:** 16.1, 4.8.

### 16.3 Memory Usage · `memory-usage` · Partial
- **Concepts:** Measuring with `tracemalloc`; lazy processing with generators; `__slots__` and `dataclass(slots=True)`; `array`, `bytes` and compact types; processing files in chunks; memory in NumPy/pandas (see NumPy and pandas in 20.1).
- **Outcome:** Reduce memory use in data-heavy code.
- **Needs:** 14.1, 10.2.

### 16.4 Going Beyond Pure Python · `beyond-pure-python` · Local
- **Concepts:** Vectorisation with NumPy; moving work to processes; Cython, Numba, PyO3/Rust extensions, PyPy and the experimental JIT in 3.13 (overview and decision guide only); I/O batching and database tuning.
- **Outcome:** Decide whether to optimise Python code or change tools.
- **Needs:** 16.2, 15.1.

**Section capstone:** Profile and speed up a slow word-search script; reduce memory in a million-record loader; a "what would you change first?" decision set.

---

## Section 17. Design Patterns and Pythonic Practices

*Level: Advanced. Goal: Write code that others can read and change.*

### 17.1 Pythonic Idioms · `pythonic-idioms` · Browser
- **Concepts:** The Zen of Python; EAFP; duck typing; unpacking; `enumerate`, `zip`, `dict.get`, `setdefault`; `with`; truthiness; comprehension and generator style; avoiding Java-style code; common anti-patterns.
- **Outcome:** Recognise and rewrite non-Pythonic code.
- **Needs:** Sections 1 to 12.

### 17.2 Clean Code and Design Principles · `clean-code` · Browser
- **Concepts:** Naming; function size; useful comments and docstrings; DRY and YAGNI; SOLID explained for Python; composition over inheritance; dependency injection; refactoring smells; PEP 8 and PEP 257.
- **Outcome:** Review and improve a messy function and class.
- **Needs:** 9.8, 5.2.

### 17.3 Creational and Structural Patterns · `creational-structural-patterns` · Browser
- **Concepts:** Factory (function and `classmethod`); Singleton (use a module instead); Builder (and why keyword arguments often replace it); Adapter; Facade; Decorator pattern vs Python decorators; Proxy.
- **Outcome:** Apply a pattern only when it removes real complexity.
- **Needs:** 17.2.

### 17.4 Behavioural Patterns · `behavioural-patterns` · Browser
- **Concepts:** Strategy (functions as strategies); Observer (callbacks, event bus); Command; State; Template Method; Iterator (built in); Chain of Responsibility; plugin registries with decorators.
- **Outcome:** Replace long `if` chains with simple, extensible designs.
- **Needs:** 17.3, 11.2.

**Section capstone:** Refactor a 150-line "god class" into small parts; implement a plugin registry; code-review exercises with ranked problems.

---

## Section 18. Important Standard Library Modules

*Level: Intermediate. Goal: Know what is already included before installing anything. Modules already covered elsewhere (`collections`, `itertools`, `functools`, `pathlib`, `json`, `csv`, `dataclasses`, `enum`, `copy`, `heapq`, `bisect`) are not repeated. `re`, `logging` and `unittest` are only mentioned in the tour (18.1).*

### 18.1 A Tour of the Standard Library · `stdlib-tour` · Browser
- **Concepts:** A map of the library by task, with links to the chapter that teaches each module; how to read the official docs; `help()`, `dir()` and `inspect` for exploring; stdlib vs third-party decision rule; `re`, `logging` and `unittest` (listed with a short description and a link to the official documentation, not taught in this course); modules to avoid or replace (`optparse`, `asyncore`, `imp`, `distutils`).
- **Outcome:** Find the right module for a task.
- **Needs:** Sections 1 to 8.

### 18.2 Dates and Times · `dates-and-times` · Browser
- **Concepts:** `date`, `time`, `datetime`, `timedelta`; naive vs aware datetimes; `zoneinfo`; UTC storage; formatting and parsing (`strftime`, `strptime`, ISO 8601); timestamps; `time` module.
- **Quirks:** `datetime.now()` is naive; daylight saving gaps; month arithmetic.
- **Outcome:** Handle time zones correctly.
- **Needs:** 2.3, 9.1.

### 18.3 Math, Randomness and Statistics · `math-random-statistics` · Browser
- **Concepts:** `math` functions; `random` (seeding, `choice`, `sample`, `shuffle`); `secrets` for security; `statistics` (mean, median, stdev); `decimal` and `fractions` in use.
- **Quirks:** `random` is not secure.
- **Outcome:** Use the right module for calculations and random values.
- **Needs:** 2.2.

### 18.4 System, Environment and Command-Line Programs · `system-and-cli` · Local
- **Concepts:** `sys.argv`, `sys.exit`, `argparse` (options, subcommands, help), environment variables with `os.environ`, `subprocess.run` (safe usage, no `shell=True`), `platform`, exit codes, standard streams.
- **Outcome:** Build a command-line tool that other people can use.
- **Needs:** 7.2, 6.3.

### 18.5 SQLite and Persistent Data · `sqlite` · Browser
- **Concepts:** `sqlite3`; connections, cursors, transactions; parameterised queries (never string formatting); row factories; context manager behaviour; when SQLite is the right choice; `pickle` and `shelve` as things to avoid for shared data.
- **Outcome:** Store and query structured data without a server.
- **Needs:** 7.3, 11.3.

### 18.6 Hashing, Encoding and Identifiers · `hashing-encoding-ids` · Browser
- **Concepts:** `hashlib` (checksums, not passwords); `hmac`; `base64`; `uuid`; `secrets.token_urlsafe`; why hashing is different from encryption; password storage (use a proper library).
- **Outcome:** Use hashes and tokens appropriately.
- **Needs:** 2.3, 18.3.

**Section capstone:** A command-line expense tracker using `argparse`, `sqlite3` and `datetime`.

---

## Section 19. Environment, Dependencies and Packaging

*Level: Intermediate. Goal: Install, isolate and publish Python code reliably. All chapters in this section are local-only.*

### 19.1 Python Versions and Virtual Environments · `virtual-environments` · Local
- **Concepts:** Why isolation; `python -m venv`; activating; `.venv` convention; which `python` am I running; managing several Python versions; never installing into the system Python.
- **Outcome:** Create and use an environment per project.
- **Needs:** 1.2.

### 19.2 pip and Dependency Basics · `pip` · Local
- **Concepts:** `pip install`, `uninstall`, `list`, `freeze`; `requirements.txt`; version specifiers; pinning and why; wheels vs source distributions; dependency conflicts; `python -m pip`.
- **Outcome:** Install and pin dependencies and understand failures.
- **Needs:** 19.1.

### 19.3 uv · `uv` · Local
- **Concepts:** `uv init`, `add`, `remove`, `sync`, `lock`, `run`; `uv python install`; `uv pip` for compatibility; tools (`uvx`); scripts with inline metadata (PEP 723); comparison with pip, pipenv, Poetry and conda.
- **Outcome:** Manage a project end to end with `uv`.
- **Needs:** 19.2.

### 19.4 pyproject.toml · `pyproject-toml` · Local
- **Concepts:** `[project]` metadata; `dependencies`, optional dependencies and dependency groups (PEP 735); `[build-system]`; `[project.scripts]`; `[tool.*]` sections for ruff, pytest, mypy; lock files vs declared ranges; app vs library dependency rules.
- **Outcome:** Read and write a complete `pyproject.toml`.
- **Needs:** 19.3, 7.3.

### 19.5 Building and Publishing Packages · `building-and-publishing` · Local
- **Concepts:** `src` layout; build backends (`hatchling`, `setuptools`, `uv_build`); `build`; wheel and sdist; semantic versioning; TestPyPI and PyPI; trusted publishing; changelog and licence.
- **Outcome:** Publish a small package to TestPyPI.
- **Needs:** 19.4, 8.2.

**Section capstone:** Create a project from scratch with `uv`, add a dependency group, build a wheel and install it in a clean environment.

---

## Section 20. Popular Third-Party Libraries

*Level: Intermediate. Goal: Know what the major libraries are for and when to choose each one. This section is a single reference chapter. It does not teach any library in depth.*

### 20.1 Popular Third-Party Libraries · `popular-libraries` · Partial
- **Format:** One short entry per library: what it is for, a typical use, a very short example, and when to choose it or not. Entries are grouped by task so a learner can scan for the job they need.
- **Choosing a library:** Maintenance activity, licence, type hints, size and dependencies, documentation quality; installing from PyPI with `pip` or `uv` (19.2, 19.3).
- **Web and HTTP:** `requests` and `httpx` (API calls; `httpx` also supports async); `BeautifulSoup` (parsing HTML); `Playwright` (browser automation and dynamic pages); `Flask`, `FastAPI` and `Django` (small, typed-API and full-stack web frameworks); `Celery` (background jobs).
- **Data and numbers:** `NumPy` (fast arrays); `pandas` (tables and data cleaning); `Polars` (a faster DataFrame library); `Matplotlib`, `Seaborn` and `Plotly` (charts).
- **Validation and databases:** `Pydantic` (validate and parse external data); `SQLAlchemy` and `Alembic` (ORM and schema migrations); `redis-py` (caching and queues).
- **Command line and terminal:** `Click` and `Typer` (CLIs, compared with `argparse` from 18.4); `Rich` (tables, colour and progress bars).
- **Developer tools:** `pytest` (testing); `ruff` (lint and format); `mypy` and `pyright` (type checking, see 13.3); `pre-commit` (run checks before commits).
- **Data science, machine learning and AI:** `Jupyter` (notebooks); `scikit-learn` (classical machine learning); `PyTorch` (deep learning); `Pillow` (images). Purpose only.
- **Quirks:** Third-party code is a trust and maintenance decision; major version changes can break code; many libraries have a standard-library alternative that is enough for small tasks.
- **Outcome:** Name the right library for a common task, explain why, and know where to start reading.
- **Needs:** 19.2, 7.3, 9.6.
- **Runs:** The NumPy, pandas, Matplotlib and Pydantic examples run in the browser. All others show the code with recorded output.

**Practice:** Match the library to the need (twelve short scenarios); decide "standard library or third-party?" for six tasks; read an unfamiliar library's documentation and write a five-line example; two short NumPy and pandas exercises. There is no section capstone, because this section has one chapter.

---

## Section 21. Interview Preparation

*Level: All levels. Goal: Revise and apply the whole course. Each answer links back to the chapter that teaches it.*

### 21.1 Core Python Questions · `interview-core-python` · Browser
- **Concepts:** Concise model answers to about 60 common questions: mutable vs immutable; list vs tuple; `is` vs `==`; `*args`/`**kwargs`; decorators; generators; GIL; `__new__` vs `__init__`; shallow vs deep copy; MRO; context managers; `__slots__`; how dicts work; memory management.
- **Outcome:** Answer fundamentals clearly and briefly.
- **Needs:** Sections 1 to 14.

### 21.2 Predict-the-Output and Gotchas · `interview-gotchas` · Browser
- **Concepts:** About 40 curated puzzles: mutable defaults, late binding, `+=` on lists, chained comparison, class variables, float rounding, `is` with integers, loop `else`, generator exhaustion, `finally` return.
- **Outcome:** Explain why each output occurs.
- **Needs:** Sections 1 to 11.

### 21.3 Problem Patterns: Arrays, Strings and Hashing · `interview-patterns-1` · Browser
- **Concepts:** Counting with `Counter`; two pointers; sliding window; prefix sums; stacks and queues (`deque`); sorting with `key`; binary search with `bisect`; complexity analysis out loud.
- **Outcome:** Solve typical easy and medium problems in idiomatic Python.
- **Needs:** 4.8, 4.7, 16.2.

### 21.4 Problem Patterns: Recursion, Trees, Graphs and Dynamic Programming · `interview-patterns-2` · Browser
- **Concepts:** Backtracking; tree traversal; BFS and DFS; heaps with `heapq`; memoisation with `cache`; bottom-up DP; common DP shapes.
- **Outcome:** Recognise and solve core recursive and graph problems.
- **Needs:** 5.5, 12.2, 21.3.

### 21.5 Class, API and System Design Problems · `interview-design` · Browser
- **Concepts:** Implement an LRU cache, rate limiter, event emitter, retry decorator, iterator, simple key-value store, thread-safe counter; explaining trade-offs; testing your solution; concurrency questions (threads vs asyncio, deadlock, race condition).
- **Outcome:** Design and code small components in an interview setting.
- **Needs:** Sections 9 to 11, 15.

### 21.6 Mock Interview Sets · `interview-mock` · Browser
- **Concepts:** Three timed sets (junior, mid-level, senior) mixing conceptual, output and coding questions; a self-scoring guide.
- **Outcome:** Measure readiness and find weak areas.
- **Needs:** 21.1 to 21.5.

---

## 5. Review Findings

### 5.1 Ownership Map (to avoid duplication)

Each topic has one owner chapter. Other chapters link to the owner and add only context.

| Topic | Owner | Other chapters do |
|---|---|---|
| `is` vs `==`, aliasing, copying | 4.6 | 2.4 previews; 14.1 and 21.2 link |
| Reference counting, interning, GC | 14.1, 14.2 | 4.6 links |
| `with` statement mechanics | 11.3 | 7.1 only uses it |
| Custom exceptions | 6.2 | Sections 9 and 17 reuse |
| Mutable default arguments | 5.2 | 21.2 links |
| Late binding in closures | 11.1 | 21.2 links |
| Generators and lazy evaluation | 10.2 | 4.5 previews; 16.3 links |
| Overview of built-in functions | 4.9 | Owner chapters (2.5, 3.2, 4.7, 10.1, 12.1) give the depth; 4.9 links to them |
| `lru_cache` and `cache` | 12.2 | 5.5 previews; 16.2 and 21.4 link |
| Composition vs inheritance | 17.2 | 9.3 links |
| `Protocol` | 13.2 | 9.8 introduces |
| Dataclasses vs Pydantic | 9.6 and 20.1 | Each states its own use case |
| JSON and CSV | 7.3 | Section 18 does not repeat |
| `argparse` | 18.4 | 20.1 mentions Click and Typer |
| Virtual environments | 19.1 | 1.2 points forward |

### 5.2 Concepts Added Beyond the Indicative List in GOAL.md

Pattern matching; walrus operator; f-string formatting; `decimal` and `fractions`; Unicode and encodings; dataclasses; enums; `pathlib`; JSON, CSV and TOML; reading tracebacks; `argparse` and command-line tools; date and time with time zones; SQLite; hashing and secrets; a library overview; and package building and publishing.

### 5.3 Deliberately Excluded or Minimised

- **Removed on request:** Regular expressions, testing, debugging and logging, and project structure and professional workflow were removed from the curriculum. `GOAL.md` still lists these topics, so `GOAL.md` and this document now differ (see 5.5). `re`, `logging`, `unittest` and `pytest` are only named in 18.1 and 20.1. Git, CI, code-quality tooling, configuration and security practices are also not taught.
- **Python 2 and legacy style:** `%` formatting, `typing.List` and `typing.Optional`, `setup.py`, `optparse`, `distutils` and `imp` appear only as short "you may see this in old code" notes.
- **Deep internals:** Bytecode, the C API, metaclasses (one short mention in 9.8), descriptors beyond the idea in 9.5, and low-level `asyncio` (protocols, transports, raw event-loop APIs).
- **Rarely used syntax and modules:** `global` tricks, `exec`/`eval`, `tkinter` and GUI toolkits, `xml`, `ctypes`, `socket` programming, `shelve`.
- **Full library tutorials:** Section 20 is a single reference chapter with a short entry for each library.
- **Other topics left out:** Docker, cloud deployment, and detailed web development. They can be added later as optional sections.

### 5.4 Ordering Notes

- `with`, `raise` and simple classes are used before their full chapters. Each use is marked with a short forward reference, and the owner chapter gives the complete explanation.
- Section 6 (exceptions) comes before section 9 (OOP). Custom exceptions need only a two-line class primer, and this keeps the topic in one place.
- Section 12 (functional) follows 10 and 11 because it depends on generators and decorators.
- Performance (16) and Patterns (17) come after the language chapters they depend on. Chapter 15.1 has only an optional link to 16.1.

### 5.5 Review Questions to Settle Before Content Writing

1. **Update GOAL.md?** `GOAL.md` still asks for regular expressions, testing and debugging, logging, and project structure and professional workflow. Either update `GOAL.md` to match this curriculum, or keep it as the original brief and treat this document as the decision.
2. **Chapter count:** 88 chapters. If time is limited, the lowest-priority chapters are 8.3, 14.2, 16.4, 17.3 and 17.4. They can be written in a second phase without breaking the learning path.
3. **Baseline Python version:** 3.12 is the proposed baseline. It must be compatible with the Pyodide version we ship. Check this when the runtime is chosen (step 6).
4. **Browser-run limits:** Threads, processes, real networking and most tooling cannot run in Pyodide. Standard input and the Stop button also depend on how the worker is built (for example, whether `SharedArrayBuffer` is available on the chosen static host). This is a step 6 decision.

---

## 6. Proposed Information Architecture (input for step 3)

**URLs.** Slugs have no numbers, so reordering never breaks a link. Chapter order lives in the content metadata.

```
/                                     Home: curriculum and progress dashboard
/learn/<section-slug>/                Section overview (chapters and capstone)
/learn/<section-slug>/<chapter-slug>/ Chapter page
/learn/<section-slug>/<chapter-slug>/#<concept-slug>    A concept
/learn/<section-slug>/<chapter-slug>/#exercise-<id>     An exercise
/playground/                          Python playground
/playground/#code=<program>           Open a program in the playground
/search/                              Search page (also available as a global dialog)
```

**Section slugs:** `getting-started`, `data-types`, `control-flow`, `data-structures`, `functions`, `exceptions`, `files`, `modules`, `oop`, `iterators-generators`, `decorators-context-managers`, `functional`, `typing`, `memory`, `concurrency`, `performance`, `patterns`, `stdlib`, `environment-packaging`, `libraries`, `interview`.

**Content files.** One file per chapter, kept apart from components:

```
src/content/
  sections/<section-slug>.yaml          Title, summary, level, order, capstone reference
  chapters/<section-slug>/<chapter-slug>.mdx
  exercises/<section-slug>/<chapter-slug>.yaml    Or inline in the MDX (decided in step 4)
```

**Fields every chapter needs** (first draft of the schema for step 4): `title`, `slug`, `section`, `order`, `summary` (used for the meta description), `outcomes`, `prerequisites`, `runtime` (browser, partial or local), `pythonVersion` (minimum), `concepts` (id, title, anchor), `tags`, `updated`, and `status` (draft or reviewed).
