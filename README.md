# Modern Admin

A reusable admin starter template: Laravel 13 + Inertia.js v2 + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui. Clone it to start a new admin project instead of re-solving auth, theming, permissions, tables, and forms from scratch.

## Stack

- **Backend:** Laravel 13, PHP 8.3+
- **Frontend:** Inertia.js v2, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix primitives), [Wayfinder](https://github.com/laravel/wayfinder) for typed routes/actions
- **Database:** MySQL/MariaDB (see `.env.example`)
- **Package manager:** pnpm
- **Included out of the box:** roles & permissions (spatie/laravel-permission), a server-side data table pattern (spatie/laravel-query-builder + TanStack Table), centralized CSS-variable theming, notifications (sonner) + media uploads (spatie/laravel-medialibrary) + activity log (spatie/laravel-activitylog), a form kit (React Hook Form + Zod + shadcn) with a rich text editor (Tiptap), and a reusable row-actions/confirm-dialog pattern.

## Getting started

```bash
composer install
pnpm install
cp .env.example .env
php artisan key:generate
```

Create a database matching `.env`'s `DB_DATABASE` (default: `modern_admin`), then:

```bash
php artisan storage:link
php artisan migrate --seed
composer run dev
```

(`composer run setup` does all of the above in one shot for a fresh clone.)

`composer run dev` runs the PHP server, queue listener, log tailer, and Vite dev server together (`php artisan dev`). Seeding creates an `admin@example.com` / `password` account with the `admin` role, plus 10 demo `viewer` users.

## Rebranding

Edit **`resources/css/theme.css`** only. It's the single source of truth for every color token (`--primary`, `--destructive`, `--success`, `--warning`, `--info`, `--sidebar-*`, `--chart-*`, etc.) in both light (`:root`) and dark (`.dark`) mode, plus `--radius` and `--font-sans`.

`resources/css/app.css` only *maps* those tokens to Tailwind utilities via its `@theme` block — never add a raw color value there. Add a new entry to that mapping only when introducing a brand-new semantic token (e.g. a fifth chart color); to change an existing color, edit `theme.css`.

## Adding a new CRUD module

The `users` feature is the reference implementation. To add a new module (e.g. `products`), copy its shape:

**Backend**
- Model with the relevant traits (`SoftDeletes`, `HasRoles`/`LogsActivity`/`HasMedia` as needed)
- Migration
- `app/Policies/<Model>Policy.php` (viewAny/view/create/update/delete gated on your permission strings)
- `app/Http/Requests/<Plural>/Store<Model>Request.php` + `Update<Model>Request.php`
- `app/Http/Resources/<Model>Resource.php`
- Controller using the `BuildsDataTableQuery` trait (`app/Support/DataTable/BuildsDataTableQuery.php`) for the `index` action — see `UserController` for the pattern (sortable/filterable allowlists, `dataTableFilters()` for the Inertia `filters` prop)
- Route: `Route::resource(...)->middleware('permission:<resource>.view')`, plus permission strings added to `database/seeders/RolePermissionSeeder.php`

**Frontend**
- `resources/js/features/<plural>/types.ts` — row type
- `resources/js/features/<plural>/schema.ts` — Zod schema mirroring the FormRequest rules
- `resources/js/features/<plural>/components/columns.tsx` — `ColumnDef[]`, reusing `components/shared/data-table/*`
- `resources/js/features/<plural>/components/<model>-form.tsx` — reusing `components/shared/form/*` (combobox, date picker, file upload, rich text editor as needed)
- `resources/js/pages/<plural>/{index,create,edit}.tsx` — thin route components composing the above + `hooks/use-data-table.ts`
- A sidebar entry in `resources/js/components/app-sidebar.tsx` with a `permission` key (gates both nav visibility and route access from one source)

### Folder conventions (`resources/js`)

- `components/ui/` — shadcn-owned primitives only, no business logic (regenerate via `pnpm dlx shadcn@latest add <component>`, don't hand-edit beyond documented tweaks)
- `components/shared/` — generic, cross-domain building blocks (`data-table/`, `form/`, `confirm-dialog.tsx`, `can.tsx`)
- `features/<domain>/` — colocated domain logic (types, schema, components)
- `pages/<domain>/` — thin Inertia route components; compose `features/` + `layouts/`
- `actions/`, `routes/`, `wayfinder/` — Wayfinder-generated, never hand-edited

## Permissions

Gate access at two levels, both already wired for `users`:

- **Route-level:** `Route::middleware('permission:users.view')` — coarse, all-or-nothing per route group
- **Policy-level:** `$this->authorize('update', $model)` in controllers — fine-grained (e.g. blocking self-delete)

On the frontend: `usePermissions()` (`can()`, `hasRole()`) and `<Can permission="...">` gate UI; `NavItem.permission` gates sidebar entries. All driven by `auth.roles`/`auth.permissions` shared on every Inertia request via `HandleInertiaRequests`.

## Testing & CI

```bash
composer test          # Pint (style) + PHPStan/Larastan (level 7) + Pest
pnpm run lint:check     # ESLint
pnpm run format:check   # Prettier
pnpm run types:check    # tsc --noEmit
```

`.github/workflows/tests.yml` and `lint.yml` run the same checks on push/PR. Tests run against SQLite in-memory (`phpunit.xml`), independent of your local `DB_CONNECTION`.

## Notable conventions

- **Flash toasts:** controllers call `Inertia::flash('toast', ['type' => 'success', 'message' => '...'])` before redirecting; the root layout's `<Toaster />` picks it up automatically — no per-page wiring needed.
- **Data table filters:** spatie/laravel-query-builder expects filter query params nested as `filter[x]=...` (sort stays unnested: `sort=-created_at`). `hooks/use-data-table.ts` and `BuildsDataTableQuery::dataTableFilters()` are the only two places that need to know this — pages just work with a flat `{ search, role, sort }`-shaped `filters` prop.
- **Rich text:** any Tiptap-originated HTML is sanitized server-side via `mews/purifier`'s `clean()` before persisting (see `User::bio()`) — never trust client-supplied HTML.
- **Soft deletes:** admin-initiated deletes (`UserController::destroy`) are soft and reversible. Self-service account deletion (`Settings\ProfileController::destroy`) force-deletes, since a user asking to delete their own account expects it gone.
