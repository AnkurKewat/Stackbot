# StackAtlas AI: frontend

Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion. See the [root README](../README.md) for the full project overview.

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL to your Express API
npm run dev                  # http://localhost:3000
npm run lint && npm run build
```

`NEXT_PUBLIC_API_URL` is inlined at build time, so redeploy after changing it.

```text
src/
├── app/          layout, page, global styles
├── components/   DiscoveryWorkspace, ToolCard, ToolModal, StackFinder, ComparePanel,
│                 CompareBar, SavedStacks, SaveStackDialog, Modal (accessible dialog), ui
├── hooks/        useDebounce, useFetch (abortable fetch with derived loading state)
├── lib/          api.ts (typed API client), constants.ts
└── types/        stackatlas.ts (shared TypeScript interfaces)
```
