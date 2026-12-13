import { test } from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../src/data/lessons.ts";
import { addDays, localDay, validDay } from "../src/domain/calendar.ts";
import {
  freshProgress,
  completeLesson,
  restoreProgress,
  questionsFor,
  totalXp,
} from "../src/domain/engine.ts";
import {
  activeReviews,
  applyReview,
  dueReviews,
  reviewKey,
  seedLessonReview,
  selectReview,
} from "../src/domain/review.ts";
import { reducer } from "../src/state/reducer.ts";
const ocean = lessons[0];
const q = ocean.questions[0];
function learned(day = "2030-03-30", all = false) {
  return (all ? lessons : [ocean]).reduce(
    (p, lesson) =>
      seedLessonReview(completeLesson(p, lesson.id, day), lesson, day),
    freshProgress(),
  );
}
function finish(p) {
  for (let i = 0; i < 80 && p.session.phase !== "done"; i++)
    p = reducer(
      p,
      p.session.phase === "lesson"
        ? { type: "questions" }
        : p.session.phase === "question"
          ? { type: "answer", answer: null }
          : { type: "next" },
    );
  assert.equal(p.session.phase, "done");
  return p;
}
test("review uses calendar days over leap dates, year boundaries and DST", () => {
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2030-12-31", 1), "2031-01-01");
  assert.equal(addDays("2030-03-30", 1), "2030-03-31");
  assert.equal(addDays("2030-10-26", 1), "2030-10-27");
  assert.equal(validDay("2030-02-29"), false);
  assert.throws(() => addDays("not-a-date", 1));
});
test("first completed lesson seeds tomorrow, replay never resets existing review", () => {
  const p = learned();
  assert.equal(activeReviews(p).length, 2);
  assert.equal(dueReviews(p, "2030-03-30").length, 0);
  assert.equal(dueReviews(p, "2030-03-31").length, 2);
  assert.deepEqual(seedLessonReview(p, ocean, "2030-04-15").review, p.review);
  assert.equal(totalXp(p), 20);
});
test("correct due answers advance through 3/7/14/30 days and cap stage", () => {
  let p = learned();
  let day = "2030-03-31";
  for (const interval of [3, 7, 14, 30, 30]) {
    p = applyReview(p, ocean, q, true, day).progress;
    assert.equal(p.review[reviewKey(q)].due, addDays(day, interval));
    day = addDays(day, interval);
  }
  assert.equal(p.review[reviewKey(q)].stage, 4);
});
test("wrong answer resets stage, skip retains stage, neither causes immediate retry", () => {
  const advanced = applyReview(
    learned(),
    ocean,
    q,
    true,
    "2030-03-31",
  ).progress;
  const skipped = applyReview(advanced, ocean, q, null, "2030-04-03");
  assert.equal(skipped.xp, 0);
  assert.equal(skipped.progress.review[reviewKey(q)].stage, 1);
  assert.equal(skipped.progress.review[reviewKey(q)].due, "2030-04-04");
  const wrong = applyReview(skipped.progress, ocean, q, false, "2030-04-04");
  assert.equal(wrong.xp, 5);
  assert.equal(wrong.progress.review[reviewKey(q)].stage, 0);
  assert.equal(wrong.progress.review[reviewKey(q)].lapses, 1);
  assert.equal(wrong.progress.review[reviewKey(q)].due, "2030-04-05");
});
test("early, repeated, skipped or unlearned review cannot farm XP or learning days", () => {
  const p = learned();
  assert.equal(applyReview(p, ocean, q, true, "2030-03-30").progress, p);
  const skipped = applyReview(p, ocean, q, null, "2030-03-31").progress;
  assert.deepEqual(skipped.days, p.days);
  assert.equal(totalXp(skipped), totalXp(p));
  assert.equal(
    applyReview(skipped, ocean, q, true, "2030-03-31").progress,
    skipped,
  );
  const unlearned = { ...p, completed: {} };
  assert.equal(
    applyReview(unlearned, ocean, q, true, "2030-03-31").progress,
    unlearned,
  );
});
test("review awards cap at 25 per day; schedule and days still update after cap", () => {
  let p = learned("2030-03-30", true);
  const original = totalXp(p);
  for (const lesson of lessons)
    for (const question of lesson.questions)
      p = applyReview(p, lesson, question, true, "2030-03-31").progress;
  assert.equal(totalXp(p) - original, 25);
  assert.equal(
    activeReviews(p).filter((r) => r.lastReviewedOn === "2030-03-31").length,
    8,
  );
  assert.ok(p.days.includes("2030-03-31"));
});
test("selection is deterministic, diverse, at most five; retired assessments are inactive", () => {
  const p = learned("2030-03-30", true);
  const selected = selectReview(p, "2030-03-31");
  assert.equal(selected.length, 5);
  assert.equal(new Set(selected.slice(0, 4).map((x) => x.lessonId)).size, 4);
  assert.deepEqual(selectReview(p, "2030-03-31"), selected);
  const changed = { ...q, assessmentVersion: "old-assessment" };
  p.review[reviewKey(changed)] = {
    ...p.review[reviewKey(q)],
    assessmentVersion: changed.assessmentVersion,
  };
  assert.equal(activeReviews(p).length, 8);
});
test("review answer, schedule and reward persist together, duplicate submit is ignored", (t) => {
  t.mock.timers.enable({
    apis: ["Date"],
    now: new Date(2030, 2, 31, 12).getTime(),
  });
  let p = reducer(learned(), { type: "start_review" });
  assert.equal(p.session.kind, "review");
  assert.equal(p.session.reviewQuestionIds.length, 2);
  p = reducer(p, { type: "answer", answer: null });
  p = reducer(p, { type: "next" });
  const current = questionsFor(ocean, "review", p.session.reviewQuestionIds)[
    p.session.questionIndex
  ];
  p = reducer(p, {
    type: "answer",
    answer: current.type === "boolean" ? false : "red",
  });
  assert.equal(p.session.reviewXp, 5);
  const restored = restoreProgress(JSON.stringify(p));
  assert.deepEqual(restored, p);
  assert.equal(reducer(restored, { type: "answer", answer: null }), restored);
  assert.equal(totalXp(finish(restored)), 25);
});
test("practice and games leave schedule unchanged and no due items means no new session", (t) => {
  t.mock.timers.enable({
    apis: ["Date"],
    now: new Date(2030, 2, 30, 12).getTime(),
  });
  const p = learned();
  assert.equal(reducer(p, { type: "start_review" }), p);
  for (const kind of ["practice", "game"]) {
    const done = finish(reducer(p, { type: "start", ids: [ocean.id], kind }));
    assert.deepEqual(done.review, p.review);
    assert.equal(totalXp(done), totalXp(p));
  }
});
test("legacy v1 upgrade preserves pending feedback, XP and bookmarks and seeds one quiet day", () => {
  const p = learned();
  delete p.review;
  p.saved = [ocean.articleId];
  p.session = reducer(freshProgress(), {
    type: "start",
    ids: [ocean.id],
    kind: "single",
  }).session;
  p.session.phase = "feedback";
  p.session.answers[q.id] = { answer: "red", correct: true };
  const restored = restoreProgress(JSON.stringify(p));
  assert.deepEqual(restored.session, p.session);
  assert.deepEqual(restored.saved, p.saved);
  assert.deepEqual(restored.awards, p.awards);
  assert.equal(restored.review[reviewKey(q)].due, addDays(localDay(), 1));
  assert.deepEqual(restoreProgress(JSON.stringify(restored)), restored);
});
test("corrupt schedules and changed pinned assessment versions are rejected", (t) => {
  t.mock.timers.enable({
    apis: ["Date"],
    now: new Date(2030, 2, 31, 12).getTime(),
  });
  for (const patch of [
    { stage: 5 },
    { stage: 1.5 },
    { due: "2030-02-30" },
    { lastReviewedOn: "bad" },
    { lapses: -1 },
  ]) {
    const p = learned();
    p.review[reviewKey(q)] = { ...p.review[reviewKey(q)], ...patch };
    assert.throws(() => restoreProgress(JSON.stringify(p)));
  }
  const p = reducer(learned(), { type: "start_review" });
  p.session.reviewVersions[p.session.reviewQuestionIds[0]] = "future-version";
  assert.throws(() => restoreProgress(JSON.stringify(p)));
});
test("fuel model persists level and prediction and never awards completion or XP", () => {
  let p = reducer(freshProgress(), {
    type: "start",
    ids: [lessons[1].id],
    kind: "single",
  });
  p = reducer(p, { type: "experiment" });
  p = reducer(p, { type: "fuel_change", level: 1, prediction: "litres" });
  const restored = restoreProgress(JSON.stringify(p));
  assert.deepEqual(restored.session.fuelExperiment, {
    level: 1,
    prediction: "litres",
  });
  assert.equal(totalXp(restored), 0);
  assert.deepEqual(restored.completed, {});
  assert.equal(
    reducer(restored, { type: "attention_start", mode: "text" }),
    restored,
  );
  assert.equal(
    reducer(restored, { type: "questions" }).session.phase,
    "question",
  );
});
test("attention has guarded visual and text paths with persisted reveal", () => {
  for (const mode of ["visual", "text"]) {
    let p = reducer(freshProgress(), {
      type: "start",
      ids: [lessons[3].id],
      kind: "single",
    });
    p = reducer(p, { type: "experiment" });
    assert.equal(reducer(p, { type: "attention_reveal" }), p);
    p = reducer(p, { type: "attention_start", mode });
    p = reducer(p, { type: "attention_hide" });
    assert.equal(
      reducer(p, { type: "attention_answer", answer: "invalid" }),
      p,
    );
    p = reducer(p, {
      type: "attention_answer",
      answer: mode === "visual" ? "4" : "miss",
    });
    p = reducer(p, { type: "attention_reveal" });
    const restored = restoreProgress(JSON.stringify(p));
    assert.equal(restored.session.attentionExperiment.stage, "reveal");
    assert.equal(reducer(restored, { type: "attention_hide" }), restored);
    assert.equal(totalXp(restored), 0);
  }
});
