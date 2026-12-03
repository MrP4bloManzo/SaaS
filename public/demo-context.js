/* Las contraseñas y los contactos no forman parte del catálogo público. */
(() => {
  const slug=new URLSearchParams(location.search).get('demo');
  if(slug===null)return;
  const company=Object.hasOwn(window.SAAS_DEMOS||{},slug)?window.SAAS_DEMOS[slug]:null;
  const banner=document.createElement('aside');
  banner.setAttribute('role','note');
  banner.style.cssText='padding:10px 16px;background:#312e81;color:white;text-align:center';
  if(!company){
    window.SAAS_CONFIG={apiBase:'/demo-inexistente'};
    banner.textContent='Esta demo no existe. Revisa el enlace que recibiste.';
  } else {
    window.SAAS_CONFIG={apiBase:'https://qgfnfpxjenjzmmdctqtp.supabase.co/functions/v1/demo-'+slug};
    document.title='Demo — '+company;
    banner.textContent='Demo de '+company+' · Datos ficticios · Solo pruebas';
  }
  document.body.prepend(banner);
})();
