export function SearchForm({ q, placeholder = "Search" }: { q?: string; placeholder?: string }) {
  return (
    <form className="mb-4">
      <input
        name="q"
        defaultValue={q}
        placeholder={placeholder}
        className="bg-card h-10 w-full max-w-sm rounded border px-3"
      />
    </form>
  );
}
