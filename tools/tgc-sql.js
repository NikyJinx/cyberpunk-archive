// Scrive supabase/tgc.sql: tabelle, permessi ed estrazione delle bustine, più il catalogo preso da js/ui/tgc.js.
// Da rilanciare quando si aggiungono carte (node tools/tgc-sql.js), poi va rieseguito il file nell'SQL Editor di Supabase.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { window: { addEventListener() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/ui/tgc.js"), "utf8") + "\nthis.out = { TGC_CARDS, TGC_PACKS, TGC_RARITY };", ctx);
const { TGC_CARDS, TGC_PACKS, TGC_RARITY } = ctx.out;
const q = s => `'${String(s).replace(/'/g, "''")}'`;
const RARITIES = Object.keys(TGC_RARITY), sum = l => l.reduce((n, x) => n + x, 0), size = slots => sum(slots.map(s => s[0]));
// controlli: percentuali che fanno 100, rarità esistenti, bustine normali e Glitched Pack con lo stesso numero di carte
for (const p of TGC_PACKS) {
  for (const [, odds] of [...p.slots, ...p.godSlots]) {
    if (Math.abs(sum(odds.map(o => o[1])) - 100) > 1e-9) throw new Error(`${p.name}: le probabilità non fanno 100%`);
    for (const r of odds.flatMap(o => o[0])) if (!RARITIES.includes(r)) throw new Error(`${p.name}: rarità sconosciuta ${r}`);
  }
  if (size(p.slots) !== size(p.godSlots)) throw new Error(`${p.name}: il Glitched Pack ha un altro numero di carte`);
  for (const s of p.sets) if (!TGC_CARDS.some(c => c.set === s)) throw new Error(`${p.name}: set senza carte ${s}`);
}
// slots per il database: [[quante carte, [[[rarità…], %]…]]…], una riga per gruppo così le percentuali si leggono bene
const slots = l => q(`[${l.map(([n, odds]) => `\n     [${n}, ${JSON.stringify(odds)}]`).join(",")}]`) + "::jsonb";
const sql = `-- ============================================================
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
${TGC_PACKS.map(p => `  (${q(p.id)}, ${q(p.name)}, array[${p.sets.map(q).join(", ")}], ${q(JSON.stringify(Object.fromEntries(p.prices)))}::jsonb,
   ${slots(p.slots)}, ${p.second}, ${p.god},
   ${slots(p.godSlots)})`).join(",\n")}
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
  got := array(select id from public.tgc_cards where id = any(got) order by array_position(array[${RARITIES.map(q).join(", ")}], rarity), random());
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

-- tgc_stock e tgc_add servono solo alle funzioni qui sopra: dal sito non si possono chiamare
revoke all on function public.tgc_open(text), public.tgc_buy(text, integer, text), public.tgc_grant(text, integer, text), public.tgc_give(text, text, integer), public.tgc_stock(public.tgc_players, text), public.tgc_add(text, text, integer) from public, anon, authenticated;
grant execute on function public.tgc_open(text), public.tgc_buy(text, integer, text), public.tgc_grant(text, integer, text), public.tgc_give(text, text, integer) to authenticated;

-- il catalogo (${TGC_CARDS.length} carte)
insert into public.tgc_cards (id, set_name, rarity) values
${TGC_CARDS.map(c => `  (${q(c.id)}, ${q(c.set)}, ${q(c.rarity)})`).join(",\n")}
on conflict (id) do update set set_name = excluded.set_name, rarity = excluded.rarity;
`;
fs.writeFileSync(path.join(root, "supabase/tgc.sql"), sql);
console.log(`supabase/tgc.sql: ${TGC_CARDS.length} carte`);
