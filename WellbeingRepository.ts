
import {
  ResidentGoal,
  HouseholdStabilityNeed,
  ServiceConsent,
  WellbeingProgressIndicator
} from "../domain/WellbeingCore.js";

export interface WellbeingDataStore {
  saveGoal(goal: ResidentGoal): Promise<void>;
  getGoals(residentId: string): Promise<ResidentGoal[]>;

  saveStabilityNeed(need: HouseholdStabilityNeed): Promise<void>;
  getStabilityNeeds(
    householdId: string
  ): Promise<HouseholdStabilityNeed[]>;

  saveConsent(consent: ServiceConsent): Promise<void>;
  getConsents(residentId: string): Promise<ServiceConsent[]>;

  saveProgress(
    residentId: string,
    indicator: WellbeingProgressIndicator
  ): Promise<void>;
  getProgress(
    residentId: string
  ): Promise<WellbeingProgressIndicator[]>;
}

export class InMemoryWellbeingRepository implements WellbeingDataStore {
  private readonly goals = new Map<string, ResidentGoal>();
  private readonly needs = new Map<string, HouseholdStabilityNeed>();
  private readonly consents = new Map<string, ServiceConsent>();
  private readonly progress = new Map<
    string,
    WellbeingProgressIndicator[]
  >();

  async saveGoal(goal: ResidentGoal): Promise<void> {
    this.goals.set(goal.id, { ...goal });
  }

  async getGoals(residentId: string): Promise<ResidentGoal[]> {
    return Array.from(this.goals.values())
      .filter((goal) => goal.residentId === residentId)
      .map((goal) => ({ ...goal }));
  }

  async saveStabilityNeed(
    need: HouseholdStabilityNeed
  ): Promise<void> {
    this.needs.set(need.id, { ...need });
  }

  async getStabilityNeeds(
    householdId: string
  ): Promise<HouseholdStabilityNeed[]> {
    return Array.from(this.needs.values())
      .filter((need) => need.householdId === householdId)
      .map((need) => ({ ...need }));
  }

  async saveConsent(consent: ServiceConsent): Promise<void> {
    this.consents.set(consent.id, { ...consent });
  }

  async getConsents(residentId: string): Promise<ServiceConsent[]> {
    return Array.from(this.consents.values())
      .filter((consent) => consent.residentId === residentId)
      .map((consent) => ({ ...consent }));
  }

  async saveProgress(
    residentId: string,
    indicator: WellbeingProgressIndicator
  ): Promise<void> {
    const existing = this.progress.get(residentId) ?? [];

    this.progress.set(residentId, [
      ...existing.filter((item) => item.domain !== indicator.domain),
      { ...indicator }
    ]);
  }

  async getProgress(
    residentId: string
  ): Promise<WellbeingProgressIndicator[]> {
    return (this.progress.get(residentId) ?? []).map(
      (indicator) => ({ ...indicator })
    );
  }
}
