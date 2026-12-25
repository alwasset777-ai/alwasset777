-- ============================================================
-- مكتب الوسيط 777 — تهيئة المزامنة السحابية (Supabase)
-- نفّذ هذا الملف مرة واحدة: Supabase → SQL Editor → New query → Run
-- ============================================================

-- 1) جدول السجلات (عقارات، طلبات، إعدادات)
create table if not exists public.w777_records (
  owner      uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text        not null,              -- properties | requests | meta
  id         text        not null,
  data       jsonb       not null default '{}'::jsonb,
  deleted    boolean     not null default false,
  synced_at  timestamptz not null default clock_timestamp(),
  primary key (owner, kind, id)
);
create index if not exists w777_records_owner_synced on public.w777_records (owner, synced_at);

-- كل تعديل يأخذ توقيت الخادم (يستعمل لسحب التغييرات الجديدة فقط)
create or replace function public.w777_touch() returns trigger
language plpgsql as $$
begin
  new.synced_at := clock_timestamp();
  return new;
end $$;
drop trigger if exists w777_touch on public.w777_records;
create trigger w777_touch before insert or update on public.w777_records
  for each row execute function public.w777_touch();

-- 2) الحماية: كل حساب يرى بياناته فقط
alter table public.w777_records enable row level security;
drop policy if exists "w777 own select" on public.w777_records;
drop policy if exists "w777 own insert" on public.w777_records;
drop policy if exists "w777 own update" on public.w777_records;
drop policy if exists "w777 own delete" on public.w777_records;
create policy "w777 own select" on public.w777_records for select to authenticated using (owner = auth.uid());
create policy "w777 own insert" on public.w777_records for insert to authenticated with check (owner = auth.uid());
create policy "w777 own update" on public.w777_records for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "w777 own delete" on public.w777_records for delete to authenticated using (owner = auth.uid());

-- 3) تخزين الصور والفيديو والمستندات (خاص — غير عمومي)
insert into storage.buckets (id, name, public)
values ('w777-media', 'w777-media', false)
on conflict (id) do nothing;

drop policy if exists "w777 media select" on storage.objects;
drop policy if exists "w777 media insert" on storage.objects;
drop policy if exists "w777 media update" on storage.objects;
drop policy if exists "w777 media delete" on storage.objects;
create policy "w777 media select" on storage.objects for select to authenticated
  using (bucket_id = 'w777-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "w777 media insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "w777 media update" on storage.objects for update to authenticated
  using (bucket_id = 'w777-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "w777 media delete" on storage.objects for delete to authenticated
  using (bucket_id = 'w777-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================
-- الوكالات الشريكة: رابط خاص لكل وكالة باش تزيد العقارات ديالها
-- ============================================================
create extension if not exists pgcrypto;
create table if not exists public.w777_partners (
  token text primary key default encode(gen_random_bytes(12),'hex'),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, phone text, active boolean not null default true,
  created_at timestamptz not null default now());
alter table public.w777_partners enable row level security;
drop policy if exists w777_partners_own on public.w777_partners;
create policy w777_partners_own on public.w777_partners for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

create table if not exists public.w777_partner_items (
  id uuid primary key default gen_random_uuid(),
  token text not null references public.w777_partners(token) on delete cascade,
  data jsonb not null, photos text[] not null default '{}',
  imported boolean not null default false,
  created_at timestamptz not null default now());
alter table public.w777_partner_items enable row level security;
drop policy if exists w777_partner_items_own on public.w777_partner_items;
create policy w777_partner_items_own on public.w777_partner_items for all to authenticated
  using (exists (select 1 from public.w777_partners p where p.token = w777_partner_items.token and p.owner = auth.uid()))
  with check (exists (select 1 from public.w777_partners p where p.token = w777_partner_items.token and p.owner = auth.uid()));

create or replace function public.w777_partner_ok(t text) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from w777_partners where token = t and active) $$;
create or replace function public.w777_partner_info(t text) returns json language sql stable security definer set search_path = public as
$$ select json_build_object('name', name) from w777_partners where token = t and active $$;
create or replace function public.w777_partner_submit(t text, d jsonb, ph text[]) returns uuid language plpgsql security definer set search_path = public as
$$ declare nid uuid; begin
  if not w777_partner_ok(t) then raise exception 'invalid link'; end if;
  if (select count(*) from w777_partner_items where token = t and created_at > now() - interval '1 day') >= 100 then raise exception 'daily limit'; end if;
  if octet_length(d::text) > 20000 then raise exception 'too large'; end if;
  insert into w777_partner_items(token, data, photos) values (t, d, coalesce(ph, '{}')) returning id into nid;
  return nid; end $$;
create or replace function public.w777_partner_list(t text) returns setof json language sql stable security definer set search_path = public as
$$ select json_build_object('id', id, 'data', data, 'created_at', created_at, 'photos', coalesce(array_length(photos, 1), 0), 'imported', imported)
   from w777_partner_items where token = t and w777_partner_ok(t) order by created_at desc limit 200 $$;
revoke all on function public.w777_partner_submit(text, jsonb, text[]) from public;
grant execute on function public.w777_partner_ok(text), public.w777_partner_info(text), public.w777_partner_submit(text, jsonb, text[]), public.w777_partner_list(text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-partner', 'w777-partner', false, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists w777_partner_upload on storage.objects;
create policy w777_partner_upload on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'w777-partner' and public.w777_partner_ok((storage.foldername(objects.name))[1]));
drop policy if exists w777_partner_read on storage.objects;
create policy w777_partner_read on storage.objects for select to authenticated
  using (bucket_id = 'w777-partner' and exists (select 1 from public.w777_partners p where p.token = (storage.foldername(objects.name))[1] and p.owner = auth.uid()));
drop policy if exists w777_partner_del on storage.objects;
create policy w777_partner_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-partner' and exists (select 1 from public.w777_partners p where p.token = (storage.foldername(objects.name))[1] and p.owner = auth.uid()));


-- ============================================================
-- شبكة «الوكالات العقارية» (777 حساب): كل وكالة كتزيد عقاراتها،
-- والكل كيشوف عقارات الشبكة بلا معلومات المالك. المدير كيشوف كلشي.
-- ============================================================
create table if not exists public.w777_admins (uid uuid primary key references auth.users(id) on delete cascade);
-- insert into public.w777_admins(uid) values ('<uid ديال حساب المكتب>');
alter table public.w777_admins enable row level security;
create or replace function public.w777_is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from w777_admins where uid = auth.uid()) $$;

create table if not exists public.w777_agencies (
  uid uuid primary key references auth.users(id) on delete cascade,
  code text unique not null, name text not null, phone text, email text,
  active boolean not null default true, created_at timestamptz not null default now());
alter table public.w777_agencies enable row level security;
create or replace function public.w777_can_use() returns boolean language sql stable security definer set search_path=public as
$$ select w777_is_admin() or exists(select 1 from w777_agencies where uid = auth.uid() and active) $$;
drop policy if exists w777_ag_sel on public.w777_agencies;
create policy w777_ag_sel on public.w777_agencies for select to authenticated using (w777_can_use());
drop policy if exists w777_ag_upd on public.w777_agencies;
create policy w777_ag_upd on public.w777_agencies for update to authenticated using (w777_is_admin() or uid = auth.uid()) with check (w777_is_admin() or uid = auth.uid());
drop policy if exists w777_ag_admin on public.w777_agencies;
create policy w777_ag_admin on public.w777_agencies for all to authenticated using (w777_is_admin()) with check (w777_is_admin());
create or replace function public.w777_ag_guard() returns trigger language plpgsql security definer set search_path=public as
$$ begin if not w777_is_admin() then new.active := old.active; new.code := old.code; new.email := old.email; new.uid := old.uid; end if; return new; end $$;
drop trigger if exists w777_ag_guard on public.w777_agencies;
create trigger w777_ag_guard before update on public.w777_agencies for each row execute function public.w777_ag_guard();

create table if not exists public.w777_agency_secrets (uid uuid primary key references public.w777_agencies(uid) on delete cascade, password text not null);
alter table public.w777_agency_secrets enable row level security;
drop policy if exists w777_sec_admin on public.w777_agency_secrets;
create policy w777_sec_admin on public.w777_agency_secrets for all to authenticated using (w777_is_admin()) with check (w777_is_admin());

create table if not exists public.w777_shared_props (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null, agency text, phone text, city text, type text, trx text, price numeric,
  photo_ids text[] not null default '{}', data jsonb not null, deleted boolean not null default false,
  updated_at timestamptz not null default now(), primary key (owner, id));
create index if not exists w777_shared_upd on public.w777_shared_props(updated_at desc);
alter table public.w777_shared_props enable row level security;
drop policy if exists w777_sh_sel on public.w777_shared_props;
create policy w777_sh_sel on public.w777_shared_props for select to authenticated using (w777_can_use());
drop policy if exists w777_sh_ins on public.w777_shared_props;
create policy w777_sh_ins on public.w777_shared_props for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_sh_upd on public.w777_shared_props;
create policy w777_sh_upd on public.w777_shared_props for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_sh_del on public.w777_shared_props;
create policy w777_sh_del on public.w777_shared_props for delete to authenticated using (owner = auth.uid() or w777_is_admin());

-- صور العقارات المشاركة: أي مستعمل مفعل يقدر يقرا غير الصور اللي فالعقارات المشاركة
drop policy if exists w777_media_shared on storage.objects;
create policy w777_media_shared on storage.objects for select to authenticated using (
  bucket_id = 'w777-media' and public.w777_can_use() and exists (
    select 1 from public.w777_shared_props s
    where s.owner::text = (storage.foldername(objects.name))[1] and not s.deleted
      and split_part(storage.filename(objects.name), '.', 1) = any(s.photo_ids)));

-- المدير يقرا معلومات المالك ديال أي عقار مشارك
create or replace function public.w777_admin_record(o uuid, i text) returns jsonb language sql stable security definer set search_path=public as
$$ select data from w777_records where w777_is_admin() and owner = o and kind = 'properties' and id = i $$;
grant execute on function public.w777_is_admin(), public.w777_can_use(), public.w777_admin_record(uuid, text) to authenticated;
-- ============================================================
-- الوكيل الذكي: الإعدادات (الصورة يبدلها غير المدير) + الحصة اليومية
-- ============================================================
create table if not exists public.w777_agent_config (
  id int primary key default 1 check (id = 1),
  name text not null default 'مساعد الوسيط 777',
  photo text,
  updated_at timestamptz not null default now());
insert into public.w777_agent_config(id) values (1) on conflict do nothing;
alter table public.w777_agent_config enable row level security;
drop policy if exists w777_agc_sel on public.w777_agent_config;
create policy w777_agc_sel on public.w777_agent_config for select to authenticated using (public.w777_can_use());
drop policy if exists w777_agc_upd on public.w777_agent_config;
create policy w777_agc_upd on public.w777_agent_config for update to authenticated using (public.w777_is_admin()) with check (public.w777_is_admin());

create table if not exists public.w777_agent_usage (
  uid uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  n int not null default 0,
  primary key (uid, day));
alter table public.w777_agent_usage enable row level security;
drop policy if exists w777_agu_sel on public.w777_agent_usage;
create policy w777_agu_sel on public.w777_agent_usage for select to authenticated using (uid = auth.uid() or public.w777_is_admin());
create or replace function public.w777_agent_hit(u uuid, lim int) returns int language plpgsql security definer set search_path = public as $$
declare c int;
begin
  insert into w777_agent_usage(uid, day, n) values (u, current_date, 1)
  on conflict (uid, day) do update set n = w777_agent_usage.n + 1 returning n into c;
  if c > lim then return -1; end if;
  return c;
end $$;
revoke execute on function public.w777_agent_hit(uuid, int) from public, anon, authenticated;
alter table public.w777_agent_config add column if not exists ai_enabled boolean not null default false;

-- ============================================================
-- مفتاح Claude: كيتسجل من التطبيق (المدير فقط) وما كيتقراش من الواجهة
-- ============================================================
create table if not exists public.w777_secrets (name text primary key, value text not null, updated_at timestamptz not null default now());
alter table public.w777_secrets enable row level security;
revoke all on public.w777_secrets from anon, authenticated;
create or replace function public.w777_set_secret(n text, v text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  if n not in ('anthropic_api_key', 'gemini_api_key') then raise exception 'bad name'; end if;
  if v is null or length(trim(v)) = 0 then delete from w777_secrets where name = n; return false; end if;
  insert into w777_secrets(name, value, updated_at) values (n, trim(v), now()) on conflict (name) do update set value = excluded.value, updated_at = now();
  return true;
end $$;
create or replace function public.w777_has_secret(n text) returns boolean language sql stable security definer set search_path = public as $$
  select w777_is_admin() and exists(select 1 from w777_secrets where name = n) $$;
revoke execute on function public.w777_set_secret(text, text) from public, anon;
grant execute on function public.w777_set_secret(text, text), public.w777_has_secret(text) to authenticated;

-- ============================================================
-- الشبكة الموسعة: الوسطاء، شركات المقاولات، شركات التشطيب (777 لكل وحدة)
-- نفس جدول الحسابات ديال الوكالات + نوع الحساب + الدولة
-- ============================================================
alter table public.w777_agencies add column if not exists kind text not null default 'agency';
alter table public.w777_agencies drop constraint if exists w777_agencies_kind_chk;
alter table public.w777_agencies add constraint w777_agencies_kind_chk check (kind in ('agency', 'broker', 'contractor', 'finishing'));
alter table public.w777_agencies add column if not exists country text not null default 'المغرب';
alter table public.w777_agencies add column if not exists city text;
alter table public.w777_agencies add column if not exists services text;
alter table public.w777_agencies add column if not exists about text;
-- 700 وكالة داخل المغرب (001–700) و 77 خارج المغرب (701–777)
update public.w777_agencies set country = 'خارج المغرب' where kind = 'agency' and code ~ '^\d+$' and code::int between 701 and 777 and country = 'المغرب';
create or replace function public.w777_ag_guard() returns trigger language plpgsql security definer set search_path=public as
$$ begin if not w777_is_admin() then new.active := old.active; new.code := old.code; new.email := old.email; new.uid := old.uid; new.kind := old.kind; end if; return new; end $$;
create or replace function public.w777_my_kind() returns text language sql stable security definer set search_path=public as
$$ select case when w777_is_admin() then 'admin' else (select kind from w777_agencies where uid = auth.uid() and active) end $$;
grant execute on function public.w777_my_kind() to authenticated;
-- الحسابات: W001–W777 (وسيط: wasitNNN@alwasset777.ma)، B001–B777 (مقاولة: btpNNN@…)، F001–F777 (تشطيب: finitionNNN@…)
-- تتخلق بنفس طريقة الوكالات (auth.users + auth.identities + w777_agencies(kind) + w777_agency_secrets)
-- وكلمات السر كيشوفها غير المدير من التطبيق (الإدارة ← كل خانة).

-- ============================================================
-- المشاريع (تمويل) · الهبة · النزاعات · المناسبات · الأخبار
-- ============================================================
-- المشاريع: أي مشترك كينشر، كيبان للجميع غير من بعد موافقة المدير
create table if not exists public.w777_projects (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  owner_name text, title text not null, category text, city text, country text default 'المغرب',
  amount numeric, contribution text, description text, phone text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'closed')),
  admin_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.w777_projects enable row level security;
drop policy if exists w777_pj_sel on public.w777_projects;
create policy w777_pj_sel on public.w777_projects for select to authenticated using (w777_is_admin() or owner = auth.uid() or (status = 'approved' and w777_can_use()));
drop policy if exists w777_pj_ins on public.w777_projects;
create policy w777_pj_ins on public.w777_projects for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_pj_upd on public.w777_projects;
create policy w777_pj_upd on public.w777_projects for update to authenticated using (w777_is_admin() or owner = auth.uid()) with check (w777_is_admin() or owner = auth.uid());
drop policy if exists w777_pj_del on public.w777_projects;
create policy w777_pj_del on public.w777_projects for delete to authenticated using (w777_is_admin() or owner = auth.uid());

-- الهبة: المشتركين كيقترحو حالات (بلا سمية ولا تصاور)، المدير كيراجع وينشر، والتبرع كيمر عبر مكتب الوسيط
create table if not exists public.w777_donations (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  owner_name text, title text not null, need text check (need in ('rent', 'buy', 'repair', 'other')), city text,
  amount numeric, story text, status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'funded', 'closed')),
  raised numeric default 0, admin_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.w777_donations enable row level security;
drop policy if exists w777_dn_sel on public.w777_donations;
create policy w777_dn_sel on public.w777_donations for select to authenticated using (w777_is_admin() or owner = auth.uid() or (status in ('approved', 'funded') and w777_can_use()));
drop policy if exists w777_dn_ins on public.w777_donations;
create policy w777_dn_ins on public.w777_donations for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_dn_upd on public.w777_donations;
create policy w777_dn_upd on public.w777_donations for update to authenticated using (w777_is_admin() or owner = auth.uid()) with check (w777_is_admin() or owner = auth.uid());
drop policy if exists w777_dn_del on public.w777_donations;
create policy w777_dn_del on public.w777_donations for delete to authenticated using (w777_is_admin() or owner = auth.uid());

-- النزاعات: خاصة بين المشترك والمدير فقط
create table if not exists public.w777_disputes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  owner_name text, category text, title text not null, description text, city text, phone text,
  specialist text, status text not null default 'new' check (status in ('new', 'escalated', 'in_progress', 'closed')),
  admin_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.w777_disputes enable row level security;
drop policy if exists w777_ds_sel on public.w777_disputes;
create policy w777_ds_sel on public.w777_disputes for select to authenticated using (w777_is_admin() or owner = auth.uid());
drop policy if exists w777_ds_ins on public.w777_disputes;
create policy w777_ds_ins on public.w777_disputes for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_ds_upd on public.w777_disputes;
create policy w777_ds_upd on public.w777_disputes for update to authenticated using (w777_is_admin() or owner = auth.uid()) with check (w777_is_admin() or owner = auth.uid());
drop policy if exists w777_ds_del on public.w777_disputes;
create policy w777_ds_del on public.w777_disputes for delete to authenticated using (w777_is_admin() or owner = auth.uid());

-- حارس: غير المدير ما يقدرش يبدل الحالة ولا ملاحظة المدير (إلا «طلب تحويل» ولا «إغلاق»)
create or replace function public.w777_mod_guard() returns trigger language plpgsql security definer set search_path=public as
$$ begin
  new.updated_at := now();
  if not w777_is_admin() then
    new.owner := old.owner; new.admin_note := old.admin_note;
    if tg_table_name = 'w777_disputes' then
      if new.status not in ('new', 'escalated', 'closed') then new.status := old.status; end if;
    elsif tg_table_name = 'w777_donations' then
      new.raised := old.raised;
      if new.status <> 'closed' then new.status := case when old.status = 'closed' then 'closed' else 'pending' end; end if;
    else
      if new.status <> 'closed' then new.status := case when old.status = 'closed' then 'closed' else 'pending' end; end if;
    end if;
  end if;
  return new; end $$;
create or replace function public.w777_mod_new() returns trigger language plpgsql security definer set search_path=public as
$$ begin if not w777_is_admin() then new.status := case when tg_table_name = 'w777_disputes' then 'new' else 'pending' end; new.admin_note := null; end if; return new; end $$;
drop trigger if exists w777_pj_guard on public.w777_projects;
create trigger w777_pj_guard before update on public.w777_projects for each row execute function public.w777_mod_guard();
drop trigger if exists w777_pj_new on public.w777_projects;
create trigger w777_pj_new before insert on public.w777_projects for each row execute function public.w777_mod_new();
drop trigger if exists w777_dn_guard on public.w777_donations;
create trigger w777_dn_guard before update on public.w777_donations for each row execute function public.w777_mod_guard();
drop trigger if exists w777_dn_new on public.w777_donations;
create trigger w777_dn_new before insert on public.w777_donations for each row execute function public.w777_mod_new();
drop trigger if exists w777_ds_guard on public.w777_disputes;
create trigger w777_ds_guard before update on public.w777_disputes for each row execute function public.w777_mod_guard();
drop trigger if exists w777_ds_new on public.w777_disputes;
create trigger w777_ds_new before insert on public.w777_disputes for each row execute function public.w777_mod_new();

-- المناسبات العقارية (المدير كيزيد، والتحديث اليومي)
create table if not exists public.w777_events (
  id uuid primary key default gen_random_uuid(), title text not null, kind text, starts date, ends date,
  city text, country text default 'المغرب', venue text, url text, description text, source text,
  created_at timestamptz not null default now(), unique (title, starts));
