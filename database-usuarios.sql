-- Usuarios iniciales para Pintupartes
create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  rol text not null check (rol in ('inspector', 'administrativo')),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

insert into public.usuarios (nombre, rol)
values ('Inspector 1', 'inspector'), ('Administrativo 1', 'administrativo')
on conflict (nombre) do nothing;

-- Permiso temporal para que el panel administrativo muestre inspecciones.
-- Cuando se implemente inicio de sesión real, este permiso se limitará por rol.
drop policy if exists "permitir_ver_inspecciones_administracion" on public.inspecciones_calidad;
create policy "permitir_ver_inspecciones_administracion"
on public.inspecciones_calidad for select to anon using (true);
