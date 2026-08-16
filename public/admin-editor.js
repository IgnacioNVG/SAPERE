(() => {
  const userName=document.querySelector('.admin-user b');const userRole=document.querySelector('.admin-user small');const userAvatar=document.querySelector('.admin-user>span');if(userName)userName.textContent='Yamileth Granizo';if(userRole)userRole.textContent='Administradora';if(userAvatar)userAvatar.textContent='YG';const sidebar=document.querySelector('.admin-sidebar');if(sidebar){const logout=document.createElement('button');logout.className='student-link';logout.textContent='Cerrar sesión';logout.style.cssText='border:0;background:none;color:white;text-align:left;cursor:pointer';logout.addEventListener('click',async()=>{await fetch('/api/auth/logout',{method:'POST'});location.href='/'});sidebar.append(logout)}
  const editor=document.querySelector('.editor-layout');if(!editor)return;
  const slug=location.pathname.split('/').filter(Boolean).at(-1);if(!slug||slug==='nuevo')return;
  let timer;
  const state=document.querySelector('.save-state');
  const save=async(publish=false)=>{
    if(state)state.textContent='Guardando…';
    const payload={moduleTitle:document.querySelector('.title-input')?.value,moduleDescription:document.querySelector('.desc-input')?.value,lessonTitle:document.querySelector('.lesson-bar input')?.value,blockHtml:document.querySelector('.text-block [contenteditable]')?.innerHTML,status:publish?'published':undefined};
    const response=await fetch(`/api/admin/courses/${slug}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if(state)state.textContent=response.ok?'✓ Todos los cambios guardados':'No se pudo guardar';
    if(publish&&response.ok){const toast=document.querySelector('.toast');toast?.removeAttribute('hidden');setTimeout(()=>toast?.setAttribute('hidden',''),3000)}
  };
  editor.querySelectorAll('input,select,[contenteditable]').forEach(element=>element.addEventListener('input',()=>{clearTimeout(timer);if(state)state.textContent='Cambios sin guardar';timer=setTimeout(()=>save(false),800)}));
  document.querySelector('.publish')?.addEventListener('click',event=>{event.stopImmediatePropagation();save(true)});
})();
