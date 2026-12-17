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
  packs       integer not null default 0 check (packs >= 0),   -- bustine del Set base
  opened      integer not null default 0,
  cards       jsonb not null default '{}'::jsonb,
  last        jsonb not null default '[]'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.tgc_players enable row level security;
-- bustine degli altri set: {"gang": 3}
alter table public.tgc_players add column if not exists stock jsonb not null default '{}'::jsonb;

-- i tipi di bustina: da quali set pescano, quanto costano e con che probabilità. Le leggono solo le funzioni qui sotto
create table if not exists public.tgc_packs (
  id         text primary key,
  name       text not null,
  sets       text[] not null,
  prices     jsonb not null,               -- {"quante bustine": eb}
  slots      jsonb not null,               -- [[quante carte, [[[rarità], %], …]], …]
  second     numeric not null default 0,   -- % di bustine in cui una carta del primo gruppo diventa una in più dell'ultimo
  god        numeric not null default 0,   -- % di Glitched Pack
  god_slots  jsonb not null
);
alter table public.tgc_packs enable row level security;
insert into public.tgc_packs (id, name, sets, prices, slots, second, god, god_slots) values
  ('base', 'Set base', array['Set base', 'Variant'], '{"1":25,"10":225}'::jsonb,
   '[
     [3, [[["Common"],100]]],
     [1, [[["Uncommon"],100]]],
     [1, [[["Uncommon"],34.5],[["Rare","Rare alternativa"],38],[["Super Rare"],17],[["Special Super Rare"],7],[["Braindance"],3],[["Glitched"],0.5]]]]'::jsonb, 15, 1,
   '[
     [4, [[["Special Super Rare"],60],[["Braindance"],40]]],
     [1, [[["Glitched"],100]]]]'::jsonb),
  ('gang', 'Guerra tra Gang', array['Guerra tra Gang'], '{"1":50,"10":450}'::jsonb,
   '[
     [3, [[["Common"],53],[["Uncommon"],31.4],[["Rare"],9],[["Rare alternativa"],3.5],[["Super Rare"],2],[["Special Super Rare"],0.8],[["Braindance"],0.2],[["Glitched"],0.1]]],
     [1, [[["Uncommon"],68.4],[["Rare"],18],[["Rare alternativa"],7],[["Super Rare"],4.4],[["Special Super Rare"],1.6],[["Braindance"],0.4],[["Glitched"],0.2]]]]'::jsonb, 0, 1,
   '[
     [3, [[["Rare"],15],[["Rare alternativa"],20],[["Super Rare"],30],[["Special Super Rare"],25],[["Braindance"],10]]],
     [1, [[["Glitched"],100]]]]'::jsonb)
on conflict (id) do update set name = excluded.name, sets = excluded.sets, prices = excluded.prices, slots = excluded.slots,
  second = excluded.second, god = excluded.god, god_slots = excluded.god_slots;

-- ognuno legge solo la sua collezione, i GM tutte. Nessuno può scrivere direttamente: passano tutti dalle funzioni
drop policy if exists "tgc_players_read" on public.tgc_players;
create policy "tgc_players_read" on public.tgc_players
  for select to authenticated
  using (public.is_gm() or email = lower(coalesce(auth.jwt() ->> 'email', '')));
revoke all on public.tgc_cards, public.tgc_packs, public.tgc_players from anon, authenticated;
grant select on public.tgc_players to authenticated;

-- le funzioni di prima, con un solo tipo di bustina: senza toglierle il database non saprebbe quale usare
drop function if exists public.tgc_open();
drop function if exists public.tgc_buy(text, integer);
drop function if exists public.tgc_grant(text, integer);

-- quante bustine di un tipo ha una riga, e quante gliene restano dopo averne aggiunte o tolte
create or replace function public.tgc_stock(p public.tgc_players, kind text) returns integer
  language sql immutable set search_path = public as
$$ select case when kind = 'base' then p.packs else coalesce((p.stock ->> kind)::integer, 0) end $$;
create or replace function public.tgc_add(who text, kind text, n integer) returns integer
  language plpgsql security definer set search_path = public as $$
