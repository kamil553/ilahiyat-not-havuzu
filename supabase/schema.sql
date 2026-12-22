-- İlimlik paylaşılan havuz şeması
-- Supabase SQL Editor'da bir kez çalıştırın. Tarayıcıya yalnızca anon/public key verin.

create extension if not exists pgcrypto;

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  course_code text not null unique,
  title text not null,
  year smallint not null check (year between 1 and 4),
  academic_year text not null default '2026–2027',
  semester text not null check (semester in ('Güz', 'Bahar')),
  teaching_type text not null default 'Normal Öğretim' check (teaching_type in ('Normal Öğretim', 'İkinci Öğretim')),
  created_at timestamptz not null default now()
);

alter table public.courses add column if not exists academic_year text not null default '2026–2027';
alter table public.courses add column if not exists teaching_type text not null default 'Normal Öğretim';

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  uploader_id uuid not null references auth.users(id) on delete cascade,
  uploader_name text not null,
  title text not null,
  material_type text not null check (material_type in ('note', 'combined')),
  description text not null default '',
  file_path text not null,
  original_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  source_material_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists materials_course_created_idx on public.materials(course_id, created_at desc);
create index if not exists materials_uploader_idx on public.materials(uploader_id);

alter table public.materials drop constraint if exists materials_material_type_check;
alter table public.materials add constraint materials_material_type_check check (material_type in ('note', 'combined'));

alter table public.courses enable row level security;
alter table public.materials enable row level security;

drop policy if exists "signed in users can read courses" on public.courses;
create policy "signed in users can read courses" on public.courses
  for select to authenticated using (true);

drop policy if exists "signed in users can read materials" on public.materials;
create policy "signed in users can read materials" on public.materials
  for select to authenticated using (true);

drop policy if exists "users can add own materials" on public.materials;
create policy "users can add own materials" on public.materials
  for insert to authenticated with check (uploader_id = auth.uid());

drop policy if exists "users can remove own materials" on public.materials;
create policy "users can remove own materials" on public.materials
  for delete to authenticated using (uploader_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit)
values ('materials', 'materials', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "signed in users can read material files" on storage.objects;
create policy "signed in users can read material files" on storage.objects
  for select to authenticated using (bucket_id = 'materials');

drop policy if exists "users can upload to own folder" on storage.objects;
create policy "users can upload to own folder" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'materials' and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "users can delete own files" on storage.objects;
create policy "users can delete own files" on storage.objects
  for delete to authenticated using (
    bucket_id = 'materials' and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Selçuk Üniversitesi İlahiyat Fakültesi 2026–2027 Güz haftalık ders programı.
insert into public.courses (course_code, title, year, academic_year, semester, teaching_type) values
  ('26G-1-01', 'Siyer I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-02', 'Arapça Dil Bilgisi I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-03', 'Kur’an Okuma ve Tecvid I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-04', 'İslam İbadet Esasları', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-05', 'Arapça Okuma-Anlama I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-06', 'Hadis Tarihi', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-07', 'Pratik Arapça I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-08', 'Türk Dili I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-09', 'Atatürk İlkeleri ve İnkılap Tarihi I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-10', 'Tefsir Tarihi', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-11', 'İngilizce I', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-12', 'İslam İnanç Esasları', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-1-13', 'Türk Din Musikisi', 1, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-01', 'Arapça Okuma-Anlama III', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-02', 'Kur’an Okuma ve Tecvid III', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-03', 'Tefsir I', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-04', 'Arapça Dil Bilgisi III', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-05', 'Hadis I', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-06', 'Mantık', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-07', 'Felsefeye Giriş', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-08', 'İslam Hukuk Usulü', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-09', 'Türk İslam Edebiyatı', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-10', 'Din Psikolojisi', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-11', 'Arapça Dinleme-Anlama I', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-2-12', 'İslam Tarihi I', 2, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-01', 'İslam Hukuku II', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-02', 'İslam Mezhepleri Tarihi', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-03', 'Eğitime Giriş', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-04', 'İslam Felsefesi I', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-05', 'Kur’an Okuma ve Tecvid V', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-06', 'Tefsir III', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-07', 'Hadis III', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-08', 'Arap Dili Belagati', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-3-09', 'Kelam I', 3, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-01', 'Tasavvuf Tarihi', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-02', 'Mesleki Hitabet', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-03', 'İslam Ahlak Felsefesi', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-04', 'Dinler Tarihi I', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-05', 'Sınıf Yönetimi', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-06', 'Kur’an Okuma ve Tecvid VII', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-07', 'Rehberlik ve Özel Eğitim', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-08', 'İslam Medeniyeti Tarihi', 4, '2026–2027', 'Güz', 'Normal Öğretim'),
  ('26G-4-21', 'Tasavvuf Tarihi', 4, '2026–2027', 'Güz', 'İkinci Öğretim'),
  ('26G-4-22', 'Mesleki Hitabet', 4, '2026–2027', 'Güz', 'İkinci Öğretim'),
  ('26G-4-23', 'İslam Ahlak Felsefesi', 4, '2026–2027', 'Güz', 'İkinci Öğretim'),
  ('26G-4-24', 'Dinler Tarihi I', 4, '2026–2027', 'Güz', 'İkinci Öğretim'),
  ('26G-4-25', 'Sınıf Yönetimi', 4, '2026–2027', 'Güz', 'İkinci Öğretim'),
  ('26G-4-26', 'Kur’an Okuma ve Tecvid VII', 4, '2026–2027', 'Güz', 'İkinci Öğretim'),
  ('26G-4-27', 'Rehberlik ve Özel Eğitim', 4, '2026–2027', 'Güz', 'İkinci Öğretim'),
  ('26G-4-28', 'İslam Medeniyeti Tarihi', 4, '2026–2027', 'Güz', 'İkinci Öğretim')
on conflict (course_code) do nothing;
