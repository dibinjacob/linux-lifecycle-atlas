'use strict';
const $ = selector => document.querySelector(selector);
const vendors = {
  rhel: ['RHEL','RH','#c73848','https://access.redhat.com/support/policy/updates/errata','https://access.redhat.com/security/security-updates/security-advisories'],
  sles: ['SLES','SL','#008572','https://www.suse.com/lifecycle/','https://www.suse.com/support/update/'],
  ubuntu: ['Ubuntu','Ub','#d34c1c','https://ubuntu.com/about/release-cycle','https://ubuntu.com/security/notices'],
  'oracle-linux': ['Oracle Linux','OL','#a53b30','https://www.oracle.com/us/support/library/lifetime-support-technology-069183.pdf','https://linux.oracle.com/errata/']
};
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key,JSON.stringify(value)); }
  catch { $('#subtitle').textContent='Storage unavailable. Changes last until reload.'; }
}
const saved = new Set(read('atlas-fleet',[]));
let selected='', fleet=false, order=0, visible=[];
const today = Date.parse(new Date().toISOString().slice(0,10));
const day = 86400000;
const records = catalog.rows.map(([id,v,start,end,extra,lts],index)=>{
  const [name,icon,color]=vendors[id];
  const days=(Date.parse(end)-today)/day;
  const status=days<0?'Ended':days<=365?'Ending soon':'Supported';
  const version=id==='sles' && v.startsWith('15.') ? v.replace('.0','').replace('.',' SP') : v;
  const label=name+' '+version+(lts?' LTS':'');
  const progress=Math.min(100,Math.max(0,100*(today-Date.parse(start))/(Date.parse(end)-Date.parse(start))));
  return {id,v,index,start,end,extra,label,days,status,progress,icon,color,key:id+'/'+v};
});
const badge=r=>`<b class="${r.days<0?'ended':r.days<=365?'soon':''}">${r.status}</b>`;
function render(){
  $('#fleet').textContent='Fleet ('+saved.size+')';
  $('#fleet').classList.toggle('on',fleet);
  $('#explore').classList.toggle('on',!fleet);
  $('h1').textContent=fleet?'Fleet watchlist':'Release explorer';
  $('#subtitle').textContent=`${records.length} release cycles · Catalog retrieved ${catalog.updated} · endoflife.date`;
  $('#cards').innerHTML=Object.entries(vendors).map(([id,[name,icon,color]])=>{
    const rows=records.filter(r=>r.id===id && (!fleet || saved.has(r.key)));
    return `<button data-vendor="${id}" aria-pressed="${id===selected}" class="${id===selected?'on':''}" style="--brand:${color}"><i>${icon}</i>${name}<span>${rows.filter(r=>r.days>=0).length} in support · ${rows.length} total</span></button>`;
  }).join('');
  const query=$('#query').value.trim().toLowerCase();
  const status=$('#status').value;
  $('#history').disabled=!!status;
  visible=records.filter(r=>(!selected||selected===r.id) && (!fleet||saved.has(r.key)) &&
    (status?r.status===status:$('#history').checked||r.days>=0) &&
    (r.label+' '+r.id+' '+r.v).toLowerCase().includes(query));
  if(order) visible.sort((a,b)=>order*a.end.localeCompare(b.end));
  $('#count').textContent=visible.length+' releases';
  $('#empty').hidden=!!visible.length;
  $('#export').disabled=!visible.length;
  $('tbody').innerHTML=visible.map(r=>`<tr style="--brand:${r.color}">
    <td><button data-detail="${r.index}"><i>${r.icon}</i>${r.label} ›</button></td>
    <td>${badge(r)}</td><td>${r.start}</td>
    <td><div class="bar" title="${Math.round(r.progress)}% elapsed"><div style="width:${r.progress}%"></div></div></td>
    <td>${r.end}</td><td><button class="save" aria-label="Track ${r.label}" aria-pressed="${saved.has(r.key)}" data-save="${r.index}">${saved.has(r.key)?'✓':'+'}</button></td></tr>`).join('');
}
function links(id){
  const [name,,,policy,security]=vendors[id];
  return `<p><a href="${policy}" target="_blank" rel="noopener">${name} lifecycle ↗</a> · <a href="${security}" target="_blank" rel="noopener">Security notices ↗</a></p>`;
}
function show(content){
  $('article').innerHTML=content;
  $('dialog').showModal();
}
function details(r){
  const newer=records.filter(x=>x.id===r.id && x.start>r.start && x.days>=0);
  show(`<h2>${r.label}</h2>${badge(r)}
    <p>Released ${r.start} · Standard end ${r.end}<br>
    ${Math.abs(r.days)} days ${r.days<0?'past the end date':'remaining'} (UTC)</p>
    <p>Extended support end: ${r.extra||'No date listed'}. Verify eligibility and subscription coverage.</p>
    <h3>Upgrade checklist</h3>
    <p>Newer cycles in support: ${newer.map(x=>x.label).join(', ')||'None listed'}. Confirm permitted upgrade paths with the vendor.</p>
    <ol><li>Check application compatibility and repository access.</li><li>Test backup recovery and rehearse the upgrade in a lab.</li><li>Schedule downtime and verify services after reboot.</li></ol>${links(r.id)}`);
}
$('#cards').onclick=e=>{
  const id=e.target.closest('button')?.dataset.vendor;
  if(id){selected=selected===id?'':id;render();}
};
$('tbody').onclick=e=>{
  const data=e.target.closest('button')?.dataset;
  if(!data)return;
  if(data.detail!==undefined)return details(records[data.detail]);
  const key=records[data.save].key;
  saved.has(key)?saved.delete(key):saved.add(key);
  render();
  write('atlas-fleet',[...saved]);
};
function switchView(value){
  fleet=value;
  selected=$('#status').value=$('#query').value='';
  $('#history').checked=fleet;
  render();
}
$('#fleet').onclick=()=>switchView(true);
$('#explore').onclick=()=>switchView(false);
$('#sources').onclick=()=>show(`<h2>Sources</h2><p>Offline snapshot from <a href="https://endoflife.date/">endoflife.date</a>, retrieved ${catalog.updated}. Dates may change. Confirm support terms with each vendor.</p>${Object.keys(vendors).map(links).join('')}`);
$('#sort').onclick=()=>{
  order=order===1?-1:1;
  $('#sort').textContent='Support ends '+(order===1?'↑':'↓');
  render();
};
for(const selector of ['#query','#status','#history']) $(selector).oninput=render;
document.documentElement.classList.toggle('dark',read('atlas-dark',false));
$('#theme').onclick=()=>write('atlas-dark',document.documentElement.classList.toggle('dark'));
$('#export').onclick=()=>{
  const rows=visible.map(r=>[r.label,r.status,r.start,r.end,r.extra,saved.has(r.key)].join(','));
  const csv=['Release,Status,Released,Standard end,Extended end,Tracked',...rows].join('\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  link.download='linux-lifecycle.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
render();
