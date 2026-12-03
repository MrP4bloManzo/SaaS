// El catálogo público no contiene contactos ni credenciales.
const fs=require('node:fs');
const path=require('node:path');
const contactFile=path.join(__dirname,'..','.local','company-demos','contacts.json');
const contacts=fs.existsSync(contactFile)?JSON.parse(fs.readFileSync(contactFile,'utf8')):{};
const rows = [
  [
    "nibble-internet",
    "Nibble Internet",
    "redes"
  ],
  [
    "red-y-com",
    "Red y Com",
    "redes"
  ],
  [
    "conectate-internet",
    "Conéctate Internet",
    "redes"
  ],
  [
    "infratec",
    "InfraTec",
    "infraestructura"
  ],
  [
    "pc-express-colima",
    "PC Express Colima",
    "soporte"
  ],
  [
    "servi-climas",
    "Servi Climas",
    "climatizacion"
  ],
  [
    "energycol",
    "EnergyCol",
    "energia"
  ],
  [
    "ultra-red",
    "Ultra Red",
    "redes"
  ],
  [
    "yaa-internet",
    "Yaa Internet",
    "redes"
  ],
  [
    "jemac",
    "JEMAC",
    "infraestructura"
  ],
  [
    "intesys",
    "Intesys",
    "soporte"
  ],
  [
    "techcare-mzo",
    "TechCare MZO",
    "soporte"
  ],
  [
    "gepsol",
    "GEPSOL",
    "infraestructura"
  ],
  [
    "telesur-interflash",
    "Telesur / Interflash",
    "redes"
  ],
  [
    "ast-comunicaciones",
    "AST Comunicaciones",
    "redes"
  ],
  [
    "sistemas-integrales",
    "Sistemas Integrales en Comunicaciones",
    "redes"
  ],
  [
    "grupo-tecnokam",
    "Grupo Tecnokam",
    "seguridad"
  ],
  [
    "ingenieria-360",
    "Ingeniería 360",
    "infraestructura"
  ],
  [
    "tecno-sur-zapotlan",
    "Tecno Sur Zapotlán",
    "soporte"
  ],
  [
    "alarmas-adz",
    "Alarmas ADZ",
    "seguridad"
  ]
];
module.exports = rows.map(([slug,name,sector],i)=>({slug,name,contactEmail:contacts[slug]||null,sector,port:3201+i}));
