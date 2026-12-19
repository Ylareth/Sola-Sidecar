export function setup(ctx){
 const tab=ctx.ui.registerDrawerTab({id:'sidecar_settings',title:'Sola Sidecar',shortName:'Sidecar',description:'Configure Sola tracker model; cards remain in chat.',keywords:['Sola','trackers','sidecar'],iconSvg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 4v16M11 9h6M11 13h6M11 17h4"/></svg>'});
 const el=(tag,text)=>{const a=document.createElement(tag);if(text)a.textContent=text;return a;};
 const root=el('div');root.style.cssText='display:flex;flex-direction:column;gap:12px;padding:16px;max-width:560px;margin:auto;';
 const intro=el('p','Story stays with your main model. Enabled Sola trackers are processed by a separate connection after each reply and rendered by the existing Sola Regex pack.');
 const model=el('select');model.style.cssText='width:100%;padding:10px;border-radius:8px;color:inherit;background:var(--lumiverse-fill-subtle,transparent);';
 const tokens=el('input');tokens.type='number';tokens.min=1024;tokens.max=16384;tokens.step=1024;tokens.value=8192;
 const hist=el('input');hist.type='number';hist.min=4;hist.max=30;hist.value=12;
 for(const x of [tokens,hist])x.style.cssText='width:100%;padding:10px;border-radius:8px;color:inherit;background:var(--lumiverse-fill-subtle,transparent);';
 const save=el('button','Save sidecar connection');const reload=el('button','Refresh connections');
 for(const b of [save,reload])b.style.cssText='padding:10px;border:1px solid var(--lumiverse-border,currentColor);border-radius:8px;color:inherit;background:var(--lumiverse-fill-subtle,transparent);';
 const state=el('p','Waiting for backend…');state.style.cssText='font-size:13px;overflow-wrap:anywhere;white-space:pre-wrap;padding:10px;border:1px solid var(--lumiverse-border,currentColor);border-radius:8px;';
 const lbl=(title,field)=>{const l=el('label');l.style.cssText='display:flex;flex-direction:column;gap:5px;font-weight:600;';l.append(el('span',title),field);return l;};
 root.append(el('h3','Tracker sidecar'),intro,lbl('Connection profile',model),lbl('Maximum output tokens',tokens),lbl('Recent messages for tracker context',hist),save,reload,el('h4','Status'),state);
 tab.root.append(root);
 const load=()=>ctx.sendToBackend({type:'load'});
 const on=ctx.onBackendMessage(p=>{
   if(p.type==='settings'){
     model.replaceChildren();let empty=el('option','Select a separate connection');empty.value='';model.append(empty);
     for(const c of p.connections){let o=el('option',c.name+' — '+c.model);o.value=c.id;model.append(o);}
     model.value=p.settings.connectionId||'';tokens.value=p.settings.maxTokens||8192;hist.value=p.settings.historyTurns||12;
     state.textContent=p.status||'Ready';
   }else if(p.type==='status'){state.textContent=p.text;}
   else if(p.type==='saved'){save.disabled=false;}
   if(p.type==='status')save.disabled=false;
 });
 save.onclick=()=>{if(!model.value){state.textContent='Select a sidecar connection first.';return;}save.disabled=true;state.textContent='Saving…';ctx.sendToBackend({type:'save',connectionId:model.value,maxTokens:Number(tokens.value),historyTurns:Number(hist.value)});};
 reload.onclick=load;const off=tab.onActivate(load);
 load();
 return ()=>{on();off();tab.destroy();};
}
