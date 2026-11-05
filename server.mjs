import http from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
const root=process.cwd();
const port=Number(process.env.PORT||5173);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.ogg':'audio/ogg','.wav':'audio/wav','.mp3':'audio/mpeg'};
const server=http.createServer(async(req,res)=>{
  let url;
  try{url=new URL(req.url||'/',`http://${req.headers.host||'localhost'}`)}catch{res.writeHead(400);res.end('Bad request');return}
  let pathname;
  try{pathname=decodeURIComponent(url.pathname)}catch{res.writeHead(400);res.end('Bad path');return}
  if(pathname==='/'||pathname==='')pathname='/index.html';
  const filename=resolve(root,'.'+pathname);
  if(filename!==root&&!filename.startsWith(root+sep)){res.writeHead(403);res.end('Forbidden');return}
  if(filename.includes(`${sep}node_modules${sep}`)||filename.includes(`${sep}tests${sep}`)||filename.includes(`${sep}art${sep}`)){res.writeHead(403);res.end('Forbidden');return}
  try{
    const st=await stat(filename);if(!st.isFile())throw new Error('Not a file');
    const bytes=await readFile(filename);
    res.writeHead(200,{'Content-Type':types[extname(filename)]||'application/octet-stream','Cache-Control':'no-cache'});
    res.end(bytes);
  }catch{res.writeHead(404);res.end('Not found')}
});
server.listen(port,'0.0.0.0',()=>console.log(`Eternal Legion V13.8 · PvP Supabase: http://localhost:${port}`));
