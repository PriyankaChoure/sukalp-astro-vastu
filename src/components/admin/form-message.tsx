export function FormMessage({ ok, message }: { ok?: boolean; message?: string }) {
  if (!message) return null;
  return (
    <p role={ok ? "status" : "alert"} className={`text-sm ${ok ? "text-success" : "text-danger"}`}>
      {message}
    </p>
  );
}