alter table public.w777_events enable row level security;
drop policy if exists w777_ev_sel on public.w777_events;
create policy w777_ev_sel on public.w777_events for select to authenticated using (w777_can_use());
drop policy if exists w777_ev_adm on public.w777_events;
create policy w777_ev_adm on public.w777_events for all to authenticated using (w777_is_admin()) with check (w777_is_admin());

-- الأخبار العقارية (المغرب + العالم) — كتتجدد كل نهار
create table if not exists public.w777_news (
  id uuid primary key default gen_random_uuid(), title text not null, summary text, url text unique, source text,
  scope text not null default 'ma' check (scope in ('ma', 'world')), lang text default 'ar', published date,
  created_at timestamptz not null default now());
create index if not exists w777_news_pub on public.w777_news(published desc);
alter table public.w777_news enable row level security;
drop policy if exists w777_nw_sel on public.w777_news;
create policy w777_nw_sel on public.w777_news for select to authenticated using (w777_can_use());
drop policy if exists w777_nw_adm on public.w777_news;
create policy w777_nw_adm on public.w777_news for all to authenticated using (w777_is_admin()) with check (w777_is_admin());

-- التحديث اليومي ديال الأخبار: الدالة w777-news (supabase/functions/w777-news) كتنادى مرتين فالنهار
-- (المفتاح news_cron_key كيتحط فـ w777_secrets — ما كيتكتبش هنا)
-- create extension if not exists pg_cron; create extension if not exists pg_net;
-- select cron.schedule('w777-news-daily', '7 5,17 * * *', $$ select net.http_post(
--   url := 'https://<project>.supabase.co/functions/v1/w777-news',
--   headers := jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.w777_secrets where name='news_cron_key')),
--   body := '{}'::jsonb, timeout_milliseconds := 60000) $$);

-- ============================================================
-- الحجز (شقق مفروشة وعقارات العطل) — بحال Airbnb، والأداء كيدوز عبر مكتب الوسيط 777
-- المكتب كيستلم مبلغ الحجز، كيتواصل مع صاحب العقار، وكيسلّمو المبلغ من بعد وصول الزبون ورضاه
-- ============================================================
create table if not exists public.w777_stays (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  owner_name text, title text not null, kind text not null default 'apartment',
  city text, district text, price_night numeric not null, cleaning_fee numeric default 0,
  min_nights int not null default 1, max_guests int not null default 2,
  bedrooms int default 1, beds int default 1, baths int default 1,
  amenities text[] not null default '{}', description text, rules text,
  photos text[] not null default '{}', address text, owner_phone text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'closed')),
  admin_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.w777_stays enable row level security;
drop policy if exists w777_st_sel on public.w777_stays;
create policy w777_st_sel on public.w777_stays for select to anon, authenticated using (status = 'approved' or owner = auth.uid() or w777_is_admin());
drop policy if exists w777_st_ins on public.w777_stays;
create policy w777_st_ins on public.w777_stays for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_st_upd on public.w777_stays;
create policy w777_st_upd on public.w777_stays for update to authenticated using (w777_is_admin() or owner = auth.uid()) with check (w777_is_admin() or owner = auth.uid());
drop policy if exists w777_st_del on public.w777_stays;
create policy w777_st_del on public.w777_stays for delete to authenticated using (w777_is_admin() or owner = auth.uid());
-- العنوان الدقيق وهاتف صاحب العقار ما كيبانوش للعموم
revoke select on public.w777_stays from anon;
grant select (id, owner_name, title, kind, city, district, price_night, cleaning_fee, min_nights, max_guests, bedrooms, beds, baths, amenities, description, rules, photos, status, created_at) on public.w777_stays to anon;
drop trigger if exists w777_st_guard on public.w777_stays;
create trigger w777_st_guard before update on public.w777_stays for each row execute function public.w777_mod_guard();
drop trigger if exists w777_st_new on public.w777_stays;
create trigger w777_st_new before insert on public.w777_stays for each row execute function public.w777_mod_new();
-- 10 صور (v208) لكل عقار (المدير بلا حد)
create or replace function public.w777_st_photos() returns trigger language plpgsql security definer set search_path=public as
$$ begin if not w777_is_admin() and coalesce(array_length(new.photos, 1), 0) > 10 then new.photos := new.photos[1:10]; end if; return new; end $$;
drop trigger if exists w777_st_photos on public.w777_stays;
create trigger w777_st_photos before insert or update on public.w777_stays for each row execute function public.w777_st_photos();

create table if not exists public.w777_bookings (
  id uuid primary key default gen_random_uuid(),
  stay_id uuid not null references public.w777_stays(id) on delete cascade,
  guest_name text not null, guest_phone text not null, guests int not null default 1,
  check_in date not null, check_out date not null, nights int, total numeric,
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'checked_in', 'completed', 'cancelled', 'refunded')),
  paid_amount numeric, paid_at timestamptz, commission numeric, payout_amount numeric, paid_out_at timestamptz,
  note text, admin_note text, source text default 'app', created_by uuid default auth.uid(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (check_out > check_in));
alter table public.w777_bookings enable row level security;
drop policy if exists w777_bk_adm on public.w777_bookings;
create policy w777_bk_adm on public.w777_bookings for all to authenticated using (w777_is_admin()) with check (w777_is_admin());
drop policy if exists w777_bk_mine on public.w777_bookings;
create policy w777_bk_mine on public.w777_bookings for select to authenticated using (created_by = auth.uid());

-- الأيام المحجوزة (للتقويم) — بلا معلومات الزبون
create or replace function public.w777_stay_busy(s uuid) returns table (check_in date, check_out date) language sql stable security definer set search_path=public as
$$ select b.check_in, b.check_out from w777_bookings b join w777_stays t on t.id = b.stay_id
   where b.stay_id = s and t.status = 'approved' and b.status in ('requested', 'confirmed', 'checked_in') and b.check_out >= current_date $$;
-- طلب حجز (من التطبيق ولا من صفحة الحجز العمومية)
create or replace function public.w777_book(s uuid, name text, phone text, guests int, d1 date, d2 date, note text default null, src text default 'public')
returns jsonb language plpgsql security definer set search_path=public as $$
declare t w777_stays; n int; tot numeric; bid uuid;
begin
  select * into t from w777_stays where id = s and status = 'approved';
  if not found then raise exception 'العقار غير متوفر'; end if;
  if coalesce(trim(name), '') = '' or length(regexp_replace(coalesce(phone, ''), '\D', '', 'g')) < 8 then raise exception 'الاسم والهاتف ضروريين'; end if;
  if d1 < current_date or d2 <= d1 then raise exception 'التواريخ غير صحيحة'; end if;
  n := d2 - d1;
  if n > 90 then raise exception 'الحد الأقصى 90 ليلة'; end if;
  if n < t.min_nights then raise exception 'الحد الأدنى % ليالي', t.min_nights; end if;
  if guests < 1 or guests > t.max_guests then raise exception 'عدد الضيوف أكثر من المسموح (%)', t.max_guests; end if;
  if exists (select 1 from w777_bookings b where b.stay_id = s and b.status in ('confirmed', 'checked_in') and b.check_in < d2 and b.check_out > d1) then
    raise exception 'هاد التواريخ محجوزة'; end if;
  if (select count(*) from w777_bookings b where regexp_replace(b.guest_phone, '\D', '', 'g') = regexp_replace(phone, '\D', '', 'g') and b.created_at > now() - interval '1 day') >= 5 then
    raise exception 'بزاف ديال الطلبات، تواصل مع المكتب'; end if;
  tot := n * t.price_night + coalesce(t.cleaning_fee, 0);
  insert into w777_bookings (stay_id, guest_name, guest_phone, guests, check_in, check_out, nights, total, note, source, created_by)
  values (s, left(trim(name), 120), left(trim(phone), 40), guests, d1, d2, n, tot, left(note, 1000), case when src = 'app' then 'app' else 'public' end, auth.uid())
  returning id into bid;
  return jsonb_build_object('id', bid, 'ref', 'BK-' || upper(left(replace(bid::text, '-', ''), 6)), 'nights', n, 'total', tot);
end $$;
-- صاحب العقار كيشوف حجوزات عقاراتو (بلا هاتف الزبون — المكتب هو الوسيط)
create or replace function public.w777_owner_bookings() returns table (id uuid, stay_id uuid, title text, guest_name text, guests int, check_in date, check_out date, nights int, total numeric, payout_amount numeric, status text, paid_out_at timestamptz)
language sql stable security definer set search_path=public as
$$ select b.id, b.stay_id, t.title, split_part(b.guest_name, ' ', 1), b.guests, b.check_in, b.check_out, b.nights, b.total, b.payout_amount, b.status, b.paid_out_at
   from w777_bookings b join w777_stays t on t.id = b.stay_id where t.owner = auth.uid() order by b.check_in desc $$;
grant execute on function public.w777_stay_busy(uuid), public.w777_book(uuid, text, text, int, date, date, text, text) to anon, authenticated;
grant execute on function public.w777_owner_bookings() to authenticated;

-- صور العقارات ديال الحجز (عمومية للعرض)
insert into storage.buckets (id, name, public) values ('w777-stays', 'w777-stays', true) on conflict (id) do update set public = true;
drop policy if exists w777_stays_ins on storage.objects;
create policy w777_stays_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-stays' and (storage.foldername(name))[1] = auth.uid()::text and public.w777_can_use());
drop policy if exists w777_stays_del on storage.objects;
create policy w777_stays_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-stays' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));
-- ============================================================
-- المستثمرين (I001–I777) · الموثقين (N001–N777) · قانون التطبيق · مجموعات المشتركين
-- ============================================================
alter table public.w777_agencies drop constraint if exists w777_agencies_kind_chk;
alter table public.w777_agencies add constraint w777_agencies_kind_chk check (kind in ('agency', 'broker', 'contractor', 'finishing', 'investor', 'notary'));
alter table public.w777_agencies add column if not exists district text;
alter table public.w777_agencies add column if not exists gps text;            -- «lat,lng» (الموثقين: باش يتقترحو مع أقرب عقار)
alter table public.w777_agencies add column if not exists budget numeric;      -- المستثمر: الميزانية
alter table public.w777_agencies add column if not exists invest_modes text;   -- المستثمر: تمويل، شراكة، شراء…
alter table public.w777_agencies add column if not exists terms_at timestamptz; -- تاريخ الموافقة على قانون التطبيق
alter table public.w777_agencies add column if not exists sub_until date;      -- الاشتراك (199 درهم/عام) خالص حتى — كيبدلو غير المدير
-- العضو ما يقدرش يبدل الحالة/الرمز/النوع/الاشتراك، والموافقة على القانون كتتسجل مرة وحدة بتاريخ السيرفر
create or replace function public.w777_ag_guard() returns trigger language plpgsql security definer set search_path=public as
$$ begin if not w777_is_admin() then
  new.active := old.active; new.code := old.code; new.email := old.email; new.uid := old.uid; new.kind := old.kind; new.sub_until := old.sub_until;
  new.terms_at := case when old.terms_at is null and new.terms_at is not null then now() else old.terms_at end;
end if; return new; end $$;

-- روابط مجموعات المشتركين (واتساب وتيليغرام) — كيبدلهم غير المدير
alter table public.w777_agent_config add column if not exists wa_group text;
alter table public.w777_agent_config add column if not exists tg_group text;

-- عروض المستثمرين: ميزانية تمويلية، تشاركية، شراء ولا كراء — كتبان لجميع أعضاء الشبكة
create table if not exists public.w777_invest (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  owner_name text, title text not null,
  mode text not null default 'partner' check (mode in ('finance', 'partner', 'buy', 'rent')),
  sectors text, cities text, budget_min numeric, budget_max numeric, share text, duration text, description text, phone text,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.w777_invest enable row level security;
drop policy if exists w777_inv_sel on public.w777_invest;
create policy w777_inv_sel on public.w777_invest for select to authenticated using (w777_can_use());
drop policy if exists w777_inv_ins on public.w777_invest;
create policy w777_inv_ins on public.w777_invest for insert to authenticated with check (owner = auth.uid() and w777_my_kind() in ('investor', 'admin'));
drop policy if exists w777_inv_upd on public.w777_invest;
create policy w777_inv_upd on public.w777_invest for update to authenticated using (owner = auth.uid() or w777_is_admin()) with check (owner = auth.uid() or w777_is_admin());
drop policy if exists w777_inv_del on public.w777_invest;
create policy w777_inv_del on public.w777_invest for delete to authenticated using (owner = auth.uid() or w777_is_admin());
create or replace function public.w777_inv_guard() returns trigger language plpgsql security definer set search_path=public as
$$ begin new.updated_at := now(); if not w777_is_admin() then new.owner := old.owner; new.created_at := old.created_at; end if; return new; end $$;
drop trigger if exists w777_inv_guard on public.w777_invest;
create trigger w777_inv_guard before update on public.w777_invest for each row execute function public.w777_inv_guard();

-- طلبات الموثقين: استشارة عقارية ولا توثيق عقد — كيشوفها المرسل، الموثق، والمدير (حماية العمولة)
create table if not exists public.w777_notary_req (
  id uuid primary key default gen_random_uuid(),
  notary uuid not null references public.w777_agencies(uid) on delete cascade,
  sender uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sender_name text, sender_phone text,
  kind text not null default 'consult' check (kind in ('consult', 'contract')),
  contract text, prop_ref text, prop_title text, prop_city text, message text not null,
  status text not null default 'new' check (status in ('new', 'accepted', 'done', 'declined', 'cancelled')),
  reply text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists w777_nr_notary on public.w777_notary_req(notary, created_at desc);
create index if not exists w777_nr_sender on public.w777_notary_req(sender, created_at desc);
alter table public.w777_notary_req enable row level security;
drop policy if exists w777_nr_sel on public.w777_notary_req;
create policy w777_nr_sel on public.w777_notary_req for select to authenticated using (sender = auth.uid() or notary = auth.uid() or w777_is_admin());
drop policy if exists w777_nr_ins on public.w777_notary_req;
create policy w777_nr_ins on public.w777_notary_req for insert to authenticated with check (
  sender = auth.uid() and w777_can_use() and exists (select 1 from w777_agencies a where a.uid = notary and a.kind = 'notary' and a.active));
drop policy if exists w777_nr_upd on public.w777_notary_req;
create policy w777_nr_upd on public.w777_notary_req for update to authenticated using (sender = auth.uid() or notary = auth.uid() or w777_is_admin())
  with check (sender = auth.uid() or notary = auth.uid() or w777_is_admin());
drop policy if exists w777_nr_del on public.w777_notary_req;
create policy w777_nr_del on public.w777_notary_req for delete to authenticated using (w777_is_admin());
create or replace function public.w777_nr_guard() returns trigger language plpgsql security definer set search_path=public as $$
declare st text := new.status;
begin
  new.updated_at := now();
  if w777_is_admin() then return new; end if;
  new.notary := old.notary; new.sender := old.sender; new.created_at := old.created_at;
  if auth.uid() = old.notary then
    -- الموثق: كيجاوب وكيبدل الحالة فقط
    new.kind := old.kind; new.contract := old.contract; new.message := old.message; new.sender_name := old.sender_name; new.sender_phone := old.sender_phone;
    new.prop_ref := old.prop_ref; new.prop_title := old.prop_title; new.prop_city := old.prop_city;
    if new.status not in ('new', 'accepted', 'done', 'declined') or old.status = 'cancelled' then new.status := old.status; end if;
  else
    -- المرسل: يقدر يلغي غير الطلب اللي مازال جديد
    new := old;
    if st = 'cancelled' and old.status = 'new' then new.status := 'cancelled'; new.updated_at := now(); end if;
  end if;
  return new;
end $$;
drop trigger if exists w777_nr_guard on public.w777_notary_req;
create trigger w777_nr_guard before update on public.w777_notary_req for each row execute function public.w777_nr_guard();
-- محاولات بزاف: 30 طلب فاليوم لكل عضو
create or replace function public.w777_nr_new() returns trigger language plpgsql security definer set search_path=public as $$
begin
  new.status := 'new'; new.reply := null; new.sender := auth.uid();
  if (select count(*) from w777_notary_req where sender = auth.uid() and created_at > now() - interval '1 day') >= 30 then
    raise exception 'بزاف ديال الطلبات اليوم، تواصل مع مكتب الوسيط 777'; end if;
  return new;
end $$;
drop trigger if exists w777_nr_new on public.w777_notary_req;
create trigger w777_nr_new before insert on public.w777_notary_req for each row execute function public.w777_nr_new();

-- ============================================================
-- ملفات المشاريع: صور (5)، PDF (5)، فيديو (2) — تخزين خاص (w777-projects)
-- المسار: uid/project_id/file — كيشوفها صاحب المشروع، المدير، وجميع الأعضاء من بعد النشر
-- ============================================================
alter table public.w777_projects add column if not exists files jsonb not null default '[]'::jsonb;
create or replace function public.w777_pj_files() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if jsonb_typeof(new.files) <> 'array' then new.files := '[]'::jsonb; end if;
  if not w777_is_admin() then
    if (select count(*) from jsonb_array_elements(new.files) e where e->>'t' = 'photo') > 5
       or (select count(*) from jsonb_array_elements(new.files) e where e->>'t' = 'pdf') > 5
       or (select count(*) from jsonb_array_elements(new.files) e where e->>'t' = 'video') > 2 then
      raise exception 'الحد الأقصى: 5 صور، 5 ملفات PDF و 2 فيديو';
    end if;
    if exists (select 1 from jsonb_array_elements(new.files) e where split_part(e->>'p', '/', 1) <> new.owner::text) then
      raise exception 'ملف غير مسموح';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists w777_pj_files on public.w777_projects;
create trigger w777_pj_files before insert or update on public.w777_projects for each row execute function public.w777_pj_files();
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-projects', 'w777-projects', false, 52428800, array['image/jpeg','image/png','image/webp','application/pdf','video/mp4','video/quicktime','video/webm','video/3gpp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists w777_pj_ins on storage.objects;
create policy w777_pj_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-projects' and (storage.foldername(name))[1] = auth.uid()::text and public.w777_can_use());
drop policy if exists w777_pj_sel on storage.objects;
create policy w777_pj_sel on storage.objects for select to authenticated using (
  bucket_id = 'w777-projects' and public.w777_can_use() and (
    (storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()
    or exists (select 1 from public.w777_projects p where p.id::text = (storage.foldername(objects.name))[2] and p.status in ('approved', 'closed'))));
drop policy if exists w777_pj_del on storage.objects;
create policy w777_pj_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-projects' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));

-- ============================================================
-- الجمعيات السكنية (J001–J777) — دخول: jamia001…jamia777
-- ============================================================
alter table public.w777_agencies drop constraint if exists w777_agencies_kind_chk;
alter table public.w777_agencies add constraint w777_agencies_kind_chk check (kind in ('agency', 'broker', 'contractor', 'finishing', 'investor', 'notary', 'association'));

-- ============================================================
-- تقوية الأمان (فحص أكتوبر 2026)
-- ============================================================
-- 1) التخزين: غير الصور/الفيديو/المستندات، وبحد أقصى للحجم (منع رفع صفحات HTML ولا ملفات ضخمة)
update storage.buckets set file_size_limit = 52428800,
  allowed_mime_types = array['image/*', 'video/*', 'audio/*', 'application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/plain', 'application/octet-stream']
  where id = 'w777-media';
update storage.buckets set file_size_limit = 10485760, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
  where id = 'w777-stays';
-- صاحب عقار الحجز كيشوف ويحذف صورو (الحذف كيحتاج القراءة)
drop policy if exists w777_stays_own_sel on storage.objects;
create policy w777_stays_own_sel on storage.objects for select to authenticated
  using (bucket_id = 'w777-stays' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));

-- 2) عقارات الشبكة: اسم وهاتف الوكالة كيتاخدو من الحساب (ما يقدرش عضو ينتحل اسم مكتب آخر)
create or replace function public.w777_sh_guard() returns trigger language plpgsql security definer set search_path=public as
$$ declare a record; begin
  if w777_is_admin() then return new; end if;
  select name, phone into a from w777_agencies where uid = auth.uid();
  new.owner := auth.uid(); new.agency := a.name; new.phone := a.phone;
  if cardinality(new.photo_ids) > 10 then new.photo_ids := new.photo_ids[1:10]; end if;
  return new; end $$;
