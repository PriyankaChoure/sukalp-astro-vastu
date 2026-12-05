export type ApiResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: {
        code: string;
        message: string;
        fieldErrors?: Record<string, string>;
        issues?: unknown[];
      };
    };

export async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return {
      ok: false,
      error: { code: "NETWORK_ERROR", message: "Network error. Please try again." },
    };
  }

  try {
    return (await response.json()) as ApiResult<T>;
  } catch {
    return {
      ok: false,
      error: { code: "BAD_RESPONSE", message: "The server returned an invalid response." },
    };
  }
}

export function idFor(path: string): string {
  return path.replace(/\./g, "-");
}
