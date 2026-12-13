export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const STATUS_MESSAGES = {
  401: "Not logged in. Please sign in first.",
  403: "Insufficient permissions. Only an Admin can perform this action.",
  404: "Not found.",
};

export async function apiRequest(path, { body, ...options } = {}) {
  const request = {
    ...options,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const response = await fetch(`/api${path}`, request);

  if (!response.ok) {
    const fallback = STATUS_MESSAGES[response.status] ?? `Error (${response.status}).`;
    let message = fallback;

    try {
      const text = await response.text();
      if (text && !STATUS_MESSAGES[response.status]) {
        message = text;
      }
    } catch {
      
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function getCsrfToken() {
  const res = await fetch("/api/security/csrf", {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch CSRF token.");
  const data = await res.json();
  return data.token;
}