const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${API_URL}${path}`, {
    headers,
    ...options
  });
  if (!res.ok) throw new Error("API error");
  return res.json();
}

export async function apiAuth<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  return api<T>(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
}
