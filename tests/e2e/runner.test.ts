import { expect, test, type Locator, type Page } from '@playwright/test';

const CHAPTER = '/learn/functions/function-arguments/';

/** Replaces the code of the first example and runs it. */
async function runCode(page: Page, code: string): Promise<Locator> {
  const example = page.locator('.example').first();
  const editor = example.locator('.cm-content');
  if (!(await editor.isVisible())) await example.getByRole('button', { name: 'Edit' }).click();
  await editor.fill(code);
  await example.getByRole('button', { name: 'Run' }).click();
  return example;
}

const output = (example: Locator) => example.getByLabel('Program output');

test.describe('chapter page', () => {
  test.beforeEach(({ page }) => page.goto(CHAPTER));

  test('does not load Python before it is needed', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.reload({ waitUntil: 'networkidle' });
    expect(requests.filter((url) => url.includes('/pyodide/'))).toEqual([]);
    expect(requests.filter((url) => url.includes('create-editor'))).toEqual([]);
  });

  test('every example prints the output written in the chapter', async ({ page }) => {
    const examples = page.locator('.example');
    for (const example of await examples.all()) {
      await example.scrollIntoViewIfNeeded();
      const expected = (await example.locator('pre').nth(1).textContent())!.trim();
      await example.getByRole('button', { name: 'Run' }).click();
      await expect(example.getByRole('button', { name: 'Run' })).toBeVisible();
      const actual = (await output(example).textContent())!.trim();
      if (expected.includes('TypeError')) expect(actual).toContain(expected.split('\n').at(-1));
      else expect(actual).toBe(expected);
    }
  });

  test('stops an infinite loop and stays ready', async ({ page }) => {
    const example = await runCode(page, 'print("go")\nwhile True:\n    pass');
    await expect(output(example)).toContainText('go');
    const started = Date.now();
    await example.getByRole('button', { name: 'Stop' }).click();
    await expect(output(example)).toContainText('Stopped.');
    expect(Date.now() - started).toBeLessThan(1500);
    await runCode(page, 'print("again")');
    await expect(output(example)).toHaveText('again\n', { timeout: 1500 });
  });

  test('stops a program that ignores KeyboardInterrupt', async ({ page }) => {
    const code =
      'print("go")\nwhile True:\n    try:\n        while True: pass\n    except BaseException: pass';
    const example = await runCode(page, code);
    await expect(output(example)).toContainText('go');
    await example.getByRole('button', { name: 'Stop' }).click();
    await expect(output(example)).toContainText('Stopped.', { timeout: 5000 });
    await runCode(page, 'print("again")');
    await expect(output(example)).toHaveText('again\n');
  });

  test('stops time.sleep', async ({ page }) => {
    const example = await runCode(page, 'import time\nprint("go")\ntime.sleep(30)');
    await expect(output(example)).toContainText('go');
    await example.getByRole('button', { name: 'Stop' }).click();
    await expect(output(example)).toContainText('Stopped.', { timeout: 5000 });
  });

  test('survives endless printing', async ({ page }) => {
    const example = await runCode(page, 'while True:\n    print("x" * 50)');
    await expect(output(example)).toContainText('Output is too long');
    await example.getByRole('button', { name: 'Stop' }).click();
    await expect(output(example)).toContainText('Stopped.');
  });

  test('reads input while the program runs', async ({ page }) => {
    const code = 'name = input("Name: ")\nage = int(input("Age: "))\nprint(name, age + 1)';
    const example = await runCode(page, code);
    const field = example.getByLabel('Program input');
    await expect(output(example)).toHaveText('Name: ');
    await field.fill('आशा');
    await field.press('Enter');
    await expect(output(example)).toContainText('Age: ');
    await field.fill('30');
    await field.press('Enter');
    await expect(output(example)).toHaveText('Name: आशा\nAge: 30\nआशा 31\n');
  });

  test('stops while waiting for input', async ({ page }) => {
    const example = await runCode(page, 'input("Name: ")');
    await expect(example.getByLabel('Program input')).toBeVisible();
    await example.getByRole('button', { name: 'Stop' }).click();
    await expect(output(example)).toContainText('Stopped.', { timeout: 1500 });
  });

  test('shows only learner code in a traceback', async ({ page }) => {
    const example = await runCode(page, 'def f():\n    return 1 / 0\n\nf()');
    await expect(output(example)).toContainText('ZeroDivisionError: division by zero');
    const text = (await output(example).textContent())!;
    expect(text).toContain('File "main.py", line 2, in f');
    expect(text).toContain('return 1 / 0');
    expect(text).not.toContain('_runner');
  });

  test('keeps runs separate, and supports files and asyncio', async ({ page }) => {
    const example = await runCode(page, 'secret = 1\nopen("a.txt", "w").write("x")\nprint("ok")');
    await expect(output(example)).toHaveText('ok\n');
    await runCode(
      page,
      'import os, asyncio\nasync def f():\n    await asyncio.sleep(0.01)\n    return "done"\nprint("secret" in globals(), os.listdir(), asyncio.run(f()))',
    );
    await expect(output(example)).toHaveText('False [] done\n');
  });

  test('loads libraries and shows charts', async ({ page }) => {
    const example = await runCode(
      page,
      'import numpy as np, pandas as pd\nimport matplotlib.pyplot as plt\nprint(pd.Series(np.arange(4)).sum())\nplt.plot([1, 3, 2])\nplt.show()',
    );
    await expect(example.getByAltText('Figure 1')).toBeVisible();
    await expect(output(example)).toHaveText('6\n');
  });

  test('checks an exercise', async ({ page }) => {
    const exercise = page.locator('#exercise-delivery-charge');
    await exercise.scrollIntoViewIfNeeded();
    await exercise.getByRole('button', { name: 'Check answer' }).click();
    await expect(exercise.getByText('0 of 4 tests passed.')).toBeVisible();
    await exercise
      .locator('.cm-content')
      .fill(
        'def delivery_charge(distance, rate=8, minimum=40):\n    return max(distance * rate, minimum)',
      );
    await exercise.getByRole('button', { name: 'Check answer' }).click();
    await expect(exercise.getByText('All 4 tests passed.')).toBeVisible();
  });

  test('checks a predicted output', async ({ page }) => {
    const exercise = page.locator('#exercise-match-the-arguments');
    const answer = exercise.getByRole('textbox');
    await answer.fill('wrong');
    await exercise.getByRole('button', { name: 'Check answer' }).click();
    await expect(exercise.getByText('Not correct yet')).toBeVisible();
    await answer.fill('Meera student Pune\nMeera student Goa\nMeera teacher Pune');
    await exercise.getByRole('button', { name: 'Check answer' }).click();
    await expect(exercise.getByText('Correct.')).toBeVisible();
  });
});

test.describe('without cross-origin isolation', () => {
  test.beforeEach(async ({ page }) => {
    await page.route(`**${CHAPTER}`, async (route) => {
      const response = await route.fetch();
      const headers = response.headers();
      delete headers['cross-origin-opener-policy'];
      delete headers['cross-origin-embedder-policy'];
      await route.fulfill({ response, headers });
    });
    await page.goto(CHAPTER);
    expect(await page.evaluate(() => crossOriginIsolated)).toBe(false);
  });

  test('runs and stops by restarting Python', async ({ page }) => {
    const example = await runCode(page, 'print("go")\nwhile True:\n    pass');
    await expect(output(example)).toContainText('go');
    await example.getByRole('button', { name: 'Stop' }).click();
    await expect(output(example)).toContainText('Stopped.');
    await runCode(page, 'print("again")');
    await expect(output(example)).toHaveText('again\n');
  });
});
