-- LUNEX ERP Gestão Empresarial (slug rh): armazenamento de documentos do sistema de RH por empresa (cliente).
create schema if not exists rh;
create table if not exists rh.docs(
  customer_id uuid not null references central.customers(id) on delete cascade,
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key(customer_id, collection, id)
);
create index if not exists docs_customer_collection on rh.docs(customer_id, collection);

create or replace function rh.module_of(p_collection text) returns text language sql immutable set search_path='' as $$
  select case when p_collection = 'staff' then 'equipe' when p_collection = 'ponto' then 'ponto' when p_collection = 'folha' then 'folha' else 'recrutamento' end $$;

create or replace function rh.can_doc(p_customer uuid, p_collection text) returns boolean
language sql stable security definer set search_path='' as $$
  select (central.is_admin() or p_customer in (select central.my_customer_ids()))
     and central.has_access('rh', rh.module_of(p_collection), p_customer) $$;

alter table rh.docs enable row level security;
create policy docs_select on rh.docs for select to authenticated using (rh.can_doc(customer_id, collection));
create policy docs_insert on rh.docs for insert to authenticated with check (rh.can_doc(customer_id, collection));
create policy docs_update on rh.docs for update to authenticated using (rh.can_doc(customer_id, collection)) with check (rh.can_doc(customer_id, collection));
create policy docs_delete on rh.docs for delete to authenticated using (rh.can_doc(customer_id, collection));

create or replace function rh.touch() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at = now(); new.updated_by = auth.uid(); return new; end $$;
create trigger docs_touch before insert or update on rh.docs for each row execute function rh.touch();

grant usage on schema rh to authenticated;
grant select, insert, update, delete on rh.docs to authenticated;
grant execute on function rh.can_doc(uuid, text), rh.module_of(text) to authenticated;

-- empresas (clientes) em que o usuário pode usar o ERP
create or replace function public.rh_workspaces() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', coalesce(nullif(c.full_name, ''), c.email)) order by c.created_at), '[]'::jsonb)
  from central.customers c
  where c.status = 'active' and c.id in (select central.my_customer_ids()) and central.has_access('rh', null, c.id) $$;
grant execute on function public.rh_workspaces() to authenticated;

alter publication supabase_realtime add table rh.docs;

-- anexos (bucket privado, pasta = id da empresa)
insert into storage.buckets(id, name, public, file_size_limit) values ('rh-docs', 'rh-docs', false, 15728640) on conflict (id) do nothing;
create policy rh_docs_files on storage.objects for all to authenticated
  using (bucket_id = 'rh-docs' and rh.can_doc(((storage.foldername(name))[1])::uuid, 'candidates'))
  with check (bucket_id = 'rh-docs' and rh.can_doc(((storage.foldername(name))[1])::uuid, 'candidates'));

-- empresa de uso interno do Neemias (dados do sistema de recrutamento atual) com o ERP liberado
with u as (select id, email from auth.users where lower(email) = 'neemias.eng@gmail.com'),
c as (insert into central.customers(email, full_name) select email, 'Neemias Henrique (uso interno)' from u returning id)
, m as (insert into central.customer_members(customer_id, user_id, role) select c.id, u.id, 'owner' from c, u returning customer_id)
insert into central.entitlements(customer_id, product_id, source, notes)
select m.customer_id, p.id, 'cortesia', 'Uso interno do ERP Gestão Empresarial' from m, central.products p where p.slug = 'rh';

-- endereço do app na Central
insert into central.product_links(product_id, environment, app_url, repository_url)
select p.id, 'production', 'https://neemiaseng-coder.github.io/meu-tempo/erp/', 'https://github.com/neemiaseng-coder/meu-tempo' from central.products p
where p.slug = 'rh' and not exists (select 1 from central.product_links l where l.product_id = p.id and l.environment = 'production');
update central.products set release_status = 'beta' where slug = 'rh';
