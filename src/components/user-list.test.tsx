import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, userService } from "@/services/user-service";

import { UserList } from "./user-list";

vi.mock("@/services/user-service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/services/user-service")>();

  return {
    ...actual,
    userService: { list: vi.fn(), remove: vi.fn() },
  };
});

const USERS = [
  { id: 1, name: "Ana Souza", email: "ana@email.com" },
  { id: 2, name: "Bruno Lima", email: "bruno@email.com" },
];

describe("UserList", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(userService.list).mockResolvedValue(USERS);
    vi.mocked(userService.remove).mockResolvedValue(undefined);
  });

  it("lista os usuários cadastrados", async () => {
    render(<UserList />);

    expect(await screen.findByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("bruno@email.com")).toBeInTheDocument();
  });

  it("mostra a lista vazia com link para cadastrar o primeiro usuário", async () => {
    vi.mocked(userService.list).mockResolvedValue([]);

    render(<UserList />);

    expect(await screen.findByText(/Nenhum usuário cadastrado/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Cadastrar o primeiro usuário" }),
    ).toHaveAttribute("href", "/users/new");
  });

  it("mostra o erro da listagem e permite tentar novamente", async () => {
    vi.mocked(userService.list).mockRejectedValueOnce(
      new ApiError("Falha ao carregar.", 500),
    );
    const user = userEvent.setup();

    render(<UserList />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Falha ao carregar.");

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Ana Souza")).toBeInTheDocument();
  });

  it("remove o usuário e leva o foco para a mensagem de confirmação", async () => {
    const user = userEvent.setup();
    render(<UserList />);

    await user.click(
      await screen.findByRole("button", { name: "Remover Ana Souza" }),
    );

    const feedback = await screen.findByText("Ana Souza foi removido.");
    await waitFor(() => expect(feedback).toHaveFocus());
    expect(userService.remove).toHaveBeenCalledWith(1);
    expect(screen.queryByText("ana@email.com")).not.toBeInTheDocument();
  });

  it("não remove nada quando o usuário cancela a confirmação", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();
    render(<UserList />);

    await user.click(
      await screen.findByRole("button", { name: "Remover Ana Souza" }),
    );

    expect(userService.remove).not.toHaveBeenCalled();
    expect(screen.getByText("ana@email.com")).toBeInTheDocument();
  });

  it("mostra a lista vazia com a confirmação ao remover o último usuário", async () => {
    vi.mocked(userService.list).mockResolvedValue([USERS[0]]);
    const user = userEvent.setup();
    render(<UserList />);

    await user.click(
      await screen.findByRole("button", { name: "Remover Ana Souza" }),
    );

    expect(await screen.findByText(/Nenhum usuário cadastrado/)).toBeInTheDocument();
    const feedback = screen.getByText("Ana Souza foi removido.");
    await waitFor(() => expect(feedback).toHaveFocus());
  });
});