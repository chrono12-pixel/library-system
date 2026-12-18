# Folio — Library System

A complete library desk in the browser. Folio helps a small library manage its
collection, members, and borrowing from one calm workspace.

## What it does

- **Overview** — live totals for titles, copies on loan, books due soon, and
  overdue loans. Includes a six-month borrowing chart, collection breakdown,
  and quick follow-ups.
- **Catalog** — search and filter by category or availability. Add, edit, or
  remove titles, and issue a copy to a member.
- **Members** — register members, keep contact details current, suspend or
  reactivate an account, and see who has books out.
- **Borrowing** — issue a book with a due date, return it, or renew it up to two
  times. Filter by on loan, overdue, due soon, returned, or all records.

All data is saved in the browser's local storage. No account, server, or key is
needed. The first visit loads a sample collection, eight members, and realistic
loans; "Reset sample" in the sidebar restores that starting point.

## Run it

```sh
bun install
bun run dev       # Vite at http://127.0.0.1:5185
bun run typecheck
bun run build
```

## Where to change things

- `src/library/App.tsx` — app state, persistence, and library rules.
- `src/library/components/` — dashboard, catalog, members, borrowing, and forms.
- `src/library/data.ts` — sample books, members, loans, and storage helpers.
- `src/library/utils.ts` — date and loan-status helpers.
- `src/styles.css` — the visual system.
