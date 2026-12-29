-- Rodar ANTES de publicar o código que usa estas colunas.
BEGIN;

-- 1. Contato opcional do cliente final, sempre com consentimento
ALTER TABLE public.responses
  ADD COLUMN IF NOT EXISTS contact_phone TEXT,
  ADD COLUMN IF NOT EXISTS contact_consent BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.responses DROP CONSTRAINT IF EXISTS responses_contact_consent_check;
ALTER TABLE public.responses ADD CONSTRAINT responses_contact_consent_check
  CHECK (contact_phone IS NULL OR (contact_consent AND contact_phone ~ '^55[1-9][0-9]{9,10}$'));

-- 2. Link de avaliação da loja no Google
ALTER TABLE public.stores ADD COLUMN IF NOT EXISTS google_review_url TEXT;

-- 3. Limite de lojas por plano (manter igual a src/lib/planos.js)
CREATE OR REPLACE FUNCTION public.verificar_limite_lojas()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  plano TEXT;
  limite INT;
BEGIN
  -- Service role (demo) e admin da plataforma não têm limite
  IF auth.uid() IS NULL OR EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role::text = 'admin'
  ) THEN
    RETURN NEW;
  END IF;

  -- Trava a empresa para que cadastros simultâneos não furem o limite
  SELECT plan INTO plano FROM public.companies WHERE id = NEW.company_id FOR UPDATE;
  limite := CASE plano WHEN 'business' THEN NULL WHEN 'pro' THEN 5 ELSE 1 END;

  IF limite IS NOT NULL
    AND (SELECT count(*) FROM public.stores WHERE company_id = NEW.company_id) >= limite THEN
    RAISE EXCEPTION 'LIMITE_LOJAS';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_limite_lojas ON public.stores;
CREATE TRIGGER trg_limite_lojas BEFORE INSERT ON public.stores
  FOR EACH ROW EXECUTE FUNCTION public.verificar_limite_lojas();

COMMIT;
