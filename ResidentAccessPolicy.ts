
export type ResidentPermission =
  | "view_own_profile"
  | "update_own_goals"
  | "view_household_plan"
  | "manage_household_plan"
  | "view_crisis_signals"
  | "review_crisis_signals"
  | "view_provider_resources"
  | "manage_referrals"
  | "view_audit_records";

export type ActorRole =
  | "resident"
  | "authorized_coordinator"
  | "supervisor"
  | "system_service";

export interface AccessRequest {
  actorId: string;
  actorRole: ActorRole;
  residentId: string;
  permission: ResidentPermission;
  householdId?: string;
  authorizedHouseholdIds?: string[];
}

export interface AccessDecision {
  allowed: boolean;
  reason: string;
  evaluatedAt: string;
}

export class ResidentAccessPolicy {
  private readonly rolePermissions: Record<
    ActorRole,
    ResidentPermission[]
  > = {
    resident: [
      "view_own_profile",
      "update_own_goals",
      "view_household_plan",
      "manage_household_plan",
      "view_crisis_signals",
      "view_provider_resources",
      "manage_referrals"
    ],
    authorized_coordinator: [
      "view_own_profile",
      "view_household_plan",
      "view_crisis_signals",
      "view_provider_resources",
      "manage_referrals"
    ],
    supervisor: [
      "view_own_profile",
      "view_household_plan",
      "view_crisis_signals",
      "review_crisis_signals",
      "view_provider_resources",
      "manage_referrals",
      "view_audit_records"
    ],
    system_service: [
      "view_own_profile",
      "view_provider_resources"
    ]
  };

  evaluate(request: AccessRequest): AccessDecision {
    const deny = (reason: string): AccessDecision => ({
      allowed: false,
      reason,
      evaluatedAt: new Date().toISOString()
    });

    if (!request.actorId.trim() || !request.residentId.trim()) {
      return deny("Actor and resident IDs are required.");
    }

    if (
      request.actorRole === "resident" &&
      request.actorId !== request.residentId
    ) {
      return deny("Residents may only access their own records.");
    }

    if (
      request.householdId &&
      !request.authorizedHouseholdIds?.includes(request.householdId)
    ) {
      return deny("Household access has not been established.");
    }

    const permissions = this.rolePermissions[request.actorRole];

    if (!permissions.includes(request.permission)) {
      return deny("The requested role does not have this permission.");
    }

    return {
      allowed: true,
      reason: "The role permission check passed.",
      evaluatedAt: new Date().toISOString()
    };
  }
}
