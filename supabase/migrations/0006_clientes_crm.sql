-- Clientes (CRM): etiquetas y notas internas por hogar.
--
-- Viven en tablas aparte (no en `hogares`) porque el cliente puede editar su propio hogar:
-- lo que el equipo anota de una persona no debe poder verlo ni cambiarlo ella.
-- Solo la administración, y solo de su ciudad, lee o escribe aquí.

create table public.etiquetas_hogar (
  id        uuid primary key default gen_random_uuid(),
  hogar_id  uuid not null references public.hogares (id) on delete cascade,
  etiqueta  text not null check (char_length(etiqueta) between 1 and 30),
  creado_en timestamptz not null default now(),
  unique (hogar_id, etiqueta)
);

create table public.notas_hogar (
  id        uuid primary key default gen_random_uuid(),
  hogar_id  uuid not null references public.hogares (id) on delete cascade,
  autor_id  uuid references public.perfiles (id) on delete set null default auth.uid(),
  texto     text not null check (char_length(texto) between 1 and 600),
  creado_en timestamptz not null default now()
);
create index notas_hogar_hogar_idx on public.notas_hogar (hogar_id, creado_en desc);
create index notas_hogar_autor_idx on public.notas_hogar (autor_id);

alter table public.etiquetas_hogar enable row level security;
alter table public.notas_hogar     enable row level security;

create policy etiquetas_hogar_ver on public.etiquetas_hogar for select to authenticated
  using (privado.es_admin() and privado.hogar_visible(hogar_id));
create policy etiquetas_hogar_crear on public.etiquetas_hogar for insert to authenticated
  with check (privado.es_admin() and privado.hogar_visible(hogar_id));
create policy etiquetas_hogar_borrar on public.etiquetas_hogar for delete to authenticated
  using (privado.es_admin() and privado.hogar_visible(hogar_id));

create policy notas_hogar_ver on public.notas_hogar for select to authenticated
  using (privado.es_admin() and privado.hogar_visible(hogar_id));
create policy notas_hogar_crear on public.notas_hogar for insert to authenticated
  with check (privado.es_admin() and privado.hogar_visible(hogar_id) and autor_id = (select auth.uid()));
create policy notas_hogar_borrar on public.notas_hogar for delete to authenticated
  using (privado.es_admin() and privado.hogar_visible(hogar_id));

grant select, insert, delete on public.etiquetas_hogar to authenticated;
grant select, insert, delete on public.notas_hogar to authenticated;
