"use client";

import Link from "next/link";
import { useState } from "react";

import { useUsers } from "@/hooks/use-users";
import { getErrorMessage } from "@/lib/get-error-message";

import styles from "./user-list.module.css";

export function UserList() {
  const { users, isLoading, error, reload, removeUser } = useUsers();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete(id: number, name: string) {
    const confirmed = window.confirm(`Deseja remover o usuário "${name}"?`);

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setDeleteError(null);

    try {
      await removeUser(id);
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  if (isLoading) {
    return <p role="status">Carregando usuários...</p>;
  }

  if (error) {
    return (
      <div role="alert" className="alert">
        <p>{error}</p>
        <button type="button" className="btn btn-secondary" onClick={reload}>
          Tentar novamente
        </button>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <p>
        Nenhum usuário cadastrado.{" "}
        <Link href="/users/new">Cadastrar o primeiro usuário</Link>
      </p>
    );
  }

  return (
    <>
      {deleteError && (
        <p role="alert" className={`alert ${styles.deleteError}`}>
          {deleteError}
        </p>
      )}

      <ul className={styles.list}>
        {users.map((user) => (
          <li key={user.id} className={styles.item}>
            <div className={styles.info}>
              <strong>{user.name}</strong>
              <span className={styles.email}>{user.email}</span>
            </div>

            <div className={styles.actions}>
              <Link href={`/users/${user.id}/edit`} className="btn btn-secondary">
                Editar
              </Link>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDelete(user.id, user.name)}
                disabled={deletingId === user.id}
              >
                {deletingId === user.id ? "Removendo..." : "Remover"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}