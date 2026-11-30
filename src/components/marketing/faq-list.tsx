import { ChevronDown } from "lucide-react";

export function FaqList({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div className="mx-auto max-w-3xl divide-y divide-border rounded-lg border border-border bg-surface shadow-card">
      {items.map((item) => (
        <details key={item.question} className="group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
            {item.question}
            <ChevronDown
              className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="mt-3 pr-8 text-muted-foreground">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
