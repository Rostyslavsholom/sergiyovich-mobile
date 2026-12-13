import { test, expect, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
async function onboard(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "До першого відкриття" }).click();
  await mkdir("docs/learning-cycle", { recursive: true });
}
async function openLab(page: Page, id: string) {
  await page.goto(`/article/${id}`);
  await page.getByRole("button", { name: "Почати урок", exact: true }).click();
  await page.getByRole("button", { name: "Спробувати самому" }).click();
}
async function skip(page: Page) {
  await page
    .getByRole("button", { name: "Поки не знаю — показати пояснення" })
    .click();
  await page.getByRole("button", { name: "Далі", exact: true }).click();
}
async function endLesson(page: Page) {
  await skip(page);
  await skip(page);
  await page.getByRole("button", { name: "Підсумок сесії" }).click();
}
test("fuel and attention visual labs persist controls and reveal without early XP", async ({
  page,
}) => {
  await onboard(page);
  await openLab(page, "lesson-fuel-nozzle");
  await page
    .getByRole("radio", { name: "Відраховує літри", exact: true })
    .click();
  await page
    .getByRole("radio", { name: "На рівні отвору", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("radio", { name: "На рівні отвору", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(
    page.getByText("Паливо перекрило отвір", { exact: true }),
  ).toBeVisible();
  await page
    .getByText("Паливо перекрило отвір", { exact: true })
    .scrollIntoViewIfNeeded();
  await page.screenshot({ path: "docs/learning-cycle/fuel-lab-dark.png" });
  await page.goto("/progress");
  await expect(page.getByText(/0 XP/)).toBeVisible();
  await page.goto("/learn");
  await page.getByRole("button", { name: "Перейти до запитань" }).click();
  await endLesson(page);
  await openLab(page, "lesson-attention");
  await page.getByRole("button", { name: "Показати сцену" }).click();
  await page
    .getByRole("button", { name: "Сховати сцену й відповісти" })
    .click();
  await page.getByRole("radio", { name: "Чотири", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("radio", { name: "Чотири", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Розібрати сцену" }).click();
  await page.reload();
  await expect(
    page.getByText("Чотири квадрати — і ще одна деталь", { exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "docs/learning-cycle/attention-lab-dark.png" });
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/progress");
  await expect(page.getByText(/20 XP/)).toBeVisible();
});
test("attention has an independent accessible text scenario", async ({
  page,
}) => {
  await onboard(page);
  await openLab(page, "lesson-attention");
  await page.getByRole("button", { name: "Текстовий сценарій" }).click();
  await expect(page.getByText(/Людина уважно звіряє числа/)).toBeVisible();
  await page.getByRole("button", { name: "Поміркувати про ситуацію" }).click();
  await page
    .getByRole("radio", { name: "Може пропустити повідомлення", exact: true })
    .click();
  await page.getByRole("button", { name: "Розібрати сцену" }).click();
  await page.reload();
  await expect(
    page.getByText("Дивитися — ще не означає помічати", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Перейти до запитань" }).click();
  await endLesson(page);
  await page.goto("/progress");
  await expect(page.getByText(/20 XP/)).toBeVisible();
});
test("tomorrow review advances correct answers and postpones skips; reload cannot duplicate XP", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2030-06-10T10:00:00Z") });
  await onboard(page);
  await page.goto("/article/lesson-ocean-blue");
  await page.getByRole("button", { name: "Почати урок", exact: true }).click();
  await page
    .getByRole("button", { name: "Перевірити себе", exact: true })
    .click();
  await endLesson(page);
  await page.goto("/review");
  await expect(
    page.getByText("На сьогодні все", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("11 червня", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Пригадати за розкладом" }),
  ).toHaveCount(0);
  // Move the local clock, not persisted progress; this models a genuine next visit.
  await page.clock.fastForward(24 * 60 * 60 * 1000);
  await expect(
    page.getByText("Час пригадати: 2", { exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "docs/learning-cycle/review-due-dark.png" });
  await page.getByRole("button", { name: "Пригадати за розкладом" }).click();
  await page.getByRole("radio", { name: "Червону", exact: true }).click();
  await page
    .getByRole("button", { name: "Перевірити відповідь", exact: true })
    .click();
  await page.reload();
  await expect(page.getByText("Саме так!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Далі", exact: true }).click();
  await skip(page);
  await expect(
    page.getByText("У цій сесії +5 XP", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Підсумок сесії" }).click();
  await page.goto("/progress");
  await expect(page.getByText(/25 XP/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/25 XP/)).toBeVisible();
  await page.goto("/settings");
  await page.getByRole("radio", { name: "Світла", exact: true }).click();
  await page.goto("/review");
  await expect(page.getByText("12 червня", { exact: true })).toBeVisible();
  await expect(page.getByText("14 червня", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Пригадати за розкладом" }),
  ).toHaveCount(0);
  await page.screenshot({
    path: "docs/learning-cycle/review-schedule-light.png",
  });
});
test("older v1 storage upgrades in app while keeping pending feedback and bookmarks", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "sergiyovich-prototype-v1",
      JSON.stringify({
        version: 1,
        onboarded: true,
        interests: [],
        theme: "dark",
        saved: ["article-ocean-blue"],
        read: [],
        completed: { "lesson-ocean-blue": "2026-12-08T12:00:00Z" },
        days: ["2026-12-08"],
        awards: { "lesson:lesson-ocean-blue": 20 },
        session: {
          id: "legacy-test",
          day: "2026-12-08",
          lessonIds: ["lesson-ocean-blue"],
          lessonIndex: 0,
          questionIndex: 0,
          phase: "feedback",
          kind: "single",
          awardedLessonIds: [],
          answers: { "q-ocean-absorption": { answer: "red", correct: true } },
        },
      }),
    ),
  );
  await page.reload();
  await page.goto("/learn");
  await expect(page.getByText("Саме так!", { exact: true })).toBeVisible();
  await page.goto("/saved");
  await expect(page.getByRole("button", { name: /Відкрити:/ })).toHaveCount(1);
  await page.goto("/progress");
  await expect(page.getByText(/20 XP/)).toBeVisible();
  await page.goto("/review");
  await expect(
    page.getByText("На сьогодні все", { exact: true }),
  ).toBeVisible();
});
