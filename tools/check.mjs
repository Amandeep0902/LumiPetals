import assert from 'node:assert/strict'
import {readFileSync, existsSync, cpSync, mkdtempSync, readdirSync, rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = file => readFileSync(file,'utf8')
const pages = [...read('sitemap.xml').matchAll(/<loc>https:\/\/www\.lumipetals\.com(.*?)<\/loc>/g)].map(m=>m[1])
const file = path => path.slice(1)+(path.endsWith('/')?'index.html':'')
const articles = pages.filter(p=>p.startsWith('/blog/') && p!='/blog/')
assert.equal(new Set(articles).size,15)
for (const path of pages) {
  const html = read(file(path))
  if (!articles.includes(path)) assert(!html.includes('adsbygoogle'))
  if (path==='/' || path.endsWith('.html')) continue
  assert(html.includes('rel="canonical" href="https://www.lumipetals.com'+path+'"'))
  if (articles.includes(path)) assert(read('blog/index.html').includes('href="'+path+'"'))
  for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if (link.startsWith('https://')) continue
    const [target,fragment] = link.split('#')
    const name = file(target || path)
    assert(existsSync(name),link)
    if (fragment) assert(read(name).includes('id="'+fragment+'"'),link)
  }
}
const designs = readdirSync('.').filter(x=>/^lp-\d+$/.test(x))
for (const d of designs) assert(!read(d+'/index.html').includes('adsbygoogle'))
const dir = mkdtempSync(join(tmpdir(),'lumi-check-'))
try {
  for (const name of ['tools','index.html']) cpSync(name,join(dir,name),{recursive:true})
  const build = (publisher='',slot='',enabled=false)=>execFileSync(process.execPath,['--preserve-symlinks-main','tools/build.mjs'],{
    cwd:dir,env:{...process.env,ADSENSE_PUBLISHER:publisher,ADSENSE_SLOT:slot,ADSENSE_ENABLED:String(enabled)},stdio:'pipe'
  })
  const id = 'pub-0000000000000000'
  const output = p=>read(join(dir,file(p)))
  assert.throws(()=>build('invalid'))
  assert.throws(()=>build(id,'',true))
  build(id)
  assert(output('/').includes('content="ca-'+id+'"'))
  assert(read(join(dir,'ads.txt')).includes(id))
  for(const path of pages.filter(p=>!p.endsWith('.html'))) assert(!output(path).includes('adsbygoogle'))
  build(id,'0000000000',true)
  for(const path of pages.filter(p=>!p.endsWith('.html'))) {
    assert.equal(output(path).split('adsbygoogle.js').length-1,Number(articles.includes(path)))
  }
  build()
  assert(!existsSync(join(dir,'ads.txt')))
  for(const path of pages.filter(p=>!p.endsWith('.html'))) assert(!output(path).includes('ca-pub-'))
  console.log('Passed',pages.length,'sitemap pages, generated links,',designs.length,'invitations and isolated AdSense modes')
} finally {
  rmSync(dir,{recursive:true,force:true})
}
