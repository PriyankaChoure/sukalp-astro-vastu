"use client";

import { Minus, Plus } from "lucide-react";
import { cartSettings } from "@/config/shop";

export function QuantityStepper({
  name,
  quantity,
  onChange,
}: {
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className="inline-flex items-center rounded-md border border-border"
    >
      <button
        type="button"
        aria-label={`Decrease quantity of ${name}`}
        className="p-2"
        onClick={() => onChange(quantity - 1)}
      >
        <Minus size={16} />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-sm font-semibold">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity of ${name}`}
        className="p-2 disabled:opacity-40"
        disabled={quantity >= cartSettings.maxQuantityPerLine}
        onClick={() => onChange(quantity + 1)}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