drop trigger if exists w777_sh_guard on public.w777_shared_props;
create trigger w777_sh_guard before insert or update on public.w777_shared_props for each row execute function public.w777_sh_guard();

-- 3) الزائر بلا حساب: ما عندو حتى صلاحية على الجداول (غير صفحة الحجز العمومية والدوال ديالها)
do $$ declare t text; begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind = 'r' and c.relname like 'w777\_%' and c.relname <> 'w777_stays' loop
    execute format('revoke all on table public.%I from anon', t);
  end loop; end $$;
revoke execute on function public.w777_admin_record(uuid, text), public.w777_has_secret(text), public.w777_owner_bookings() from anon, public;
grant execute on function public.w777_admin_record(uuid, text), public.w777_has_secret(text), public.w777_owner_bookings() to authenticated;

-- ============================================================
-- صورة المشترك/المكتب + الشعار + البطاقة الوطنية (أو جواز السفر)
-- ============================================================
alter table public.w777_agencies add column if not exists photo text;      -- مسار فـ w777-brand (عمومي)
alter table public.w777_agencies add column if not exists logo text;       -- مسار فـ w777-brand (عمومي)
alter table public.w777_agencies add column if not exists id_doc text;     -- مسار فـ w777-ids (خاص: المشترك والمدير فقط)
alter table public.w777_agencies add column if not exists id_doc_at timestamptz;
alter table public.w777_agencies add column if not exists id_ok boolean not null default false; -- المدير كيأكد الهوية
create or replace function public.w777_ag_guard() returns trigger language plpgsql security definer set search_path=public as
$$ begin if not w777_is_admin() then
  new.active := old.active; new.code := old.code; new.email := old.email; new.uid := old.uid; new.kind := old.kind; new.sub_until := old.sub_until;
  new.terms_at := case when old.terms_at is null and new.terms_at is not null then now() else old.terms_at end;
  -- الملفات غير من الدوسي ديال المشترك نفسه
  if new.photo is not null and split_part(new.photo, '/', 1) <> old.uid::text then new.photo := old.photo; end if;
  if new.logo is not null and split_part(new.logo, '/', 1) <> old.uid::text then new.logo := old.logo; end if;
  if new.id_doc is not null and split_part(new.id_doc, '/', 1) <> old.uid::text then new.id_doc := old.id_doc; end if;
  -- بطاقة جديدة = خاصها تأكيد جديد من المدير
  if new.id_doc is distinct from old.id_doc then new.id_ok := false; new.id_doc_at := case when new.id_doc is null then null else now() end;
  else new.id_ok := old.id_ok; new.id_doc_at := old.id_doc_at; end if;
end if; return new; end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-brand', 'w777-brand', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-ids', 'w777-ids', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists w777_brand_ins on storage.objects;
create policy w777_brand_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-brand' and (storage.foldername(name))[1] = auth.uid()::text and public.w777_can_use());
drop policy if exists w777_brand_sel on storage.objects;
create policy w777_brand_sel on storage.objects for select to authenticated
  using (bucket_id = 'w777-brand' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));
drop policy if exists w777_brand_upd on storage.objects;
create policy w777_brand_upd on storage.objects for update to authenticated
  using (bucket_id = 'w777-brand' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_brand_del on storage.objects;
create policy w777_brand_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-brand' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));
drop policy if exists w777_ids_ins on storage.objects;
create policy w777_ids_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-ids' and (storage.foldername(name))[1] = auth.uid()::text and public.w777_can_use());
drop policy if exists w777_ids_sel on storage.objects;
create policy w777_ids_sel on storage.objects for select to authenticated
  using (bucket_id = 'w777-ids' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));
drop policy if exists w777_ids_upd on storage.objects;
create policy w777_ids_upd on storage.objects for update to authenticated
  using (bucket_id = 'w777-ids' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_ids_del on storage.objects;
create policy w777_ids_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-ids' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));

-- ============================================================
-- المدير يقدر يحمّل الصورة / الشعار فـ دوسي أي مشترك (نافذة تعديل المشترك)
-- ============================================================
drop policy if exists w777_brand_ins on storage.objects;
create policy w777_brand_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-brand' and (((storage.foldername(name))[1] = auth.uid()::text and public.w777_can_use()) or public.w777_is_admin()));
drop policy if exists w777_brand_upd on storage.objects;
create policy w777_brand_upd on storage.objects for update to authenticated
  using (bucket_id = 'w777-brand' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));

-- ============================================================
-- 🌐 الكتالوج العمومي: عقارات المكتب اللي بغا يعرضها للزبناء (بلا معلومات المالك)
-- ============================================================
create table if not exists public.w777_catalog_owner (
  owner uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) <= 120),
  phone text check (char_length(phone) <= 30),
  city text check (char_length(city) <= 60),
  logo text check (char_length(logo) <= 300),
  updated_at timestamptz not null default now()
);
create table if not exists public.w777_catalog (
  owner uuid not null references auth.users(id) on delete cascade,
  id text not null check (char_length(id) <= 80),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 60000),
  photos text[] not null default '{}' check (cardinality(photos) <= 12),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
