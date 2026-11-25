-- Express Media 24x7 — Supabase அமைப்பு (ஒரே ஒருமுறை). Supabase → SQL Editor → New query → ஒட்டி "Run".
-- கீழே உள்ள மின்னஞ்சலை உங்கள் அட்மின் மின்னஞ்சலாக மாற்றவும் (4 இடங்களில் அல்ல — ஒரே function-ல் மட்டும்).

create or replace function public.is_owner() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'nandhatn24@gmail.com'
$$;

-- 1) kv: ஒற்றை உள்ளடக்கம் (E-Paper, YouTube அமைப்பு, Books …)
create table if not exists public.kv (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.kv enable row level security;
drop policy if exists kv_read on public.kv;
drop policy if exists kv_write on public.kv;
create policy kv_read  on public.kv for select using (true);
create policy kv_write on public.kv for all using (public.is_owner()) with check (public.is_owner());

-- 2) submissions: கட்டுரை / Shopping / Events (பொதுமக்கள் சேர்க்கலாம் → pending; அட்மின் ஏற்றால் மட்டும் தெரியும்)
create table if not exists public.submissions (
  id text primary key,
  kind text not null check (kind in ('article','shopping','events','book','card')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  data jsonb not null,
  created_at bigint not null
);
create index if not exists submissions_kind_status on public.submissions (kind, status, created_at desc);
alter table public.submissions enable row level security;
drop policy if exists sub_read_public on public.submissions;
drop policy if exists sub_insert_public on public.submissions;
drop policy if exists sub_owner on public.submissions;
create policy sub_read_public   on public.submissions for select using (status = 'approved' or public.is_owner());
/* flood guard: at most 60 pending submissions per section at a time (clear the Inbox to let people send again) */
create or replace function public.pending_ok(k text) returns boolean
language sql security definer stable set search_path = public as
$$ select count(*) < 60 from public.submissions where kind = k and status = 'pending' $$;
revoke all on function public.pending_ok(text) from public;
grant execute on function public.pending_ok(text) to anon, authenticated;
create policy sub_insert_public on public.submissions for insert with check (status = 'pending' and pg_column_size(data) < 1500000 and public.pending_ok(kind));
create policy sub_owner         on public.submissions for all using (public.is_owner()) with check (public.is_owner());

-- 3) Storage: பொது கோப்புகள் (PDF, படங்கள், புத்தக media)
insert into storage.buckets (id, name, public, file_size_limit)
values ('public-files', 'public-files', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;
drop policy if exists files_read on storage.objects;
drop policy if exists files_owner on storage.objects;
create policy files_read  on storage.objects for select using (bucket_id = 'public-files');
create policy files_owner on storage.objects for all using (bucket_id = 'public-files' and public.is_owner()) with check (bucket_id = 'public-files' and public.is_owner());

-- Light public list (no images/body) — used by the app for fast lists
create or replace view public.submissions_list with (security_invoker = true) as
select id, kind, status, created_at,
  (data - 'body' - 'photo' - 'photos') as data,
  coalesce(length(data->>'photo'),0) > 0 as has_photo,
  coalesce(length(data->>'photos'),0) > 2 as has_photos,
  coalesce(length(data->>'body'),0) > 0 as has_body
from public.submissions;
grant select on public.submissions_list to anon, authenticated;

create index if not exists submissions_kind_status_created on public.submissions (kind, status, created_at desc);
