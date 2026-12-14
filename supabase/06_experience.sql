update public.experiences set end_date='2026-08-31' where company='PT Sigma Cipta Caraka' and end_date is null;
insert into public.experiences(company,role,role_en,start_date,description,description_en,tech_stack)
select 'PT. Thai Summit Plastech','Officer (IT Support & IT Programmer)','Officer (IT Support & IT Programmer)','2026-08-31',
 array['Saya membuat situs perusahaan dan portal karier untuk calon pelamar.','Saya mengembangkan QGate, aplikasi web untuk tim Quality.','Saya mengelola server dan email perusahaan serta membantu menangani gangguan jaringan.','Saya membantu rekan kerja mengatasi kendala perangkat keras dan penggunaan sistem sehari-hari.'],
 array['I build the corporate website and careers portal.','I develop QGate, a web app for the quality team.','I manage servers and corporate email and help troubleshoot network issues.','I help colleagues resolve hardware issues and use our systems day to day.'],
 array['Web Development','QGate','Server','Email','Networking','IT Support','Hardware']
where not exists (select 1 from public.experiences where company ilike '%thai summit%');
insert into public.skills(name,category)
select v.n,v.c from (values ('PostGIS','Database'),('SQL','Database'),('Next.js','Framework'),('Codex','AI'),('Gemini','AI'),('Server','IT Operations'),('Email','IT Operations'),('Networking','IT Operations'),('Hardware','IT Support'),('IT Support','IT Support'),('SD-WAN','Networking'),('XML/JSON','Integration')) v(n,c)
where not exists (select 1 from public.skills s where lower(s.name)=lower(v.n));
