import { Check } from "lucide-react";
import { cn } from "@/app/lib/cn";

export interface StepItem {
  id: string;
  label: string;
  description?: string;
}

export interface StepperProps {
  steps: ReadonlyArray<StepItem>;
  currentStep: number;
  className?: string;
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  const safeIndex = Math.min(Math.max(currentStep, 0), Math.max(steps.length - 1, 0));
  const activeStep = steps[safeIndex];

  return (
    <nav aria-label="Progress" className={cn("w-full min-w-0", className)}>
      {activeStep && (
        <p className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-secondary)] sm:hidden">
          <span className="truncate text-[var(--text-primary)]">{activeStep.label}</span>
          <span className="clinical-num shrink-0 text-[var(--text-tertiary)]">
            Step {safeIndex + 1} of {steps.length}
          </span>
        </p>
      )}
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((step, index) => {
          const isComplete = index < currentStep;
          const isCurrent = index === currentStep;
          return (
            <li
              key={step.id}
              aria-current={isCurrent ? "step" : undefined}
              className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    "clinical-num inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-[background-color,border-color,color,box-shadow] duration-200",
                    isComplete &&
                      "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-[var(--elev-1)]",
                    isCurrent &&
                      "border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)] shadow-[0_0_0_3px_var(--brand-soft)]",
                    !isComplete &&
                      !isCurrent &&
                      "border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-tertiary)]",
                  )}
                >
                  {isComplete ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
                <div className="hidden min-w-0 sm:block">
                  <p
                    className={cn(
                      "truncate text-xs font-semibold",
                      isCurrent || isComplete
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-tertiary)]",
                    )}
                  >
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="truncate text-xs text-[var(--text-tertiary)]">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "h-px flex-1 transition-colors duration-200",
                    isComplete
                      ? "bg-[var(--brand-primary)]"
                      : "bg-[var(--border-subtle)]",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
