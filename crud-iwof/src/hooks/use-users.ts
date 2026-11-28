import { useEffect, useState } from "react";

import { getErrorMessage } from "@/lib/get-error-message";
import { userService } from "@/services/user-service";
import type { User } from "@/types/user";

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchUsers() {
      try {
        const data = await userService.list();

        if (!ignore) {
          setUsers(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchUsers();

    return () => {
      ignore = true;
    };
  }, [reloadCount]);

  const reload = () => {
    setIsLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  };

  const removeUser = async (id: number) => {
    await userService.remove(id);
    setUsers((current) => current.filter((user) => user.id !== id));
  };

  return { users, isLoading, error, reload, removeUser };
}