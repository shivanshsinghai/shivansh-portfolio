
-- ==========================================================
-- PORTFOLIO 2.0
-- FULL-STACK PERSONAL PORTFOLIO & CMS
-- Author: Shivansh Singh
-- Migration: 003 - Initial Portfolio Data
-- Database: PostgreSQL / Supabase
-- ==========================================================

BEGIN;


-- ==========================================================
-- 01. PERSONAL PROFILE
-- ==========================================================

INSERT INTO public.profile (

    full_name,
    short_name,
    title,
    roles,
    tagline,
    location,
    email,
    profile_image_url,
    resume_url,
    github_url,
    github_username,
    linkedin_url,
    availability,
    about,
    interests,
    is_published

)

VALUES (

    'Shivansh Singh',

    'SS',

    'Data Science & AI/ML Enthusiast',

    ARRAY[
        'Aspiring AI/ML Engineer',
        'Data Science Enthusiast',
        'Python Developer',
        'Data Analytics Enthusiast'
    ],

    'Turning data into insights and ideas into intelligent solutions.',

    'Bengaluru, India',

    'aiml.sk.singh@gmail.com',

    '/images/profile.webp',

    '/documents/resume.pdf',

    'https://github.com/shivanshsinghai',

    'shivanshsinghai',

    'https://www.linkedin.com/in/shivanshsingh-ai',

    'Open to Opportunities',

    ARRAY[
        'I am a BCA graduate from Manipal University Jaipur, currently pursuing hands-on Data Science training at PySpiders, Bengaluru.',

        'I have a strong foundation in Python, SQL, Object-Oriented Programming, Data Structures and Algorithms, and data analytics using NumPy, Pandas, and Power BI.',

        'I am passionate about Machine Learning, Generative AI, and developing intelligent, data-driven solutions to real-world problems.',

        'My goal is to become an AI/ML Engineer and contribute to the development of impactful artificial intelligence technologies.'
    ],

    ARRAY[
        'Artificial Intelligence',
        'Generative AI',
        'Emerging Technologies',
        'Fitness & Strength Training',
        'Volleyball',
        'Non-Fiction Reading'
    ],

    TRUE

);


-- ==========================================================
-- 02. SKILL CATEGORIES
-- ==========================================================

INSERT INTO public.skill_categories (

    name,
    icon,
    theme,
    is_learning,
    display_order,
    is_published

)

VALUES

    (
        'Programming',
        '</>',
        'cyan',
        FALSE,
        1,
        TRUE
    ),

    (
        'Data Science & Analytics',
        'Σ',
        'violet',
        FALSE,
        2,
        TRUE
    ),

    (
        'Data Visualization',
        '▥',
        'emerald',
        FALSE,
        3,
        TRUE
    ),

    (
        'Database Management',
        'DB',
        'amber',
        FALSE,
        4,
        TRUE
    ),

    (
        'Development Tools',
        '>_',
        'blue',
        FALSE,
        5,
        TRUE
    ),

    (
        'Currently Learning',
        'AI',
        'purple',
        TRUE,
        6,
        TRUE
    );


-- ==========================================================
-- 03. TECHNICAL SKILLS
-- ==========================================================

INSERT INTO public.skills (

    category_id,
    name,
    display_order,
    is_published

)

SELECT

    category.id,
    skill_data.skill_name,
    skill_data.display_order,
    TRUE

