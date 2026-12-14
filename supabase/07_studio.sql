-- Run once on the existing portfolio. No credentials or owner IDs in source.
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;
create table portfolio_private.owners (id uuid primary key references auth.users(id) on delete cascade);
do $$ begin
 if (select count(*) from auth.users where email_confirmed_at is not null) <> 1 then raise exception 'Select an owner explicitly'; end if;
 insert into portfolio_private.owners select id from auth.users where email_confirmed_at is not null;
end $$;

create function public.portfolio_editor() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'aal' = 'aal2' and exists(select 1 from portfolio_private.owners o where o.id=auth.uid()),false)
$$;
revoke execute on function public.portfolio_editor() from public,anon;
grant execute on function public.portfolio_editor() to authenticated;
create table public.portfolio_documents(
 slot text primary key check(slot in ('draft','live')), body jsonb not null check(jsonb_typeof(body)='object'),
 revision bigint not null default 1, updated_at timestamptz not null default now()
);
create table public.portfolio_history(
 revision bigint primary key, body jsonb not null, saved_at timestamptz not null default now()
);
alter table public.portfolio_documents enable row level security;
alter table public.portfolio_history enable row level security;
revoke all on public.portfolio_documents,public.portfolio_history from public,anon,authenticated;
grant select on public.portfolio_documents to anon, authenticated;
grant select on public.portfolio_history to authenticated;
grant update(body) on public.portfolio_documents to authenticated;
create policy published on public.portfolio_documents for select to anon,authenticated using (slot='live');
create policy edit_content on public.portfolio_documents for all to authenticated using ((select public.portfolio_editor())) with check ((select public.portfolio_editor()));
create policy read_versions on public.portfolio_history for select to authenticated using ((select public.portfolio_editor()));
create function portfolio_private.on_save() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.slot='live' then
   if jsonb_path_exists(new.body,'$.*[*] ? (@.draft == true || @.archived == true)') then raise exception 'Unpublished records'; end if;
   insert into public.portfolio_history(revision,body) values(old.revision,old.body);
 end if;
 new.revision:=old.revision+1;
 new.updated_at:=clock_timestamp();
 return new;
end $$;
create trigger version_before_save before update on public.portfolio_documents for each row execute function portfolio_private.on_save();

