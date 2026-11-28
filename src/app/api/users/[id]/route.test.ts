// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { jsonRequest, resetUserStore } from "@/test/helpers";

type CollectionRoute = typeof import("../route");
type ItemRoute = typeof import("./route");

const ANA = { name: "Ana", email: "ana@email.com" };

function context(id: string) {
  return { params: Promise.resolve({ id }) };
}

function emptyRequest(): Request {
  return new Request("http://localhost/api/users/1");
}

describe("/api/users/[id]", () => {
  let item: ItemRoute;

  beforeEach(async () => {
    resetUserStore();

    const collection: CollectionRoute = await import("../route");
    item = await import("./route");

    await collection.POST(jsonRequest("POST", ANA));
  });

  it("GET devolve o usuário pelo ID", async () => {
    const response = await item.GET(emptyRequest(), context("1"));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 1, ...ANA });
  });

  it("GET devolve 404 quando o usuário não existe", async () => {
    const response = await item.GET(emptyRequest(), context("999"));

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      message: "Usuário não encontrado.",
    });
  });

  it("GET devolve 400 quando o ID é inválido", async () => {
    const response = await item.GET(emptyRequest(), context("abc"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: "ID inválido." });
  });

  it("PUT atualiza o usuário e devolve os dados novos", async () => {
    const changes = { name: "Ana Souza", email: "ana.souza@email.com" };

    const response = await item.PUT(
      jsonRequest("PUT", changes),
      context("1"),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 1, ...changes });
  });

  it("PUT devolve 400 quando os dados são inválidos", async () => {
    const response = await item.PUT(
      jsonRequest("PUT", { name: "", email: ANA.email }),
      context("1"),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Dados inválidos.",
      errors: { name: "O nome é obrigatório." },
    });
  });

  it("PUT devolve 404 quando o usuário não existe", async () => {
    const response = await item.PUT(jsonRequest("PUT", ANA), context("999"));

    expect(response.status).toBe(404);
  });

  it("DELETE remove o usuário e devolve 204", async () => {
    const deleted = await item.DELETE(emptyRequest(), context("1"));
    const afterwards = await item.GET(emptyRequest(), context("1"));

    expect(deleted.status).toBe(204);
    expect(afterwards.status).toBe(404);
  });

  it("DELETE devolve 404 quando o usuário não existe", async () => {
    const response = await item.DELETE(emptyRequest(), context("999"));

    expect(response.status).toBe(404);
  });
});