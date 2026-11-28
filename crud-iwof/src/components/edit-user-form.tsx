"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useUser } from "@/hooks/use-user";
import { userService } from "@/services/user-service";
import type { UserInput } from "@/types/user";

import styles from "./edit-user-form.module.css";
import { UserForm } from "./user-form";

interface EditUserFormProps {
  id: number;
}

export function EditUserForm({ id }: EditUserFormProps) {
  const router = useRouter();
  const { user, isLoading, error } = useUser(id);

  async function handleSubmit(input: UserInput) {
    await userService.update(id, input);
    router.push("/");
  }

  if (isLoading) {
    return <p role="status">Carregando usuário...</p>;
  }

  if (error || !user) {
    return (
      <div role="alert" className={styles.alert}>
        <p>{error ?? "Usuário não encontrado."}</p>
        <Link href="/" className="btn btn-secondary">
          Voltar para a lista
        </Link>
      </div>
    );
  }

  return (
    <UserForm
      initialValues={{ name: user.name, email: user.email }}
      submitLabel="Salvar alterações"
      onSubmit={handleSubmit}
    />
  );
}