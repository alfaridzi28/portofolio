'use client'
import { OwnerNav } from './OwnerNav'
import Image from 'next/image'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  KeyboardSensor,
  PointerSensor,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Plus,
  Undo2,
  Upload,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Eye,
  LogOut,
  KeyRound,
  History,
  X,
  Check,
  Archive,
  RotateCcw,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { link, show, split } from './model'
import Login from './Login'
import Portfolio from './Portfolio'
const groups = {
  settings: [
    'Profil & tampilan',
    'fullName focus mark job email avatar cv languages effect intro* headline* about* bio* roles* cta* quick* talk* contact* aiIntro* search* empty* offline* footer* seo* summary* og tour* turn* techCta* explore* assemble* explode* listView* cardsView* readMore* study* toTop*',
  ],
  sections: ['Susunan halaman', 'label* title* body*'],
  menu: ['Menu desktop', 'target label* iconName'],
  mobile: ['Menu ponsel', 'target label* iconName'],
  jobs: ['Pengalaman', 'title role* start end body* tags'],
  parts: ['Komponen laptop', 'label* title* body* tags'],
  skills: ['Keahlian', 'title category icon body*'],
  stats: ['Statistik', 'title* value'],
  ai: ['Alat AI', 'title heading* body* sample'],
  steps: ['Tahapan AI', 'title* body*'],
  projects: [
    'Karya',
    'title* body* cover phone alt* problem* role* solution* result* tags gallery video url github',
  ],
  blocks: ['Blok & contoh AI', 'section tool step title* body* image alt* label* url'],
  edu: ['Pendidikan & sertifikat', 'title* role* start end body*'],
  links: ['Tautan kontak', 'title url'],
}
const names = {
  ...{
    tour: 'Mainkan tur',
    turn: 'Petunjuk memutar laptop',
    techCta: 'Lihat teknologi',
    explore: 'Jelajahi keahlian',
    assemble: 'Rakit kembali',
    explode: 'Bongkar laptop',
    listView: 'Lihat daftar',
    cardsView: 'Tumpukan kartu',
    readMore: 'Baca selengkapnya',
    study: 'Baca studi kasus',
    toTop: 'Ke atas',
  },
  phone: 'Gambar versi ponsel',
  fullName: 'Nama lengkap',
  focus: 'Nama yang disorot',
  job: 'Jabatan',
  mark: 'Inisial',
  email: 'Email publik',
  avatar: 'Foto',
  cv: 'CV',
  languages: 'Bahasa di beranda (pisahkan dengan koma)',
  effect: 'Visual',
  intro: 'Pembuka',
  headline: 'Judul profil',
  about: 'Tentang saya',
  bio: 'Keseharian',
  roles: 'Peran flip (pisahkan dengan koma)',
  cta: 'Tombol utama',
  quick: 'Tampilan ringkas',
  talk: 'Tombol kontak',
  contact: 'Ajakan kontak',
  aiIntro: 'Pengantar AI',
  search: 'Pencarian',
  empty: 'Pesan kosong',
  offline: 'Pesan offline',
  footer: 'Footer',
  seo: 'Judul SEO',
  summary: 'Deskripsi SEO',
  og: 'Gambar sosial (URL HTTPS)',
  label: 'Label',
  title: 'Nama / judul',
  body: 'Deskripsi',
  target: 'Bagian tujuan',
  iconName: 'Ikon',
  role: 'Peran / bidang',
  start: 'Mulai',
  end: 'Selesai (kosong jika aktif)',
  tags: 'Teknologi (pisahkan dengan koma)',
  category: 'Kategori',
  icon: 'Gambar ikon',
  value: 'Angka',
  heading: 'Judul contoh',
  sample: 'Tandai sebagai simulasi',
  cover: 'Sampul',
  alt: 'Deskripsi gambar',
  problem: 'Kebutuhan',
  solution: 'Solusi',
  result: 'Hasil',
  gallery: 'Galeri (URL dipisahkan koma)',
  video: 'Video MP4 (URL HTTPS)',
  url: 'URL situs',
  github: 'URL GitHub publik',
  section: 'Halaman atau karya',
  tool: 'Alat AI',
  step: 'Tahap AI',
  image: 'Gambar',
}
function Row({ item, chosen, choose, shift, index, end, label }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 2 : 0 }}
      className={'sortRow ' + (chosen ? 'chosen' : '')}
    >
      <button className="handle" aria-label={'Seret ' + label} {...attributes} {...listeners}>
        <GripVertical size={16} />
      </button>
      <button className="rowLabel" onClick={choose}>
        <span>{label}</span>
        {(item.draft || item.archived) && <small>{item.archived ? 'Arsip' : 'Draf'}</small>}
      </button>
      <button disabled={!index} aria-label="Naik" onClick={() => shift(index - 1)}>
        <ArrowUp size={15} />
      </button>
      <button disabled={end} aria-label="Turun" onClick={() => shift(index + 1)}>
        <ArrowDown size={15} />
      </button>
    </div>
  )
}
function Gallery({ urls, change }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const items = urls.map((url, i) => ({ id: 'image-' + i, url }))
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (over)
          change(
            arrayMove(
              urls,
              items.findIndex((x) => x.id === active.id),
              items.findIndex((x) => x.id === over.id),
            ),
          )
      }}
    >
      <SortableContext items={items.map((x) => x.id)} strategy={verticalListSortingStrategy}>
        {items.map((x, i) => (
          <div className="galleryRow" key={x.id}>
            {link(x.url) && <Image unoptimized width={48} height={40} loading="lazy" src={x.url} alt="" />}
            <Row
              item={x}
              label={'Gambar ' + (i + 1)}
              index={i}
              end={i === items.length - 1}
              shift={(j) => change(arrayMove(urls, i, j))}
              choose={() => link(x.url) && window.open(link(x.url), '_blank', 'noopener,noreferrer')}
            />
            <button
              aria-label={'Keluarkan gambar ' + (i + 1)}
              onClick={() => change(urls.filter((_, index) => index !== i))}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </SortableContext>
    </DndContext>
  )
}
function Input({ field, item, doc, edit, group, notify }) {
  const k = field.replace('*', ''),
    multi = field.endsWith('*')
  const options = {
    section: [...doc.sections, ...doc.projects],
    target: doc.sections,
    tool: doc.ai,
    step: doc.steps,
    iconName: ['home', 'career', 'skills', 'projects', 'contact', 'about', 'education', 'ai'],
    effect: ['auto', 'flat', 'off'],
  }[k]
  const url = ['image', 'cv', 'icon', 'cover', 'phone', 'url', 'video', 'github', 'avatar', 'og'].includes(
    k,
  )
  const upload = ['image', 'cv', 'icon', 'cover', 'phone', 'gallery', 'avatar'].includes(k)
  async function media(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (
      !file.size ||
      !(k === 'cv'
        ? file.type === 'application/pdf'
        : ['image/png', 'image/webp', 'image/jpeg'].includes(file.type))
    )
      return notify('Pilih berkas yang sesuai dengan format unggahan.')
    if (file.size > 3 * 1024 * 1024) return notify('Ukuran maksimum 3 MB.')
    const id = crypto.randomUUID()
    const reader = new FileReader()
    reader.onload = async () => {
      const { error } = await createClient()
        .from('portfolio_media')
        .insert({ id, mime: file.type, payload: String(reader.result).split(',')[1] })
      if (error) return notify('Unggahan gagal. Periksa format atau masuk kembali.')
      edit(k, k === 'gallery' ? (old) => [...split(old), '/media/' + id].join(',') : '/media/' + id)
    }
    reader.onerror = () => notify('Berkas tidak terbaca.')
    reader.readAsDataURL(file)
  }
  if (k === 'sample')
    return (
      <label className="tick">
        <input type="checkbox" checked={!!item[k]} onChange={(e) => edit(k, e.target.checked)} /> {names[k]}
      </label>
    )
  if (options)
    return (
      <label>
        {names[k]}
        <select value={item[k] || ''} onChange={(e) => edit(k, e.target.value)}>
          <option value="">Pilih…</option>
          {options.map((o) => (
            <option key={o.id || o} value={o.id || o}>
              {o.label || o.title || o.id || o}
            </option>
          ))}
        </select>
      </label>
    )
  return (
    <div className={multi ? 'duo' : ''}>
      {(multi ? [k, k + 'En'] : [k]).map((key) => {
        const props = {
          value: item[key] ?? '',
          onChange: (e) => edit(key, e.target.value),
          placeholder: key.endsWith('En') ? 'Mengikuti versi ID jika kosong' : url ? 'https://…' : '',
        }
        return (
          <label key={key}>
            {names[k]} {multi ? (key === k ? '· ID' : '· EN') : ''}
            {[
              'body',
              'bio',
              'about',
              'intro',
              'aiIntro',
              'summary',
              'solution',
              'problem',
              'result',
            ].includes(k) ? (
              <textarea rows={k === 'body' ? 5 : 3} {...props} />
            ) : (
              <input
                type={
                  group === 'jobs' && ['start', 'end'].includes(k)
                    ? 'date'
                    : k === 'email'
                      ? 'email'
                      : k === 'value'
                        ? 'number'
                        : 'text'
                }
                {...props}
              />
            )}
          </label>
        )
      })}
      {k === 'gallery' && split(item[k]).length > 0 && (
        <Gallery urls={split(item[k])} change={(values) => edit(k, values.join(','))} />
      )}
      {upload && (
        <label className="upload">
          <Upload size={14} /> Unggah {k === 'cv' ? 'PDF' : 'gambar'} · maks. 3 MB
          <input
            hidden
            type="file"
            accept={k === 'cv' ? 'application/pdf' : 'image/jpeg,image/webp,image/png'}
            onChange={media}
          />
        </label>
      )}
      {url && item[k] && !link(item[k]) && <p role="alert">Gunakan tautan HTTPS.</p>}
      {upload && k !== 'cv' && k !== 'gallery' && link(item[k]) && (
        <Image unoptimized width={220} height={150} src={item[k]} className="thumb" alt="Pratinjau" />
      )}
    </div>
  )
}
function validateDraft(doc, d) {
  if (['menu', 'mobile'].some((k) => doc[k].some((x) => !x.archived && !x.draft && !x.target)))
    return 'Pilih tujuan menu yang aktif.'
  const s = d.settings[0]
  if (!s.fullName?.trim() || !s.focus || !s.job || !s.email?.includes('@'))
    return 'Lengkapi profil dan email.'
  if (!d.sections.some((z) => z.id === 'home')) return 'Beranda harus aktif.'
  for (const [group, list] of Object.entries(d)) {
    for (const x of list) {
      const warn = groups[group][0] + ' · ' + (x.title || x.label || x.id)
      if (
        [
          'sections',
          'jobs',
          'projects',
          'skills',
          'ai',
          'steps',
          'edu',
          'links',
          'stats',
          'parts',
        ].includes(group) &&
        !x.title?.trim()
      )
        return 'Lengkapi judul di ' + warn
      if (
        group === 'jobs' &&
        (!x.start ||
          !Number.isFinite(Date.parse(x.start)) ||
          (x.end && (!Number.isFinite(Date.parse(x.end)) || x.end < x.start)))
      )
        return 'Periksa tanggal di ' + warn
      if (group === 'stats' && x.value && !/^\d{1,7}$/.test(x.value))
        return 'Gunakan bilangan bulat di ' + warn
      if (
        ['url', 'github', 'icon', 'image', 'cover', 'phone', 'video', 'avatar', 'cv', 'og'].some(
          (k) => x[k] && !link(x[k]),
        ) ||
        split(x.gallery).some((url) => !link(url))
      )
        return 'Periksa tautan di ' + warn
      if (group === 'links' && !link(x.url)) return 'Lengkapi URL di ' + warn
      if (group === 'blocks' && (x.tool || x.step ? !(x.tool && x.step) : !x.section))
        return 'Pilih halaman atau pasangan alat dan tahap AI.'
    }
  }
  for (const k of ['menu', 'mobile'])
    if (new Set(d[k].map((x) => x.target)).size !== d[k].length) return 'Tujuan menu tidak boleh ganda.'
  return ''
}
export default function Studio({ draft, published }) {
  const [doc, replace] = useState(draft.body),
    [group, tab] = useState('settings'),
    [id, select] = useState('site'),
    [message, notify] = useState('Draf tersimpan'),
    [mode, open] = useState('editor'),
    [log, revisions] = useState([]),
    [busy, lock] = useState(false),
    [undo, remember] = useState([])
  const db = createClient(),
    rev = useRef(draft.revision),
    live = useRef(published.revision),
    saved = useRef(draft.body),
    pending = useRef(Promise.resolve(true)),
    latest = useRef(doc)
  const proposed = show(doc),
    navigation = group === 'mobile' && proposed.mobile.length ? proposed.mobile : proposed.menu
  const list = doc[group],
    item = list.find((x) => x.id === id) || list[0]
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  function update(next) {
    const previous = latest.current
    remember((stack) => [...stack.slice(-29), previous])
    replace(next)
    latest.current = next
    notify('Perubahan belum disimpan')
  }
  function edit(k, v) {
    const current = latest.current
    update({
      ...current,
      [group]: current[group].map((x) =>
        x.id === item.id ? { ...x, [k]: typeof v === 'function' ? v(x[k]) : v } : x,
      ),
    })
  }
  function reorder(from, to) {
    if (from !== to) update({ ...doc, [group]: arrayMove(list, from, to) })
  }
  function save(body) {
    pending.current = pending.current
      .then(async () => {
        if (saved.current === body) {
          if (latest.current === body) notify('Draf tersimpan')
          return true
        }
        notify('Menyimpan…')
        const { data, error } = await db
          .from('portfolio_documents')
          .update({ body })
          .eq('slot', 'draft')
          .eq('revision', rev.current)
          .select('revision')
          .single()
        if (error) {
          notify('Gagal menyimpan. Periksa koneksi dan sesi, atau muat ulang jika draf diedit di tab lain.')
          return false
        }
        rev.current = data.revision
        saved.current = body
        if (body === latest.current) notify('Draf tersimpan')
        return true
      })
      .catch(() => {
        notify('Tidak tersambung. Simpan lagi sebelum keluar.')
        return false
      })
    return pending.current
  }
  const saveRef = useRef(save)
  useEffect(() => {
    saveRef.current = save
  })
  useEffect(() => {
    // Queue undo even when it returns to the last saved version during an in-flight write.
    const timer = setTimeout(() => saveRef.current(doc), 900)
    const warn = (e) => {
      if (saved.current !== latest.current) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', warn)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeunload', warn)
    }
  }, [doc])
  async function publish() {
    const output = proposed,
      error = validateDraft(doc, proposed)
    if (error) return notify(error)
    if (!confirm('Terbitkan perubahan yang aktif? Item bertanda Draf dan Arsip tidak akan tampil.')) return
    lock(true)
    try {
      if (!(await save(doc))) return
      const { data, error } = await db
        .from('portfolio_documents')
        .update({ body: output })
        .eq('slot', 'live')
        .eq('revision', live.current)
        .select('revision')
        .single()
      if (error) return notify('Penerbitan gagal. Periksa sesi dan versi terakhir sebelum mencoba lagi.')
      live.current = data.revision
      const refreshed = await fetch('/admin/refresh', {
        method: 'POST',
        redirect: 'error',
        headers: { 'X-Portfolio-Action': 'refresh' },
      }).catch(() => null)
      if (refreshed?.status !== 204)
        return notify(
          'Versi ' +
            data.revision +
            ' terbit. Halaman publik akan diperbarui otomatis setelah cache kedaluwarsa.',
        )
      notify('Versi ' + data.revision + ' terbit. Buka situs untuk memeriksa.')
    } catch {
      notify('Koneksi terputus. Periksa versi terakhir sebelum mencoba lagi.')
    } finally {
      lock(false)
    }
  }
  async function logs() {
    const { data, error } = await db
      .from('portfolio_history')
      .select('revision,saved_at')
      .order('revision', { ascending: false })
      .limit(30)
    if (error) return notify('Tidak bisa memuat riwayat.')
    revisions(data)
    open('history')
  }
  async function restore(version) {
    const { data, error } = await db
      .from('portfolio_history')
      .select('body')
      .eq('revision', version)
      .single()
    if (error || !data) return notify('Versi ini belum dapat dibuka. Periksa koneksi lalu coba lagi.')
    if (
      data &&
      confirm(
        'Salin konten versi terbitan ini ke draf? Semua draf saat ini akan diganti. Anda dapat mengurungkan sebelum keluar.',
      )
    ) {
      const base = data.body
      const merged = { ...base }
      for (const key of Object.keys(doc))
        merged[key] = [
          ...(base[key] || []),
          ...doc[key]
            .filter((x) => !base[key]?.some((y) => y.id === x.id))
            .map((x) => ({ ...x, draft: true })),
        ]
      update(merged)
      open('editor')
    }
  }
  const label = (x) =>
    x.label || x.title || x.fullName || doc.sections.find((y) => y.id === x.target)?.label || 'Item baru'
  const choose = (g) => {
    tab(g)
    select(doc[g][0]?.id)
  }
  function add() {
    const x = { id: crypto.randomUUID(), draft: true }
    update({ ...doc, [group]: [...list, x] })
    select(x.id)
  }
  function back() {
    open('editor')
  }
  if (mode === 'backup') return <Login backup done={back} />
  if (mode === 'preview')
    return (
      <>
        <button className="primary endPreview" onClick={back}>
          Kembali ke editor
        </button>
        <Portfolio data={proposed} preview />
      </>
    )

  return (
    <div className="admin">
      <header className="adminTop">
        <Link
          href="/"
          prefetch={false}
          className="mark"
          onNavigate={(e) => {
            if (
              saved.current !== latest.current &&
              !confirm('Draf belum tersimpan. Tetap tinggalkan editor?')
            )
              e.preventDefault()
          }}
        >
          RAF<em>.</em>
        </Link>
        <div className="adminTools">
          <button
            disabled={!undo.length || busy}
            onClick={() => {
              const last = undo[undo.length - 1]
              latest.current = last
              replace(last)
              remember(undo.slice(0, -1))
              notify('Perubahan diurungkan')
            }}
          >
            <Undo2 /> Urungkan
          </button>
          <button onClick={() => save(doc)}>
            <Check /> Simpan
          </button>
          <button
            onClick={() => {
              const issue = validateDraft(doc, proposed)
              if (issue) notify(issue)
              else open('preview')
            }}
          >
            <Eye /> Pratinjau
          </button>
          <button className="primary" disabled={busy} onClick={publish}>
            Terbitkan
          </button>
        </div>
      </header>
      <div className="saveStatus" role="status">
        {message}
      </div>
      <div className="adminGrid">
        <aside>
          <p className="ownerLabel">Superadmin</p>
          <OwnerNav
            page="dashboard"
            before={(e) => {
              if (
                saved.current !== latest.current &&
                !confirm('Draf belum tersimpan. Tetap tinggalkan editor?')
              )
                e.preventDefault()
            }}
          />
          <p className="micro">Studio / Konten</p>
          <nav>
            {Object.entries(groups).map(([key, [name]]) => (
              <button
                className={group === key && mode === 'editor' ? 'current' : ''}
                key={key}
                onClick={() => {
                  back()
                  choose(key)
                }}
              >
                {name}
              </button>
            ))}
          </nav>
          <div className="sideActions">
            <button onClick={logs}>
              <History /> Riwayat
            </button>
            <button onClick={() => open('backup')}>
              <KeyRound /> Perangkat cadangan
            </button>
            <button
              onClick={async () => {
                if (await save(doc)) {
                  const { error } = await db.auth.signOut({ scope: 'local' })
                  if (error) return notify('Gagal keluar. Periksa koneksi dan coba lagi.')
                  location.replace('/admin/login')
                }
              }}
            >
              <LogOut /> Keluar
            </button>
          </div>
        </aside>
        {mode === 'history' ? (
          <div className="adminPanel">
            <button onClick={back}>
              <X /> Tutup
            </button>
            <h1>Riwayat terbit</h1>
            {!log.length && <p>Versi sebelumnya akan muncul setelah Anda menerbitkan perubahan.</p>}
            {log.map((v) => (
              <div className="sortRow" key={v.revision}>
                v{v.revision} · {new Date(v.saved_at).toLocaleString('id-ID')}{' '}
                <button onClick={() => restore(v.revision)}>Pulihkan ke draf</button>
              </div>
            ))}
          </div>
        ) : (
          <main>
            <div className="panelTop">
              <h1>{groups[group][0]}</h1>
              {!['settings', 'parts'].includes(group) && (
                <button className="chip" onClick={add}>
                  <Plus /> Tambah
                </button>
              )}
            </div>
            <p>
              {{
                menu: 'Seret pegangan untuk menyusun menu. Tautan ke bagian yang belum terbit disembunyikan.',
                mobile:
                  'Jika kosong, urutan mengikuti desktop. Lebih dari lima tujuan otomatis masuk ke Lainnya.',
                jobs: 'Urutkan dari yang terbaru. Gunakan baris baru untuk tiap tanggung jawab.',
                blocks:
                  'Pilih bagian atau karya untuk membuat blok. Untuk contoh AI khusus, pilih alat dan tahap, lalu isi deskripsi.',
                settings:
                  'Ubah isi halaman dan terjemahan. Efek auto memakai 3D, flat memakai ilustrasi dan off meminimalkan gerak.',
                projects:
                  'Tambahkan karya saat siap. Kosongkan URL privat. Pilih Aktif lalu Terbitkan untuk menampilkan karya.',
              }[group] || 'Simpan sebagai draf, periksa pratinjau, lalu terbitkan perubahan.'}
            </p>
            {['menu', 'mobile'].includes(group) && (
              <div className="menuPreview">
                <span className="micro">Urutan saat terbit</span>
                {navigation.map((x, i) => (
                  <span key={x.id}>
                    {x.label || doc.sections.find((y) => y.id === x.target)?.label || 'Menu ' + (i + 1)}
                  </span>
                ))}
              </div>
            )}
            <div className="editGrid">
              {group !== 'settings' && (
                <div className="sortable">
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={({ active, over }) => {
                      if (over)
                        reorder(
                          list.findIndex((x) => x.id === active.id),
                          list.findIndex((x) => x.id === over.id),
                        )
                    }}
                  >
                    <SortableContext items={list.map((x) => x.id)} strategy={verticalListSortingStrategy}>
                      {list.map((x, i) => (
                        <Row
                          item={x}
                          key={x.id}
                          chosen={item === x}
                          choose={() => select(x.id)}
                          label={label(x)}
                          shift={(to) => reorder(i, to)}
                          index={i}
                          end={i === list.length - 1}
                        />
                      ))}
                    </SortableContext>
                  </DndContext>
                </div>
              )}
              {item ? (
                <div key={group + item.id} className="fields">
                  {group !== 'settings' && !(group === 'sections' && item.id === 'home') && (
                    <div className="panelTop">
                      <label className="tick">
                        <input
                          type="checkbox"
                          checked={!item.draft}
                          onChange={(e) => edit('draft', !e.target.checked)}
                        />{' '}
                        Aktif saat diterbitkan
                      </label>
                      <button onClick={() => edit('archived', !item.archived)}>
                        {item.archived ? <RotateCcw /> : <Archive />}
                        {item.archived ? 'Pulihkan' : 'Arsipkan'}
                      </button>
                    </div>
                  )}
                  {groups[group][1]
                    .split(' ')
                    .filter(
                      (k) =>
                        !(
                          group === 'stats' &&
                          ['years', 'tools', 'work'].includes(item.id) &&
                          k === 'value'
                        ),
                    )
                    .map((k) => (
                      <Input
                        key={k}
                        field={k}
                        edit={edit}
                        notify={notify}
                        item={item}
                        group={group}
                        doc={doc}
                      />
                    ))}
                </div>
              ) : (
                <p>Belum ada item. Pilih Tambah untuk memulai.</p>
              )}
            </div>
          </main>
        )}
      </div>
    </div>
  )
}
