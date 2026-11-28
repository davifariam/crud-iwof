import Link from "next/link";

import { UserList } from "@/components/user-list";

import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <div className={styles.header}>
        <h1>Usuários</h1>
        <Link href="/users/new" className="btn btn-primary">
          Novo usuário
        </Link>
      </div>

      <UserList />
    </>
  );
}