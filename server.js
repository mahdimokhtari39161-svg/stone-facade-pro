const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = process.env.PORT || 10000;
const ROOT = __dirname;
const rate = new Map();
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const server = http.createServer(async (req,res) => {
  const origin=req.headers.origin||'*';
  res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
  if(req.url==='/healthz'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({ok:true,service:'stone-facade-ai'}));}
  if(req.url==='/api/design'&&req.method==='POST'){
    if(!process.env.GROQ_API_KEY){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'کلید Groq هنوز در تنظیمات امن سرور ثبت نشده است.'}));}
    let raw='';req.on('data',chunk=>{raw+=chunk;if(raw.length>120000)req.destroy();});
    req.on('end',async()=>{
      try{
        const input=JSON.parse(raw||'{}');
        if(!input.prompt||typeof input.prompt!=='string'||input.prompt.length>3000)throw new Error('شرح طرح نامعتبر است.');
        const parts=Array.isArray(input.parts)?input.parts.slice(0,40):[];
        const stones=Array.isArray(input.stones)?input.stones.slice(0,40):[];
        if(!parts.length||!stones.length)throw new Error('اطلاعات ساختمان یا کتابخانه سنگ موجود نیست.');
        const schema={type:'object',additionalProperties:false,properties:{title:{type:'string'},summary:{type:'string'},assignments:{type:'array',items:{type:'object',additionalProperties:false,properties:{partKey:{type:'string'},stoneId:{type:'integer'}},required:['partKey','stoneId']}},recommendations:{type:'array',items:{type:'string'}},lighting:{type:'string'}},required:['title','summary','assignments','recommendations','lighting']};
        const system='تو معمار متخصص طراحی نمای ساختمان با سنگ طبیعی ایران هستی. بر اساس خواسته کاربر، سبک معماری و اطلاعات واقعی ساختمان، یک طرح منسجم و قابل اجرا در حد کانسپت پیشنهاد بده. فقط از شناسه سنگ‌های ارسالی استفاده کن. برای هر بخش نما یک شناسه معتبر از فهرست سنگ‌ها انتخاب کن. بخش‌های اصلی و فرعی را متناسب با منطق معماری تفکیک کن؛ سنگ روشن برای سطوح غالب و سنگ تیره برای قاب‌ها، ورودی و تأکیدها در صورت تناسب. هزینه انتخابی را رعایت کن. هیچ شناسه یا نام سنگی خارج از فهرست نساز. خروجی فقط JSON مطابق schema باشد. توضیحات فارسی، دقیق و کاربردی باشند. ادعای تولید تصویر یا رندر واقعی نکن؛ خروجی باید ترکیب مصالح قابل اعمال روی مدل سه‌بعدی موجود باشد.';
        const user={request:input.prompt,style:input.style,budget:input.budget,building:input.building,facadeParts:parts,availableStones:stones};
        const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Authorization':'Bearer '+process.env.GROQ_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.GROQ_MODEL||'openai/gpt-oss-20b',temperature:0.35,max_tokens:1800,response_format:{type:'json_schema',json_schema:{name:'stone_facade_design',strict:true,schema}},messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(user)}]})});
        const body=await upstream.json();
        if(!upstream.ok){const message=body?.error?.message||('Groq API error '+upstream.status);res.writeHead(502,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:message.slice(0,500)}));}
        const content=body?.choices?.[0]?.message?.content;if(!content)throw new Error('پاسخ خالی از سرویس هوش مصنوعی دریافت شد.');
        const result=JSON.parse(content);const allowed=new Set(stones.map(s=>Number(s.id)));const partKeys=new Set(parts.map(p=>p.key));const valid={};
        for(const item of (Array.isArray(result.assignments)?result.assignments:[])){const key=String(item.partKey||'');const id=Number(item.stoneId);if(partKeys.has(key)&&allowed.has(id))valid[key]=id;}
        res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({...result,assignments:valid}));
      }catch(err){res.writeHead(400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:err.message||'خطای نامشخص'}));}
    });return;
  }
  const pathname=decodeURIComponent((req.url||'/').split('?')[0]);const safe=path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');const file=path.join(ROOT,safe==='/'?'index.html':safe);
  if(!file.startsWith(ROOT)){res.writeHead(403);return res.end('Forbidden');}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream'});res.end(data);});
});
server.listen(PORT,'0.0.0.0',()=>console.log('Stone Facade AI listening on '+PORT));