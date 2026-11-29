# Cadastro de Usuários

Aplicação de CRUD de usuários (cadastrar, listar, editar e remover) feita com **Next.js, React e TypeScript**, desenvolvida como teste técnico. O frontend e a API ficam no mesmo projeto: a API é implementada com as Route Handlers do próprio Next.js.

**Projeto em produção:** https://crud-iwof.vercel.app/

## Tecnologias

- **Next.js** (App Router) e **React**: interface e API no mesmo projeto
- **TypeScript**: tipagem em todo o código
- **Zod**: validação dos dados, compartilhada entre frontend e backend
- **CSS Modules** com variáveis CSS: estilos isolados por componente, sem biblioteca de UI
- **Vitest**, **React Testing Library** e **user-event**: testes automatizados
- **ESLint**: padronização e verificação do código

## Como executar localmente

Requisitos: Node.js 20.19 ou superior (desenvolvido e testado com Node 26) e npm.

```bash
# instalar as dependências
npm install

# iniciar em modo de desenvolvimento (http://localhost:3000)
npm run dev

# executar os testes automatizados
npm test

# gerar e iniciar a versão de produção
npm run build
npm start
```

## API

| Método | Rota             | Descrição                  | Sucesso         |
| ------ | ---------------- | -------------------------- | --------------- |
| GET    | `/api/users`     | Lista os usuários          | `200`           |
| POST   | `/api/users`     | Cadastra um usuário        | `201`           |
| GET    | `/api/users/:id` | Busca um usuário pelo ID   | `200`           |
| PUT    | `/api/users/:id` | Atualiza nome e e-mail     | `200`           |
| DELETE | `/api/users/:id` | Remove um usuário          | `204`           |

Respostas de erro seguem sempre o formato `{ "message": string, "errors"?: { campo: mensagem } }`, com `400` para dados ou ID inválidos e `404` para usuário inexistente.

## Estrutura de pastas

```
src/
├── app/          páginas (/, /users/new, /users/[id]/edit) e rotas da API
├── components/   componentes de interface (lista, formulário, campo)
├── hooks/        lógica de busca de dados (useUsers, useUser)
├── lib/          repositório em memória, validação e funções utilitárias
├── services/     camada que conversa com a API a partir do navegador
├── test/         apoio compartilhado pelos testes
└── types/        tipos TypeScript
```

## Decisões técnicas

- **Separação de responsabilidades:** as rotas da API apenas validam a entrada, chamam o repositório e traduzem o resultado em status HTTP. Os componentes não conhecem `fetch`: usam um serviço e hooks. Trocar a forma de armazenar os dados exige alterar somente o repositório.
- **Persistência em memória:** a Vercel não permite gravar arquivos no servidor, então SQLite ou JSON local não funcionariam no deploy. Os dados ficam em memória e são mantidos entre as recargas do modo de desenvolvimento por meio do `globalThis`.
- **ID numérico incremental:** simula o comportamento de um banco relacional. O ID recebido pela URL é convertido e validado antes do uso, e IDs de usuários removidos não são reaproveitados.
- **Acessibilidade e responsividade:** rótulos associados aos campos, mensagens de erro ligadas aos campos por `aria-describedby`, regiões com `role` adequado, nomes acessíveis específicos nos botões da lista (por exemplo, "Remover Ana Souza"), gerenciamento de foco (para o primeiro campo inválido ao enviar o formulário e para a confirmação após remover um usuário), foco visível, link para pular ao conteúdo e layout fluido em telas pequenas.
- **Validação em duas camadas:** o mesmo schema do Zod valida no formulário (feedback imediato) e na API (que nunca confia nos dados recebidos). Os espaços extras são removidos antes de salvar.
- **Estados de interface:** a listagem e a edição tratam carregamento, erro (com opção de tentar novamente), lista vazia e remoção em andamento. O botão de envio é desabilitado durante o envio para evitar cadastros duplicados.
- **Acessibilidade e responsividade:** rótulos associados aos campos, mensagens de erro ligadas aos campos por `aria-describedby`, regiões com `role` adequado, foco visível, link para pular ao conteúdo e layout fluido em telas pequenas.
- **Testes em três camadas:** validação (unitários), repositório e rotas da API (chamando as funções das rotas diretamente) e o componente de formulário (simulando o uso real).

## Limitações e melhorias futuras

- **Persistência real:** como os dados ficam na memória, eles são reiniciados quando o servidor reinicia e podem variar entre instâncias no ambiente serverless. O próximo passo natural seria um banco de dados (por exemplo, PostgreSQL com Prisma), alterando apenas a camada do repositório.
- Impedir e-mails duplicados (resposta `409`).
- Busca, ordenação e paginação na listagem.
- Substituir a confirmação nativa de remoção por um modal acessível.
- Testes de ponta a ponta (por exemplo, com Playwright) e execução automática dos testes via GitHub Actions.