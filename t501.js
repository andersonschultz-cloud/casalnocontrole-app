// Valores inteiros em centavos. A seleção só muda a visualização.
const Motta=(()=>{
 const el=id=>document.getElementById('t'+id), form=el('f'), dialog=el('d');
 const input=k=>form.elements.namedItem(k), buttons=[...el('p').children];
 const table='t501_gastos', excluded=new Set();
 const money=n=>fmtR(n/100), sum=rows=>rows.reduce((s,r)=>s+r.v,0);
 const date=s=>s.split('-').reverse().join('/'), norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const todayISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
 const full=(r,p)=>p==='Todos'||r.payer===p?r.v:r.payer!=='Casal'||p==='Casal'?0:p==='Anderson'?Math.ceil(r.v/2):Math.floor(r.v/2);
 const percent=(n,t)=>t?(100*n/t).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'0%';
 const line=(title,n,extra='')=>`<div class="line501"><span>${esc(title)}</span><strong>${money(n)}</strong></div>${extra?'<small>'+esc(extra)+'</small>':''}`;
 let rows=[],person='Todos',visible=[],version=0,busy=false,current=null,newId=null;
 function clear(){
  excluded.clear(); person='Todos';el('share').checked=true;
  ['q','cat','forma','status'].forEach(k=>el(k).value='');el('order').selectedIndex=0;
 }
 function reset(){el('print').onclick=null;
  version++;busy=false;el('save').disabled=el('cancel').disabled=false;rows=[];visible=[];current=null;clear();dialog.close();form.reset();
  el('main').hidden=true;el('msg').textContent='';
  for(const k of ['list','arch','plan','parts','h','forma'])el(k).replaceChildren();
 }
 async function load(){
  if(!household||busy)return;
  const token=++version,house=household.id;
  el('main').hidden=true;el('n').disabled=true;el('msg').textContent='Carregando a obra…';
  try{
   const result=[];
   for(;;){
    const {data,error,count}=await supa.from(table).select('*',{count:'exact'}).eq('household_id',house).order('date').order('id').range(result.length,result.length+499);
    if(token!==version)return;
    if(error||!data)throw error;
    result.push(...data);
    if(result.length>=count)break;
    if(!data.length)throw Error('incomplete');
   }
   rows=result;
   const method=el('forma'),prev=method.value;
   method.replaceChildren(new Option('Todas as formas',''));
   const methods=new Set(['Pix','Cartão',...rows.filter(r=>!r.arquivado).map(r=>r.forma)]);
   methods.forEach(f=>method.add(new Option(f,f)));
   method.value=methods.has(prev)?prev:'';
   render();el('main').hidden=false;el('n').disabled=false;el('msg').textContent='';
  }catch(e){
   if(token!==version)return;
   el('msg').textContent=['42P01','PGRST205'].includes(e?.code)?'Aplique o SQL da T501 no Supabase para começar.':'Não foi possível carregar os gastos. Verifique a conexão e o acesso à casa. ';
   const b=document.createElement('button');b.className='btn-mini';b.textContent='Tentar novamente';b.onclick=load;el('msg').append(b);
  }
 }
 function render(){
  const individual=['Anderson','Luciana'].includes(person),split=individual&&el('share').checked;
  buttons.forEach(b=>b.setAttribute('aria-pressed',b.textContent===person));
  el('split').hidden=!individual;
  const q=norm(el('q').value.trim()),method=el('forma').value;
  visible=rows.filter(r=>!r.arquivado&&(person==='Todos'||person===r.payer||(split&&r.payer==='Casal'))&&
   (!method||r.forma===method||(method==='Cartão'&&r.forma.startsWith('Cartão'))) &&
   ['status','cat'].every(k=>!el(k).value||el(k).value===r[k])&&norm([r.produto,r.local,r.payer,r.forma,r.date,date(r.date),r.cat].join(' ')).includes(q))
   .map(r=>({...r,v:full(r,person)}));
  const selected=visible.filter(r=>!excluded.has(r.id)),pending=selected.filter(r=>r.status==='Pendente').sort((a,b)=>a.date.localeCompare(b.date));
  el('print').onclick=()=>Particular.obra(selected,[person,split?'com metade do casal':'',...['cat','status','forma','q'].map(k=>el(k).value)].filter(Boolean).join(' · '));
  const total=sum(selected),due=sum(pending),paid=total-due;
  el('h').innerHTML=`<small>${person==='Todos'?'Total da seleção':person+(split?' · com rateio':individual?' · só individuais':' · valor integral')} · ${selected.length} itens</small>
  <div class="big">${money(total)}</div><div class="meter"><i style="flex:${paid}"></i><i style="flex:${due}"></i></div>
  <div class="foot"><div>Pago · ${percent(paid,total)}<b>${money(paid)}</b></div><div>Pendente<b>${money(due)}</b></div></div>`;
  const group=(list,key)=>{const map=new Map();for(const r of list){const k=key(r);map.set(k,(map.get(k)||0)+r.v)}return [...map]};
  el('plan').innerHTML='<h2>Próximos pagamentos</h2>'+ (pending.length?
   pending.map(r=>`<div class="line501"><div><small class="due501">${r.date<todayISO()?'Em atraso · ':''}${date(r.date)} · ${r.payer}</small>${esc(r.produto)}<small>${esc(r.local)}</small></div><strong>${money(r.v)}</strong></div>`).join('')+
   '<h3>Previsão mensal</h3>'+group(pending,r=>r.date.slice(0,7)).map(([k,v])=>line(MONTHS_FULL[+k.slice(5)-1]+' / '+k.slice(0,4),v)).join(''):'<small>Sem pendências na seleção.</small>');
  const mar=selected.filter(r=>norm(r.produto).startsWith('marcenaria'));
  const share=(list,p)=>list.reduce((s,r)=>s+full(r,p),0);
  const breakdown=list=> (individual?[person]:['Anderson','Luciana']).map(p=>{
    const n=share(list,p),open=share(list.filter(r=>r.status==='Pendente'),p);
    return line(p+' · '+percent(n,sum(list)),n,'Pago '+money(n-open)+' · Pendente '+money(open));
  }).join('');
  el('parts').innerHTML=breakdown(selected)+'<h3>Por responsável</h3>'+group(selected,r=>r.payer).map(([k,v])=>line(split&&k==='Casal'?'Metade do casal':k,v)).join('')+
   '<small>Casal divide o valor igualmente. O centavo extra fica com Anderson.</small><h3>Destino dos recursos</h3>'+
   group(selected,r=>r.cat).map(([k,v])=>line(k+' · '+percent(v,total),v)).join('')+
   (mar.length?'<h3>Dentro do total</h3>'+line('Marcenaria · '+percent(sum(mar),total),sum(mar))+breakdown(mar):'');
  el('count').textContent=selected.length+' de '+visible.length+' selecionados';
  const order=el('order').selectedIndex;
  visible.sort((a,b)=>order===2?b.v-a.v:(order===1?1:-1)*a.date.localeCompare(b.date));
  const button=(action,text)=>`<button class="link501 ${action}501" data-action="${action}">${text}</button>`;
  el('list').innerHTML=visible.map(r=>`<article data-id="${esc(r.id)}">
   <div class="pair"><label class="select501"><input type="checkbox" ${excluded.has(r.id)?'':'checked'}><span class="item501">${esc(r.produto)}</span></label><strong>${money(r.v)}</strong></div>
   <small>${esc(r.local)} · ${esc(r.forma)} · ${esc(r.cat)}</small>
   <small><b class="${r.status==='Pago'?'paid':'due'}501">${r.status}</b> · ${date(r.date)} · ${r.payer}${split&&r.payer==='Casal'?' (sua parte)':''}</small>
   <div class="actions501">${button('edit','Editar')}${r.status==='Pendente'?button('pay','Marcar pago'):''}${button('archive','Arquivar')}</div></article>`).join('')||'<small>Nenhum gasto encontrado. Confira os filtros ou adicione um gasto.</small>';
  const archived=rows.filter(r=>r.arquivado);el('bin').hidden=!archived.length;
  el('arch').innerHTML=archived.map(r=>`<article data-id="${esc(r.id)}">${esc(r.produto)} · ${date(r.date)} · ${money(r.v)} <br>${button('restore','Restaurar')}</article>`).join('');
 }
 function cents(){
  const s=input('v').value.trim().replace(/^R\$\s*/,'');
  if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(s)&&!/^\d+\.\d{1,2}$/.test(s))return 0;
  return Math.round(100*Number(/\.\d{1,2}$/.test(s)&&!s.includes(',')?s:s.replaceAll('.','').replace(',','.')));
 }
 function preview(){
  const v=cents(),payer=input('payer').value;
  el('date').textContent=input('status').value==='Pago'?'Data do pagamento':'Vencimento';
  el('prev').textContent=payer==='Casal'?'Anderson '+money(Math.ceil(v/2))+' · Luciana '+money(Math.floor(v/2)):'Integralmente de '+payer;
 }
 function open(r,pay=false){
  if(busy)return;
  current=r;newId=r?null:crypto.randomUUID();form.reset();
  el('err').textContent='';el('t').textContent=pay?'Confirmar pagamento':r?'Editar gasto':'Novo gasto';
  input('date').value=todayISO();
  if(r)for(const k of new FormData(form).keys())input(k).value=k==='v'?fmtN(r.v/100):r[k];
  if(pay){input('status').value='Pago';input('date').value=todayISO()}
  preview();dialog.showModal();dialog.scrollTop=0;
 }
 async function save(r,values){
  if(busy||!household)return;
  const token=version,house=household.id;
  busy=true;el('save').disabled=el('cancel').disabled=true;
  try{
   const query=r?supa.from(table).update({...values,rev:crypto.randomUUID()}).eq('id',r.id).eq('household_id',house).eq('rev',r.rev):
    supa.from(table).insert({...values,id:newId,household_id:house});
   const {data,error}=await query.select('id').maybeSingle();
   if(token!==version)return;
   if(error||!data)throw Error(!error||error.code==='23505'?'Registro já salvo ou alterado. Feche e atualize a lista.':'Falha ao gravar. Confira o acesso e a conexão.');
   dialog.close();clear();toast('Obra atualizada ✓');
  }catch(e){
   if(token===version){if(dialog.open)el('err').textContent=e.message;else toast(e.message,true)}
   return;
  }finally{if(token===version){busy=false;el('save').disabled=el('cancel').disabled=false}}
  await load();
 }
 form.onsubmit=e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(form));
  for(const k in data)if(!(data[k]=data[k].trim())){input(k).focus();el('err').textContent='Complete todos os campos.';return}
  data.v=cents();if(!(data.v>0&&data.v<=99999999999)){el('err').textContent='Informe um valor válido, como 1.250,90.';return}
  save(current,data);
 };
 form.oninput=preview;dialog.oncancel=e=>{if(busy)e.preventDefault()};
 el('cancel').onclick=()=>dialog.close();el('n').onclick=()=>open(null);el('refresh').onclick=load;
 el('main').onclick=e=>{
  const b=e.target.closest('[data-action]');if(!b||busy)return;
  const r=rows.find(x=>x.id===b.closest('article').dataset.id),a=b.dataset.action;
  if(a==='edit'||a==='pay')return open(r,a==='pay');
  if(confirm((a==='archive'?'Arquivar ':'Restaurar ')+r.produto+' · '+money(r.v)+'?'))save(r,{arquivado:a==='archive'});
 };
 el('list').onchange=e=>{const id=e.target.closest('article').dataset.id;e.target.checked?excluded.delete(id):excluded.add(id);render()};
 buttons.forEach(b=>b.onclick=()=>{person=b.textContent;render()});
 el('jump').onclick=()=>el('start').scrollIntoView({block:'start'});
 el('q').oninput=render;['share','status','cat','forma','order'].forEach(k=>el(k).onchange=render);
 el('clear').onclick=()=>{clear();render()};
 for(const k of ['check','uncheck'])el(k).onclick=()=>{visible.forEach(r=>k==='check'?excluded.delete(r.id):excluded.add(r.id));render()};
 return {load,reset};
})();
