
import {
  CommunityResource
} from "../engine/CommunityResourceIntelligenceEngine.js";

export interface ProviderDirectoryQuery {
  domain?: string;
  serviceArea?: string;
  activeOnly?: boolean;
}

export interface ProviderDirectoryResult {
  resources: CommunityResource[];
  source: string;
  retrievedAt: string;
}

export interface ProviderDirectoryAdapter {
  search(
    query: ProviderDirectoryQuery
  ): Promise<ProviderDirectoryResult>;
}

export class ProviderDirectoryIntegration {
  constructor(
    private readonly adapter: ProviderDirectoryAdapter
  ) {}

  async searchResources(
    query: ProviderDirectoryQuery
  ): Promise<ProviderDirectoryResult> {
    const result = await this.adapter.search(query);

    if (!result.source.trim()) {
      throw new Error(
        "Provider directory results must identify their source."
      );
    }

    const retrievedAt = Date.parse(result.retrievedAt);

    if (!Number.isFinite(retrievedAt)) {
      throw new Error(
        "Provider directory returned an invalid retrieval timestamp."
      );
    }

    const resources = result.resources.filter(
      (resource) =>
        resource.id.trim().length > 0 &&
        resource.providerId.trim().length > 0 &&
        resource.name.trim().length > 0
    );

    return {
      resources,
      source: result.source,
      retrievedAt: result.retrievedAt
    };
  }
}
