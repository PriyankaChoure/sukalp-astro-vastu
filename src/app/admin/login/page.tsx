"use client";
import { useFormState } from "react-dom";
import { useSearchParams } from "next/navigation";
import { loginAction, type LoginState } from "@/app/admin/_actions/login";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";

export default function LoginPage() {
  const search = useSearchParams();
  const [state, action] = useFormState(loginAction, { ok: false, message: "" } as LoginState);
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form action={action} className="bg-card w-full max-w-sm space-y-4 rounded-lg border p-6">
        <h1 className="text-xl">Admin login</h1>
        <input type="hidden" name="next" value={search.get("next") ?? ""} />
        <label className="block text-sm">
          Email
          <input
            name="email"
            type="email"
            required
            className="mt-1 h-10 w-full rounded border px-3"
          />
        </label>
        <label className="block text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            className="mt-1 h-10 w-full rounded border px-3"
          />
        </label>
        <SubmitButton>Sign in</SubmitButton>
        <FormMessage ok={state.ok} message={state.message} />
      </form>
    </main>
  );
}
