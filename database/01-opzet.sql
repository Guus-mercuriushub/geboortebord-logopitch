-- Geboortebord Nijmegen: database voor aanvragen, stemmen en berichten.
-- Eén keer uitvoeren in Supabase (SQL Editor). Onderaan verschijnt de beheercode: bewaar die goed.
begin;

create extension if not exists pgcrypto with schema extensions;
create schema if not exists intern;
revoke all on schema intern from public, anon, authenticated;

create table intern.aanvragen (
  id uuid primary key default gen_random_uuid(),
  nummer text not null unique,
  aangemaakt timestamptz not null default now(),
  gewijzigd timestamptz not null default now(),
  status text not null default 'nieuw' check (status in ('nieuw','bevestigd','geboren','geplaatst','afgerond','afgezegd')),
  voor text not null default 'ons' check (voor in ('ons','vrienden','familie')),
  bord text not null check (char_length(bord) between 2 and 40),
  bord_wens text,
  levering text not null check (levering in ('compleet','afhalen')),
  weken int not null default 2 check (weken between 2 and 10),
  prijs int,
  uitgerekend date,
  al_geboren boolean not null default false,
  naam_kind text,
  geboortedatum date,
  tekst_onder text,
  adres text, postcode text, plaats text,
  verrassing boolean not null default false,
  contact_naam text not null,
  email text not null,
  telefoon text,
  opmerking text,
  foto_ok boolean not null default false,
  notitie text
);
alter table intern.aanvragen enable row level security;

create table intern.stemmen (
  stemmer uuid primary key,
  bord text not null check (bord in ('ooievaar','beer','leeuw','olifant','vos','luchtballon')),
  op timestamptz not null default now()
);
alter table intern.stemmen enable row level security;

create table intern.berichten (
  id uuid primary key default gen_random_uuid(),
  op timestamptz not null default now(),
  naam text not null, email text not null, bericht text not null,
  gelezen boolean not null default false
);
alter table intern.berichten enable row level security;

create table intern.tempo (wie text not null, wat text not null, op timestamptz not null default now());
create index tempo_idx on intern.tempo (wat, wie, op);
alter table intern.tempo enable row level security;

create table intern.sleutel (id int primary key default 1 check (id = 1), hash text not null);
alter table intern.sleutel enable row level security;

-- hulpjes ---------------------------------------------------------------
create or replace function intern.schoon(t text, n int) returns text language sql immutable set search_path = '' as
$$ select nullif(left(btrim(regexp_replace(coalesce(t,''), '[[:cntrl:]]+', ' ', 'g')), n), '') $$;

create or replace function intern.rem(p_wat text, p_max int, p_uren int) returns void language plpgsql security definer set search_path = '' as $$
declare v_ip text; v_wie text; v_n int;
begin
  begin
    v_ip := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', 'onbekend'), ',', 1);
  exception when others then v_ip := 'onbekend'; end;
  v_wie := encode(extensions.digest(v_ip || current_date::text || 'gbn', 'sha256'), 'hex');
  select count(*) into v_n from intern.tempo where wat = p_wat and wie = v_wie and op > now() - make_interval(hours => p_uren);
  if v_n >= p_max then raise exception 'te_vaak' using errcode = 'P0001'; end if;
  insert into intern.tempo (wie, wat) values (v_wie, p_wat);
end $$;

create or replace function intern.mag(p_code text) returns boolean language sql security definer set search_path = '' as
$$ select exists (select 1 from intern.sleutel s where s.hash = extensions.crypt(coalesce(p_code,''), s.hash)) $$;

