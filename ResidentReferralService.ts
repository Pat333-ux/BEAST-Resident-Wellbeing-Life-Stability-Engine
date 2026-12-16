
import { randomUUID } from "node:crypto";

import {
  ProviderDirectoryIntegration,
  ProviderDirectoryQuery
} from "./ProviderDirectoryIntegration.js";

import {
  ConsentAuthorizationService
} from "../security/ConsentAuthorizationService.js";

export type ReferralStatus =
  | "pending"
  | "submitted"
  | "accepted"
  | "declined"
  | "completed"
  | "cancelled";

export interface ResidentReferralRequest {
  residentId: string;
  providerId: string;
  resourceId: string;
  purpose: string;
  requestedBy: string;
  requestedAt: Date;
}

export interface ResidentReferral {
  id: string;
  residentId: string;
  providerId: string;
  resourceId: string;
  purpose: string;
  requestedBy: string;
  status: ReferralStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReferralSubmissionAdapter {
  submit(
    referral: ResidentReferral
  ): Promise<{ accepted: boolean; externalReference?: string }>;
}

export class ResidentReferralService {
  private referrals = new Map<string, ResidentReferral>();

  constructor(
    private readonly directory: ProviderDirectoryIntegration,
    private readonly consentService: ConsentAuthorizationService,
    private readonly submissionAdapter?: ReferralSubmissionAdapter
  ) {}

  async createReferral(
    request: ResidentReferralRequest
  ): Promise<ResidentReferral> {
    this.validateRequest(request);

    const consent = this.consentService.authorize({
      residentId: request.residentId,
      providerId: request.providerId,
      purpose: request.purpose,
      at: request.requestedAt
    });

    if (!consent.authorized) {
      throw new Error(
        "Referral cannot proceed without valid resident consent."
      );
    }

    const resources = await this.directory.searchResources({
      activeOnly: true
    });

    const resource = resources.resources.find(
      (item) =>
        item.id === request.resourceId &&
        item.providerId === request.providerId &&
        item.active
    );

    if (!resource) {
      throw new Error(
        "The requested provider resource was not found or is inactive."
      );
    }

    const now = new Date();

    const referral: ResidentReferral = {
      id: randomUUID(),
      residentId: request.residentId,
      providerId: request.providerId,
      resourceId: request.resourceId,
      purpose: request.purpose,
      requestedBy: request.requestedBy,
      status: "pending",
      createdAt: now,
      updatedAt: now
    };

    this.referrals.set(referral.id, referral);

    return { ...referral };
  }

  async submitReferral(
    referralId: string
  ): Promise<ResidentReferral> {
    const referral = this.getReferral(referralId);

    if (referral.status !== "pending") {
      throw new Error(
        "Only pending referrals can be submitted."
      );
    }

    if (!this.submissionAdapter) {
      throw new Error(
        "No authorized provider submission adapter is configured."
      );
    }

    const consent = this.consentService.authorize({
      residentId: referral.residentId,
      providerId: referral.providerId,
      purpose: referral.purpose,
      at: new Date()
    });

    if (!consent.authorized) {
      throw new Error(
        "Referral submission blocked because consent is no longer valid."
      );
    }

    const result = await this.submissionAdapter.submit(referral);

    const updated: ResidentReferral = {
      ...referral,
      status: result.accepted ? "accepted" : "submitted",
      updatedAt: new Date()
    };

    this.referrals.set(referralId, updated);

    return { ...updated };
  }

  updateStatus(
    referralId: string,
    status: ReferralStatus
  ): ResidentReferral {
    const referral = this.getReferral(referralId);

    const allowedTransitions: Record<
      ReferralStatus,
      ReferralStatus[]
    > = {
      pending: ["submitted", "cancelled"],
      submitted: ["accepted", "declined", "cancelled"],
      accepted: ["completed", "cancelled"],
      declined: [],
      completed: [],
      cancelled: []
    };

    if (!allowedTransitions[referral.status].includes(status)) {
      throw new Error(
        `Invalid referral status transition: ${referral.status} -> ${status}`
      );
    }

    const updated: ResidentReferral = {
      ...referral,
      status,
      updatedAt: new Date()
    };

    this.referrals.set(referralId, updated);

    return { ...updated };
  }

  getReferral(referralId: string): ResidentReferral {
    const referral = this.referrals.get(referralId);

    if (!referral) {
      throw new Error("Referral not found.");
    }

    return { ...referral };
  }

  getResidentReferrals(
    residentId: string
  ): ResidentReferral[] {
    return [...this.referrals.values()]
      .filter((referral) => referral.residentId === residentId)
      .map((referral) => ({ ...referral }));
  }

  private validateRequest(
    request: ResidentReferralRequest
  ): void {
    if (
      !request.residentId.trim() ||
      !request.providerId.trim() ||
      !request.resourceId.trim() ||
      !request.purpose.trim() ||
      !request.requestedBy.trim()
    ) {
      throw new Error(
        "All referral request fields are required."
      );
    }

    if (
      !(request.requestedAt instanceof Date) ||
      !Number.isFinite(request.requestedAt.getTime())
    ) {
      throw new Error(
        "A valid referral request timestamp is required."
      );
    }
  }
}
