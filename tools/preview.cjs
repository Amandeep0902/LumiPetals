// Local preview of the static site and one Vercel function. Never use live keys here.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const checkout=require('../api/celebrations.js');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml',
  '.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json',
  '.woff2':'font/woff2','.mp4':'video/mp4','.ico':'image/x-icon','.xml':'application/xml','.txt':'text/plain'};
function server(){
  return http.createServer(async(req,res)=>{
    try {
      const url=new URL(req.url,'http://localhost');
      const pathname=decodeURIComponent(url.pathname);
      if(pathname==='/api/celebrations'){
        let body='';
        req.setEncoding('utf8');
        for await(const chunk of req){
          body+=chunk;
          if(body.length>6500){res.writeHead(413).end();return;}
        }
        req.body=JSON.parse(body||'{}');
        res.status=code=>{res.statusCode=code;return res;};
        res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));};
        return await checkout(req,res);
      }
      if(['/razorpay.png','/qr.js'].includes(pathname.toLowerCase()))return res.writeHead(404).end();
      if(req.method!=='GET'||/[\\:]/.test(pathname)||pathname.split('/').some(p=>p.startsWith('.'))||
         /^\/(node_modules|api|payments-api|tools)(\/|$)/i.test(pathname))return res.writeHead(404).end();
      let file=path.resolve(root,'.'+pathname);
      if(!file.startsWith(root+path.sep)&&file!==root)return res.writeHead(404).end();
      if(fs.statSync(file).isDirectory()){
        if(!pathname.endsWith('/'))return res.writeHead(302,{Location:url.pathname+'/'+url.search}).end();
        file=path.join(file,'index.html');
      }
      const type=types[path.extname(file)];
      if(!type||!fs.existsSync(file))return res.writeHead(404).end();
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});
      fs.createReadStream(file).pipe(res);
    } catch {res.writeHead(404).end();}
  });
}
if(require.main===module){
  const port=Number(process.env.PORT||8000);
  server().listen(port,'127.0.0.1',()=>console.log('LumiPetals preview http://127.0.0.1:'+port));
}
module.exports=server;
