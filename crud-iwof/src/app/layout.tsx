import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "Cadastro de Usuários",
  description: "CRUD de usuários feito com Next.js, React e TypeScript.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="pt-BR">
      <body>
        <a href="#main-content" className="skip-link">
          Pular para o conteúdo
        </a>

        <header className={styles.header}>
          <div className={`container ${styles.headerInner}`}>
            <Link href="/" className={styles.brand}>
              Cadastro de Usuários
            </Link>
          </div>
        </header>

        <main id="main-content" className={`container ${styles.main}`}>
          {children}
        </main>
      </body>
    </html>
  );
}