-- 1. reserveren -----------------------------------------------------------
create or replace function public.reserveer(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_nr text; v_email text; v_naam text; v_weken int; v_lev text; v_prijs int; v_uit date; v_geb date; v_bord text; v_tekens text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if coalesce(p->>'website','') <> '' then return jsonb_build_object('nummer','GBN-0000'); end if;
  v_email := lower(intern.schoon(p->>'email', 160));
  v_naam  := intern.schoon(p->>'contact_naam', 90);
  v_bord  := intern.schoon(p->>'bord', 40);
  if v_naam is null then raise exception 'naam_mist'; end if;
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then raise exception 'email_fout'; end if;
  if v_bord is null or v_bord not in ('giraf','regenboog','op-maat','weet-nog-niet') then raise exception 'bord_mist'; end if;
  v_lev := case when p->>'levering' = 'afhalen' then 'afhalen' else 'compleet' end;
  v_weken := least(10, greatest(2, coalesce(nullif(regexp_replace(coalesce(p->>'weken',''), '\D', '', 'g'), '')::int, 2)));
  begin v_uit := nullif(p->>'uitgerekend','')::date; v_geb := nullif(p->>'geboortedatum','')::date; exception when others then raise exception 'datum_fout'; end;
  if v_uit is null and v_geb is null then raise exception 'datum_mist'; end if;
  if coalesce(v_uit, current_date) > current_date + 400 or coalesce(v_uit, current_date) < current_date - 60 or coalesce(v_geb, current_date) > current_date + 1 or coalesce(v_geb, current_date) < current_date - 400 then raise exception 'datum_fout'; end if;
  perform intern.rem('reserveer', 8, 1);
  v_prijs := case when p->>'prijs' ~ '^\d{1,4}$' then (p->>'prijs')::int end;
  loop
    select 'GBN-' || string_agg(substr(v_tekens, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 32), 1), '') into v_nr from generate_series(1, 5);
    exit when not exists (select 1 from intern.aanvragen where nummer = v_nr);
  end loop;
  insert into intern.aanvragen (nummer, voor, bord, bord_wens, levering, weken, prijs, uitgerekend, al_geboren, naam_kind, geboortedatum, tekst_onder, adres, postcode, plaats, verrassing, contact_naam, email, telefoon, opmerking, foto_ok, status)
  values (v_nr, case when p->>'voor' in ('ons','vrienden','familie') then p->>'voor' else 'ons' end, v_bord, intern.schoon(p->>'bord_wens', 400), v_lev, v_weken, v_prijs, v_uit, v_geb is not null,
    intern.schoon(p->>'naam_kind', 60), v_geb, intern.schoon(p->>'tekst_onder', 60), intern.schoon(p->>'adres', 120), upper(intern.schoon(p->>'postcode', 8)), intern.schoon(p->>'plaats', 60),
    coalesce((p->>'verrassing')::boolean, false), v_naam, v_email, intern.schoon(p->>'telefoon', 24), intern.schoon(p->>'opmerking', 1000), coalesce((p->>'foto_ok')::boolean, false), 'nieuw');
  return jsonb_build_object('nummer', v_nr);
end $$;

