-- Keep unauthenticated clients from reaching account records even before RLS
-- evaluates a policy. Authenticated access continues to be governed by the
-- owner policies created by the auth and farm data migration.
revoke all privileges on table public.profiles from anon;
revoke all privileges on table public.fields from anon;
revoke all privileges on table public.livestock from anon;
revoke all privileges on table public.crops from anon;
revoke all privileges on table public.crop_activities from anon;
revoke all privileges on table public.soil_health from anon;
revoke all privileges on table public.harvests from anon;
revoke all privileges on table public.treatments from anon;
revoke all privileges on table public.mixed_farming_logs from anon;
revoke all privileges on table public.marketplace_listings from anon;

-- These leading owner_id columns support the RLS owner checks. The remaining
-- columns match the app's field, animal, status, date, and sort queries.
create index if not exists fields_owner_name_idx
  on public.fields (owner_id, name);

create index if not exists livestock_owner_created_idx
  on public.livestock (owner_id, created_at desc);

create index if not exists crops_owner_created_idx
  on public.crops (owner_id, created_at desc);

create index if not exists crop_activities_owner_field_date_idx
  on public.crop_activities (owner_id, field_id, activity_date desc);

create index if not exists soil_health_owner_field_test_date_idx
  on public.soil_health (owner_id, field_id, test_date desc);

create index if not exists harvests_owner_date_idx
  on public.harvests (owner_id, harvest_date desc);

create index if not exists harvests_owner_field_date_idx
  on public.harvests (owner_id, field_id, harvest_date desc);

create index if not exists treatments_owner_animal_date_idx
  on public.treatments (owner_id, animal_id, treatment_date desc);

create index if not exists mixed_farming_logs_owner_date_idx
  on public.mixed_farming_logs (owner_id, log_date desc);

create index if not exists marketplace_listings_owner_status_created_idx
  on public.marketplace_listings (owner_id, status, created_at desc);

create index if not exists marketplace_listings_active_created_idx
  on public.marketplace_listings (created_at desc)
  where status = 'active';
