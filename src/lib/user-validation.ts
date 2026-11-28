import { z } from "zod";

import type { FieldErrors, UserInput } from "@/types/user";

const userInputSchema = z.object({
    name: z
        .string({ error: "O nome é obrigatório." })
        .trim()
        .min(1, "O nome é obrigatório.")
        .max(100, "O nome deve ter no máximo 100 caracteres."),
    email: z
        .string({ error: "O e-mail é obrigatório." })
        .trim()
        .pipe(z.email({ error: "Informe um e-mail válido." })),
});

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