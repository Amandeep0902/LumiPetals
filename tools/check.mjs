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
    const name = file(target.split('?')[0] || path)
    assert(existsSync(name),link)
    if (fragment) assert(read(name).includes('id="'+fragment+'"'),link)
  }
}
const designs = readdirSync('.').filter(x=>/^lp-\d+$/.test(x))
for (const d of designs) assert(!read(d+'/index.html').includes('adsbygoogle'))
assert(pages.includes('/celebrations/'))
const {collection,designs:catalog} = await import('../celebrations/catalog.js')
const {languages} = await import('../celebrations/languages.js')
for (const prefix of ['BD','BS']) assert.equal(collection(prefix).length,20)
assert.equal(new Set(Object.values(catalog).map(item=>item.code)).size,40)
for (const file of ['redesign.js','index.html','payment-return.js','studio.html']) {
  assert(!/studio-editor|lp-edit-link|studio_code|lp-studio-unlocked/.test(read(file)), file)
}
assert(read('studio.html').includes('location.replace'))
for (const design of Object.keys(catalog)) {
  assert(existsSync('celebrations/'+design+'.webp'),design)
  for(const id of ['en','hi','kn','englikannada','hinglish']){
    const lang=languages[id]
    assert(lang[design][0] && lang[design][1] && lang.age(5).length && lang.baby,design+' '+id)
  }
}
for(const path of ['studio.js','gif.js','vendor/gifenc.esm.js','catalog.js','languages.js'])
  assert(!read('celebrations/'+path).includes('adsbygoogle'))
const dir = mkdtempSync(join(tmpdir(),'lumi-check-'))
try {
  for (const name of ['tools','index.html','celebrations']) cpSync(name,join(dir,name),{recursive:true})
  const build = (publisher='',slot='',enabled)=>execFileSync(process.execPath,['--preserve-symlinks-main','tools/build.mjs'],{
    cwd:dir,env:{...process.env,ADSENSE_PUBLISHER:publisher,ADSENSE_SLOT:slot,ADSENSE_ENABLED:enabled===undefined ? undefined : String(enabled)},stdio:'pipe'
  })
  const id = 'pub-0000000000000000'
  const output = p=>read(join(dir,file(p)))
  assert.throws(()=>build('invalid'))
  assert.throws(()=>build(id,'',true))
  build(id,'',false)
  assert(output('/').includes('content="ca-'+id+'"'))
  assert(read(join(dir,'ads.txt')).includes(id))
  for(const path of pages.filter(p=>!p.endsWith('.html'))) assert(!output(path).includes('adsbygoogle'))
  build(id)
  assert.equal(read(join(dir,'ads.txt')).trim(),'google.com, '+id+', DIRECT, f08c47fec0942fa0')
  for(const path of pages.filter(p=>!p.endsWith('.html'))) {
    const html=output(path)
    assert.equal(html.split('adsbygoogle.js').length-1,Number(articles.includes(path)))
    if(articles.includes(path)) assert(html.split('</head>')[0].includes('adsbygoogle.js?client=ca-'+id+'" crossorigin="anonymous"'))
    assert(!html.includes('data-ad-slot'))
  }
  build(id,'0000000000',true)
  for(const path of pages.filter(p=>!p.endsWith('.html'))) {
    assert.equal(output(path).split('adsbygoogle.js').length-1,Number(articles.includes(path)))
    assert.equal(output(path).includes('data-ad-slot="0000000000"'),articles.includes(path))
  }
  build()
  assert(!existsSync(join(dir,'ads.txt')))
  for(const path of pages.filter(p=>!p.endsWith('.html'))) assert(!output(path).includes('ca-pub-'))
  console.log('Passed',pages.length,'sitemap pages, generated links,',designs.length,'invitations and isolated AdSense modes')
} finally {
  rmSync(dir,{recursive:true,force:true})
}
