const Particular=(()=>{
 const root=$('p-pessoal'),table='pessoal_v5',enc=new TextEncoder();
 const categories=['Fatura do cartão','Pix','Débito','Dinheiro','Transferência','Outros'];
 const money=c=>fmtR(c/100),sum=rows=>rows.reduce((a,r)=>a+r.v,0);
 const label=m=>MONTHS_FULL[Number(m.slice(5))-1]+' / '+m.slice(0,4);
 const date=s=>s.split('-').reverse().join('/');
 const now=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
 const paper=document.createElement('section'), modal=document.createElement('dialog');
 paper.id='report5';modal.id='editor5';document.body.append(paper,modal);
 const printer='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9V3h12v6M6 18H2V9h20v9h-4M6 14h12v8H6zM17 12h2"/></svg>';
 function printers(){document.querySelectorAll('.printer').forEach(b=>{if(!b.querySelector('svg'))b.insertAdjacentHTML('afterbegin',printer)})}
 printers();
 let session5=null,epoch=0,timer,month,hiddenAt=0;
 function lock(){
  ++epoch;clearTimeout(timer);document.body.classList.remove('printing5');session5=null;modal.close();modal.replaceChildren();root.replaceChildren();paper.replaceChildren();
 }
 function touch(){if(session5){clearTimeout(timer);timer=setTimeout(start,300000)}}
 for(const evt of ['pointerdown','keydown','input','scroll'])document.addEventListener(evt,touch,true);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)hiddenAt=Date.now();
  else if(session5&&hiddenAt&&Date.now()-hiddenAt>=60000)start();
 });
 window.addEventListener('pagehide',()=>{if(curPage==='pessoal'){lock();root.innerHTML='<button id="reopen5" class="new">Abrir perfis</button>';$('reopen5').onclick=start}});
 const avatar=(u,f)=>`<span class="avatar5">${f?.startsWith('data:image/jpeg;base64,')?'<img alt="" src="'+esc(f)+'">':esc(u.nome[0]?.toUpperCase())}</span>`;
 async function start(){
  lock();window.scrollTo(0,0);const e=epoch;
  if(!household)return;
  root.innerHTML='<h2>Gastos pessoais</h2><p>Buscando perfis…</p>';
  try{
   const {data,error}=await supa.from(table).select('usuario_id,foto').eq('household_id',household.id);
   if(e!==epoch)return;
   if(error||!data||!crypto.subtle)throw error;
   root.innerHTML=`<section class="card choose5"><h2>Gastos pessoais</h2><p>Escolha seu perfil para abrir o histórico particular.</p><div class="profiles5">${usuarios.map((u,i)=>{
    const row=data.find(r=>r.usuario_id===u.id);
    return `<button data-i="${i}">${avatar(u,row?.foto)}<strong>${esc(u.nome)}</strong><small>${row?'Desbloquear':'Criar senha'} ›</small></button>`;
   }).join('')}</div><small>Cada pessoa usa uma senha própria. As fotos ficam visíveis para o casal.</small></section>`;
   root.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
    const u=usuarios[b.dataset.i];login(u,data.find(r=>r.usuario_id===u.id));
   });
  }catch{if(e===epoch){root.innerHTML='<p>Não foi possível abrir os perfis. Confira a conexão, o HTTPS e a instalação do SQL V5.</p><button class="new">Tentar novamente</button>';root.querySelector('button').onclick=start}}
 }
 const b64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const random=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
 const params=(s,iv)=>({name:'AES-GCM',iv:bytes(iv),additionalData:enc.encode([table,s.house,s.u.id].join('/'))});
 async function seal(s,items){
  const iv=random(12),raw=enc.encode(JSON.stringify(items));
  return {iv,rev:crypto.randomUUID(),cipher:b64(new Uint8Array(await crypto.subtle.encrypt(params(s,iv),s.key,raw)))};
 }
 async function shared(house){
  const map={};
  await Promise.all(['despesas','schultz_bank','sicredi_black','historico_mensal'].map(async t=>{
   let offset=0;
   for(;;){
    const {data,error,count}=await supa.from(t).select('*',{count:'exact'}).eq('household_id',house).order('id').range(offset,offset+499);
    if(error||!data)throw Error();
    for(const r of data){
     const hist=t==='historico_mensal',m=hist?monthStart(r.ano,r.mes).slice(0,7):r.data.slice(0,7);
     const part=map[m]??={exp:[],sic:[],sch:[]};
     if(hist)part.hist=Math.round(Number(r.total)*100);
     else part[({despesas:'exp',schultz_bank:'sch',sicredi_black:'sic'})[t]].push({...r,valor:Number(r.valor)});
    }
    offset+=data.length;if(offset>=count)break;if(!data.length)throw Error();
   }
  }));
  return map;
 }
 function login(u,row){
  const e=epoch,house=household.id;
  root.innerHTML=`<form class="card choose5" id="login5">${avatar(u,row?.foto)}<h2>${esc(u.nome)}</h2>
  <p>${row?'Informe sua senha pessoal.':'Crie uma senha exclusiva com pelo menos 12 caracteres. Guarde-a em local seguro. Se perder a senha, não será possível recuperar os gastos.'}</p>
  <label>Senha pessoal<input type="password" required minlength="12" maxlength="256" autocomplete="off" id="pw5"></label>
  ${row?'':'<label>Repita a senha<input type="password" required autocomplete="off" id="repeat5"></label>'}
  <p role="alert" id="err5"></p><button class="new">${row?'Desbloquear':'Criar e entrar'}</button><button type="button" class="link5" id="back5">Voltar</button></form>`;
  $('back5').onclick=start;
  $('login5').onsubmit=async ev=>{
   ev.preventDefault();const btn=ev.target.querySelector('.new'),pass=$('pw5').value;
   if(btn.disabled)return;
   if(!row&&(pass!==$('repeat5').value||pass.trim().length<12))return $('err5').textContent='Confira o tamanho e a confirmação da senha.';
   btn.disabled=true;$('err5').textContent='Abrindo…';
   let message='Falha de conexão ou perfil já criado. Volte e tente novamente.';
   try{
    let saved=null;
    if(row){
     const {data,error}=await supa.from(table).select('*').eq('household_id',house).eq('usuario_id',u.id).single();
     if(error||!data)throw Error();saved=data;
    }
    const salt=saved?.salt||random(16);
    const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(salt),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const s={house,u,key,items:[],foto:saved?.foto};
    if(saved){
     message='Senha incorreta ou arquivo danificado.';
     s.items=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(params(s,saved.iv),key,bytes(saved.cipher))));
     if(!Array.isArray(s.items))throw Error();
    }
    if(e!==epoch)return;
    message='Não foi possível consultar os gastos conjuntos. Tente novamente.';
    s.groups=await shared(house);
    if(e!==epoch)return;
    if(!saved){
     saved=await seal(s,[]);
     if(e!==epoch)return;
     message='Falha ao criar o perfil. Volte e confira se ele já existe.';
     const {error}=await supa.from(table).insert({household_id:house,usuario_id:u.id,salt,...saved});
     if(error)throw error;
    }
    if(e!==epoch)return;
    s.rev=saved.rev;session5=s;month=monthStart(curYear,curMonthNum).slice(0,7);touch();draw();window.scrollTo(0,0);
   }catch{if(e===epoch&&$('err5')){$('err5').textContent=message;btn.disabled=false;$('pw5').value=''}}
  };
 }

 function summary(m){
  const s=session5,g=s.groups[m]||{exp:[],sch:[],sic:[]};
  const rows=[...g.exp,...g.sch,...g.sic],joint=rows.length?rows.reduce((a,r)=>a+Math.round(r.valor*100),0):g.hist||0;
  const half=s.u.perfil==='titular'?Math.ceil(joint/2):Math.floor(joint/2);
  const items=s.items.filter(r=>r.day.startsWith(m+'-')).sort((a,b)=>b.day.localeCompare(a.day));
  return {g,items,joint,half,total:sum(items)+half};
 }
 const pair=(name,n)=>`<div class="line5"><span>${esc(name)}</span><b>${money(n)}</b></div>`;
 function draw(){
  const s=session5,{items,half,joint,total,g}=summary(month);
  const months=[...new Set([...s.items.map(r=>r.day.slice(0,7)),...Object.keys(s.groups),month])].sort().reverse();
  root.innerHTML=`<div class="line5 head5"><button class="who5" id="pic5">${avatar(s.u,s.foto)}<span>${esc(s.u.nome)}<small>Alterar foto</small></span></button><button class="link5" id="out5">Bloquear</button></div>
   <div class="line5 month5"><button aria-label="Mês anterior" id="prev5">‹</button><strong>${label(month)}</strong><button aria-label="Próximo mês" id="next5">›</button></div>
   <div class="cols5"><div><section class="hero"><small>Meu gasto no mês</small><div class="big">${money(total)}</div>
   <div class="meter"><i style="flex:${Math.max(0,sum(items))}"></i><i style="flex:${Math.max(0,half)}"></i></div>
   ${pair('Particular',sum(items))}${pair('Minha metade',half)}</section>
   <button class="new" id="fast5">+ Novo gasto particular</button><section class="card"><h2>Minha parte da casa</h2>${pair('Gastos conjuntos',joint)}
   <small>50% do total salvo nas Crônicas. O acerto e a obra T501 ficam fora da soma.</small>
   <button id="sync5" class="link5">Atualizar valores</button></section>
   <section class="card"><h2>Relatórios do mês</h2><button class="printer" id="solo5">Particular</button><button class="printer" id="all5">Particular + conjunto</button><small>Imprima ou salve em PDF pelo sistema.</small></section></div>
   <div><section class="card"><div class="line5"><h2>Particulares</h2><button class="new" id="add5">+ Gasto</button></div>
   ${items.map((r,i)=>`<button class="item5 line5" data-edit="${i}"><span>${esc(r.name)}<small>${date(r.day)} · ${esc(r.cat)}</small></span><b>${money(r.v)}<small>Editar ›</small></b></button>`).join('')||'<p>Nenhum gasto particular neste mês.</p>'}
   <small>Se lançar a fatura inteira, evite repetir as compras já incluídas nela.</small></section>
   <section class="card"><h2>Histórico mensal</h2><small>Escolha um mês para ver os detalhes.</small>
   <div class="hist5">${months.map(m=>{const a=summary(m);return `<button class="item5 line5" aria-pressed="${m===month}" data-m="${m}"><span>${label(m)}<small>Privado · ${money(sum(a.items))}</small></span><b>${money(a.total)}<small>Com minha parte</small></b></button>`}).join('')}</div></section></div></div>`;
  printers();
  $('out5').onclick=start;$('pic5').onclick=photo;
  $('sync5').onclick=async ev=>{
   ev.currentTarget.disabled=true;
   try{const groups=await shared(s.house);if(session5===s){s.groups=groups;draw();toast('Valores atualizados')}}catch{if(session5===s){draw();toast('Falha ao atualizar. Valores anteriores mantidos.',true)}}
  };
  function move(delta){
   const d=new Date(month+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+delta);
   if(d.getUTCFullYear()>=1900&&d.getUTCFullYear()<=2200){month=d.toISOString().slice(0,7);draw()}
  }
  $('next5').onclick=()=>move(1);$('prev5').onclick=()=>move(-1);
  $('fast5').onclick=$('add5').onclick=()=>edit();
  root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(items[b.dataset.edit]));
  root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{month=b.dataset.m;draw();window.scrollTo(0,0)});
  function personal(both){
   const report=`<h2>${esc(s.u.nome)} · Particular</h2>${pair('Total particular',sum(items))}${pair('Minha metade dos gastos conjuntos',half)}${pair('Meu gasto no mês',total)}${list(items.map(r=>[r.name,date(r.day)+' · '+r.cat,r.v]))}`;
   print5(both?'Particular + conjunto':'Gastos pessoais',label(month),report+(both?jointHTML(g):''));
  }
  $('solo5').onclick=()=>personal(false);$('all5').onclick=()=>personal(true);
 }
 function dialog(title,content,submit){
  modal.innerHTML=`<form id="form5"><h2>${title}</h2>${content}<p role="alert" id="warn5"></p><div class="line5"><button type="button" id="cancel5" class="link5">Cancelar</button><button class="new" id="save5">Salvar</button></div></form>`;
  $('cancel5').onclick=()=>modal.close();
  $('form5').onsubmit=ev=>{ev.preventDefault();submit()};modal.showModal();
 }
 modal.oncancel=e=>{if(session5?.busy)e.preventDefault()};
 modal.onclose=()=>{if(!modal.open)modal.replaceChildren()};
 async function save(items,day,foto){
  const s=session5;if(!s||s.busy)return;
  s.busy=true;modal.querySelectorAll('button,input,select').forEach(b=>b.disabled=true);
  let reason='Não foi possível salvar. Confira a conexão e reabra o perfil antes de repetir.';
  try{
   const patch=foto!==undefined?{foto,rev:crypto.randomUUID()}:await seal(s,items);
   if(session5!==s)return;
   const {data,error}=await supa.from(table).update(patch).eq('household_id',s.house).eq('usuario_id',s.u.id).eq('rev',s.rev).select('rev').maybeSingle();
   if(session5!==s)return;
   if(error)throw error;
   if(!data){reason='Perfil alterado em outro dispositivo. Cancele, bloqueie e abra novamente.';throw Error()}
   s.rev=data.rev;s.items=items;if(day)month=day.slice(0,7);if(foto!==undefined)s.foto=foto;
   modal.close();draw();window.scrollTo(0,0);toast('Perfil atualizado');
  }catch{if(session5===s){$('warn5').textContent=reason;modal.querySelectorAll('button,input,select').forEach(b=>b.disabled=false)}}
  finally{s.busy=false}
 }
 function edit(r){
  const day=r?.day||(now().startsWith(month)?now():month+'-01');
  dialog(r?'Editar gasto':'Novo gasto',`<label>Descrição<input id="desc5" autocomplete="off" required maxlength="130" placeholder="Ex. Fatura de dezembro" value="${esc(r?.name)}"></label>
   <label>Tipo<select id="type5">${categories.map(c=>`<option ${c===r?.cat?'selected':''}>${c}</option>`).join('')}</select></label>
   <label>Valor (R$)<input id="value5" required inputmode="decimal" autocomplete="off" placeholder="0,00" value="${r?(r.v/100).toFixed(2).replace('.',','):''}"></label>
   <label>Data<input type="date" required id="day5" min="1900-01-01" max="2200-12-31" value="${day}"></label>${r?'<button type="button" class="link5" id="del5">Excluir gasto</button>':''}`,()=>{
    const name=$('desc5').value.trim(),day=$('day5').value,x=$('value5').value.trim().replace(/^R\$\s*/,'');
    const v=Math.round(100*Number((/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(x)?x.replace(/\./g,''):x).replace(',','.')));
    if(!name||!/^(\d+([.,]\d{1,2})?|\d{1,3}(\.\d{3})+(,\d{1,2})?)$/.test(x)||!v||v>99999999999)return $('warn5').textContent='Informe a descrição e um valor positivo, como 123,45.';
    const item={id:r?.id||crypto.randomUUID(),day,name,cat:$('type5').value,v};
    save([...session5.items.filter(a=>a!==r),item],day);
   });
  if(r)$('del5').onclick=()=>{if(confirm('Excluir '+r.name+' de '+money(r.v)+'?'))save(session5.items.filter(a=>a!==r))};
 }
 function photo(){
  const s=session5;
  dialog('Foto de perfil','<label>Escolha uma foto visível para o casal<input type="file" accept="image/*" id="file5"></label><div id="preview5"></div><button type="button" id="remove5" class="link5">Remover foto</button>',()=>save(s.items,null,foto));
  let foto=s.foto,seq=0;
  const show=()=>{$('preview5').innerHTML=avatar(s.u,foto);$('save5').disabled=false};
  show();$('remove5').onclick=()=>{seq++;foto=null;$('file5').value='';show()};
  const input=$('file5');
  input.onchange=async()=>{
   const file=input.files[0];if(!file)return;
   const token=++seq,img=new Image();img.src=URL.createObjectURL(file);$('save5').disabled=true;
   try{
    await img.decode();if(!input.isConnected||token!==seq)return;
    const canvas=document.createElement('canvas'),n=Math.min(img.width,img.height);canvas.width=canvas.height=320;
    canvas.getContext('2d').drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,320,320);
    foto=canvas.toDataURL('image/jpeg',.84);$('warn5').textContent='';show();
   }catch{if(input.isConnected&&token===seq)$('warn5').textContent='Tente outra foto em JPG ou PNG.'}
   finally{URL.revokeObjectURL(img.src)}
  };
 }

 function list(rows){
  return rows.map(([title,detail,v])=>`<div class="line5"><span>${esc(title)}<small>${esc(detail)}</small></span><b>${money(v)}</b></div>`).join('')||'<p>Sem lançamentos.</p>';
 }
 function jointHTML(g){
  const {exp,sch,sic}=g,r=calcAcerto(exp,sch,sic);
  if(!(exp.length+sch.length+sic.length)&&g.hist!=null)return '<h2>Conjunto · histórico consolidado</h2>'+pair('Total',g.hist);
  return '<h2>Gastos conjuntos</h2>'+pair('Total do mês',Math.round((r.totalAP+r.schT+r.sicT)*100))+pair('Acerto do mês (fora da soma)',Math.round(r.acerto*100))+
   [['Apartamento',exp,r.totalAP],['Schultz Bank',sch,r.schT],['Sicredi Black',sic,r.sicT]].map(([title,rows,total])=>'<h3>'+title+' · '+fmtR(total)+'</h3>'+list(rows.map(x=>[x.descricao,[x.categoria,usuarios.find(u=>u.id===x.responsavel_pagamento)?.nome].filter(Boolean).join(' · '),Math.round(x.valor*100)]))).join('');
 }
 $('jointPrint').onclick=()=>{
  const g=readDOMRows();for(const k in g)g[k]=g[k].filter(r=>r.descricao||r.valor);
  print5('Gastos conjuntos',$('month-label').textContent+' · Valores da tela, incluindo edições ainda não salvas',jointHTML(g));
 };
 function obra(rows,filters){
  if(!rows.length)return toast('Selecione pelo menos um gasto.',true);
  const paid=sum(rows.filter(r=>r.status==='Pago'));
  print5('T501 - Reserva Motta',filters+' · '+rows.length+' itens selecionados',
   pair('Total da seleção',sum(rows))+pair('Pago',paid)+pair('Pendente',sum(rows)-paid)+
   [...new Set(rows.map(r=>r.cat))].map(c=>pair(c,sum(rows.filter(r=>r.cat===c)))).join('')+
   '<h2>Pagamentos</h2>'+list(rows.map(r=>[r.produto,[date(r.date),r.local,r.cat,r.payer,r.forma,r.status].join(' · '),r.v])));
 }
 function print5(title,detail,body){
  paper.innerHTML=`<header>Casal no Controle · ${date(now())}</header><h1>${esc(title)}</h1><p>${esc(detail)}</p>${body}`;
  document.body.classList.add('printing5');window.print();
 }
 window.addEventListener('afterprint',()=>{document.body.classList.remove('printing5');paper.replaceChildren()});
 return {start,lock,obra};
})();
