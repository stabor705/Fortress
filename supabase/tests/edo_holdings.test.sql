BEGIN;

SELECT plan(34);

SELECT has_table('public', 'edo_holdings', 'holdings table exists');
SELECT has_column('public', 'edo_holdings', 'id', 'holdings have an id');
SELECT has_column('public', 'edo_holdings', 'user_id', 'holdings have an owner');
SELECT has_column('public', 'edo_holdings', 'purchase_date', 'holdings have a purchase date');
SELECT has_column('public', 'edo_holdings', 'bond_count', 'holdings have a bond count');
SELECT has_column('public', 'edo_holdings', 'created_at', 'holdings have a creation timestamp');

INSERT INTO auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
VALUES
  (
    '00000000-0000-4000-8000-000000000001',
    'authenticated',
    'authenticated',
    'edo-owner-a@example.invalid',
    '{}',
    '{}'
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'authenticated',
    'authenticated',
    'edo-owner-b@example.invalid',
    '{}',
    '{}'
  );

SET LOCAL ROLE anon;
SELECT throws_ok(
  $$SELECT * FROM public.edo_holdings$$,
  '42501',
  NULL,
  'anonymous users cannot read holdings'
);
SELECT throws_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001', CURRENT_DATE, 1)$$,
  '42501',
  NULL,
  'anonymous users cannot create holdings'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-4000-8000-000000000001';
SELECT lives_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, 10)$$,
  'owner A can create a holding'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  1,
  'owner A can read their holding'
);
SELECT throws_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count, created_at)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, 1, '2000-01-01')$$,
  '42501',
  NULL,
  'authenticated users cannot override the server-generated timestamp'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  1,
  'denied timestamp override leaves owner A rows unchanged'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-4000-8000-000000000002';
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  0,
  'owner B cannot read owner A holdings'
);
SELECT lives_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000002',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, 1)$$,
  'owner B can create a holding with the minimum bond count'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  1,
  'owner B can read their holding'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-4000-8000-000000000001';
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  1,
  'owner A cannot read owner B holdings'
);
SELECT lives_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, 5)$$,
  'owner A can save another purchase on the same date'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings
    WHERE purchase_date = (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date),
  2,
  'same-date purchases remain separate rows'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-4000-8000-000000000002';
SELECT throws_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, 1)$$,
  '42501',
  NULL,
  'owner B cannot create a holding for owner A'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  1,
  'denied cross-owner insert leaves owner B rows unchanged'
);
SELECT throws_ok(
  $$UPDATE public.edo_holdings SET bond_count = 8$$,
  '42501',
  NULL,
  'authenticated users cannot update holdings'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings WHERE bond_count = 1),
  1,
  'denied update leaves the saved holding unchanged'
);
SELECT throws_ok(
  $$DELETE FROM public.edo_holdings$$,
  '42501',
  NULL,
  'authenticated users cannot delete holdings'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  1,
  'denied delete leaves owner B rows unchanged'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-4000-8000-000000000001';
SELECT throws_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, 0)$$,
  '23514',
  NULL,
  'zero bonds are rejected'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  2,
  'rejected zero count leaves owner A rows unchanged'
);
SELECT throws_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, -1)$$,
  '23514',
  NULL,
  'negative bond counts are rejected'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  2,
  'rejected negative count leaves owner A rows unchanged'
);
SELECT throws_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date + 1, 1)$$,
  '23514',
  NULL,
  'future Warsaw dates are rejected'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  2,
  'rejected future date leaves owner A rows unchanged'
);
SELECT throws_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001', DATE '-infinity', 1)$$,
  '23514',
  NULL,
  'non-finite purchase dates are rejected'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings),
  2,
  'rejected non-finite date leaves owner A rows unchanged'
);
SELECT lives_ok(
  $$INSERT INTO public.edo_holdings (user_id, purchase_date, bond_count)
    VALUES ('00000000-0000-4000-8000-000000000001',
      (clock_timestamp() AT TIME ZONE 'Europe/Warsaw')::date, 2147483647)$$,
  'maximum integer bond count is accepted'
);
SELECT is(
  (SELECT count(*)::integer FROM public.edo_holdings WHERE bond_count = 2147483647),
  1,
  'maximum integer bond count is persisted'
);
RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