create index if not exists w777_catalog_owner_idx on public.w777_catalog (owner, deleted);
alter table public.w777_catalog_owner enable row level security;
alter table public.w777_catalog enable row level security;
drop policy if exists w777_cto_sel on public.w777_catalog_owner;
create policy w777_cto_sel on public.w777_catalog_owner for select to anon, authenticated using (true);
drop policy if exists w777_cto_ins on public.w777_catalog_owner;
create policy w777_cto_ins on public.w777_catalog_owner for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_cto_upd on public.w777_catalog_owner;
create policy w777_cto_upd on public.w777_catalog_owner for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_ct_sel on public.w777_catalog;
create policy w777_ct_sel on public.w777_catalog for select to anon, authenticated using (not deleted or owner = auth.uid());
drop policy if exists w777_ct_ins on public.w777_catalog;
create policy w777_ct_ins on public.w777_catalog for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_ct_upd on public.w777_catalog;
create policy w777_ct_upd on public.w777_catalog for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_ct_del on public.w777_catalog;
create policy w777_ct_del on public.w777_catalog for delete to authenticated using (owner = auth.uid() or w777_is_admin());
grant select on public.w777_catalog_owner, public.w777_catalog to anon;
grant select, insert, update on public.w777_catalog_owner to authenticated;
grant select, insert, update, delete on public.w777_catalog to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-catalog', 'w777-catalog', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists w777_cat_ins on storage.objects;
create policy w777_cat_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-catalog' and (storage.foldername(name))[1] = auth.uid()::text and public.w777_can_use());
drop policy if exists w777_cat_upd on storage.objects;
create policy w777_cat_upd on storage.objects for update to authenticated
  using (bucket_id = 'w777-catalog' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_cat_sel on storage.objects;
create policy w777_cat_sel on storage.objects for select to authenticated
  using (bucket_id = 'w777-catalog' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_cat_del on storage.objects;
create policy w777_cat_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-catalog' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));

-- ============================================================
-- 💬 المحادثة بين المشتركين (والمكتب)
-- ============================================================
create table if not exists public.w777_msgs (
  id bigint generated always as identity primary key,
  sender uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recipient uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists w777_msgs_rcpt_idx on public.w777_msgs (recipient, created_at desc);
create index if not exists w777_msgs_send_idx on public.w777_msgs (sender, created_at desc);
alter table public.w777_msgs enable row level security;
-- المرسل إليه: مشترك مفعّل ولا المدير
create or replace function public.w777_can_receive(u uuid) returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from w777_agencies where uid = u and active) or exists(select 1 from w777_admins where uid = u) $$;
drop policy if exists w777_msg_sel on public.w777_msgs;
create policy w777_msg_sel on public.w777_msgs for select to authenticated using (sender = auth.uid() or recipient = auth.uid());
drop policy if exists w777_msg_ins on public.w777_msgs;
create policy w777_msg_ins on public.w777_msgs for insert to authenticated
  with check (sender = auth.uid() and recipient <> auth.uid() and w777_can_use() and w777_can_receive(recipient) and read_at is null);
drop policy if exists w777_msg_upd on public.w777_msgs;
create policy w777_msg_upd on public.w777_msgs for update to authenticated using (recipient = auth.uid()) with check (recipient = auth.uid());
revoke all on public.w777_msgs from anon;
revoke update on public.w777_msgs from authenticated;
grant select, insert on public.w777_msgs to authenticated;
grant update (read_at) on public.w777_msgs to authenticated;
-- حد: 60 رسالة فالساعة لكل مشترك (ضد الإزعاج)
create or replace function public.w777_msg_limit() returns trigger language plpgsql security definer set search_path=public as
$$ begin
  if not w777_is_admin() and (select count(*) from w777_msgs where sender = new.sender and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'وصلتي للحد ديال الرسائل فالساعة، عاود من بعد';
  end if;
  new.created_at := now(); new.read_at := null; return new;
end $$;
drop trigger if exists w777_msg_limit on public.w777_msgs;
create trigger w777_msg_limit before insert on public.w777_msgs for each row execute function public.w777_msg_limit();
-- معرّف المدير (باش المشتركين يقدرو يراسلو المكتب)
create or replace function public.w777_admin_uid() returns uuid language sql stable security definer set search_path=public as
$$ select uid from w777_admins order by uid limit 1 $$;
revoke all on function public.w777_admin_uid() from public, anon;
grant execute on function public.w777_admin_uid() to authenticated;

-- ============================================================
-- ⭐ تقييم المشتركين
-- ============================================================
create table if not exists public.w777_ratings (
  rater uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target uuid not null references auth.users(id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (rater, target),
  check (rater <> target)
);
create index if not exists w777_ratings_target_idx on public.w777_ratings (target);
alter table public.w777_ratings enable row level security;
drop policy if exists w777_rt_sel on public.w777_ratings;
create policy w777_rt_sel on public.w777_ratings for select to authenticated using (w777_can_use());
drop policy if exists w777_rt_ins on public.w777_ratings;
create policy w777_rt_ins on public.w777_ratings for insert to authenticated with check (rater = auth.uid() and w777_can_use() and w777_can_receive(target));
drop policy if exists w777_rt_upd on public.w777_ratings;
create policy w777_rt_upd on public.w777_ratings for update to authenticated using (rater = auth.uid()) with check (rater = auth.uid());
drop policy if exists w777_rt_del on public.w777_ratings;
create policy w777_rt_del on public.w777_ratings for delete to authenticated using (rater = auth.uid() or w777_is_admin());
revoke all on public.w777_ratings from anon;
grant select, insert, update, delete on public.w777_ratings to authenticated;
create or replace function public.w777_rt_touch() returns trigger language plpgsql as
$$ begin new.updated_at := now(); if tg_op = 'UPDATE' then new.rater := old.rater; new.target := old.target; new.created_at := old.created_at; end if; return new; end $$;
drop trigger if exists w777_rt_touch on public.w777_ratings;
create trigger w777_rt_touch before insert or update on public.w777_ratings for each row execute function public.w777_rt_touch();
-- صلاحيات ضيقة للجداول الجديدة (Supabase كيعطي كلشي افتراضيا)
revoke all on public.w777_catalog, public.w777_catalog_owner, public.w777_msgs, public.w777_ratings from anon, authenticated;
grant select on public.w777_catalog, public.w777_catalog_owner to anon;
grant select, insert, update, delete on public.w777_catalog to authenticated;
grant select, insert, update on public.w777_catalog_owner to authenticated;
grant select, insert on public.w777_msgs to authenticated;
grant update (read_at) on public.w777_msgs to authenticated;
grant select, insert, update, delete on public.w777_ratings to authenticated;
revoke all on function public.w777_can_receive(uuid) from public, anon;
grant execute on function public.w777_can_receive(uuid) to authenticated;

-- ============================================================
-- 🔒 أمان: TRUNCATE كيتجاوز RLS ← ممنوع على الزوار والمشتركين فكل الجداول (حتى الجداول الجديدة)
-- ============================================================
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke truncate, references, trigger on public.%I from anon, authenticated', t.tablename);
  end loop;
end $$;
alter default privileges for role postgres in schema public revoke truncate, references, trigger on tables from anon, authenticated;

-- ============================================================
-- 👥 حسابات الموظفين: كل موظف عندو دخول خاص، كيخدم على بيانات المكتب حسب الصلاحية
--   view = يشوف فقط · edit = يشوف ويزيد ويعدّل · full = حتى الحذف
-- ============================================================
create table if not exists public.w777_staff (
  uid uuid primary key references auth.users(id) on delete cascade,
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  login text not null unique,
  role text not null default 'edit' check (role in ('view', 'edit', 'full')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (uid <> owner)
);
create index if not exists w777_staff_owner_idx on public.w777_staff (owner);
alter table public.w777_staff enable row level security;
drop policy if exists w777_st_sel on public.w777_staff;
create policy w777_st_sel on public.w777_staff for select to authenticated using (owner = auth.uid() or uid = auth.uid() or w777_is_admin());
drop policy if exists w777_st_upd on public.w777_staff;
create policy w777_st_upd on public.w777_staff for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
revoke all on public.w777_staff from anon, authenticated;
grant select on public.w777_staff to authenticated;
grant update (name, role, active) on public.w777_staff to authenticated;
-- مول المكتب ديال الموظف (غير إلا الموظف مفعّل والمكتب مازال مفعّل)
create or replace function public.w777_staff_owner() returns uuid language sql stable security definer set search_path=public as
$$ select s.owner from w777_staff s where s.uid = auth.uid() and s.active
     and (exists(select 1 from w777_agencies a where a.uid = s.owner and a.active) or exists(select 1 from w777_admins m where m.uid = s.owner)) $$;
create or replace function public.w777_staff_role() returns text language sql stable security definer set search_path=public as
$$ select s.role from w777_staff s where s.uid = auth.uid() and s.active $$;
revoke all on function public.w777_staff_owner(), public.w777_staff_role() from public, anon;
grant execute on function public.w777_staff_owner(), public.w777_staff_role() to authenticated;

-- السجلات: الموظف كيوصل لبيانات المكتب حسب الصلاحية + «شكون دار التعديل»
alter table public.w777_records add column if not exists edited_by uuid;
drop policy if exists "w777 own select" on public.w777_records;
drop policy if exists "w777 own insert" on public.w777_records;
drop policy if exists "w777 own update" on public.w777_records;
drop policy if exists "w777 own delete" on public.w777_records;
create policy "w777 own select" on public.w777_records for select to authenticated using (owner = auth.uid() or owner = w777_staff_owner());
create policy "w777 own insert" on public.w777_records for insert to authenticated
  with check (owner = auth.uid() or (owner = w777_staff_owner() and w777_staff_role() in ('edit', 'full')));
create policy "w777 own update" on public.w777_records for update to authenticated
  using (owner = auth.uid() or owner = w777_staff_owner())
  with check (owner = auth.uid() or (owner = w777_staff_owner() and w777_staff_role() in ('edit', 'full')));
create policy "w777 own delete" on public.w777_records for delete to authenticated using (owner = auth.uid() or (owner = w777_staff_owner() and w777_staff_role() = 'full'));
create or replace function public.w777_touch() returns trigger language plpgsql security definer set search_path=public as
$$ begin
  new.synced_at := clock_timestamp();
  new.edited_by := auth.uid();
  -- الحذف (deleted=true) ممنوع على الموظف اللي ماعندوش صلاحية «full»
  if auth.uid() is not null and new.owner <> auth.uid() and coalesce(w777_staff_role(), '') <> 'full'
     and new.deleted and (tg_op = 'INSERT' or not old.deleted) then
    raise exception 'ما عندكش صلاحية الحذف';
  end if;
  return new;
end $$;

-- الصور والملفات: نفس الصلاحيات فدوسي المكتب
drop policy if exists "w777 media select" on storage.objects;
drop policy if exists "w777 media insert" on storage.objects;
drop policy if exists "w777 media update" on storage.objects;
drop policy if exists "w777 media delete" on storage.objects;
create policy "w777 media select" on storage.objects for select to authenticated
  using (bucket_id = 'w777-media' and ((storage.foldername(name))[1] = auth.uid()::text or (storage.foldername(name))[1] = public.w777_staff_owner()::text));
create policy "w777 media insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-media' and ((storage.foldername(name))[1] = auth.uid()::text
    or ((storage.foldername(name))[1] = public.w777_staff_owner()::text and public.w777_staff_role() in ('edit', 'full'))));
create policy "w777 media update" on storage.objects for update to authenticated
  using (bucket_id = 'w777-media' and ((storage.foldername(name))[1] = auth.uid()::text
    or ((storage.foldername(name))[1] = public.w777_staff_owner()::text and public.w777_staff_role() in ('edit', 'full'))));
create policy "w777 media delete" on storage.objects for delete to authenticated
  using (bucket_id = 'w777-media' and ((storage.foldername(name))[1] = auth.uid()::text
    or ((storage.foldername(name))[1] = public.w777_staff_owner()::text and public.w777_staff_role() = 'full')));

-- ============================================================
-- 🔔 الإشعارات الفورية (Web Push)
-- ============================================================
create table if not exists public.w777_push_subs (
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null check (char_length(endpoint) <= 1000 and endpoint like 'https://%'),
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now(),
  primary key (uid, endpoint)
);
alter table public.w777_push_subs enable row level security;
drop policy if exists w777_ps_all on public.w777_push_subs;
create policy w777_ps_all on public.w777_push_subs for all to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
revoke all on public.w777_push_subs from anon, authenticated;
grant select, insert, update, delete on public.w777_push_subs to authenticated;
-- حد الإرسال (باش ما يتكاثروش الإشعارات): غير الخادم كيقرا ويكتب
create table if not exists public.w777_push_log (uid uuid not null, kind text not null, at timestamptz not null default now(), primary key (uid, kind));
alter table public.w777_push_log enable row level security;
revoke all on public.w777_push_log from anon, authenticated;

-- المنبه: كل حدث كيصيفط للدالة w777-push (مفتاح سري فـ Vault)
create or replace function public.w777_push_hook() returns trigger language plpgsql security definer set search_path=public as
$$ declare k text;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name = 'w777_push_hook' limit 1;
  if k is null then return null; end if;
  perform net.http_post(
    url := 'https://dctbfhnglogauksdtjdi.supabase.co/functions/v1/w777-push',
    body := jsonb_build_object('type', tg_argv[0], 'row', to_jsonb(new) - 'data' - 'photo_ids'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-w777-hook', k),
    timeout_milliseconds := 8000);
  return null;
exception when others then return null;
end $$;
revoke all on function public.w777_push_hook() from public, anon, authenticated;
drop trigger if exists w777_push_msg on public.w777_msgs;
create trigger w777_push_msg after insert on public.w777_msgs for each row execute function public.w777_push_hook('msg');
drop trigger if exists w777_push_rate on public.w777_ratings;
create trigger w777_push_rate after insert on public.w777_ratings for each row execute function public.w777_push_hook('rating');
drop trigger if exists w777_push_notary on public.w777_notary_req;
create trigger w777_push_notary after insert on public.w777_notary_req for each row execute function public.w777_push_hook('notary');
drop trigger if exists w777_push_booking on public.w777_bookings;
create trigger w777_push_booking after insert on public.w777_bookings for each row execute function public.w777_push_hook('booking');
drop trigger if exists w777_push_prop on public.w777_shared_props;
create trigger w777_push_prop after insert on public.w777_shared_props for each row when (not new.deleted) execute function public.w777_push_hook('prop');

-- ============================================================
-- ⚡ تسريع قواعد الأمان (2026-10-25) — نفس المعنى، حساب مرة وحدة فالطلب بلاصة كل سطر
-- ============================================================
-- 1) فكل سياسات public و storage: auth.uid() ← ( SELECT auth.uid() AS uid )
--    و w777_is_admin() / w777_can_use() / w777_staff_owner() / w777_staff_role() / w777_my_kind() / w777_admin_uid()
--    ← ( SELECT w777_xxx() AS w777_xxx )   (تبدلو بـ ALTER POLICY ... USING/WITH CHECK بنفس الشروط)
-- 2) فهارس للمفاتيح الأجنبية:
create index if not exists w777_bookings_stay_id_fkey_ix on public.w777_bookings (stay_id);
create index if not exists w777_disputes_owner_fkey_ix on public.w777_disputes (owner);
create index if not exists w777_donations_owner_fkey_ix on public.w777_donations (owner);
create index if not exists w777_invest_owner_fkey_ix on public.w777_invest (owner);
create index if not exists w777_partner_items_token_fkey_ix on public.w777_partner_items (token);
create index if not exists w777_partners_owner_fkey_ix on public.w777_partners (owner);
create index if not exists w777_projects_owner_fkey_ix on public.w777_projects (owner);
create index if not exists w777_stays_owner_fkey_ix on public.w777_stays (owner);
alter function public.w777_rt_touch() set search_path = public;
-- 3) دوال التريغر (SECURITY DEFINER) ما خاصهاش تتنادى من برا عبر /rest/v1/rpc — التريغر كيبقى خدام
do $$ declare f record; begin
  for f in select p.oid::regprocedure sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.prorettype = 'trigger'::regtype and p.prosecdef loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop; end $$;

-- ============================================================
-- 2026-10-26 — المساعد الذكي: الوجه الحي (الفم والعينين)
-- مكان الفم والعينين فصورة المساعد (نسب من 0 حتى 1)، كيحددهم المدير من الإعدادات.
-- ============================================================
alter table public.w777_agent_config add column if not exists face jsonb;

-- 2026-10-26 — رابط مجموعة فيسبوك ديال المشتركين (كيبان كشعار فالرئيسية مع واتساب وتيليغرام)
alter table public.w777_agent_config add column if not exists fb_group text;

-- ============================================================
-- 2026-10-26 — الستوري ديال المشتركين (نص ولا صورة، 24 ساعة)
-- ============================================================
create table if not exists public.w777_stories (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid(),
  kind text not null check (kind in ('text','image')),
  body text check (body is null or char_length(body) <= 500),
  bg text check (bg is null or char_length(bg) <= 40),
  img text check (img is null or (img like 'data:image/%' and char_length(img) <= 450000)),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours'
);
create index if not exists w777_stories_exp on public.w777_stories (expires_at);
create index if not exists w777_stories_owner on public.w777_stories (owner);
alter table public.w777_stories enable row level security;
revoke all on public.w777_stories from anon;
grant select, insert, delete on public.w777_stories to authenticated;
drop policy if exists w777_st_sel on public.w777_stories;
create policy w777_st_sel on public.w777_stories for select to authenticated using ((select w777_can_use()) and expires_at > now());
drop policy if exists w777_st_ins on public.w777_stories;
create policy w777_st_ins on public.w777_stories for insert to authenticated with check (owner = (select auth.uid()) and (select w777_can_use()) and expires_at <= now() + interval '25 hours' and (kind = 'text' and body is not null or kind = 'image' and img is not null));
drop policy if exists w777_st_del on public.w777_stories;
create policy w777_st_del on public.w777_stories for delete to authenticated using (owner = (select auth.uid()) or (select w777_is_admin()));
create or replace function public.w777_story_limit() returns trigger language plpgsql set search_path = public as $$
begin
  if (select count(*) from public.w777_stories where owner = new.owner and expires_at > now()) >= 10 then
    raise exception 'وصلتي للحد: 10 ستوريات فـ 24 ساعة';
  end if;
  -- الوقت ديما من الخادم (ما يقدرش المشترك يحط تاريخ فالمستقبل باش يبقى الأول)
  new.created_at := now();
  new.expires_at := now() + interval '24 hours';
  return new;
end $$;
revoke execute on function public.w777_story_limit() from public, anon, authenticated;
drop trigger if exists w777_story_limit on public.w777_stories;
create trigger w777_story_limit before insert on public.w777_stories for each row execute function public.w777_story_limit();
select cron.unschedule('w777-stories-clean') where exists (select 1 from cron.job where jobname = 'w777-stories-clean');
select cron.schedule('w777-stories-clean', '17 * * * *', $$delete from public.w777_stories where expires_at < now()$$);

-- ============================================================
-- حماية إضافية (مراجعة الأمان): حقول ما خاصهاش تتبدل + حد للطلبات
-- ============================================================
-- الرسائل: اللي توصلو الرسالة يقدر غير يعلّمها «مقروءة»، ما يبدلش النص ولا المرسل
create or replace function public.w777_msg_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then
    new.id := old.id; new.sender := old.sender; new.recipient := old.recipient; new.body := old.body; new.created_at := old.created_at;
  end if;
  return new; end $$;
drop trigger if exists w777_msg_guard on public.w777_msgs;
create trigger w777_msg_guard before update on public.w777_msgs for each row execute function public.w777_msg_guard();

-- الموظفين: مول المكتب يبدل غير السمية والدور والتفعيل (ماشي الحساب المربوط)
create or replace function public.w777_staff_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then
    new.uid := old.uid; new.owner := old.owner; new.login := old.login; new.created_at := old.created_at;
    if new.role not in ('view', 'edit', 'full') then new.role := old.role; end if;
  end if;
  return new; end $$;
drop trigger if exists w777_staff_guard on public.w777_staff;
create trigger w777_staff_guard before update on public.w777_staff for each row execute function public.w777_staff_guard();

-- الحجز من الصفحة العمومية: حد لكل عقار فالنهار وحد عام (ضد الإغراق بطلبات وهمية)
create or replace function public.w777_book_limit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then
    if (select count(*) from w777_bookings where stay_id = new.stay_id and created_at > now() - interval '1 day') >= 20 then
      raise exception 'بزاف ديال الطلبات على هاد العقار اليوم، تواصل مع المكتب'; end if;
    if (select count(*) from w777_bookings where created_at > now() - interval '1 hour') >= 120 then
      raise exception 'الخدمة مشغولة، عاود من بعد شوية'; end if;
  end if;
  return new; end $$;
drop trigger if exists w777_book_limit on public.w777_bookings;
create trigger w777_book_limit before insert on public.w777_bookings for each row execute function public.w777_book_limit();

-- دوال المنبهات ما خاصهاش تتنادى مباشرة من الخارج
revoke execute on function public.w777_msg_guard(), public.w777_staff_guard(), public.w777_book_limit() from public, anon, authenticated;

-- ============================================================
-- لعبة الكلمات المتقاطعة العقارية: ترتيب مشترك بين المشتركين
-- النقط كتتسجل غير عبر الدالة (حد لكل شبكة، وتيرة، وحد يومي) — ما كاينش كتابة مباشرة فالجدول
-- ============================================================
create table if not exists public.w777_game_scores (
  uid uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  points integer not null default 0,
  solved integer not null default 0,
  last_at timestamptz,
  day date,
  day_n integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.w777_game_scores enable row level security;
revoke all on public.w777_game_scores from anon, authenticated;

create or replace function public.w777_game_submit(p integer, n integer) returns json
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); nm text; r w777_game_scores;
begin
  if me is null or not (w777_can_use() or w777_staff_owner() is not null) then raise exception 'forbidden'; end if;
  p := greatest(0, least(coalesce(p, 0), 300));
  select * into r from w777_game_scores where uid = me;
  if found and r.last_at > now() - interval '45 seconds' then raise exception 'too_fast'; end if;
  if found and r.day = current_date and r.day_n >= 40 then raise exception 'daily_limit'; end if;
  nm := coalesce((select name from w777_agencies where uid = me),
                 (select s.name || ' — ' || coalesce(a.name, '') from w777_staff s left join w777_agencies a on a.uid = s.owner where s.uid = me),
                 'مكتب الوسيط 777');
  insert into w777_game_scores as g (uid, name, points, solved, last_at, day, day_n, updated_at)
  values (me, left(nm, 80), p, 1, now(), current_date, 1, now())
  on conflict (uid) do update set name = excluded.name, points = g.points + p, solved = g.solved + 1, last_at = now(),
    day_n = case when g.day = current_date then g.day_n + 1 else 1 end, day = current_date, updated_at = now()
  returning * into r;
  return json_build_object('points', r.points, 'solved', r.solved);
end $$;

create or replace function public.w777_game_top() returns table(rank bigint, name text, points integer, solved integer, me boolean)
language sql security definer set search_path = public stable as $$
  with t as (select g.uid, g.name, g.points, g.solved, rank() over (order by g.points desc, g.updated_at) rk from w777_game_scores g)
  select t.rk, t.name, t.points, t.solved, t.uid = auth.uid()
  from t where (w777_can_use() or w777_staff_owner() is not null) and (t.rk <= 20 or t.uid = auth.uid())
  order by t.rk limit 21
$$;
revoke execute on function public.w777_game_submit(integer, integer), public.w777_game_top() from public, anon;
grant execute on function public.w777_game_submit(integer, integer), public.w777_game_top() to authenticated;

-- ============================================================
-- مساعد لعبة «وصلة العقار» للزوار بلا حساب: حد يومي لكل IP (مشفّر) وللمجموع — كيستعملو غير السيرفر
-- ============================================================
create table if not exists public.w777_game_ai_hits (k text not null, day date not null default current_date, n integer not null default 0, primary key (k, day));
alter table public.w777_game_ai_hits enable row level security;
revoke all on public.w777_game_ai_hits from anon, authenticated;
create or replace function public.w777_game_ai_hit(k text, lim int, glim int) returns int language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare c int; g int;
begin
  -- حد كل IP قبل العداد العام: اللي فات الحد ديالو ما ياكلش من حصة الزوار كاملين
  insert into w777_game_ai_hits(k, day, n) values (left(w777_game_ai_hit.k, 64), current_date, 1)
  on conflict (k, day) do update set n = w777_game_ai_hits.n + 1 returning n into c;
  if c > lim then return -1; end if;
  insert into w777_game_ai_hits(k, day, n) values ('*', current_date, 1)
  on conflict (k, day) do update set n = w777_game_ai_hits.n + 1 returning n into g;
  if g > glim then return -1; end if;
  delete from w777_game_ai_hits where day < current_date - 7;
  return c;
end $$;
revoke execute on function public.w777_game_ai_hit(text, int, int) from public, anon, authenticated;

-- ============================================================
-- الوكيل الذكي ديال كل مشترك: الاسم والصورة اللي ختار (كيبانو غير عندو، فكل الأجهزة ديالو)
-- ============================================================
create table if not exists public.w777_agent_prefs (
  uid uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  name text check (name is null or char_length(name) between 1 and 40),
  photo text check (photo is null or (photo like 'data:image/%' and length(photo) < 400000)),
  face jsonb,
  updated_at timestamptz not null default now()
);
alter table public.w777_agent_prefs enable row level security;
drop policy if exists w777_agent_prefs_own on public.w777_agent_prefs;
create policy w777_agent_prefs_own on public.w777_agent_prefs for all to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
revoke all on public.w777_agent_prefs from anon;
grant select, insert, update, delete on public.w777_agent_prefs to authenticated;

-- ============================================================
-- 2026-10-29 — مراجعة شاملة: صور الستوري غير data:image (بلا روابط خارجية)
-- ============================================================
alter table public.w777_stories drop constraint if exists w777_stories_img_data;
alter table public.w777_stories add constraint w777_stories_img_data check (img is null or img like 'data:image/%') not valid;

-- الموظف ديال وكالة مشتركة: الهوية (الاسم، الهاتف، الشعار) ديال الوكالة ديالو باش العلامة المائية تكون صحيحة
create or replace function public.w777_staff_brand() returns json language sql stable security definer set search_path = public as
$$ select json_build_object('name', a.name, 'phone', a.phone, 'logo', a.logo) from w777_agencies a where a.uid = w777_staff_owner() and a.active $$;
revoke all on function public.w777_staff_brand() from public, anon;
grant execute on function public.w777_staff_brand() to authenticated;

-- ============================================================
-- 2026-10-29 — 🔐 التحقق بخطوتين (اختياري، Google Authenticator):
-- الحساب اللي فعّلو كيخصو جلسة aal2 باش يوصل للبيانات؛ الحسابات اللي ما فعّلوهش ما كيتبدل ليهم والو
-- ============================================================
create or replace function public.w777_aal_ok() returns boolean language sql stable security definer set search_path = public, auth as
$$ select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
     or not exists(select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified') $$;
revoke all on function public.w777_aal_ok() from public, anon;
grant execute on function public.w777_aal_ok() to authenticated;
create or replace function public.w777_is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from w777_admins where uid = auth.uid()) and w777_aal_ok() $$;
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname = 'public' and tablename like 'w777\_%' and rowsecurity loop
    execute format('drop policy if exists w777_mfa on public.%I', t.tablename);
    execute format('create policy w777_mfa on public.%I as restrictive for all to authenticated using ((select public.w777_aal_ok())) with check ((select public.w777_aal_ok()))', t.tablename);
  end loop;
end $$;
drop policy if exists w777_mfa on storage.objects;
create policy w777_mfa on storage.objects as restrictive for all to authenticated using ((select public.w777_aal_ok())) with check ((select public.w777_aal_ok()));

-- ============================================================
-- 2026-10-29 — ❤️ الإعجابات و💬 التعليقات على الستوري (غير للأعضاء المفعّلين)
-- ============================================================
create table if not exists public.w777_story_likes (
  story_id uuid not null references public.w777_stories(id) on delete cascade,
  uid uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (story_id, uid)
);
create table if not exists public.w777_story_comments (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.w777_stories(id) on delete cascade,
  uid uuid not null default auth.uid(),
  body text not null check (char_length(btrim(body)) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists w777_story_comments_story on public.w777_story_comments (story_id, created_at);
alter table public.w777_story_likes enable row level security;
alter table public.w777_story_comments enable row level security;
revoke all on public.w777_story_likes, public.w777_story_comments from anon;
grant select, insert, delete on public.w777_story_likes, public.w777_story_comments to authenticated;
drop policy if exists w777_sl_sel on public.w777_story_likes;
create policy w777_sl_sel on public.w777_story_likes for select to authenticated using ((select w777_can_use()));
drop policy if exists w777_sl_ins on public.w777_story_likes;
create policy w777_sl_ins on public.w777_story_likes for insert to authenticated with check (uid = (select auth.uid()) and (select w777_can_use()) and exists (select 1 from public.w777_stories s where s.id = story_id and s.expires_at > now()));
drop policy if exists w777_sl_del on public.w777_story_likes;
create policy w777_sl_del on public.w777_story_likes for delete to authenticated using (uid = (select auth.uid()));
drop policy if exists w777_sc_sel on public.w777_story_comments;
create policy w777_sc_sel on public.w777_story_comments for select to authenticated using ((select w777_can_use()));
drop policy if exists w777_sc_ins on public.w777_story_comments;
create policy w777_sc_ins on public.w777_story_comments for insert to authenticated with check (uid = (select auth.uid()) and (select w777_can_use()) and exists (select 1 from public.w777_stories s where s.id = story_id and s.expires_at > now()));
-- كيحذف التعليق: مولاه، مول الستوري، ولا المدير
drop policy if exists w777_sc_del on public.w777_story_comments;
create policy w777_sc_del on public.w777_story_comments for delete to authenticated using (uid = (select auth.uid()) or (select w777_is_admin()) or exists (select 1 from public.w777_stories s where s.id = story_id and s.owner = (select auth.uid())));
-- الوقت من الخادم + حد 20 تعليق لكل عضو فكل ستوري (ضد الإزعاج)
create or replace function public.w777_story_comment_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if (select count(*) from public.w777_story_comments where story_id = new.story_id and uid = new.uid) >= 20 then
    raise exception 'وصلتي للحد ديال التعليقات على هاد الستوري';
  end if;
  new.created_at := now(); new.body := btrim(new.body);
  return new;
end $$;
revoke execute on function public.w777_story_comment_guard() from public, anon, authenticated;
drop trigger if exists w777_story_comment_guard on public.w777_story_comments;
create trigger w777_story_comment_guard before insert on public.w777_story_comments for each row execute function public.w777_story_comment_guard();
drop policy if exists w777_mfa on public.w777_story_likes;
create policy w777_mfa on public.w777_story_likes as restrictive for all to authenticated using ((select public.w777_aal_ok())) with check ((select public.w777_aal_ok()));
drop policy if exists w777_mfa on public.w777_story_comments;
create policy w777_mfa on public.w777_story_comments as restrictive for all to authenticated using ((select public.w777_aal_ok())) with check ((select public.w777_aal_ok()));

-- إشعارات الستوري: صاحب الستوري كيتوصل بالإعجابات والتعاليق (الدالة w777-push كتتأكد من المول وما كتصيفطش ليه على راسو)
drop trigger if exists w777_push_story_like on public.w777_story_likes;
create trigger w777_push_story_like after insert on public.w777_story_likes for each row execute function public.w777_push_hook('story_like');
drop trigger if exists w777_push_story_cm on public.w777_story_comments;
create trigger w777_push_story_cm after insert on public.w777_story_comments for each row execute function public.w777_push_hook('story_cm');

-- ============================================================
-- عرض 777 (2026-11): عدد المشتركين بلا حد، والترتيب ديال التسجيل (نهار الموافقة على القانون) كيحدد الامتياز:
-- 7 الأوائل مجاني مدى الحياة · 70 اللي موراهم -50% مدى الحياة · 700 اللي موراهم -25% مدى الحياة · الباقي -25% لمدة 4 سنين
-- 70 وكالة الأولى خارج المغرب مجاني مدى الحياة · الجميع 6 أشهر مجانية. الترتيب لكل فئة (والوكالات: داخل/خارج المغرب بوحدهم)
-- ============================================================
alter table public.w777_agencies add column if not exists seat_no int;   -- رقم التسجيل فالفئة (كيعطيه الخادم، ما كيتبدلش)
alter table public.w777_agencies add column if not exists seat_zone text; -- ma / out
-- الأعضاء اللي وافقو قبل: ترتيب حسب تاريخ الموافقة
with r as (select uid, case when kind = 'agency' and coalesce(country, 'المغرب') <> 'المغرب' then 'out' else 'ma' end z,
  row_number() over (partition by kind, case when kind = 'agency' and coalesce(country, 'المغرب') <> 'المغرب' then 'out' else 'ma' end order by terms_at, code) n
  from public.w777_agencies where terms_at is not null and seat_no is null)
update public.w777_agencies a set seat_no = r.n, seat_zone = r.z from r where a.uid = r.uid;
create or replace function public.w777_seat_no() returns trigger language plpgsql security definer set search_path = public as $$
declare z text;
begin
  if new.terms_at is not null and new.seat_no is null then
    z := case when new.kind = 'agency' and coalesce(new.country, 'المغرب') <> 'المغرب' then 'out' else 'ma' end;
    perform pg_advisory_xact_lock(hashtext('w777_seat_' || new.kind || z));
    new.seat_zone := z;
    new.seat_no := coalesce((select max(seat_no) from w777_agencies where kind = new.kind and seat_zone = z), 0) + 1;
  end if;
  return new;
end $$;
revoke execute on function public.w777_seat_no() from public, anon, authenticated;
-- كيدور من بعد w777_ag_guard (الترتيب بالأبجدية): المشترك ما يقدرش يبدل الرقم بيدو
drop trigger if exists w777_seat_no on public.w777_agencies;
create trigger w777_seat_no before update on public.w777_agencies for each row execute function public.w777_seat_no();
create or replace function public.w777_seat_lock() returns trigger language plpgsql security definer set search_path = public as $$
begin if not w777_is_admin() then new.seat_no := old.seat_no; new.seat_zone := old.seat_zone; end if; return new; end $$;
revoke execute on function public.w777_seat_lock() from public, anon, authenticated;
drop trigger if exists w777_seat_lock on public.w777_agencies;
create trigger w777_seat_lock before update on public.w777_agencies for each row execute function public.w777_seat_lock();
-- عداد عمومي لصفحة «انضم» (join.html): شحال تسجّل فكل فئة — أرقام فقط، بلا حتى معلومة شخصية
create or replace function public.w777_offer_counts() returns json language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('kind', kind, 'zone', seat_zone, 'n', n)), '[]'::json)
  from (select kind, seat_zone, count(*)::int n from w777_agencies where seat_no is not null group by kind, seat_zone) t $$;
revoke execute on function public.w777_offer_counts() from public;
grant execute on function public.w777_offer_counts() to anon, authenticated;
-- الحماية (2026-11): المشترك ما يقدرش يبدل حسابو من «المغرب» لـ«خارج المغرب» (ولا العكس) — باش ما ياخدش امتياز 70 وكالة خارج المغرب بلا حق.
-- بين دول الخارج (خارج المغرب ← فرنسا…) عادي. التبديل بين المغرب والخارج كيديرو غير المدير.
create or replace function public.w777_seat_lock() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then
    new.seat_no := old.seat_no; new.seat_zone := old.seat_zone;
    if (coalesce(old.country, 'المغرب') = 'المغرب') <> (coalesce(new.country, 'المغرب') = 'المغرب') then new.country := old.country; end if;
  end if;
  return new;
end $$;
revoke execute on function public.w777_seat_lock() from public, anon, authenticated;

-- v162: صورة واسم الوكيل لجميع المشتركين (حتى اللي ما عندهمش الحق يقراو إعدادات الوكيل)
-- + ai_enabled: بلا هاد المعلومة المشترك كان كيسمع صوت الجهاز (كيقرا الدارجة بالفصحى) بلاصة الصوت الطبيعي
drop function if exists public.w777_agent_face();
create function public.w777_agent_face() returns table(name text, photo text, face jsonb, ai_enabled boolean, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.name, c.photo, to_jsonb(c.face), c.ai_enabled, c.updated_at from w777_agent_config c where c.id = 1 $$;
revoke all on function public.w777_agent_face() from public;
grant execute on function public.w777_agent_face() to authenticated;

-- ============================================================
-- v169 (2026-11): التسجيل بالإيميل (كود 6 أرقام فكل دخول) + إيقاف كامل ملي تسالي المدة المجانية ولا الاشتراك
-- المدير بوحدو كيتحكم فالتواريخ: trial_until (نهاية المدة المجانية) و sub_until (الاشتراك خالص حتى)
-- ============================================================
alter table public.w777_agencies add column if not exists trial_until date;   -- كيبدلو غير المدير (فارغ = 6 أشهر من الموافقة على القانون)
alter table public.w777_agencies add column if not exists self_signup boolean not null default false; -- تسجّل بوحدو بالإيميل

-- العضو ما يقدرش يبدل تاريخ المدة المجانية ولا علامة التسجيل الذاتي
create or replace function public.w777_ag_dates() returns trigger language plpgsql security definer set search_path = public as $$
begin if auth.uid() is not null and not w777_is_admin() then new.trial_until := old.trial_until; new.self_signup := old.self_signup; end if; return new; end $$;
revoke execute on function public.w777_ag_dates() from public, anon, authenticated;
drop trigger if exists w777_ag_dates on public.w777_agencies;
create trigger w777_ag_dates before update on public.w777_agencies for each row execute function public.w777_ag_dates();

-- واش الحساب مازال مفتوح؟ (نفس الحساب ديال التطبيق: subInfo)
-- مازال ما وافقش على القانون (المدة ما بداتش) · مجاني مدى الحياة (7 الأوائل / 70 وكالة خارج المغرب) · خالص · ولا مازال فالمدة المجانية
create or replace function public.w777_sub_ok(a public.w777_agencies) returns boolean language sql stable security definer set search_path = public as $$
  select a.terms_at is null
    or (a.seat_zone = 'ma' and a.seat_no <= 7) or (a.seat_zone = 'out' and a.seat_no <= 70)
    or (a.sub_until is not null and a.sub_until >= current_date)
    or coalesce(a.trial_until, (a.terms_at + interval '6 months')::date) >= current_date $$;
revoke execute on function public.w777_sub_ok(public.w777_agencies) from public, anon;
grant execute on function public.w777_sub_ok(public.w777_agencies) to authenticated;

create or replace function public.w777_can_use() returns boolean language sql stable security definer set search_path = public as
$$ select w777_is_admin() or exists(select 1 from w777_agencies a where a.uid = auth.uid() and a.active and w777_sub_ok(a)) $$;

-- الموظف كيوقف حتى هو ملي يتوقف المكتب ديالو (المكتب ديال المدير ما عندوش سطر فـ w777_agencies)
create or replace function public.w777_staff_owner() returns uuid language sql stable security definer set search_path = public as
$$ select s.owner from w777_staff s where s.uid = auth.uid() and s.active
     and coalesce((select a.active and w777_sub_ok(a) from w777_agencies a where a.uid = s.owner), true) $$;

-- الحساب موقوف؟ (عضو ولا موظف ديال عضو اللي سالات المدة ديالو ولا توقف) — كيمنع حتى المزامنة ديال البيانات الخاصة
create or replace function public.w777_not_stopped() returns boolean language sql stable security definer set search_path = public as $$
  select w777_is_admin() or not exists (
    select 1 from w777_agencies a
    where (a.uid = auth.uid() or a.uid = (select s.owner from w777_staff s where s.uid = auth.uid()))
      and not (a.active and w777_sub_ok(a))) $$;
revoke execute on function public.w777_not_stopped() from public, anon;
grant execute on function public.w777_not_stopped() to authenticated;
drop policy if exists w777_stop on public.w777_records;
create policy w777_stop on public.w777_records as restrictive for all to authenticated
  using ((select public.w777_not_stopped())) with check ((select public.w777_not_stopped()));

-- حالة الحساب ديالي (للتطبيق: الشاشة ديال «الحساب موقوف»)
create or replace function public.w777_my_status() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'admin', w777_is_admin(),
    'staff', exists(select 1 from w777_staff s where s.uid = auth.uid()),
    'member', exists(select 1 from w777_agencies a where a.uid = auth.uid()),
    'ok', w777_not_stopped(),
    'email', (select u.email from auth.users u where u.id = auth.uid())) $$;
revoke execute on function public.w777_my_status() from public, anon;
grant execute on function public.w777_my_status() to authenticated;

-- ✍️ التسجيل الذاتي: من بعد ما يأكد الإيميل بالكود، العضو كيعمر بطاقتو وكيوافق على القانون ← كيتصاوب الحساب فالحين
-- (الرمز كيكمل من آخر رقم فالفئة، والمقعد ديال عرض 777 كيتعطى بتاريخ الموافقة)
create or replace function public.w777_register(p_kind text, p_name text, p_phone text, p_city text, p_country text) returns json
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); em text; pre text; n int; c text;
begin
  if me is null then raise exception 'auth'; end if;
  select u.email into em from auth.users u where u.id = me and u.email_confirmed_at is not null;
  if em is null or em like '%@alwasset777.ma' then raise exception 'email'; end if;
  if exists(select 1 from w777_agencies where uid = me) then raise exception 'exists'; end if;
  if exists(select 1 from w777_staff where uid = me) or exists(select 1 from w777_admins where uid = me) then raise exception 'role'; end if;
  pre := case p_kind when 'agency' then '' when 'broker' then 'W' when 'contractor' then 'B' when 'finishing' then 'F'
                     when 'investor' then 'I' when 'notary' then 'N' when 'association' then 'J' when 'member' then 'U' end;
  if pre is null then raise exception 'kind'; end if;
  p_name := left(btrim(coalesce(p_name, '')), 80);
  if length(p_name) < 2 then raise exception 'name'; end if;
  p_phone := nullif(left(regexp_replace(coalesce(p_phone, ''), '[^0-9+ ]', '', 'g'), 20), '');
  if p_phone is null or length(regexp_replace(p_phone, '\D', '', 'g')) < 9 then raise exception 'phone'; end if;
  p_city := nullif(left(btrim(coalesce(p_city, '')), 60), '');
  p_country := coalesce(nullif(left(btrim(coalesce(p_country, '')), 60), ''), 'المغرب');
  perform pg_advisory_xact_lock(hashtext('w777_code_' || p_kind));
  select coalesce(max(nullif(regexp_replace(code, '\D', '', 'g'), '')::int), 0) + 1 into n from w777_agencies where kind = p_kind;
  c := pre || lpad(n::text, 3, '0');
  insert into w777_agencies (uid, code, name, phone, email, kind, city, country, active, self_signup)
    values (me, c, p_name, p_phone, em, p_kind, p_city, p_country, true, true);
  -- الموافقة على القانون (بتاريخ السيرفر) ← المقعد ديال عرض 777 + بداية 6 أشهر مجانية
  update w777_agencies set terms_at = now() where uid = me;
  return (select json_build_object('code', a.code, 'seat_no', a.seat_no, 'seat_zone', a.seat_zone, 'terms_at', a.terms_at) from w777_agencies a where a.uid = me);
