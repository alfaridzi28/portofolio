import { createClient } from '@/lib/supabase/server'
import type { Profile, Education, Experience, Skill } from '@/types'
import HeroSection from '@/components/public/HeroSection'
import AboutSection from '@/components/public/AboutSection'
import ExperienceSection from '@/components/public/ExperienceSection'
import EducationSection from '@/components/public/EducationSection'
import SkillsSection from '@/components/public/SkillsSection'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'

export const revalidate = 3600 // revalidate every hour

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch all data in parallel
  const [profileRes, educationsRes, experiencesRes, skillsRes] =
    await Promise.all([
      supabase.from('profiles').select('*').single(),
      supabase.from('educations').select('*').order('start_year', { ascending: false }),
      supabase.from('experiences').select('*').order('start_date', { ascending: false }),
      supabase.from('skills').select('*').order('category'),
    ])

  const profile = profileRes.data as Profile | null
  const educations = (educationsRes.data as Education[]) ?? []
  const experiences = (experiencesRes.data as Experience[]) ?? []
  const skills = (skillsRes.data as Skill[]) ?? []

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <HeroSection profile={profile} />
        <AboutSection profile={profile} />
        <ExperienceSection experiences={experiences} />
        <EducationSection educations={educations} />
        <SkillsSection skills={skills} />
      </main>
      <Footer profile={profile} />
    </div>
  )
}
