// Stepper Components
// StepperCatto is the recommended flagship (labels, status colors, connectors,
// horizontal/vertical, mobile-aware). ProgressStepperCatto / DetailedStepperCatto
// are kept for back-compat.
export { default as StepperCatto } from "./StepperCatto";
export type {
  StepperCattoProps,
  StepItemCatto,
  StepStatus,
  StepperSize,
  StepperOrientation,
} from "./StepperCatto";

export { default as ProgressStepperCatto } from "./ProgressStepperCatto";
export type {
  ProgressStepperCattoProps,
  StepConfig,
} from "./ProgressStepperCatto";

export { default as DetailedStepperCatto } from "./DetailedStepperCatto";
export type {
  DetailedStepperCattoProps,
  DetailedStep,
} from "./DetailedStepperCatto";
