export interface Profile {
  id: string
  full_name: string
  role: string
  role_en: string | null
  bio: string | null
  bio_en: string | null
  phone: string | null
  email: string
  address: string | null
  avatar_url: string | null
  linkedin_url: string | null
  github_url: string | null
  created_at: string
  updated_at: string
}

export interface Education {
  id: string
  institution: string
  institution_en: string | null
  major: string
  major_en: string | null
  start_year: string
  end_year: string | null
  description: string | null
  created_at: string
  updated_at: string
}

export interface Experience {
  id: string
  company: string
  role: string
  role_en: string | null
  description: string[]
  description_en: string[] | null
  start_date: string
  end_date: string | null
  tech_stack: string[]
  created_at: string
  updated_at: string
}

export interface Skill {
  id: string
  name: string
  category: string
  icon_url: string | null
  created_at: string
  updated_at: string
}
