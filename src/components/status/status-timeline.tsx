export function StatusTimeline({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mt-6 flex flex-wrap gap-3" aria-label="Status timeline">
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "upcoming";
        return (
          <li
            key={step}
            aria-current={state === "current" ? "step" : undefined}
            className={
              state === "done"
                ? "rounded-full bg-success-soft px-3 py-1 text-sm text-success"
                : state === "current"
                  ? "rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary"
                  : "rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground"
            }
          >
            {step}
          </li>
        );
      })}
    </ol>
  );
}
