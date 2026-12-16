
export type WellbeingAuditAction =
  | "profile_created"
  | "goal_created"
  | "goal_updated"
  | "consent_granted"
  | "consent_revoked"
  | "resource_viewed"
  | "referral_created"
  | "crisis_signal_reviewed"
  | "household_plan_updated"
  | "access_denied";

export interface WellbeingAuditEvent {
  id: string;
  actorId: string;
  residentId: string;
  action: WellbeingAuditAction;
  resourceType: string;
  resourceId: string;
  outcome: "success" | "denied" | "failure";
  occurredAt: string;
  correlationId?: string;
}

export interface AuditEventInput {
  actorId: string;
  residentId: string;
  action: WellbeingAuditAction;
  resourceType: string;
  resourceId: string;
  outcome: "success" | "denied" | "failure";
  correlationId?: string;
}

export class WellbeingAuditService {
  private readonly events: WellbeingAuditEvent[] = [];

  record(input: AuditEventInput): WellbeingAuditEvent {
    if (
      !input.actorId.trim() ||
      !input.residentId.trim() ||
      !input.resourceType.trim() ||
      !input.resourceId.trim()
    ) {
      throw new Error("Required audit event fields are missing.");
    }

    const event: WellbeingAuditEvent = {
      id: crypto.randomUUID(),
      ...input,
      occurredAt: new Date().toISOString()
    };

    this.events.push(event);

    return { ...event };
  }

  getEventsForResident(
    residentId: string
  ): WellbeingAuditEvent[] {
    return this.events
      .filter((event) => event.residentId === residentId)
      .map((event) => ({ ...event }));
  }

  getEventsForResource(
    resourceType: string,
    resourceId: string
  ): WellbeingAuditEvent[] {
    return this.events
      .filter(
        (event) =>
          event.resourceType === resourceType &&
          event.resourceId === resourceId
      )
      .map((event) => ({ ...event }));
  }

  getRecentEvents(limit = 100): WellbeingAuditEvent[] {
    if (!Number.isInteger(limit) || limit < 1) {
      throw new Error("Audit event limit must be a positive integer.");
    }

    return this.events
      .slice(-limit)
      .reverse()
      .map((event) => ({ ...event }));
  }
}
