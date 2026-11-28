// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { resetUserStore } from "@/test/helpers";

type UserRepository = typeof import("./user-repository");

const ANA = { name: "Ana", email: "ana@email.com" };
const BRUNO = { name: "Bruno", email: "bruno@email.com" };

describe("user-repository", () => {
  let repository: UserRepository;

  beforeEach(async () => {
    resetUserStore();
    repository = await import("./user-repository");
  });

  it("começa sem usuários", () => {
    expect(repository.listUsers()).toEqual([]);
  });

  it("cria usuários com IDs sequenciais começando em 1", () => {
    const ana = repository.createUser(ANA);
    const bruno = repository.createUser(BRUNO);

    expect(ana).toEqual({ id: 1, ...ANA });
    expect(bruno.id).toBe(2);
  });

  it("lista os usuários na ordem de cadastro", () => {
    repository.createUser(ANA);
    repository.createUser(BRUNO);

    const names = repository.listUsers().map((user) => user.name);

    expect(names).toEqual(["Ana", "Bruno"]);
  });

  it("devolve uma cópia da lista, sem expor o armazenamento interno", () => {
    repository.createUser(ANA);

    const users = repository.listUsers();
    users.pop();

    expect(repository.listUsers()).toHaveLength(1);
  });

  it("encontra um usuário pelo ID", () => {
    const { id } = repository.createUser(ANA);

    expect(repository.findUserById(id)).toEqual({ id, ...ANA });
  });

  it("devolve undefined quando o ID não existe", () => {
    expect(repository.findUserById(999)).toBeUndefined();
  });

  it("atualiza nome e e-mail mantendo o ID", () => {
    const { id } = repository.createUser(ANA);

    const updated = repository.updateUser(id, BRUNO);

    expect(updated).toEqual({ id, ...BRUNO });
    expect(repository.findUserById(id)).toEqual({ id, ...BRUNO });
  });

  it("não atualiza quando o ID não existe", () => {
    expect(repository.updateUser(999, BRUNO)).toBeUndefined();
  });

  it("remove um usuário existente", () => {
    const { id } = repository.createUser(ANA);

    expect(repository.deleteUser(id)).toBe(true);
    expect(repository.findUserById(id)).toBeUndefined();
  });

  it("não remove quando o ID não existe", () => {
    expect(repository.deleteUser(999)).toBe(false);
  });

  it("não reutiliza o ID de um usuário removido", () => {
    const ana = repository.createUser(ANA);
    repository.deleteUser(ana.id);

    const bruno = repository.createUser(BRUNO);

    expect(bruno.id).toBe(2);
  });
});