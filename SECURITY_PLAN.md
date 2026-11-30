# Supabase security remediation plan (plan only — no changes made)

Project: `kcygalxhobswvuqfvckv` (Express Media). Source: `get_advisors` (security) and `list_tables`, run 2026-11-30.
Nothing was changed, deleted or read from table rows. Credentials and row contents were not inspected.

## Findings
| # | Severity | Object | Issue |
|---|---|---|---|
| 1 | High | `cm_admin` (1 row) | RLS on, no policies. Accessed only through SECURITY DEFINER RPCs that take username/password as plain parameters. |
| 2 | High | RPCs `cm_admin_login`, `cm_admin_list`, `cm_admin_get`, `cm_admin_update`, `cm_admin_delete`, `cm_admin_set_brand` | Executable by `anon` and `authenticated` via `/rest/v1/rpc/…`. Anyone who can call them can attempt admin operations. |
| 3 | Medium | RPCs `cm_get_brand`, `cm_submit`, `pending_ok` | Executable by `anon` and `authenticated` as SECURITY DEFINER. |
| 4 | Medium | `cm_brand` (1 row), `cm_subs` (2 rows) | RLS on, no policies. Data is not reachable by normal clients. |
| 5 | Low | Auth | Leaked-password protection disabled. |
| 6 | Info | `submissions`, `kv` | Not flagged by the linter in this run. Duplicate-index and multiple-policy findings from the brief were not reproduced here; re-check with `get_advisors` type `performance`. |

## Usage check
- No `cm_*` identifier appears in any file in the repo (`index.html`, `settings.html`, JS, `supabase-setup.sql`). The live app uses `kv` and `submissions`.
- So `cm_*` is either a leftover or belongs to another app that shares this database. Confirm with the owner before any change.

## Safe steps (in order, each needs approval)
1. **Confirm usage.** Owner states whether any other app calls `cm_*`. Check Supabase API logs (`query_logs`) for `/rest/v1/rpc/cm_` calls over the last 30 days.
2. **Backup.** Export `cm_admin`, `cm_brand`, `cm_subs` as SQL dump. Save outside the repo.
3. **Reversible lockdown first.** Revoke EXECUTE on the nine `cm_*` / `pending_ok` functions from `anon` and `authenticated`. Do not drop them. Test the live site still loads.
4. **If unused for 30 days,** drop the functions and tables in a migration, after the backup.
5. **Enable leaked-password protection** in Auth settings (dashboard toggle, no code change).
6. **Re-run `get_advisors`** and confirm the findings are cleared.

## Not in scope
- No change to `kv` or `submissions` policies in this pass.
- No credential rotation without approval. If `cm_admin` passwords were ever exposed through these RPCs, rotate them after step 3.
- The anon key in `cloud-config.js` remains public by design.
