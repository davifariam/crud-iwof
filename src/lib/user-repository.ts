import type { User, UserInput } from "@/types/user";

interface UserStore {
    users: User[];
    nextId: number;
}

const globalForStore = globalThis as typeof globalThis & {
    userStore?: UserStore;
};

const store: UserStore = (globalForStore.userStore ??= {
    users: [],
    nextId: 1,
});

export function listUsers(): User[] {
    return [...store.users];
}

export function findUserById(id:number): User | undefined {
    return store.users.find((user) => user.id === id);
}

export function createUser(input: UserInput): User {
    const user: User = { id: store.nextId, ...input };
    store.nextId += 1;
    store.users.push(user);
    return user;
}

export function updateUser(id:number, input: UserInput): User | undefined {
    const index = store.users.findIndex((user) => user.id === id);

    if (index === -1) {
     return undefined;
    }

    const updatedUser: User = { id, ...input };
    store.users[index] = updatedUser;
    return updatedUser;
}

export function deleteUser(id:number): boolean {
    const index = store.users.findIndex((user) => user.id === id);

    if (index === -1) {
     return false;
    }
    
    store.users.splice(index, 1);
    return true;
}