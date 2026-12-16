
import test from "node:test";
import assert from "node:assert/strict";

import {
  ResidentInterventionOrchestrator
} from "../src/engine/ResidentInterventionOrchestrator.js";

import {
  HouseholdStabilityEngine
} from "../src/engine/HouseholdStabilityEngine.js";

import {
  CrisisPreventionEngine
} from "../src/engine/CrisisPreventionEngine.js";

import {
  PersonalAdvancementEngine
} from "../src/engine/PersonalAdvancementEngine.js";

test("creates a resident intervention plan", () => {
  const orchestrator = new ResidentInterventionOrchestrator(
    new HouseholdStabilityEngine(),
    new CrisisPreventionEngine(),
    new PersonalAdvancementEngine()
  );

  const plan = orchestrator.createPlan({
    residentId: "resident-001",
    householdId: "household-001",
    needs: [],
    goals: [],
    crisisSignals: [],
    advancementPathways: []
  });

  assert.equal(plan.residentId, "resident-001");
  assert.ok(Array.isArray(plan.recommendedActions));
});

test("includes crisis-related actions for a high-severity signal", () => {
  const orchestrator = new ResidentInterventionOrchestrator(
    new HouseholdStabilityEngine(),
    new CrisisPreventionEngine(),
    new PersonalAdvancementEngine()
  );

  const plan = orchestrator.createPlan({
    residentId: "resident-002",
    householdId: "household-002",
    needs: [],
    goals: [],
    crisisSignals: [
      {
        id: "signal-001",
        residentId: "resident-002",
        domain: "housing",
        description: "Resident reports an urgent housing concern.",
        severity: "high",
        observedAt: new Date("2026-12-01T12:00:00.000Z"),
        source: "resident-reported"
      }
    ],
    advancementPathways: []
  });

  assert.ok(
    plan.recommendedActions.some(
      (action) =>
        action.toLowerCase().includes("review") ||
        action.toLowerCase().includes("crisis")
    )
  );
});

test("does not create advancement actions without pathways", () => {
  const orchestrator = new ResidentInterventionOrchestrator(
    new HouseholdStabilityEngine(),
    new CrisisPreventionEngine(),
    new PersonalAdvancementEngine()
  );

  const plan = orchestrator.createPlan({
    residentId: "resident-003",
    householdId: "household-003",
    needs: [],
    goals: [],
    crisisSignals: [],
    advancementPathways: []
  });

  assert.equal(
    plan.recommendedActions.some(
      (action) => action.toLowerCase().includes("advancement")
    ),
    false
  );
});

test("keeps recommendations associated with the requested resident", () => {
  const orchestrator = new ResidentInterventionOrchestrator(
    new HouseholdStabilityEngine(),
    new CrisisPreventionEngine(),
    new PersonalAdvancementEngine()
  );

  assert.throws(
    () =>
      orchestrator.createPlan({
        residentId: "resident-004",
        householdId: "household-004",
        needs: [
          {
            id: "need-001",
            residentId: "resident-other",
            domain: "food",
            description: "Food support requested",
            priority: "high",
            status: "open",
            createdAt: new Date("2026-12-01T12:00:00.000Z")
          }
        ],
        goals: [],
        crisisSignals: [],
        advancementPathways: []
      }),
    /resident/i
  );
});
