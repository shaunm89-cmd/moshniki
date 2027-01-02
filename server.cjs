// Gaming Room V7.1 · optional local co-op server. Run with node server.cjs
'use strict'
const http = require('node:http')
const fs = require('node:fs')
const crypto = require('node:crypto')
const os = require('node:os')
const path = require('node:path')
const port = Number(process.argv[2] || process.env.PORT || 8787)
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  console.error('Choose a port from 1024 to 65535.')
  process.exit(1)
}
let interfaces={}
try { interfaces=os.networkInterfaces() } catch {}
const addresses = [...new Set(Object.values(interfaces).flat().filter(a =>
  a.family === 'IPv4' && !a.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>a.address))]
addresses.sort((a,b)=> Number(b.startsWith('192.168.'))-Number(a.startsWith('192.168.')))
const hosts = new Set(['localhost', '127.0.0.1', ...addresses].map(ip=>ip+':'+port))
const local = 'http://localhost:'+port+'/'
const external = addresses.length ? 'http://'+addresses[0]+':'+port+'/' : local
let index
try {
  const src = fs.readFileSync(path.join(__dirname,'index.html'), 'utf8')
  index = Buffer.from(src.replace('<head>', '<head><meta name="gr-coop-v7" content="'+external+'">'))
} catch {
  console.error('Keep server.cjs beside the game’s index.html and try again.')
  process.exit(1)
}
const server = http.createServer((req,res)=>{
  if (!hosts.has(req.headers.host) || !['GET','HEAD'].includes(req.method) ||
      !['/','/index.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
    'Content-Length':index.length,'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
    'X-Content-Type-Options':'nosniff'})
  res.end(req.method==='HEAD'?null:index)
})
// This server relays game state only between two peers who know the same code.
// It does not serve a directory, log messages or store shifts.
const rooms = new Map()
const codeChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function newCode(){
  let code
  do { code=Array.from(crypto.randomBytes(12), b=>codeChars[b&31]).join('') } while (rooms.has(code))
  return code
}
const maxFrame=512*1024
const peers=new Set()
function frame(s,opcode,body){
  if(s.destroyed || !s.writable) return
  const n=body.length
  if(n>maxFrame || s.writableLength>maxFrame*4) return s.destroy()
  const head=Buffer.alloc(n<=125 ? 2 : n<65536 ? 4 : 10)
  head[0]=128|opcode
  if(n<=125) head[1]=n
  else if(n<65536){head[1]=126;head.writeUInt16BE(n,2)}
  else {head[1]=127;head.writeUInt32BE(n,6)}
  s.write(Buffer.concat([head, body]))
}
function send(s,op,data){frame(s,1,Buffer.from(JSON.stringify({op,data})))}
function fail(s,reason){send(s,'error',reason);frame(s,8,Buffer.alloc(0));s.end()}
function forget(s){
  if(!peers.delete(s))return
  const room=s.room
  if(!room)return
  if(room.host===s){
    rooms.delete(room.code)
    if(room.bar)fail(room.bar,'ended')
  } else if(room.bar===s){
    room.bar=null
    if(rooms.has(room.code))send(room.host,'alone')
  }
}
function message(s,payload){
  let msg
  try{msg=JSON.parse(payload.toString())}catch{return s.destroy()}
  if(!msg||typeof msg!=='object'||Array.isArray(msg))return s.destroy()
  if(!s.room){
    if(msg.op==='host'){
      if(rooms.size>=24)return fail(s,'busy')
      const code=newCode()
      const room={host:s,bar:null,code}
      rooms.set(code,room);s.room=room
      send(s,'created',code)
    }else if(msg.op==='join'){
      const room=rooms.get(msg.data)
      if(!room || !room.host.writable)return fail(s,'missing')
      if(room.bar)return fail(s,'full')
      room.bar=s;s.room=room
      send(s,'linked');send(room.host,'linked')
    }else return s.destroy()
    return
  }
  if(msg.op!=='data' || !msg.data || typeof msg.data!=='object')return
  const mate=s.room.host===s?s.room.bar:s.room.host
  if(mate)send(mate,'data',msg.data)
}
// RFC 6455 text frames, continuation frames, ping/pong and close.
function socketLoop(s,head){
  let queue=Buffer.alloc(0),fragments=null,total=0
  function read(chunk){
    if(!s.writable||s.destroyed)return
    queue=queue.length?Buffer.concat([queue,chunk]):chunk
    while(queue.length>=2 && s.writable){
      const a=queue[0],b=queue[1],op=a&15,fin=!!(a&128)
      if((a&112)||!(b&128)||![0,1,8,9,10].includes(op))return s.destroy()
      let len=b&127,h=2
      if(op>=8 && (!fin||len>125))return s.destroy()
      if(len===126){if(queue.length<4)return;len=queue.readUInt16BE(2);h=4}
      else if(len===127){if(queue.length<10)return;if(queue.readUInt32BE(2))return s.destroy();len=queue.readUInt32BE(6);h=10}
      if(len>maxFrame)return s.destroy()
      if(queue.length<h+4+len)return
      const mask=queue.subarray(h,h+4),p=queue.subarray(h+4,h+4+len)
      queue=queue.subarray(h+4+len)
      for(let i=0;i<len;i++)p[i]^=mask[i&3]
      s.last=Date.now()
      if(op===8){frame(s,8,p);s.end();return}
      if(op===9){frame(s,10,p);continue}
      if(op===10)continue
      if((op===1&&fragments)||(op===0&&!fragments))return s.destroy()
      if(fin&&!fragments)message(s,p)
      else{
        total+=len
        if(total>maxFrame||fragments?.length>256)return s.destroy()
        if(!fragments)fragments=[]
        fragments.push(p)
        if(fin){message(s,Buffer.concat(fragments));fragments=null;total=0}
      }
    }
  }
  s.on('data',read)
  if(head.length)read(head)
}
server.on('upgrade',(req,s,head)=>{
  const key=req.headers['sec-websocket-key']
  if(!hosts.has(req.headers.host) || req.headers.origin!=='http://'+req.headers.host ||
     req.url!=='/coop-v7'|| req.headers.upgrade?.toLowerCase()!=='websocket' ||
     req.headers['sec-websocket-version']!=='13' || !/^[a-zA-Z0-9+/]{22}==$/.test(key) || peers.size>=64){
    s.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return
  }
  const accept=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')
  s.on('error',()=>s.destroy())
  s.on('close',()=>forget(s))
  s.on('end',()=>{forget(s);s.destroy()})
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accept+'\r\n\r\n')
  s.setNoDelay(true)
  s.last=Date.now()
  peers.add(s)
  socketLoop(s,head)
})
setInterval(()=>{
  for(const s of peers){
    if(Date.now()-s.last>(s.room?45000:10000))s.destroy()
    else frame(s,9,Buffer.alloc(0))
  }
},12000).unref()
server.on('error',e=>{
  console.error(e.code==='EADDRINUSE'?'That port is busy. Try node server.cjs 8788':'Unable to open co-op. '+e.message)
  process.exit(1)
})
server.listen(port,'0.0.0.0',()=>{
  console.log('\nGaming Room V7.1 · Local co-op\n\nOpen this on the host  '+local)
  for(const a of addresses)console.log('On the same Wi-Fi      http://'+a+':'+port+'/')
  if(!addresses.length)console.log('No private network detected. Join Wi-Fi and restart for two devices.')
  console.log('\nUse a trusted private network. Press Control+C to stop.\n')
})
