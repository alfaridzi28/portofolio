import {test} from 'node:test'
import assert from 'node:assert/strict'
import {matches, https, wib, pending} from '../src/app/admin/lamaran/model.ts'

const example = {company:'Contoh',position_name:'Web developer',profile:{phone:'+62 812-0000-1234',office:'(021) 000 5678', recruiter:'Tim A'}}
test('Find a caller by national or international number, company or role',()=>{
  for(const q of ['0812 0000 1234','+6281200001234','0210005678','contoh WEB','tim a','1234'])
    assert.equal(matches(example,q),true,q)
  assert.equal(matches(example,'08881111'),false)
})
test('External links require HTTPS and no embedded credentials',()=>{
  for(const s of ['javascript:alert(0)','data:text/html,x','http://example.org','https://a:b@example.org','/admin'])assert.equal(https(s),false)
  assert.equal(https('https://example.org/jobs'),true)
})
test('Jakarta dates and closed applications',()=>{
  assert.equal(wib('2026-12-31T18:30:00Z'),'2027-01-01T01:30')
  for(const stage of ['Ditolak','Diterima','Arsip','Gagal kirim']) assert.equal(pending({stage}),false)
  assert.equal(pending({stage:'Terkirim'}),true)
})
