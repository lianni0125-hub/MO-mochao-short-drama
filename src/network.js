import net from "node:net";
import { execFileSync } from "node:child_process";
import { ProxyAgent } from "undici";

const nativeFetch=globalThis.fetch.bind(globalThis);
const agents=new Map();
const commonLoopbackPorts=[17891,7890,7897,10809,1080];
let installed=false;
let settings={mode:String(process.env.NETWORK_PROXY_MODE||"auto").toLowerCase(),url:String(process.env.NETWORK_PROXY_URL||"").trim()};
let activeRoute={kind:"direct",url:"",label:"直连"};
let cachedAutoProxy="";

const normalizeProxy=value=>{const raw=String(value||"").trim();if(!raw)return "";try{const url=new URL(/^[a-z]+:\/\//i.test(raw)?raw:`http://${raw}`);return ["http:","https:"].includes(url.protocol)?url.toString().replace(/\/$/,""):""}catch{return ""}};
const isLocal=input=>{try{const url=new URL(typeof input==="string"||input instanceof URL?input:input.url);return ["localhost","127.0.0.1","::1"].includes(url.hostname)}catch{return false}};
const proxyAgent=url=>{const normalized=normalizeProxy(url);if(!normalized)return null;if(!agents.has(normalized))agents.set(normalized,new ProxyAgent(normalized));return agents.get(normalized)};
const envProxy=()=>normalizeProxy(process.env.HTTPS_PROXY||process.env.https_proxy||process.env.HTTP_PROXY||process.env.http_proxy||process.env.ALL_PROXY||process.env.all_proxy);
function windowsProxy(){
  if(process.platform!=="win32")return "";
  try{
    const key="HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings";
    const enabled=execFileSync("reg",["query",key,"/v","ProxyEnable"],{encoding:"utf8",windowsHide:true,timeout:1500});
    if(!/0x1\b/i.test(enabled))return "";
    const output=execFileSync("reg",["query",key,"/v","ProxyServer"],{encoding:"utf8",windowsHide:true,timeout:1500});
    const raw=output.match(/ProxyServer\s+REG_SZ\s+(.+)$/im)?.[1]?.trim()||"";
    const selected=raw.split(";").map(x=>x.trim()).find(x=>/^https=/i.test(x))||raw.split(";").map(x=>x.trim()).find(x=>/^http=/i.test(x))||raw;
    return normalizeProxy(selected.replace(/^(?:https?|socks)=/i,""));
  }catch{return ""}
}
const portOpen=port=>new Promise(resolve=>{const socket=net.connect({host:"127.0.0.1",port});const done=value=>{socket.destroy();resolve(value)};socket.setTimeout(180);socket.once("connect",()=>done(true));socket.once("timeout",()=>done(false));socket.once("error",()=>done(false))});
async function autoCandidates(){
  const candidates=[settings.url,envProxy(),windowsProxy(),cachedAutoProxy].map(normalizeProxy).filter(Boolean);
  for(const port of commonLoopbackPorts)if(await portOpen(port))candidates.push(`http://127.0.0.1:${port}`);
  return [...new Set(candidates)];
}
const regional403=async response=>response.status===403&&/(?:region|country|location|geo|地区|区域|地域|unsupported|not available|access denied)/i.test(await response.clone().text().catch(()=>""));
async function runProxy(input,init,url,label="本地代理"){
  const dispatcher=proxyAgent(url);if(!dispatcher)throw new Error("代理地址无效");
  const response=await nativeFetch(input,{...init,dispatcher});
  activeRoute={kind:"proxy",url:normalizeProxy(url),label};cachedAutoProxy=normalizeProxy(url);return response;
}
export async function networkFetch(input,init={}){
  if(isLocal(input)||settings.mode==="direct"){activeRoute={kind:"direct",url:"",label:"直连"};return nativeFetch(input,init)}
  if(settings.mode==="manual")return runProxy(input,init,settings.url,"手动代理");
  const preferred=envProxy()||windowsProxy()||cachedAutoProxy;
  if(preferred)try{return await runProxy(input,init,preferred,envProxy()?"环境代理":windowsProxy()?"系统代理":"自动代理")}catch{cachedAutoProxy=""}
  let directResponse;
  try{directResponse=await nativeFetch(input,init);if(!await regional403(directResponse)){activeRoute={kind:"direct",url:"",label:"直连"};return directResponse}}catch(error){directResponse=error}
  for(const candidate of await autoCandidates())try{return await runProxy(input,init,candidate,"自动代理")}catch{}
  if(directResponse instanceof Response)return directResponse;
  throw directResponse;
}
export function installNetworkFetch(){if(!installed){globalThis.fetch=networkFetch;installed=true}return networkStatus()}
export function configureNetworkProxy({mode,url}={}){const chosen=["auto","direct","manual"].includes(String(mode))?String(mode):"auto",normalized=normalizeProxy(url);if(chosen==="manual"&&!normalized)throw new Error("手动模式需要填写有效的 HTTP/HTTPS 代理地址");settings={mode:chosen,url:normalized};cachedAutoProxy="";activeRoute={kind:"direct",url:"",label:chosen==="direct"?"直连":"等待检测"};return networkStatus()}
export function networkStatus(){return {mode:settings.mode,url:settings.url,active:activeRoute}}
