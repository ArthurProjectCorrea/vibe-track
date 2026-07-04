# Guia de Contribuição

Bem-vindo ao projeto! Agradecemos seu interesse em contribuir. Para manter o código limpo, organizado e escalável, adotamos algumas diretrizes e padrões específicos para nossa stack (Next.js, shadcn/ui e Supabase). Por favor, leia este documento antes de enviar um Pull Request.

## Stack Tecnológica

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **UI & Estilização:** [shadcn/ui](https://ui.shadcn.com/) e Tailwind CSS
- **Backend & Banco de Dados:** [Supabase](https://supabase.com/)

## Organização de Componentes

Nossa arquitetura de componentes é dividida rigorosamente para separar componentes globais reutilizáveis de componentes específicos de domínio/contexto.

### 1. `_components` (Componentes Privados)

Utilize pastas nomeadas como `_components` dentro de rotas específicas (ex: `app/dashboard/_components`) para componentes que:

- São **privados** e úteis apenas naquele contexto ou página específica.
- Não devem ser reutilizados em outras partes da aplicação.
- Carregam regras de negócio ou lógicas muito atreladas àquela rota e não fazem sentido isoladamente.

### 2. `components` (Componentes Globais)

A pasta `components/` na raiz do projeto é reservada exclusivamente para componentes **globais**, que na maioria não carregam contexto específico de uma única página e são amplamente **reutilizáveis**. Ela é subdividida da seguinte forma:

- 🔒 **`components/ui`**: Reservado para os primitivos do shadcn/ui.
  - **ATENÇÃO:** O código destes componentes **não é editável de forma alguma**. Eles funcionam como blocos de construção base. Se você precisar de algo diferente, combine-os ou crie um novo componente em `components/shared`.

- 🧩 **`components/shared`**: Para componentes personalizados e reutilizáveis.
  - Aqui ficam os componentes criados a partir da junção de um ou mais primitivos do shadcn/ui (ou outros elementos) para formar uma nova interface (ex: um `UserCard`, uma `DataTable` customizada, um cabeçalho padrão).

- 🌐 **`components/provider`**: Para os Providers (provedores de contexto).
  - Inclua aqui componentes que encapsulam contextos da aplicação (ex: `ThemeProvider`, `AuthProvider`, `SupabaseProvider`). Embora carreguem um contexto específico, o provider em si é altamente reutilizável e envolve partes maiores ou toda a aplicação.

## Padrões de Código e Boas Práticas

### Idioma (Language)

- **Tudo em Inglês:** Todo o código fonte, incluindo nomes de variáveis, funções, classes, comentários, documentação interna, mensagens de commit e Pull Requests devem ser escritos exclusivamente em **Inglês**.

### Next.js

- Utilize o **App Router** (`app/`).
- Dê preferência a **Server Components** por padrão, para melhor performance e SEO e para reduzir o bundle size.
- Utilize **Client Components** (`"use client"`) apenas quando estritamente necessário (quando precisar usar hooks como `useState`, `useEffect` ou eventos como `onClick`).
- Mantenha a lógica de busca e mutação de dados do banco preferencialmente em Server Components ou Server Actions.

### Validação e Formulários (Zod & Sonner)

- **Schemas do Zod:** Todo schema de validação deve ser centralizado na pasta `lib/schemas/` para facilitar o reaproveitamento.
- **Validação de Formulários:** A validação dos dados submetidos deve ser feita com Zod dentro das Server Actions, retornando os `fieldErrors` para o client.
- **Tratamento de Erros nos Inputs:** Quando um campo estiver inválido, aplique `data-invalid` no componente `<Field>`, `aria-invalid` no `<Input>`, e exiba o motivo do erro utilizando `<FieldDescription className="text-destructive">`.
- **Tratamento de Erros Globais (Actions):** Erros gerais (como credenciais inválidas) retornados pela Server Action devem ser exibidos na tela utilizando toasts do **Sonner** (`toast.error()`).

### Supabase

- Utilize a biblioteca `@supabase/ssr` para lidar com autenticação e comunicação com o banco no Next.js App Router de forma segura.
- Jamais exponha a `SUPABASE_SERVICE_ROLE_KEY` no client-side. Variáveis de ambiente visíveis no navegador devem sempre iniciar com `NEXT_PUBLIC_`.
- Mantenha os tipos TypeScript do seu banco de dados atualizados utilizando a CLI do Supabase e importe as tipagens nas consultas para garantir type-safety.

### shadcn/ui & Tailwind CSS

- Utilize os utilitários do Tailwind CSS para todas as estilizações em vez de criar arquivos CSS personalizados.
- Novos componentes do shadcn/ui devem ser instalados via CLI, o que já irá alocá-los em `components/ui`.

## Fluxo de Pull Request

1. Certifique-se de que sua alteração segue fielmente as regras de organização de componentes descritas.
2. Formate e realize o linting do seu código antes de submeter.
3. Crie uma branch clara, com prefixos como `feat/`, `fix/`, `chore/` seguidos do nome da tarefa.
4. Descreva bem o objetivo do PR e mencione quaisquer issues relacionadas.
