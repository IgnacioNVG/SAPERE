(() => {
  document.querySelector('.admin-logout')?.addEventListener('click',async()=>{await fetch('/api/auth/logout',{method:'POST'});location.href='/'});
})();