end $$;
revoke execute on function public.w777_register(text, text, text, text, text) from public, anon;
grant execute on function public.w777_register(text, text, text, text, text) to authenticated;

-- v176: عرض 777 خارج المغرب ولا بنفس الدرجات (7 الأوائل مجاني مدى الحياة، 70 -50%، 700 -25%) بلاصة «70 مجاني»
create or replace function public.w777_sub_ok(a public.w777_agencies) returns boolean language sql stable security definer set search_path = public as $$
  select a.terms_at is null
    or (a.seat_no is not null and a.seat_no <= 7)
    or (a.sub_until is not null and a.sub_until >= current_date)
    or coalesce(a.trial_until, (a.terms_at + interval '6 months')::date) >= current_date $$;
revoke execute on function public.w777_sub_ok(public.w777_agencies) from public, anon;
grant execute on function public.w777_sub_ok(public.w777_agencies) to authenticated;

-- v177: 🎓 تقدم الأكاديمية فالسحابة (ما كيضيعش ملي كيتبدل الجهاز) — كل واحد كيكتب ديالو،
-- المدير كيشوف الكل، وصاحب الوكالة كيشوف الفريق ديالو (w777_staff)
create table if not exists public.w777_academy (
  uid uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  progress jsonb not null default '{}'::jsonb check (pg_column_size(progress) < 40000),
  passed int not null default 0 check (passed between 0 and 7),
  avg numeric(4,3) not null default 0 check (avg between 0 and 1),
  cert_no text check (cert_no is null or char_length(cert_no) <= 40),
  cert_name text check (cert_name is null or char_length(cert_name) <= 80),
  updated_at timestamptz not null default now()
);
alter table public.w777_academy enable row level security;
drop policy if exists w777_ac_sel on public.w777_academy;
create policy w777_ac_sel on public.w777_academy for select to authenticated using (
  uid = auth.uid() or w777_is_admin() or exists (select 1 from w777_staff s where s.uid = w777_academy.uid and s.owner = auth.uid()));
drop policy if exists w777_ac_ins on public.w777_academy;
create policy w777_ac_ins on public.w777_academy for insert to authenticated with check (uid = auth.uid());
drop policy if exists w777_ac_upd on public.w777_academy;
create policy w777_ac_upd on public.w777_academy for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
revoke all on public.w777_academy from anon, public;
grant select, insert, update on public.w777_academy to authenticated;

-- ============================================================
-- v181: لوحة الشهادات — كل مشترك كيشوف شهادات اللي نجحو (الاسم، الرقم، التاريخ، المعدل فقط، بلا التقدم)
-- التحميل/الطبع غير لصاحب الشهادة وللمدير (فالواجهة). المدير يقدر يخبّي شهادة (w777_cert_hidden).
-- ============================================================
create table if not exists public.w777_cert_hidden (
  cert_no text primary key check (char_length(cert_no) <= 40),
  hidden_at timestamptz not null default now()
);
alter table public.w777_cert_hidden enable row level security;
drop policy if exists w777_ch_admin on public.w777_cert_hidden;
create policy w777_ch_admin on public.w777_cert_hidden for all to authenticated using (w777_is_admin()) with check (w777_is_admin());
revoke all on public.w777_cert_hidden from anon, public;
grant select, insert, delete on public.w777_cert_hidden to authenticated;

create or replace function public.w777_certs()
returns table (cert_no text, cert_name text, cert_date bigint, avg numeric, mine boolean, hidden boolean)
language sql stable security definer set search_path = public as $$
  select a.cert_no, a.cert_name,
         case when (a.progress->'cert'->>'date') ~ '^\d{10,14}(\.\d+)?$' then (a.progress->'cert'->>'date')::numeric::bigint end,
         a.avg, a.uid = auth.uid(), h.cert_no is not null
  from w777_academy a left join w777_cert_hidden h on h.cert_no = a.cert_no
  where auth.uid() is not null and a.passed >= 7 and a.cert_no is not null and coalesce(a.cert_name, '') <> ''
    and (h.cert_no is null or w777_is_admin() or a.uid = auth.uid())
  order by 3 desc nulls last
  limit 1000
$$;
revoke all on function public.w777_certs() from public, anon;
grant execute on function public.w777_certs() to authenticated;

-- ============================================================
-- v182: التحقق العمومي من الشهادة + شارة «متكوّن معتمد» + خبر «مبروك» أوتوماتيكي
-- ============================================================
-- التحقق برقم الشهادة كامل (حتى الزوار، بلا لائحة): الاسم، التاريخ، المعدل فقط
create or replace function public.w777_cert_check(no text)
returns table (cert_no text, cert_name text, cert_date bigint, avg numeric)
language sql stable security definer set search_path = public as $$
  select a.cert_no, a.cert_name,
         case when (a.progress->'cert'->>'date') ~ '^\d{10,14}(\.\d+)?$' then (a.progress->'cert'->>'date')::numeric::bigint end,
         a.avg
  from w777_academy a
  where char_length(coalesce(no, '')) between 8 and 40 and a.cert_no = upper(btrim(no))
    and a.passed >= 7 and coalesce(a.cert_name, '') <> ''
    and not exists (select 1 from w777_cert_hidden h where h.cert_no = a.cert_no)
  limit 1
$$;
revoke all on function public.w777_cert_check(text) from public;
grant execute on function public.w777_cert_check(text) to anon, authenticated;

-- اللي عندهم الشهادة (للشارة فالدليل) — للمسجلين فقط
create or replace function public.w777_cert_uids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select a.uid from w777_academy a
  where auth.uid() is not null and a.passed >= 7 and a.cert_no is not null and coalesce(a.cert_name, '') <> ''
    and not exists (select 1 from w777_cert_hidden h where h.cert_no = a.cert_no)
$$;
revoke all on function public.w777_cert_uids() from public, anon;
grant execute on function public.w777_cert_uids() to authenticated;

-- خبر «مبروك» كيتكتب من القاعدة (ماشي من التيليفون)، وكيتمسح ملي المدير يخبّي الشهادة
create or replace function public.w777_cert_news_row(p_no text, p_name text)
returns void language sql security definer set search_path = public as $$
  insert into w777_news (title, summary, url, source, scope, lang, published)
  values ('🎓 شهادة جديدة: ' || left(p_name, 80) || ' — الوكيل العقاري المحترف',
          'مبروك! إتمام برنامج «من مندوب عقاري إلى صاحب وكالة» (7 وحدات · 42 درساً) والنجاح فجميع الاختبارات. رقم الشهادة: ' || p_no || ' — اضغط باش تتحقق منها.',
          'https://alwasset777-ai.github.io/alwasset777/bureau/verify.html?no=' || p_no, 'أكاديمية الوسيط', 'ma', 'ar', current_date)
  on conflict (url) do nothing
$$;
revoke all on function public.w777_cert_news_row(text, text) from public, anon, authenticated;

create or replace function public.w777_cert_news()
returns trigger language plpgsql security definer set search_path = public as $$
declare base constant text := 'https://alwasset777-ai.github.io/alwasset777/bureau/verify.html?no=';
begin
  if tg_table_name = 'w777_academy' then
    if tg_op = 'UPDATE' and old.cert_no is not null and old.cert_no is distinct from new.cert_no then
      delete from w777_news where url = base || old.cert_no;
    end if;
    if new.passed >= 7 and new.cert_no is not null and coalesce(new.cert_name, '') <> ''
       and (tg_op = 'INSERT' or old.cert_no is distinct from new.cert_no or old.passed < 7)
       and not exists (select 1 from w777_cert_hidden h where h.cert_no = new.cert_no) then
      perform w777_cert_news_row(new.cert_no, new.cert_name);
    end if;
    return new;
  elsif tg_op = 'INSERT' then
    delete from w777_news where url = base || new.cert_no;
    return new;
  else
    perform w777_cert_news_row(a.cert_no, a.cert_name) from w777_academy a
      where a.cert_no = old.cert_no and a.passed >= 7 and coalesce(a.cert_name, '') <> '';
    return old;
  end if;
end $$;
revoke all on function public.w777_cert_news() from public, anon, authenticated;
drop trigger if exists w777_cert_news_ac on public.w777_academy;
create trigger w777_cert_news_ac after insert or update of cert_no, cert_name, passed on public.w777_academy
  for each row execute function public.w777_cert_news();
drop trigger if exists w777_cert_news_hd on public.w777_cert_hidden;
create trigger w777_cert_news_hd after insert or delete on public.w777_cert_hidden
  for each row execute function public.w777_cert_news();

-- ============ v193: عدّاد مشاركات الملفات والصفحة العمومية «تعرّف على التطبيق» ============
-- غير النوع والطريقة واللغة والتاريخ: بلا اسم، بلا IP، بلا حساب
create table if not exists public.w777_shares (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('malaf', 'malaf_fr', 'dalil', 'page')),
  via text not null default 'other' check (via in ('file', 'link', 'wa', 'view', 'other')),
  lang text check (lang is null or lang in ('ar', 'fr')),
  at timestamptz not null default now()
);
create index if not exists w777_shares_at on public.w777_shares (at);
alter table public.w777_shares enable row level security;
revoke all on public.w777_shares from public, anon, authenticated;

