# developers.serika.dev

Documentation, API keys, usage and a playground for the Serika API and MCP server. Next.js, in the serika.dev design (`sd` tokens, Outfit headings, 4px corners).

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

`.env.local`, both optional:

```
NEXT_PUBLIC_API_BASE_URL=https://api.serika.dev   # where requests go
NEXT_PUBLIC_FRONTEND_URL=https://serika.dev       # account, plans, password reset
```

## Where things are

- `src/content/docs.tsx`: the documentation, one entry per page. Add the page to `src/lib/nav.ts` as well.
- `src/content/tools.json`: the tool reference. Generated, don't edit it. After changing a tool in serika-dev-backend, run there: `node scripts/print-mcp-tools.js > ../developers/src/content/tools.json`
- `src/app/dashboard`: the signed-in pages. The documentation is public.
- The models page reads the live list from the API and refreshes it hourly.
