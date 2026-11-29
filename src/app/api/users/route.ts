import { NextResponse } from "next/server";

import { errorResponse, readJsonBody } from "@/lib/api-helpers";
import { createUser, listUsers } from "@/lib/user-repository";
import { validateUserInput } from "@/lib/user-validation";
import { API_MESSAGES } from "@/lib/api-messages";

export function GET() {
    return NextResponse.json(listUsers());
}

export async function POST(request: Request) {
    const validation = validateUserInput(await readJsonBody(request));

    if (!validation.success) {
        return errorResponse(API_MESSAGES.invalidData, 400, validation.errors);
    }
    
    const user = createUser (validation.data);
    
    return NextResponse.json(user, { status: 201 });
}