-- زيادة عدّة (للجميع، حتى الزوار) — بسقف باش ما يتعمرش بالكذب
create or replace function public.w777_share_log(p_kind text, p_via text default 'other', p_lang text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('malaf', 'malaf_fr', 'dalil', 'page') then return; end if;
  if p_via is null or p_via not in ('file', 'link', 'wa', 'view', 'other') then p_via := 'other'; end if;
  if p_lang is not null and p_lang not in ('ar', 'fr') then p_lang := null; end if;
  if (select count(*) from w777_shares where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into w777_shares (kind, via, lang) values (p_kind, p_via, p_lang);
end $$;
revoke all on function public.w777_share_log(text, text, text) from public;
grant execute on function public.w777_share_log(text, text, text) to anon, authenticated;

-- الأرقام: غير للمدير
create or replace function public.w777_share_stats()
returns table (kind text, via text, d7 bigint, d30 bigint, total bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return query select s.kind, s.via,
    count(*) filter (where s.at > now() - interval '7 days'),
    count(*) filter (where s.at > now() - interval '30 days'),
    count(*)
  from w777_shares s group by s.kind, s.via order by s.kind, s.via;
end $$;
revoke all on function public.w777_share_stats() from public, anon;
grant execute on function public.w777_share_stats() to authenticated;

-- ============ v194: رابط خاص لكل مشترك (decouvrir.html?ref=CODE) + ضغطات «سجّل» ============
alter table public.w777_shares add column if not exists ref text;
alter table public.w777_shares drop constraint if exists w777_shares_ref_check;
alter table public.w777_shares add constraint w777_shares_ref_check check (ref is null or ref ~ '^[A-Za-z0-9_-]{1,24}$');
alter table public.w777_shares drop constraint if exists w777_shares_via_check;
alter table public.w777_shares add constraint w777_shares_via_check check (via in ('file', 'link', 'wa', 'view', 'join', 'other'));
create index if not exists w777_shares_ref on public.w777_shares (ref) where ref is not null;

drop function if exists public.w777_share_log(text, text, text);
create or replace function public.w777_share_log(p_kind text, p_via text default 'other', p_lang text default null, p_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('malaf', 'malaf_fr', 'dalil', 'page') then return; end if;
  if p_via is null or p_via not in ('file', 'link', 'wa', 'view', 'join', 'other') then p_via := 'other'; end if;
  if p_lang is not null and p_lang not in ('ar', 'fr') then p_lang := null; end if;
  if p_ref is not null and p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then p_ref := null; end if;
  if (select count(*) from w777_shares where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into w777_shares (kind, via, lang, ref) values (p_kind, p_via, p_lang, p_ref);
end $$;
revoke all on function public.w777_share_log(text, text, text, text) from public;
grant execute on function public.w777_share_log(text, text, text, text) to anon, authenticated;

-- أكثر المشتركين جلباً للزيارات (للمدير فقط): الكود ← الاسم من w777_agencies
create or replace function public.w777_share_refs()
returns table (ref text, name text, kind text, views bigint, joins bigint, d30 bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return query select s.ref, max(a.name), max(a.kind),
    count(*) filter (where s.via = 'view'), count(*) filter (where s.via = 'join'),
    count(*) filter (where s.at > now() - interval '30 days')
  from w777_shares s left join w777_agencies a on a.code = s.ref
  where s.ref is not null group by s.ref
  order by count(*) filter (where s.via = 'join') desc, count(*) filter (where s.via = 'view') desc limit 50;
end $$;
revoke all on function public.w777_share_refs() from public, anon;
grant execute on function public.w777_share_refs() to authenticated;

-- ============ v195: ربط التسجيل بالرابط الخاص + أرقام الشهر (شهادة الشكر) ============
alter table public.w777_agencies add column if not exists referred_by text;
alter table public.w777_agencies add column if not exists ref_at timestamptz;
create index if not exists w777_agencies_ref on public.w777_agencies (referred_by) where referred_by is not null;

-- الحماية: «شكون جابو» ما كيتبدلش من بعد (غير عبر w777_set_referrer مرة وحدة، ولا المدير)
create or replace function public.w777_ag_ref_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('w777.ref_ok', true), '') = '1' or w777_is_admin() then return new; end if;
  if tg_op = 'INSERT' then new.referred_by := null; new.ref_at := null;
  else new.referred_by := old.referred_by; new.ref_at := old.ref_at; end if;
  return new;
end $$;
revoke all on function public.w777_ag_ref_guard() from public, anon, authenticated;
drop trigger if exists w777_ag_ref_guard on public.w777_agencies;
create trigger w777_ag_ref_guard before insert or update of referred_by, ref_at on public.w777_agencies
  for each row execute function public.w777_ag_ref_guard();

-- المسجّل الجديد (خلال يومين من التسجيل) كيسجل شكون جابو — مرة وحدة، والكود خاصو يكون ديال مشترك آخر
create or replace function public.w777_set_referrer(p_ref text)
returns boolean language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); mine text;
begin
  if me is null or p_ref is null or p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then return false; end if;
  select code into mine from w777_agencies where uid = me and referred_by is null and created_at > now() - interval '2 days';
  if mine is null or mine = p_ref then return false; end if;
  if not exists (select 1 from w777_agencies where code = p_ref and uid <> me) then return false; end if;
  perform set_config('w777.ref_ok', '1', true);
  update w777_agencies set referred_by = p_ref, ref_at = now() where uid = me;
  perform set_config('w777.ref_ok', '', true);
  return true;
end $$;
revoke all on function public.w777_set_referrer(text) from public, anon;
grant execute on function public.w777_set_referrer(text) to authenticated;

-- الروابط الخاصة: الزيارات، ضغطات «سجّل» والتسجيلات الحقيقية — كاملين ولا لشهر معيّن (للمدير فقط)
drop function if exists public.w777_share_refs();
create or replace function public.w777_share_refs(p_month date default null)
returns table (ref text, name text, kind text, views bigint, joins bigint, signups bigint)
language plpgsql stable security definer set search_path = public as $$
declare m0 timestamptz := case when p_month is null then null else date_trunc('month', p_month::timestamp) end;
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return query
  with s as (select x.ref r, count(*) filter (where x.via = 'view') v, count(*) filter (where x.via = 'join') j from w777_shares x
             where x.ref is not null and (m0 is null or (x.at >= m0 and x.at < m0 + interval '1 month')) group by x.ref),
       g as (select a.referred_by r, count(*) n from w777_agencies a
             where a.referred_by is not null and (m0 is null or (a.ref_at >= m0 and a.ref_at < m0 + interval '1 month')) group by a.referred_by),
       k as (select s.r from s union select g.r from g)
  select k.r, ag.name, ag.kind, coalesce(s.v, 0)::bigint, coalesce(s.j, 0)::bigint, coalesce(g.n, 0)::bigint
  from k left join s on s.r = k.r left join g on g.r = k.r left join w777_agencies ag on ag.code = k.r
  order by coalesce(g.n, 0) desc, coalesce(s.j, 0) desc, coalesce(s.v, 0) desc limit 50;
end $$;
revoke all on function public.w777_share_refs(date) from public, anon;
grant execute on function public.w777_share_refs(date) to authenticated;

-- ============================================================
-- v197: 🎁 مكافأة الروابط — كل 5 تسجيلات حقيقية (5، 10، 15…) = شهر مجاني، غير بموافقة المدير
-- ============================================================
create table if not exists public.w777_ref_rewards (
  id bigserial primary key,
  ref text not null check (ref ~ '^[A-Za-z0-9_-]{1,24}$'),
  milestone int not null check (milestone > 0 and milestone % 5 = 0),
  status text not null default 'pending' check (status in ('pending', 'granted', 'rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  new_until date,
  unique (ref, milestone)
);
alter table public.w777_ref_rewards enable row level security;   -- بلا سياسات: حتى واحد ما يقرا/يكتب مباشرة (غير الدوال)
revoke all on public.w777_ref_rewards from public, anon, authenticated;

-- التسجيل بالرابط: كنزيدو مكافأة كتسنى الموافقة ملي يوصل العدد لمضاعف ديال 5
create or replace function public.w777_set_referrer(p_ref text)
returns boolean language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); mine text; n int;
begin
  if me is null or p_ref is null or p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then return false; end if;
  select code into mine from w777_agencies where uid = me and referred_by is null and created_at > now() - interval '2 days';
  if mine is null or mine = p_ref then return false; end if;
  if not exists (select 1 from w777_agencies where code = p_ref and uid <> me) then return false; end if;
  perform set_config('w777.ref_ok', '1', true);
  update w777_agencies set referred_by = p_ref, ref_at = now() where uid = me;
  perform set_config('w777.ref_ok', '', true);
  select count(*) into n from w777_agencies where referred_by = p_ref;
  if n > 0 and n % 5 = 0 then
    insert into w777_ref_rewards (ref, milestone) values (p_ref, n) on conflict (ref, milestone) do nothing;
  end if;
  return true;
end $$;
revoke all on function public.w777_set_referrer(text) from public, anon;
grant execute on function public.w777_set_referrer(text) to authenticated;

-- للمدير: المكافآت (اللي كتسنى أولاً) مع الاسم والهاتف ونهاية الاشتراك
create or replace function public.w777_rewards_list()
returns table (id bigint, ref text, milestone int, status text, created_at timestamptz, decided_at timestamptz, new_until date,
               name text, phone text, sub_until date, trial_until date, terms_at timestamptz, signups bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return query
  select r.id, r.ref, r.milestone, r.status, r.created_at, r.decided_at, r.new_until, a.name, a.phone, a.sub_until, a.trial_until, a.terms_at,
         (select count(*) from w777_agencies b where b.referred_by = r.ref)
  from w777_ref_rewards r left join w777_agencies a on a.code = r.ref
  order by (r.status = 'pending') desc, r.created_at desc limit 100;
end $$;
revoke all on function public.w777_rewards_list() from public, anon;
grant execute on function public.w777_rewards_list() to authenticated;

-- للمدير: ✅ زيد شهر (من آخر نهاية: الخالص، المجاني ولا اليوم) ولا ✖ رفض — مرة وحدة
create or replace function public.w777_reward_decide(p_id bigint, p_ok boolean)
returns date language plpgsql security definer set search_path = public as $$
declare r w777_ref_rewards; a w777_agencies; base date; nu date;
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  select * into r from w777_ref_rewards where id = p_id and status = 'pending' for update;
  if not found then raise exception 'not pending'; end if;
  if not coalesce(p_ok, false) then
    update w777_ref_rewards set status = 'rejected', decided_at = now() where id = p_id; return null;
  end if;
  select * into a from w777_agencies where code = r.ref for update;
  if not found then raise exception 'no agency'; end if;
  base := greatest(coalesce(a.sub_until, current_date), coalesce(a.trial_until, (coalesce(a.terms_at, now()) + interval '6 months')::date), current_date);
  nu := (base + interval '1 month')::date;
  update w777_agencies set sub_until = nu where uid = a.uid;
  update w777_ref_rewards set status = 'granted', decided_at = now(), new_until = nu where id = p_id;
  return nu;
end $$;
revoke all on function public.w777_reward_decide(bigint, boolean) from public, anon;
grant execute on function public.w777_reward_decide(bigint, boolean) to authenticated;

-- للمشترك: شحال جاب ديال التسجيلات وشحال من مكافأة تعطات ليه (غير ديالو)
create or replace function public.w777_my_refs()
returns table (signups bigint, granted bigint, pending bigint)
language sql stable security definer set search_path = public as $$
  select (select count(*) from w777_agencies b where b.referred_by = a.code),
         (select count(*) from w777_ref_rewards r where r.ref = a.code and r.status = 'granted'),
         (select count(*) from w777_ref_rewards r where r.ref = a.code and r.status = 'pending')
  from w777_agencies a where a.uid = auth.uid() and a.code is not null limit 1 $$;
revoke all on function public.w777_my_refs() from public, anon;
grant execute on function public.w777_my_refs() to authenticated;

-- ============================================================
-- v205: 💳 طرق دفع الاشتراك (تحويل بنكي + وكالات تحويل الأموال) + وصل الأداء من التطبيق ← موافقة المدير
-- ============================================================
create table if not exists public.w777_pay_info (
  id int primary key default 1 check (id = 1),
  bank_name text check (length(bank_name) <= 80), bank_holder text check (length(bank_holder) <= 80), rib text check (length(rib) <= 40),
  mt_name text check (length(mt_name) <= 80), mt_city text check (length(mt_city) <= 60), mt_phone text check (length(mt_phone) <= 30),
  note text check (length(note) <= 400), updated_at timestamptz not null default now());
insert into public.w777_pay_info (id) values (1) on conflict (id) do nothing;
alter table public.w777_pay_info enable row level security;
revoke all on public.w777_pay_info from anon;
grant select, update on public.w777_pay_info to authenticated;
drop policy if exists w777_payinfo_sel on public.w777_pay_info;
create policy w777_payinfo_sel on public.w777_pay_info for select to authenticated using (true);
drop policy if exists w777_payinfo_upd on public.w777_pay_info;
create policy w777_payinfo_upd on public.w777_pay_info for update to authenticated using (w777_is_admin()) with check (w777_is_admin());

create table if not exists public.w777_payments (
  id bigserial primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  method text not null check (method in ('bank', 'transfer')),
  amount numeric not null check (amount > 0 and amount < 100000),
  ref text check (length(ref) <= 80),
  proof text not null check (length(proof) <= 200),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(), decided_at timestamptz, new_until date);
alter table public.w777_payments enable row level security;
revoke all on public.w777_payments from anon;
grant select on public.w777_payments to authenticated;
drop policy if exists w777_pay_sel on public.w777_payments;
create policy w777_pay_sel on public.w777_payments for select to authenticated using (uid = auth.uid() or w777_is_admin());

-- الوصل: bucket خاص، كل مشترك فالدوسي ديالو (حتى إلا كان الحساب موقوف، باش يقدر يخلّص)، المدير كيشوف الكل
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-pay', 'w777-pay', false, 6291456, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists w777_pay_ins on storage.objects;
create policy w777_pay_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-pay' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_payf_sel on storage.objects;
create policy w777_payf_sel on storage.objects for select to authenticated
  using (bucket_id = 'w777-pay' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));
drop policy if exists w777_payf_del on storage.objects;
create policy w777_payf_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-pay' and public.w777_is_admin());

-- المشترك: «صيفطت المبلغ» (حتى 3 كتسنى فنفس الوقت)
create or replace function public.w777_pay_submit(p_method text, p_amount numeric, p_ref text, p_proof text)
returns bigint language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); nid bigint;
begin
  if me is null then raise exception 'auth'; end if;
  if not exists (select 1 from w777_agencies where uid = me) then raise exception 'no agency'; end if;
  if p_proof is null or split_part(p_proof, '/', 1) <> me::text or p_proof !~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$' then raise exception 'proof'; end if;
  if (select count(*) from w777_payments where uid = me and status = 'pending') >= 3 then raise exception 'too many'; end if;
  insert into w777_payments (uid, method, amount, ref, proof) values (me, p_method, p_amount, nullif(left(trim(coalesce(p_ref, '')), 80), ''), p_proof) returning id into nid;
  return nid;
end $$;
revoke all on function public.w777_pay_submit(text, numeric, text, text) from public, anon;
grant execute on function public.w777_pay_submit(text, numeric, text, text) to authenticated;

-- المدير: اللائحة (اللي كتسنى أولاً) مع الاسم والرمز والهاتف وتواريخ الاشتراك
create or replace function public.w777_pay_list()
returns table (id bigint, uid uuid, method text, amount numeric, ref text, proof text, status text, created_at timestamptz, decided_at timestamptz, new_until date,
               name text, code text, phone text, sub_until date, trial_until date, terms_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return query select p.id, p.uid, p.method, p.amount, p.ref, p.proof, p.status, p.created_at, p.decided_at, p.new_until,
    a.name, a.code, a.phone, a.sub_until, a.trial_until, a.terms_at
  from w777_payments p left join w777_agencies a on a.uid = p.uid
  order by (p.status = 'pending') desc, p.created_at desc limit 100;
end $$;
revoke all on function public.w777_pay_list() from public, anon;
grant execute on function public.w777_pay_list() to authenticated;

-- المدير: ✅ قبول (+12 شهر من آخر نهاية: الخالص، المجاني ولا اليوم) ولا ✖ رفض — مرة وحدة
create or replace function public.w777_pay_decide(p_id bigint, p_ok boolean, p_months int default 12)
returns date language plpgsql security definer set search_path = public as $$
declare r w777_payments; a w777_agencies; base date; nu date;
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  if p_months is null or p_months < 1 or p_months > 36 then raise exception 'months'; end if;
  select * into r from w777_payments where id = p_id and status = 'pending' for update;
  if not found then raise exception 'not pending'; end if;
  if not coalesce(p_ok, false) then
    update w777_payments set status = 'rejected', decided_at = now() where id = p_id; return null;
  end if;
  select * into a from w777_agencies where uid = r.uid for update;
  if not found then raise exception 'no agency'; end if;
  base := greatest(coalesce(a.sub_until, current_date), coalesce(a.trial_until, (coalesce(a.terms_at, now()) + interval '6 months')::date), current_date);
  nu := (base + make_interval(months => p_months))::date;
  update w777_agencies set sub_until = nu where uid = a.uid;
  update w777_payments set status = 'approved', decided_at = now(), new_until = nu where id = p_id;
  return nu;
end $$;
revoke all on function public.w777_pay_decide(bigint, boolean, int) from public, anon;
grant execute on function public.w777_pay_decide(bigint, boolean, int) to authenticated;

-- ============================================================
-- v210: 🛡️ مراجعة أمنية كاملة
-- ============================================================
-- 1) الزوار (anon) ما عندهم حتى حق كتابة مباشر فـ«الحجز الفوري» (الحجز كيدوز غير من w777_book المحروسة)
revoke insert, update, delete on public.w777_stays from anon;

-- 2) وصل الأداء: الطريقة من اللائحة والمبلغ معقول (الموافقة والمدة كيقررهم المدير فالسيرفر)
create or replace function public.w777_pay_submit(p_method text, p_amount numeric, p_ref text, p_proof text)
returns bigint language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); nid bigint;
begin
  if me is null then raise exception 'auth'; end if;
  if not exists (select 1 from w777_agencies where uid = me) then raise exception 'no agency'; end if;
  if p_method is null or p_method not in ('bank', 'transfer') then raise exception 'method'; end if;
  if p_amount is not null and (p_amount <= 0 or p_amount > 100000) then raise exception 'amount'; end if;
  if p_proof is null or split_part(p_proof, '/', 1) <> me::text or p_proof !~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$' then raise exception 'proof'; end if;
  if (select count(*) from w777_payments where uid = me and status = 'pending') >= 3 then raise exception 'too many'; end if;
  if (select count(*) from w777_payments where uid = me and created_at > now() - interval '1 day') >= 10 then raise exception 'too many'; end if;
  insert into w777_payments (uid, method, amount, ref, proof) values (me, p_method, p_amount, nullif(left(trim(coalesce(p_ref, '')), 80), ''), p_proof) returning id into nid;
  return nid;
end $$;
revoke all on function public.w777_pay_submit(text, numeric, text, text) from public, anon;
grant execute on function public.w777_pay_submit(text, numeric, text, text) to authenticated;

-- 3) مراقبة النشاط المشبوه (للمدير فقط): الدخول ديال المدير، الحسابات اللي دخلات من بزاف ديال الأماكن،
--    التسجيلات الجديدة، طلبات استرجاع كلمة السر، والحسابات اللي فاتت الحد اليومي ديال منير
create or replace function public.w777_sec_watch()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare r jsonb;
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'admin_sessions', coalesce((select jsonb_agg(x order by x.at desc) from (
        select s.created_at at, s.refreshed_at last, host(s.ip) ip, left(coalesce(s.user_agent, ''), 140) ua, s.aal::text aal
        from auth.sessions s where s.user_id in (select uid from w777_admins) order by s.created_at desc limit 15) x), '[]'::jsonb),
    'admin_ips_30d', (select count(distinct s.ip) from auth.sessions s where s.user_id in (select uid from w777_admins) and s.created_at > now() - interval '30 days'),
    'multi_ip', coalesce((select jsonb_agg(x order by x.ips desc) from (
        select s.user_id uid, coalesce(a.name, u.email) name, a.code, count(distinct s.ip) ips, count(*) sessions, max(s.created_at) last
        from auth.sessions s join auth.users u on u.id = s.user_id left join w777_agencies a on a.uid = s.user_id
        where s.created_at > now() - interval '7 days' and s.user_id not in (select uid from w777_admins)
        group by s.user_id, a.name, u.email, a.code having count(distinct s.ip) >= 4 order by count(distinct s.ip) desc limit 20) x), '[]'::jsonb),
    'signups_24h', (select count(*) from auth.users where created_at > now() - interval '24 hours'),
    'signups_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'unconfirmed', (select count(*) from auth.users where email_confirmed_at is null and created_at > now() - interval '7 days'),
    'recovery_24h', (select count(*) from auth.users where recovery_sent_at > now() - interval '24 hours'),
    'sessions_24h', (select count(*) from auth.sessions where created_at > now() - interval '24 hours'),
    'admin_mfa', (select count(*) from auth.mfa_factors f where f.user_id in (select uid from w777_admins) and f.status = 'verified'),
    'agent_limit_hits', coalesce((select jsonb_agg(x) from (
        select coalesce(a.name, '?') name, h.n from w777_agent_usage h left join w777_agencies a on a.uid = h.uid
        where h.day >= current_date - 1 and h.n >= 150 order by h.n desc limit 10) x), '[]'::jsonb),
    'at', now()) into r;
  return r;
end $$;
revoke all on function public.w777_sec_watch() from public, anon;
grant execute on function public.w777_sec_watch() to authenticated;

-- 4) طرد حساب مشبوه من كل الأجهزة (للمدير فقط): كيمسح الجلسات ← خاصو يعاود يدخل بالكود
create or replace function public.w777_kick(p_uid uuid)
returns int language plpgsql security definer set search_path = public, auth as $$
declare n int;
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  delete from auth.sessions where user_id = p_uid; get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.w777_kick(uuid) from public, anon;
grant execute on function public.w777_kick(uuid) to authenticated;

