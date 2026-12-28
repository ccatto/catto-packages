// @ccatto/ui - StepperCatto / ProgressStepperCatto / DetailedStepperCatto Tests
import { describe, expect, it, vi } from "vitest";
import DetailedStepperCatto from "../../components/Stepper/DetailedStepperCatto";
import ProgressStepperCatto from "../../components/Stepper/ProgressStepperCatto";
import StepperCatto from "../../components/Stepper/StepperCatto";
import { fireEvent, render, screen } from "../test-utils";

describe("ProgressStepperCatto", () => {
  describe("rendering", () => {
    it("renders correct number of steps with totalSteps", () => {
      const { container } = render(
        <ProgressStepperCatto totalSteps={5} currentStep={2} />
      );

      const steps = container.querySelectorAll("li");
      expect(steps).toHaveLength(5);
    });

    it("renders correct number of steps with steps array", () => {
      const steps = [
        { completed: true },
        { completed: true },
        { completed: false },
        { completed: false },
      ];

      const { container } = render(
        <ProgressStepperCatto steps={steps} currentStep={2} />
      );

      const stepElements = container.querySelectorAll("li");
      expect(stepElements).toHaveLength(4);
    });

    it("displays step numbers", () => {
      render(<ProgressStepperCatto totalSteps={3} currentStep={0} />);

      expect(screen.getByText("1")).toBeInTheDocument();
      expect(screen.getByText("2")).toBeInTheDocument();
      expect(screen.getByText("3")).toBeInTheDocument();
    });

    it("shows checkmark for completed steps", () => {
      const { container } = render(
        <ProgressStepperCatto totalSteps={3} currentStep={2} />
      );

      // First two steps should have checkmark SVGs
      const checkmarks = container.querySelectorAll("svg");
      expect(checkmarks.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("step states", () => {
    it("marks steps before currentStep as completed", () => {
      const { container } = render(
        <ProgressStepperCatto totalSteps={4} currentStep={2} />
      );

      const steps = container.querySelectorAll("li");

      // First two steps should have completed styling
      expect(steps[0].className).toContain("text-blue-600");
      expect(steps[1].className).toContain("text-blue-600");
    });

    it("highlights current step", () => {
      render(<ProgressStepperCatto totalSteps={4} currentStep={2} />);

      // Step 3 (index 2) should be displayed with current step styling
      const currentStepNumber = screen.getByText("3");
      expect(currentStepNumber.className).toContain("text-blue-600");
    });

    it("uses completed property from steps array", () => {
      const steps = [
        { completed: true },
        { completed: false },
        { completed: true },
      ];

      const { container } = render(
        <ProgressStepperCatto steps={steps} currentStep={1} />
      );

      const stepElements = container.querySelectorAll("li");

      // First step should be completed
      expect(stepElements[0].className).toContain("text-blue-600");
      // Third step should also be completed (explicit override)
      expect(stepElements[2].className).toContain("text-blue-600");
    });
  });

  describe("custom icons", () => {
    it("renders custom icons when provided", () => {
      const steps = [
        { completed: true, icon: <span data-testid="custom-icon">✓</span> },
        { completed: false },
      ];

      render(<ProgressStepperCatto steps={steps} currentStep={1} />);

      expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    });
  });

  describe("custom className", () => {
    it("merges custom className", () => {
      const { container } = render(
        <ProgressStepperCatto
          totalSteps={3}
          currentStep={0}
          className="my-custom-class"
        />
      );

      const stepper = container.querySelector("ol");
      expect(stepper?.className).toContain("my-custom-class");
    });
  });
});

describe("DetailedStepperCatto", () => {
  const mockSteps = [
    { title: "Account Info", description: "Enter your details" },
    { title: "Verification", description: "Verify your email" },
    { title: "Confirmation", description: "Review and confirm" },
  ];

  describe("rendering", () => {
    it("renders all steps", () => {
      render(<DetailedStepperCatto steps={mockSteps} currentStep={0} />);

      expect(screen.getByText("Account Info")).toBeInTheDocument();
      expect(screen.getByText("Verification")).toBeInTheDocument();
      expect(screen.getByText("Confirmation")).toBeInTheDocument();
    });

    it("renders step descriptions", () => {
      render(<DetailedStepperCatto steps={mockSteps} currentStep={0} />);

      expect(screen.getByText("Enter your details")).toBeInTheDocument();
      expect(screen.getByText("Verify your email")).toBeInTheDocument();
      expect(screen.getByText("Review and confirm")).toBeInTheDocument();
    });

    it("renders step numbers", () => {
      render(<DetailedStepperCatto steps={mockSteps} currentStep={0} />);

      expect(screen.getByText("1")).toBeInTheDocument();
      expect(screen.getByText("2")).toBeInTheDocument();
      expect(screen.getByText("3")).toBeInTheDocument();
    });

    it("renders without descriptions", () => {
      const stepsWithoutDesc = [{ title: "Step 1" }, { title: "Step 2" }];

      render(<DetailedStepperCatto steps={stepsWithoutDesc} currentStep={0} />);

      expect(screen.getByText("Step 1")).toBeInTheDocument();
      expect(screen.getByText("Step 2")).toBeInTheDocument();
    });
  });

  describe("step states", () => {
    it("marks completed steps with active styling", () => {
      const { container } = render(
        <DetailedStepperCatto steps={mockSteps} currentStep={2} />
      );

      const steps = container.querySelectorAll("li");

      // First two steps should have completed styling
      expect(steps[0].className).toContain("text-blue-600");
      expect(steps[1].className).toContain("text-blue-600");
    });

    it("marks current step with active styling", () => {
      const { container } = render(
        <DetailedStepperCatto steps={mockSteps} currentStep={1} />
      );

      const steps = container.querySelectorAll("li");

      // Current step should have active styling
      expect(steps[1].className).toContain("text-blue-600");
    });

    it("marks future steps with inactive styling", () => {
      const { container } = render(
        <DetailedStepperCatto steps={mockSteps} currentStep={0} />
      );

      const steps = container.querySelectorAll("li");

      // Future steps should have inactive styling
      expect(steps[1].className).toContain("text-gray-500");
      expect(steps[2].className).toContain("text-gray-500");
    });

    it("uses completed property override", () => {
      const stepsWithOverride = [
        { title: "Step 1", completed: false },
        { title: "Step 2", completed: true },
        { title: "Step 3", completed: false },
      ];

      const { container } = render(
        <DetailedStepperCatto steps={stepsWithOverride} currentStep={0} />
      );

      const steps = container.querySelectorAll("li");

      // Step 1 should be inactive (completed: false override)
      expect(steps[0].className).toContain("text-blue-600"); // but current
      // Step 2 should be active (completed: true override)
      expect(steps[1].className).toContain("text-blue-600");
      // Step 3 should be inactive
      expect(steps[2].className).toContain("text-gray-500");
    });
  });

  describe("step number circle", () => {
    it("applies active border to completed/current steps", () => {
      const { container } = render(
        <DetailedStepperCatto steps={mockSteps} currentStep={1} />
      );

      const circles = container.querySelectorAll("span.flex");

      // First two should have active border
      expect(circles[0].className).toContain("border-blue-600");
      expect(circles[1].className).toContain("border-blue-600");
      // Third should have inactive border
      expect(circles[2].className).toContain("border-gray-500");
    });
  });

  describe("custom className", () => {
    it("merges custom className", () => {
      const { container } = render(
        <DetailedStepperCatto
          steps={mockSteps}
          currentStep={0}
          className="my-custom-class"
        />
      );

      const stepper = container.querySelector("ol");
      expect(stepper?.className).toContain("my-custom-class");
    });
  });

  describe("responsive layout", () => {
    it("has responsive flex layout classes", () => {
      const { container } = render(
        <DetailedStepperCatto steps={mockSteps} currentStep={0} />
      );

      const stepper = container.querySelector("ol");
      expect(stepper?.className).toContain("sm:flex");
      expect(stepper?.className).toContain("space-y-4");
      expect(stepper?.className).toContain("sm:space-y-0");
    });
  });
});

// Flagship StepperCatto (labels, status colors, connectors, horizontal/vertical).
describe("StepperCatto", () => {
  const STEPS = [
    { label: "Created" },
    { label: "Divisions" },
    { label: "Adding teams" },
    { label: "Seeding" },
  ];

  it("renders all step labels", () => {
    render(<StepperCatto steps={STEPS} currentStep={2} />);
    STEPS.forEach((s) => expect(screen.getByText(s.label)).toBeInTheDocument());
  });

  it("derives status from currentStep (complete=check, current/upcoming=number)", () => {
    const { container } = render(<StepperCatto steps={STEPS} currentStep={2} />);
    const items = container.querySelectorAll("li");
    expect(items[0].querySelector("svg")).toBeInTheDocument(); // complete -> check
    expect(items[1].querySelector("svg")).toBeInTheDocument(); // complete -> check
    expect(items[2].textContent).toContain("3"); // current -> number
    expect(items[3].textContent).toContain("4"); // upcoming -> number
  });

  it("marks the current step with aria-current='step'", () => {
    render(<StepperCatto steps={STEPS} currentStep={2} />);
    expect(screen.getByText("Adding teams").closest("li")).toHaveAttribute(
      "aria-current",
      "step"
    );
  });

  it("colors current label accent and upcoming subtle; current circle uses accent fill", () => {
    render(<StepperCatto steps={STEPS} currentStep={2} />);
    expect(screen.getByText("Adding teams").className).toContain(
      "text-theme-secondary"
    );
    expect(screen.getByText("Seeding").className).toContain(
      "text-theme-text-subtle"
    );
    const currentLi = screen.getByText("Adding teams").closest("li")!;
    expect(currentLi.querySelector("span")?.className).toContain(
      "bg-theme-secondary"
    );
  });

  it("colors connectors green before the current step and gray after", () => {
    const { container } = render(<StepperCatto steps={STEPS} currentStep={2} />);
    const connectors = container.querySelectorAll("li > span.w-6");
    expect(connectors[0].className).toContain("bg-green-500");
    expect(connectors[1].className).toContain("bg-green-500");
    expect(connectors[2].className).toContain("bg-gray-200");
  });

  it("honors an explicit per-step status override", () => {
    const steps = [
      { label: "A", status: "complete" as const },
      { label: "B", status: "current" as const },
      { label: "C", status: "upcoming" as const },
    ];
    render(<StepperCatto steps={steps} />);
    expect(screen.getByText("B").closest("li")).toHaveAttribute(
      "aria-current",
      "step"
    );
  });

  it("renders steps as buttons and fires onStepClick", () => {
    const onStepClick = vi.fn();
    render(
      <StepperCatto steps={STEPS} currentStep={1} onStepClick={onStepClick} />
    );
    fireEvent.click(screen.getByText("Seeding"));
    expect(onStepClick).toHaveBeenCalledWith(3, STEPS[3]);
  });

  it("does not render buttons without onStepClick", () => {
    const { container } = render(<StepperCatto steps={STEPS} currentStep={1} />);
    expect(container.querySelector("button")).not.toBeInTheDocument();
  });

  it("uses a horizontally scrollable container by default", () => {
    const { container } = render(<StepperCatto steps={STEPS} currentStep={1} />);
    expect(container.querySelector(".overflow-x-auto")).toBeInTheDocument();
  });

  it("renders a vertical layout with descriptions (no horizontal scroll)", () => {
    const steps = [
      { label: "Step 1", description: "First thing" },
      { label: "Step 2", description: "Second thing" },
    ];
    const { container } = render(
      <StepperCatto steps={steps} currentStep={0} orientation="vertical" />
    );
    expect(screen.getByText("First thing")).toBeInTheDocument();
    expect(container.querySelector(".overflow-x-auto")).not.toBeInTheDocument();
  });
});