declare p public.tgc_players; left_ integer;
begin
  insert into public.tgc_players (email) values (who) on conflict (email) do nothing;
  select * into p from public.tgc_players where email = who for update;
  left_ := greatest(0, public.tgc_stock(p, kind) + n);
  if kind = 'base' then update public.tgc_players set packs = left_, updated_at = now() where email = who;
  else update public.tgc_players set stock = jsonb_set(stock, array[kind], to_jsonb(left_)), updated_at = now() where email = who; end if;
  return left_;
end $$;

-- apre una bustina di chi è collegato: l'estrazione avviene qui, il browser non può sceglierla
create or replace function public.tgc_open(p_pack text default 'base') returns jsonb
  language plpgsql security definer set search_path = public as $$
declare
  me     text := lower(coalesce(auth.jwt() ->> 'email', ''));
  p      public.tgc_players;
  k      public.tgc_packs;
  god    boolean;                 -- Glitched Pack
  two    boolean;                 -- una carta del primo gruppo lascia il posto a una in più dell'ultimo
  rows_  jsonb;
  g      jsonb;                   -- un gruppo: [quante carte, probabilità]
  o      jsonb;                   -- una voce: [[rarità], %]
  last_  integer;
  quante integer;
  tot    integer := 0;
  r      double precision;
  sp     text[];
  got    text[] := '{}';
  fresh  text[] := '{}';
  c      text;
  left_  integer;
begin
  if me = '' then raise exception 'Per sbustare devi accedere'; end if;
  select * into k from public.tgc_packs where id = p_pack;
  if not found then raise exception 'Bustina sconosciuta'; end if;
  select * into p from public.tgc_players where email = me for update;
  if not found or public.tgc_stock(p, k.id) < 1 then raise exception 'Non hai bustine da aprire'; end if;
  -- senza Glitched nel catalogo il Glitched Pack non esce
  god := random() * 100 < k.god and exists (select 1 from public.tgc_cards where set_name = any(k.sets) and rarity = 'Glitched');
  two := not god and random() * 100 < k.second;
  rows_ := case when god then k.god_slots else k.slots end;
  last_ := jsonb_array_length(rows_) - 1;
  for i in 0 .. last_ loop
    g := rows_ -> i;
    quante := (g ->> 0)::integer + case when two and i = last_ then 1 when two and i = 0 then -1 else 0 end;
    tot := tot + quante;
    for j in 1 .. quante loop
      r := random() * 100;
      for h in 0 .. jsonb_array_length(g -> 1) - 1 loop
        o := g -> 1 -> h;
        r := r - (o ->> 1)::double precision;
        exit when r < 0;
      end loop;
      sp := array(select jsonb_array_elements_text(o -> 0));
      -- rarità finita (la Braindance di un set piccolo può essere una sola): al suo posto una Uncommon, o una Special Super Rare nel Glitched Pack
      if not exists (select 1 from public.tgc_cards where set_name = any(k.sets) and rarity = any(sp) and id <> all(got)) then
        sp := array[case when god then 'Special Super Rare' else 'Uncommon' end];
      end if;
      got := got || array(select id from public.tgc_cards where set_name = any(k.sets) and rarity = any(sp) and id <> all(got) order by random() limit 1);
    end loop;
  end loop;
  -- dalla meno alla più rara
  got := array(select id from public.tgc_cards where id = any(got) order by array_position(array['Common', 'Uncommon', 'Rare', 'Rare alternativa', 'Super Rare', 'Special Super Rare', 'Braindance', 'Glitched'], rarity), random());
  if cardinality(got) <> tot then raise exception 'Catalogo delle carte incompleto'; end if;
  foreach c in array got loop
    if not p.cards ? c then fresh := fresh || c; end if;
    p.cards := jsonb_set(p.cards, array[c], to_jsonb(coalesce((p.cards ->> c)::int, 0) + 1));
  end loop;
  -- restano le ultime 10 bustine
  p.last := (select coalesce(jsonb_agg(x order by n), '[]'::jsonb) from
    jsonb_array_elements(jsonb_build_array(jsonb_build_object('at', now(), 'pack', k.id, 'cards', got, 'fresh', fresh) || case when god then '{"god": true}'::jsonb else '{}'::jsonb end) || p.last) with ordinality t(x, n) where n <= 10);
  update public.tgc_players set opened = p.opened + 1, cards = p.cards, last = p.last, updated_at = now() where email = me;
  left_ := public.tgc_add(me, k.id, -1);
  return jsonb_build_object('cards', got, 'fresh', fresh, 'god', god, 'packs', left_);
