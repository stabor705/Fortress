CREATE TABLE public.edo_holdings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id),
  purchase_date date NOT NULL,
  bond_count integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT edo_holdings_bond_count_check CHECK (bond_count BETWEEN 1 AND 2147483647),
  CONSTRAINT edo_holdings_purchase_date_check CHECK (
    isfinite(purchase_date)
    AND purchase_date BETWEEN DATE '0001-01-01' AND DATE '9999-12-31'
  )
);

CREATE INDEX edo_holdings_owner_created_at_id_idx
  ON public.edo_holdings (user_id, created_at DESC, id DESC);

ALTER TABLE public.edo_holdings ENABLE ROW LEVEL SECURITY;

CREATE POLICY edo_holdings_select_own
  ON public.edo_holdings
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY edo_holdings_insert_own
  ON public.edo_holdings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

REVOKE ALL ON TABLE public.edo_holdings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.edo_holdings TO authenticated;
GRANT INSERT (user_id, purchase_date, bond_count) ON TABLE public.edo_holdings TO authenticated;

CREATE FUNCTION public.enforce_edo_holdings_purchase_date()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.purchase_date > (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date THEN
    RAISE EXCEPTION USING
      ERRCODE = '23514',
      MESSAGE = 'purchase_date cannot be later than today in Europe/Warsaw';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_edo_holdings_purchase_date() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER edo_holdings_purchase_date_not_future
  BEFORE INSERT ON public.edo_holdings
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_edo_holdings_purchase_date();