do $$
declare
 doc jsonb := $seed${"settings":[{"id":"site","mark":"RAF","focus":"Rifqi","effect":"auto","intro":"Halo, saya Rifqi. Saya membuat aplikasi web dan membantu rekan kerja saat ada kendala teknis.","introEn":"Hi, I’m Rifqi. I build web apps and help colleagues get back to work when technology gets in the way.","headline":"Kadang menulis kode, kadang mengecek koneksi.","headlineEn":"Some days I write code. Other days I check connections.","bio":"Di PT. Thai Summit Plastech, saya mengembangkan portal karier dan QGate untuk tim Quality. Saya juga mengurus email, server, dan perangkat yang dipakai teman-teman di kantor.","bioEn":"At PT. Thai Summit Plastech, I build the careers portal and QGate for the quality team. I also look after email, servers and the devices my colleagues use every day.","roles":"IT Programmer,IT Support","rolesEn":"IT Programmer,IT Support","cta":"Lihat pengalaman","ctaEn":"View experience","quick":"Sekilas tentang saya","quickEn":"At a glance","talk":"Sapa saya","talkEn":"Say hello","contact":"Ada yang ingin ditanyakan atau diceritakan?","contactEn":"Have something in mind?","seo":"Rifqi Al Faridzi — IT Programmer & IT Support","seoEn":"Rifqi Al Faridzi — IT Programmer & IT Support","summary":"Cerita saya membangun aplikasi web, menghubungkan data, dan mendukung kebutuhan TI sehari-hari.","summaryEn":"My work building web apps, connecting data and supporting people in their day-to-day work.","footer":"Dibuat di Indonesia","footerEn":"Made in Indonesia","offline":"Anda sedang offline. Menampilkan salinan terakhir.","offlineEn":"Offline. Showing the last saved copy.","search":"Cari bagian atau karya","searchEn":"Search sections or work","empty":"Belum ada hasil.","emptyEn":"No matches.","aiIntro":"Saat merancang aplikasi, saya memakai Codex dan Gemini untuk menyusun PRD dan memikirkan alur yang mudah diikuti. Keduanya juga membantu saya menulis kode, mencari penyebab bug, dan menguji aplikasi.","aiIntroEn":"I use Codex and Gemini to draft requirements, design user flows, write code, track down bugs and test my apps."}],"sections":[{"id":"home","label":"Beranda","labelEn":"Home","title":"Beranda","titleEn":"Home"},{"id":"about","label":"Tentang","labelEn":"About","title":"Di balik layar","titleEn":"Behind the scenes"},{"id":"career","label":"Pengalaman","labelEn":"Experience","title":"Perjalanan saya di dunia TI","titleEn":"My journey in IT"},{"id":"skills","label":"Keahlian","labelEn":"Skills","title":"Jelajahi keahlian saya","titleEn":"Explore my skills"},{"id":"ai","label":"Alat AI","labelEn":"AI tools","title":"Cara saya bekerja dengan AI","titleEn":"How I work with AI"},{"id":"projects","label":"Karya","labelEn":"Work","title":"Karya pilihan","titleEn":"Selected work"},{"id":"education","label":"Pendidikan","labelEn":"Education","title":"Tempat saya belajar","titleEn":"Where I studied"},{"id":"contact","label":"Kontak","labelEn":"Contact","title":"Mari terhubung","titleEn":"Get in touch"}],"stats":[{"id":"years","title":"Tahun pengalaman","titleEn":"Years in IT"},{"id":"tools","title":"Teknologi & keahlian","titleEn":"Tools & skills"},{"id":"work","title":"Karya","titleEn":"Projects"}],"parts":[{"id":"screen","label":"Layar","labelEn":"Display","title":"Antarmuka web","titleEn":"Web interfaces","body":"Saya membuat situs perusahaan dan portal karier untuk calon pelamar.","bodyEn":"I build the corporate site and the careers portal for applicants.","tags":"JavaScript,React,PHP,Laravel,Next.js"},{"id":"keys","label":"Keyboard","labelEn":"Keyboard","title":"Dukungan pengguna","titleEn":"User support","body":"Saya membantu rekan kerja ketika perangkat atau aplikasi mereka bermasalah.","bodyEn":"I help colleagues resolve issues with their devices and applications.","tags":"IT Support"},{"id":"cpu","label":"Prosesor","labelEn":"Processor","title":"Layanan backend","titleEn":"Backend services","body":"Saya menggunakan Python untuk layanan pemetaan Homepass dan integrasi data.","bodyEn":"I used Python for Homepass mapping and data integration.","tags":"Python,Flask,CodeIgniter"},{"id":"disk","label":"Penyimpanan","labelEn":"Storage","title":"Basis data dan pemetaan","titleEn":"Data and mapping","body":"Dengan PostgreSQL dan PostGIS, saya mencari lokasi calon pelanggan di sekitar titik jaringan.","bodyEn":"I used PostgreSQL and PostGIS to find prospective customers near network access points.","tags":"PostgreSQL,PostGIS,SQL,MySQL,Supabase"},{"id":"wifi","label":"Modul jaringan","labelEn":"Network card","title":"Jaringan","titleEn":"Networks","body":"Saya ikut menangani masalah koneksi dan pernah membuat aplikasi pemantauan alarm SD-WAN.","bodyEn":"I troubleshoot connectivity and built an SD-WAN alarm monitor.","tags":"Networking,SD-WAN"},{"id":"board","label":"Papan utama","labelEn":"Mainboard","title":"Integrasi sistem","titleEn":"Systems integration","body":"Di Sigma, saya menghubungkan sistem Workforce Management melalui Python dan Apache Kafka.","bodyEn":"At Sigma I connected workforce management systems using Python and Apache Kafka.","tags":"Apache Kafka,REST API,XML/JSON"},{"id":"shell","label":"Bodi","labelEn":"Chassis","title":"Perangkat dan operasional","titleEn":"Hardware and operations","body":"Saya memeriksa perangkat, mengelola email perusahaan, dan merawat server.","bodyEn":"I troubleshoot hardware and administer company email and servers.","tags":"Hardware,Server,Email,Linux,Docker,Git & GitHub"}],"projects":[],"blocks":[],"links":[],"ai":[{"id":"codex","title":"Codex","heading":"Merancang portofolio ini","headingEn":"Designing this portfolio","body":"Saya ingin halaman ini terasa hidup, tapi orang tetap bisa langsung membaca ceritanya. Saya meminta Codex mengkritik pilihan animasi saya. Akhirnya saya memilih kartu untuk pengalaman dan laptop yang bisa dibongkar untuk keahlian.","bodyEn":"I asked Codex to challenge my animation ideas. I settled on cards for my work history and an exploded laptop for exploring skills."},{"id":"gemini","title":"Gemini","sample":true,"heading":"Kapan menu Karya perlu muncul?","headingEn":"When should Work appear?","body":"Bayangkan proyek pertama baru saja diterbitkan. Menu Karya perlu muncul, lalu hilang lagi ketika proyek terakhir ditarik. Ini contoh cara menjabarkan kebutuhan menjadi skenario uji.","bodyEn":"Imagine publishing the first project. Work should appear, then disappear once the last project is withdrawn. This illustrates turning a requirement into a test case."}],"steps":[{"id":"prd","title":"PRD","titleEn":"PRD","body":"Apa yang perlu dilakukan pengguna? Saya merinci kebutuhan dan syarat penerimaannya.","bodyEn":"What should people be able to do? I define requirements and acceptance criteria."},{"id":"design","title":"UI/UX","titleEn":"UI/UX","body":"Saya membandingkan beberapa cara untuk berpindah halaman tanpa kehilangan konteks.","bodyEn":"I compare ways to navigate without losing context."},{"id":"code","title":"Coding","titleEn":"Coding","body":"Saya memecah fitur menjadi bagian kecil dan meninjau perubahan kode.","bodyEn":"I break features into smaller parts and review code changes."},{"id":"debug","title":"Debugging","titleEn":"Debugging","body":"Saya menelusuri langkah yang memicu masalah dan memeriksa bagian kode yang terkait.","bodyEn":"I retrace the steps behind a bug and inspect the relevant code."},{"id":"test","title":"Pengujian","titleEn":"Testing","body":"Saya membandingkan hasil aktual dengan perilaku yang diharapkan.","bodyEn":"I compare what happened with what should have happened."}],"menu":[{"id":"home","target":"home"},{"id":"projects","target":"projects"},{"id":"career","target":"career"},{"id":"skills","target":"skills"},{"id":"contact","target":"contact"}],"mobile":[]}$seed$;
 p public.profiles;
