import { forwardRef, type ComponentProps, type ReactNode } from "react";

export const Checkbox = forwardRef<
  HTMLInputElement,
  ComponentProps<"input"> & { label: ReactNode; error?: ReactNode }
>(function Checkbox({ id, label, error, className = "", ...props }, ref) {
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-3 text-sm">
        <input
          {...props}
          ref={ref}
          id={id}
          type="checkbox"
          className={`mt-0.5 h-4 w-4 accent-primary ${className}`}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={error ? true : undefined}
        />
        <span>{label}</span>
      </label>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
});
