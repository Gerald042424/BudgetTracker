-- Run once in Supabase SQL Editor after deploying the Last name update.
alter table public.profiles add column if not exists last_name text;

-- Keep existing accounts' current stored full name as their last-name value.
update public.profiles
set last_name = coalesce(last_name, full_name)
where last_name is null;

create or replace function public.handle_new_user_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'first_name', new.raw_user_meta_data ->> 'last_name')
  on conflict (id) do update set
    email = excluded.email,
    first_name = coalesce(excluded.first_name, public.profiles.first_name),
    last_name = coalesce(excluded.last_name, public.profiles.last_name),
    updated_at = now();
  return new;
end;
$$;
