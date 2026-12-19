-- New-order EMAIL alert for FARYAL EXCLUSIVE (sends via the Google Apps Script web app)
-- Replace PASTE_WEB_APP_URL_HERE with the Web app URL (ends with /exec), then run once in Supabase SQL Editor.

create extension if not exists pg_net with schema extensions;

create or replace function public.notify_new_order()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  hook_url text := 'PASTE_WEB_APP_URL_HERE';
  hook_key text := 'c52a732374d50c8fc2fc9fd16fa3c4aa';
  subj text;
  msg  text;
begin
  subj := 'NEW ORDER #' || new.id || ' - Rs. ' || coalesce(new.total_amount::text, '0') || ' - ' || coalesce(new.customer_name, '');
  msg  := 'Name: '    || coalesce(new.customer_name, '')
       || E'\nPhone: '   || coalesce(new.customer_phone, '')
       || E'\nEmail: '   || coalesce(new.customer_email, '')
       || E'\nAddress: ' || coalesce(new.address, '') || ', ' || coalesce(new.city, '') || ', ' || coalesce(new.region, '')
       || E'\nPayment: ' || coalesce(new.payment_method, '')
       || E'\nTotal: Rs. ' || coalesce(new.total_amount::text, '0')
       || E'\nItems: '   || left(coalesce(new.items::text, ''), 1500);

  perform net.http_post(
    url     := hook_url,
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body    := jsonb_build_object('key', hook_key, 'subject', subj, 'body', msg)
  );

  return new;
exception when others then
  -- never block a customer's order because the alert failed
  return new;
end;
$$;

revoke all on function public.notify_new_order() from public, anon, authenticated;

drop trigger if exists trg_notify_new_order on public.orders;
create trigger trg_notify_new_order
  after insert on public.orders
  for each row execute function public.notify_new_order();

-- To turn alerts off later:
--   drop trigger if exists trg_notify_new_order on public.orders;
