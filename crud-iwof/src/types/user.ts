export interface User {
    id: number;
    name: string;
    email: string;
}

export type UserInput = Omit<User, 'id'>;

export type FieldErrors = Partial<Record<keyof UserInput, string>>;