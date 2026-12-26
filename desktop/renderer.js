const $=id=>document.getElementById(id);
const config={url:localStorage.getItem('hurry.url')||'',token:localStorage.getItem('hurry.token')||'',name:localStorage.getItem('hurry.name')||'Praveen'};
let page='dashboard',rail='chat',messages=[],tasks=JSON.parse(localStorage.getItem('hurry.tasks')||'[]'),activity=[],speakReplies=true;
const agents=[{name:'Research Agent',role:'Web research & summaries',icon:'⌕',status:'Ready'},{name:'PC Assistant',role:'Windows apps & desktop actions',icon:'▣',status:'Ready'},{name:'Workflow Agent',role:'Tasks & repeatable routines',icon:'⌘',status:'Ready'}];
const titles={dashboard:['PERSONAL AI WORKSPACE',`Good evening, ${config.name}`,'Your workspace is ready. What should we work on?'],office:['HURRY WORKSPACE','Agent Office','A live overview of your AI workspace.'],agents:['WORKFORCE','AI Agents','Specialized assistants for focused work.'],tasks:['WORK MANAGEMENT','Tasks','Plan, assign and track work.'],files:['LOCAL WORKSPACE','Files','A safe place to organize project files.'],communication:['MESSAGES','Communication','Conversation history and team activity.'],connectivity:['CONNECTED DEVICES','Connectivity','Link your phone and desktop through your private HURRY backend.'],business:['OPERATIONS','Business','Business workflows and operating tools.'],plugins:['EXTENSIONS','Plugins & MCP','Connect trusted tools and extend HURRY.'],memory:['PERSONAL CONTEXT','Memory','Review and manage information HURRY can use.'],settings:['CONFIGURATION','Settings','Control voice, AI, persona and workspace preferences.']};
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
function saveTasks(){localStorage.setItem('hurry.tasks',JSON.stringify(tasks));}
function stat(label,value,foot){return `<div class="stat"><small>${label}</small><b>${value}</b><span>${foot}</span></div>`}
function activityRows(){return activity.slice(-7).reverse().map(a=>`<div class="activity-row"><i class="activity-dot"></i><div><b>${esc(a.text)}</b><small>${a.time}</small></div></div>`).join('')||'<div class="empty">Workspace activity will appear here.</div>'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function addActivity(text){activity.push({text,time:new Date().toLocaleTimeString()});$('activityCount').textContent=activity.length;}
function taskRows(){return tasks.map((t,i)=>`<label class="task-line ${t.done?'done':''}"><input type="checkbox" data-task="${i}" ${t.done?'checked':''}><span class="task-name">${esc(t.title)}</span><small>${esc(t.agent)} · ${esc(t.priority)}</small></label>`).join('')||'<div class="empty">No tasks yet. Create your first task.</div>'}
function render(){
 const [ey,h,p]=titles[page];$('eyebrow').textContent=ey;$('pageTitle').textContent=h;$('pageSubtitle').textContent=p;
 document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 const c=$('pageContent');
 if(page==='dashboard'||page==='office'){
 c.innerHTML=`<div class="grid stats">${stat('ACTIVE AGENTS','03','All agents ready')}${stat('OPEN TASKS',tasks.filter(t=>!t.done).length,'Across this workspace')}${stat('COMPLETED',tasks.filter(t=>t.done).length,'Tasks finished')}${stat('DEVICE LINK','—','Connect a phone to sync')}</div><div class="grid two-col"><div class="panel"><div class="panel-head"><h3>HURRY OFFICE</h3><span>WORKSPACE VIEW · LIVE</span></div><div class="office"><div class="office-agent a">⌕ Research</div><div class="office-agent b">▣ PC Assistant</div><div class="office-agent c">⌘ Workflow</div><div class="office-agent d">✓ Task desk</div><div class="office-center"><div class="orb"></div><b>HURRY · HEAD ASSISTANT</b><small>Ready for your instructions</small></div></div></div><div class="panel"><div class="panel-head"><h3>AGENT ACTIVITY</h3><span>RECENT</span></div><div class="activity-list">${activityRows()}</div></div></div><div class="grid two-col" style="margin-top:14px"><div class="panel"><div class="panel-head"><h3>TASK MANAGER</h3><button class="btn" id="addTaskInline">＋ New task</button></div><div class="task-list">${taskRows()}</div></div><div class="panel"><div class="panel-head"><h3>SYSTEM OVERVIEW</h3><span>LOCAL APP</span></div><div class="setting-row"><div>AI mode<small>Backend configured status</small></div><b>${config.url?'Cloud connected':'Local / unconfigured'}</b></div><div class="setting-row"><div>Desktop runtime<small>Electron application</small></div><b>Windows / Desktop</b></div><div class="setting-row"><div>Phone sync<small>Requires backend credentials</small></div><b>${config.url&&config.token?'Configured':'Not linked'}</b></div><div class="notice">HURRY can only report system metrics and actions that are exposed by the current desktop build. No hidden monitoring is performed.</div></div></div>`;
 }else if(page==='agents'){
 c.innerHTML=`<div class="grid agent-grid">${agents.map((a,i)=>`<div class="agent-card"><div class="agent-top"><div class="agent-icon">${a.icon}</div><span class="tag">${a.status}</span></div><h3>${a.name}</h3><p>${a.role}</p><button class="btn" data-agent="${i}">Open agent</button></div>`).join('')}<div class="agent-card"><div class="agent-icon">＋</div><h3>Create custom agent</h3><p>Define a role and connect approved tools. Custom autonomous execution is not enabled yet.</p><button class="btn" id="customAgent">Configure</button></div></div><div class="notice">Agent cards are currently workspace profiles. Full multi-agent orchestration and independent background workers are planned modules, not yet active.</div>`;
 }else if(page==='tasks'){
 c.innerHTML=`<div class="panel"><div class="panel-head"><h3>MY TASKS</h3><button class="btn primary" id="addTaskInline">＋ New task</button></div><div class="task-list">${taskRows()}</div></div>`;
 }else if(page==='files'){
 c.innerHTML=`<div class="panel"><div class="panel-head"><h3>SCREEN & FILE WORKSPACE</h3><span>USER-TRIGGERED</span></div><div class="file-drop">▤<b>Capture and understand your screen</b><span>HURRY captures only after you click. The image is sent to your configured AI backend for analysis.</span><p><button class="btn primary" id="captureScreen">Capture screen & analyse</button></p><div id="screenPreview"></div><div id="fileList"></div></div><div class="file-drop"><b>Choose local files</b><span>Selection stays local in this interface.</span><p><input type="file" id="filePicker" multiple></p></div></div><div class="notice">Screen analysis requires a configured Gemini backend. HURRY does not continuously record your display.</div>`;
 }else if(page==='communication'){
 c.innerHTML=`<div class="panel"><div class="panel-head"><h3>WORKSPACE ACTIVITY</h3><span>THIS SESSION</span></div><div class="activity-list">${activityRows()}</div></div>`;
 }else if(page==='connectivity'){
 c.innerHTML=`<div class="grid connect-grid"><div class="connect-card"><div class="agent-icon">▣</div><h3>Android phone link</h3><p>Use the same backend URL and sync token in the Android app and this Windows app.</p><button class="btn primary" id="configureSync">Configure sync</button></div><div class="connect-card"><div class="agent-icon">☁</div><h3>Private HURRY backend</h3><p>${config.url?'Backend URL saved.':'No backend URL configured.'}</p><button class="btn" id="testBackend">Test connection</button></div><div class="connect-card"><div class="agent-icon">⌁</div><h3>Phone call relay</h3><p>Call relay requires a companion Android service, permissions and explicit pairing.</p><span class="tag warn">Not implemented</span></div><div class="connect-card"><div class="agent-icon">⇄</div><h3>Conversation sync</h3><p>Push and pull the shared conversation history from your private backend.</p><button class="btn" id="syncPage">Sync now</button></div></div>`;
 }else if(page==='business'){
 c.innerHTML=`<div class="grid section-grid">${[['▥','Business workspace','Projects, notes and operating information.'],['◷','Routines','Plan repeatable workflows and reminders.'],['▤','Reports','Review task and activity summaries.']].map(x=>`<div class="connect-card"><div class="agent-icon">${x[0]}</div><h3>${x[1]}</h3><p>${x[2]}</p><span class="tag warn">Foundation</span></div>`).join('')}</div><div class="notice">Business automation actions must be configured and authorized before execution.</div>`;
 }else if(page==='plugins'){
 c.innerHTML=`<div class="panel"><div class="panel-head"><h3>PLUGIN MANAGER</h3><button class="btn" id="pluginFile">＋ Add local plugin</button></div><div class="grid plugin-grid"><div class="plugin-card"><div class="agent-icon">⌘</div><h3>Local plugin folder</h3><p>Choose a plugin package for inspection. It will not execute automatically.</p><span class="tag warn">Not installed</span></div><div class="plugin-card"><div class="agent-icon">⇄</div><h3>MCP servers</h3><p>Model Context Protocol server configuration and permission controls.</p><span class="tag warn">Not connected</span></div></div><input type="file" id="pluginPicker" hidden></div><div class="notice">Plugin marketplace, sandboxing and MCP execution are not yet implemented. Only install trusted code.</div>`;
 }else if(page==='memory'){
 c.innerHTML=`<div class="panel"><div class="panel-head"><h3>MEMORY MAP</h3><span>LOCAL SESSION</span></div><div class="memory-map"><svg viewBox="0 0 600 280"><g stroke="#706fc0" stroke-opacity=".6" fill="none"><path d="M300 140 L100 55 M300 140 L500 55 M300 140 L110 230 M300 140 L490 225"/></g></svg><div class="memory-node core">HURRY</div><div class="memory-node n1">Preferences</div><div class="memory-node n2">Projects</div><div class="memory-node n3">People</div><div class="memory-node n4">Routines</div></div><div class="notice">This is a visual memory workspace placeholder. Persistent semantic memory and editable memory graph are not yet connected.</div></div>`;
 }else if(page==='settings'){
 c.innerHTML=`<div class="panel"><div class="setting-tabs"><button class="active">GENERAL</button><button>GRAPHICS</button><button>ACCOUNT</button><button>PERSONA</button><button>VOICE & AUDIO</button><button>AI & KEYS</button><button>TOOLS</button><button>WHO CAN TALK</button><button>ADVANCED</button></div><div class="setting-row"><div>Assistant name<small>Display name used in this app</small></div><b>HURRY</b></div><div class="setting-row"><div>Language<small>Chat supports Hindi, English and Hinglish through your AI provider</small></div><b>Auto detect</b></div><div class="setting-row"><div>Voice replies<small>Use system speech synthesis when available</small></div><input class="toggle" type="checkbox" id="voiceToggle" checked></div><div class="setting-row"><div>Wake word<small>Windows background wake-word service</small></div><span class="tag warn">Not implemented</span></div><div class="setting-row"><div>Speaker verification<small>Voice enrollment and identity checks</small></div><span class="tag warn">Not implemented</span></div><div class="setting-row"><div>AI provider & credentials<small>Configured securely on the backend</small></div><button class="btn" id="settingsAgain">Configure backend</button></div><div class="notice">The full settings groups shown in the reference video are being built in stages. This build exposes the currently available controls and clearly labels unfinished features.</div></div>`;
 }
 bindPage();renderRail();
}
function bindPage(){
 document.querySelectorAll('[data-task]').forEach(el=>el.addEventListener('change',()=>{tasks[+el.dataset.task].done=el.checked;saveTasks();addActivity((el.checked?'Completed: ':'Reopened: ')+tasks[+el.dataset.task].title);render();}));
 ['addTaskInline','quickTask'].forEach(id=>{const el=$(id);if(el)el.onclick=()=>$('taskDialog').showModal()});
 if($('configureSync'))$('configureSync').onclick=openSettings;
 if($('syncPage'))$('syncPage').onclick=syncNow;
 if($('testBackend'))$('testBackend').onclick=testBackend;
 if($('settingsAgain'))$('settingsAgain').onclick=openSettings;
 if($('customAgent'))$('customAgent').onclick=()=>toast('Custom agent editor is planned; no agent code will run yet.');
 if($('filePicker'))$('filePicker').onchange=e=>$('fileList').textContent=[...e.target.files].map(f=>f.name).join(' · ')||'';
 if($('captureScreen'))$('captureScreen').onclick=async()=>{
   $('captureScreen').disabled=true;$('captureScreen').textContent='Capturing…';
   try{
     const shot=await window.hurryDesktop.captureScreen();
     if(shot.canceled){toast('Screen capture cancelled');return;}
     if(!shot.ok)throw Error(shot.message||'Screen capture failed');
     $('screenPreview').innerHTML='<img alt="Captured screen" style="max-width:100%;border-radius:12px;margin-top:12px" src="'+shot.dataUrl+'"><p class="hint">Saved: '+esc(shot.filePath)+'</p><p class="hint">Analysing screen with HURRY…</p>';
     const base64=shot.dataUrl.split(',')[1];
     const result=await api('/vision',{method:'POST',body:JSON.stringify({imageBase64:base64,mimeType:'image/png',prompt:'Explain the visible screen in Hindi or Hinglish. Identify errors, important UI elements and safe next steps. Do not claim to interact with the screen.'})});
     $('screenPreview').insertAdjacentHTML('beforeend','<div class="notice" style="white-space:pre-wrap">'+esc(result.analysis)+'</div>');
     messages.push({role:'user',content:'Please analyse my captured screen.'},{role:'assistant',content:result.analysis});renderRail();addActivity('Screen analysed by HURRY');
   }catch(e){toast(e.message);if($('screenPreview'))$('screenPreview').insertAdjacentHTML('beforeend','<div class="notice">'+esc(e.message)+'</div>');}
   finally{if($('captureScreen')){$('captureScreen').disabled=false;$('captureScreen').textContent='Capture screen & analyse';}}
 };
 if($('pluginFile'))$('pluginFile').onclick=()=>$('pluginPicker').click();
 if($('pluginPicker'))$('pluginPicker').onchange=e=>toast(e.target.files[0]?'Plugin selected for review: '+e.target.files[0].name:'');
 document.querySelectorAll('[data-agent]').forEach(b=>b.onclick=()=>{const a=agents[+b.dataset.agent];toast(a.name+' profile selected');});
}
function renderRail(){
 const el=$('railContent');
 if(rail==='activity'){el.innerHTML=activityRows();return}
 if(rail==='worker'){el.innerHTML='<div class="chat-msg"><span class="who">WORKER STATUS</span>No background workers are running. Tasks are currently local workspace items.</div>';return}
 el.innerHTML=messages.map(m=>`<div class="chat-msg ${m.role==='user'?'user':''}"><span class="who">${m.role==='user'?'YOU':'HURRY'}</span>${esc(m.content)}</div>`).join('')||'<div class="chat-msg"><span class="who">HURRY</span>Namaste! I am HURRY. Ask me something or create a task.</div>';
 el.scrollTop=el.scrollHeight;
}
async function api(path,opts={}){if(!config.url)throw Error('Backend URL is not configured. Open Settings → Connectivity.');const r=await fetch(config.url.replace(/\/$/,'')+path,{...opts,headers:{'Content-Type':'application/json','Authorization':'Bearer '+config.token,...opts.headers}});const d=await r.json();if(!r.ok)throw Error(d.error||'Backend request failed');return d}
async function send(text){const clean=text.trim();if(!clean)return;messages.push({role:'user',content:clean});renderRail();$('chatInput').value='';addActivity('New chat message');let reply;
const appMatch=clean.match(/\\b(open|launch|start)\\s+(notepad|calculator|calc|paint|explorer)\\b/i);
if(appMatch && window.hurryDesktop?.openApp){const name=appMatch[2].toLowerCase();const result=await window.hurryDesktop.openApp(name);reply=result?.ok?`Opening ${name}.`:(result?.message||'Could not open that app.');}
else {
try{const d=await api('/chat',{method:'POST',body:JSON.stringify({messages:messages.slice(-12)})});reply=d.reply;}catch(e){reply=offline(clean);if(config.url)toast(e.message);}
}
messages.push({role:'assistant',content:reply});renderRail();addActivity('HURRY replied');if(speakReplies&&'speechSynthesis'in window){const u=new SpeechSynthesisUtterance(reply);u.lang='hi-IN';speechSynthesis.speak(u);}pushSync();}
function offline(s){const q=s.toLowerCase();if(/^(hi|hello|hey|namaste)/.test(q))return 'Namaste! Main HURRY hoon. Bataiye, aaj kya karna hai?';if(q.includes('time'))return 'Current time: '+new Date().toLocaleTimeString();if(q.includes('date'))return 'Today is '+new Date().toLocaleDateString();if(q.includes('notepad'))return 'Opening Notepad is available from the PC Assistant action. Use the Agents section to view supported actions.';return 'Main HURRY hoon. Cloud AI ke liye Settings mein apna private backend URL aur sync token configure karein. Local mode mein main basic date/time aur greeting responses de sakta hoon.'}
async function pushSync(){try{await api('/sync/push',{method:'POST',body:JSON.stringify({profileId:'personal',messages:messages.slice(-100).map(m=>({text:m.content,fromUser:m.role==='user'}))})});}catch{}}
async function syncNow(){try{const d=await api('/sync/pull?profileId=personal');messages=(d.messages||[]).map(m=>({role:m.fromUser?'user':'assistant',content:m.text}));renderRail();$('connectionStatus').textContent='SYNC CONNECTED';toast('Phone-PC conversation sync complete');}catch(e){toast(e.message);}}
async function testBackend(){try{const d=await api('/health');toast('Backend online · '+d.chatProvider);}catch(e){toast(e.message);}}
function openSettings(){$('backendUrl').value=config.url;$('syncToken').value=config.token;$('displayName').value=config.name;$('settingsDialog').showModal();}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>{page=b.dataset.page;render()}));
document.querySelectorAll('[data-rail]').forEach(b=>b.addEventListener('click',()=>{rail=b.dataset.rail;document.querySelectorAll('[data-rail]').forEach(x=>x.classList.toggle('selected',x===b));renderRail()}));
$('chatForm').addEventListener('submit',e=>{e.preventDefault();send($('chatInput').value)});
$('settingsTop').onclick=openSettings;$('syncBtn').onclick=syncNow;
$('saveSettings').onclick=e=>{e.preventDefault();config.url=$('backendUrl').value.trim();config.token=$('syncToken').value.trim();config.name=$('displayName').value.trim()||'Praveen';localStorage.setItem('hurry.url',config.url);localStorage.setItem('hurry.token',config.token);localStorage.setItem('hurry.name',config.name);$('settingsDialog').close();render();toast('Settings saved locally');};
$('createTask').onclick=e=>{e.preventDefault();const title=$('taskTitle').value.trim();if(!title)return;tasks.push({title,agent:$('taskAgent').value,priority:$('taskPriority').value,done:false});saveTasks();addActivity('Task created: '+title);$('taskDialog').close();$('taskTitle').value='';render();};

