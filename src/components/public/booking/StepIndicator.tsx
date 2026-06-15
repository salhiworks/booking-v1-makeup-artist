import { Check } from 'lucide-react';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center w-full">
      {steps.map((label, index) => {
        const isComplete = index < currentStep;
        const isActive = index === currentStep;
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center min-w-[42px]">
              <div
                className={`relative grid h-8 w-8 place-items-center rounded-full border transition-all duration-300 ${
                  isComplete
                    ? 'bg-graphite-900 border-graphite-900 text-ivory-50 shadow-soft'
                    : isActive
                    ? 'bg-white border-graphite-300 text-graphite-900 shadow-soft ring-4 ring-graphite-50'
                    : 'bg-white border-ivory-200 text-graphite-400'
                }`}
              >
                {isComplete ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <span className="text-[12px] font-medium">{index + 1}</span>
                )}
              </div>
              <span
                className={`mt-2 text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.22em] font-medium text-center transition-colors ${
                  isActive ? 'text-graphite-900' : isComplete ? 'text-graphite-600' : 'text-graphite-400'
                }`}
              >
                {label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 mx-2 sm:mx-3 -mt-5">
                <div className="h-px bg-gradient-to-r from-graphite-200 via-ivory-300 to-ivory-200" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