-- 2. het kindje is er -------------------------------------------------------
create or replace function public.kindje_geboren(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_naam text; v_geb date;
begin
  perform intern.rem('geboren', 12, 1);
  v_naam := intern.schoon(p->>'naam_kind', 60);
  if v_naam is null then raise exception 'naam_mist'; end if;
  begin v_geb := nullif(p->>'geboortedatum','')::date; exception when others then raise exception 'datum_fout'; end;
  if v_geb is null or v_geb > current_date + 1 or v_geb < current_date - 400 then raise exception 'datum_fout'; end if;
  select id into v_id from intern.aanvragen
   where nummer = upper(btrim(coalesce(p->>'nummer',''))) and email = lower(btrim(coalesce(p->>'email',''))) and status not in ('afgezegd','afgerond');
  if v_id is null then raise exception 'niet_gevonden'; end if;
  update intern.aanvragen set naam_kind = v_naam, geboortedatum = v_geb, al_geboren = true, tekst_onder = coalesce(intern.schoon(p->>'tekst_onder', 60), tekst_onder),
    status = case when status in ('nieuw','bevestigd') then 'geboren' else status end, gewijzigd = now(),
    opmerking = case when intern.schoon(p->>'opmerking', 600) is null then opmerking else left(coalesce(opmerking || E'\n', '') || 'Bij geboorte: ' || intern.schoon(p->>'opmerking', 600), 2000) end
  where id = v_id;
  return jsonb_build_object('ok', true);
end $$;

-- 3. stemmen ----------------------------------------------------------------
create or replace function public.stand() returns jsonb language sql stable security definer set search_path = '' as
$$ select coalesce(jsonb_object_agg(bord, n), '{}'::jsonb) from (select bord, count(*) n from intern.stemmen group by bord) x $$;

create or replace function public.stem(p_bord text, p_stemmer uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_bord not in ('ooievaar','beer','leeuw','olifant','vos','luchtballon') or p_stemmer is null then raise exception 'bord_mist'; end if;
  perform intern.rem('stem', 20, 1);
  insert into intern.stemmen (stemmer, bord) values (p_stemmer, p_bord) on conflict (stemmer) do update set bord = excluded.bord, op = now();
  return public.stand();
end $$;

-- 4. bericht ----------------------------------------------------------------
create or replace function public.stuur_bericht(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_naam text := intern.schoon(p->>'naam', 90); v_email text := lower(intern.schoon(p->>'email', 160)); v_b text := left(btrim(coalesce(p->>'bericht','')), 2000);
begin
  if coalesce(p->>'website','') <> '' then return jsonb_build_object('ok', true); end if;
  if v_naam is null then raise exception 'naam_mist'; end if;
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then raise exception 'email_fout'; end if;
  if char_length(v_b) < 3 then raise exception 'bericht_mist'; end if;
  perform intern.rem('bericht', 6, 1);
  insert into intern.berichten (naam, email, bericht) values (v_naam, v_email, v_b);
  return jsonb_build_object('ok', true);
end $$;

-- 5. beheer voor Hester en Nikki (met beheercode) -----------------------------
create or replace function public.beheer_lees(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not intern.mag(p_code) then perform pg_sleep(0.6); raise exception 'code_fout'; end if;
  return jsonb_build_object(
    'aanvragen', coalesce((select jsonb_agg(to_jsonb(a) order by a.aangemaakt desc) from intern.aanvragen a), '[]'::jsonb),
    'berichten', coalesce((select jsonb_agg(to_jsonb(b) order by b.op desc) from intern.berichten b), '[]'::jsonb),
    'stemmen', public.stand());
end $$;

create or replace function public.beheer_wijzig(p_code text, p_id uuid, p_status text, p_notitie text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not intern.mag(p_code) then perform pg_sleep(0.6); raise exception 'code_fout'; end if;
  update intern.aanvragen set status = coalesce(p_status, status), notitie = case when p_notitie is null then notitie else nullif(left(p_notitie, 2000), '') end, gewijzigd = now() where id = p_id;
  return jsonb_build_object('ok', found);
end $$;

create or replace function public.beheer_gelezen(p_code text, p_id uuid, p_gelezen boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not intern.mag(p_code) then perform pg_sleep(0.6); raise exception 'code_fout'; end if;
  update intern.berichten set gelezen = p_gelezen where id = p_id;
  return jsonb_build_object('ok', found);
end $$;

-- 6. dagelijks onderhoud: houdt de database wakker en ruimt oude gegevens op --
--    (alleen aanvragen die al 12 maanden op 'afgerond' of 'afgezegd' staan)
create or replace function public.wakker() returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from intern.tempo where op < now() - interval '2 days';
  delete from intern.aanvragen where status in ('afgerond','afgezegd') and gewijzigd < now() - interval '12 months';
  delete from intern.berichten where gelezen and op < now() - interval '12 months';
  return jsonb_build_object('wakker', now());
end $$;

revoke all on all functions in schema intern from public, anon, authenticated;
revoke all on function public.reserveer(jsonb), public.kindje_geboren(jsonb), public.stand(), public.stem(text, uuid), public.stuur_bericht(jsonb), public.beheer_lees(text), public.beheer_wijzig(text, uuid, text, text), public.beheer_gelezen(text, uuid, boolean), public.wakker() from public, authenticated;
grant execute on function public.reserveer(jsonb), public.kindje_geboren(jsonb), public.stand(), public.stem(text, uuid), public.stuur_bericht(jsonb), public.beheer_lees(text), public.beheer_wijzig(text, uuid, text, text), public.beheer_gelezen(text, uuid, boolean), public.wakker() to anon;

commit;

-- 7. beheercode maken. De code zelf wordt nergens bewaard, alleen een versleutelde versie.
--    Nieuwe code nodig? Voer alleen dit laatste blok opnieuw uit.
with nieuw as (
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 32), 1) || case when i % 4 = 0 and i < 16 then '-' else '' end, '' order by i) as code
  from generate_series(1, 16) i
), opslag as (
  insert into intern.sleutel (id, hash) select 1, extensions.crypt(code, extensions.gen_salt('bf', 8)) from nieuw
  on conflict (id) do update set hash = excluded.hash returning id
)
select code as "beheercode, bewaar deze goed" from nieuw, opslag;