FROM (

    VALUES

        -- Programming

        ('Programming', 'Python', 1),
        ('Programming', 'SQL', 2),
        ('Programming', 'Object-Oriented Programming', 3),
        ('Programming', 'Data Structures & Algorithms', 4),
        ('Programming', 'Exception Handling', 5),
        ('Programming', 'File Handling', 6),

        -- Data Science & Analytics

        ('Data Science & Analytics', 'NumPy', 1),
        ('Data Science & Analytics', 'Pandas', 2),
        ('Data Science & Analytics', 'Data Cleaning', 3),
        ('Data Science & Analytics', 'Data Transformation', 4),
        ('Data Science & Analytics', 'Exploratory Data Analysis', 5),
        ('Data Science & Analytics', 'Data Aggregation', 6),

        -- Data Visualization

        ('Data Visualization', 'Power BI', 1),
        ('Data Visualization', 'Matplotlib', 2),
        ('Data Visualization', 'Seaborn', 3),
        ('Data Visualization', 'Interactive Dashboards', 4),
        ('Data Visualization', 'KPI Reporting', 5),

        -- Database Management

        ('Database Management', 'Oracle SQL', 1),
        ('Database Management', 'Relational Databases', 2),
        ('Database Management', 'Joins', 3),
        ('Database Management', 'Subqueries', 4),
        ('Database Management', 'Window Functions', 5),
        ('Database Management', 'Aggregate Functions', 6),

        -- Development Tools

        ('Development Tools', 'Git', 1),
        ('Development Tools', 'GitHub', 2),
        ('Development Tools', 'VS Code', 3),
        ('Development Tools', 'Jupyter Notebook', 4),

        -- Currently Learning

        ('Currently Learning', 'Machine Learning', 1),
        ('Currently Learning', 'Artificial Intelligence', 2),
        ('Currently Learning', 'Generative AI', 3),
        ('Currently Learning', 'Large Language Models', 4)

) AS skill_data (
    category_name,
    skill_name,
    display_order
)

JOIN public.skill_categories AS category

ON category.name = skill_data.category_name;


-- ==========================================================
-- 04. EDUCATION
-- ==========================================================

INSERT INTO public.education (

    degree,
    institution,
    location,
    graduation_year,
    display_order,
    is_published

)

VALUES

    (
        'Bachelor of Computer Applications',
        'Manipal University Jaipur',
        'Jaipur, Rajasthan',
        2026,
        1,
        TRUE
    ),

    (
        'Higher Secondary Certificate - PCMB',
        'Bhartiya Vidya Bhavans',
        'Mumbai, Maharashtra',
        2023,
        2,
        TRUE
    ),

    (
        'Secondary School Certificate',
        'St. Mary English High School',
        'Mumbai, Maharashtra',
        2021,
        3,
        TRUE
    );


-- ==========================================================
-- 05. PROFESSIONAL TRAINING
-- ==========================================================

INSERT INTO public.training (

    title,
    institution,
    location,
    start_date,
    end_date,
    is_ongoing,
    description,
    display_order,
    is_published

)

VALUES

    (
        'Python With Data Science',
        'PySpiders, Basavanagudi',
        'Bengaluru, India',
        DATE '2026-09-01',
        NULL,
        TRUE,
        'Hands-on training in Python, SQL, NumPy, Pandas, Power BI, Machine Learning and Generative AI.',
        1,
        TRUE
    ),

    (
        'AI Career Accelerator',
        'Be10X',
        'Mumbai, India',
        DATE '2026-03-01',
        DATE '2026-05-01',
        FALSE,
        'Explored AI tools, workflow automation, productivity and practical AI-driven problem-solving.',
        2,
        TRUE
    );


-- ==========================================================
-- 06. CERTIFICATIONS
-- ==========================================================

INSERT INTO public.certifications (

    title,
    issuer,
    platform,
    issued_date,
    duration_hours,
    credential_id,
    credential_url,
    description,
    skills,
    display_order,
    is_published

)

