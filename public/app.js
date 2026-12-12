const form=document.querySelector("#chatForm");
const input=document.querySelector("#message");
const send=document.querySelector("#send");
const chat=document.querySelector("#chat");
const welcome=document.querySelector("#welcome");
const connection=document.querySelector("#connection");
let history=[];

async function checkHealth(){
  try{
    const r=await fetch("/api/health");
    const d=await r.json();
    connection.textContent=d.configured?"AI SYSTEM ONLINE":"SETUP REQUIRED";
    connection.style.color=d.configured?"#70dcb8":"#e8bd77";
  }catch{connection.textContent="SERVER UNAVAILABLE";}
}
function addMessage(role,text){
  const row=document.createElement("div");
  row.className="message "+role;
  const avatar=document.createElement("div");avatar.className="avatar";avatar.textContent=role==="user"?"YOU":"⌘";
  const body=document.createElement("div");body.className="message-body";
  body.textContent=text;
  row.append(avatar,body);chat.append(row);row.scrollIntoView({behavior:"smooth",block:"nearest"});
  return body;
}
function setBusy(busy){send.disabled=busy;send.textContent=busy?"…":"↑";}
async function submit(text){
  const prompt=text.trim();if(!prompt||send.disabled)return;
  welcome.hidden=true;input.value="";input.style.height="auto";
  addMessage("user",prompt);
  history.push({role:"user",content:prompt});
  const pending=addMessage("assistant","Thinking…");
  setBusy(true);
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Request failed");
    pending.textContent=data.reply;
    history.push({role:"assistant",content:data.reply});
    await checkHealth();
  }catch(err){pending.textContent=err.message;pending.classList.add("error");}
  finally{setBusy(false);input.focus();}
}
form.addEventListener("submit",e=>{e.preventDefault();submit(input.value);});
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,150)+"px";});
document.querySelectorAll("[data-prompt]").forEach(el=>el.addEventListener("click",()=>submit(el.dataset.prompt)));
function reset(){history=[];chat.replaceChildren();welcome.hidden=false;input.focus();}
document.querySelector("#newChat").addEventListener("click",reset);
document.querySelector("#clearChat").addEventListener("click",reset);
checkHealth();
