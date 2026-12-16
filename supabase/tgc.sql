-- ============================================================
--  NIGHT CITY ARCHIVE — Cyberpunk TGC: bustine e collezioni
--  Incolla tutto nel "SQL Editor" di Supabase e premi RUN (dopo schema.sql).
--  Si può rieseguire: non cancella né bustine né carte dei giocatori.
--  File generato da tools/tgc-sql.js: non modificarlo a mano.
-- ============================================================

-- catalogo delle carte: lo leggono solo le funzioni qui sotto
create table if not exists public.tgc_cards (
  id        text primary key,      -- cartella/numero, es. 'mouse/1'
  set_name  text not null,
  rarity    text not null
);
alter table public.tgc_cards enable row level security;

-- una riga per account: bustine da aprire, carte ottenute {"mouse/1": 2}, ultime bustine aperte
create table if not exists public.tgc_players (
  email       text primary key,
  packs       integer not null default 0 check (packs >= 0),
  opened      integer not null default 0,
  cards       jsonb not null default '{}'::jsonb,
  last        jsonb not null default '[]'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.tgc_players enable row level security;

-- ognuno legge solo la sua collezione, i GM tutte. Nessuno può scrivere direttamente: passano tutti dalle funzioni
drop policy if exists "tgc_players_read" on public.tgc_players;
create policy "tgc_players_read" on public.tgc_players
  for select to authenticated
  using (public.is_gm() or email = lower(coalesce(auth.jwt() ->> 'email', '')));
revoke all on public.tgc_cards, public.tgc_players from anon, authenticated;
grant select on public.tgc_players to authenticated;

-- apre una bustina di chi è collegato: l'estrazione avviene qui, il browser non può sceglierla
create or replace function public.tgc_open() returns jsonb
  language plpgsql security definer set search_path = public as $$
declare
  me     text := lower(coalesce(auth.jwt() ->> 'email', ''));
  p      public.tgc_players;
  god    boolean := random() < 0.01;       -- Glitched Pack: carte da Special Super Rare in su, l'ultima sempre Glitched
  two    boolean := random() < 0.15;       -- una Common lascia il posto a una seconda carta speciale
  r      double precision;
  sp     text[];
  got    text[] := '{}';
  extra  text[] := '{}';
  fresh  text[] := '{}';
  c      text;
begin
  if me = '' then raise exception 'Per sbustare devi accedere'; end if;
  select * into p from public.tgc_players where email = me for update;
  if not found or p.packs < 1 then raise exception 'Non hai bustine da aprire'; end if;
  -- senza Glitched nel catalogo il Glitched Pack non esce
  god := god and exists (select 1 from public.tgc_cards where set_name = any(array['Set base', 'Variant']) and rarity = 'Glitched');
  if not god then
    got := array(select id from public.tgc_cards where set_name = any(array['Set base', 'Variant']) and rarity = 'Common' order by random() limit case when two then 2 else 3 end)
      || array(select id from public.tgc_cards where set_name = any(array['Set base', 'Variant']) and rarity = 'Uncommon' order by random() limit 1);
  end if;
  for i in 1 .. case when god then 5 when two then 2 else 1 end loop
    r := random();
    if god and i = 5 then sp := array['Glitched'];
    elsif god then
      sp := case
        when r < 0.600 then array['Special Super Rare']   -- 60%
        else array['Braindance']   -- 40%
      end;
    else
      sp := case
        when r < 0.345 then array['Uncommon']   -- 34.5%
        when r < 0.725 then array['Rare', 'Rare alternativa']   -- 38%
        when r < 0.895 then array['Super Rare']   -- 17%
        when r < 0.965 then array['Special Super Rare']   -- 7%
        when r < 0.995 then array['Braindance']   -- 3%
        else array['Glitched']   -- 0.5%
      end;
    end if;
    -- rarità finita o ancora vuota (le Glitched possono non esserci): al suo posto una Uncommon, o una Special Super Rare nel Glitched Pack
    if not exists (select 1 from public.tgc_cards where set_name = any(array['Set base', 'Variant']) and rarity = any(sp) and id <> all(got || extra)) then
      sp := array[case when god then 'Special Super Rare' else 'Uncommon' end];
    end if;
    extra := extra || array(select id from public.tgc_cards where set_name = any(array['Set base', 'Variant']) and rarity = any(sp) and id <> all(got || extra) order by random() limit 1);
  end loop;
  -- le speciali per ultime, dalla meno alla più rara
  got := got || array(select id from public.tgc_cards where id = any(extra) order by array_position(array['Common', 'Uncommon', 'Rare', 'Rare alternativa', 'Super Rare', 'Special Super Rare', 'Braindance', 'Glitched'], rarity));
  if cardinality(got) <> 5 then raise exception 'Catalogo delle carte incompleto'; end if;
  foreach c in array got loop
    if not p.cards ? c then fresh := fresh || c; end if;
    p.cards := jsonb_set(p.cards, array[c], to_jsonb(coalesce((p.cards ->> c)::int, 0) + 1));
  end loop;
  -- restano le ultime 10 bustine
  p.last := (select coalesce(jsonb_agg(x order by n), '[]'::jsonb) from
    jsonb_array_elements(jsonb_build_array(jsonb_build_object('at', now(), 'cards', got, 'fresh', fresh) || case when god then '{"god": true}'::jsonb else '{}'::jsonb end) || p.last) with ordinality t(x, n) where n <= 10);
  update public.tgc_players set packs = p.packs - 1, opened = p.opened + 1, cards = p.cards, last = p.last, updated_at = now() where email = me;
  return jsonb_build_object('cards', got, 'fresh', fresh, 'god', god, 'packs', p.packs - 1);
end $$;

-- compra bustine per chi è collegato e le fa pagare a un suo PG. Il GM può comprare per qualsiasi PG: le bustine
-- vanno al giocatore della scheda (al GM se la scheda non ne ha uno). Prezzo, soldi e storico
-- degli acquisti li sistema il database, tutto insieme o niente
create or replace function public.tgc_buy(p_entry text, p_packs integer) returns jsonb
  language plpgsql security definer set search_path = public as $$
declare
  me     text := lower(coalesce(auth.jwt() ->> 'email', ''));
  d      jsonb;
  price  integer := case p_packs when 1 then 25 when 10 then 225 end;
  money  numeric;
  stamp  text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  left_  integer;
  owner_ text;
begin
  if me = '' then raise exception 'Per comprare devi accedere'; end if;
  if price is null then raise exception 'Dati non validi'; end if;
  select data into d from public.records where id = p_entry and collection = 'entries' for update;
  if not found or d ->> 'kind' is distinct from 'pg' then raise exception 'Personaggio non trovato'; end if;
  owner_ := lower(trim(coalesce(d #>> '{sheet,owner}', '')));
  if not public.is_gm() and owner_ <> me then raise exception 'Questo personaggio non è tuo'; end if;
  money := case when trim(d #>> '{gear,money}') ~ '^-?[0-9]+([.][0-9]+)?$' then trim(d #>> '{gear,money}')::numeric else 0 end;
  if money is null or money < price then raise exception 'Non ci sono abbastanza eddies'; end if;
  d := jsonb_set(d, '{gear,money}', to_jsonb(money - price));
  d := jsonb_set(d, '{gear,log}', case when jsonb_typeof(d #> '{gear,log}') = 'array' then d #> '{gear,log}' else '[]'::jsonb end
    || jsonb_build_array(jsonb_build_object('at', stamp, 'id', 'tgc', 'type', 'tgc', 'cost', price, 'qty', p_packs,
         'name', case when p_packs = 1 then 'Bustina TGC' else 'Box di bustine TGC' end)));
  d := jsonb_set(d, '{updatedAt}', to_jsonb(stamp));
  update public.records set data = d, updated_at = now() where id = p_entry;
  insert into public.tgc_players (email, packs) values (coalesce(nullif(owner_, ''), me), p_packs)
  on conflict (email) do update set packs = tgc_players.packs + p_packs, updated_at = now()
  returning packs into left_;
  return jsonb_build_object('packs', left_, 'cost', price);
end $$;

-- solo GM: dà (o toglie, con un numero negativo) bustine a un account
create or replace function public.tgc_grant(p_email text, p_packs integer) returns void
  language plpgsql security definer set search_path = public as $$
declare who text := lower(trim(coalesce(p_email, '')));
begin
  if not public.is_gm() then raise exception 'Solo un GM può dare le bustine'; end if;
  if who = '' or p_packs is null or abs(p_packs) > 100 then raise exception 'Dati non validi'; end if;
  insert into public.tgc_players (email, packs) values (who, greatest(0, p_packs))
  on conflict (email) do update set packs = greatest(0, tgc_players.packs + p_packs), updated_at = now();
end $$;

-- solo GM: dà o toglie copie di una carta
create or replace function public.tgc_give(p_email text, p_card text, p_delta integer) returns void
  language plpgsql security definer set search_path = public as $$
declare who text := lower(trim(coalesce(p_email, ''))); p public.tgc_players; n integer;
begin
  if not public.is_gm() then raise exception 'Solo un GM può dare le carte'; end if;
  if who = '' or p_delta is null or abs(p_delta) > 100 or not exists (select 1 from public.tgc_cards where id = p_card) then raise exception 'Dati non validi'; end if;
  insert into public.tgc_players (email) values (who) on conflict (email) do nothing;
  select * into p from public.tgc_players where email = who for update;
  n := greatest(0, coalesce((p.cards ->> p_card)::int, 0) + p_delta);
  update public.tgc_players set cards = case when n = 0 then p.cards - p_card else jsonb_set(p.cards, array[p_card], to_jsonb(n)) end, updated_at = now() where email = who;
end $$;

revoke all on function public.tgc_open(), public.tgc_buy(text, integer), public.tgc_grant(text, integer), public.tgc_give(text, text, integer) from public, anon;
grant execute on function public.tgc_open(), public.tgc_buy(text, integer), public.tgc_grant(text, integer), public.tgc_give(text, text, integer) to authenticated;

-- il catalogo (143 carte)
insert into public.tgc_cards (id, set_name, rarity) values
  ('common/1', 'Set base', 'Common'),
  ('common/2', 'Set base', 'Common'),
  ('common/3', 'Set base', 'Common'),
  ('common/4', 'Set base', 'Common'),
  ('common/5', 'Set base', 'Common'),
  ('common/6', 'Set base', 'Common'),
  ('common/7', 'Set base', 'Common'),
  ('common/8', 'Set base', 'Common'),
  ('common/9', 'Set base', 'Common'),
  ('common/10', 'Set base', 'Common'),
  ('common/11', 'Set base', 'Common'),
  ('common/12', 'Set base', 'Common'),
  ('common/13', 'Set base', 'Common'),
  ('common/14', 'Set base', 'Common'),
  ('common/15', 'Set base', 'Common'),
  ('common/16', 'Set base', 'Common'),
  ('common/17', 'Set base', 'Common'),
  ('common/18', 'Set base', 'Common'),
  ('common/19', 'Set base', 'Common'),
  ('common/20', 'Set base', 'Common'),
  ('common/21', 'Set base', 'Common'),
  ('common/22', 'Set base', 'Common'),
  ('common/23', 'Set base', 'Common'),
  ('common/24', 'Set base', 'Common'),
  ('common/25', 'Set base', 'Common'),
  ('common/26', 'Set base', 'Common'),
  ('common/27', 'Set base', 'Common'),
  ('common/28', 'Set base', 'Common'),
  ('common/29', 'Set base', 'Common'),
  ('common/30', 'Set base', 'Common'),
  ('net/1', 'Set base', 'Common'),
  ('net/2', 'Set base', 'Common'),
  ('net/3', 'Set base', 'Common'),
  ('net/4', 'Set base', 'Common'),
  ('net/5', 'Set base', 'Common'),
  ('net/6', 'Set base', 'Common'),
  ('net/7', 'Set base', 'Common'),
  ('net/8', 'Set base', 'Common'),
  ('net/9', 'Set base', 'Common'),
  ('net/10', 'Set base', 'Common'),
  ('net/11', 'Set base', 'Common'),
  ('net/12', 'Set base', 'Common'),
  ('net/13', 'Set base', 'Common'),
  ('net/14', 'Set base', 'Common'),
  ('net/15', 'Set base', 'Common'),
  ('ice/1', 'Set base', 'Uncommon'),
  ('ice/2', 'Set base', 'Uncommon'),
  ('ice/3', 'Set base', 'Uncommon'),
  ('ice/4', 'Set base', 'Uncommon'),
  ('ice/5', 'Set base', 'Uncommon'),
  ('ice/6', 'Set base', 'Uncommon'),
  ('ice/7', 'Set base', 'Uncommon'),
  ('ice/8', 'Set base', 'Uncommon'),
  ('ice/9', 'Set base', 'Uncommon'),
  ('ice/10', 'Set base', 'Uncommon'),
  ('ice/11', 'Set base', 'Uncommon'),
  ('ice/12', 'Set base', 'Uncommon'),
  ('esotiche/1', 'Set base', 'Uncommon'),
  ('esotiche/2', 'Set base', 'Uncommon'),
  ('esotiche/3', 'Set base', 'Uncommon'),
  ('esotiche/4', 'Set base', 'Uncommon'),
  ('esotiche/5', 'Set base', 'Uncommon'),
  ('luoghi/1', 'Set base', 'Uncommon'),
  ('luoghi/2', 'Set base', 'Uncommon'),
  ('luoghi/3', 'Set base', 'Uncommon'),
  ('luoghi/4', 'Set base', 'Uncommon'),
  ('luoghi/5', 'Set base', 'Uncommon'),
  ('luoghi/6', 'Set base', 'Uncommon'),
  ('quartieri/1', 'Set base', 'Uncommon'),
  ('quartieri/2', 'Set base', 'Uncommon'),
  ('quartieri/3', 'Set base', 'Uncommon'),
  ('quartieri/4', 'Set base', 'Uncommon'),
  ('quartieri/5', 'Set base', 'Uncommon'),
  ('quartieri/6', 'Set base', 'Uncommon'),
  ('quartieri/7', 'Set base', 'Uncommon'),
  ('quartieri/8', 'Set base', 'Uncommon'),
  ('quartieri/9', 'Set base', 'Uncommon'),
  ('quartieri/10', 'Set base', 'Uncommon'),
  ('quartieri/11', 'Set base', 'Uncommon'),
  ('quartieri/12', 'Set base', 'Uncommon'),
  ('quartieri/13', 'Set base', 'Uncommon'),
  ('quartieri/14', 'Set base', 'Uncommon'),
  ('quartieri/15', 'Set base', 'Uncommon'),
  ('quartieri/16', 'Set base', 'Uncommon'),
  ('quartieri/17', 'Set base', 'Uncommon'),
  ('quartieri/18', 'Set base', 'Uncommon'),
  ('quartieri/19', 'Set base', 'Uncommon'),
  ('quartieri/20', 'Set base', 'Uncommon'),
  ('quartieri/21', 'Set base', 'Uncommon'),
  ('quartieri/22', 'Set base', 'Uncommon'),
  ('quartieri/23', 'Set base', 'Uncommon'),
  ('quartieri/24', 'Set base', 'Uncommon'),
  ('mouse/1', 'Set base', 'Rare'),
  ('pantera/1', 'Set base', 'Rare'),
  ('doc-mittens/1', 'Set base', 'Rare'),
  ('tigress/1', 'Set base', 'Rare'),
  ('lynx/1', 'Set base', 'Rare'),
  ('demoni/1', 'Set base', 'Rare'),
  ('demoni/2', 'Set base', 'Rare'),
  ('demoni/3', 'Set base', 'Rare'),
  ('mouse/2', 'Set base', 'Rare alternativa'),
  ('mouse/3', 'Set base', 'Rare alternativa'),
  ('pantera/2', 'Set base', 'Rare alternativa'),
  ('pantera/3', 'Set base', 'Rare alternativa'),
  ('doc-mittens/2', 'Set base', 'Rare alternativa'),
  ('doc-mittens/3', 'Set base', 'Rare alternativa'),
  ('tigress/2', 'Set base', 'Rare alternativa'),
  ('tigress/3', 'Set base', 'Rare alternativa'),
  ('lynx/2', 'Set base', 'Rare alternativa'),
  ('lynx/3', 'Set base', 'Rare alternativa'),
  ('mouse/4', 'Set base', 'Super Rare'),
  ('pantera/4', 'Set base', 'Super Rare'),
  ('doc-mittens/4', 'Set base', 'Super Rare'),
  ('tigress/4', 'Set base', 'Super Rare'),
  ('lynx/4', 'Set base', 'Super Rare'),
  ('coppie/1', 'Set base', 'Super Rare'),
  ('coppie/2', 'Set base', 'Super Rare'),
  ('coppie/3', 'Set base', 'Super Rare'),
  ('coppie/4', 'Set base', 'Super Rare'),
  ('coppie/5', 'Set base', 'Super Rare'),
  ('mouse/5', 'Set base', 'Special Super Rare'),
  ('pantera/5', 'Set base', 'Special Super Rare'),
  ('doc-mittens/5', 'Set base', 'Special Super Rare'),
  ('tigress/5', 'Set base', 'Special Super Rare'),
  ('lynx/5', 'Set base', 'Special Super Rare'),
  ('sovraccarico/1', 'Set base', 'Special Super Rare'),
  ('sovraccarico/2', 'Set base', 'Special Super Rare'),
  ('sovraccarico/3', 'Set base', 'Special Super Rare'),
  ('sovraccarico/4', 'Set base', 'Special Super Rare'),
  ('sovraccarico/5', 'Set base', 'Special Super Rare'),
  ('mouse/6', 'Set base', 'Braindance'),
  ('pantera/6', 'Set base', 'Braindance'),
  ('doc-mittens/6', 'Set base', 'Braindance'),
  ('tigress/6', 'Set base', 'Braindance'),
  ('lynx/6', 'Set base', 'Braindance'),
  ('coppie/6', 'Set base', 'Braindance'),
  ('glitched/1', 'Set base', 'Glitched'),
  ('glitched/2', 'Set base', 'Glitched'),
  ('glitched/3', 'Set base', 'Glitched'),
  ('glitched/4', 'Set base', 'Glitched'),
  ('set-2-mouse/1', 'Variant', 'Super Rare'),
  ('set-2-mouse/2', 'Variant', 'Special Super Rare'),
  ('set-2-mouse/3', 'Variant', 'Braindance')
on conflict (id) do update set set_name = excluded.set_name, rarity = excluded.rarity;
