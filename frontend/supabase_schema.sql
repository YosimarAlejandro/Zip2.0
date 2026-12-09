-- ============================================================================
-- ZipFlow - Esquema SQL Endurecido para Supabase (PostgreSQL + RLS + Anti-Abuso)
-- Ejecuta este script completo en el SQL Editor de tu proyecto en Supabase.
-- Si ya ejecutaste la versión anterior, este script es idempotente y añade
-- las restricciones CHECK, protección de rol y límites del RPC.
-- ============================================================================

-- 1. Tabla de perfiles de usuario
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null default 'Usuario ZipFlow',
  role text not null default 'Supporter',
  created_at timestamptz not null default now()
);

alter table public.profiles drop constraint if exists profiles_name_len_check;
alter table public.profiles add constraint profiles_name_len_check
  check (char_length(trim(name)) between 1 and 80);

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('Supporter', 'Donor'));

alter table public.profiles enable row level security;

drop policy if exists "Los usuarios ven su propio perfil" on public.profiles;
create policy "Los usuarios ven su propio perfil"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Los usuarios actualizan su propio perfil" on public.profiles;
create policy "Los usuarios actualizan su propio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role in ('Supporter', 'Donor'));

drop policy if exists "Los usuarios crean su propio perfil" on public.profiles;
create policy "Los usuarios crean su propio perfil"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'Supporter');

-- Evita escalamiento de privilegios: solo permite actualizar la columna name
revoke update on public.profiles from anon, authenticated;
grant update (name) on public.profiles to authenticated;

-- Trigger automático para crear perfil al registrarse
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_name text;
begin
  v_name := left(
    regexp_replace(
      coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), 'Usuario ZipFlow'),
      '[<>]',
      '',
      'g'
    ),
    80
  );
  if char_length(trim(v_name)) = 0 then
    v_name := 'Usuario ZipFlow';
  end if;

  insert into public.profiles (id, name, role)
  values (new.id, v_name, 'Supporter')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Historial de archivos procesados (solo metadatos, con CHECK contra JSON alterado)
create table if not exists public.file_records (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  operation_type text not null default 'compress',
  file_category text not null default 'image',
  original_file_name text not null,
  optimized_file_name text not null,
  original_size_mb numeric(10, 2) not null,
  optimized_size_mb numeric(10, 2) not null,
  reduction_percentage numeric(6, 2) not null,
  compression_level text not null default 'medium',
  created_at timestamptz not null default now()
);

alter table public.file_records drop constraint if exists file_records_op_check;
alter table public.file_records add constraint file_records_op_check
  check (operation_type in ('compress', 'merge_pdf', 'images_to_pdf', 'bundle_zip'));

alter table public.file_records drop constraint if exists file_records_cat_check;
alter table public.file_records add constraint file_records_cat_check
  check (file_category in ('image', 'pdf', 'office', 'video', 'archive', 'mixed'));

alter table public.file_records drop constraint if exists file_records_lvl_check;
alter table public.file_records add constraint file_records_lvl_check
  check (compression_level in ('low', 'medium', 'high'));

alter table public.file_records drop constraint if exists file_records_names_check;
alter table public.file_records add constraint file_records_names_check
  check (
    char_length(original_file_name) between 1 and 255
    and char_length(optimized_file_name) between 1 and 255
  );

alter table public.file_records drop constraint if exists file_records_sizes_check;
alter table public.file_records add constraint file_records_sizes_check
  check (
    original_size_mb >= 0 and original_size_mb <= 2000
    and optimized_size_mb >= 0 and optimized_size_mb <= 2000
    and reduction_percentage >= 0 and reduction_percentage <= 100
  );

alter table public.file_records enable row level security;

drop policy if exists "Ver propio historial" on public.file_records;
create policy "Ver propio historial"
  on public.file_records for select
  using (auth.uid() = user_id);

drop policy if exists "Insertar propio historial" on public.file_records;
create policy "Insertar propio historial"
  on public.file_records for insert
  with check (auth.uid() = user_id);

drop policy if exists "Eliminar propio historial" on public.file_records;
create policy "Eliminar propio historial"
  on public.file_records for delete
  using (auth.uid() = user_id);

-- 3. Estadísticas globales de impacto social con límites estrictos anti-spam
create table if not exists public.community_impact (
  id int primary key default 1,
  total_files_processed bigint not null default 0,
  total_mb_saved numeric(14, 2) not null default 0,
  total_videos_watched bigint not null default 0,
  total_donated_usd numeric(10, 2) not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.community_impact (id) values (1)
on conflict (id) do nothing;

alter table public.community_impact enable row level security;

drop policy if exists "Cualquiera puede leer el impacto comunitario" on public.community_impact;
create policy "Cualquiera puede leer el impacto comunitario"
  on public.community_impact for select
  using (true);

-- Bloquea escritura directa a community_impact (solo el RPC controlado la modifica)
revoke insert, update, delete on public.community_impact from anon, authenticated;

create or replace function public.increment_community_impact(
  p_files int default 1,
  p_saved_mb numeric default 0,
  p_videos int default 0
)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  -- Validación estricta contra payloads JSON maliciosos / spam
  if p_files < 0 or p_files > 25 then
    raise exception 'Valor fuera de rango para p_files';
  end if;

  if p_saved_mb < 0 or p_saved_mb > 500 then
    raise exception 'Valor fuera de rango para p_saved_mb';
  end if;

  if p_videos < 0 or p_videos > 1 then
    raise exception 'Valor fuera de rango para p_videos';
  end if;

  update public.community_impact
  set
    total_files_processed = total_files_processed + p_files,
    total_mb_saved = total_mb_saved + round(p_saved_mb, 2),
    total_videos_watched = total_videos_watched + p_videos,
    updated_at = now()
  where id = 1;
end;
$$;

grant execute on function public.increment_community_impact(int, numeric, int) to anon, authenticated;
