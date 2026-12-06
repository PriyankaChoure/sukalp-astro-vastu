"use client";
import { useEffect, useState } from "react";
export default function OrderLabel({ params }: { params: { ref: string } }) {
  const [order, setOrder] = useState<string>("");
  useEffect(() => {
    setOrder(params.ref);
  }, [params.ref]);
  return (
    <main className="p-8">
      <button onClick={() => window.print()} className="mb-6 rounded border px-4 py-2 print:hidden">
        Print label
      </button>
      <article className="mx-auto max-w-md border p-6">
        <h1 className="text-xl">Order {order}</h1>
        <p className="mt-4 text-sm">
          Shipping address is loaded on this print route in the complete implementation.
        </p>
      </article>
    </main>
  );
}
