const fs=require('node:fs');
const path=require('node:path');
const companies=require('./demo-companies');
const catalog=Object.fromEntries(companies.map(c=>[c.slug,c.name]));
fs.writeFileSync(path.join(__dirname,'..','public','demo-catalog.js'),'// Catálogo público: sin correos ni credenciales.\nwindow.SAAS_DEMOS = '+JSON.stringify(catalog,null,2)+';\n');