-- ============ v214: عدّاد المشاركات كيقبل حتى «الكتالوج الشامل» (v212) و«الكتالوج بالفرنسية» ============
alter table public.w777_shares drop constraint if exists w777_shares_kind_check;
alter table public.w777_shares add constraint w777_shares_kind_check check (kind in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr'));
create or replace function public.w777_share_log(p_kind text, p_via text default 'other', p_lang text default null, p_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr') then return; end if;
  if p_via is null or p_via not in ('file', 'link', 'wa', 'view', 'join', 'other') then p_via := 'other'; end if;
  if p_lang is not null and p_lang not in ('ar', 'fr') then p_lang := null; end if;
  if p_ref is not null and p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then p_ref := null; end if;
  if (select count(*) from w777_shares where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into w777_shares (kind, via, lang, ref) values (p_kind, p_via, p_lang, p_ref);
end $$;
revoke all on function public.w777_share_log(text, text, text, text) from public;
grant execute on function public.w777_share_log(text, text, text, text) to anon, authenticated;

-- ============ v215: 📅 تقرير الأسبوع للمدير (الأرقام فقط، بلا أسماء) ============
create or replace function public.w777_week_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return json_build_object(
    'signups', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'shares', (select count(*) from w777_shares where at > now() - interval '7 days' and via in ('file', 'link', 'wa', 'other')),
    'visits', (select count(*) from w777_shares where at > now() - interval '7 days' and via = 'view'),
    'joins', (select count(*) from w777_shares where at > now() - interval '7 days' and via = 'join'));
end $$;
revoke all on function public.w777_week_stats() from public, anon;
grant execute on function public.w777_week_stats() to authenticated;

-- ============ v221: 📨 دعوات المدير + كود المكتب المحجوز «WASSET» فالرابط الخاص ============
-- سجل الدعوات (الاسم، الرقم الدولي بالأرقام، الفئة، التذكيرات): المدير بوحدو كيقرا وكيكتب
create table if not exists public.w777_invites (
  id bigint generated always as identity primary key,
  kind text not null default 'agency' check (kind in ('agency', 'broker', 'contractor', 'finishing', 'investor', 'notary', 'association')),
  name text check (name is null or char_length(name) <= 80),
  phone text not null check (phone ~ '^[0-9]{8,15}$'),
  created_at timestamptz not null default now(),
  reminded_at timestamptz,
  reminders int not null default 0 check (reminders between 0 and 50)
);
create unique index if not exists w777_invites_phone on public.w777_invites (phone);
alter table public.w777_invites enable row level security;
drop policy if exists w777_invites_admin on public.w777_invites;
create policy w777_invites_admin on public.w777_invites for all to authenticated using (w777_is_admin()) with check (w777_is_admin());
revoke all on public.w777_invites from anon, public;
grant select, insert, update, delete on public.w777_invites to authenticated;

-- الرابط الخاص: «WASSET» = المكتب (الدعوات ديال المدير) — كيتقبل بلا ما يكون كود ديال مشترك، وبلا مكافأة
create or replace function public.w777_set_referrer(p_ref text)
returns boolean language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); mine text; n int;
begin
  if me is null or p_ref is null or p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then return false; end if;
  select code into mine from w777_agencies where uid = me and referred_by is null and created_at > now() - interval '2 days';
  if mine is null or mine = p_ref then return false; end if;
  if p_ref <> 'WASSET' and not exists (select 1 from w777_agencies where code = p_ref and uid <> me) then return false; end if;
  perform set_config('w777.ref_ok', '1', true);
  update w777_agencies set referred_by = p_ref, ref_at = now() where uid = me;
  perform set_config('w777.ref_ok', '', true);
  if p_ref <> 'WASSET' then
    select count(*) into n from w777_agencies where referred_by = p_ref;
    if n > 0 and n % 5 = 0 then
      insert into w777_ref_rewards (ref, milestone) values (p_ref, n) on conflict (ref, milestone) do nothing;
    end if;
  end if;
  return true;
end $$;
revoke all on function public.w777_set_referrer(text) from public, anon;
grant execute on function public.w777_set_referrer(text) to authenticated;

-- ============ v223: 🩺 أخطاء التطبيق (المراقبة اليومية) — بلا معلومات شخصية ============
create table if not exists public.w777_app_errors (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  uid uuid default auth.uid(),
  kind text not null check (kind ~ '^[a-z0-9_-]{1,24}$'),
  msg text check (msg is null or char_length(msg) <= 300),
  place text check (place is null or char_length(place) <= 80),
  ver text check (ver is null or char_length(ver) <= 12),
  ua text check (ua is null or char_length(ua) <= 60)
);
create index if not exists w777_app_errors_at on public.w777_app_errors (at desc);
alter table public.w777_app_errors enable row level security;
revoke all on public.w777_app_errors from anon, authenticated, public;

-- التسجيل (حتى الزوار، باش نشوفو حتى أخطاء شاشة الدخول): سقف 300 فالساعة للكل و20 لكل حساب، وكيتمسح من بعد 30 يوم
create or replace function public.w777_log_error(p_kind text, p_msg text, p_place text, p_ver text, p_ua text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind is null or p_kind !~ '^[a-z0-9_-]{1,24}$' then return; end if;
  if (select count(*) from w777_app_errors where at > now() - interval '1 hour') >= 300 then return; end if;
  if auth.uid() is not null and (select count(*) from w777_app_errors where uid = auth.uid() and at > now() - interval '1 hour') >= 20 then return; end if;
  insert into w777_app_errors (kind, msg, place, ver, ua) values (p_kind, left(p_msg, 300), left(p_place, 80), left(p_ver, 12), left(p_ua, 60));
  delete from w777_app_errors where at < now() - interval '30 days';
end $$;
revoke all on function public.w777_log_error(text, text, text, text, text) from public;
grant execute on function public.w777_log_error(text, text, text, text, text) to anon, authenticated;

-- المدير: ملخص الأخطاء (بلا أسماء)
create or replace function public.w777_errors_recent(p_days int default 7)
returns table (day date, kind text, msg text, place text, ver text, ua text, n bigint, last_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return query select e.at::date, e.kind, left(e.msg, 160), e.place, e.ver, e.ua, count(*), max(e.at)
    from w777_app_errors e where e.at > now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 30)))
    group by 1, 2, 3, 4, 5, 6 order by max(e.at) desc limit 100;
end $$;
revoke all on function public.w777_errors_recent(int) from public, anon;
grant execute on function public.w777_errors_recent(int) to authenticated;

-- ============ v224: 🎬 رابط التجربة (وضع العرض) فعدّاد المشاركات ============
alter table public.w777_shares drop constraint if exists w777_shares_kind_check;
alter table public.w777_shares add constraint w777_shares_kind_check check (kind in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr', 'demo'));
create or replace function public.w777_share_log(p_kind text, p_via text default 'other', p_lang text default null, p_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr', 'demo') then return; end if;
  if p_via is null or p_via not in ('file', 'link', 'wa', 'view', 'join', 'other') then p_via := 'other'; end if;
  if p_lang is not null and p_lang not in ('ar', 'fr') then p_lang := null; end if;
  if p_ref is not null and p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then p_ref := null; end if;
  if (select count(*) from w777_shares where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into w777_shares (kind, via, lang, ref) values (p_kind, p_via, p_lang, p_ref);
end $$;
revoke all on function public.w777_share_log(text, text, text, text) from public;
grant execute on function public.w777_share_log(text, text, text, text) to anon, authenticated;

-- ============ v225: 🎬 مسار رابط التجربة (جرّبو ← ضغطو «سجّل» ← تسجلو) ============
alter table public.w777_shares drop constraint if exists w777_shares_via_check;
alter table public.w777_shares add constraint w777_shares_via_check check (via in ('file', 'link', 'wa', 'view', 'join', 'signup', 'other'));
create or replace function public.w777_share_log(p_kind text, p_via text default 'other', p_lang text default null, p_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr', 'demo') then return; end if;
  if p_via is null or p_via not in ('file', 'link', 'wa', 'view', 'join', 'signup', 'other') then p_via := 'other'; end if;
  if p_via = 'signup' and p_kind <> 'demo' then return; end if;
  if p_lang is not null and p_lang not in ('ar', 'fr') then p_lang := null; end if;
  if p_ref is not null and p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then p_ref := null; end if;
  if (select count(*) from w777_shares where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into w777_shares (kind, via, lang, ref) values (p_kind, p_via, p_lang, p_ref);
end $$;
revoke all on function public.w777_share_log(text, text, text, text) from public;
grant execute on function public.w777_share_log(text, text, text, text) to anon, authenticated;


-- ============ v225b: 🧹 تنظيف الطلبات الممسوحة القديمة (بموافقة المدير) ============
-- نسخة احتياطية خاصة (بلا أي وصول من التطبيق) قبل أي مسح نهائي من w777_records
create table if not exists public.w777_records_trash (like public.w777_records including defaults);
alter table public.w777_records_trash add column if not exists trashed_at timestamptz not null default now();
alter table public.w777_records_trash enable row level security;
revoke all on public.w777_records_trash from anon, authenticated, public;
-- 2026-11-25: 354 علامة «طلب ممسوح» ديال المدير (من 2–3 نونبر) تنقلات للنسخة الاحتياطية وتمسحات (الطلبات الحية ما تقاستش)

-- ============ v227: 📲 صفحة التثبيت المجانية (install.html) فعدّاد المشاركات ============
alter table public.w777_shares drop constraint if exists w777_shares_kind_check;
alter table public.w777_shares add constraint w777_shares_kind_check check (kind in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr', 'demo', 'install'));
create or replace function public.w777_share_log(p_kind text, p_via text default 'other', p_lang text default null, p_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr', 'demo', 'install') then return; end if;
  if p_via is null or p_via not in ('file', 'link', 'wa', 'view', 'join', 'signup', 'other') then p_via := 'other'; end if;
  if p_via = 'signup' and p_kind <> 'demo' then return; end if;
  if p_lang is not null and p_lang not in ('ar', 'fr') then p_lang := null; end if;
  if p_ref is not null and p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then p_ref := null; end if;
  if (select count(*) from w777_shares where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into w777_shares (kind, via, lang, ref) values (p_kind, p_via, p_lang, p_ref);
end $$;
revoke all on function public.w777_share_log(text, text, text, text) from public;
grant execute on function public.w777_share_log(text, text, text, text) to anon, authenticated;


-- ============ v365: 📘 «دليل الاستعمال المصوّر» (tutorial) فعدّاد المشاركات ============
alter table public.w777_shares drop constraint if exists w777_shares_kind_check;
alter table public.w777_shares add constraint w777_shares_kind_check check (kind in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr', 'demo', 'install', 'tutorial'));
create or replace function public.w777_share_log(p_kind text, p_via text default 'other', p_lang text default null, p_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('malaf', 'malaf_fr', 'dalil', 'page', 'catalog', 'catalog_fr', 'demo', 'install', 'tutorial') then return; end if;
  if p_via is null or p_via not in ('file', 'link', 'wa', 'view', 'join', 'signup', 'other') then p_via := 'other'; end if;
  if p_via = 'signup' and p_kind <> 'demo' then return; end if;
  if p_lang is not null and p_lang not in ('ar', 'fr') then p_lang := null; end if;
  if p_ref is not null and p_ref !~ '^[A-Za-z0-9_-]{1,24}$' then p_ref := null; end if;
  if (select count(*) from w777_shares where at > now() - interval '1 minute') >= 120 then return; end if;
  insert into w777_shares (kind, via, lang, ref) values (p_kind, p_via, p_lang, p_ref);
end $$;
revoke all on function public.w777_share_log(text, text, text, text) from public;
grant execute on function public.w777_share_log(text, text, text, text) to anon, authenticated;

-- v230: 👤 الفئة «آخر» (member): زبون ولا أي واحد من خارج ميدان العقار — كيتسجل بحال الآخرين (الرمز U001…)
-- وكيشوف عقارات الوكالات المشتركة. البطاقة ديالو خاصة: كيشوفها غير هو، المدير، واللي تراسل معاهم (w777_msgs)
alter table public.w777_agencies drop constraint if exists w777_agencies_kind_chk;
alter table public.w777_agencies add constraint w777_agencies_kind_chk check (kind in ('agency', 'broker', 'contractor', 'finishing', 'investor', 'notary', 'association', 'member'));
alter table public.w777_invites drop constraint if exists w777_invites_kind_check;
alter table public.w777_invites add constraint w777_invites_kind_check check (kind in ('agency', 'broker', 'contractor', 'finishing', 'investor', 'notary', 'association', 'member'));
-- w777_register: نفس الدالة ديال v175 مع «when 'member' then 'U'» فالبادئة
drop policy if exists w777_ag_sel on public.w777_agencies;
create policy w777_ag_sel on public.w777_agencies for select to authenticated using (
  (select w777_can_use()) and (kind <> 'member' or uid = (select auth.uid())
    or exists (select 1 from w777_msgs m where (m.sender = w777_agencies.uid and m.recipient = (select auth.uid())) or (m.recipient = w777_agencies.uid and m.sender = (select auth.uid())))));

-- 👤 v242: «آخر» (member): بلا امتيازات عرض 777 — غير الفترة المجانية ومن بعد الاشتراك (الألعاب والأكاديمية كيبقاو فالتطبيق)
create or replace function public.w777_sub_ok(a public.w777_agencies) returns boolean language sql stable security definer set search_path = public as $$
  select a.terms_at is null
    or (a.seat_no is not null and a.seat_no <= 7 and a.kind <> 'member')
    or (a.sub_until is not null and a.sub_until >= current_date)
    or coalesce(a.trial_until, (a.terms_at + interval '6 months')::date) >= current_date $$;
revoke execute on function public.w777_sub_ok(public.w777_agencies) from public, anon;
grant execute on function public.w777_sub_ok(public.w777_agencies) to authenticated;
-- الفئة ديال الحساب فالحالة (الحساب الموقوف ما كيقدرش يقرا الصف ديالو)
create or replace function public.w777_my_status() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'admin', w777_is_admin(),
    'staff', exists(select 1 from w777_staff s where s.uid = auth.uid()),
    'member', exists(select 1 from w777_agencies a where a.uid = auth.uid()),
    'kind', (select a.kind from w777_agencies a where a.uid = auth.uid() limit 1),
    'ok', w777_not_stopped(),
    'email', (select u.email from auth.users u where u.id = auth.uid())) $$;
revoke execute on function public.w777_my_status() from public, anon;
grant execute on function public.w777_my_status() to authenticated;
-- 📲 v242: النسخة ديال التطبيق عند كل مشترك (بلا معلومات أخرى) ← المدير كيشوف شحال تحدّثو
alter table public.w777_agencies add column if not exists app_ver text, add column if not exists app_seen timestamptz;
create or replace function public.w777_app_ping(p_ver text) returns void language sql security definer set search_path = public as $$
  update w777_agencies set app_ver = p_ver, app_seen = now()
  where uid = auth.uid() and p_ver ~ '^v[0-9]{1,5}$'
    and (app_ver is distinct from p_ver or app_seen is null or app_seen < now() - interval '6 hours') $$;
revoke execute on function public.w777_app_ping(text) from public, anon;
grant execute on function public.w777_app_ping(text) to authenticated;
create or replace function public.w777_app_versions() returns table(ver text, n bigint, last_at timestamptz) language sql stable security definer set search_path = public as $$
  select a.app_ver, count(*), max(a.app_seen) from w777_agencies a
  where w777_is_admin() and a.app_ver is not null and a.app_seen > now() - interval '60 days'
  group by a.app_ver order by max(a.app_seen) desc $$;
revoke execute on function public.w777_app_versions() from public, anon;
grant execute on function public.w777_app_versions() to authenticated;

-- ⏳ v244: المشتركين اللي باقيين فنسخة قديمة كثر من p_days يوم (للمدير فقط، باش يذكّرهم بواتساب)
create or replace function public.w777_app_stale(p_latest text, p_days int default 3)
returns table(name text, code text, kind text, phone text, app_ver text, app_seen timestamptz) language sql stable security definer set search_path = public as $$
  select a.name, a.code, a.kind, a.phone, a.app_ver, a.app_seen from w777_agencies a
  where w777_is_admin() and a.app_ver ~ '^v[0-9]+$' and p_latest ~ '^v[0-9]+$'
    and substring(a.app_ver from 2)::int < substring(p_latest from 2)::int
    and a.app_seen < now() - make_interval(days => greatest(coalesce(p_days, 3), 0))
  order by a.app_seen desc limit 200 $$;
revoke execute on function public.w777_app_stale(text, int) from public, anon;
grant execute on function public.w777_app_stale(text, int) to authenticated;

-- 😎 v247: صورة منير الجديدة (بالنظارات) للجميع: الصورة الافتراضية فالتطبيق + نسخة احتياطية من القديمة (بلا وصول من التطبيق)
create table if not exists public.w777_agent_photo_bak (id bigserial primary key, photo text, face jsonb, saved_at timestamptz not null default now());
alter table public.w777_agent_photo_bak enable row level security;
revoke all on public.w777_agent_photo_bak from anon, authenticated, public;
-- (طُبّق مرة وحدة) insert into w777_agent_photo_bak(photo, face) select photo, face from w777_agent_config where id = 1;
-- update w777_agent_config set photo = 'icons/agent-mounir.webp?v=2', face = '{"mx":0.529,"my":0.775,"ex1":0.36,"ex2":0.713,"ey":0.537,"glasses":true}' where id = 1;

-- ============================================================
-- v278: 🛍️ «المنتجات والخدمات» ديال الفئات المهنية (التشطيب أولاً): كتبان للمشتركين والزوار (قراءة عمومية بلا معلومات خاصة)
--   كل صف: صاحبو (owner)، الفئة، اسم الشركة والهاتف (للتواصل)، المدينة، المعطيات (العنوان، الصنف، الثمن…) والصور (bucket w777-catalog: {uid}/svc/…)
-- ============================================================
create table if not exists public.w777_services (
  owner uuid not null references auth.users(id) on delete cascade,
  id text not null check (char_length(id) <= 80),
  kind text not null default 'finishing' check (kind in ('finishing', 'contractor', 'notary', 'investor', 'association')),
  agency text check (char_length(agency) <= 120),
  phone text check (char_length(phone) <= 30),
  city text check (char_length(city) <= 60),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 20000),
  photos text[] not null default '{}' check (cardinality(photos) <= 6),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
create index if not exists w777_services_kind_idx on public.w777_services (kind, deleted, updated_at desc);
alter table public.w777_services enable row level security;
drop policy if exists w777_sv_sel on public.w777_services;
create policy w777_sv_sel on public.w777_services for select to anon, authenticated using (not deleted or owner = auth.uid());
drop policy if exists w777_sv_ins on public.w777_services;
create policy w777_sv_ins on public.w777_services for insert to authenticated with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_sv_upd on public.w777_services;
create policy w777_sv_upd on public.w777_services for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and w777_can_use());
drop policy if exists w777_sv_del on public.w777_services;
create policy w777_sv_del on public.w777_services for delete to authenticated using (owner = auth.uid() or w777_is_admin());
drop policy if exists w777_mfa on public.w777_services;
create policy w777_mfa on public.w777_services as restrictive for all to authenticated using ((select public.w777_aal_ok())) with check ((select public.w777_aal_ok()));
grant select on public.w777_services to anon;
grant select, insert, update, delete on public.w777_services to authenticated;

-- ============================================================
-- v290: 📱 «كمّل من التيليفون» — الإعلان (صورة/فيديو/PDF + النص) كيترفع مؤقتاً لخانة عمومية برقم عشوائي،
--   والحاسوب كيبيّن QR ← صفحة share.html فالتيليفون ← «مشاركة» ديال التيليفون (واتساب والحالة، إنستغرام، تيك توك…) مباشرة.
--   كل مشترك كيكتب غير فـ{uid}/ ديالو، والملفات القديمة (أكثر من 3 أيام) كيمسحها التطبيق ملي يرفع جديد.
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-share', 'w777-share', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime', 'application/pdf', 'application/json'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists w777_shr_ins on storage.objects;
create policy w777_shr_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'w777-share' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_shr_upd on storage.objects;
create policy w777_shr_upd on storage.objects for update to authenticated
  using (bucket_id = 'w777-share' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_shr_sel on storage.objects;
create policy w777_shr_sel on storage.objects for select to authenticated
  using (bucket_id = 'w777-share' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists w777_shr_del on storage.objects;
create policy w777_shr_del on storage.objects for delete to authenticated
  using (bucket_id = 'w777-share' and ((storage.foldername(name))[1] = auth.uid()::text or public.w777_is_admin()));

-- ============================================================
-- v291: 🔗 «الربط» — حسابات المكتب (روابط عمومية) + مفاتيح النشر المباشر (مخبيين)
--   socials: {wa, wa_channel, fb, ig, tiktok, snap, linkedin, x} ← منير كيعرفهم. المفاتيح فـ w777_secrets (المدير بوحدو كيكتب).
-- ============================================================
alter table public.w777_agent_config add column if not exists socials jsonb not null default '{}'::jsonb;
create or replace function public.w777_set_secret(n text, v text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  if n not in ('anthropic_api_key', 'gemini_api_key', 'telegram_bot_token', 'telegram_chat_id', 'meta_page_token') then raise exception 'bad name'; end if;
  if v is null or length(trim(v)) = 0 then delete from w777_secrets where name = n; return false; end if;
  if length(v) > 600 then raise exception 'too long'; end if;
  insert into w777_secrets(name, value, updated_at) values (n, trim(v), now()) on conflict (name) do update set value = excluded.value, updated_at = now();
  return true;
end $$;
revoke execute on function public.w777_set_secret(text, text) from public, anon;
grant execute on function public.w777_set_secret(text, text) to authenticated;

-- v302: «ذاكرة النطق» ديال منير (الصوت، طريقة الكلام، «الكلمة ← النطق»، القراءة الدقيقة) — المدير كيبدلها (نفس RLS ديال الجدول)، والخادم كيطبقها فالصوت
alter table public.w777_agent_config add column if not exists speech jsonb not null default '{}'::jsonb;

-- v303: ☁️ جمل منير بصوت المدير (bucket خاص): المشتركين كيسمعو (قراءة)، المدير بوحدو كيرفع ويمسح؛ اللائحة فـw777_agent_config.speech.phrases
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('w777-voice', 'w777-voice', false, 2097152, array['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/aac', 'audio/x-m4a'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists w777_voice_read on storage.objects;
create policy w777_voice_read on storage.objects for select to authenticated using (bucket_id = 'w777-voice' and public.w777_can_use());
drop policy if exists w777_voice_ins on storage.objects;
create policy w777_voice_ins on storage.objects for insert to authenticated with check (bucket_id = 'w777-voice' and public.w777_is_admin());
drop policy if exists w777_voice_upd on storage.objects;
create policy w777_voice_upd on storage.objects for update to authenticated using (bucket_id = 'w777-voice' and public.w777_is_admin()) with check (bucket_id = 'w777-voice' and public.w777_is_admin());
drop policy if exists w777_voice_del on storage.objects;
create policy w777_voice_del on storage.objects for delete to authenticated using (bucket_id = 'w777-voice' and public.w777_is_admin());

-- v304: مجموعة تيليغرام (البوت كينشر فيها مباشرة) ← اسم مفتاح جديد «telegram_group_id»
create or replace function public.w777_set_secret(n text, v text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  if n not in ('anthropic_api_key', 'gemini_api_key', 'telegram_bot_token', 'telegram_chat_id', 'telegram_group_id', 'meta_page_token') then raise exception 'bad name'; end if;
  if v is null or length(trim(v)) = 0 then delete from w777_secrets where name = n; return false; end if;
  if length(v) > 600 then raise exception 'too long'; end if;
  insert into w777_secrets(name, value, updated_at) values (n, trim(v), now()) on conflict (name) do update set value = excluded.value, updated_at = now();
  return true;
end $$;
revoke execute on function public.w777_set_secret(text, text) from public, anon;
grant execute on function public.w777_set_secret(text, text) to authenticated;

-- v309: Claude بلا رصيد ← الحالة كتتحفظ 6 ساعات لكل نسخ الخادم (قبل كانت كتضيع وكيتعاود يتجرب مع كل رسالة)
alter table public.w777_agent_config add column if not exists claude_off timestamptz;

-- v322: 📞 المكالمة المباشرة مع منير (Gemini Live): عدّاد المكالمات فقط (بلا صوت، بلا محتوى، بلا أسماء)
-- الحد: 20 مكالمة فالنهار لكل حساب (المدير بلا حد)؛ المحاولة بنموذج احتياطي (retry) ما كتتحسبش، غير خلال 90 ث من المكالمة و3 مرات على الأكثر
create table if not exists public.w777_live_calls (id bigserial primary key, uid uuid not null, at timestamptz not null default now(), retries int not null default 0);
create index if not exists w777_live_calls_uid_at on public.w777_live_calls (uid, at desc);
alter table public.w777_live_calls enable row level security;
revoke all on public.w777_live_calls from anon, authenticated;
create or replace function public.w777_live_hit(u uuid, lim int, retry boolean default false) returns int language plpgsql security definer set search_path = public as $$
declare c int; rid bigint; rn int;
begin
  perform pg_advisory_xact_lock(hashtext('w777_live:' || u::text));
  if retry then
    select id, retries into rid, rn from w777_live_calls where uid = u and at > now() - interval '90 seconds' order by at desc limit 1;
    if rid is null or rn >= 3 then return -2; end if;
    update w777_live_calls set retries = retries + 1 where id = rid;
    select count(*) into c from w777_live_calls where uid = u and at >= current_date;
    return c;
  end if;
  select count(*) into c from w777_live_calls where uid = u and at >= current_date;
  if lim > 0 and c >= lim then return -1; end if;
  insert into w777_live_calls(uid) values (u);
  if random() < 0.05 then delete from w777_live_calls where at < now() - interval '90 days'; end if;
  return c + 1;
end $$;
revoke execute on function public.w777_live_hit(uuid, int, boolean) from public, anon, authenticated;
create or replace function public.w777_live_stats() returns json language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return (select json_build_object(
    'today', count(*) filter (where at >= current_date),
    'users_today', count(distinct uid) filter (where at >= current_date),
    'week', count(*) filter (where at > now() - interval '7 days'),
    'users_week', count(distinct uid) filter (where at > now() - interval '7 days'),
    'month', count(*) filter (where at > now() - interval '30 days'),
    'retries_week', coalesce(sum(retries) filter (where at > now() - interval '7 days'), 0)) from w777_live_calls);
end $$;
revoke execute on function public.w777_live_stats() from public, anon;
grant execute on function public.w777_live_stats() to authenticated;

-- ============================================================
-- (v325) 🛎️ طلب خدمة: الزبون (حتى بلا حساب) كيطلب حرفة فمدينة ← كيوصل للمهنيين ديال هاد الحرفة
-- الرقم ديال الزبون ما كيبانش فاللائحة: كيتعطى غير للمهني اللي ضغط «تواصل» (كيتسجل)، 5 مهنيين على الأكثر، 15 يوم
-- ============================================================
create table if not exists public.w777_svc_req (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contractor', 'finishing', 'notary')),
  cat text check (char_length(cat) <= 60), city text not null check (char_length(city) between 2 and 60),
  details text not null check (char_length(details) between 5 and 800), budget numeric check (budget is null or budget between 0 and 100000000),
  urgency text not null default 'flex' check (urgency in ('now', 'week', 'month', 'flex')),
  name text not null check (char_length(name) between 2 and 60), phone text not null check (phone ~ '^\+?[0-9]{9,15}$'),
  requester uuid references auth.users(id) on delete set null, token text not null,
  status text not null default 'open' check (status in ('open', 'full', 'closed')), takes int not null default 0,
  created_at timestamptz not null default now(), expires_at timestamptz not null default now() + interval '15 days');
create index if not exists w777_sr_kind on public.w777_svc_req(kind, created_at desc);
create index if not exists w777_sr_phone on public.w777_svc_req(phone, created_at desc);
create index if not exists w777_sr_req on public.w777_svc_req(requester) where requester is not null;
alter table public.w777_svc_req enable row level security;
revoke all on public.w777_svc_req from anon, authenticated;
create table if not exists public.w777_svc_req_take (
  req uuid not null references public.w777_svc_req(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade, at timestamptz not null default now(), primary key (req, uid));
create index if not exists w777_srt_uid on public.w777_svc_req_take(uid, at desc);
alter table public.w777_svc_req_take enable row level security;
revoke all on public.w777_svc_req_take from anon, authenticated;

-- 1) الزبون كيصيفط الطلب (حتى الزوار)
create or replace function public.w777_sreq_submit(p_kind text, p_cat text, p_city text, p_details text, p_budget numeric,
  p_urgency text, p_name text, p_phone text) returns json language plpgsql security definer set search_path = public as $$
declare ph text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g'); r w777_svc_req; n int; nc int;
begin
  if p_kind not in ('contractor', 'finishing', 'notary') then raise exception 'نوع الخدمة غير معروف'; end if;
  if ph !~ '^\+?[0-9]{9,15}$' then raise exception 'رقم الهاتف غير صحيح'; end if;
  if char_length(trim(coalesce(p_details, ''))) < 5 then raise exception 'اكتب شنو بغيتي بالضبط'; end if;
  if (select count(*) from w777_svc_req where phone = ph and created_at > now() - interval '1 day') >= 3 then
    raise exception 'وصلتي للحد: 3 طلبات فاليوم لنفس الرقم'; end if;
  if auth.uid() is not null and (select count(*) from w777_svc_req where requester = auth.uid() and created_at > now() - interval '1 day') >= 10 then
    raise exception 'بزاف ديال الطلبات اليوم'; end if;
  if (select count(*) from w777_svc_req where created_at > now() - interval '1 hour') >= 300 then
    raise exception 'ضغط كبير دابا، عاود من بعد شوية'; end if;
  delete from w777_svc_req where created_at < now() - interval '60 days';
  insert into w777_svc_req (kind, cat, city, details, budget, urgency, name, phone, requester, token)
  values (p_kind, nullif(left(trim(coalesce(p_cat, '')), 60), ''), left(trim(p_city), 60), left(trim(p_details), 800),
    case when p_budget > 0 then least(p_budget, 100000000) end,
    case when p_urgency in ('now', 'week', 'month', 'flex') then p_urgency else 'flex' end,
    left(trim(p_name), 60), ph, auth.uid(), replace(gen_random_uuid()::text, '-', ''))
  returning * into r;
  select count(*) filter (where a.city is not null and lower(trim(a.city)) = lower(trim(p_city))), count(*) into nc, n
    from w777_agencies a where a.kind = p_kind and a.active and w777_sub_ok(a)
      and (coalesce(a.phone, '') <> '' or a.self_signup or a.terms_at is not null); -- بلا الحسابات الفارغة بالرموز
  return json_build_object('id', r.id, 'token', r.token, 'city_providers', nc, 'providers', n, 'expires_at', r.expires_at);
end $$;

-- 2) المهني: الطلبات ديال الحرفة ديالو (بلا الهاتف، والاسم الأول فقط)
create or replace function public.w777_sreq_inbox() returns json language plpgsql stable security definer set search_path = public as $$
declare k text; adm boolean := w777_is_admin();
begin
  if not w777_can_use() then return '[]'::json; end if;
  select a.kind into k from w777_agencies a where a.uid = auth.uid();
  if not adm and coalesce(k, '') not in ('contractor', 'finishing', 'notary') then return '[]'::json; end if;
  return coalesce((select json_agg(x order by x.created_at desc) from (
    select s.id, s.kind, s.cat, s.city, s.details, s.budget, s.urgency, split_part(s.name, ' ', 1) as first_name,
      s.created_at, s.expires_at, s.takes, s.status, (t.uid is not null) as mine
    from w777_svc_req s left join w777_svc_req_take t on t.req = s.id and t.uid = auth.uid()
    where (adm or s.kind = k) and s.expires_at > now() and (s.status = 'open' or t.uid is not null or adm)
    order by s.created_at desc limit 200) x), '[]'::json);
end $$;

-- 3) المهني كيضغط «تواصل» ← الرقم (كيتسجل، 5 مهنيين على الأكثر، 40 فاليوم لكل مهني)
create or replace function public.w777_sreq_take(p_id uuid) returns json language plpgsql security definer set search_path = public as $$
declare s w777_svc_req; k text; adm boolean := w777_is_admin();
begin
  if not w777_can_use() then raise exception 'الحساب موقوف'; end if;
  select a.kind into k from w777_agencies a where a.uid = auth.uid();
  select * into s from w777_svc_req where id = p_id for update;
  if s.id is null or s.expires_at < now() then raise exception 'الطلب ما بقاش موجود'; end if;
  if not adm and s.kind <> coalesce(k, '') then raise exception 'هاد الطلب ماشي لحرفتك'; end if;
  if exists (select 1 from w777_svc_req_take where req = p_id and uid = auth.uid()) or adm then
    return json_build_object('name', s.name, 'phone', s.phone, 'takes', s.takes); end if;
  if s.status <> 'open' then raise exception 'هاد الطلب تكمّل (تواصلو معاه 5 مهنيين ولا تسدّ)'; end if;
  if (select count(*) from w777_svc_req_take where uid = auth.uid() and at > now() - interval '1 day') >= 40 then
    raise exception 'وصلتي للحد ديال اليوم (40 طلب)'; end if;
  insert into w777_svc_req_take (req, uid) values (p_id, auth.uid());
  update w777_svc_req set takes = takes + 1, status = case when takes + 1 >= 5 then 'full' else status end where id = p_id;
  return json_build_object('name', s.name, 'phone', s.phone, 'takes', s.takes + 1);
end $$;

-- 4) الزبون كيشوف حالة طلباتو (بالحساب ولا بالرمز اللي تحفظ فالجهاز) + شكون تواصل معاه
create or replace function public.w777_sreq_status(p_items jsonb) returns json language plpgsql stable security definer set search_path = public as $$
begin
  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_items, '[]'::jsonb)) > 30 then return '[]'::json; end if;
  return coalesce((select json_agg(x order by x.created_at desc) from (
    select s.id, s.kind, s.cat, s.city, s.details, s.status, s.takes, s.created_at, s.expires_at,
      coalesce((select json_agg(json_build_object('name', a.name, 'phone', a.phone, 'at', t.at) order by t.at)
        from w777_svc_req_take t join w777_agencies a on a.uid = t.uid where t.req = s.id), '[]'::json) as pros
    from w777_svc_req s
    where (auth.uid() is not null and s.requester = auth.uid())
       or exists (select 1 from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) e
                  where (e->>'id') = s.id::text and (e->>'t') = s.token)
    order by s.created_at desc limit 30) x), '[]'::json);
end $$;

-- 5) الزبون كيسدّ الطلب (لقا اللي بغا) ولا المدير
create or replace function public.w777_sreq_close(p_id uuid, p_token text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  update w777_svc_req set status = 'closed'
   where id = p_id and (w777_is_admin() or (auth.uid() is not null and requester = auth.uid()) or (p_token is not null and token = p_token));
  return found;
end $$;

-- 6) المدير: الأرقام (بلا أسماء)
create or replace function public.w777_sreq_stats() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'admin'; end if;
  return (select json_build_object(
    'week', count(*) filter (where created_at > now() - interval '7 days'),
    'month', count(*) filter (where created_at > now() - interval '30 days'),
    'taken', count(*) filter (where takes > 0 and created_at > now() - interval '30 days'),
    'open', count(*) filter (where status = 'open' and expires_at > now()),
    'by_kind', (select json_object_agg(kind, n) from (select kind, count(*) n from w777_svc_req where created_at > now() - interval '30 days' group by kind) q))
    from w777_svc_req);
end $$;

revoke all on function public.w777_sreq_submit(text, text, text, text, numeric, text, text, text) from public;
revoke all on function public.w777_sreq_inbox() from public;
revoke all on function public.w777_sreq_take(uuid) from public;
revoke all on function public.w777_sreq_status(jsonb) from public;
revoke all on function public.w777_sreq_close(uuid, text) from public;
revoke all on function public.w777_sreq_stats() from public;
grant execute on function public.w777_sreq_submit(text, text, text, text, numeric, text, text, text) to anon, authenticated;
grant execute on function public.w777_sreq_status(jsonb) to anon, authenticated;
grant execute on function public.w777_sreq_close(uuid, text) to anon, authenticated;
grant execute on function public.w777_sreq_inbox(), public.w777_sreq_take(uuid), public.w777_sreq_stats() to authenticated;
revoke all on function public.w777_sreq_inbox(), public.w777_sreq_take(uuid), public.w777_sreq_stats() from anon;

-- ===== v341: 🏢 دليل كل الوكالات العقارية فالمغرب — الوكالات اللي زادوها المشتركين (من بعد موافقة المدير) =====
create table if not exists public.w777_agency_list (
  id bigserial primary key,
  name text not null check (char_length(name) between 2 and 120),
  city text not null check (char_length(city) between 2 and 60),
  phone text check (phone is null or phone ~ '^\+?[0-9 ]{9,20}$'),
  addr text check (addr is null or char_length(addr) <= 200),
  status text not null default 'pending' check (status in ('pending', 'ok')),
  added_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.w777_agency_list enable row level security;
revoke all on public.w777_agency_list from anon, authenticated;
grant select on public.w777_agency_list to anon, authenticated;
drop policy if exists w777_agl_sel on public.w777_agency_list;
-- الجميع (حتى الزوار) كيشوفو المقبولين؛ المدير كيشوف كلشي؛ كل واحد كيشوف اللي زاد هو
create policy w777_agl_sel on public.w777_agency_list for select to anon, authenticated
  using (status = 'ok' or public.w777_is_admin() or added_by = auth.uid());
-- الزيادة: مشترك بالحساب، 20 فالنهار، المدير ← مقبولة مباشرة
create or replace function public.w777_agency_propose(p_name text, p_city text, p_phone text, p_addr text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint; v_ph text := nullif(regexp_replace(coalesce(p_phone, ''), '[^0-9+ ]', '', 'g'), '');
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  if length(regexp_replace(coalesce(v_ph, ''), '\D', '', 'g')) < 9 then raise exception 'phone'; end if; -- v346: الهاتف ضروري
  if not public.w777_is_admin() and (select count(*) from public.w777_agency_list where added_by = auth.uid() and created_at > now() - interval '1 day') >= 20 then
    raise exception 'limit'; end if;
  insert into public.w777_agency_list(name, city, phone, addr, status)
  values (btrim(p_name), btrim(p_city), v_ph, nullif(btrim(coalesce(p_addr, '')), ''), case when public.w777_is_admin() then 'ok' else 'pending' end)
  returning id into v_id;
  return v_id;
end $$;
-- المدير: قبول ولا مسح
create or replace function public.w777_agency_decide(p_id bigint, p_ok boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.w777_is_admin() then raise exception 'admin'; end if;
  if p_ok then update public.w777_agency_list set status = 'ok' where id = p_id;
  else delete from public.w777_agency_list where id = p_id; end if;
  return found;
end $$;
revoke all on function public.w777_agency_propose(text, text, text, text), public.w777_agency_decide(bigint, boolean) from public, anon;
grant execute on function public.w777_agency_propose(text, text, text, text), public.w777_agency_decide(bigint, boolean) to authenticated;

-- v350: 🎙️ Azure Speech (F0 فابور) — المفتاح والمنطقة فـ w777_secrets، والتطبيق كيعرف غير واش مربوط (w777_agent_config.azure_tts) بلا المفتاح
alter table public.w777_agent_config add column if not exists azure_tts boolean not null default false;
create or replace function public.w777_set_secret(n text, v text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  if n not in ('anthropic_api_key', 'gemini_api_key', 'telegram_bot_token', 'telegram_chat_id', 'telegram_group_id', 'meta_page_token', 'azure_speech_key', 'azure_speech_region') then raise exception 'bad name'; end if;
  if v is null or length(trim(v)) = 0 then
    delete from w777_secrets where name = n;
    if n = 'azure_speech_key' then update w777_agent_config set azure_tts = false where id = 1; end if;
    return false;
  end if;
  if length(v) > 600 then raise exception 'too long'; end if;
  insert into w777_secrets(name, value, updated_at) values (n, trim(v), now()) on conflict (name) do update set value = excluded.value, updated_at = now();
  if n in ('azure_speech_key', 'azure_speech_region') then
    update w777_agent_config set azure_tts = exists (select 1 from w777_secrets where name = 'azure_speech_key') and exists (select 1 from w777_secrets where name = 'azure_speech_region') where id = 1;
  end if;
  return true;
end $$;
revoke execute on function public.w777_set_secret(text, text) from public, anon;
grant execute on function public.w777_set_secret(text, text) to authenticated;

-- ============ v353: 🎙️ عدّاد صوت منير الطبيعي (Gemini Live) — واش المجاني كافي؟ ============
-- كل جهاز كيصيفط المجموع ديالو (بلا نص ولا اسم): الأجوبة اللي تقالو بالصوت الطبيعي، اللي رجعو لصوت التيليفون، وشحال منهم بسبب الضغط
create table if not exists public.w777_voice_stats (
  day date not null default current_date,
  uid uuid not null,
  ok int not null default 0,
  fb int not null default 0,
  busy int not null default 0,
  primary key (day, uid)
);
alter table public.w777_voice_stats enable row level security; -- بلا وصول مباشر
create or replace function public.w777_voice_hit(p_ok int, p_fb int, p_busy int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  insert into w777_voice_stats (day, uid, ok, fb, busy)
    values (current_date, auth.uid(), least(greatest(coalesce(p_ok, 0), 0), 300), least(greatest(coalesce(p_fb, 0), 0), 300), least(greatest(coalesce(p_busy, 0), 0), 300))
  on conflict (day, uid) do update set ok = least(w777_voice_stats.ok + excluded.ok, 5000), fb = least(w777_voice_stats.fb + excluded.fb, 5000), busy = least(w777_voice_stats.busy + excluded.busy, 5000);
  delete from w777_voice_stats where day < current_date - 60;
end $$;
revoke all on function public.w777_voice_hit(int, int, int) from public, anon;
grant execute on function public.w777_voice_hit(int, int, int) to authenticated;
-- المدير: المجموع نهار بنهار (بلا أسماء)
create or replace function public.w777_voice_stats(p_days int default 7)
returns table (day date, ok bigint, fb bigint, busy bigint, users bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not w777_is_admin() then raise exception 'forbidden'; end if;
  return query select s.day, sum(s.ok)::bigint, sum(s.fb)::bigint, sum(s.busy)::bigint, count(distinct s.uid)
    from w777_voice_stats s where s.day > current_date - greatest(1, least(coalesce(p_days, 7), 60))
    group by s.day order by s.day desc;
end $$;
revoke all on function public.w777_voice_stats(int) from public, anon;
grant execute on function public.w777_voice_stats(int) to authenticated;
