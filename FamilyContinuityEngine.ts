
export type ContinuityPlanCategory =
  | "caregiving"
  | "emergency_contacts"
  | "dependent_support"
  | "housing"
  | "transportation"
  | "essential_documents"
  | "other";

export type ContinuityPlanStatus =
  | "draft"
  | "active"
  | "under_review"
  | "archived";

export interface ContinuityPlanItem {
  id: string;
  category: ContinuityPlanCategory;
  title: string;
  description: string;
  responsiblePerson?: string;
  contactMethod?: string;
  lastVerifiedAt?: string;
  completed: boolean;
}

export interface FamilyContinuityPlan {
  id: string;
  householdId: string;
  createdByResidentId: string;
  title: string;
  items: ContinuityPlanItem[];
  status: ContinuityPlanStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ContinuityPlanReview {
  planId: string;
  reviewerResidentId: string;
  reviewedAt: string;
  notes?: string;
}

export class FamilyContinuityEngine {
  createPlan(
    householdId: string,
    residentId: string,
    title: string
  ): FamilyContinuityPlan {
    if (!householdId.trim() || !residentId.trim()) {
      throw new Error("Household and resident IDs are required.");
    }

    if (!title.trim()) {
      throw new Error("A continuity plan title is required.");
    }

    const now = new Date().toISOString();

    return {
      id: crypto.randomUUID(),
      householdId,
      createdByResidentId: residentId,
      title,
      items: [],
      status: "draft",
      createdAt: now,
      updatedAt: now
    };
  }

  addPlanItem(
    plan: FamilyContinuityPlan,
    item: ContinuityPlanItem
  ): FamilyContinuityPlan {
    if (!item.id.trim() || !item.title.trim()) {
      throw new Error("Plan item ID and title are required.");
    }

    if (plan.items.some((existing) => existing.id === item.id)) {
      throw new Error("A plan item with this ID already exists.");
    }

    return {
      ...plan,
      items: [...plan.items, item],
      updatedAt: new Date().toISOString()
    };
  }

  updateStatus(
    plan: FamilyContinuityPlan,
    status: ContinuityPlanStatus
  ): FamilyContinuityPlan {
    return {
      ...plan,
      status,
      updatedAt: new Date().toISOString()
    };
  }

  getIncompleteItems(
    plan: FamilyContinuityPlan
  ): ContinuityPlanItem[] {
    return plan.items.filter((item) => !item.completed);
  }

  getItemsNeedingVerification(
    plan: FamilyContinuityPlan,
    olderThan: Date
  ): ContinuityPlanItem[] {
    return plan.items.filter((item) => {
      if (!item.lastVerifiedAt) {
        return true;
      }

      const verifiedAt = Date.parse(item.lastVerifiedAt);

      return !Number.isFinite(verifiedAt) ||
        verifiedAt < olderThan.getTime();
    });
  }
}
