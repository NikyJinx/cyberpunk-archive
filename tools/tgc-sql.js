// Scrive supabase/tgc.sql: tabelle, permessi ed estrazione delle bustine, più il catalogo preso da js/ui/tgc.js.
// Da rilanciare quando si aggiungono carte (node tools/tgc-sql.js), poi va rieseguito il file nell'SQL Editor di Supabase.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { window: { addEventListener() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/ui/tgc.js"), "utf8") + "\nthis.out = { TGC_CARDS, TGC_PACK, TGC_RARITY };", ctx);
const { TGC_CARDS, TGC_PACK, TGC_RARITY } = ctx.out;
const q = s => `'${String(s).replace(/'/g, "''")}'`;
const SETS = `array[${TGC_PACK.sets.map(q).join(", ")}]`;
const RARITIES = Object.keys(TGC_RARITY), [common, ...others] = TGC_PACK.fixed, tot = TGC_PACK.fixed.reduce((n, f) => n + f[1], 1);
// da [[rarità], %] a un «case» SQL su r (da 0 a 1)
const cases = t => { let sum = 0; return t.map(([rar, p], i) => { sum += p; return `        ${i === t.length - 1 ? "else" : `when r < ${(sum / 100).toFixed(3)} then`} array[${rar.map(q).join(", ")}]   -- ${p}%`; }).join("\n"); };
for (const t of [TGC_PACK.special, TGC_PACK.godOdds]) if (Math.abs(t.reduce((n, x) => n + x[1], 0) - 100) > 1e-9) throw new Error("Le probabilità non fanno 100%");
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
  god    boolean := random() < ${TGC_PACK.god / 100};       -- Glitched Pack: carte da Special Super Rare in su, l'ultima sempre Glitched
  two    boolean := random() < ${TGC_PACK.second / 100};       -- una Common lascia il posto a una seconda carta speciale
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
  god := god and exists (select 1 from public.tgc_cards where set_name = any(${SETS}) and rarity = 'Glitched');
  if not god then
    got := array(select id from public.tgc_cards where set_name = any(${SETS}) and rarity = ${q(common[0])} order by random() limit case when two then ${common[1] - 1} else ${common[1]} end)
      || ${others.map(([rar, n]) => `array(select id from public.tgc_cards where set_name = any(${SETS}) and rarity = ${q(rar)} order by random() limit ${n})`).join("\n      || ")};
  end if;
  for i in 1 .. case when god then ${tot} when two then 2 else 1 end loop
    r := random();
    if god and i = ${tot} then sp := array['Glitched'];
    elsif god then
      sp := case
${cases(TGC_PACK.godOdds)}
      end;
    else
      sp := case
${cases(TGC_PACK.special)}
      end;
    end if;
    -- rarità finita o ancora vuota (le Glitched possono non esserci): al suo posto una Uncommon, o una Special Super Rare nel Glitched Pack
    if not exists (select 1 from public.tgc_cards where set_name = any(${SETS}) and rarity = any(sp) and id <> all(got || extra)) then
      sp := array[case when god then 'Special Super Rare' else 'Uncommon' end];
    end if;
    extra := extra || array(select id from public.tgc_cards where set_name = any(${SETS}) and rarity = any(sp) and id <> all(got || extra) order by random() limit 1);
  end loop;
  -- le speciali per ultime, dalla meno alla più rara
  got := got || array(select id from public.tgc_cards where id = any(extra) order by array_position(array[${RARITIES.map(q).join(", ")}], rarity));
  if cardinality(got) <> ${tot} then raise exception 'Catalogo delle carte incompleto'; end if;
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
  price  integer := case p_packs ${TGC_PACK.prices.map(([n, eb]) => `when ${n} then ${eb}`).join(" ")} end;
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

-- il catalogo (${TGC_CARDS.length} carte)
insert into public.tgc_cards (id, set_name, rarity) values
${TGC_CARDS.map(c => `  (${q(c.id)}, ${q(c.set)}, ${q(c.rarity)})`).join(",\n")}
on conflict (id) do update set set_name = excluded.set_name, rarity = excluded.rarity;
`;
fs.writeFileSync(path.join(root, "supabase/tgc.sql"), sql);
console.log(`supabase/tgc.sql: ${TGC_CARDS.length} carte`);
