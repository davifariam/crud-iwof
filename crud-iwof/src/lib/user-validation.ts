import { z } from "zod";

import type { UserInput } from "@/types/user";

const userInputSchema = z.object({
    name: z
        .string({ error: "O nome é obrigatório." })
        .trim()
        .min(1, "O nome é obrigatório.")
        .max(100, "O nome deve ter no máximo 100 caracteres."),
    email: z
        .string({ error: "O email é obrigatório." })
        .trim()
        .pipe(z.email({ error: "Informe um email válido." })),
});

type FieldErrors = Partial<Record<keyof UserInput, string>>;

export type ValidationResult =
    | { success: true; data: UserInput }
    | { success: false; errors: FieldErrors };

export function validateUserInput(data: unknown): ValidationResult {
    const result = userInputSchema.safeParse(data);

    if (result.success) {
        return { success: true, data: result.data };
    }

    const errors: FieldErrors = {};

    for (const issue of result.error.issues) {
        const field = issue.path[0];

        if ((field === "name" || field === "email") && !errors[field]) {
            errors[field] = issue.message;
        }
    }

    return { success: false, errors };
}