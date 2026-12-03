-- Express Media — பாதுகாப்பு: பழைய cm_* functions-ஐ பொதுமக்கள் அழைக்க முடியாமல் பூட்டுதல்.
-- pending_ok() ஐ இங்கு சேர்க்கக்கூடாது: public submissions insert policy அதைப் பயன்படுத்துகிறது.
-- இது DROP செய்யாது. EXECUTE அனுமதி மட்டும் நீக்கும் — தேவைப்பட்டால் மீண்டும் திறக்கலாம்.
-- இதை Supabase → SQL Editor-ல் ஒருமுறை Run செய்வதற்கு முன்:
--   1) உங்கள் வேறு app இந்த cm_* functions-ஐ பயன்படுத்துகிறதா என்று உறுதி செய்யவும் (SECURITY_PLAN.md step 1).
--   2) Backup எடுக்கவும்.

do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname like 'cm\_%'
  loop
    execute format('revoke execute on function %s from anon, authenticated, public', r.sig);
    raise notice 'locked: %', r.sig;
  end loop;
end $$;
