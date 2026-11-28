import type { Metadata } from "next";

import { CreateUserForm } from "@/components/create-user-form";

export const metadata: Metadata = {
  title: "Novo usuário | Cadastro de Usuários",
};

export default function NewUserPage() {
  return (
    <>
      <h1>Novo usuário</h1>
      <CreateUserForm />
    </>
  );
}