VALUES

    (
        'Python for Data Science & AI: Hands-On Development',

        'IBM',

        'Coursera',

        DATE '2025-03-01',

        24,

        'B60GCH4I4QFA',

        'https://coursera.org/account/accomplishments/verify/B60GCH4I4QFA',

        'Developed foundational Python programming skills for Data Science and Artificial Intelligence.',

        ARRAY[
            'Python',
            'Data Structures',
            'Python Programming',
            'Data Science',
            'Artificial Intelligence'
        ],

        1,

        TRUE
    ),

    (
        'Databases and SQL for Data Science with Python',

        'IBM',

        'Coursera',

        DATE '2025-04-01',

        18,

        '6H3DTXOG9NJZ',

        'https://coursera.org/account/accomplishments/verify/6H3DTXOG9NJZ',

        'Developed skills in relational databases, SQL queries, joins, database management and data analysis using Python.',

        ARRAY[
            'SQL',
            'Database Management',
            'Relational Databases',
            'Data Analysis',
            'Python',
            'Joins'
        ],

        2,

        TRUE
    ),

    (
        'Python Project for Data Science',

        'IBM',

        'Coursera',

        DATE '2025-03-01',

        7,

        'K8TCZNGRASSZ',

        'https://coursera.org/account/accomplishments/verify/K8TCZNGRASSZ',

        'Applied Python programming and data analysis skills through a practical Data Science project.',

        ARRAY[
            'Python',
            'Data Science',
            'Data Analysis',
            'Problem Solving'
        ],

        3,

        TRUE
    );


-- ==========================================================
-- 07. PUBLICATIONS
-- ==========================================================

INSERT INTO public.publications (

    title,
    subtitle,
    author,
    category,
    publication_type,
    publication_date,
    genre,
    description,
    chapters,
    pages,
    themes,
    cover_image_url,
    pdf_url,
    download_filename,
    is_free,
    allow_download,
    is_published,
    display_order

)

VALUES (

    'The Man Who Built His Own Mountain',

    'A Guide to Discipline, Vision, and the Inner Work That Actually Lasts',

    'Shivansh Singh',

    'Independent Authorship',

    'Book',

    DATE '2026-06-21',

    'Non-fiction',

    ARRAY[
        'A 15-chapter personal development book exploring self-discipline, mental resilience, intentional living, consistency, Stoic philosophy and inner transformation.',

        'Drawing from personal experiences, books and insights from high performers, it presents a practical framework for overcoming limitations, developing lasting habits and pursuing excellence beyond temporary motivation.'
    ],

    15,

    55,

    ARRAY[
        'Self-Discipline',
        'Mental Resilience',
        'Stoic Philosophy',
        'Consistency',
        'Intentional Living',
        'Personal Growth',
        'Inner Transformation'
    ],

    '/images/book-cover.webp',

    '/documents/the-man-who-built-his-own-mountain.pdf',

    'The Man Who Built His Own Mountain - Shivansh Singh.pdf',

    TRUE,

    TRUE,

    TRUE,

    1

);


-- ==========================================================
-- 08. SITE SETTINGS
-- ==========================================================

INSERT INTO public.site_settings (

    site_name,
    site_title,
    site_description,
    site_url,
    contact_enabled,
    github_sync_enabled,
    maintenance_mode,
    footer_text

)

VALUES (

    'Shivansh Singh',

    'Shivansh Singh | AI/ML & Data Science Portfolio',

    'Professional portfolio of Shivansh Singh, a Data Science and AI/ML enthusiast showcasing technical skills, projects, certifications, education and publications.',

    'https://shivansh-portfolio-rosy.vercel.app/',

    TRUE,

    TRUE,

    FALSE,

    NULL

);


-- ==========================================================
-- 09. VALIDATE INITIAL RECORD COUNTS
-- ==========================================================

DO $$

BEGIN

    IF (SELECT COUNT(*) FROM public.profile) <> 1
    OR (SELECT COUNT(*) FROM public.skill_categories) <> 6
    OR (SELECT COUNT(*) FROM public.skills) <> 31
    OR (SELECT COUNT(*) FROM public.education) <> 3
    OR (SELECT COUNT(*) FROM public.training) <> 2
    OR (SELECT COUNT(*) FROM public.certifications) <> 3
    OR (SELECT COUNT(*) FROM public.publications) <> 1
    OR (SELECT COUNT(*) FROM public.site_settings) <> 1

    THEN

        RAISE EXCEPTION
            'Portfolio seed validation failed. Migration rolled back.';

    END IF;

END;

$$;


-- ==========================================================
-- COMPLETE INITIAL DATA MIGRATION
-- ==========================================================

COMMIT;


-- ==========================================================
-- END OF MIGRATION 003
-- ==========================================================
