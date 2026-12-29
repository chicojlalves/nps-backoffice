-- URGENTE. Compatível com o código que já está no ar: pode rodar antes de publicar.
BEGIN;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores     ENABLE ROW LEVEL SECURITY;

-- 1. profiles: pelo navegador, cada pessoa só altera o próprio nome.
--    Criar, excluir e mudar perfil, empresa ou loja passa por /api/usuarios (service role).
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (nome) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS admin_profiles ON public.profiles;
CREATE POLICY admin_profiles ON public.profiles FOR SELECT
  USING (get_my_role() = 'admin');

DROP POLICY IF EXISTS proprietario_profiles ON public.profiles;
CREATE POLICY proprietario_profiles ON public.profiles FOR SELECT
  USING (get_my_role() = 'proprietario' AND company_id = get_my_company_id());

DROP POLICY IF EXISTS supervisor_profiles ON public.profiles;
CREATE POLICY supervisor_profiles ON public.profiles FOR SELECT
  USING (get_my_role() = 'supervisor' AND store_id = get_my_store_id());

DROP POLICY IF EXISTS own_profile_update ON public.profiles;
CREATE POLICY own_profile_update ON public.profiles FOR UPDATE
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- 2. audit_logs: proprietário lia os registros de todas as empresas
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS company_id UUID;
DROP POLICY IF EXISTS admin_audit ON public.audit_logs;
CREATE POLICY admin_audit ON public.audit_logs FOR SELECT
  USING (
    get_my_role() = 'admin'
    OR (get_my_role() = 'proprietario' AND company_id = get_my_company_id())
  );

COMMIT;
