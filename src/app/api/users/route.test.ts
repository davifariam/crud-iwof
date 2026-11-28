// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { jsonRequest, resetUserStore } from "@/test/helpers";

type UsersRoute = typeof import("./route");

const ANA = { name: "Ana", email: "ana@email.com" };

describe("/api/users", () => {
  let route: UsersRoute;

  beforeEach(async () => {
    resetUserStore();
    route = await import("./route");
  });

  it("GET devolve 200 e uma lista vazia no início", async () => {
    const response = route.GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it("POST cadastra um usuário válido e devolve 201", async () => {
    const response = await route.POST(jsonRequest("POST", ANA));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: 1, ...ANA });
  });

  it("POST devolve 400 com erros por campo quando os dados são inválidos", async () => {
    const response = await route.POST(
      jsonRequest("POST", { name: "Ana", email: "abc" }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Dados inválidos.",
      errors: { email: "Informe um e-mail válido." },
    });
  });

  it("POST devolve 400 quando o corpo não é um JSON válido", async () => {
    const request = new Request("http://localhost/api/users", {
      method: "POST",
      body: "{ isto não é json",
    });

    const response = await route.POST(request);

    expect(response.status).toBe(400);
  });

  it("GET lista os usuários cadastrados", async () => {
    await route.POST(jsonRequest("POST", ANA));

    const response = route.GET();

    expect(await response.json()).toEqual([{ id: 1, ...ANA }]);
  });
});