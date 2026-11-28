import { describe, expect, it } from "vitest";

import { validateUserInput } from "./user-validation";

describe("validateUserInput", () => {
  it("aceita dados válidos", () => {
    const result = validateUserInput({ name: "Ana", email: "ana@email.com" });

    expect(result).toEqual({
      success: true,
      data: { name: "Ana", email: "ana@email.com" },
    });
  });

  it("remove espaços extras do nome e do e-mail", () => {
    const result = validateUserInput({
      name: "  Ana  ",
      email: "  ana@email.com  ",
    });

    expect(result).toEqual({
      success: true,
      data: { name: "Ana", email: "ana@email.com" },
    });
  });

  it("rejeita nome vazio ou só com espaços", () => {
    const result = validateUserInput({ name: "   ", email: "ana@email.com" });

    expect(result).toEqual({
      success: false,
      errors: { name: "O nome é obrigatório." },
    });
  });

  it("rejeita nome com mais de 100 caracteres", () => {
    const result = validateUserInput({
      name: "a".repeat(101),
      email: "ana@email.com",
    });

    expect(result).toEqual({
      success: false,
      errors: { name: "O nome deve ter no máximo 100 caracteres." },
    });
  });

  it("rejeita e-mail em formato inválido", () => {
    const result = validateUserInput({ name: "Ana", email: "abc" });

    expect(result).toEqual({
      success: false,
      errors: { email: "Informe um e-mail válido." },
    });
  });

  it("retorna os erros dos dois campos quando ambos são inválidos", () => {
    const result = validateUserInput({ name: "", email: "abc" });

    expect(result).toEqual({
      success: false,
      errors: {
        name: "O nome é obrigatório.",
        email: "Informe um e-mail válido.",
      },
    });
  });

  it("rejeita campos ausentes", () => {
    const result = validateUserInput({});

    expect(result).toEqual({
      success: false,
      errors: {
        name: "O nome é obrigatório.",
        email: "O e-mail é obrigatório.",
      },
    });
  });

  it("rejeita valores que não são objetos", () => {
    expect(validateUserInput(null)).toEqual({ success: false, errors: {} });
  });
});