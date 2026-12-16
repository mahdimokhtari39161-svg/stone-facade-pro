(() => {
  const API = 'https://stone-facade-ai.onrender.com/api/design';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const style = document.createElement('style');
  style.textContent = '#sfdAiLaunch{position:fixed;z-index:9000;bottom:18px;right:18px;border:0;border-radius:28px;padding:13px 18px;background:linear-gradient(135deg,#b58a4b,#76502b);color:#fff;font-weight:800;box-shadow:0 8px 28px #0005;cursor:pointer}#sfdAiPanel{position:fixed;z-index:9001;inset:0;background:#0009;display:none;align-items:center;justify-content:center;padding:12px;font-family:inherit}#sfdAiPanel.open{display:flex}#sfdAiCard{width:min(620px,100%);max-height:92vh;overflow:auto;background:#171717;color:#f5f1e9;border:1px solid #8e744c;border-radius:18px;padding:18px;box-shadow:0 20px 70px #0008;direction:rtl}#sfdAiCard h2{margin:0 0 8px;font-size:20px}#sfdAiCard p{color:#c9c0b2;font-size:13px;line-height:1.8}#sfdAiCard label{display:block;margin:10px 0 5px;font-size:13px}#sfdAiCard textarea,#sfdAiCard select{box-sizing:border-box;width:100%;border:1px solid #554b3c;border-radius:10px;background:#242321;color:#fff;padding:11px;font:inherit}#sfdAiCard textarea{min-height:100px;resize:vertical}#sfdAiActions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#sfdAiActions button{border:1px solid #80633b;border-radius:10px;padding:10px 14px;background:#30271b;color:#fff;font:inherit;cursor:pointer}#sfdAiActions .primary{background:#a87938;border-color:#a87938;font-weight:800}#sfdAiStatus{white-space:pre-wrap;background:#222;border-radius:10px;padding:12px;margin-top:12px;line-height:1.8;font-size:13px}#sfdAiResult{display:none;margin-top:12px;border-top:1px solid #554b3c;padding-top:12px;line-height:1.9;font-size:13px}@media(max-width:600px){#sfdAiCard{padding:14px}#sfdAiLaunch{bottom:12px;right:12px}}';
  document.head.appendChild(style);
  const launch = document.createElement('button');
  launch.id = 'sfdAiLaunch'; launch.textContent = '✦ طراح هوشمند نما';
  const panel = document.createElement('div');
  panel.id = 'sfdAiPanel';
  panel.innerHTML = '<section id="sfdAiCard" role="dialog" aria-modal="true" aria-label="طراح هوشمند نما"><div style="display:flex;align-items:center;gap:10px"><div style="font-size:28px">✦</div><div style="flex:1"><h2>طراح هوشمند نمای سنگی</h2><small style="color:#bda77f">AI Facade Architect</small></div><button id="sfdAiClose" aria-label="بستن" style="border:0;background:transparent;color:#fff;font-size:24px">×</button></div><p>خواسته‌ات را توضیح بده. هوش مصنوعی با توجه به ابعاد ساختمان و سنگ‌های موجود، ترکیب پیشنهادی را روی مدل سه‌بعدی همین برنامه اعمال می‌کند.</p><label for="sfdAiPrompt">شرح طرح دلخواه</label><textarea id="sfdAiPrompt" placeholder="مثلاً یک نمای مدرن و لوکس برای ساختمان ۵ طبقه؛ سنگ سفید عباس‌آباد، خطوط عمودی تیره، ورودی شاخص و نورپردازی گرم..."></textarea><label for="sfdAiStyle">سبک معماری</label><select id="sfdAiStyle"><option>آزاد؛ بر اساس توضیحات من</option><option>مدرن مینیمال</option><option>مدرن لوکس</option><option>کلاسیک</option><option>نئوکلاسیک</option><option>ایرانی معاصر</option><option>گرم و طبیعی</option><option>تجاری و اداری</option></select><label for="sfdAiBudget">سطح هزینه</label><select id="sfdAiBudget"><option value="اقتصادی">اقتصادی</option><option value="متوسط" selected>متوسط</option><option value="لوکس">لوکس و ممتاز</option></select><div id="sfdAiActions"><button class="primary" id="sfdAiGenerate">✦ طراحی نما با هوش مصنوعی</button><button id="sfdAiClose2">انصراف</button></div><div id="sfdAiStatus">برای شروع، توضیحات طرح را بنویس و دکمه طراحی را بزن.</div><div id="sfdAiResult"></div></section>';
  document.body.append(launch, panel);
  const close = () => panel.classList.remove('open');
  launch.onclick = () => panel.classList.add('open');
  $('#sfdAiClose').onclick = $('#sfdAiClose2').onclick = close;
  panel.addEventListener('click', e => { if (e.target === panel) close(); });
  $('#sfdAiGenerate').onclick = async () => {
    const prompt = $('#sfdAiPrompt').value.trim();
    if (!prompt) { $('#sfdAiStatus').textContent = 'لطفاً ابتدا توضیح طرح موردنظر را بنویس.'; return; }
    const btn = $('#sfdAiGenerate'); btn.disabled = true; btn.textContent = 'در حال طراحی...';
    $('#sfdAiResult').style.display = 'none';
    $('#sfdAiStatus').textContent = 'در حال تحلیل ساختمان، انتخاب سنگ‌ها و طراحی ترکیب نما...';
    try {
      if (typeof parts !== 'function' || typeof asg === 'undefined' || typeof stones === 'undefined' || typeof cfg === 'undefined') throw new Error('ساختار مدل سه‌بعدی آماده نیست؛ صفحه را یک بار تازه‌سازی کن.');
      const payload = {prompt,style:$('#sfdAiStyle').value,budget:$('#sfdAiBudget').value,building:{type:cfg.t,width:window.cfg.w,depth:window.cfg.d,floors:window.cfg.n,floorHeight:window.cfg.fh},parts:parts().map(key=>({key,label:pl(key),currentStoneId:asg[key]})),stones:stones.filter(s=>s.on).map(s=>({id:s.id,name:s.name,kind:s.kind,price:s.price,finish:s.fin})),currentAssignments:{...window.asg}};
      const response = await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const data = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(data.error || 'خطای سرور ('+response.status+')');
      const allowed = new Set(payload.stones.map(s=>Number(s.id)));
      const assignments = data.assignments || {};
      const next = {...window.asg};
      for (const p of payload.parts) { const id=Number(assignments[p.key]); if(allowed.has(id)) next[p.key]=id; }
      hist.push(JSON.stringify(window.asg)); window.asg=next;
      if(typeof applyAll==='function') window.applyAll();
      if(typeof refresh==='function') window.refresh();
      const names=payload.parts.map(p=>{const st=payload.stones.find(s=>s.id===Number(next[p.key]));return '<li><b>'+esc(p.label)+':</b> '+esc(st?.name||'بدون تغییر')+'</li>';}).join('');
      const recs=Array.isArray(data.recommendations)?data.recommendations.map(x=>'<li>'+esc(x)+'</li>').join(''):'';
      $('#sfdAiResult').innerHTML='<h3 style="margin:0 0 6px">'+esc(data.title||'طرح پیشنهادی هوش مصنوعی')+'</h3><p>'+esc(data.summary||'')+'</p><b>ترکیب اعمال‌شده روی مدل سه‌بعدی:</b><ul>'+names+'</ul>'+(recs?'<b>نکات طراحی:</b><ul>'+recs+'</ul>':'')+'<p><b>نورپردازی:</b> '+esc(data.lighting||'قابل تنظیم در محیط برنامه')+'</p><p style="color:#d8b77c">این طرح یک پیشنهاد مفهومی است؛ پیش از اجرا، نقشه اجرایی، دیتیل اتصال و الزامات سازه‌ای باید توسط متخصص بررسی شود.</p>';
      $('#sfdAiResult').style.display='block';
      $('#sfdAiStatus').textContent='طرح آماده شد و ترکیب سنگ‌ها روی نمای سه‌بعدی اعمال شد. می‌توانی بخش‌ها را دستی هم تغییر بدهی.';
      btn.textContent='طراحی دوباره';
    } catch(err) { $('#sfdAiStatus').textContent='طراحی انجام نشد: '+err.message+'\nاگر سرور تازه راه‌اندازی شده، چند دقیقه بعد دوباره امتحان کن.'; btn.textContent='تلاش دوباره'; }
    finally { btn.disabled=false; }
  };
})();