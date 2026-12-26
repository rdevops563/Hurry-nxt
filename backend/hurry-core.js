import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_DIR = process.env.HURRY_DATA_DIR || path.join(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB = path.join(DATA_DIR, 'hurry-core.json');

function load() {
  try { return JSON.parse(fs.readFileSync(DB, 'utf8')); }
  catch { return { tasks: [], memories: [], mcpServers: [] }; }
}
function save(data) {
  const tmp = DB + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, DB);
}
function id() { return crypto.randomUUID(); }
function tokenize(s) {
  return String(s || '').toLowerCase().normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 1);
}
function vectorize(text) {
  // Deterministic feature-hash vector. Lightweight lexical-semantic baseline;
  // replace with an embedding model for production semantic similarity.
  const v = new Map();
  const words = tokenize(text);
  for (let i = 0; i < words.length; i++) {
    const terms = [words[i]];
    if (i + 1 < words.length) terms.push(words[i] + '_' + words[i + 1]);
    for (const term of terms) {
      const h = crypto.createHash('sha1').update(term).digest();
      const idx = h.readUInt16BE(0) % 512;
      v.set(idx, (v.get(idx) || 0) + 1);
    }
  }
  return [...v.entries()];
}
function cosine(a, b) {
  const A = new Map(a || []), B = new Map(b || []);
  let dot = 0, na = 0, nb = 0;
  for (const x of A.values()) na += x*x;
  for (const x of B.values()) nb += x*x;
  for (const [k, x] of A) dot += x * (B.get(k) || 0);
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

export function listTasks() { return load().tasks.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)); }
export function createTask(input) {
  const title = String(input?.title || '').trim();
  if (!title) throw new Error('Task title is required');
  const task = { id:id(), title:title.slice(0,300), description:String(input.description||'').slice(0,4000),
    agent:String(input.agent||'hurry').slice(0,80), priority:['low','normal','high','urgent'].includes(input.priority)?input.priority:'normal',
    status:'queued', result:null, createdAt:new Date().toISOString(), updatedAt:new Date().toISOString() };
  const db=load(); db.tasks.push(task); save(db); return task;
}
export function updateTask(taskId, patch) {
  const db=load(), task=db.tasks.find(t=>t.id===taskId);
  if(!task) return null;
  if(['queued','running','completed','failed','cancelled'].includes(patch.status)) task.status=patch.status;
  if(patch.result !== undefined) task.result=String(patch.result).slice(0,8000);
  task.updatedAt=new Date().toISOString(); save(db); return task;
}
export function remember(input) {
  const content=String(input?.content||'').trim();
  if(!content) throw new Error('Memory content is required');
  const item={id:id(),content:content.slice(0,5000),tags:Array.isArray(input.tags)?input.tags.map(String).slice(0,20):[],
    createdAt:new Date().toISOString(),vector:vectorize(content)};
  const db=load(); db.memories.push(item); db.memories=db.memories.slice(-5000); save(db);
  return {id:item.id,content:item.content,tags:item.tags,createdAt:item.createdAt};
}
export function searchMemories(query, limit=8) {
  const qv=vectorize(query);
  return load().memories.map(m=>({...m,score:cosine(qv,m.vector)}))
    .filter(m=>m.score>0.01).sort((a,b)=>b.score-a.score).slice(0,Math.min(20,Math.max(1,limit)))
    .map(({vector,...m})=>m);
}
export function listMcpServers() { return load().mcpServers.map(({headers,...s})=>s); }
export function addMcpServer(input) {
  const endpoint=new URL(String(input?.url||''));
  if(!['http:','https:'].includes(endpoint.protocol)) throw new Error('MCP endpoint must use HTTP or HTTPS');
  const db=load();
  const item={id:id(),name:String(input.name||endpoint.host).slice(0,100),url:endpoint.toString(),
    headers:input.headers && typeof input.headers==='object'?input.headers:{},enabled:true,createdAt:new Date().toISOString()};
  db.mcpServers=db.mcpServers.filter(s=>s.url!==item.url); db.mcpServers.push(item); save(db);
  return {id:item.id,name:item.name,url:item.url,enabled:item.enabled};
}
export async function mcpListTools(serverId) {
  const server=load().mcpServers.find(s=>s.id===serverId && s.enabled);
  if(!server) throw new Error('MCP server not found or disabled');
  const response=await fetch(server.url,{method:'POST',headers:{'content-type':'application/json',...server.headers},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list',params:{}}),signal:AbortSignal.timeout(12000)});
  if(!response.ok) throw new Error(`MCP server returned HTTP ${response.status}`);
  const data=await response.json();
  if(data.error) throw new Error(data.error.message||'MCP error');
  return data.result?.tools||[];
}
export async function mcpCallTool(serverId, toolName, args={}) {
  const server=load().mcpServers.find(s=>s.id===serverId && s.enabled);
  if(!server) throw new Error('MCP server not found or disabled');
  const response=await fetch(server.url,{method:'POST',headers:{'content-type':'application/json',...server.headers},
    body:JSON.stringify({jsonrpc:'2.0',id:2,method:'tools/call',params:{name:String(toolName),arguments:args}}),
    signal:AbortSignal.timeout(20000)});
  if(!response.ok) throw new Error(`MCP server returned HTTP ${response.status}`);
  const data=await response.json();
  if(data.error) throw new Error(data.error.message||'MCP tool failed');
  return data.result;
}
