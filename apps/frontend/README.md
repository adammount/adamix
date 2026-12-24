# @adamix/frontend

Клиент на Next.js 16 (App Router). Общее описание и запуск: [README](../../README.md).

```bash
bun run dev        # режим разработки
bun run test       # тесты (Vitest)
bun run typecheck
bun run lint       # включая правила слоёв
bun run build
```

Слои: `app → features → entities → shared`. Импорты идут только сверху вниз, слайс доступен снаружи
через `index.ts`.
