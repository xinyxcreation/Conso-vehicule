const KEY_V='conso-vehicule-vehicles-v1', KEY_F='conso-vehicule-fillups-v1';
let vehicles=load(KEY_V,[{name:'Voiture'}]), fillups=load(KEY_F,[]);
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
function load(k,d){try{const x=JSON.parse(localStorage.getItem(k));return x??d}catch{return d}}
function save(){localStorage.setItem(KEY_V,JSON.stringify(vehicles));localStorage.setItem(KEY_F,JSON.stringify(fillups))}
function euro(n){return `${Number(n).toFixed(2).replace('.',',')} €`}
function dateFr(s){return new Date(s+'T12:00:00').toLocaleDateString('fr-FR')}
function avgConsumption(items){
 if(items.length<2)return null;
 const a=[...items].sort((x,y)=>x.odo-y.odo);
 let liters=0, km=0;
 for(let i=1;i<a.length;i++){const d=a[i].odo-a[i-1].odo;if(d>0){liters+=a[i].liters;km+=d}}
 return km>0?liters/km*100:null;
}
function filtered(){
 const from=$('#fromDate').value,to=$('#toDate').value,v=$('#summaryVehicle').value;
 return fillups.filter(f=>(!from||f.date>=from)&&(!to||f.date<=to)&&(!v||f.vehicle===v));
}
function render(){
 fillups.sort((a,b)=>a.date.localeCompare(b.date)||a.odo-b.odo); save(); renderVehicles(); renderSelects(); renderHistory(); renderHome(); renderSummary();
}
function renderHome(){
 const items=fillups, c=avgConsumption(items), totalL=items.reduce((s,f)=>s+f.liters,0), total=items.reduce((s,f)=>s+f.total,0);
 $('#homeStats').innerHTML=`<div class="stat"><div class="value">${items.length}</div><div class="label">Pleins</div></div><div class="stat"><div class="value">${c==null?'—':c.toFixed(2).replace('.',',')+' L/100 km'}</div><div class="label">Consommation moyenne</div></div><div class="stat"><div class="value">${euro(total)}</div><div class="label">Dépenses totales</div></div>`;
 const f=items.at(-1); $('#lastFill').textContent=f?`${dateFr(f.date)} · ${f.vehicle} · ${f.odo.toLocaleString('fr-FR')} km · ${f.liters.toFixed(2).replace('.',',')} L · ${euro(f.total)}`:'Aucun plein enregistré.';
}
function renderHistory(){
 const el=$('#historyList'); if(!fillups.length){el.innerHTML='<div class="card empty">Aucun plein.</div>';return}
 el.innerHTML=[...fillups].map((f,i)=>`<div class="card fill"><div class="fill-main"><div class="fill-title">${dateFr(f.date)} · ${f.vehicle}</div><div class="fill-meta">${f.odo.toLocaleString('fr-FR')} km · ${f.liters.toFixed(2).replace('.',',')} L · ${euro(f.total)} · ${euro(f.total/f.liters)}/L</div></div><div class="fill-actions"><button class="iconbtn" onclick="editFill(${i})">✎</button><button class="iconbtn" onclick="deleteFill(${i})">🗑</button></div></div>`).reverse().join('');
}
function renderVehicles(){
 $('#vehicleList').innerHTML=vehicles.map((v,i)=>`<div class="card fill"><strong>🚗 ${escapeHtml(v.name)}</strong><div class="fill-actions"><button class="iconbtn" onclick="editVehicle(${i})">✎</button><button class="iconbtn" onclick="deleteVehicle(${i})">🗑</button></div></div>`).join('');
}
function renderSelects(){
 const opts=vehicles.map(v=>`<option>${escapeHtml(v.name)}</option>`).join('');
 $('#fVehicle').innerHTML=opts; $('#summaryVehicle').innerHTML='<option value="">Tous les véhicules</option>'+opts;
}
function renderSummary(){
 const items=filtered(), el=$('#summaryStats'), c=avgConsumption(items), liters=items.reduce((s,f)=>s+f.liters,0), total=items.reduce((s,f)=>s+f.total,0);
 let km=0; const a=[...items].sort((x,y)=>x.odo-y.odo); for(let i=1;i<a.length;i++)km+=Math.max(0,a[i].odo-a[i-1].odo);
 el.innerHTML=`<div class="stat"><div class="value">${c==null?'—':c.toFixed(2).replace('.',',')+' L/100 km'}</div><div class="label">Consommation</div></div><div class="stat"><div class="value">${km?km.toLocaleString('fr-FR')+' km':'—'}</div><div class="label">Distance</div></div><div class="stat"><div class="value">${euro(total)}</div><div class="label">${liters.toFixed(2).replace('.',',')} L consommés</div></div>`;
 $('#summaryDetail').innerHTML=items.length?`<div class="notice"><strong>${items.length} plein(s)</strong> sur la période sélectionnée.<br>Coût moyen au kilomètre : <strong>${km?euro(total/km):'—'}</strong>.</div>`:'Aucun plein dans cette sélection.';
}
function openFill(index=null){
 $('#modalTitle').textContent=index===null?'Ajouter un plein':'Modifier le plein'; $('#editIndex').value=index??'';
 const f=index===null?null:fillups[index]; const now=new Date().toISOString().slice(0,10);
 $('#fDate').value=f?.date||now; $('#fOdo').value=f?.odo??''; $('#fLiters').value=f?.liters??''; $('#fTotal').value=f?.total??''; $('#fVehicle').value=f?.vehicle||vehicles[0]?.name||''; $('#modal').classList.add('open');
}
window.editFill=i=>openFill(i);
window.deleteFill=i=>{if(confirm('Supprimer ce plein ?')){fillups.splice(i,1);render()}};
$('#fillForm').onsubmit=e=>{e.preventDefault();const idx=$('#editIndex').value;const item={date:$('#fDate').value,odo:Number($('#fOdo').value),liters:Number($('#fLiters').value),total:Number($('#fTotal').value),vehicle:$('#fVehicle').value};if(idx==='')fillups.push(item);else fillups[Number(idx)]=item;$('#modal').classList.remove('open');render()};
function openVehicle(i=null){$('#vehicleModalTitle').textContent=i===null?'Ajouter un véhicule':'Modifier le véhicule';$('#editVehicleIndex').value=i??'';$('#vehicleName').value=i===null?'':vehicles[i].name;$('#vehicleModal').classList.add('open')}
window.editVehicle=i=>openVehicle(i);
window.deleteVehicle=i=>{if(vehicles.length<=1)return alert('Il faut conserver au moins un véhicule.');if(confirm(`Supprimer ${vehicles[i].name} ?`)){const n=vehicles[i].name;vehicles.splice(i,1);fillups=fillups.filter(f=>f.vehicle!==n);render()}};
$('#vehicleForm').onsubmit=e=>{e.preventDefault();const n=$('#vehicleName').value.trim(),i=$('#editVehicleIndex').value;if(!n)return;if(i==='')vehicles.push({name:n});else{const old=vehicles[Number(i)].name;vehicles[Number(i)].name=n;fillups.forEach(f=>{if(f.vehicle===old)f.vehicle=n})}$('#vehicleModal').classList.remove('open');render()};
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function csvEscape(s){return `"${String(s).replaceAll('"','""')}"`}
function exportCsv(){
 const rows=[['date','km','litres','prix_total','prix_par_litre','vehicule'],...fillups.map(f=>[f.date,f.odo,f.liters.toFixed(2),f.total.toFixed(2),(f.total/f.liters).toFixed(3),f.vehicle])];
 const blob=new Blob(['\ufeff'+rows.map(r=>r.map(csvEscape).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='conso-vehicule.csv';a.click();URL.revokeObjectURL(a.href)
}
$('#importCsv').onchange=async e=>{const file=e.target.files[0];if(!file)return;const text=await file.text();const lines=text.replace(/^\ufeff/,'').split(/\r?\n/).filter(Boolean).slice(1);let added=0;for(const line of lines){const p=line.match(/(?:"([^"]*(?:""[^"]*)*)"|([^;]*))(?:;|$)/g);const vals=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}else if(c===';'&&!q){vals.push(cur);cur=''}else cur+=c}vals.push(cur);if(vals.length>=6){const f={date:vals[0],odo:Number(vals[1]),liters:Number(vals[2].replace(',','.')),total:Number(vals[3].replace(',','.')),vehicle:vals[5]};if(f.date&&f.odo>=0&&f.liters>0&&!fillups.some(x=>x.date===f.date&&x.odo===f.odo&&x.liters===f.liters&&x.vehicle===f.vehicle)){if(!vehicles.some(v=>v.name===f.vehicle))vehicles.push({name:f.vehicle});fillups.push(f);added++}}}render();alert(`${added} plein(s) importé(s).`);e.target.value=''};
['fromDate','toDate','summaryVehicle'].forEach(id=>$('#'+id).addEventListener('change',renderSummary));
$('#resetDates').onclick=()=>{$('#fromDate').value='';$('#toDate').value='';$('#summaryVehicle').value='';renderSummary()};
$('#exportCsv').onclick=exportCsv; $('#addHome').onclick=()=>openFill(); $('#addHistory').onclick=()=>openFill(); $('#cancelFill').onclick=()=>$('#modal').classList.remove('open'); $('#addVehicle').onclick=()=>openVehicle(); $('#cancelVehicle').onclick=()=>$('#vehicleModal').classList.remove('open'); $('#goHistory').onclick=()=>showPage('history'); $('#refresh').onclick=render;
function showPage(id){$$('.page').forEach(x=>x.classList.toggle('active',x.id===id));$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.page===id));render()}
$$('.tab').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
