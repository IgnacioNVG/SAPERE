const enc=new TextEncoder();
const toHex=(bytes:ArrayBuffer)=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const fromBase64=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
export const SESSION_DAYS=30;
export const sessionExpiry=()=>new Date(Date.now()+1000*60*60*24*SESSION_DAYS);

export async function hashToken(value:string){return toHex(await crypto.subtle.digest('SHA-256',enc.encode(value)))}
export async function verifyPassword(password:string,salt:string,expected:string,iterations:number){
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:fromBase64(salt),iterations},key,256);
  const actual=btoa(String.fromCharCode(...new Uint8Array(bits)));
  if(actual.length!==expected.length)return false;let mismatch=0;for(let i=0;i<actual.length;i++)mismatch|=actual.charCodeAt(i)^expected.charCodeAt(i);return mismatch===0;
}
export async function createSession(db:D1Database,userId:string){
  const bytes=crypto.getRandomValues(new Uint8Array(32));const token=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');const tokenHash=await hashToken(token);const id=crypto.randomUUID();const expires=sessionExpiry().toISOString();
  await db.prepare('INSERT INTO sessions(id,token_hash,user_id,expires_at) VALUES(?,?,?,?)').bind(id,tokenHash,userId,expires).run();return {token,expires};
}
export async function getSessionUser(db:D1Database,token?:string){
  if(!token)return null;const hash=await hashToken(token);return db.prepare("SELECT u.id,u.email,u.name,u.role,s.id session_id,s.expires_at session_expires_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND unixepoch(s.expires_at)>unixepoch() AND u.status='active'").bind(hash).first<{id:string;email:string;name:string;role:AppRole;session_id:string;session_expires_at:string}>();
}

export async function refreshSession(db:D1Database,sessionId:string){
  const expires=sessionExpiry();
  await db.prepare('UPDATE sessions SET expires_at=? WHERE id=?').bind(expires.toISOString(),sessionId).run();
  return expires;
}
