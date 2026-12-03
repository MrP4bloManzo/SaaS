const fs=require('fs');
const path=require('path');
require('./build-demo-catalog');
// Recorrer solo los directorios del proyecto evita resolver ancestros del
// perfil de Windows que pueden estar restringidos en un sandbox.
function copyTree(source,target){
  fs.mkdirSync(target,{recursive:true});
  for(const entry of fs.readdirSync(source,{withFileTypes:true})){
    const from=path.join(source,entry.name),to=path.join(target,entry.name);
    if(entry.isSymbolicLink())throw new Error('No se permiten enlaces en el build: '+from);
    if(entry.isDirectory())copyTree(from,to);
    else fs.copyFileSync(from,to);
  }
}
const root=path.join(__dirname,'..');
const vendor=path.join(root,'public','vendor');
fs.mkdirSync(vendor,{recursive:true});
for(const [source,target] of [['jspdf/dist/jspdf.umd.min.js','jspdf.umd.min.js'],['jspdf-autotable/dist/jspdf.plugin.autotable.min.js','jspdf.plugin.autotable.min.js'],['jspdf/LICENSE','jspdf-LICENSE.txt'],['jspdf-autotable/LICENSE.txt','jspdf-autotable-LICENSE.txt']]){
  fs.copyFileSync(path.join(root,'node_modules',source),path.join(vendor,target));
}
const output=path.resolve(root,'dist');
if(path.dirname(output)!==path.resolve(root))throw new Error('Directorio de build inválido.');
fs.rmSync(output,{recursive:true,force:true});
fs.mkdirSync(output,{recursive:true});
copyTree(path.join(root,'public'),path.join(root,'dist'));
// Keep the existing branch-based Pages entrypoint functional as well.
for(const name of ['index.html','404.html','aviso-de-privacidad.html','politica-de-cookies.html','terminos-de-uso.html','legal.css','not-found.js','app.js','notification-stream.js','styles.css','config.js','demo-catalog.js','demo-context.js','analytics.js','report-pdf.js','saas-redesign.css']) {
  fs.copyFileSync(path.join(root,'public',name),path.join(root,name));
}
copyTree(vendor,path.join(root,'vendor'));
copyTree(path.join(root,'public','assets','fonts'),path.join(root,'assets','fonts'));
fs.copyFileSync(path.join(root,'public','assets','brand-mark.svg'),path.join(root,'assets','brand-mark.svg'));
console.log('GitHub Pages application built in dist/.');
