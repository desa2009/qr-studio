const tabs=document.querySelectorAll(".tab");
const modes={url:document.getElementById("urlFields"),wifi:document.getElementById("wifiFields"),contact:document.getElementById("contactFields")};
const form=document.getElementById("qrForm"), qrcode=document.getElementById("qrcode"), placeholder=document.getElementById("placeholder");
const fg=document.getElementById("foreground"), bg=document.getElementById("background"), size=document.getElementById("size");
const message=document.getElementById("message"), download=document.getElementById("download"), copy=document.getElementById("copy");
let mode="url", canvas=null;

tabs.forEach(tab=>tab.addEventListener("click",()=>{
  mode=tab.dataset.mode;
  tabs.forEach(t=>t.classList.toggle("active",t===tab));
  Object.entries(modes).forEach(([key,el])=>el.classList.toggle("hidden",key!==mode));
  message.textContent="";
}));

function escapeWifi(value){return value.replace(/([\\;,:"])/g,"\\$1")}
function makeText(){
  if(mode==="url"){
    const v=document.getElementById("url").value.trim();
    if(!v)return "";
    return v;
  }
  if(mode==="wifi"){
    const ssid=document.getElementById("wifiName").value.trim();
    const pass=document.getElementById("wifiPassword").value;
    const sec=document.getElementById("wifiSecurity").value;
    if(!ssid)return "";
    return `WIFI:T:${sec};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};;`;
  }
  const first=document.getElementById("firstName").value.trim();
  const last=document.getElementById("lastName").value.trim();
  const phone=document.getElementById("phone").value.trim();
  const email=document.getElementById("email").value.trim();
  if(!first&&!last&&!phone&&!email)return "";
  return `BEGIN:VCARD\nVERSION:3.0\nN:${last};${first}\nFN:${first} ${last}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
}

form.addEventListener("submit",e=>{
  e.preventDefault();
  const text=makeText();
  if(!text){message.textContent="Remplis au moins un champ.";return}
  message.textContent="";
  qrcode.innerHTML="";
  placeholder.style.display="none";
  new QRCode(qrcode,{text,width:+size.value,height:+size.value,colorDark:fg.value,colorLight:bg.value,correctLevel:QRCode.CorrectLevel.H});
  setTimeout(()=>{canvas=qrcode.querySelector("canvas");download.disabled=!canvas;copy.disabled=!canvas},100);
});

download.addEventListener("click",()=>{
  if(!canvas)return;
  const a=document.createElement("a");a.download=`qr-studio-${Date.now()}.png`;a.href=canvas.toDataURL("image/png");a.click();
});

copy.addEventListener("click",async()=>{
  if(!canvas)return;
  try{
    const blob=await new Promise(r=>canvas.toBlob(r,"image/png"));
    await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);
    message.style.color="#7df0b2";message.textContent="QR code copié !";
    setTimeout(()=>{message.textContent="";message.style.color=""},1500);
  }catch{message.textContent="Copie non disponible dans ce navigateur."}
});
