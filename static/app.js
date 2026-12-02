const $ = s => document.querySelector(s);
const chat = $("#chat"), welcome = $("#welcome"), textarea = $("#message");
let activeChat = null, files = [];

function csrf(){return document.querySelector('meta[name="csrf-token"]').content}
async function api(url, opts={}) {
  const headers = opts.headers || {};
  headers["X-CSRFToken"] = csrf();
  if (!(opts.body instanceof FormData) && opts.body && !headers["Content-Type"]) headers["Content-Type"]="application/json";
  const res = await fetch(url,{...opts,headers});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
function viewChat(){welcome.style.display="none";chat.style.display="block"}
function addMessage(role,text){
  viewChat();
  const row=document.createElement("div");row.className=`message-row ${role}`;
  const av=document.createElement("div");av.className=`avatar ${role==="assistant"?"assistant-avatar":""}`;av.textContent=role==="assistant"?"O":"Y";
  const bubble=document.createElement("div");bubble.className=`bubble ${role==="user"?"user-bubble":""}`;bubble.textContent=text;
  row.append(av,bubble);chat.append(row);chat.scrollTop=chat.scrollHeight;return {row,bubble};
}
function resetView(){activeChat=null;chat.replaceChildren();chat.style.display="none";welcome.style.display="block";textarea.focus()}
async function refreshHistory(){
  const data=await api("/api/chats");const box=$("#history");box.replaceChildren();
  data.chats.forEach(c=>{const b=document.createElement("button");b.className="history-item"+(c.id===activeChat?" active":"");const s=document.createElement("span");s.textContent=c.title;b.append(s);b.onclick=()=>openChat(c.id);box.append(b)});
}
async function openChat(id){
  const data=await api(`/api/chats/${id}`);activeChat=id;chat.replaceChildren();viewChat();
  data.messages.forEach(m=>addMessage(m.role,m.content));await refreshHistory();
}
async function ensureChat(){if(activeChat)return activeChat;const c=await api("/api/chats",{method:"POST",body:"{}"});activeChat=c.id;return c.id}
async function sendMessage(text){
  if(!text.trim())return;
  const content=text.trim();const id=await ensureChat();
  addMessage("user",content+(files.length?`\n📎 ${files.map(f=>f.name).join(", ")}`:""));
  textarea.value="";textarea.style.height="auto";
  const pending=addMessage("assistant","Omze is thinking…");pending.row.classList.add("typing");
  const fd=new FormData();fd.append("chat_id",id);fd.append("message",content);fd.append("web_search",$("#web-search").checked?"true":"false");files.forEach(f=>fd.append("files",f));
  files=[];renderFiles();
  try{const data=await api("/api/chat",{method:"POST",body:fd});pending.bubble.textContent=data.reply;pending.row.classList.remove("typing");addSpeak(pending.row,data.reply);await refreshHistory()}
  catch(e){pending.bubble.textContent="Sorry — "+e.message;pending.row.classList.remove("typing")}
  chat.scrollTop=chat.scrollHeight;
}
function addSpeak(row,text){const b=document.createElement("button");b.className="tool-btn";b.textContent="▶ Read aloud";b.onclick=()=>{if(!("speechSynthesis"in window))return alert("Speech playback is not supported.");speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text))};row.append(b)}
function renderFiles(){const box=$("#attachment-list");box.replaceChildren();files.forEach(f=>{const s=document.createElement("span");s.className="attachment-chip";s.textContent="📎 "+f.name;box.append(s)})}
$("#composer").addEventListener("submit",e=>{e.preventDefault();const t=textarea.value;sendMessage(t)});
textarea.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#composer").requestSubmit()}});
textarea.addEventListener("input",()=>{textarea.style.height="auto";textarea.style.height=Math.min(textarea.scrollHeight,180)+"px"});
$("#new-chat").onclick=resetView;
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>sendMessage(b.dataset.prompt));
$("#files").addEventListener("change",e=>{files=[...files,...e.target.files].slice(0,4);renderFiles();e.target.value=""});
$("#voice").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return alert("Voice dictation is not supported in this browser.");const r=new SR();r.lang=navigator.language||"en-GB";r.onresult=e=>{textarea.value=(textarea.value+" "+e.results[0][0].transcript).trim();textarea.dispatchEvent(new Event("input"))};r.start()};
$("#make-image").onclick=async()=>{const prompt=textarea.value.trim();if(!prompt)return alert("Describe the image you want Omze to create in the message box first.");const btn=$("#make-image");btn.disabled=true;btn.textContent="Creating…";try{const d=await api("/api/image",{method:"POST",body:JSON.stringify({prompt})});const m=addMessage("assistant","Here is the image I created:");const img=document.createElement("img");img.src=d.url;img.className="image-result";img.alt=prompt;m.bubble.append(img);textarea.value="";}catch(e){alert(e.message)}finally{btn.disabled=false;btn.textContent="✧ Create image"}};
$("#mobile-menu").onclick=()=>alert("On a small screen, use New chat via the app refresh or reload. Conversation history remains saved to your account.");
refreshHistory().catch(e=>console.error(e));
