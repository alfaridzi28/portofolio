-- ============================================================
-- SEED DATA — Muhammad Yusuf Rifqi Al Faridzi
-- Versi: Profesional & HRD-Friendly (Multi-Language)
-- ============================================================

TRUNCATE TABLE skills, experiences, educations, profiles RESTART IDENTITY CASCADE;

-- ============================================================
-- 1. PROFILES
-- ============================================================
INSERT INTO profiles (
  full_name, role, role_en, bio, bio_en, phone, email, address, linkedin_url, github_url
)
VALUES (
    'Muhammad Yusuf Rifqi Al Faridzi',
    'IT Programmer',
    'IT Programmer',
    'Halo, saya Muhammad Yusuf Rifqi Al Faridzi. Saya adalah seorang IT Programmer dengan pengalaman mengembangkan aplikasi web dan sistem integrasi menggunakan Laravel dan Python. Saya merupakan individu yang pekerja keras, mudah beradaptasi, dan selalu antusias menghadapi tantangan teknologi baru. Saya berkomitmen untuk terus belajar dan memberikan kontribusi maksimal di setiap proyek yang saya kerjakan.',
    'Hello, I am Muhammad Yusuf Rifqi Al Faridzi. I am an IT Programmer with experience in developing web applications and integration systems using Laravel and Python. I am a hard worker, highly adaptable, and always excited to face new tech challenges. I am committed to continuously learning and doing my best in every project I work on.',
    '+62 822 5861 4028',
    'alfaridzi.rifqi28@gmail.com',
    'Perum regency 2, Blok K2/43, RT 001/ RW 019, Cikampek utara, Kotabaru, Karawang',
    'https://www.linkedin.com/in/alfaridzirifqi28',
    'https://github.com/alfaridzi28'
);

-- ============================================================
-- 2. EDUCATIONS
-- ============================================================
INSERT INTO educations (institution, institution_en, major, major_en, start_year, end_year)
VALUES
    ('Sekolah Tinggi Manajemen Informatika dan Komputer (STMIK DNBS) Bandung', 'STMIK DNBS Bandung', 'Teknik Informatika', 'Informatics Engineering', '2018', '2020'),
    ('Telecom PDC Karawang', 'Telecom PDC Karawang', 'Application Development Profesional', 'Professional Application Development', '2016', '2018');

-- ============================================================
-- 3. EXPERIENCES
-- ============================================================
INSERT INTO experiences (company, role, role_en, start_date, end_date, description, description_en, tech_stack)
VALUES
    (
        'PT Sigma Cipta Caraka',
        'Software Developer',
        'Software Developer',
        '2022-01-01',
        NULL,
        ARRAY[
            'Mengembangkan dan mengoptimalkan aplikasi web SQM (Service Quality Management) menggunakan framework Laravel untuk mendukung kelancaran operasional Telkom.',
            'Membangun sistem integrasi data secara real-time pada platform Workforce Management menggunakan Python dan Apache Kafka, yang mampu melakukan konversi format XML-ke-JSON secara otomatis.',
            'Mengembangkan aplikasi web monitoring SDWAN menggunakan Laravel yang berfungsi untuk mendeteksi gangguan jaringan pada perangkat Cisco, VeloCloud, dan Fortinet secara otomatis.',
            'Terlibat aktif dalam pengembangan sistem IHLD (Integrated High Level Design) berbasis Laravel untuk keperluan approval order dan manajemen data infrastruktur jaringan.',
            'Mengembangkan microservice Homepass dengan Python dan PostgreSQL geospatial untuk memetakan rumah pelanggan terdekat berdasarkan lokasi ODP secara akurat.'
        ],
        ARRAY[
            'Developed and optimized the SQM (Service Quality Management) web application using the Laravel framework to support Telkom operations.',
            'Built a real-time data integration system for the Workforce Management platform using Python and Apache Kafka, featuring automated XML-to-JSON format conversion.',
            'Created an SDWAN monitoring web application using Laravel to automatically detect network issues on Cisco, VeloCloud, and Fortinet devices.',
            'Actively contributed to the Laravel-based IHLD (Integrated High Level Design) system for order approval and network infrastructure data management.',
            'Developed a Homepass microservice using Python and PostgreSQL geospatial to map the nearest customer homes based on ODP locations accurately.'
        ],
        ARRAY['Laravel', 'Python', 'Apache Kafka', 'PostgreSQL', 'PostGIS', 'Git', 'REST API']
    ),
    (
        'PT Proteksi Jaya Mandiri',
        'IT Staff',
        'IT Staff',
        '2022-04-01',
        '2022-12-31',
        ARRAY[
            'Merancang dan membangun website pendataan aset untuk Bank BSI menggunakan framework Laravel guna meningkatkan efisiensi pencatatan inventaris.',
            'Mengembangkan website profil perusahaan secara menyeluruh (end-to-end) menggunakan framework Laravel untuk memperkuat visibilitas digital perusahaan.'
        ],
        ARRAY[
            'Designed and built an asset data management website for Bank BSI using the Laravel framework to improve inventory tracking efficiency.',
            'Developed an end-to-end company profile website using the Laravel framework to strengthen the company digital visibility.'
        ],
        ARRAY['Laravel', 'MySQL', 'Bootstrap', 'Git']
    );

-- ============================================================
-- 4. SKILLS
-- ============================================================
INSERT INTO skills (name, category)
VALUES
    ('PHP',             'Language'),
    ('Python',          'Language'),
    ('JavaScript',      'Language'),

    ('Laravel',         'Framework'),
    ('CodeIgniter',     'Framework'),
    ('Flask',           'Framework'),
    ('React',           'Framework'),

    ('PostgreSQL',      'Database'),
    ('MySQL',           'Database'),
    ('Supabase',        'Database'),

    ('Apache Kafka',    'Tool'),
    ('REST API',        'Tool'),
    ('Git & GitHub',    'Tool'),
    ('Linux',           'Tool'),
    ('Docker',          'Tool');
