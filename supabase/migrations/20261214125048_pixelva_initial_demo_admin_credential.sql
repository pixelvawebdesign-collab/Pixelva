INSERT INTO public.admin_access_keys (id, token_hash)
VALUES (true, '77010ed58dd3866de935d6d37cd1f9d84e930ec4bd892260cdec66fb14f618d6')
ON CONFLICT (id) DO UPDATE
SET token_hash=EXCLUDED.token_hash, updated_at=now();
