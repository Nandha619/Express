-- Viewer (படிக்க மட்டும்) அணுகல். Supabase SQL Editor-ல் ஒருமுறை இயக்கவும்.
-- 1) viewers பட்டியல்: பார்க்க அனுமதிக்கப்பட்ட email-கள்
create table if not exists public.viewers (email text primary key);
alter table public.viewers enable row level security;
drop policy if exists viewers_owner on public.viewers;
create policy viewers_owner on public.viewers for all using (public.is_owner()) with check (public.is_owner());

-- 2) login செய்த பயனர் viewers பட்டியலில் இருந்தால் true (write அனுமதி இல்லை)
create or replace function public.is_viewer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.viewers v
                 where lower(v.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- 3) viewer-கள் pending விண்ணப்பங்களைப் படிக்கலாம்; எழுத முடியாது
drop policy if exists sub_read_viewer on public.submissions;
create policy sub_read_viewer on public.submissions for select using (public.is_viewer());
