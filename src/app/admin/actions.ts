'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// ── LOGIN ──────────────────────────────────────────────────────────────────
export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    redirect('/admin/login?error=' + encodeURIComponent(error.message))
  }

  redirect('/admin/dashboard')
}

// ── LOGOUT ─────────────────────────────────────────────────────────────────
export async function logoutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/admin/login')
}

// ── PROFILE ────────────────────────────────────────────────────────────────
export async function updateProfileAction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: formData.get('full_name') as string,
      role:      formData.get('role') as string,
      role_en:   (formData.get('role_en') as string) || null,
      bio:       formData.get('bio') as string,
      bio_en:    (formData.get('bio_en') as string) || null,
      phone:     formData.get('phone') as string,
      email:     formData.get('email') as string,
      address:   formData.get('address') as string,
    })
    .eq('id', id)

  if (error) {
    redirect('/admin/profile?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  redirect('/admin/profile?success=updated')
}

// ── EDUCATIONS ─────────────────────────────────────────────────────────────
export async function createEducationAction(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.from('educations').insert({
    institution: formData.get('institution') as string,
    institution_en: (formData.get('institution_en') as string) || null,
    major:       formData.get('major') as string,
    major_en:    (formData.get('major_en') as string) || null,
    start_year:  Number(formData.get('start_year')),
    end_year:    formData.get('end_year') ? Number(formData.get('end_year')) : null,
    description: (formData.get('description') as string) || null,
  })

  if (error) {
    redirect('/admin/educations?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/educations')
  redirect('/admin/educations?success=created')
}

export async function updateEducationAction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase
    .from('educations')
    .update({
      institution: formData.get('institution') as string,
      institution_en: (formData.get('institution_en') as string) || null,
      major:       formData.get('major') as string,
      major_en:    (formData.get('major_en') as string) || null,
      start_year:  Number(formData.get('start_year')),
      end_year:    formData.get('end_year') ? Number(formData.get('end_year')) : null,
      description: (formData.get('description') as string) || null,
    })
    .eq('id', id)

  if (error) {
    redirect('/admin/educations?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/educations')
  redirect('/admin/educations?success=updated')
}

export async function deleteEducationAction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase.from('educations').delete().eq('id', id)

  if (error) {
    redirect('/admin/educations?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/educations')
  redirect('/admin/educations?success=deleted')
}

// ── SKILLS ─────────────────────────────────────────────────────────────────
export async function createSkillAction(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.from('skills').insert({
    name:     formData.get('name') as string,
    category: formData.get('category') as string,
  })

  if (error) {
    redirect('/admin/skills?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/skills')
  redirect('/admin/skills?success=created')
}

export async function updateSkillAction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase
    .from('skills')
    .update({
      name:     formData.get('name') as string,
      category: formData.get('category') as string,
    })
    .eq('id', id)

  if (error) {
    redirect('/admin/skills?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/skills')
  redirect('/admin/skills?success=updated')
}

export async function deleteSkillAction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase.from('skills').delete().eq('id', id)

  if (error) {
    redirect('/admin/skills?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/skills')
  redirect('/admin/skills?success=deleted')
}

// ── EXPERIENCES ────────────────────────────────────────────────────────────
export async function createExperienceAction(formData: FormData) {
  const supabase = await createClient()

  const description = (formData.get('description') as string)
    .split('\n').map((s) => s.trim()).filter(Boolean)
  const description_en = (formData.get('description_en') as string || '')
    .split('\n').map((s) => s.trim()).filter(Boolean)
  const tech_stack = (formData.get('tech_stack') as string)
    .split(',').map((s) => s.trim()).filter(Boolean)

  const { error } = await supabase.from('experiences').insert({
    company:    formData.get('company') as string,
    role:       formData.get('role') as string,
    role_en:    (formData.get('role_en') as string) || null,
    description,
    description_en: description_en.length > 0 ? description_en : null,
    start_date: formData.get('start_date') as string,
    end_date:   (formData.get('end_date') as string) || null,
    tech_stack,
  })

  if (error) {
    redirect('/admin/experiences?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/experiences')
  redirect('/admin/experiences?success=created')
}

export async function updateExperienceAction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const description = (formData.get('description') as string)
    .split('\n').map((s) => s.trim()).filter(Boolean)
  const description_en = (formData.get('description_en') as string || '')
    .split('\n').map((s) => s.trim()).filter(Boolean)
  const tech_stack = (formData.get('tech_stack') as string)
    .split(',').map((s) => s.trim()).filter(Boolean)

  const { error } = await supabase
    .from('experiences')
    .update({
      company:    formData.get('company') as string,
      role:       formData.get('role') as string,
      role_en:    (formData.get('role_en') as string) || null,
      description,
      description_en: description_en.length > 0 ? description_en : null,
      start_date: formData.get('start_date') as string,
      end_date:   (formData.get('end_date') as string) || null,
      tech_stack,
    })
    .eq('id', id)

  if (error) {
    redirect('/admin/experiences?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/experiences')
  redirect('/admin/experiences?success=updated')
}

export async function deleteExperienceAction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase.from('experiences').delete().eq('id', id)

  if (error) {
    redirect('/admin/experiences?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/admin/experiences')
  redirect('/admin/experiences?success=deleted')
}
