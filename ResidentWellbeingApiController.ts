
import {
  ResidentInterventionInput,
  ResidentInterventionOverview,
  ResidentInterventionOrchestrator
} from "../engine/ResidentInterventionOrchestrator.js";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export class ResidentWellbeingApiController {
  constructor(
    private readonly orchestrator: ResidentInterventionOrchestrator =
      new ResidentInterventionOrchestrator()
  ) {}

  getInterventionOverview(
    input: ResidentInterventionInput
  ): ApiResponse<ResidentInterventionOverview> {
    try {
      if (!input.residentId?.trim()) {
        return {
          success: false,
          error: "A valid resident ID is required.",
          timestamp: new Date().toISOString()
        };
      }

      const overview = this.orchestrator.createOverview(input);

      return {
        success: true,
        data: overview,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
        timestamp: new Date().toISOString()
      };
    }
  }
}
