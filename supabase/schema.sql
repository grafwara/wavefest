-- WAVEFEST – Rangliste
-- Läuft im selben Supabase-Projekt wie Blackout City, aber in einer eigenen Tabelle.
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen (ist schon erledigt, falls die Rangliste läuft).
-- Gespeichert werden nur Gamertag, Klasse, Avatar-Nummer und Spielergebnisse – keine echten Namen.

create table if not exists public.wavefest_scores (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text     not null check (char_length(name) between 2 and 16),
  klasse      text     not null check (char_length(klasse) between 2 and 12),
  avatar      smallint not null default 0 check (avatar between 0 and 15),
  score       integer  not null check (score between 0 and 60000),
  acts        smallint not null default 0 check (acts between 0 and 7),
  accuracy    smallint not null default 0 check (accuracy between 0 and 100),
  duration_s  integer  not null default 0 check (duration_s between 0 and 7200),
  stats       jsonb    not null default '{}'::jsonb check (pg_column_size(stats) < 8000),
  nacht       smallint not null default 1 check (nacht between 1 and 2)
);

-- Nachtrag Nacht 2 (für Tabellen, die vor Nacht 2 angelegt wurden):
alter table public.wavefest_scores add column if not exists nacht smallint not null default 1 check (nacht between 1 and 2);

create index if not exists wavefest_scores_score_idx        on public.wavefest_scores (score desc);
create index if not exists wavefest_scores_klasse_score_idx on public.wavefest_scores (klasse, score desc);
create index if not exists wavefest_scores_created_idx      on public.wavefest_scores (created_at desc);
create index if not exists wavefest_scores_nacht_score_idx  on public.wavefest_scores (nacht, score desc);

-- Row Level Security: alle dürfen lesen und eintragen, aber niemand darf ändern oder löschen
-- (Löschen geht nur im Supabase-Dashboard durch dich).
alter table public.wavefest_scores enable row level security;

drop policy if exists "Wavefest lesen" on public.wavefest_scores;
create policy "Wavefest lesen" on public.wavefest_scores
  for select to anon, authenticated using (true);

drop policy if exists "Wavefest eintragen" on public.wavefest_scores;
create policy "Wavefest eintragen" on public.wavefest_scores
  for insert to anon, authenticated with check (true);

grant select, insert on public.wavefest_scores to anon, authenticated;
revoke update, delete, truncate, references, trigger on public.wavefest_scores from anon, authenticated;
