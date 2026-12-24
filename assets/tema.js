// Kayıtlı temayı sayfa çizilmeden önce uygular (açık temada koyu parlama olmasın).
{let p=null;try{p=localStorage.getItem('palet')}catch(e){}document.documentElement.dataset.palet=p||'gece'}
