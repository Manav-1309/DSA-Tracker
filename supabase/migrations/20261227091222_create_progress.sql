create table public.progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  problem_id text not null,
  solved boolean not null default false,
  solved_at timestamptz,
  revise boolean not null default false,
  my_note text not null default '' check (char_length(my_note) <= 5000),
  updated_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);

alter table public.progress enable row level security;
revoke all on public.progress from public, anon;
grant select, insert, update, delete on public.progress to authenticated;

create policy "own rows" on public.progress for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Enforce timestamp transitions for every write, including retries and API clients.
create function public.set_progress_timestamps()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.solved_at := case
    when not new.solved then null
    when tg_op = 'UPDATE' and old.solved then old.solved_at
    else now()
  end;
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.set_progress_timestamps() from public, anon, authenticated;

create trigger progress_timestamps
before insert or update on public.progress
for each row execute function public.set_progress_timestamps();