begin
 select * into strict p from public.profiles where full_name='Muhammad Yusuf Rifqi Al Faridzi';
 doc:=jsonb_set(doc,'{settings,0}',(doc#>'{settings,0}') || jsonb_build_object('fullName',p.full_name,'job','IT Programmer & IT Support','email',p.email,'avatar',p.avatar_url,'languages','Python,PHP,JavaScript','about','Halo, saya Rifqi. Ada hari ketika saya fokus menulis kode untuk QGate. Di hari lain, saya membantu rekan kerja mencari tahu kenapa komputernya tidak bisa terhubung ke jaringan.','aboutEn','Hi, I’m Rifqi. Some days I write code for QGate, our quality team’s app. Other days I help a colleague reconnect to the network.'));
 doc:=doc||jsonb_build_object(
 'links',jsonb_build_array(jsonb_build_object('id','github','title','GitHub','url',p.github_url),jsonb_build_object('id','linkedin','title','LinkedIn','url',p.linkedin_url)),
 'jobs',(select jsonb_agg(jsonb_build_object('id',id,'title',company,'role',role,'roleEn',role_en,'start',start_date,'end',end_date,'body',array_to_string(description,E'\n'),'bodyEn',array_to_string(description_en,E'\n'),'tags',array_to_string(tech_stack,',')) order by end_date desc nulls first) from public.experiences),
 'edu',(select jsonb_agg(jsonb_build_object('id',id,'title',institution,'titleEn',institution_en,'role',major,'roleEn',major_en,'start',start_year,'end',end_year,'body',description) order by start_year desc) from public.educations),
 'skills',(select jsonb_agg(jsonb_build_object('id',id,'title',name,'category',category,'icon',icon_url) order by category,name) from public.skills)
 );
 insert into public.portfolio_documents(slot,body) values('draft',doc),('live',doc);
end $$;

create table public.portfolio_media (
 id uuid primary key, mime text not null check (mime in ('image/webp','image/png','image/jpeg','application/pdf')),
 payload text not null check(length(payload)<=4200000)
);
alter table public.portfolio_media enable row level security;
revoke all on public.portfolio_media from anon, authenticated, public;
grant select on public.portfolio_media to anon,authenticated;
grant insert on public.portfolio_media to authenticated;
create policy editor_uploads on public.portfolio_media for all to authenticated using ((select public.portfolio_editor())) with check ((select public.portfolio_editor()));
create policy published_media on public.portfolio_media for select to anon,authenticated using (
 exists(select 1 from public.portfolio_documents d where d.slot='live' and strpos(d.body::text,'/media/'||portfolio_media.id::text)>0)
);