end $$;

-- compra bustine per chi è collegato e le fa pagare a un suo PG. Il GM può comprare per qualsiasi PG: le bustine
-- vanno al giocatore della scheda (al GM se la scheda non ne ha uno). Prezzo, soldi e storico
-- degli acquisti li sistema il database, tutto insieme o niente
create or replace function public.tgc_buy(p_entry text, p_packs integer, p_pack text default 'base') returns jsonb
  language plpgsql security definer set search_path = public as $$
declare
  me     text := lower(coalesce(auth.jwt() ->> 'email', ''));
  d      jsonb;
  k      public.tgc_packs;
  price  integer;
  money  numeric;
  stamp  text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  left_  integer;
  owner_ text;
begin
  if me = '' then raise exception 'Per comprare devi accedere'; end if;
  select * into k from public.tgc_packs where id = p_pack;
  price := (k.prices ->> p_packs::text)::integer;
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
         'name', case when p_packs = 1 then 'Bustina TGC' else 'Box di bustine TGC' end || case when k.id = 'base' then '' else ' · ' || k.name end)));
  d := jsonb_set(d, '{updatedAt}', to_jsonb(stamp));
  update public.records set data = d, updated_at = now() where id = p_entry;
  left_ := public.tgc_add(coalesce(nullif(owner_, ''), me), k.id, p_packs);
  return jsonb_build_object('packs', left_, 'cost', price);
end $$;

-- solo GM: dà (o toglie, con un numero negativo) bustine a un account
create or replace function public.tgc_grant(p_email text, p_packs integer, p_pack text default 'base') returns void
  language plpgsql security definer set search_path = public as $$
declare who text := lower(trim(coalesce(p_email, '')));
begin
  if not public.is_gm() then raise exception 'Solo un GM può dare le bustine'; end if;
  if who = '' or p_packs is null or abs(p_packs) > 100 or not exists (select 1 from public.tgc_packs where id = p_pack) then raise exception 'Dati non validi'; end if;
  perform public.tgc_add(who, p_pack, p_packs);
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

-- ---------- scambi: un doppione per un doppione, tra giocatori ----------
-- le proposte in attesa. Nessuno le legge da qui: passano dalle funzioni, che al posto delle email danno l'id di un PG
create table if not exists public.tgc_trades (
  id          uuid primary key default gen_random_uuid(),
  from_email  text not null,
  to_email    text not null,
  give        text not null,      -- carta di chi propone
  want        text not null,      -- carta di chi riceve la proposta
  at          timestamptz not null default now(),
  unique (from_email, to_email, give, want)
);
alter table public.tgc_trades enable row level security;
revoke all on public.tgc_trades from anon, authenticated;

-- un PG per ogni account, per indicare il giocatore senza dirne l'email
create or replace function public.tgc_pgs() returns table (who text, pg text)
  language sql stable security definer set search_path = public as $$
  select distinct on (1) lower(trim(r.data #>> '{sheet,owner}')), r.id from public.records r
  where r.collection = 'entries' and not r.gm_only and r.data ->> 'kind' = 'pg' and trim(coalesce(r.data #>> '{sheet,owner}', '')) <> ''
  order by 1, 2
$$;
-- le carte scambiabili di una collezione: almeno due copie. Le Glitched sono segrete e restano fuori
create or replace function public.tgc_dupes(p_cards jsonb) returns jsonb
  language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(c.id order by c.id), '[]'::jsonb) from jsonb_each_text(p_cards) k(card, qty)
  join public.tgc_cards c on c.id = k.card where k.qty::integer > 1 and c.rarity <> 'Glitched'
$$;

-- la pagina Scambi: i doppioni degli altri (miss = quali dei miei non hanno) e le proposte che mi riguardano.
-- ok = le due carte sono ancora doppioni
create or replace function public.tgc_board() returns jsonb
  language plpgsql stable security definer set search_path = public as $$
declare
  me    text := lower(coalesce(auth.jwt() ->> 'email', ''));
  mine  jsonb;
begin
  if me = '' then raise exception 'Per scambiare devi accedere'; end if;
  select public.tgc_dupes(w.cards) into mine from public.tgc_players w where w.email = me;
  mine := coalesce(mine, '[]'::jsonb);
  return jsonb_build_object(
    'players', (select coalesce(jsonb_agg(jsonb_build_object('pg', g.pg, 'dupes', public.tgc_dupes(w.cards),
        'miss', (select coalesce(jsonb_agg(d.card), '[]'::jsonb) from jsonb_array_elements_text(mine) d(card) where not w.cards ? d.card)) order by g.pg), '[]'::jsonb)
      from public.tgc_pgs() g join public.tgc_players w on w.email = g.who where g.who <> me),
    'trades', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'mine', t.from_email = me, 'pg', g.pg, 'give', t.give, 'want', t.want, 'at', t.at,
        'ok', public.tgc_dupes(a.cards) ? t.give and public.tgc_dupes(b.cards) ? t.want) order by t.at desc), '[]'::jsonb)
      from public.tgc_trades t
      join public.tgc_players a on a.email = t.from_email
      join public.tgc_players b on b.email = t.to_email
      left join public.tgc_pgs() g on g.who = case when t.from_email = me then t.to_email else t.from_email end
      where me in (t.from_email, t.to_email)));
