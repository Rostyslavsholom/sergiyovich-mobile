import { test, expect, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
async function onboard(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "До першого відкриття" }).click();
  await expect(
    page.getByRole("button", { name: "Почати добірку" }),
  ).toBeVisible();
}
async function answer(page: Page, label: string) {
  await page.getByRole("radio", { name: label, exact: true }).click();
  await page
    .getByRole("button", { name: "Перевірити відповідь", exact: true })
    .click();
  await page.getByRole("button", { name: "Далі", exact: true }).click();
}
test("daily flow, all four formats, reload resume and no duplicate rewards", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await onboard(page);
  await page.getByRole("button", { name: "Почати добірку" }).click();
  await page
    .getByRole("button", { name: "Перевірити себе", exact: true })
    .click();
  await page.getByRole("radio", { name: "Червону", exact: true }).click();
  await page
    .getByRole("button", { name: "Перевірити відповідь", exact: true })
    .click();
  await page.reload();
  await expect(page.getByText("Саме так!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Далі", exact: true }).click();
  await answer(page, "Міф");
  await expect(
    page.getByText("+20 XP за перше проходження", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Наступна історія", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Перевірити себе", exact: true })
    .click();
  await page.getByRole("button", { name: "Запитання без зображення" }).click();
  await answer(page, "Паливний пістолет");
  await answer(page, "На зміну тиску в механізмі");
  await page
    .getByRole("button", { name: "Наступна історія", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Перевірити себе", exact: true })
    .click();
  const numeric = page.getByRole("textbox", {
    name: "Числова відповідь, км/с",
  });
  await numeric.fill("abc");
  await page
    .getByRole("button", { name: "Перевірити відповідь", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText("Введи число");
  await numeric.fill("300000");
  await page
    .getByRole("button", { name: "Перевірити відповідь", exact: true })
    .click();
  await page.getByRole("button", { name: "Далі", exact: true }).click();
  await answer(page, "Міф");
  await page
    .getByRole("button", { name: "Підсумок сесії", exact: true })
    .click();
  await page.getByRole("button", { name: "Подивитися прогрес" }).click();
  await expect(page.getByText(/70 XP/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/70 XP/)).toBeVisible();
  await page.getByRole("tab", { name: "Світи", exact: true }).click();
  await page
    .getByRole("button", { name: "Відкрити: Чому море насправді синє?" })
    .click();
  await page.getByRole("button", { name: "Почати урок", exact: true }).click();
  await page
    .getByRole("button", { name: "Перевірити себе", exact: true })
    .click();
  await answer(page, "Червону");
  await answer(page, "Міф");
  await expect(
    page.getByText("Урок уже є у твоїх знаннях", { exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("saved/search, dark/light theme, paths, game and two-step reset", async ({
  page,
}) => {
  await onboard(page);
  await page.getByRole("tab", { name: "Світи", exact: true }).click();
  await page.getByRole("textbox", { name: "Пошук у бібліотеці" }).fill("море");
  await expect(page.getByRole("button", { name: /Відкрити:/ })).toHaveCount(1);
  await page
    .getByRole("button", { name: "Зберегти матеріал", exact: true })
    .click();
  await page.getByRole("button", { name: "Збережені матеріали" }).click();
  await expect(page.getByRole("button", { name: /Відкрити:/ })).toHaveCount(1);
  await page.goto("/settings");
  await page.getByRole("radio", { name: "Світла", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("radio", { name: "Світла", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("radio", { name: "Темна", exact: true }).click();
  await page.goto("/knowledge");
  await page
    .getByRole("button", { name: "Прихована інженерія", exact: true })
    .click();
  await expect(page.getByText("Що розберемо", { exact: true })).toBeVisible();
  await page.goto("/games");
  await page.getByRole("button", { name: "Зіграти короткий раунд" }).click();
  await answer(page, "Міф");
  await page.getByRole("button", { name: "Наступне твердження" }).click();
  await answer(page, "Міф");
  await page.getByRole("button", { name: "Підсумок сесії" }).click();
  await page.getByRole("button", { name: "Подивитися прогрес" }).click();
  await expect(page.getByText(/0 XP/)).toBeVisible();
  await page.goto("/settings");
  await page.getByRole("button", { name: "Очистити дані прототипу" }).click();
  await page.getByRole("button", { name: "Скасувати видалення" }).click();
  await expect(
    page.getByRole("button", { name: "Очистити дані прототипу" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Очистити дані прототипу" }).click();
  await page
    .getByRole("button", { name: "Так, видалити весь локальний прогрес" })
    .click();
  await expect(
    page.getByRole("button", { name: "До першого відкриття" }),
  ).toBeVisible();
});
test("phone widths have no horizontal overflow and capture approved direction", async ({
  page,
}) => {
  await onboard(page);
  await mkdir("docs/learning-cycle", { recursive: true });
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const cta = await page
    .getByRole("button", { name: "Почати добірку", exact: true })
    .boundingBox();
  const nav = await page
    .getByRole("tab", { name: "Сьогодні", exact: true })
    .boundingBox();
  expect(cta).not.toBeNull();
  expect(nav).not.toBeNull();
  expect(cta!.y + cta!.height).toBeLessThan(nav!.y);
  await page.screenshot({
    path: "docs/learning-cycle/today-dark.png",
    fullPage: true,
  });
  await page.goto("/settings");
  await page.getByRole("radio", { name: "Світла", exact: true }).click();
  await page.goto("/discover");
  await expect(
    page.getByRole("textbox", { name: "Пошук у бібліотеці" }),
  ).toBeVisible();
  await page.screenshot({
    path: "docs/learning-cycle/worlds-light.png",
    fullPage: true,
  });
});

test("atlas worlds filter real lessons and water experiment persists without early reward", async ({
  page,
}) => {
  await onboard(page);
  await page.getByRole("tab", { name: "Світи", exact: true }).click();
  await page
    .getByRole("radio", { name: "Світ: Майстерня", exact: true })
    .click();
  await expect(page.getByRole("button", { name: /Відкрити:/ })).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: /Відкрити: Як пістолет/ }),
  ).toBeVisible();
  await page.screenshot({ path: "docs/learning-cycle/worlds-dark.png" });
  await page.setViewportSize({ width: 320, height: 844 });
  for (const name of [
    "Світ: Обсерваторія",
    "Світ: Майстерня",
    "Світ: Бібліотека людини",
  ]) {
    const box = await page
      .getByRole("radio", { name, exact: true })
      .boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("radio", { name: "Список", exact: true }).click();
  await page
    .getByRole("button", { name: "Світ: Обсерваторія", exact: true })
    .click();
  await expect(page.getByRole("button", { name: /Відкрити:/ })).toHaveCount(2);
  await page.getByRole("tab", { name: "Сьогодні", exact: true }).click();
  await page.getByRole("button", { name: "Почати добірку" }).click();
  await page.getByRole("radio", { name: "Глибше", exact: true }).click();
  await expect(
    page.getByText("Шлях світла у воді", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Спробувати самому" }).click();
  await page.getByRole("radio", { name: "Синього", exact: true }).click();
  await page
    .getByRole("radio", { name: "Дуже довгий шлях", exact: true })
    .click();
  await expect(page.getByTestId("experiment-description")).toContainText(
    "Червоного залишилося менше",
  );
  await page.screenshot({ path: "docs/learning-cycle/experiment-dark.png" });
  await page.reload();
  await expect(
    page.getByRole("radio", { name: "Синього", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(
    page.getByRole("radio", { name: "Дуже довгий шлях", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.goto("/progress");
  await expect(page.getByText(/0 XP/)).toBeVisible();
  await expect(page.getByText("Ще не знайдено", { exact: false })).toHaveCount(
    3,
  );
  await page.goto("/learn");
  await page.getByRole("button", { name: "Перейти до запитань" }).click();
  await expect(
    page.getByRole("radio", { name: "Червону", exact: true }),
  ).toBeVisible();
  await page.goto("/settings");
  await page.getByRole("radio", { name: "Без підказок", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("radio", { name: "Без підказок", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.goto("/");
  await expect(
    page.getByText("Ліхтарик підказує", { exact: true }),
  ).toHaveCount(0);
});
