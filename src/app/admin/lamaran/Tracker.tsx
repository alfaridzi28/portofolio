'use client'
import { useRef, useState } from 'react'
import { Search, Plus, Pencil, ArrowUpRight, ChevronDown } from 'lucide-react'
import { keys, fields, stages, multiline, wib, matches, pending, https, type Entry } from './model'
import { save } from './save'

function when(s: string) {
  return new Date(s).toLocaleString('id-ID', { dateStyle:'medium',timeStyle:'short', timeZone:'Asia/Jakarta' })+' WIB'
}
function date(s:string) {return s.split('-').reverse().join('/')}
function LinkOut({url,children}:{url?:string;children:string}) {
  return https(url) ? <a href={url} target="_blank" rel="noreferrer">{children} <ArrowUpRight size={15}/></a> : null
}
function Editor({item,close,done}:{item:Partial<Entry>;close:()=>void;done:(row:Entry)=>void}) {
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const lock = useRef(false)
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if(lock.current)return
    const form=new FormData(e.currentTarget)
    lock.current=true
    setBusy(true)
    setError('')
    try{
      const result=await save(form)
      if('entry' in result)done(result.entry)
      else setError(result.error)
    } catch {setError('Belum ada konfirmasi simpan. Periksa daftar sebelum mencoba lagi.')}
    finally{lock.current=false;setBusy(false)}
  }
  return <dialog ref={node=>{if(node && !node.open)node.showModal()}} className="jobEditor"
    aria-labelledby="formTitle" onCancel={e=>{e.preventDefault();if(!busy)close()}}>
    <form onSubmit={submit} autoComplete="off">
      <h2 id="formTitle">{item.id?'Ubah catatan':'Catat lamaran'}</h2>
      <p>Perubahan hanya disimpan di sini. Tidak mengirim email.</p>
      <input type="hidden" name="id" value={item.id??''}/>
      <input type="hidden" name="updated_at" value={item.updated_at??''}/>
      <div className="jobFields">
        <label>Perusahaan<input name="company" required maxLength={200} defaultValue={item.company}/></label>
        <label>Posisi<input name="position_name" required maxLength={200} defaultValue={item.position_name}/></label>
        <label>Status<select name="stage" defaultValue={item.stage}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Tindak lanjut<input type="date" name="follow_up" defaultValue={item.follow_up??''}/></label>
        <label className="jobWide">Waktu pengiriman (WIB)<input type="datetime-local" name="applied_at" defaultValue={item.applied_at?wib(item.applied_at):''}/></label>
        {keys.map(k=><label key={k} className={multiline.includes(k)?'jobWide':''}>{fields[k]}
          {multiline.includes(k)? <textarea rows={3} maxLength={4000} name={k} defaultValue={item.profile?.[k]}/> :
            <input name={k} defaultValue={item.profile?.[k]} maxLength={1200}
              type={({interview:'datetime-local',deadline:'date',checked:'date',source:'url',proof:'url',email:'email',phone:'tel'} as Record<string,string>)[k]||'text'}/>}
        </label>)}
      </div>
      <footer>{error && <p role="alert">{error}</p>}
        <button type="button" disabled={busy} onClick={close}>Batal</button>
        <button className="jobMain" disabled={busy}>{busy?'Menyimpan…':'Simpan'}</button>
      </footer>
    </form>
  </dialog>
}
function Card({item,edit,today}:{item:Entry;edit:()=>void;today:string}) {
  const p=item.profile
  const due=item.follow_up && pending(item) && item.follow_up<=today
  return <article className="jobCard">
    <div className="jobLine"><span className="jobTag">{item.stage}</span>
      {item.applied_at && <span>Dilamar {when(item.applied_at)}</span>}
      <button onClick={edit} aria-label={'Ubah '+item.company}><Pencil size={15}/>Ubah</button>
    </div>
    <h2>{item.company}</h2>
    <b>{item.position_name}</b>{p.location && <span> · {p.location}</span>}
    {p.about && <p>{p.about}</p>}
    <div className="jobContact">
      <div><small>Rekrutmen</small>{p.recruiter || 'Nama belum diketahui'}{p.email && <div>{p.email}</div>}</div>
      <div><small>Nomor rekrutmen</small>{p.phone || 'Belum tersedia'}</div>
    </div>
    {p.office && <p>Kontak umum · {p.office}</p>}
    {p.interview && <p><b>Tes / wawancara · {p.interview.replace('T',' ')} WIB</b></p>}
    {item.follow_up && pending(item) && <p className={due?'due':''}>Tindak lanjut · {date(item.follow_up)}{due?' · Perlu perhatian':''}</p>}
    <div className="jobLinks">
      <LinkOut url={p.source}>Lowongan</LinkOut>
      <LinkOut url={p.proof}>{item.applied_at?'Bukti lamaran':'Buka draf / formulir'}</LinkOut>
    </div>
    <details>
      <summary>Detail dan riwayat <ChevronDown size={16}/></summary>
      <dl>{keys.filter(k=>!['about','location','office','email','recruiter','phone','interview','source','proof'].includes(k))
        .map(k=>(p[k]||k==='salary'||k==='deadline')&&<div key={k}><dt>{fields[k]}</dt>
          <dd>{p[k]||'Tidak dicantumkan'}</dd></div>)}</dl>
      <ol>{item.history.slice().reverse().map(h=><li key={h.at}><b>{h.stage}</b> {when(h.at)}</li>)}</ol>
    </details>
  </article>
}
export default function Tracker({initial,now}:{initial:Entry[];now:string}) {
  const [items,setItems]=useState(initial)
  const [editor,edit]=useState<Partial<Entry>|null>(null)
  const [query,search]=useState('')
  const [stage,filter]=useState('')
  const [notice,notify]=useState('')
  const today=wib(now).slice(0,10)
  const due=(x:Entry)=>pending(x) && x.follow_up && x.follow_up<=today
  const visible=items.filter(x=>(stage==='all'?true:stage==='due'?due(x):stage==='sent'?x.applied_at:stage?x.stage===stage:x.stage!=='Arsip') && matches(x,query))
  function done(row:Entry) {
    setItems(old=>[row,...old.filter(x=>x.id!==row.id)])
    edit(null); filter(row.stage==='Arsip'?'Arsip':''); search('');notify('Tersimpan · '+row.company)
    document.getElementById('jobSearch')?.scrollIntoView({block:'center'})
  }
  return <section className="jobDesk">
    <div className="ownerStats">{[
      ['Aktif',items.filter(pending).length],['Pernah dikirim',items.filter(x=>x.applied_at).length],
      ['Wawancara',items.filter(x=>x.stage==='Wawancara').length],['Perlu tindak lanjut',items.filter(due).length],
    ].map(([label,n])=><article key={label}><span>{label}</span><strong>{n}</strong></article>)}</div>
    <div className="jobTools">
      <label><Search size={17}/><input id="jobSearch" type="search" autoComplete="off" placeholder="Nama, posisi, email, nomor…" aria-label="Cari lamaran" value={query} onChange={e=>{search(e.target.value);notify('')}}/></label>
      <select aria-label="Filter status" value={stage} onChange={e=>{filter(e.target.value);notify('')}}>
        <option value="">Semua nonarsip</option><option value="all">Termasuk arsip</option><option value="sent">Pernah dikirim</option>
        <option value="due">Perlu tindak lanjut</option>{stages.map(s=><option key={s}>{s}</option>)}
      </select>
      <button className="jobMain" onClick={()=>edit({})}><Plus size={18}/>Tambah</button>
    </div>
    <p role="status">{notice || visible.length+' catatan · '+date(today)+' WIB'}</p>
    {visible.map(x=><Card key={x.id} item={x} today={today} edit={()=>edit(x)}/>)}
    {!visible.length&&<p>Tidak ada catatan yang cocok. Periksa pencarian atau filter status.</p>}
    {editor && <Editor item={editor} close={()=>edit(null)} done={done}/>}
  </section>
}
