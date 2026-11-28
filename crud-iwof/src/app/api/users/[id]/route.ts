import { NextResponse } from "next/server";

import { errorResponse, readJsonBody } from "@/lib/api-helpers";
import { parseId } from "@/lib/parse-id";
import { deleteUser, findUserById, updateUser } from "@/lib/user-repository";
import { validateUserInput } from "@/lib/user-validation";

interface RouteContext {
    params: Promise<{ id: string }>;
}

async function getUserId({ params }: RouteContext): Promise<number | null> {
    const { id } = await params;

    return parseId(id);
}

export async function GET(_request: Request, context: RouteContext) {
    const id = await getUserId(context);

    if (id === null) {
        return errorResponse("ID inválido.", 400);
    }

    const user = findUserById(id);

    if (!user) {
        return errorResponse("Usuário não encontrado.", 404);
    }

    return NextResponse.json(user);
}

export async function PUT(request: Request, context: RouteContext) {
    const id = await getUserId(context);

    if (id === null) {
        return errorResponse("ID inválido.", 400);
    }

    const validation = validateUserInput(await readJsonBody(request));

    if (!validation.success) {
        return errorResponse("Dados Inválidos.", 400, validation.errors);
    }

    const user = updateUser(id, validation.data);

    if (!user) {
        return errorResponse("Usuário não encontrado.", 404);
    }
    return NextResponse.json(user);
}

export async function DELETE(_request: Request, context: RouteContext) {
    const id = await getUserId(context);

    if (id === null) {
        return errorResponse("ID inválido.", 400);
    }

    const deleted = deleteUser(id);

    if (!deleted) {
        return errorResponse("Usuário não encontrado.", 404);
    }

    return new NextResponse(null, { status: 204 });
}