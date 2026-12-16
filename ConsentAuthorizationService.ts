
import {
  ServiceConsent,
  isConsentActive
} from "../domain/WellbeingCore.js";

export interface ConsentAuthorizationRequest {
  residentId: string;
  providerId: string;
  purpose: string;
  at?: Date;
}

export interface ConsentAuthorizationResult {
  authorized: boolean;
  consentId?: string;
  reason: string;
  evaluatedAt: string;
}

export class ConsentAuthorizationService {
  authorize(
    request: ConsentAuthorizationRequest,
    consents: ServiceConsent[]
  ): ConsentAuthorizationResult {
    const evaluatedAt = (request.at ?? new Date()).toISOString();

    if (
      !request.residentId.trim() ||
      !request.providerId.trim() ||
      !request.purpose.trim()
    ) {
      return {
        authorized: false,
        reason: "Resident, provider, and purpose are required.",
        evaluatedAt
      };
    }

    const matchingConsent = consents.find(
      (consent) =>
        consent.residentId === request.residentId &&
        consent.providerId === request.providerId &&
        consent.purpose === request.purpose &&
        isConsentActive(consent, request.at)
    );

    if (!matchingConsent) {
      return {
        authorized: false,
        reason: "No active consent matches this provider and purpose.",
        evaluatedAt
      };
    }

    return {
      authorized: true,
      consentId: matchingConsent.id,
      reason: "An active consent record matches the request.",
      evaluatedAt
    };
  }

  revokeConsent(
    consent: ServiceConsent,
    revokedAt: Date = new Date()
  ): ServiceConsent {
    return {
      ...consent,
      status: "revoked",
      revokedAt: revokedAt.toISOString()
    };
  }
}
