import type { FieldErrors, User, UserInput } from "@/types/user";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const BASE_URL = "/api/users";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError("Não foi possível conectar ao servidor.", 0);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);

    throw new ApiError(
      body?.message ?? "Ocorreu um erro inesperado.",
      response.status,
      body?.errors,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

function jsonRequest(method: "POST" | "PUT", body: UserInput): RequestInit {
    return {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    };
  }
  
  export const userService = {
    list: () => request<User[]>(BASE_URL),
  
    getById: (id: number) => request<User>(`${BASE_URL}/${id}`),
  
    create: (input: UserInput) =>
      request<User>(BASE_URL, jsonRequest("POST", input)),
  
    update: (id: number, input: UserInput) =>
      request<User>(`${BASE_URL}/${id}`, jsonRequest("PUT", input)),
  
    remove: (id: number) =>
      request<void>(`${BASE_URL}/${id}`, { method: "DELETE" }),
  };