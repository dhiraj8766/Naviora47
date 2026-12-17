export const API_BASE_URL =
  import.meta.env["VITE_API_BASE_URL"]?.replace(/\/+$/, "") || "http://localhost:8081";
type ApiRequestOptions = Omit<RequestInit, "body"> & { body?: unknown };
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, headers: requestHeaders, ...requestOptions } = options;
  const headers = new Headers(requestHeaders);
  headers.set("Accept", "application/json");
  if (body !== undefined) headers.set("Content-Type", "application/json");
  const method = (options.method ?? "GET").toUpperCase();
  let response: Response;
  try {
    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
      const csrf = await fetch(`${API_BASE_URL}/api/auth/csrf`, { credentials: "include" });
      if (!csrf.ok) throw new Error("Unable to verify this request.");
      const token = (await csrf.json()) as { headerName: string; token: string };
      headers.set(token.headerName, token.token);
    }
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers,
      credentials: "include",
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error(
      "Naviora’s travel service is unavailable. Start your Spring Boot backend or connect its public address.",
    );
  }
  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = text;
    }
  }
  if (!response.ok) {
    const message =
      payload !== null &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : response.status === 401
          ? "Sign in to continue."
          : response.status === 403
            ? "You do not have permission to do this."
            : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}
