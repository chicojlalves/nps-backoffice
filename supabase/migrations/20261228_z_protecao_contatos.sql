-- Rodar DEPOIS de 20261228_recuperacao_e_limites.sql e JUNTO com a publicação do código novo:
-- o dashboard antigo lê todas as colunas de responses e para de funcionar após este arquivo.
BEGIN;

-- 1. O telefone do cliente só é lido pelo servidor, após checar o perfil.
--    Coluna nova em responses precisa de GRANT SELECT próprio.
REVOKE SELECT ON public.responses FROM anon, authenticated;
DO $$
DECLARE
  colunas TEXT;
BEGIN
  SELECT string_agg(quote_ident(attname), ', ') INTO colunas
  FROM pg_attribute
  WHERE attrelid = 'public.responses'::regclass
    AND attnum > 0 AND NOT attisdropped AND attname <> 'contact_phone';
  EXECUTE format('GRANT SELECT (%s) ON public.responses TO authenticated', colunas);
END $$;

-- 2. Visão da empresa inteira só para o proprietário; os demais seguem com a própria loja (user_responses)
DROP POLICY IF EXISTS proprietario_responses ON public.responses;
CREATE POLICY proprietario_responses ON public.responses FOR SELECT
  USING (get_my_role() = 'proprietario' AND company_id = get_my_company_id());

-- 3. Resposta pública: a loja precisa ser da empresa e a data não pode ser forjada
REVOKE INSERT, UPDATE, DELETE ON public.responses FROM anon, authenticated;
GRANT INSERT (store_id, company_id, score, attendant, comment, contact_phone, contact_consent)
  ON public.responses TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.loja_da_empresa(
  p_store public.stores.id%TYPE, p_company public.stores.company_id%TYPE
) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.stores WHERE id = p_store AND company_id = p_company) $$;

DROP POLICY IF EXISTS public_insert_responses ON public.responses;
CREATE POLICY public_insert_responses ON public.responses FOR INSERT
  WITH CHECK (score BETWEEN 0 AND 10 AND public.loja_da_empresa(store_id, company_id));

-- 4. A pesquisa agora busca atendentes pelo servidor; antes qualquer um listava os de todas as empresas
DROP POLICY IF EXISTS public_read_atendentes ON public.profiles;

COMMIT;
