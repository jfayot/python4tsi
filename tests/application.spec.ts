import { test, expect, type Page } from "@playwright/test";
import first from "../src/content/01.json" with { type: "json" };
async function code(page: Page, value: string) {
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(value);
}
test("parcours, correction, sandbox, évaluation et sauvegarde", async ({
  page,
}, info) => {
  const mobile = info.project.name === "mobile";
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/");
  const click = async (name: string) =>
    page.getByText(name, { exact: true }).first().click();
  const button = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
    await page.screenshot({ path: info.outputPath(name + ".png") });
  };
  await expect(page.locator(".row")).toHaveCount(10);
  await shot("home");
  await button("Semestre 2");
  await expect(page.locator(".row")).toHaveCount(8);
  await click("Commencer le chapitre");
  await expect(page.locator(".cm-content")).toBeVisible();
  await shot("fiche");
  await button("Exécuter");
  await expect(page.locator(".console")).toContainText("12.5", {
    timeout: 15000,
  });
  await click("QCM");
  await page.locator("fieldset").first().locator("input").first().check();
  await expect(page.locator(".choice-explanation")).toHaveCount(0);
  await button("Corriger le QCM");
  await expect(page.locator(".choice-explanation")).toHaveText(
    first.questions[0].explanations[0],
  );
  await expect(page.locator(".question").nth(1)).toContainText("Sans réponse.");
  await page.locator(".question summary").first().click();
  await expect(page.locator(".question details[open]")).toContainText(
    first.questions[0].explanations[2],
  );
  await expect(page.locator(".question p")).toHaveCount(5);
  await click("Exercice 1");
  if (mobile) await button("Passer au code");
  await button("Tester");
  await expect(page.locator(".console")).toContainText("attendu", {
    timeout: 10000,
  });
  await button("Voir la correction");
  await expect(page.locator(".solution")).toContainText("return u * i");
  await code(page, first.exercises[0].solution);
  await button("Tester");
  await expect(page.locator(".result")).toContainText("3/3", {
    timeout: 10000,
  });
  await click("Évaluation");
  await expect(page.locator(".question")).toHaveCount(5);
  // Le quotient 3 est une erreur plausible pour le reste de 19 / 6.
  const modulo = first.questions[7];
  const quotient = modulo.options.indexOf("3");
  for (let i = 0; i < 5; i++)
    await page
      .locator("fieldset")
      .nth(i)
      .locator("input")
      .nth(i === 2 ? quotient : first.questions[i + 5].answer)
      .check();
  await code(page, first.exercises[2].solution);
  await button("Terminer l’évaluation");
  await expect(page.getByText("Chapitre validé !")).toBeVisible({
    timeout: 10000,
  });
  const review = page.locator('[data-pass="true"] .answer-review');
  await expect(review).toContainText(modulo.explanations[quotient]);
  await expect(review).toContainText(modulo.explanations[modulo.answer]);
  await expect(page.locator(".choice-explanation")).toHaveText(
    modulo.explanations[quotient],
  );
  await shot("validation");
  await page.reload();
  await expect(review).toContainText(modulo.explanations[quotient]);
  await expect(page.getByText("Chapitre validé !")).toBeVisible();
  await button("Réessayer");
  await expect(page.getByText("Évaluation · série B")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await button("Terminer et voir la correction sans valider");
  await expect(page.getByText("Correction consultée")).toBeVisible();
  await click("Mes acquis");
  await expect(page.locator(".ring")).toContainText("6%");
  await shot("acquis");
  await page.getByText("Détail de cette tentative").last().click();
  await expect(page.locator("details[open] .mistake")).toHaveText(
    "Votre réponse · 3" + modulo.explanations[quotient],
  );
  await expect(page.locator(".report .good")).toHaveCount(
    first.exercises[2].tests.length,
  );
  await expect(
    page
      .locator("details[open]")
      .getByText("Réponse attendue", { exact: false })
      .first(),
  ).toBeVisible();
  await button("Paramètres");
  const saving = page.waitForEvent("download");
  await button("Exporter ma progression");
  const file = await (await saving).path();
  page.once("dialog", (d) => d.accept());
  await button("Tout réinitialiser");
  await expect(page.locator(".ring")).toContainText("0%");
  await button("Paramètres");
  page.once("dialog", (d) => d.accept());
  await page.locator("input[type=file]").setInputFiles(file);
  await expect(page.locator(".ring")).toContainText("6%");
  expect(errors).toEqual([]);
});
test("erreurs, arrêt, fichiers et tracés", async ({ page }, info) => {
  await page.goto("/#/sandbox");
  const run = async (value: string) => {
    await code(page, value);
    await page.getByText("Exécuter", { exact: true }).click();
  };
  const output = page.locator(".console");
  await run("print(1/0)");
  await expect(output).toContainText("ZeroDivisionError");
  await run("while True: pass");
  await expect(output).toContainText("10 secondes", { timeout: 20000 });
  await run(
    "print(open('mesures.txt').read())\ngraphique([2,4,9])\nimage([[0,255]])",
  );
  await expect(output).toContainText("2 4 9");
  await expect(output.locator("rect")).toHaveCount(2);
  await expect(output.locator(".bars div")).toHaveCount(3);
});
test.describe("Corpus", () => {
  test("les 72 corrections fonctionnent dans le moteur WebAssembly livré", async ({
    page,
  }, info) => {
    test.setTimeout(180000);
    await page.goto("/");
    const { readFileSync } = await import("node:fs");
    for (let n = 1; n <= 18; n++) {
      const c: typeof first = JSON.parse(
        readFileSync(
          "src/content/" + String(n).padStart(2, "0") + ".json",
          "utf8",
        ),
      );
      for (const ex of c.exercises) {
        const output = await page.evaluate(
          (ex) =>
            new Promise<{ ok: boolean }[]>((resolve, reject) => {
              const w = new Worker("./runner.js", { type: "module" });
              w.onmessage = ({ data }) => {
                if (data.ready) return;
                w.terminate();
                if (data.error) reject(new Error(data.error));
                else resolve(data.results);
              };
              w.onerror = () => reject(new Error("Worker"));
              w.postMessage({ code: ex.solution, tests: ex.tests });
            }),
          ex,
        );
        expect(output, ex.title).toHaveLength(ex.tests.length);
        expect(
          output.filter((v) => !v.ok),
          ex.title,
        ).toEqual([]);
      }
    }
  });
});
