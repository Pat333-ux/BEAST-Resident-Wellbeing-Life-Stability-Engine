
import {
  ResidentInterventionInput
} from "../engine/ResidentInterventionOrchestrator.js";

import {
  ResidentWellbeingApiController
} from "./ResidentWellbeingApiController.js";

export interface RouteRequest {
  method: string;
  path: string;
  body?: unknown;
}

export interface RouteResponse {
  statusCode: number;
  body: unknown;
}

export class ResidentWellbeingRoutes {
  constructor(
    private readonly controller: ResidentWellbeingApiController =
      new ResidentWellbeingApiController()
  ) {}

  handle(request: RouteRequest): RouteResponse {
    if (
      request.method.toUpperCase() === "POST" &&
      request.path === "/api/v1/wellbeing/interventions"
    ) {
      return this.handleInterventionRequest(request.body);
    }

    return {
      statusCode: 404,
      body: {
        success: false,
        error: "Route not found.",
        timestamp: new Date().toISOString()
      }
    };
  }

  private handleInterventionRequest(body: unknown): RouteResponse {
    if (
      typeof body !== "object" ||
      body === null ||
      !("residentId" in body) ||
      typeof body.residentId !== "string"
    ) {
      return {
        statusCode: 400,
        body: {
          success: false,
          error: "Request must contain a valid residentId.",
          timestamp: new Date().toISOString()
        }
      };
    }

    const result = this.controller.getInterventionOverview(
      body as ResidentInterventionInput
    );

    return {
      statusCode: result.success ? 200 : 400,
      body: result
    };
  }
}