end $$;

-- propone al giocatore di un PG un mio doppione per un suo doppione
create or replace function public.tgc_propose(p_entry text, p_give text, p_want text) returns void
  language plpgsql security definer set search_path = public as $$
declare
  me    text := lower(coalesce(auth.jwt() ->> 'email', ''));
  dest  text;
begin
  if me = '' then raise exception 'Per scambiare devi accedere'; end if;
  select g.who into dest from public.tgc_pgs() g where g.pg = p_entry;
  if dest is null or dest = me then raise exception 'Giocatore non trovato'; end if;
  if p_give is null or p_want is null or p_give = p_want then raise exception 'Scegli due carte diverse'; end if;
  if not exists (select 1 from public.tgc_players w where w.email = me and public.tgc_dupes(w.cards) ? p_give) then raise exception 'La tua carta non è un doppione'; end if;
  if not exists (select 1 from public.tgc_players w where w.email = dest and public.tgc_dupes(w.cards) ? p_want) then raise exception 'L''altro giocatore non ha più quel doppione'; end if;
  if (select count(*) from public.tgc_trades t where t.from_email = me) >= 20 then raise exception 'Hai già 20 proposte in attesa: annullane qualcuna'; end if;
  insert into public.tgc_trades (from_email, to_email, give, want) values (me, dest, p_give, p_want) on conflict (from_email, to_email, give, want) do nothing;
  if not found then raise exception 'Hai già fatto questa proposta'; end if;
end $$;

-- risponde a una proposta: chi la riceve accetta o rifiuta, chi l'ha fatta può solo annullarla.
-- Le due collezioni cambiano insieme o per niente, e a tutti resta almeno una copia
create or replace function public.tgc_answer(p_trade uuid, p_ok boolean) returns void
  language plpgsql security definer set search_path = public as $$
declare
  me  text := lower(coalesce(auth.jwt() ->> 'email', ''));
  t   public.tgc_trades;
begin
  select * into t from public.tgc_trades x where x.id = p_trade and me in (x.from_email, x.to_email) for update;
  if me = '' or not found then raise exception 'Questa proposta non c''è più'; end if;
  if p_ok is true then
    if t.to_email <> me then raise exception 'Deve accettare l''altro giocatore'; end if;
    perform 1 from public.tgc_players w where w.email in (t.from_email, t.to_email) order by w.email for update;
    if not exists (select 1 from public.tgc_players w where w.email = t.from_email and public.tgc_dupes(w.cards) ? t.give)
      or not exists (select 1 from public.tgc_players w where w.email = t.to_email and public.tgc_dupes(w.cards) ? t.want) then
      raise exception 'Una delle due carte non è più un doppione';
    end if;
    update public.tgc_players w set updated_at = now(), cards = w.cards || jsonb_build_object(
      t.give, (w.cards ->> t.give)::integer - 1, t.want, coalesce((w.cards ->> t.want)::integer, 0) + 1) where w.email = t.from_email;
    update public.tgc_players w set updated_at = now(), cards = w.cards || jsonb_build_object(
      t.want, (w.cards ->> t.want)::integer - 1, t.give, coalesce((w.cards ->> t.give)::integer, 0) + 1) where w.email = t.to_email;
  end if;
  delete from public.tgc_trades x where x.id = t.id;
