-- Consultas de leitura para o editor SQL do projeto Supabase.
select c.relname, c.relrowsecurity, c.relforcerowsecurity
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r','p') order by 1;

select tablename, policyname, roles, cmd, qual, with_check
from pg_policies where schemaname = 'public' order by 1, 2;

select table_name, column_name, role_name,
       has_column_privilege(role_name, format('%I.%I', table_schema, table_name),
                            column_name, 'UPDATE') as pode_atualizar
from information_schema.columns cross join (values ('anon'), ('authenticated')) roles(role_name)
where table_schema = 'public' order by 1, 2, 3;
