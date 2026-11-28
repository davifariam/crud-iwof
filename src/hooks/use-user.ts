import { useEffect, useState } from "react";

import { getErrorMessage } from "@/lib/get-error-message";
import { userService } from "@/services/user-service";
import type { User } from "@/types/user";

export function useUser(id: number) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function fetchUser() {
      try {
        const data = await userService.getById(id);

        if (!ignore) {
          setUser(data);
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

    fetchUser();

    return () => {
      ignore = true;
    };
  }, [id]);

  return { user, isLoading, error };
}