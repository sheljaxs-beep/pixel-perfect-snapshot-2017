<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Catalogue data (products, categories, collections, site settings) lives in `src/lib/catalog.ts` during Phase 1; Phase 2 replaces it with database reads, so UI must only consume it through the exported helpers.
- Cart and wishlist state lives in `src/lib/store.tsx` (React context + localStorage) until server-backed carts arrive; prices must be re-validated on the server before checkout.
- Shared storefront UI lives in `src/components/site/`; brand logos are CDN asset pointers in `src/assets/brand/`.
- Pre-payment checkout keeps shipping details in component memory only; never persist personal addresses in browser storage, and keep payment disabled until server-validated prices and confirmed shipping are available.
- Decorative 3D scenes share materials, jewellery pieces and the lit canvas from `src/components/three/pieces.tsx`, and are lazy-loaded only when `useCan3D()` passes, so phones never download the 3D engine and both scenes stay visually consistent.
- Admin list queries separate catalogue tables from profiles and history tables before applying status filters, so column names remain type-checked against the correct table group.
- Manager invitations use authenticated admin-only server functions and a verified-user acceptance RPC; roles are granted only by the RPC against an unexpired, non-revoked invitation bound to that account, never by profile metadata.
- Invitation email redirects use an explicit app-origin allowlist; update it when adding a custom domain so emailed setup links cannot redirect to another site.

- Website customisation uses the shared content field registry and admin-only keyed saves; storefront reads only published content and resolves uploaded references after public-record filtering.
