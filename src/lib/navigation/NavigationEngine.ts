import type { LatLng, RouteResult } from "@/types/navigation";
import { distanceToSegmentMeters, haversineDistanceMeters } from "./geoMath";

const STEP_ADVANCE_THRESHOLD_METERS = 20;
const ARRIVAL_THRESHOLD_METERS = 15;
const OFF_ROUTE_THRESHOLD_METERS = 30;
const OFF_ROUTE_SUSTAINED_READINGS = 3;

export interface NavigationUpdate {
  currentStepIndex: number;
  instructionToAnnounce?: string;
  arrived?: boolean;
  offRoute?: boolean;
}

/**
 * Lógica pura de progreso sobre una ruta ya calculada: decide cuándo narrar
 * el próximo tramo, cuándo se llegó al destino y cuándo el usuario se
 * desvió lo suficiente (de forma sostenida) como para recalcular.
 */
export class NavigationEngine {
  private route: RouteResult;
  private currentStepIndex = 0;
  private offRouteStrikes = 0;

  constructor(route: RouteResult) {
    this.route = route;
  }

  update(position: LatLng): NavigationUpdate {
    const lastIndex = this.route.steps.length - 1;
    const currentStep = this.route.steps[this.currentStepIndex];

    const distanceToCurrentStep = haversineDistanceMeters(
      position,
      currentStep.location,
    );

    if (this.currentStepIndex === lastIndex) {
      if (distanceToCurrentStep <= ARRIVAL_THRESHOLD_METERS) {
        return { currentStepIndex: this.currentStepIndex, arrived: true };
      }
    } else if (distanceToCurrentStep <= STEP_ADVANCE_THRESHOLD_METERS) {
      this.currentStepIndex += 1;
      this.offRouteStrikes = 0;
      const nextStep = this.route.steps[this.currentStepIndex];
      return {
        currentStepIndex: this.currentStepIndex,
        instructionToAnnounce: nextStep.instruction,
      };
    }

    const offRoute = this.checkOffRoute(position);
    if (offRoute) {
      this.offRouteStrikes = 0;
      return { currentStepIndex: this.currentStepIndex, offRoute: true };
    }

    return { currentStepIndex: this.currentStepIndex };
  }

  private checkOffRoute(position: LatLng): boolean {
    const lastIndex = this.route.steps.length - 1;
    if (this.currentStepIndex >= lastIndex) return false;

    const segmentStart = this.route.steps[this.currentStepIndex].location;
    const segmentEnd = this.route.steps[this.currentStepIndex + 1].location;
    const distance = distanceToSegmentMeters(position, segmentStart, segmentEnd);

    if (distance > OFF_ROUTE_THRESHOLD_METERS) {
      this.offRouteStrikes += 1;
    } else {
      this.offRouteStrikes = 0;
    }

    return this.offRouteStrikes >= OFF_ROUTE_SUSTAINED_READINGS;
  }

  get currentInstruction(): string {
    return this.route.steps[this.currentStepIndex]?.instruction ?? "";
  }
}
