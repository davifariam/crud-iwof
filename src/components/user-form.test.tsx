import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ApiError } from "@/services/user-service";
import type { UserInput } from "@/types/user";

import { UserForm } from "./user-form";

interface RenderOptions {
  onSubmit?: (input: UserInput) => Promise<void>;
  initialValues?: UserInput;
}

function renderForm({
  onSubmit = vi
    .fn<(input: UserInput) => Promise<void>>()
    .mockResolvedValue(undefined),
  initialValues,
}: RenderOptions = {}) {
  render(
    <UserForm
      submitLabel="Cadastrar"
      initialValues={initialValues}
      onSubmit={onSubmit}
    />,
  );

  return { onSubmit, user: userEvent.setup() };
}

describe("UserForm", () => {
    it("mostra os campos e o botão de envio", () => {
      renderForm();
  
      expect(screen.getByLabelText("Nome")).toBeInTheDocument();
      expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Cadastrar" })).toBeInTheDocument();
    });
  
    it("começa preenchido quando recebe valores iniciais", () => {
      renderForm({
        initialValues: { name: "Ana", email: "ana@email.com" },
      });
  
      expect(screen.getByLabelText("Nome")).toHaveValue("Ana");
      expect(screen.getByLabelText("E-mail")).toHaveValue("ana@email.com");
    });
  
    it("mostra os erros e não envia quando os campos estão vazios", async () => {
      const { onSubmit, user } = renderForm();
  
      await user.click(screen.getByRole("button", { name: "Cadastrar" }));
  
      expect(await screen.findByText("O nome é obrigatório.")).toBeInTheDocument();
      expect(screen.getByText("Informe um e-mail válido.")).toBeInTheDocument();
      expect(screen.getByLabelText("Nome")).toBeInvalid();
      expect(onSubmit).not.toHaveBeenCalled();
    });
  
    it("remove o erro de um campo quando o usuário volta a digitar nele", async () => {
      const { user } = renderForm();
  
      await user.click(screen.getByRole("button", { name: "Cadastrar" }));
      expect(await screen.findByText("O nome é obrigatório.")).toBeInTheDocument();
  
      await user.type(screen.getByLabelText("Nome"), "A");
  
      expect(screen.queryByText("O nome é obrigatório.")).not.toBeInTheDocument();
    });

    it("envia os dados sem espaços extras quando tudo é válido", async () => {
        const { onSubmit, user } = renderForm();
    
        await user.type(screen.getByLabelText("Nome"), "  Ana  ");
        await user.type(screen.getByLabelText("E-mail"), "ana@email.com");
        await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(onSubmit).toHaveBeenCalledWith({
          name: "Ana",
          email: "ana@email.com",
        });
      });
    
      it("desabilita o botão enquanto o envio está em andamento", async () => {
        const neverFinishes = vi
          .fn<(input: UserInput) => Promise<void>>()
          .mockReturnValue(new Promise(() => {}));
        const { user } = renderForm({ onSubmit: neverFinishes });
    
        await user.type(screen.getByLabelText("Nome"), "Ana");
        await user.type(screen.getByLabelText("E-mail"), "ana@email.com");
        await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    
        expect(
          await screen.findByRole("button", { name: "Salvando..." }),
        ).toBeDisabled();
      });
    
      it("mostra o erro da API e libera o botão para tentar de novo", async () => {
        const failing = vi
          .fn<(input: UserInput) => Promise<void>>()
          .mockRejectedValue(
            new ApiError("Dados inválidos.", 400, { email: "E-mail já utilizado." }),
          );
        const { user } = renderForm({ onSubmit: failing });
    
        await user.type(screen.getByLabelText("Nome"), "Ana");
        await user.type(screen.getByLabelText("E-mail"), "ana@email.com");
        await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    
        expect(await screen.findByRole("alert")).toHaveTextContent("Dados inválidos.");
        expect(screen.getByText("E-mail já utilizado.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Cadastrar" })).toBeEnabled();
      });
      
      it("leva o foco para o primeiro campo inválido ao tentar enviar", async () => {
        const { user } = renderForm();
    
        await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    
        await waitFor(() => expect(screen.getByLabelText("Nome")).toHaveFocus());
      });
    
      it("foca o e-mail quando só ele está inválido", async () => {
        const { user } = renderForm();
    
        await user.type(screen.getByLabelText("Nome"), "Ana");
        await user.click(screen.getByRole("button", { name: "Cadastrar" }));
    
        await waitFor(() => expect(screen.getByLabelText("E-mail")).toHaveFocus());
      });
    
      it("não tira o foco do campo enquanto o usuário digita", async () => {
        const { user } = renderForm();
    
        await user.click(screen.getByRole("button", { name: "Cadastrar" }));
        await waitFor(() => expect(screen.getByLabelText("Nome")).toHaveFocus());
    
        await user.type(screen.getByLabelText("E-mail"), "a");
    
        expect(screen.getByLabelText("E-mail")).toHaveFocus();
      });
    });