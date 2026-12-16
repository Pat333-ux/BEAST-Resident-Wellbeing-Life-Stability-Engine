
import test from "node:test";
import assert from "node:assert/strict";

import {
  createEmptyWellbeingProfile,
  isConsentActive
} from "../src/domain/WellbeingCore.js";

import type {
  ResidentConsent
} from "../src/domain/WellbeingCore.js";

test("creates an empty wellbeing profile for a resident", () => {
  const profile = createEmptyWellbeingProfile("resident-001");

  assert.equal(profile.residentId, "resident-001");
  assert.deepEqual(profile.needs, []);
  assert.deepEqual(profile.goals, []);
  assert.deepEqual(profile.progress, []);
  assert.deepEqual(profile.consents, []);
});

test("rejects an empty resident identifier", () => {
  assert.throws(
    () => createEmptyWellbeingProfile(""),
    /resident/i
  );
});

test("recognizes active resident consent", () => {
  const consent: ResidentConsent = {
    id: "consent-001",
    residentId: "resident-001",
    providerId: "provider-001",
    purpose: "housing referral",
    grantedAt: new Date("2026-01-01T00:00:00.000Z"),
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
    revokedAt: null
  };

  assert.equal(
    isConsentActive(consent, new Date("2026-06-01T00:00:00.000Z")),
    true
  );
});

test("rejects consent after its expiration date", () => {
  const consent: ResidentConsent = {
    id: "consent-002",
    residentId: "resident-001",
    providerId: "provider-001",
    purpose: "food assistance referral",
    grantedAt: new Date("2026-01-01T00:00:00.000Z"),
    expiresAt: new Date("2026-06-01T00:00:00.000Z"),
    revokedAt: null
  };

  assert.equal(
    isConsentActive(consent, new Date("2026-07-01T00:00:00.000Z")),
    false
  );
});

test("rejects consent that has been revoked", () => {
  const consent: ResidentConsent = {
    id: "consent-003",
    residentId: "resident-001",
    providerId: "provider-001",
    purpose: "employment referral",
    grantedAt: new Date("2026-01-01T00:00:00.000Z"),
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
    revokedAt: new Date("2026-03-01T00:00:00.000Z")
  };

  assert.equal(
    isConsentActive(consent, new Date("2026-06-01T00:00:00.000Z")),
    false
  );
});

test("rejects consent before its grant date", () => {
  const consent: ResidentConsent = {
    id: "consent-004",
    residentId: "resident-001",
    providerId: "provider-001",
    purpose: "transportation referral",
    grantedAt: new Date("2026-05-01T00:00:00.000Z"),
    expiresAt: new Date("2027-05-01T00:00:00.000Z"),
    revokedAt: null
  };

  assert.equal(
    isConsentActive(consent, new Date("2026-04-01T00:00:00.000Z")),
    false
  );
});
