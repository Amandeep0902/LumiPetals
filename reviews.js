(()=>{
 const $=s=>document.querySelector(s), admin=$('#moderation');
 const catalog=new Map([['01','3D Wedding Invitation'],['02','Emerald Palace'],['03','The Rose Baraat'],['04','The Ruby Keepsake'],['29','The Lotus Jewel'],['30','The Jasmine Tide'],['31','The Wedding Express']].map(([n,title])=>['LP-'+n,title]));
 for(const d of designs)catalog.set(d.code,d.title);
 function element(tag,text,cls){
   const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el;
 }
 async function api(data){
   const r=await fetch('https://lumipetals-ai.lumipetals14.workers.dev/reviews',{method:'POST',body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error(r.status===403?'Check your access key.':r.status===429?'Too many reviews. Please try again later.':r.status===409?'This review changed. Reload the queue.':'Unable to complete your request. Please try again.');
   return r.json();
 }
 function card(d){
   const c=element('div','','note-card');
   const rating=element('div','','note-rating');
   rating.append(element('span','★'.repeat(d.stars)+'☆'.repeat(5-d.stars)),d.stars+' / 5');
   const label=d.code+' · '+catalog.get(d.code);
   c.append(element('span',admin?d.status:'Customer review'),element('h3',d.name),rating,element('p',d.note));
   if(admin){
     c.append(element('div',label),element('small',new Date(d.created).toLocaleString('en-IN')+' · Private reference — '+(d.ref||'None')));
   }else{
     const a=element('a',label+' ↗');
     a.href=d.code==='LP-01'?'https://wedding-invitation-psi-roan.vercel.app/':'/'+d.code.toLowerCase()+'/';
     a.target='_blank';a.rel='noopener noreferrer';c.append(a);
   }
   return c;
 }
 let page=0;
 if(admin){
   let key='',busy=false;
   const list=$('#queue'),status=$('#admin-status'),filter=$('#status');
   async function load(action){
     if(busy)return;
     busy=true;filter.disabled=true;status.textContent='Working…';
     try{
       if(action)await api({...action,key});
       const data=await api({action:'queue',key,status:filter.value,page});
       $('#login').hidden=true;$('#desk').hidden=false;
       list.replaceChildren();
       status.textContent=data.reviews.length?'Page '+(page+1):'No reviews on this page.';
       $('#next').disabled=!data.more;$('#prev').disabled=!page;
       for(const d of data.reviews){
         const c=card(d),bar=element('div','','decisions');
         for(const [target,label] of [['approved','Approve'],['pending','Unpublish'],['rejected','Reject'],['delete','Delete']]){
           if(target===d.status||target==='pending'&&d.status!=='approved'||target==='rejected'&&d.status==='approved')continue;
           const b=element('button',label);
           b.onclick=()=>{
             if(!confirm(label+' this review by '+d.name+' for '+d.code+'?'+(target==='approved'?' It will be public.':target==='delete'?' This is permanent.':'')))return;
             load({action:target==='delete'?'delete':'decide',id:d.id,previous:d.status,status:target});
           };
           bar.append(b);
         }
         c.append(bar);list.append(c);
       }
     }catch(err){status.textContent=err.message}
     finally{busy=false;filter.disabled=false}
   }
   window.addEventListener('pagehide',()=>{key='';list.replaceChildren();$('#desk').hidden=true;$('#login').hidden=false});
   $('#login').onsubmit=e=>{e.preventDefault();key=$('#key').value.trim();$('#key').value='';load()};
   $('#logout').onclick=()=>{key='';location.reload()};
   filter.onchange=()=>{page=0;load()};
   $('#reload').onclick=()=>load();
   $('#next').onclick=()=>{if(!busy){page++;load()}};
   $('#prev').onclick=()=>{if(!busy){page--;load()}};
   return;
 }
 const form=$('#review-form'),dialog=$('#review-dialog'),fields=form.elements;
 for(const [code,title] of [...catalog].sort())fields.design.add(new Option(code+' · '+title,code));
 const open=code=>{if(code)fields.design.value=code;dialog.showModal()};
 $('#write-review').onclick=()=>open();
 for(const heart of document.querySelectorAll('#shelf .save-design')){
   const code=heart.getAttribute('aria-label').slice(-5);
   const b=element('button','Review this design','review-design');
   b.onclick=()=>open(code);heart.parentElement.querySelector('details').append(b);
 }
 $('#close-review').onclick=()=>dialog.close();
 let id;
 form.oninput=()=>{id=null;$('#score').textContent=fields.stars.value?fields.stars.value+' / 5':''};
 form.onsubmit=async e=>{
   e.preventDefault();
   const error=$('#review-error'),submit=form.querySelector('[type=submit]');
   if(!fields.display.value.trim()||fields.note.value.trim().length<10){error.textContent='Enter a display name and at least 10 characters of feedback.';return}
   id=id||crypto.randomUUID();
   const data={action:'submit',id,code:fields.design.value,name:fields.display.value,stars:Number(fields.stars.value),note:fields.note.value,ref:fields.ref.value,consent:fields.consent.checked};
   error.textContent='Sending…';submit.disabled=true;
   try{
     await api(data);dialog.close();form.reset();id=null;$('#score').textContent=error.textContent='';
     $('#receipt').textContent='Thank you! Your review for '+data.code+' is waiting for studio approval.';
     $('#receipt').scrollIntoView({block:'center'});
   }catch(err){error.textContent=err.message}finally{submit.disabled=false}
 };
 async function show(){
   const more=$('#load-reviews'),notes=$('#customer-notes');
   more.disabled=true;
   try{
     const data=await api({action:'public',page});
     for(const d of data.reviews)notes.append(card(d));
     notes.hidden=!notes.children.length;more.hidden=!data.more;page++;
     $('#load-error').textContent='';more.textContent='Show more reviews';
   }catch{more.hidden=false;more.textContent='Retry loading reviews';$('#load-error').textContent='Reviews are temporarily unavailable.'}
   finally{more.disabled=false}
 }
 $('#load-reviews').onclick=show;
 if(!new URLSearchParams(location.search).has('picks'))show();
})();
