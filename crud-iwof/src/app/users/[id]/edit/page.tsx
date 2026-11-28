import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditUserForm } from "@/components/edit-user-form";
import { parseId } from "@/lib/parse-id";

export const metadata: Metadata = {
  title: "Editar usuário | Cadastro de Usuários",
};

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const { id: rawId } = await params;
  const id = parseId(rawId);

  if (id === null) {
    notFound();
  }

  return (
    <>
      <h1>Editar usuário</h1>
      <EditUserForm id={id} />
    </>
  );
}