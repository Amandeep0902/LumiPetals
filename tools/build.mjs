import {readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync} from 'node:fs'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
function save(path, data) {
  mkdirSync(dirname(path), {recursive:true})
  writeFileSync(path, data.trim()+'\n')
}
const origin = 'https://www.lumipetals.com'
const publisher = (process.env.ADSENSE_PUBLISHER ?? 'pub-5685700209673337').trim().replace(/^ca-/, '')
const slot = (process.env.ADSENSE_SLOT || '').trim()
if (publisher && !/^pub-\d{16}$/.test(publisher)) throw Error('Invalid ADSENSE_PUBLISHER')
if (slot && (!publisher || !/^\d{10}$/.test(slot))) throw Error('Check publisher and 10-digit display slot')
const active = process.env.ADSENSE_ENABLED === 'true'
if (active && !slot) throw Error('Set publisher and slot before enabling ads')

const marker = '<!-- AdSense verification -->'
const home = read('index.html').replace(/<meta name="google-adsense-account" content="ca-pub-\d{16}">\s*/g,'')
if (!home.includes(marker)) throw Error('Missing home verification marker')
save('index.html', home.replace(marker, publisher ? '<meta name="google-adsense-account" content="ca-'+publisher+'">\n'+marker : marker))
const seller = /^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0$/
const existing = existsSync('ads.txt') ? read('ads.txt').split(/\r?\n/).filter(line => !seller.test(line)) : []
if (publisher) existing.push('google.com, '+publisher+', DIRECT, f08c47fec0942fa0')
if (existing.join('').trim()) save('ads.txt',existing.join('\n'))
else if (existsSync('ads.txt')) unlinkSync('ads.txt')

const loader = publisher && process.env.ADSENSE_ENABLED !== 'false'
  ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${publisher}" crossorigin="anonymous"></script>\n`
  : ''
const ad = active ? `<aside aria-label="Advertisement"><small>Advertisement</small>
<ins class="adsbygoogle" style="display:block" data-ad-client="ca-${publisher}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins>
<script>(window.adsbygoogle = window.adsbygoogle || []).push({});</script></aside>` : ''
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const guides = ['guides','details','guests'].flatMap(file =>
  read('tools/'+file+'.txt').trim().split(/\r?\n\r?\n(?=[a-z0-9-]+\|)/).map(block => {
    const [head, intro, ...lines] = block.split(/\r?\n/)
    const [slug, category, title] = head.split('|')
    const body = lines.filter(Boolean).map(line => {
      const tag = line.startsWith('# ') ? 'h2' : line.startsWith('> ') ? 'blockquote' : 'p'
      return '<'+tag+'>'+escape(line.replace(/^[#>] /,''))+'</'+tag+'>'
    }).join('\n')
    return {path:'/blog/'+slug+'/',category,title:escape(title),intro:escape(intro),body}
  }))
const paths = ['/','/terms.html','/privacy.html','/celebrations/']
function publish(path,title,description,content) {
  paths.push(path)
  save(path.slice(1)+'index.html', `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | LumiPetals Studio</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${origin+path}">
<link rel="stylesheet" href="/blog/journal.css"><link rel="icon" href="/lp.svg">
${guides.some(g=>g.path===path) ? loader : ''}</head><body>
<header><a href="/"><img width="174" height="43" src="/lumipetals.svg" alt="LumiPetals Studio"></a>
<nav><a href="/#collection">Collection</a><a href="/blog/">Blog</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav></header>
<main>${content}</main>
<footer><a href="/">LumiPetals Studio</a><a href="/blog/">Wedding blog</a><a href="/privacy.html">Privacy policy</a><a href="/terms.html">Terms</a><a href="/contact/">Contact</a></footer>
</body></html>`)
}
const categories = [...new Set(guides.map(g=>g.category))]
const feature = guides[0]
publish('/blog/', 'Wedding invitation blog', 'Practical wedding invitation guides, Indian wedding wording, RSVP examples and tips for sharing your celebration.', `
<section class="hero"><div><small>Wedding invitation blog</small><h1>The invitation journal</h1>
<p>From the first save-the-date to the last change of plans, a collection of practical guides for couples and families.</p>
<a href="${feature.path}">${feature.title} →</a></div><img src="/lp-30/couple.webp" alt=""></section>
<nav class="topics" aria-label="Browse topics">${categories.map(c=>'<a href="#'+c+'">'+c+'</a>').join('')}</nav>
${categories.map(c=>`<section id="${c}"><h2>${c}</h2><div class="grid">${guides.filter(g=>g.category===c).map(g=>`
<a class="card" href="${g.path}"><h3>${g.title}</h3><p>${g.intro}</p><span>Read guide →</span></a>`).join('')}</div></section>`).join('')}`)
for (const g of guides) {
  const related = guides.filter(other=>other!==g && other.category===g.category).slice(0,2)
  publish(g.path,g.title,g.intro,`<article><small><a href="/blog/">Wedding blog</a> / ${g.category}</small>
<h1>${g.title}</h1><p class="intro">${g.intro}</p>
${g.body}
</article>${ad}
<section class="more"><small>More on ${g.category}</small>${related.map(r=>'<a href="'+r.path+'">'+r.title+' →</a>').join('')}</section>`)
}
publish('/about/','About LumiPetals','How LumiPetals Studio creates personalised digital wedding invitations.',`<article>
<small>About us</small><h1>LumiPetals Studio</h1>
<p class="intro">We make digital wedding invitations that couples can share with family and friends through a single link.</p>
<h2>From a design to your day</h2>
<p>Our <a href="/#collection">collection</a> includes celebrations told through a train journey, a coastal setting and a jewel box. Open the previews on your phone to explore the artwork and how each story unfolds.</p>
<p>Choose a design and send us your date and deadline. We’ll confirm pricing, revisions, delivery and the lifetime of your link. Once we have your wording, schedule, photographs and map, you’ll review a personalised preview before sharing it with guests.</p>
<h2>Our wedding journal</h2><p>Our <a href="/blog/">guides</a> include sample messages, schedule checks and ideas for sharing invitations across generations. The examples are illustrative. Adapt names, dates and customs to your celebration. Customer invitation pages stay ad-free.</p>
<a href="/contact/">Talk to the studio →</a></article>`)
publish('/contact/','Contact LumiPetals','Contact LumiPetals Studio on WhatsApp or Instagram for quotes, invitation updates and privacy requests.',`<article>
<small>Contact us</small><h1>Talk to the studio</h1>
<p class="intro">For a quote, send the design code, wedding date, preferred language and the day you need your link.</p>
<h2>WhatsApp</h2><p>Choose either studio number to start a private chat.</p>
<p><a href="https://wa.me/918722890691">+91 87228 90691</a></p><p><a href="https://wa.me/919972051911">+91 99720 51911</a></p>
<h2>Instagram</h2><a href="https://www.instagram.com/lumipetals.studio/">@lumipetals.studio</a>
<h2>Changes and privacy</h2><p>For a correction, send your order reference and the exact change privately. For a blog correction, include the guide title. Please keep personal details out of public comments and never send passwords, one-time codes or card details.</p>
<a href="/privacy.html#deletion">Request data deletion →</a></article>`)
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>')
console.log(guides.length,'articles built. Verification:',Boolean(publisher),'Article script:',Boolean(loader),'Manual ad units:',active)
