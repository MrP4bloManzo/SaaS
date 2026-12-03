require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const bcrypt = require("bcryptjs");
const path = require("path");
const { pool } = require("./db");
const {WebSocketServer}=require('ws');
const {createClient}=require('@supabase/supabase-js');
const {attachNotificationSocket,createNotificationSubscription}=require('./notification-live');

const localPort=process.env.PORT||'3100';
const allowedOrigins=[process.env.WEB_ORIGIN,'http://localhost:'+localPort,'http://127.0.0.1:'+localPort,'http://localhost:3000','http://127.0.0.1:4173'].filter(Boolean);
const storageOrigin=process.env.SUPABASE_URL?new URL(process.env.SUPABASE_URL).origin:null;
const auth=require('./session-auth')({pool,randomUUID:require('crypto').randomUUID,digest:async value=>require('crypto').createHash('sha256').update(value).digest('hex'),secureCookies:process.env.NODE_ENV==='production',allowedOrigins});

const app = express();
app.disable("x-powered-by");
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'none'"],scriptSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'",'https://fonts.googleapis.com'],imgSrc:["'self'",'data:','blob:',...(storageOrigin?[storageOrigin]:[])],fontSrc:["'self'",'https://fonts.gstatic.com'],connectSrc:["'self'",...(storageOrigin?[storageOrigin]:[]),...(storageOrigin?[storageOrigin.replace('https:','wss:').replace('http:','ws:')]:[])],frameSrc:[...(storageOrigin?[storageOrigin]:[])],objectSrc:["'none'"],baseUri:["'none'"],formAction:["'self'"],upgradeInsecureRequests:null}}}));
app.use('/api',(req,res,next)=>{res.setHeader('Cache-Control','no-store');next();});
app.use(express.json({ limit: "8mb" }));
app.get(['/', '/index.html'], (req, res, next) => {
  if (!app.locals.indexHtml) return next();
  res.setHeader('Cache-Control', 'no-store');
  res.type('html').send(app.locals.indexHtml);
});
app.use(express.static(path.join(__dirname, "..", "public")));

require("./api")(app, { pool, auth, bcrypt, analytics:require("./analytics"), randomUUID:require("crypto").randomUUID, storage:require('./evidence-storage')({baseUrl:process.env.SUPABASE_URL,apiKey:process.env.SUPABASE_SERVICE_ROLE_KEY}) });

app.use((req,res)=>{
  if(req.path.startsWith('/api/'))return res.status(404).json({error:'Ruta no encontrada.'});
  res.status(404).sendFile(path.join(__dirname,'..','public','404.html'));
});

function enableNotificationSockets(server){
  const sockets=new WebSocketServer({noServer:true,maxPayload:4096});
  const subscribe=createNotificationSubscription(createClient,process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
  server.on('upgrade',(request,socket,head)=>{
    if(new URL(request.url,'http://localhost').pathname!=='/api/notifications/live'){socket.destroy();return;}
    const allowed=new Set(allowedOrigins);
    if(request.headers.origin&&!allowed.has(request.headers.origin)){socket.destroy();return;}
    sockets.handleUpgrade(request,socket,head,ws=>attachNotificationSocket(ws,{subscribe,authenticate:auth.socketAuthenticator()}));
  });
  server.on('close',()=>sockets.close());
}
app.enableNotificationSockets=enableNotificationSockets;
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const server=app.listen(port, () => console.log("SaaS escuchando en el puerto " + port));
  enableNotificationSockets(server);
}
module.exports = app;
