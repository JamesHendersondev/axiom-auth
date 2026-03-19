-- 1. Insert the "Pro" Plan
INSERT INTO plans (id, name, stripe_price_id, limits, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Pro Plan',
  'price_YOUR_STRIPE_PRO_ID', -- Replace with actual ID from Stripe
  '{"maxUsers": 50, "maxOrgs": 10}'::jsonb,
  NOW(),
  NOW()
);

-- 2. Insert the "Enterprise" Plan
INSERT INTO plans (id, name, stripe_price_id, limits, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Enterprise Plan',
  'price_YOUR_STRIPE_ENT_ID', -- Replace with actual ID from Stripe
  '{"maxUsers": 1000, "maxOrgs": 100}'::jsonb,
  NOW(),
  NOW()
);
