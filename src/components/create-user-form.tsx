"use client";

import { useRouter } from "next/navigation";

import { userService } from "@/services/user-service";
import type { UserInput } from "@/types/user";

import { UserForm } from "./user-form";

export function CreateUserForm() {
  const router = useRouter();

  async function handleSubmit(input: UserInput) {
    await userService.create(input);
    router.push("/");
  }

  return <UserForm submitLabel="Cadastrar" onSubmit={handleSubmit} />;
}