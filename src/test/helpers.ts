import { vi } from "vitest";

export function resetUserStore() {
  Reflect.deleteProperty(globalThis, "userStore");
  vi.resetModules();
}

export function jsonRequest(
  method: "POST" | "PUT",
  body: unknown,
  url = "http://localhost/api/users",
): Request {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}