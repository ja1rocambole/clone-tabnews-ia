# clone-tabnews-ia

Página simples criada com Next.js 16.2.12.

## Desenvolvimento

```bash
npm install
npm run db:up
npm run dev
```

As credenciais e a `DATABASE_URL` ficam em `.env.development` (não versionado).
Para parar o banco, use `npm run db:down`; os dados permanecem no volume Docker
`postgres_data`.

Para validar ou executar a versão de produção:

```bash
npm run build
npm start
```
