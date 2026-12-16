
import { WellbeingDomain } from "../domain/WellbeingCore.js";

export type ResourceAvailability =
  | "available"
  | "limited"
  | "waitlist"
  | "unavailable"
  | "unknown";

export interface CommunityResource {
  id: string;
  providerId: string;
  providerName: string;
  name: string;
  description: string;
  domains: WellbeingDomain[];
  serviceArea: string[];
  eligibilityNotes?: string;
  availability: ResourceAvailability;
  verifiedAt?: string;
  verificationSource?: string;
  referralRequired: boolean;
  active: boolean;
}

export interface ResourceSearchCriteria {
  domain?: WellbeingDomain;
  serviceArea?: string;
  includeInactive?: boolean;
}

export interface ResourceFreshness {
  resourceId: string;
  lastVerifiedAt?: string;
  isStale: boolean;
  verificationSource?: string;
}

export class CommunityResourceIntelligenceEngine {
  search(
    resources: CommunityResource[],
    criteria: ResourceSearchCriteria
  ): CommunityResource[] {
    return resources.filter((resource) => {
      if (!criteria.includeInactive && !resource.active) {
        return false;
      }

      if (
        criteria.domain &&
        !resource.domains.includes(criteria.domain)
      ) {
        return false;
      }

      if (
        criteria.serviceArea &&
        !resource.serviceArea.some(
          (area) =>
            area.toLowerCase() === criteria.serviceArea!.toLowerCase()
        )
      ) {
        return false;
      }

      return true;
    });
  }

  checkFreshness(
    resource: CommunityResource,
    maximumAgeDays = 30,
    now: Date = new Date()
  ): ResourceFreshness {
    if (maximumAgeDays < 0) {
      throw new Error("Maximum age cannot be negative.");
    }

    if (!resource.verifiedAt) {
      return {
        resourceId: resource.id,
        isStale: true,
        verificationSource: resource.verificationSource
      };
    }

    const verifiedAt = Date.parse(resource.verifiedAt);

    if (!Number.isFinite(verifiedAt) || verifiedAt > now.getTime()) {
      return {
        resourceId: resource.id,
        lastVerifiedAt: resource.verifiedAt,
        isStale: true,
        verificationSource: resource.verificationSource
      };
    }

    const ageMilliseconds = now.getTime() - verifiedAt;
    const maximumAgeMilliseconds =
      maximumAgeDays * 24 * 60 * 60 * 1000;

    return {
      resourceId: resource.id,
      lastVerifiedAt: resource.verifiedAt,
      isStale: ageMilliseconds > maximumAgeMilliseconds,
      verificationSource: resource.verificationSource
    };
  }

  getResourcesNeedingVerification(
    resources: CommunityResource[],
    maximumAgeDays = 30,
    now: Date = new Date()
  ): CommunityResource[] {
    return resources.filter(
      (resource) =>
        this.checkFreshness(resource, maximumAgeDays, now).isStale
    );
  }
}