let wakeRecognition=null, wakeActive=false, wakeCommandMode=false;
function setWakeMode(enabled){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast('Wake phrase speech recognition is unavailable in this Electron runtime.');return;}
 if(!enabled){wakeActive=false;wakeCommandMode=false;try{wakeRecognition?.stop()}catch{}wakeRecognition=null;$('wakeBtn').classList.remove('active');toast('HURRY wake phrase disabled');return;}
 if(wakeActive)return;
 wakeActive=true;wakeCommandMode=false;
 const rec=new SR();wakeRecognition=rec;rec.lang='en-IN';rec.continuous=true;rec.interimResults=true;
 rec.onresult=e=>{
   for(let i=e.resultIndex;i<e.results.length;i++){
     const phrase=e.results[i][0].transcript.trim();
     if(!wakeCommandMode && /\bhurry\b/i.test(phrase)){
       wakeCommandMode=true;toast('HURRY activated — speak your command');
       try{rec.stop()}catch{}
       const command=phrase.replace(/\bhurry\b/ig,'').trim();
       if(command.length>2)send(command);
       else $('micBtn').click();
       setTimeout(()=>{if(wakeActive){wakeCommandMode=false;try{rec.start()}catch{}}},1200);
       return;
     }
   }
 };
 rec.onerror=()=>{if(wakeActive){wakeActive=false;$('wakeBtn').classList.remove('active');toast('Wake phrase stopped. Check microphone permission and internet.')}};
 rec.onend=()=>{if(wakeActive&&!wakeCommandMode){setTimeout(()=>{try{rec.start()}catch{}},800)}};
 try{rec.start();$('wakeBtn').classList.add('active');toast('HURRY wake phrase active while this app is open');}
 catch(e){wakeActive=false;toast('Could not start wake phrase recognition.');}
}
$('wakeBtn').onclick=()=>setWakeMode(!wakeActive);

$('micBtn').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('Speech recognition is not available in this Electron build.');return;}const r=new SR();r.lang='hi-IN';r.onresult=e=>send(e.results[0][0].transcript);r.onerror=()=>toast('Microphone recognition failed.');r.start();};
$('speakBtn').onclick=()=>{speakReplies=!speakReplies;toast('Voice replies '+(speakReplies?'enabled':'disabled'));};
$('themeBtn').onclick=()=>{document.body.classList.toggle('bright');toast('Theme switch preview');};
$('quitBtn').onclick=()=>toast('Close the HURRY window using the window close button.');
window.addEventListener('DOMContentLoaded',()=>{render();if(config.url)syncNow();});