end $$;

-- tgc_stock, tgc_add, tgc_pgs e tgc_dupes servono solo alle funzioni qui sopra: dal sito non si possono chiamare
revoke all on function public.tgc_open(text), public.tgc_buy(text, integer, text), public.tgc_grant(text, integer, text), public.tgc_give(text, text, integer), public.tgc_board(), public.tgc_propose(text, text, text), public.tgc_answer(uuid, boolean), public.tgc_pgs(), public.tgc_dupes(jsonb), public.tgc_stock(public.tgc_players, text), public.tgc_add(text, text, integer) from public, anon, authenticated;
grant execute on function public.tgc_open(text), public.tgc_buy(text, integer, text), public.tgc_grant(text, integer, text), public.tgc_give(text, text, integer), public.tgc_board(), public.tgc_propose(text, text, text), public.tgc_answer(uuid, boolean) to authenticated;

-- il catalogo (189 carte)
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
  ('set-2-mouse/3', 'Variant', 'Braindance'),
  ('gang/common/1', 'Guerra tra Gang', 'Common'),
  ('gang/common/2', 'Guerra tra Gang', 'Common'),
  ('gang/common/3', 'Guerra tra Gang', 'Common'),
  ('gang/common/4', 'Guerra tra Gang', 'Common'),
  ('gang/common/5', 'Guerra tra Gang', 'Common'),
  ('gang/common/6', 'Guerra tra Gang', 'Common'),
  ('gang/common/7', 'Guerra tra Gang', 'Common'),
  ('gang/common/8', 'Guerra tra Gang', 'Common'),
  ('gang/uncommon/1', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/2', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/3', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/4', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/5', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/6', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/7', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/8', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/9', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/10', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/11', 'Guerra tra Gang', 'Uncommon'),
  ('gang/uncommon/12', 'Guerra tra Gang', 'Uncommon'),
  ('gang/1', 'Guerra tra Gang', 'Rare'),
  ('gang/2', 'Guerra tra Gang', 'Rare'),
  ('gang/3', 'Guerra tra Gang', 'Rare'),
  ('gang/4', 'Guerra tra Gang', 'Rare'),
  ('gang/5', 'Guerra tra Gang', 'Rare'),
  ('gang/6', 'Guerra tra Gang', 'Rare'),
  ('gang/7', 'Guerra tra Gang', 'Rare'),
  ('gang/8', 'Guerra tra Gang', 'Rare'),
  ('gang/9', 'Guerra tra Gang', 'Rare alternativa'),
  ('gang/10', 'Guerra tra Gang', 'Rare alternativa'),
  ('gang/11', 'Guerra tra Gang', 'Rare alternativa'),
  ('gang/12', 'Guerra tra Gang', 'Rare alternativa'),
  ('gang/13', 'Guerra tra Gang', 'Rare alternativa'),
  ('gang/14', 'Guerra tra Gang', 'Super Rare'),
  ('gang/15', 'Guerra tra Gang', 'Super Rare'),
  ('gang/16', 'Guerra tra Gang', 'Super Rare'),
  ('gang/17', 'Guerra tra Gang', 'Super Rare'),
  ('gang/18', 'Guerra tra Gang', 'Super Rare'),
  ('gang/20', 'Guerra tra Gang', 'Special Super Rare'),
  ('gang/21', 'Guerra tra Gang', 'Special Super Rare'),
  ('gang/22', 'Guerra tra Gang', 'Special Super Rare'),
  ('gang/19', 'Guerra tra Gang', 'Braindance'),
  ('gang/23', 'Guerra tra Gang', 'Glitched'),
  ('gang/24', 'Guerra tra Gang', 'Glitched'),
  ('gang/25', 'Guerra tra Gang', 'Glitched'),
  ('gang/26', 'Guerra tra Gang', 'Glitched')
on conflict (id) do update set set_name = excluded.set_name, rarity = excluded.rarity;
