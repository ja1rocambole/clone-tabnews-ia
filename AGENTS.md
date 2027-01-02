# Instruções do projeto

## Estrutura e arquitetura

- O projeto é uma aplicação web React baseada no Next.js App Router.
- As rotas e os componentes da aplicação ficam no diretório `app/`.
- `app/layout.js` define o layout raiz, o idioma do documento e os metadados globais.
- `app/page.js` implementa a página inicial (`/`).
- `app/globals.css` contém os estilos globais e deve continuar sendo importado pelo layout raiz.
- Os componentes são Server Components por padrão. Use `"use client"` somente quando a funcionalidade exigir APIs ou estado do navegador.

## Convenções de código

- Use JavaScript, não TypeScript. Arquivos de aplicação devem usar `.js` ou `.jsx`; não reintroduza `tsconfig.json`, arquivos `.ts`/`.tsx` ou dependências de tipagem sem uma decisão explícita para mudar essa convenção.
- Preserve o idioma `pt-BR` e a acessibilidade semântica ao alterar a interface.
- Prefira mudanças pequenas e componentes simples, seguindo os padrões já existentes antes de adicionar abstrações ou dependências.
- Não edite artefatos gerados, como `node_modules/` e `.next/`.

## Fluxo de trabalho GitHub

- Siga o GitHub Flow: antes de iniciar uma alteração, atualize a referência da `main` remota e crie a branch de trabalho a partir dela.
- Depois que a pull request for mesclada, apague a branch de trabalho tanto localmente quanto no remoto.

## Dependências e comandos

- Use npm e mantenha `package-lock.json` sincronizado com `package.json` quando as dependências forem alteradas.
- Os comandos disponíveis são:
  - `npm run dev` para desenvolvimento;
  - `npm run lint` para analisar o código com ESLint;
  - `npm run format` para formatar os arquivos com Prettier;
  - `npm run format:check` para verificar a formatação com Prettier;
  - `npm run build` para validar a compilação e gerar a versão de produção;
  - `npm start` para executar a versão de produção compilada.
- Após mudanças no código, execute pelo menos `npm run build`, salvo quando a alteração for exclusivamente documental.

## Testes

- Toda rota deve ter um teste E2E que faça requisições ao servidor em execução e valide o comportamento usando o banco de dados real, sem mocks da integração com o banco.