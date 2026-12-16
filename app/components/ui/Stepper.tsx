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
  return (
    <nav aria-label="Progress" className={cn("w-full", className)}>
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((step, index) => {
          const isComplete = index < currentStep;
          const isCurrent = index === currentStep;
          return (
            <li
              key={step.id}
              aria-current={isCurrent ? "step" : undefined}
              className="flex flex-1 items-center gap-2 sm:gap-3"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "clinical-num inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                    isComplete &&
                      "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]",
                    isCurrent &&
                      "border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]",
                    !isComplete &&
                      !isCurrent &&
                      "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-tertiary)]",
                  )}
                >
                  {isComplete ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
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
                    "h-px flex-1 transition-colors",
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
