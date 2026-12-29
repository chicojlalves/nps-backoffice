-- Somente leitura. Rodar no SQL Editor do Supabase e revisar o resultado.

-- 1. rls_ativo precisa ser true em todas as tabelas
SELECT relname AS tabela, relrowsecurity AS rls_ativo
FROM pg_class
WHERE relnamespace = 'public'::regnamespace AND relkind = 'r'
ORDER BY relname;

-- 2. Conferir: anônimo não lê responses; usuário não altera o próprio role, company_id ou plan
SELECT tablename, policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, cmd;
