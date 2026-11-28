import { NextResponse } from "next/server";

export function errorResponse(
    message: string,
    status: number,
    errors?: Record<string, string | undefined>,
) {
    return NextResponse.json({ message, errors }, { status });
}

export async function readJsonBody(request: Request): Promise<unknown> {
    try{
        return await request.json();
    } catch {
        return null;
    }
}

export function parseId(value: string): number | null {
    const id = Number(value);

    if (!Number.isInteger(id) || id <= 0) {
        return null;
    }
    return id;
}