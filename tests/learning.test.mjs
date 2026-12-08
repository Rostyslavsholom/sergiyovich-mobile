import { test } from "node:test";
import assert from "node:assert/strict";
import {
  completeLesson,
  evaluate,
  finishDaily,
  freshProgress,
  levelFor,
  localDay,
  makeSession,
  newLessonIds,
  parseNumber,
  questionsFor,
  restoreProgress,
  totalXp,
} from "../src/domain/engine.ts";
import { reducer } from "../src/state/reducer.ts";
import { lessons } from "../src/data/lessons.ts";
function finish(state) {
  for (let step = 0; step < 60 && state.session.phase !== "done"; step++) {
    const phase = state.session.phase;
    state = reducer(
      state,
      phase === "lesson"
        ? { type: "questions" }
        : phase === "question"
          ? { type: "answer", answer: null }
          : { type: "next" },
    );
  }
  assert.equal(state.session.phase, "done");
  return state;
}
test("numeric locale parsing rejects malformed input rather than guessing", () => {
  assert.equal(parseNumber(" 300000 "), 300000);
  assert.equal(parseNumber("2,5"), 2.5);
  assert.equal(parseNumber("2.5"), 2.5);
  for (const input of [
    "",
    " ",
    "3 000",
    "1,2.3",
    "Infinity",
    "NaN",
    "1e9",
    "300 км",
  ])
    assert.equal(parseNumber(input), undefined, input);
});
test("numeric range is inclusive and never coerces strings", () => {
  const q = lessons[2].questions[0];
  assert.equal(evaluate(q, 290000), true);
  assert.equal(evaluate(q, 310000), true);
  assert.equal(evaluate(q, 289999), false);
  assert.equal(evaluate(q, 310001), false);
  assert.equal(evaluate(q, "300000"), false);
  assert.equal(evaluate(q, NaN), false);
  assert.equal(evaluate(q, null), null);
});
test("selection excludes completed stable IDs and duplicate entries", () => {
  let p = completeLesson(freshProgress(), "a", "2026-12-08");
  assert.deepEqual(newLessonIds(["a", "b", "b", "c"], p), ["b", "c"]);
  assert.deepEqual(newLessonIds(["a"], p), []);
});
test("one completion earns XP once, while another learning day can be recorded", () => {
  const first = completeLesson(freshProgress(), "a", "2026-12-08");
  assert.equal(totalXp(first), 20);
  assert.equal(completeLesson(first, "a", "2026-12-08"), first);
  const again = completeLesson(first, "a", "2026-12-09");
  assert.equal(totalXp(again), 20);
  assert.equal(again.days.length, 2);
  assert.equal(again.completed.a, first.completed.a);
});
test("daily bonus is deduplicated independently from lesson rewards", () => {
  const first = finishDaily(freshProgress(), "2026-12-08");
  assert.equal(finishDaily(first, "2026-12-08"), first);
  assert.equal(totalXp(finishDaily(first, "2026-12-09")), 20);
});
test("double submit cannot overwrite a committed answer or skip feedback", () => {
  let state = reducer(freshProgress(), {
    type: "start",
    ids: [lessons[0].id],
    kind: "single",
  });
  state = reducer(state, { type: "questions" });
  state = reducer(state, { type: "answer", answer: "red" });
  const same = reducer(state, { type: "answer", answer: "blue" });
  assert.equal(same, state);
  assert.equal(same.session.answers["q-ocean-absorption"].correct, true);
  assert.equal(state.session.phase, "feedback");
});
test("daily session survives serialization and awards exactly 70 XP for 3 lessons", () => {
  let state = reducer(freshProgress(), {
    type: "start",
    ids: lessons.slice(0, 3).map((x) => x.id),
    kind: "daily",
  });
  state = reducer(state, { type: "questions" });
  state = reducer(state, { type: "answer", answer: "red" });
  const restored = restoreProgress(JSON.stringify(state));
  assert.deepEqual(restored, state);
  const finished = finish(restored);
  assert.equal(totalXp(finished), 70);
  assert.equal(Object.keys(finished.completed).length, 3);
  assert.equal(finished.session.awardedLessonIds.length, 3);
  assert.equal(Object.keys(finished.session.answers).length, 6);
  assert.equal(totalXp(reducer(finished, { type: "next" })), 70);
});
test("replaying lesson does not claim a new award or reissue XP", () => {
  const first = finish(
    reducer(freshProgress(), {
      type: "start",
      ids: [lessons[0].id],
      kind: "single",
    }),
  );
  const again = finish(
    reducer(first, { type: "start", ids: [lessons[0].id], kind: "single" }),
  );
  assert.equal(totalXp(again), 20);
  assert.deepEqual(again.session.awardedLessonIds, []);
});
test("unfinished session cannot be replaced by another lesson", () => {
  const first = reducer(freshProgress(), {
    type: "start",
    ids: [lessons[0].id],
    kind: "single",
  });
  assert.equal(
    reducer(first, { type: "start", ids: [lessons[1].id], kind: "single" }),
    first,
  );
});
test("game contains true/false only and never marks lessons complete or awards XP", () => {
  assert.ok(
    questionsFor(lessons[2], "game").every((q) => q.type === "boolean"),
  );
  const state = finish(
    reducer(freshProgress(), {
      type: "start",
      ids: [lessons[2].id, lessons[0].id],
      kind: "game",
    }),
  );
  assert.equal(totalXp(state), 0);
  assert.equal(Object.keys(state.completed).length, 0);
  assert.equal(Object.keys(state.session.answers).length, 2);
});
test("corrupted or future state is rejected without silently resetting it", () => {
  assert.throws(() => restoreProgress("{"));
  assert.throws(() =>
    restoreProgress(JSON.stringify({ ...freshProgress(), version: 2 })),
  );
  assert.throws(() =>
    restoreProgress(
      JSON.stringify({ ...freshProgress(), awards: { bad: -20 } }),
    ),
  );
  assert.throws(() =>
    restoreProgress(JSON.stringify({ ...freshProgress(), saved: [null] })),
  );
  assert.throws(() =>
    restoreProgress(
      JSON.stringify({
        ...freshProgress(),
        session: { ...makeSession(["a"], "single"), lessonIndex: 9 },
      }),
    ),
  );
});
test("level thresholds reflect earned XP, with finite range at highest level", () => {
  assert.equal(levelFor(0).name, "Допитливий");
  assert.equal(levelFor(100).name, "Спостерігач");
  assert.equal(levelFor(300).name, "Дослідник");
  assert.equal(levelFor(6000).fraction, 1);
  assert.equal(levelFor(6000).next, null);
});
