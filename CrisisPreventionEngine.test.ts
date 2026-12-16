
import test from "node:test";
import assert from "node:assert/strict";

import {
  CrisisPreventionEngine
} from "../src/engine/CrisisPreventionEngine.js";

import type {
  CrisisSignal
} from "../src/engine/CrisisPreventionEngine.js";

test("creates an assessment from resident crisis signals", () => {
  const engine = new CrisisPreventionEngine();

  const signals: CrisisSignal[] = [
    {
      id: "signal-001",
      residentId: "resident-001",
      domain: "housing",
      description: "Resident reports a possible eviction notice.",
      severity: "high",
      observedAt: new Date("2026-12-01T12:00:00.000Z"),
      source: "resident-reported"
    }
  ];

  const assessment = engine.assess(
    "resident-001",
    signals
  );

  assert.equal(assessment.residentId, "resident-001");
  assert.equal(assessment.signals.length, 1);
  assert.equal(assessment.requiresHumanReview, true);
});

test("does not classify an empty signal list as a crisis", () => {
  const engine = new CrisisPreventionEngine();

  const assessment = engine.assess(
    "resident-002",
    []
  );

  assert.equal(assessment.signals.length, 0);
  assert.equal(assessment.requiresHumanReview, false);
});

test("records a human review decision", () => {
  const engine = new CrisisPreventionEngine();

  const assessment = engine.assess(
    "resident-003",
    [
      {
        id: "signal-002",
        residentId: "resident-003",
        domain: "utilities",
        description: "Resident reports a utility shutoff warning.",
        severity: "medium",
        observedAt: new Date("2026-12-01T12:00:00.000Z"),
        source: "resident-reported"
      }
    ]
  );

  const reviewed = engine.recordReview(
    assessment.id,
    {
      reviewerId: "reviewer-001",
      reviewedAt: new Date("2026-12-02T12:00:00.000Z"),
      decision: "support-recommended",
      notes: "Discuss available utility assistance resources."
    }
  );

  assert.equal(reviewed.reviewStatus, "reviewed");
  assert.equal(reviewed.review?.reviewerId, "reviewer-001");
});

test("lists assessments awaiting human review", () => {
  const engine = new CrisisPreventionEngine();

  engine.assess("resident-004", [
    {
      id: "signal-003",
      residentId: "resident-004",
      domain: "employment",
      description: "Resident reports an unexpected loss of employment.",
      severity: "high",
      observedAt: new Date("2026-12-01T12:00:00.000Z"),
      source: "resident-reported"
    }
  ]);

  const pending = engine.getPendingReviews();

  assert.equal(pending.length, 1);
  assert.equal(pending[0]?.residentId, "resident-004");
});

test("rejects a signal belonging to another resident", () => {
  const engine = new CrisisPreventionEngine();

  const signals: CrisisSignal[] = [
    {
      id: "signal-004",
      residentId: "resident-other",
      domain: "food",
      description: "Resident reports difficulty accessing food.",
      severity: "medium",
      observedAt: new Date("2026-12-01T12:00:00.000Z"),
      source: "resident-reported"
    }
  ];

  assert.throws(
    () => engine.assess("resident-005", signals),
    /resident/i
  );
});
