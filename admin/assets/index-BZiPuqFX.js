(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const bl=()=>{};var Mr={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Xo={NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const v=function(n,e){if(!n)throw $t(e)},$t=function(n){return new Error("Firebase Database ("+Xo.SDK_VERSION+") INTERNAL ASSERT FAILED: "+n)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Zo=function(n){const e=[];let t=0;for(let i=0;i<n.length;i++){let s=n.charCodeAt(i);s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):(s&64512)===55296&&i+1<n.length&&(n.charCodeAt(i+1)&64512)===56320?(s=65536+((s&1023)<<10)+(n.charCodeAt(++i)&1023),e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},El=function(n){const e=[];let t=0,i=0;for(;t<n.length;){const s=n[t++];if(s<128)e[i++]=String.fromCharCode(s);else if(s>191&&s<224){const r=n[t++];e[i++]=String.fromCharCode((s&31)<<6|r&63)}else if(s>239&&s<365){const r=n[t++],o=n[t++],a=n[t++],c=((s&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;e[i++]=String.fromCharCode(55296+(c>>10)),e[i++]=String.fromCharCode(56320+(c&1023))}else{const r=n[t++],o=n[t++];e[i++]=String.fromCharCode((s&15)<<12|(r&63)<<6|o&63)}}return e.join("")},Ss={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let s=0;s<n.length;s+=3){const r=n[s],o=s+1<n.length,a=o?n[s+1]:0,c=s+2<n.length,d=c?n[s+2]:0,u=r>>2,h=(r&3)<<4|a>>4;let p=(a&15)<<2|d>>6,f=d&63;c||(f=64,o||(p=64)),i.push(t[u],t[h],t[p],t[f])}return i.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(Zo(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):El(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let s=0;s<n.length;){const r=t[n.charAt(s++)],a=s<n.length?t[n.charAt(s)]:0;++s;const d=s<n.length?t[n.charAt(s)]:64;++s;const h=s<n.length?t[n.charAt(s)]:64;if(++s,r==null||a==null||d==null||h==null)throw new wl;const p=r<<2|a>>4;if(i.push(p),d!==64){const f=a<<4&240|d>>2;if(i.push(f),h!==64){const m=d<<6&192|h;i.push(m)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class wl extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const ea=function(n){const e=Zo(n);return Ss.encodeByteArray(e,!0)},Qn=function(n){return ea(n).replace(/\./g,"")},Xn=function(n){try{return Ss.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Il(n){return ta(void 0,n)}function ta(n,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:const t=e;return new Date(t.getTime());case Object:n===void 0&&(n={});break;case Array:n=[];break;default:return e}for(const t in e)!e.hasOwnProperty(t)||!Cl(t)||(n[t]=ta(n[t],e[t]));return n}function Cl(n){return n!=="__proto__"}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Tl(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Sl=()=>Tl().__FIREBASE_DEFAULTS__,kl=()=>{if(typeof process>"u"||typeof Mr>"u")return;const n=Mr.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},Pl=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&Xn(n[1]);return e&&JSON.parse(e)},ks=()=>{try{return bl()||Sl()||kl()||Pl()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},na=n=>{var e,t;return(t=(e=ks())==null?void 0:e.emulatorHosts)==null?void 0:t[n]},Al=n=>{const e=na(n);if(!e)return;const t=e.lastIndexOf(":");if(t<=0||t+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const i=parseInt(e.substring(t+1),10);return e[0]==="["?[e.substring(1,t-1),i]:[e.substring(0,t),i]},ia=()=>{var n;return(n=ks())==null?void 0:n.config},sa=n=>{var e;return(e=ks())==null?void 0:e[`_${n}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ht{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,i)=>{t?this.reject(t):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,i))}}}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Nl(n,e){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const t={alg:"none",type:"JWT"},i=e||"demo-project",s=n.iat||0,r=n.sub||n.user_id;if(!r)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const o={iss:`https://securetoken.google.com/${i}`,aud:i,iat:s,exp:s+3600,auth_time:s,sub:r,user_id:r,firebase:{sign_in_provider:"custom",identities:{}},...n};return[Qn(JSON.stringify(t)),Qn(JSON.stringify(o)),""].join(".")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function fe(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Ps(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(fe())}function Rl(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Ol(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function ra(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function xl(){const n=fe();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function Dl(){return Xo.NODE_ADMIN===!0}function Ml(){try{return typeof indexedDB=="object"}catch{return!1}}function Ll(){return new Promise((n,e)=>{try{let t=!0;const i="validate-browser-context-for-indexeddb-analytics-module",s=self.indexedDB.open(i);s.onsuccess=()=>{s.result.close(),t||self.indexedDB.deleteDatabase(i),n(!0)},s.onupgradeneeded=()=>{t=!1},s.onerror=()=>{var r;e(((r=s.error)==null?void 0:r.message)||"")}}catch(t){e(t)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Fl="FirebaseError";class dt extends Error{constructor(e,t,i){super(t),this.code=e,this.customData=i,this.name=Fl,Object.setPrototypeOf(this,dt.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Sn.prototype.create)}}class Sn{constructor(e,t,i){this.service=e,this.serviceName=t,this.errors=i}create(e,...t){const i=t[0]||{},s=`${this.service}/${e}`,r=this.errors[e],o=r?Ul(r,i):"Error",a=`${this.serviceName}: ${o} (${s}).`;return new dt(s,a,i)}}function Ul(n,e){try{let t=0,i="";for(;t<n.length;){const s=n.indexOf("{$",t);if(s===-1){i+=n.substring(t);break}const r=n.indexOf("}",s+2);if(r===-1){i+=n.substring(t);break}const o=n.substring(s+2,r),a=e[o];i+=n.substring(t,s)+(a!=null?String(a):`<${o}?>`),t=r+1}return i}catch{return n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function pn(n){return JSON.parse(n)}function ie(n){return JSON.stringify(n)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const oa=function(n){let e={},t={},i={},s="";try{const r=n.split(".");e=pn(Xn(r[0])||""),t=pn(Xn(r[1])||""),s=r[2],i=t.d||{},delete t.d}catch{}return{header:e,claims:t,data:i,signature:s}},jl=function(n){const e=oa(n),t=e.claims;return!!t&&typeof t=="object"&&t.hasOwnProperty("iat")},Wl=function(n){const e=oa(n).claims;return typeof e=="object"&&e.admin===!0};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function De(n,e){return Object.prototype.hasOwnProperty.call(n,e)}function Dt(n,e){if(Object.prototype.hasOwnProperty.call(n,e))return n[e]}function Xi(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function Zn(n,e,t){const i={};for(const s in n)Object.prototype.hasOwnProperty.call(n,s)&&(i[s]=e.call(t,n[s],s,n));return i}function gt(n,e){if(n===e)return!0;const t=Object.keys(n),i=Object.keys(e);for(const s of t){if(!i.includes(s))return!1;const r=n[s],o=e[s];if(Lr(r)&&Lr(o)){if(!gt(r,o))return!1}else if(r!==o)return!1}for(const s of i)if(!t.includes(s))return!1;return!0}function Lr(n){return n!==null&&typeof n=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function zt(n){const e=[];for(const[t,i]of Object.entries(n))Array.isArray(i)?i.forEach(s=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(s))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function sn(n){const e={};return n.replace(/^\?/,"").split("&").forEach(i=>{if(i){const[s,r]=i.split("=");e[decodeURIComponent(s)]=decodeURIComponent(r)}}),e}function rn(n){const e=n.indexOf("?");if(!e)return"";const t=n.indexOf("#",e);return n.substring(e,t>0?t:void 0)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bl{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,t){t||(t=0);const i=this.W_;if(typeof e=="string")for(let h=0;h<16;h++)i[h]=e.charCodeAt(t)<<24|e.charCodeAt(t+1)<<16|e.charCodeAt(t+2)<<8|e.charCodeAt(t+3),t+=4;else for(let h=0;h<16;h++)i[h]=e[t]<<24|e[t+1]<<16|e[t+2]<<8|e[t+3],t+=4;for(let h=16;h<80;h++){const p=i[h-3]^i[h-8]^i[h-14]^i[h-16];i[h]=(p<<1|p>>>31)&4294967295}let s=this.chain_[0],r=this.chain_[1],o=this.chain_[2],a=this.chain_[3],c=this.chain_[4],d,u;for(let h=0;h<80;h++){h<40?h<20?(d=a^r&(o^a),u=1518500249):(d=r^o^a,u=1859775393):h<60?(d=r&o|a&(r|o),u=2400959708):(d=r^o^a,u=3395469782);const p=(s<<5|s>>>27)+d+c+u+i[h]&4294967295;c=a,a=o,o=(r<<30|r>>>2)&4294967295,r=s,s=p}this.chain_[0]=this.chain_[0]+s&4294967295,this.chain_[1]=this.chain_[1]+r&4294967295,this.chain_[2]=this.chain_[2]+o&4294967295,this.chain_[3]=this.chain_[3]+a&4294967295,this.chain_[4]=this.chain_[4]+c&4294967295}update(e,t){if(e==null)return;t===void 0&&(t=e.length);const i=t-this.blockSize;let s=0;const r=this.buf_;let o=this.inbuf_;for(;s<t;){if(o===0)for(;s<=i;)this.compress_(e,s),s+=this.blockSize;if(typeof e=="string"){for(;s<t;)if(r[o]=e.charCodeAt(s),++o,++s,o===this.blockSize){this.compress_(r),o=0;break}}else for(;s<t;)if(r[o]=e[s],++o,++s,o===this.blockSize){this.compress_(r),o=0;break}}this.inbuf_=o,this.total_+=t}digest(){const e=[];let t=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let s=this.blockSize-1;s>=56;s--)this.buf_[s]=t&255,t/=256;this.compress_(this.buf_);let i=0;for(let s=0;s<5;s++)for(let r=24;r>=0;r-=8)e[i]=this.chain_[s]>>r&255,++i;return e}}function Vl(n,e){const t=new $l(n,e);return t.subscribe.bind(t)}class $l{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,i){let s;if(e===void 0&&t===void 0&&i===void 0)throw new Error("Missing Observer.");Hl(e,["next","error","complete"])?s=e:s={next:e,error:t,complete:i},s.next===void 0&&(s.next=Ui),s.error===void 0&&(s.error=Ui),s.complete===void 0&&(s.complete=Ui);const r=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?s.error(this.finalError):s.complete()}catch{}}),this.observers.push(s),r}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Hl(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function Ui(){}function Ei(n,e){return`${n} failed: ${e} argument `}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zl=function(n){const e=[];let t=0;for(let i=0;i<n.length;i++){let s=n.charCodeAt(i);if(s>=55296&&s<=56319){const r=s-55296;i++,v(i<n.length,"Surrogate pair missing trail surrogate.");const o=n.charCodeAt(i)-56320;s=65536+(r<<10)+o}s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):s<65536?(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},wi=function(n){let e=0;for(let t=0;t<n.length;t++){const i=n.charCodeAt(t);i<128?e++:i<2048?e+=2:i>=55296&&i<=56319?(e+=4,t++):e+=3}return e};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function me(n){return n&&n._delegate?n._delegate:n}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function kn(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function aa(n){return(await fetch(n,{credentials:"include"})).ok}class _t{constructor(e,t,i){this.name=e,this.instanceFactory=t,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ht="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ql{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const i=new Ht;if(this.instancesDeferred.set(t,i),this.isInitialized(t)||this.shouldAutoInitialize())try{const s=this.getOrInitializeService({instanceIdentifier:t});s&&i.resolve(s)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),i=(e==null?void 0:e.optional)??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(s){if(i)return null;throw s}else{if(i)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Kl(e))try{this.getOrInitializeService({instanceIdentifier:ht})}catch{}for(const[t,i]of this.instancesDeferred.entries()){const s=this.normalizeInstanceIdentifier(t);try{const r=this.getOrInitializeService({instanceIdentifier:s});i.resolve(r)}catch{}}}}clearInstance(e=ht){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=ht){return this.instances.has(e)}getOptions(e=ht){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const s=this.getOrInitializeService({instanceIdentifier:i,options:t});for(const[r,o]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(r);i===a&&o.resolve(s)}return s}onInit(e,t){const i=this.normalizeInstanceIdentifier(t),s=this.onInitCallbacks.get(i)??new Set;s.add(e),this.onInitCallbacks.set(i,s);const r=this.instances.get(i);return r&&e(r,i),()=>{s.delete(e)}}invokeOnInitCallbacks(e,t){const i=this.onInitCallbacks.get(t);if(i)for(const s of i)try{s(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:Gl(e),options:t}),this.instances.set(e,i),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=ht){return this.component?this.component.multipleInstances?e:ht:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Gl(n){return n===ht?void 0:n}function Kl(n){return n.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yl{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new ql(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var z;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(z||(z={}));const Jl={debug:z.DEBUG,verbose:z.VERBOSE,info:z.INFO,warn:z.WARN,error:z.ERROR,silent:z.SILENT},Ql=z.INFO,Xl={[z.DEBUG]:"log",[z.VERBOSE]:"log",[z.INFO]:"info",[z.WARN]:"warn",[z.ERROR]:"error"},Zl=(n,e,...t)=>{if(e<n.logLevel)return;const i=new Date().toISOString(),s=Xl[e];if(s)console[s](`[${i}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class As{constructor(e){this.name=e,this._logLevel=Ql,this._logHandler=Zl,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in z))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Jl[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,z.DEBUG,...e),this._logHandler(this,z.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,z.VERBOSE,...e),this._logHandler(this,z.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,z.INFO,...e),this._logHandler(this,z.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,z.WARN,...e),this._logHandler(this,z.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,z.ERROR,...e),this._logHandler(this,z.ERROR,...e)}}const ed=(n,e)=>e.some(t=>n instanceof t);let Fr,Ur;function td(){return Fr||(Fr=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function nd(){return Ur||(Ur=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const ca=new WeakMap,Zi=new WeakMap,la=new WeakMap,ji=new WeakMap,Ns=new WeakMap;function id(n){const e=new Promise((t,i)=>{const s=()=>{n.removeEventListener("success",r),n.removeEventListener("error",o)},r=()=>{t(Ze(n.result)),s()},o=()=>{i(n.error),s()};n.addEventListener("success",r),n.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&ca.set(t,n)}).catch(()=>{}),Ns.set(e,n),e}function sd(n){if(Zi.has(n))return;const e=new Promise((t,i)=>{const s=()=>{n.removeEventListener("complete",r),n.removeEventListener("error",o),n.removeEventListener("abort",o)},r=()=>{t(),s()},o=()=>{i(n.error||new DOMException("AbortError","AbortError")),s()};n.addEventListener("complete",r),n.addEventListener("error",o),n.addEventListener("abort",o)});Zi.set(n,e)}let es={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return Zi.get(n);if(e==="objectStoreNames")return n.objectStoreNames||la.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return Ze(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function rd(n){es=n(es)}function od(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const i=n.call(Wi(this),e,...t);return la.set(i,e.sort?e.sort():[e]),Ze(i)}:nd().includes(n)?function(...e){return n.apply(Wi(this),e),Ze(ca.get(this))}:function(...e){return Ze(n.apply(Wi(this),e))}}function ad(n){return typeof n=="function"?od(n):(n instanceof IDBTransaction&&sd(n),ed(n,td())?new Proxy(n,es):n)}function Ze(n){if(n instanceof IDBRequest)return id(n);if(ji.has(n))return ji.get(n);const e=ad(n);return e!==n&&(ji.set(n,e),Ns.set(e,n)),e}const Wi=n=>Ns.get(n);function cd(n,e,{blocked:t,upgrade:i,blocking:s,terminated:r}={}){const o=indexedDB.open(n,e),a=Ze(o);return i&&o.addEventListener("upgradeneeded",c=>{i(Ze(o.result),c.oldVersion,c.newVersion,Ze(o.transaction),c)}),t&&o.addEventListener("blocked",c=>t(c.oldVersion,c.newVersion,c)),a.then(c=>{r&&c.addEventListener("close",()=>r()),s&&c.addEventListener("versionchange",d=>s(d.oldVersion,d.newVersion,d))}).catch(()=>{}),a}const ld=["get","getKey","getAll","getAllKeys","count"],dd=["put","add","delete","clear"],Bi=new Map;function jr(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(Bi.get(e))return Bi.get(e);const t=e.replace(/FromIndex$/,""),i=e!==t,s=dd.includes(t);if(!(t in(i?IDBIndex:IDBObjectStore).prototype)||!(s||ld.includes(t)))return;const r=async function(o,...a){const c=this.transaction(o,s?"readwrite":"readonly");let d=c.store;return i&&(d=d.index(a.shift())),(await Promise.all([d[t](...a),s&&c.done]))[0]};return Bi.set(e,r),r}rd(n=>({...n,get:(e,t,i)=>jr(e,t)||n.get(e,t,i),has:(e,t)=>!!jr(e,t)||n.has(e,t)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ud{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(hd(t)){const i=t.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(t=>t).join(" ")}}function hd(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const ts="@firebase/app",Wr="0.16.7";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const xe=new As("@firebase/app"),pd="@firebase/app-compat",fd="@firebase/analytics-compat",md="@firebase/analytics",gd="@firebase/app-check-compat",_d="@firebase/app-check",vd="@firebase/auth",yd="@firebase/auth-compat",bd="@firebase/crashlytics",Ed="@firebase/database",wd="@firebase/data-connect",Id="@firebase/database-compat",Cd="@firebase/functions",Td="@firebase/functions-compat",Sd="@firebase/installations",kd="@firebase/installations-compat",Pd="@firebase/messaging",Ad="@firebase/messaging-compat",Nd="@firebase/performance",Rd="@firebase/performance-compat",Od="@firebase/remote-config",xd="@firebase/remote-config-compat",Dd="@firebase/storage",Md="@firebase/storage-compat",Ld="@firebase/firestore",Fd="@firebase/ai",Ud="@firebase/firestore-compat",jd="firebase",Wd="13.4.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ns="[DEFAULT]",Bd={[ts]:"fire-core",[pd]:"fire-core-compat",[md]:"fire-analytics",[fd]:"fire-analytics-compat",[_d]:"fire-app-check",[gd]:"fire-app-check-compat",[vd]:"fire-auth",[yd]:"fire-auth-compat",[bd]:"fire-cls",[Ed]:"fire-rtdb",[wd]:"fire-data-connect",[Id]:"fire-rtdb-compat",[Cd]:"fire-fn",[Td]:"fire-fn-compat",[Sd]:"fire-iid",[kd]:"fire-iid-compat",[Pd]:"fire-fcm",[Ad]:"fire-fcm-compat",[Nd]:"fire-perf",[Rd]:"fire-perf-compat",[Od]:"fire-rc",[xd]:"fire-rc-compat",[Dd]:"fire-gcs",[Md]:"fire-gcs-compat",[Ld]:"fire-fst",[Ud]:"fire-fst-compat",[Fd]:"fire-vertex","fire-js":"fire-js",[jd]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ei=new Map,Vd=new Map,is=new Map;function Br(n,e){try{n.container.addComponent(e)}catch(t){xe.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Mt(n){const e=n.name;if(is.has(e))return xe.debug(`There were multiple attempts to register component ${e}.`),!1;is.set(e,n);for(const t of ei.values())Br(t,n);for(const t of Vd.values())Br(t,n);return!0}function Rs(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function Ce(n){return n==null?!1:n.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const $d={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Me=new Sn("app","Firebase",$d);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Hd{constructor(e,t,i){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new _t("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw Me.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const qt=Wd;function da(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const i={name:ns,automaticDataCollectionEnabled:!0,...e},s=i.name;if(typeof s!="string"||!s)throw Me.create("bad-app-name",{appName:String(s)});if(t||(t=ia()),!t)throw Me.create("no-options");const r=ei.get(s);if(r)if(gt(t,r.options)){if(gt(i,r.config))return r;throw Me.create("duplicate-app",{appName:s,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(i)})}else throw Me.create("duplicate-app",{appName:s,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(t)});const o=new Yl(s);for(const c of is.values())o.addComponent(c);const a=new Hd(t,i,o);return ei.set(s,a),a}function ua(n=ns){const e=ei.get(n);if(!e&&n===ns&&ia())return da();if(!e)throw Me.create("no-app",{appName:n});return e}function et(n,e,t){let i=Bd[n]??n;t&&(i+=`-${t}`);const s=i.match(/\s|\//),r=e.match(/\s|\//);if(s||r){const o=[`Unable to register library "${i}" with version "${e}":`];s&&o.push(`library name "${i}" contains illegal characters (whitespace or "/")`),s&&r&&o.push("and"),r&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),xe.warn(o.join(" "));return}Mt(new _t(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zd="firebase-heartbeat-database",qd=1,fn="firebase-heartbeat-store";let Vi=null;function ha(){return Vi||(Vi=cd(zd,qd,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(fn)}catch(t){console.warn(t)}}}}).catch(n=>{throw Me.create("idb-open",{originalErrorMessage:n.message})})),Vi}async function Gd(n){try{const t=(await ha()).transaction(fn),i=await t.objectStore(fn).get(pa(n));return await t.done,i}catch(e){if(e instanceof dt)xe.warn(e.message);else{const t=Me.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});xe.warn(t.message)}}}async function Vr(n,e){try{const i=(await ha()).transaction(fn,"readwrite");await i.objectStore(fn).put(e,pa(n)),await i.done}catch(t){if(t instanceof dt)xe.warn(t.message);else{const i=Me.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});xe.warn(i.message)}}}function pa(n){return`${n.name}!${n.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Kd=1024,Yd=30;class Jd{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new Xd(t),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){var e,t;try{const s=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=$r();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(o=>o.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:s}),this._heartbeatsCache.heartbeats.length>Yd){const o=Zd(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(i){xe.warn(i)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=$r(),{heartbeatsToSend:i,unsentEntries:s}=Qd(this._heartbeatsCache.heartbeats),r=Qn(JSON.stringify({version:2,heartbeats:i}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(t){return xe.warn(t),""}}}function $r(){return new Date().toISOString().substring(0,10)}function Qd(n,e=Kd){const t=[];let i=n.slice();for(const s of n){const r=t.find(o=>o.agent===s.agent);if(r){if(r.dates.push(s.date),Hr(t)>e){r.dates.pop();break}}else if(t.push({agent:s.agent,dates:[s.date]}),Hr(t)>e){t.pop();break}i=i.slice(1)}return{heartbeatsToSend:t,unsentEntries:i}}class Xd{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Ml()?Ll().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await Gd(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return Vr(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return Vr(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}}function Hr(n){return Qn(JSON.stringify({version:2,heartbeats:n})).length}function Zd(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let i=1;i<n.length;i++)n[i].date<t&&(t=n[i].date,e=i);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function eu(n){Mt(new _t("platform-logger",e=>new ud(e),"PRIVATE")),Mt(new _t("heartbeat",e=>new Jd(e),"PRIVATE")),et(ts,Wr,n),et(ts,Wr,"esm2020"),et("fire-js","")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ss="firebase-js-sdk-policy",tu=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"];let jn,fa=!1;function ma(n){if(!tu.some(t=>n.startsWith(t)&&(n.length===t.length||n.charAt(t.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${n}`);return n}function nu(){if(jn===void 0){jn=null;const n=typeof window<"u"?window.trustedTypes:void 0;if(n!=null&&n.createPolicy)try{jn=n.createPolicy(ss,{createScriptURL:ma})}catch{fa=!0}}return jn}function iu(n,e){ma(e);const t=nu();if(t){n.src=t.createScriptURL(e);return}try{n.src=e}catch(i){throw fa&&xe.error(`Unable to load ${e} because this page requires Trusted Types for scripts but does not allow the "${ss}" Trusted Types policy. To fix this, add "${ss}" to the trusted-types directive of the page's Content-Security-Policy.`),i}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */eu("");var su="firebase",ru="13.4.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */et(su,ru,"app");function ga(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const ou=ga,_a=new Sn("auth","Firebase",ga());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ti=new As("@firebase/auth");function zn(n,...e){ti.logLevel<=z.WARN&&ti.warn(`Auth (${qt}): ${n}`,...e)}function qn(n,...e){ti.logLevel<=z.ERROR&&ti.error(`Auth (${qt}): ${n}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ae(n,...e){throw xs(n,...e)}function Re(n,...e){return xs(n,...e)}function Os(n,e,t){const i={...ou(),[e]:t};return new Sn("auth","Firebase",i).create(e,{appName:n.name})}function tt(n){return Os(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function xs(n,...e){if(typeof n!="string"){const t=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=n.name),n._errorFactory.create(t,...i)}return _a.create(n,...e)}function P(n,e,...t){if(!n)throw xs(e,...t)}function Le(n){const e="INTERNAL ASSERTION FAILED: "+n;throw qn(e),new Error(e)}function Be(n,e){n||Le(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function rs(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.href)||""}function au(){return zr()==="http:"||zr()==="https:"}function zr(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function cu(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(au()||Ol()||"connection"in navigator)?navigator.onLine:!0}function lu(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pn{constructor(e,t){this.shortDelay=e,this.longDelay=t,Be(t>e,"Short delay should be less than long delay!"),this.isMobile=Ps()||ra()}get(){return cu()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ds(n,e){Be(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class va{static initialize(e,t,i){this.fetchImpl=e,t&&(this.headersImpl=t),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;Le("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;Le("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;Le("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const du={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const uu=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],hu=new Pn(3e4,6e4);function ut(n,e){return n.tenantId&&!e.tenantId?{...e,tenantId:n.tenantId}:e}async function $e(n,e,t,i,s={}){return ya(n,s,async()=>{let r={},o={};i&&(e==="GET"?o=i:r={body:JSON.stringify(i)});const a=zt({...o,key:n.config.apiKey}).slice(1),c=await n._getAdditionalHeaders();c["Content-Type"]="application/json",n.languageCode&&(c["X-Firebase-Locale"]=n.languageCode);const d={method:e,headers:c,...r};return Rl()||(d.referrerPolicy="strict-origin-when-cross-origin"),n.emulatorConfig&&kn(n.emulatorConfig.host)&&(d.credentials="include"),va.fetch()(await ba(n,n.config.apiHost,t,a),d)})}async function ya(n,e,t){n._canInitEmulator=!1;const i={...du,...e};try{const s=new fu(n),r=await Promise.race([t(),s.promise]);s.clearNetworkTimeout();const o=await r.json();if("needConfirmation"in o)throw Wn(n,"account-exists-with-different-credential",o);if(r.ok&&!("errorMessage"in o))return o;{const a=r.ok?o.errorMessage:o.error.message,[c,d]=a.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw Wn(n,"credential-already-in-use",o);if(c==="EMAIL_EXISTS")throw Wn(n,"email-already-in-use",o);if(c==="USER_DISABLED")throw Wn(n,"user-disabled",o);const u=i[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw Os(n,u,d);Ae(n,u)}}catch(s){if(s instanceof dt)throw s;Ae(n,"network-request-failed",{message:String(s)})}}async function Ii(n,e,t,i,s={}){const r=await $e(n,e,t,i,s);return"mfaPendingCredential"in r&&Ae(n,"multi-factor-auth-required",{_serverResponse:r}),r}async function ba(n,e,t,i){const s=`${e}${t}?${i}`,r=n,o=r.config.emulator?Ds(n.config,s):`${n.config.apiScheme}://${s}`;return uu.includes(t)&&(await r._persistenceManagerAvailable,r._getPersistenceType()==="COOKIE")?r._getPersistence()._getFinalTarget(o).toString():o}function pu(n){switch(n){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}class fu{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,i)=>{this.timer=setTimeout(()=>i(Re(this.auth,"network-request-failed")),hu.get())})}}function Wn(n,e,t){const i={appName:n.name};t.email&&(i.email=t.email),t.phoneNumber&&(i.phoneNumber=t.phoneNumber);const s=Re(n,e,i);return s.customData._tokenResponse=t,s}function qr(n){return n!==void 0&&n.enterprise!==void 0}class mu{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(const t of this.recaptchaEnforcementState)if(t.provider&&t.provider===e)return pu(t.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}}async function gu(n,e){return $e(n,"GET","/v2/recaptchaConfig",ut(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function _u(n,e){return $e(n,"POST","/v1/accounts:delete",e)}async function ni(n,e){return $e(n,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function on(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function vu(n,e=!1){const t=me(n),i=await t.getIdToken(e),s=Ms(i);P(s&&s.exp&&s.auth_time&&s.iat,t.auth,"internal-error");const r=typeof s.firebase=="object"?s.firebase:void 0,o=r==null?void 0:r.sign_in_provider;return{claims:s,token:i,authTime:on($i(s.auth_time)),issuedAtTime:on($i(s.iat)),expirationTime:on($i(s.exp)),signInProvider:o||null,signInSecondFactor:(r==null?void 0:r.sign_in_second_factor)||null}}function $i(n){return Number(n)*1e3}function Ms(n){const[e,t,i]=n.split(".");if(e===void 0||t===void 0||i===void 0)return qn("JWT malformed, contained fewer than 3 sections"),null;try{const s=Xn(t);return s?JSON.parse(s):(qn("Failed to decode base64 JWT payload"),null)}catch(s){return qn("Caught error parsing JWT payload as JSON",s==null?void 0:s.toString()),null}}function Gr(n){const e=Ms(n);return P(e,"internal-error"),P(typeof e.exp<"u","internal-error"),P(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function mn(n,e,t=!1){if(t)return e;try{return await e}catch(i){throw Ea(i)&&n.auth.currentUser===n&&await n.auth.signOut(),i}}function Ea(n){return n instanceof dt?n.code==="auth/user-disabled"||n.code==="auth/user-token-expired":!1}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class yu{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const i=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class os{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=on(this.lastLoginAt),this.creationTime=on(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ii(n){var h;const e=n.auth,t=await n.getIdToken(),i=await mn(n,ni(e,{idToken:t}));P(i==null?void 0:i.users.length,e,"internal-error");const s=i.users[0];n._notifyReloadListener(s);const r=(h=s.providerUserInfo)!=null&&h.length?wa(s.providerUserInfo):[],o=Eu(n.providerData,r),a=n.isAnonymous,c=!(n.email&&s.passwordHash)&&!(o!=null&&o.length),d=a?c:!1,u={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:o,metadata:new os(s.createdAt,s.lastLoginAt),isAnonymous:d};Object.assign(n,u)}async function bu(n){const e=me(n);await ii(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function Eu(n,e){return[...n.filter(i=>!e.some(s=>s.providerId===i.providerId)),...e]}function wa(n){return n.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function wu(n,e){const t=await ya(n,{},async()=>{const i=zt({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:s,apiKey:r}=n.config,o=await ba(n,s,"/v1/token",`key=${r}`),a=await n._getAdditionalHeaders();a["Content-Type"]="application/x-www-form-urlencoded";const c={method:"POST",headers:a,body:i};return n.emulatorConfig&&kn(n.emulatorConfig.host)&&(c.credentials="include"),va.fetch()(o,c)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function Iu(n,e){return $e(n,"POST","/v2/accounts:revokeToken",ut(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nt{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e5}updateFromServerResponse(e){P(e.idToken,"internal-error"),P(typeof e.idToken<"u","internal-error"),P(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):Gr(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){P(e.length!==0,"internal-error");const t=Gr(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(P(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:i,refreshToken:s,expiresIn:r}=await wu(e,t);this.updateTokensAndExpiration(i,s,Number(r))}updateTokensAndExpiration(e,t,i){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,t){const{refreshToken:i,accessToken:s,expirationTime:r}=t,o=new Nt;return i&&(P(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),s&&(P(typeof s=="string","internal-error",{appName:e}),o.accessToken=s),r&&(P(typeof r=="number","internal-error",{appName:e}),o.expirationTime=r),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new Nt,this.toJSON())}_performRefresh(){return Le("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ze(n,e){P(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class Se{constructor({uid:e,auth:t,stsTokenManager:i,...s}){this.providerId="firebase",this.proactiveRefresh=new yu(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=s.displayName||null,this.email=s.email||null,this.emailVerified=s.emailVerified||!1,this.phoneNumber=s.phoneNumber||null,this.photoURL=s.photoURL||null,this.isAnonymous=s.isAnonymous||!1,this.tenantId=s.tenantId||null,this.providerData=s.providerData?[...s.providerData]:[],this.metadata=new os(s.createdAt||void 0,s.lastLoginAt||void 0)}async getIdToken(e){const t=await mn(this,this.stsTokenManager.getToken(this.auth,e));return P(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return vu(this,e)}reload(){return bu(this)}_assign(e){this!==e&&(P(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new Se({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){P(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),t&&await ii(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(Ce(this.auth.app))return Promise.reject(tt(this.auth));const e=await this.getIdToken();return await mn(this,_u(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const i=t.displayName??void 0,s=t.email??void 0,r=t.phoneNumber??void 0,o=t.photoURL??void 0,a=t.tenantId??void 0,c=t._redirectEventId??void 0,d=t.createdAt??void 0,u=t.lastLoginAt??void 0,{uid:h,emailVerified:p,isAnonymous:f,providerData:m,stsTokenManager:E}=t;P(h&&E,e,"internal-error");const T=Nt.fromJSON(this.name,E);P(typeof h=="string",e,"internal-error"),ze(i,e.name),ze(s,e.name),P(typeof p=="boolean",e,"internal-error"),P(typeof f=="boolean",e,"internal-error"),ze(r,e.name),ze(o,e.name),ze(a,e.name),ze(c,e.name),ze(d,e.name),ze(u,e.name);const x=new Se({uid:h,auth:e,email:s,emailVerified:p,displayName:i,isAnonymous:f,photoURL:o,phoneNumber:r,tenantId:a,stsTokenManager:T,createdAt:d,lastLoginAt:u});return m&&Array.isArray(m)&&(x.providerData=m.map(V=>({...V}))),c&&(x._redirectEventId=c),x}static async _fromIdTokenResponse(e,t,i=!1){const s=new Nt;s.updateFromServerResponse(t);const r=new Se({uid:t.localId,auth:e,stsTokenManager:s,isAnonymous:i});return await ii(r),r}static async _fromGetAccountInfoResponse(e,t,i){const s=t.users[0];P(s.localId!==void 0,"internal-error");const r=s.providerUserInfo!==void 0?wa(s.providerUserInfo):[],o=!(s.email&&s.passwordHash)&&!(r!=null&&r.length),a=new Nt;a.updateFromIdToken(i);const c=new Se({uid:s.localId,auth:e,stsTokenManager:a,isAnonymous:o}),d={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:r,metadata:new os(s.createdAt,s.lastLoginAt),isAnonymous:!(s.email&&s.passwordHash)&&!(r!=null&&r.length)};return Object.assign(c,d),c}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Kr=new Map;function Fe(n){Be(n instanceof Function,"Expected a class definition");let e=Kr.get(n);return e?(Be(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,Kr.set(n,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ia{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}Ia.type="NONE";const Yr=Ia;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Gn(n,e,t){return`firebase:${n}:${e}:${t}`}class mt{constructor(e,t,i){this.persistence=e,this.auth=t,this.userKey=i;const{config:s,name:r}=this.auth;this.fullUserKey=Gn(this.userKey,s.apiKey,r),this.fullPersistenceKey=Gn("persistence",s.apiKey,r),this.boundEventHandler=t._onStorageEvent.bind(t);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await ni(this.auth,{idToken:e}).catch(()=>{});return t?Se._fromGetAccountInfoResponse(this.auth,t,e):null}return Se._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,i="authUser"){if(!t.length)return new mt(Fe(Yr),e,i);const s=Gn(i,e.config.apiKey,e.name);let r=null,o=null;const a=new Set;for(const p of t){let f=null;try{f=await p._get(s)}catch{a.add(p);continue}try{if(f){let m;if(typeof f=="string"){const E=await ni(e,{idToken:f}).catch(()=>{});if(!E)break;m=await Se._fromGetAccountInfoResponse(e,E,f)}else m=Se._fromJSON(e,f);r=m,o=p;break}}catch{}}const c=(await Promise.all(t.map(async p=>{try{if(await p._isAvailable())return p;p._lastProbeTimedOut&&a.add(p)}catch{return}}))).filter(p=>p);let d=c[0]||Fe(Yr),u=null;o&&r&&(o!==d&&(u=r),d=o);const h=c.filter(p=>p._shouldAllowMigration);return!d._shouldAllowMigration||!h.length?new mt(d,e,i):(d=h[0],u&&await d._set(s,u.toJSON()),await Promise.all(t.map(async p=>{if(p!==d&&!a.has(p))try{await p._remove(s)}catch{}})),new mt(d,e,i))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Jr(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(ka(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Ca(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Aa(e))return"Blackberry";if(Na(e))return"Webos";if(Ta(e))return"Safari";if((e.includes("chrome/")||Sa(e))&&!e.includes("edge/"))return"Chrome";if(Pa(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=n.match(t);if((i==null?void 0:i.length)===2)return i[1]}return"Other"}function Ca(n=fe()){return/firefox\//i.test(n)}function Ta(n=fe()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Sa(n=fe()){return/crios\//i.test(n)}function ka(n=fe()){return/iemobile/i.test(n)}function Pa(n=fe()){return/android/i.test(n)}function Aa(n=fe()){return/blackberry/i.test(n)}function Na(n=fe()){return/webos/i.test(n)}function Ls(n=fe()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function Cu(n=fe()){var e;return Ls(n)&&!!((e=window.navigator)!=null&&e.standalone)}function Tu(){return xl()&&document.documentMode===10}function Ra(n=fe()){return Ls(n)||Pa(n)||Na(n)||Aa(n)||/windows phone/i.test(n)||ka(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Oa(n,e=[]){let t;switch(n){case"Browser":t=Jr(fe());break;case"Worker":t=`${Jr(fe())}-${n}`;break;default:t=n}const i=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${qt}/${i}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Su{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const i=r=>new Promise((o,a)=>{try{const c=e(r);o(c)}catch(c){a(c)}});i.onAbort=t,this.queue.push(i);const s=this.queue.length-1;return()=>{this.queue[s]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const i of this.queue)await i(e),i.onAbort&&t.push(i.onAbort)}catch(i){t.reverse();for(const s of t)try{s()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i==null?void 0:i.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ku(n,e={}){return $e(n,"GET","/v2/passwordPolicy",ut(n,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Pu=6;class Au{constructor(e){var i;const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??Pu,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((i=e.allowedNonAlphanumericCharacters)==null?void 0:i.join(""))??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const i=this.customStrengthOptions.minPasswordLength,s=this.customStrengthOptions.maxPasswordLength;i&&(t.meetsMinPasswordLength=e.length>=i),s&&(t.meetsMaxPasswordLength=e.length<=s)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let i;for(let s=0;s<e.length;s++)i=e.charAt(s),this.updatePasswordCharacterOptionsStatuses(t,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,t,i,s,r){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=s)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=r))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nu{constructor(e,t,i,s){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=i,this.config=s,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Qr(this),this.idTokenSubscription=new Qr(this),this.beforeStateQueue=new Su(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=_a,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=s.sdkClientVersion,this._persistenceManagerAvailable=new Promise(r=>this._resolvePersistenceManagerAvailable=r)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=Fe(t)),this._initializationPromise=this.queue(async()=>{var i,s,r;if(!this._deleted){try{this.persistenceManager=await mt.create(this,e)}catch(o){zn(`Failed to initialize persistence: ${o}`),this.persistenceManager=await mt.create(this,[])}finally{(i=this._resolvePersistenceManagerAvailable)==null||i.call(this)}if(!this._deleted){if((s=this._popupRedirectResolver)!=null&&s._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(o){zn(`Failed to initialize current user: ${o}`)}this.lastNotifiedUid=((r=this.currentUser)==null?void 0:r.uid)||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await ni(this,{idToken:e}),i=await Se._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(i)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var r;if(Ce(this.app)){const o=this.app.settings.authIdToken;return o?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(a,a))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let i=t,s=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const o=(r=this.redirectUser)==null?void 0:r._redirectEventId,a=i==null?void 0:i._redirectEventId,c=await this.tryRedirectSignIn(e);(!o||o===a)&&(c!=null&&c.user)&&(i=c.user,s=!0)}if(!i)return this.directlySetCurrentUser(null);if(!i._redirectEventId){if(s)try{await this.beforeStateQueue.runMiddleware(i)}catch(o){i=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return i?this.reloadAndSetCurrentUserOrClear(i):this.directlySetCurrentUser(null)}return P(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===i._redirectEventId?this.directlySetCurrentUser(i):this.reloadAndSetCurrentUserOrClear(i)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await ii(e)}catch(t){if(Ea(t))return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=lu()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(Ce(this.app))return Promise.reject(tt(this));const t=e?me(e):null;return t&&P(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&P(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return Ce(this.app)?Promise.reject(tt(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return Ce(this.app)?Promise.reject(tt(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(Fe(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await ku(this),t=new Au(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Sn("auth","Firebase",e())}onAuthStateChanged(e,t,i){return this.registerStateListener(this.authStateSubscription,e,t,i)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,i){return this.registerStateListener(this.idTokenSubscription,e,t,i)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const i=this.onAuthStateChanged(()=>{i(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(i.tenantId=this.tenantId),await Iu(this,i)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)==null?void 0:e.toJSON()}}async _setRedirectUser(e,t){const i=await this.getOrInitRedirectPersistenceManager(t);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&Fe(e)||this._popupRedirectResolver;P(t,this,"argument-error"),this.redirectPersistenceManager=await mt.create(this,[Fe(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,i;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)==null?void 0:t._redirectEventId)===e?this._currentUser:((i=this.redirectUser)==null?void 0:i._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=((t=this.currentUser)==null?void 0:t.uid)??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,i,s){if(this._deleted)return()=>{};const r=typeof t=="function"?t:t.next.bind(t);let o=!1;const a=this._isInitialized?Promise.resolve():this._initializationPromise;if(P(a,this,"internal-error"),a.then(()=>{o||r(this.currentUser)}).catch(c=>{if(!o)if(typeof t!="function"&&t.error)t.error(c);else if(i)i(c);else throw c}),typeof t=="function"){const c=e.addObserver(t,i,s);return()=>{o=!0,c()}}else{const c=e.addObserver(t);return()=>{o=!0,c()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(t){const i=(t==null?void 0:t.message)||String(t),s=Os(this,"internal-error",`An internal AuthError has occurred: ${i}`);throw s.customData={originalError:t},s}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return P(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Oa(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var s;const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await((s=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:s.getHeartbeatsHeader());t&&(e["X-Firebase-Client"]=t);const i=await this._getAppCheckToken();return i&&(e["X-Firebase-AppCheck"]=i),e}async _getAppCheckToken(){var t;if(Ce(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await((t=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:t.getToken());return e!=null&&e.error&&zn(`Error while retrieving App Check token: ${e.error}`),e==null?void 0:e.token}}function wt(n){return me(n)}class Qr{constructor(e){this.auth=e,this.observer=null,this.addObserver=Vl(t=>this.observer=t)}get next(){return P(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Ci={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function Ru(n){Ci=n}function xa(n){return Ci.loadJS(n)}function Ou(){return Ci.recaptchaEnterpriseScript}function xu(){return Ci.gapiScript}function Du(n){return`__${n}${Math.floor(Math.random()*1e6)}`}class Mu{constructor(){this.enterprise=new Lu}ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}class Lu{ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Fu="recaptcha-enterprise",Da="NO_RECAPTCHA",Xr="onFirebaseAuthREInstanceReady";class qe{constructor(e){this.type=Fu,this.auth=wt(e)}async verify(e="verify",t=!1){async function i(r){if(!t){if(r.tenantId==null&&r._agentRecaptchaConfig!=null)return r._agentRecaptchaConfig.siteKey;if(r.tenantId!=null&&r._tenantRecaptchaConfigs[r.tenantId]!==void 0)return r._tenantRecaptchaConfigs[r.tenantId].siteKey}return new Promise(async(o,a)=>{gu(r,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(c=>{if(c.recaptchaKey===void 0)a(new Error("recaptcha Enterprise site key undefined"));else{const d=new mu(c);return r.tenantId==null?r._agentRecaptchaConfig=d:r._tenantRecaptchaConfigs[r.tenantId]=d,o(d.siteKey)}}).catch(c=>{a(c)})})}function s(r,o,a){const c=window.grecaptcha;qr(c)?c.enterprise.ready(()=>{c.enterprise.execute(r,{action:e}).then(d=>{o(d)}).catch(()=>{o(Da)})}):a(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new Mu().execute("siteKey",{action:"verify"}):new Promise((r,o)=>{i(this.auth).then(async a=>{if(!t&&qr(window.grecaptcha)&&qe.scriptInjectionDeferred)await qe.scriptInjectionDeferred.promise,s(a,r,o);else{if(typeof window>"u"){o(new Error("RecaptchaVerifier is only supported in browser"));return}let c=Ou();c.length!==0&&(c+=a+`&onload=${Xr}`),qe.scriptInjectionDeferred=new Ht,window[Xr]=()=>{var d;(d=qe.scriptInjectionDeferred)==null||d.resolve()},xa(c).then(()=>{var d;return(d=qe.scriptInjectionDeferred)==null?void 0:d.promise}).then(()=>{s(a,r,o)}).catch(d=>{o(d)})}}).catch(a=>{o(a)})})}}qe.scriptInjectionDeferred=null;async function Zr(n,e,t,i=!1,s=!1){const r=new qe(n);let o;if(s)o=Da;else try{o=await r.verify(t)}catch{o=await r.verify(t,!0)}const a={...e};if(t==="mfaSmsEnrollment"||t==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in a){const c=a.phoneEnrollmentInfo.phoneNumber,d=a.phoneEnrollmentInfo.recaptchaToken;Object.assign(a,{phoneEnrollmentInfo:{phoneNumber:c,recaptchaToken:d,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in a){const c=a.phoneSignInInfo.recaptchaToken;Object.assign(a,{phoneSignInInfo:{recaptchaToken:c,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return a}return i?Object.assign(a,{captchaResp:o}):Object.assign(a,{captchaResponse:o}),Object.assign(a,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(a,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),a}async function as(n,e,t,i,s){var r;if((r=n._getRecaptchaConfig())!=null&&r.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){const o=await Zr(n,e,t,t==="getOobCode");return i(n,o)}else return i(n,e).catch(async o=>{if(o.code==="auth/missing-recaptcha-token"){console.log(`${t} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);const a=await Zr(n,e,t,t==="getOobCode");return i(n,a)}else return Promise.reject(o)})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Uu(n,e){const t=Rs(n,"auth");if(t.isInitialized()){const s=t.getImmediate(),r=t.getOptions();if(gt(r,e??{}))return s;Ae(s,"already-initialized")}return t.initialize({options:e})}function ju(n,e){const t=(e==null?void 0:e.persistence)||[],i=(Array.isArray(t)?t:[t]).map(Fe);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(i,e==null?void 0:e.popupRedirectResolver)}function Wu(n,e,t){const i=wt(n);P(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");const s=!1,r=Ma(e),{host:o,port:a}=Bu(e),c=a===null?"":`:${a}`,d={url:`${r}//${o}${c}/`},u=Object.freeze({host:o,port:a,protocol:r.replace(":",""),options:Object.freeze({disableWarnings:s})});if(!i._canInitEmulator){P(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),P(gt(d,i.config.emulator)&&gt(u,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=d,i.emulatorConfig=u,i.settings.appVerificationDisabledForTesting=!0,kn(o)?aa(`${r}//${o}${c}`):Vu()}function Ma(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function Bu(n){const e=Ma(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const i=t[2].split("@").pop()||"",s=/^(\[[^\]]+\])(:|$)/.exec(i);if(s){const r=s[1];return{host:r,port:eo(i.substr(r.length+1))}}else{const[r,o]=i.split(":");return{host:r,port:eo(o)}}}function eo(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function Vu(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fs{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return Le("not implemented")}_getIdTokenResponse(e){return Le("not implemented")}_linkToIdToken(e,t){return Le("not implemented")}_getReauthenticationResolver(e){return Le("not implemented")}}async function $u(n,e){return $e(n,"POST","/v1/accounts:signUp",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Hu(n,e){return Ii(n,"POST","/v1/accounts:signInWithPassword",ut(n,e))}async function zu(n,e){return $e(n,"POST","/v1/accounts:sendOobCode",ut(n,e))}async function qu(n,e){return zu(n,e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Gu(n,e){return Ii(n,"POST","/v1/accounts:signInWithEmailLink",ut(n,e))}async function Ku(n,e){return Ii(n,"POST","/v1/accounts:signInWithEmailLink",ut(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gn extends Fs{constructor(e,t,i,s=null){super("password",i),this._email=e,this._password=t,this._tenantId=s}static _fromEmailAndPassword(e,t){return new gn(e,t,"password")}static _fromEmailAndCode(e,t,i=null){return new gn(e,t,"emailLink",i)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e;if(t!=null&&t.email&&(t!=null&&t.password)){if(t.signInMethod==="password")return this._fromEmailAndPassword(t.email,t.password);if(t.signInMethod==="emailLink")return this._fromEmailAndCode(t.email,t.password,t.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":const t={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return as(e,t,"signInWithPassword",Hu);case"emailLink":return Gu(e,{email:this._email,oobCode:this._password});default:Ae(e,"internal-error")}}async _linkToIdToken(e,t){switch(this.signInMethod){case"password":const i={idToken:t,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return as(e,i,"signUpPassword",$u);case"emailLink":return Ku(e,{idToken:t,email:this._email,oobCode:this._password});default:Ae(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Rt(n,e){return Ii(n,"POST","/v1/accounts:signInWithIdp",ut(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Yu="http://localhost";class vt extends Fs{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new vt(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):Ae("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:s,...r}=t;if(!i||!s)return null;const o=new vt(i,s);return o.idToken=r.idToken||void 0,o.accessToken=r.accessToken||void 0,o.secret=r.secret,o.nonce=r.nonce,o.pendingToken=r.pendingToken||null,o}_getIdTokenResponse(e){const t=this.buildRequest();return Rt(e,t)}_linkToIdToken(e,t){const i=this.buildRequest();return i.idToken=t,Rt(e,i)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,Rt(e,t)}buildRequest(){const e={requestUri:Yu,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=zt(t)}return e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ju(n){switch(n){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function Qu(n){const e=sn(rn(n)).link,t=e?sn(rn(e)).deep_link_id:null,i=sn(rn(n)).deep_link_id;return(i?sn(rn(i)).link:null)||i||t||e||n}class Us{constructor(e){const t=sn(rn(e)),i=t.apiKey??null,s=t.oobCode??null,r=Ju(t.mode??null);P(i&&s&&r,"argument-error"),this.apiKey=i,this.operation=r,this.code=s,this.continueUrl=t.continueUrl??null,this.languageCode=t.lang??null,this.tenantId=t.tenantId??null}static parseLink(e){const t=Qu(e);try{return new Us(t)}catch{return null}}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gt{constructor(){this.providerId=Gt.PROVIDER_ID}static credential(e,t){return gn._fromEmailAndPassword(e,t)}static credentialWithLink(e,t){const i=Us.parseLink(t);return P(i,"argument-error"),gn._fromEmailAndCode(e,i.code,i.tenantId)}}Gt.PROVIDER_ID="password";Gt.EMAIL_PASSWORD_SIGN_IN_METHOD="password";Gt.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class La{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class An extends La{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ge extends An{constructor(){super("facebook.com")}static credential(e){return vt._fromParams({providerId:Ge.PROVIDER_ID,signInMethod:Ge.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Ge.credentialFromTaggedObject(e)}static credentialFromError(e){return Ge.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Ge.credential(e.oauthAccessToken)}catch{return null}}}Ge.FACEBOOK_SIGN_IN_METHOD="facebook.com";Ge.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ke extends An{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return vt._fromParams({providerId:Ke.PROVIDER_ID,signInMethod:Ke.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return Ke.credentialFromTaggedObject(e)}static credentialFromError(e){return Ke.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:i}=e;if(!t&&!i)return null;try{return Ke.credential(t,i)}catch{return null}}}Ke.GOOGLE_SIGN_IN_METHOD="google.com";Ke.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ye extends An{constructor(){super("github.com")}static credential(e){return vt._fromParams({providerId:Ye.PROVIDER_ID,signInMethod:Ye.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Ye.credentialFromTaggedObject(e)}static credentialFromError(e){return Ye.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Ye.credential(e.oauthAccessToken)}catch{return null}}}Ye.GITHUB_SIGN_IN_METHOD="github.com";Ye.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Je extends An{constructor(){super("twitter.com")}static credential(e,t){return vt._fromParams({providerId:Je.PROVIDER_ID,signInMethod:Je.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return Je.credentialFromTaggedObject(e)}static credentialFromError(e){return Je.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:i}=e;if(!t||!i)return null;try{return Je.credential(t,i)}catch{return null}}}Je.TWITTER_SIGN_IN_METHOD="twitter.com";Je.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Lt{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,i,s=!1){const r=await Se._fromIdTokenResponse(e,i,s),o=to(i);return new Lt({user:r,providerId:o,_tokenResponse:i,operationType:t})}static async _forOperation(e,t,i){await e._updateTokensIfNecessary(i,!0);const s=to(i);return new Lt({user:e,providerId:s,_tokenResponse:i,operationType:t})}}function to(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class si extends dt{constructor(e,t,i,s){super(t.code,t.message),this.operationType=i,this.user=s,Object.setPrototypeOf(this,si.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,t,i,s){return new si(e,t,i,s)}}function Fa(n,e,t,i){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(r=>{throw r.code==="auth/multi-factor-auth-required"?si._fromErrorAndOperation(n,r,e,i):r})}async function Xu(n,e,t=!1){const i=await mn(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return Lt._forOperation(n,"link",i)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Zu(n,e,t=!1){const{auth:i}=n;if(Ce(i.app))return Promise.reject(tt(i));const s="reauthenticate";try{const r=await mn(n,Fa(i,s,e,n),t);P(r.idToken,i,"internal-error");const o=Ms(r.idToken);P(o,i,"internal-error");const{sub:a}=o;return P(n.uid===a,i,"user-mismatch"),Lt._forOperation(n,s,r)}catch(r){throw(r==null?void 0:r.code)==="auth/user-not-found"&&Ae(i,"user-mismatch"),r}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ua(n,e,t=!1){if(Ce(n.app))return Promise.reject(tt(n));const i="signIn",s=await Fa(n,i,e),r=await Lt._fromIdTokenResponse(n,i,s);return t||await n._updateCurrentUser(r.user),r}async function eh(n,e){return Ua(wt(n),e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function th(n){const e=wt(n);e._getPasswordPolicyInternal()&&await e._updatePasswordPolicy()}async function nh(n,e,t){const i=wt(n);await as(i,{requestType:"PASSWORD_RESET",email:e,clientType:"CLIENT_TYPE_WEB"},"getOobCode",qu)}function ih(n,e,t){return Ce(n.app)?Promise.reject(tt(n)):eh(me(n),Gt.credential(e,t)).catch(async i=>{throw i.code==="auth/password-does-not-meet-requirements"&&th(n),i})}function sh(n,e,t,i){return me(n).onIdTokenChanged(e,t,i)}function rh(n,e,t){return me(n).beforeAuthStateChanged(e,t)}function oh(n,e,t,i){return me(n).onAuthStateChanged(e,t,i)}function js(n){return me(n).signOut()}const ri="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ja{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(ri,"1"),this.storage.removeItem(ri),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ah=1e3,ch=10;class Wa extends ja{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Ra(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const i=this.storage.getItem(t),s=this.localCache[t];i!==s&&e(t,s,i)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,a,c)=>{this.notifyListeners(o,c)});return}const i=e.key;t?this.detachListener():this.stopPolling();const s=()=>{const o=this.storage.getItem(i);!t&&this.localCache[i]===o||this.notifyListeners(i,o)},r=this.storage.getItem(i);Tu()&&r!==e.newValue&&e.newValue!==e.oldValue?setTimeout(s,ch):s()}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const s of Array.from(i))s(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:i}),!0)})},ah)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}Wa.type="LOCAL";const lh=Wa;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ba extends ja{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}Ba.type="SESSION";const Va=Ba;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function dh(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ti{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(s=>s.isListeningto(e));if(t)return t;const i=new Ti(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:i,eventType:s,data:r}=t.data,o=this.handlersMap[s];if(!(o!=null&&o.size))return;t.ports[0].postMessage({status:"ack",eventId:i,eventType:s});const a=Array.from(o).map(async d=>d(t.origin,r)),c=await dh(a);t.ports[0].postMessage({status:"done",eventId:i,eventType:s,response:c})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Ti.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ws(n="",e=10){let t="";for(let i=0;i<e;i++)t+=Math.floor(Math.random()*10);return n+t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class uh{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,i=50){const s=typeof MessageChannel<"u"?new MessageChannel:null;if(!s)throw new Error("connection_unavailable");let r,o;return new Promise((a,c)=>{const d=Ws("",20);s.port1.start();const u=setTimeout(()=>{c(new Error("unsupported_event"))},i);o={messageChannel:s,onMessage(h){const p=h;if(p.data.eventId===d)switch(p.data.status){case"ack":clearTimeout(u),r=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(r),a(p.data.response);break;default:clearTimeout(u),clearTimeout(r),c(new Error("invalid_response"));break}}},this.handlers.add(o),s.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[s.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Oe(){return window}function hh(n){Oe().location.href=n}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function $a(){return typeof Oe().WorkerGlobalScope<"u"&&typeof Oe().importScripts=="function"}async function ph(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function fh(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)==null?void 0:n.controller)||null}function mh(){return $a()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ha="firebaseLocalStorageDb",gh=1,oi="firebaseLocalStorage",za="fbase_key",_h=800,vh=3,no=800,Si=2500,an="DB_TIMEOUT";class Nn{constructor(e){this.request=e}toPromise(e=Si){return new Promise((t,i)=>{let s=!1;const r=setTimeout(()=>{var o;if(!s){s=!0;try{(o=this.request.transaction)==null||o.abort()}catch{}i(new Error(an))}},e);this.request.addEventListener("success",()=>{s||(s=!0,clearTimeout(r),t(this.request.result))}),this.request.addEventListener("error",()=>{s||(s=!0,clearTimeout(r),i(this.request.error))})})}}function ki(n,e){return n.transaction([oi],e?"readwrite":"readonly").objectStore(oi)}function yh(){const n=indexedDB.deleteDatabase(Ha);return new Nn(n).toPromise()}function qa(){const n=indexedDB.open(Ha,gh);return new Promise((e,t)=>{let i=!1;const s=setTimeout(()=>{i||(i=!0,t(new Error(an)))},Si);n.addEventListener("error",()=>{i||(i=!0,clearTimeout(s),t(n.error))}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore(oi,{keyPath:za})}catch(o){i||(i=!0,clearTimeout(s),t(o))}}),n.addEventListener("success",async()=>{const r=n.result;if(i){r.close();return}if(clearTimeout(s),r.objectStoreNames.contains(oi))i=!0,e(r);else{r.close();try{await yh();const o=await qa();i=!0,e(o)}catch(o){i||(i=!0,t(o))}}})})}async function io(n,e,t,i=Si){const s=ki(n,!0).put({[za]:e,value:t});return new Nn(s).toPromise(i)}async function bh(n,e){const t=ki(n,!1).get(e),i=await new Nn(t).toPromise();return i===void 0?null:i.value}function so(n,e,t=Si){const i=ki(n,!0).delete(e);return new Nn(i).toPromise(t)}class Ga{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this._lastProbeTimedOut=!1,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){if(this.dbPromise)return this.dbPromise;const e=qa();return this.dbPromise=e,e.catch(()=>{this.dbPromise===e&&(this.dbPromise=null)}),e}async _withRetries(e){let t=0;for(;;){let i,s=null;try{const r=this._openDb();return s=this.dbPromise,i=await r,await e(i)}catch(r){if(i)i.close(),s&&this.dbPromise===s&&(this.dbPromise=null);else if(this.dbPromise&&this.dbPromise===s){const a=this.dbPromise;this.dbPromise=null;try{(await a).close()}catch{}}if(r instanceof Error&&r.message===an||t++>vh)throw r}}}async initializeServiceWorkerMessaging(){return $a()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Ti._getInstance(mh()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var t,i;if(this.activeServiceWorker=await ph(),!this.activeServiceWorker)return;this.sender=new uh(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&(t=e[0])!=null&&t.fulfilled&&(i=e[0])!=null&&i.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||fh()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){this._lastProbeTimedOut=!1;try{return indexedDB?(await this._withRetries(async e=>{await io(e,ri,"1",no),await so(e,ri,no)}),!0):!1}catch(e){this._lastProbeTimedOut=e instanceof Error&&e.message===an}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(i=>io(i,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){try{const t=await this._withRetries(i=>bh(i,e));return this.localCache[e]=t,t}catch(t){if(t instanceof Error&&t.message===an&&this.localCache[e]!=null)return this.localCache[e];throw t}}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>so(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){if(this.isClosing)return[];try{const e=await this._withRetries(s=>{const r=ki(s,!1).getAll();return new Nn(r).toPromise()});if(this.isClosing)return[];if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],i=new Set;if(e.length!==0)for(const{fbase_key:s,value:r}of e)i.add(s),JSON.stringify(this.localCache[s])!==JSON.stringify(r)&&(this.notifyListeners(s,r),t.push(s));for(const s of Object.keys(this.localCache))this.localCache[s]&&!i.has(s)&&(this.notifyListeners(s,null),t.push(s));return t}catch(e){return this.isClosing||zn(`Firebase Auth cross-tab polling failed with error: ${e}`),[]}}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const s of Array.from(i))s(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),_h)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,e in this.localCache||this._get(e).catch(()=>{})),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}Ga.type="LOCAL";const Eh=Ga;new Pn(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function wh(n,e){return e?Fe(e):(P(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bs extends Fs{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Rt(e,this._buildIdpRequest())}_linkToIdToken(e,t){return Rt(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return Rt(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function Ih(n){return Ua(n.auth,new Bs(n),n.bypassAuthState)}function Ch(n){const{auth:e,user:t}=n;return P(t,e,"internal-error"),Zu(t,new Bs(n),n.bypassAuthState)}async function Th(n){const{auth:e,user:t}=n;return P(t,e,"internal-error"),Xu(t,new Bs(n),n.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ka{constructor(e,t,i,s,r=!1){this.auth=e,this.resolver=i,this.user=s,this.bypassAuthState=r,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{if(this.eventManager=await this.resolver._initialize(this.auth),!this.pendingPromise||(await this.onExecution(),!this.pendingPromise))return;this.eventManager.registerConsumer(this)}catch(i){this.pendingPromise&&this.reject(i)}})}async onAuthEvent(e){if(!this.pendingPromise)return;const{urlResponse:t,sessionId:i,postBody:s,tenantId:r,error:o,type:a}=e;if(o){this.reject(o);return}const c={auth:this.auth,requestUri:t,sessionId:i,tenantId:r||void 0,postBody:s||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(a)(c))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Ih;case"linkViaPopup":case"linkViaRedirect":return Th;case"reauthViaPopup":case"reauthViaRedirect":return Ch;default:Ae(this.auth,"internal-error")}}resolve(e){Be(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){Be(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Sh=new Pn(2e3,1e4);class Pt extends Ka{constructor(e,t,i,s,r){super(e,t,s,r),this.provider=i,this.authWindow=null,this.pollId=null,Pt.currentPopupAction&&Pt.currentPopupAction.cancel(),Pt.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return P(e,this.auth,"internal-error"),e}async onExecution(){Be(this.filter.length===1,"Popup operations only handle one event");const e=Ws();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(Re(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)==null?void 0:e.associatedEvent)||null}cancel(){this.reject(Re(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,Pt.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,i;if((i=(t=this.authWindow)==null?void 0:t.window)!=null&&i.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(Re(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,Sh.get())};e()}}Pt.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const kh="pendingRedirect",Kn=new Map;class Ph extends Ka{constructor(e,t,i=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,i),this.eventId=null}async execute(){let e=Kn.get(this.auth._key());if(!e){try{const i=await Ah(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(i)}catch(t){e=()=>Promise.reject(t)}Kn.set(this.auth._key(),e)}return this.bypassAuthState||Kn.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function Ah(n,e){const t=Oh(e),i=Rh(n);if(!await i._isAvailable())return!1;const s=await i._get(t)==="true";return await i._remove(t),s}function Nh(n,e){Kn.set(n._key(),e)}function Rh(n){return Fe(n._redirectPersistence)}function Oh(n){return Gn(kh,n.config.apiKey,n.name)}async function xh(n,e,t=!1){if(Ce(n.app))return Promise.reject(tt(n));const i=wt(n),s=wh(i,e),o=await new Ph(i,s,t).execute();return o&&!t&&(delete o.user._redirectEventId,await i._persistUserIfCurrent(o.user),await i._setRedirectUser(null,e)),o}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Dh=600*1e3;class Mh{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(i=>{this.isEventForConsumer(e,i)&&(t=!0,this.sendToConsumer(e,i),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!Lh(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var i;if(e.error&&!Ya(e)){const s=((i=e.error.code)==null?void 0:i.split("auth/")[1])||"internal-error";t.onError(Re(this.auth,s))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const i=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&i}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=Dh&&this.cachedEventUids.clear(),this.cachedEventUids.has(ro(e))}saveEventToCache(e){this.cachedEventUids.add(ro(e)),this.lastProcessedEventTime=Date.now()}}function ro(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function Ya({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function Lh(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return Ya(n);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Fh(n,e={}){return $e(n,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Uh=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,jh=/^https?/;async function Wh(n){if(n.config.emulator)return;const{authorizedDomains:e}=await Fh(n);for(const t of e)try{if(Bh(t))return}catch{}Ae(n,"unauthorized-domain")}function Bh(n){const e=rs(),{protocol:t,hostname:i}=new URL(e);if(n.startsWith("chrome-extension://")){const o=new URL(n);return o.hostname===""&&i===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&o.hostname===i}if(!jh.test(t))return!1;if(Uh.test(n))return i===n;const s=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+s+"|"+s+")$","i").test(i)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Vh=new Pn(3e4,6e4);function oo(){const n=Oe().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function $h(n){return new Promise((e,t)=>{var s,r,o;function i(){oo(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{oo(),t(Re(n,"network-request-failed"))},timeout:Vh.get()})}if((r=(s=Oe().gapi)==null?void 0:s.iframes)!=null&&r.Iframe)e(gapi.iframes.getContext());else if((o=Oe().gapi)!=null&&o.load)i();else{const a=Du("iframefcb");return Oe()[a]=()=>{gapi.load?i():t(Re(n,"network-request-failed"))},xa(`${xu()}?onload=${a}`).catch(c=>t(c))}}).catch(e=>{throw Yn=null,e})}let Yn=null;function Hh(n){return Yn=Yn||$h(n),Yn}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zh=new Pn(5e3,15e3),qh="__/auth/iframe",Gh="emulator/auth/iframe",Kh={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Yh=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Jh(n){const e=n.config;P(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?Ds(e,Gh):`https://${n.config.authDomain}/${qh}`,i={apiKey:e.apiKey,appName:n.name,v:qt},s=Yh.get(n.config.apiHost);s&&(i.eid=s);const r=n._getFrameworks();return r.length&&(i.fw=r.join(",")),`${t}?${zt(i).slice(1)}`}async function Qh(n){const e=await Hh(n),t=Oe().gapi;return P(t,n,"internal-error"),e.open({where:document.body,url:Jh(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:Kh,dontclear:!0},i=>new Promise(async(s,r)=>{await i.restyle({setHideOnLeave:!1});const o=Re(n,"network-request-failed"),a=Oe().setTimeout(()=>{r(o)},zh.get());function c(){Oe().clearTimeout(a),s(i)}i.ping(c).then(c,()=>{r(o)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Xh={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Zh=500,ep=600,tp="_blank",np="http://localhost";class ao{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function ip(n,e,t,i=Zh,s=ep){const r=Math.max((window.screen.availHeight-s)/2,0).toString(),o=Math.max((window.screen.availWidth-i)/2,0).toString();let a="";const c={...Xh,width:i.toString(),height:s.toString(),top:r,left:o},d=fe().toLowerCase();t&&(a=Sa(d)?tp:t),Ca(d)&&(e=e||np,c.scrollbars="yes");const u=Object.entries(c).reduce((p,[f,m])=>`${p}${f}=${m},`,"");if(Cu(d)&&a!=="_self")return sp(e||"",a),new ao(null);const h=window.open(e||"",a,u);P(h,n,"popup-blocked");try{h.focus()}catch{}return new ao(h)}function sp(n,e){const t=document.createElement("a");t.href=n,t.target=e;const i=document.createEvent("MouseEvent");i.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(i)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const rp="__/auth/handler",op="emulator/auth/handler",ap=encodeURIComponent("fac");async function co(n,e,t,i,s,r){P(n.config.authDomain,n,"auth-domain-config-required"),P(n.config.apiKey,n,"invalid-api-key");const o={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:i,v:qt,eventId:s};if(e instanceof La){e.setDefaultLanguage(n.languageCode),o.providerId=e.providerId||"",Xi(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[u,h]of Object.entries({}))o[u]=h}if(e instanceof An){const u=e.getScopes().filter(h=>h!=="");u.length>0&&(o.scopes=u.join(","))}n.tenantId&&(o.tid=n.tenantId);const a=o;for(const u of Object.keys(a))a[u]===void 0&&delete a[u];const c=await n._getAppCheckToken(),d=c?`#${ap}=${encodeURIComponent(c)}`:"";return`${cp(n)}?${zt(a).slice(1)}${d}`}function cp({config:n}){return n.emulator?Ds(n,op):`https://${n.authDomain}/${rp}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Hi="webStorageSupport";class lp{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=Va,this._completeRedirectFn=xh,this._overrideRedirectResult=Nh}async _openPopup(e,t,i,s){var o;Be((o=this.eventManagers[e._key()])==null?void 0:o.manager,"_initialize() not called before _openPopup()");const r=await co(e,t,i,rs(),s);return ip(e,r,Ws())}async _openRedirect(e,t,i,s){await this._originValidation(e);const r=await co(e,t,i,rs(),s);return hh(r),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:s,promise:r}=this.eventManagers[t];return s?Promise.resolve(s):(Be(r,"If manager is not set, promise should be"),r)}const i=this.initAndGetManager(e);return this.eventManagers[t]={promise:i},i.catch(()=>{delete this.eventManagers[t]}),i}async initAndGetManager(e){const t=await Qh(e),i=new Mh(e);return t.register("authEvent",s=>(P(s==null?void 0:s.authEvent,e,"invalid-auth-event"),{status:i.onEvent(s.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:i},this.iframes[e._key()]=t,i}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(Hi,{type:Hi},s=>{var o;const r=(o=s==null?void 0:s[0])==null?void 0:o[Hi];r!==void 0&&t(!!r),Ae(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=Wh(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Ra()||Ta()||Ls()}}const dp=lp;var lo="@firebase/auth",uo="1.13.11";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class up{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)==null?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(i=>{e((i==null?void 0:i.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){P(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function hp(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function pp(n){Mt(new _t("auth",(e,{options:t})=>{const i=e.getProvider("app").getImmediate(),s=e.getProvider("heartbeat"),r=e.getProvider("app-check-internal"),{apiKey:o,authDomain:a}=i.options;P(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});const c={apiKey:o,authDomain:a,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Oa(n)},d=new Nu(i,s,r,c);return ju(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,i)=>{e.getProvider("auth-internal").initialize()})),Mt(new _t("auth-internal",e=>{const t=wt(e.getProvider("auth").getImmediate());return(i=>new up(i))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),et(lo,uo,hp(n)),et(lo,uo,"esm2020")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function fp(){var n;return((n=document.getElementsByTagName("head"))==null?void 0:n[0])??document}function mp(n){return new Promise((e,t)=>{const i=document.createElement("script");try{iu(i,n)}catch(s){t(s);return}i.onload=e,i.onerror=s=>{const r=Re("internal-error");r.customData=s,t(r)},i.type="text/javascript",i.charset="UTF-8",fp().appendChild(i)})}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const gp=300,_p=sa("authIdTokenMaxAge")||gp;let ho=null;const vp=n=>async e=>{const t=e&&await e.getIdTokenResult(),i=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(i&&i>_p)return;const s=t==null?void 0:t.token;ho!==s&&(ho=s,await fetch(n,{method:s?"POST":"DELETE",headers:s?{Authorization:`Bearer ${s}`}:{}}))};function yp(n=ua()){const e=Rs(n,"auth");if(e.isInitialized())return e.getImmediate();const t=Uu(n,{popupRedirectResolver:dp,persistence:[Eh,lh,Va]}),i=sa("authTokenSyncURL");if(i&&typeof isSecureContext=="boolean"&&isSecureContext){const r=new URL(i,location.origin);if(location.origin===r.origin){const o=vp(r.toString());rh(t,o,()=>o(t.currentUser)),sh(t,a=>o(a))}}const s=na("auth");return s&&Wu(t,`http://${s}`),t}Ru({loadJS:mp,gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});pp("Browser");var po={};const fo="@firebase/database",mo="1.1.6";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Ja="";function bp(n){Ja=n}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ep{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,t){t==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),ie(t))}get(e){const t=this.domStorage_.getItem(this.prefixedName_(e));return t==null?null:pn(t)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wp{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,t){t==null?delete this.cache_[e]:this.cache_[e]=t}get(e){return De(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qa=function(n){try{if(typeof window<"u"&&typeof window[n]<"u"){const e=window[n];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new Ep(e)}}catch{}return new wp},ft=Qa("localStorage"),Ip=Qa("sessionStorage");/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ot=new As("@firebase/database"),Cp=(function(){let n=1;return function(){return n++}})(),Xa=function(n){const e=zl(n),t=new Bl;t.update(e);const i=t.digest();return Ss.encodeByteArray(i)},Rn=function(...n){let e="";for(let t=0;t<n.length;t++){const i=n[t];Array.isArray(i)||i&&typeof i=="object"&&typeof i.length=="number"?e+=Rn.apply(null,i):typeof i=="object"?e+=ie(i):e+=i,e+=" "}return e};let cn=null,go=!0;const Tp=function(n,e){v(!0,"Can't turn on custom loggers persistently."),Ot.logLevel=z.VERBOSE,cn=Ot.log.bind(Ot)},ce=function(...n){if(go===!0&&(go=!1,cn===null&&Ip.get("logging_enabled")===!0&&Tp()),cn){const e=Rn.apply(null,n);cn(e)}},On=function(n){return function(...e){ce(n,...e)}},cs=function(...n){const e="FIREBASE INTERNAL ERROR: "+Rn(...n);Ot.error(e)},Ve=function(...n){const e=`FIREBASE FATAL ERROR: ${Rn(...n)}`;throw Ot.error(e),new Error(e)},pe=function(...n){const e="FIREBASE WARNING: "+Rn(...n);Ot.warn(e)},Sp=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&pe("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},Vs=function(n){return typeof n=="number"&&(n!==n||n===Number.POSITIVE_INFINITY||n===Number.NEGATIVE_INFINITY)},kp=function(n){if(document.readyState==="complete")n();else{let e=!1;const t=function(){if(!document.body){setTimeout(t,Math.floor(10));return}e||(e=!0,n())};document.addEventListener?(document.addEventListener("DOMContentLoaded",t,!1),window.addEventListener("load",t,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&t()}),window.attachEvent("onload",t))}},Ft="[MIN_NAME]",yt="[MAX_NAME]",It=function(n,e){if(n===e)return 0;if(n===Ft||e===yt)return-1;if(e===Ft||n===yt)return 1;{const t=_o(n),i=_o(e);return t!==null?i!==null?t-i===0?n.length-e.length:t-i:-1:i!==null?1:n<e?-1:1}},Pp=function(n,e){return n===e?0:n<e?-1:1},Xt=function(n,e){if(e&&n in e)return e[n];throw new Error("Missing required key ("+n+") in object: "+ie(e))},$s=function(n){if(typeof n!="object"||n===null)return ie(n);const e=[];for(const i in n)e.push(i);e.sort();let t="{";for(let i=0;i<e.length;i++)i!==0&&(t+=","),t+=ie(e[i]),t+=":",t+=$s(n[e[i]]);return t+="}",t},Za=function(n,e){const t=n.length;if(t<=e)return[n];const i=[];for(let s=0;s<t;s+=e)s+e>t?i.push(n.substring(s,t)):i.push(n.substring(s,s+e));return i};function le(n,e){for(const t in n)n.hasOwnProperty(t)&&e(t,n[t])}const ec=function(n){v(!Vs(n),"Invalid JSON number");const e=11,t=52,i=(1<<e-1)-1;let s,r,o,a,c;n===0?(r=0,o=0,s=1/n===-1/0?1:0):(s=n<0,n=Math.abs(n),n>=Math.pow(2,1-i)?(a=Math.min(Math.floor(Math.log(n)/Math.LN2),i),r=a+i,o=Math.round(n*Math.pow(2,t-a)-Math.pow(2,t))):(r=0,o=Math.round(n/Math.pow(2,1-i-t))));const d=[];for(c=t;c;c-=1)d.push(o%2?1:0),o=Math.floor(o/2);for(c=e;c;c-=1)d.push(r%2?1:0),r=Math.floor(r/2);d.push(s?1:0),d.reverse();const u=d.join("");let h="";for(c=0;c<64;c+=8){let p=parseInt(u.substr(c,8),2).toString(16);p.length===1&&(p="0"+p),h=h+p}return h.toLowerCase()},Ap=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},Np=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function Rp(n,e){let t="Unknown Error";n==="too_big"?t="The data requested exceeds the maximum size that can be accessed with a single request.":n==="permission_denied"?t="Client doesn't have permission to access the desired data.":n==="unavailable"&&(t="The service is unavailable");const i=new Error(n+" at "+e._path.toString()+": "+t);return i.code=n.toUpperCase(),i}const Op=new RegExp("^-?(0*)\\d{1,10}$"),xp=-2147483648,Dp=2147483647,_o=function(n){if(Op.test(n)){const e=Number(n);if(e>=xp&&e<=Dp)return e}return null},Kt=function(n){try{n()}catch(e){setTimeout(()=>{const t=e.stack||"";throw pe("Exception was thrown by user callback.",t),e},Math.floor(0))}},Mp=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},ln=function(n,e){const t=setTimeout(n,e);return typeof t=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(t):typeof t=="object"&&t.unref&&t.unref(),t};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Lp{constructor(e,t){this.appCheckProvider=t,this.appName=e.name,Ce(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=t==null?void 0:t.getImmediate({optional:!0}),this.appCheck||t==null||t.get().then(i=>this.appCheck=i)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((t,i)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(t,i):t(null)},0)})}addTokenChangeListener(e){var t;(t=this.appCheckProvider)==null||t.get().then(i=>i.addTokenListener(e))}notifyForInvalidToken(){pe(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fp{constructor(e,t,i){this.appName_=e,this.firebaseOptions_=t,this.authProvider_=i,this.auth_=null,this.auth_=i.getImmediate({optional:!0}),this.auth_||i.onInit(s=>this.auth_=s)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(t=>t&&t.code==="auth/token-not-initialized"?(ce("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(t)):new Promise((t,i)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(t,i):t(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(t=>t.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(t=>t.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',pe(e)}}class Jn{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}}Jn.OWNER="owner";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Hs="5",tc="v",nc="s",ic="r",sc="f",rc=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,oc="ls",ac="p",ls="ac",cc="websocket",lc="long_polling";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dc{constructor(e,t,i,s,r=!1,o="",a=!1,c=!1,d=null){this.secure=t,this.namespace=i,this.webSocketOnly=s,this.nodeAdmin=r,this.persistenceKey=o,this.includeNamespaceInQueryParams=a,this.isUsingEmulator=c,this.emulatorOptions=d,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=ft.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&ft.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){const e=this.secure?"https://":"http://",t=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${t}`}}function Up(n){return n.host!==n.internalHost||n.isCustomHost()||n.includeNamespaceInQueryParams}function uc(n,e,t){v(typeof e=="string","typeof type must == string"),v(typeof t=="object","typeof params must == object");let i;if(e===cc)i=(n.secure?"wss://":"ws://")+n.internalHost+"/.ws?";else if(e===lc)i=(n.secure?"https://":"http://")+n.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);Up(n)&&(t.ns=n.namespace);const s=[];return le(t,(r,o)=>{s.push(r+"="+o)}),i+s.join("&")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class jp{constructor(){this.counters_={}}incrementCounter(e,t=1){De(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=t}get(){return Il(this.counters_)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zi={},qi={};function zs(n){const e=n.toString();return zi[e]||(zi[e]=new jp),zi[e]}function Wp(n,e){const t=n.toString();return qi[t]||(qi[t]=e()),qi[t]}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bp{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,t){this.closeAfterResponse=e,this.onClose=t,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,t){for(this.pendingResponses[e]=t;this.pendingResponses[this.currentResponseNum];){const i=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let s=0;s<i.length;++s)i[s]&&Kt(()=>{this.onMessage_(i[s])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const vo="start",Vp="close",$p="pLPCommand",Hp="pRTLPCB",hc="id",pc="pw",fc="ser",zp="cb",qp="seg",Gp="ts",Kp="d",Yp="dframe",mc=1870,gc=30,Jp=mc-gc,Qp=25e3,Xp=3e4;class At{constructor(e,t,i,s,r,o,a){this.connId=e,this.repoInfo=t,this.applicationId=i,this.appCheckToken=s,this.authToken=r,this.transportSessionId=o,this.lastSessionId=a,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=On(e),this.stats_=zs(t),this.urlFn=c=>(this.appCheckToken&&(c[ls]=this.appCheckToken),uc(t,lc,c))}open(e,t){this.curSegmentNum=0,this.onDisconnect_=t,this.myPacketOrderer=new Bp(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(Xp)),kp(()=>{if(this.isClosed_)return;this.scriptTagHolder=new qs((...r)=>{const[o,a,c,d,u]=r;if(this.incrementIncomingBytes_(r),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,o===vo)this.id=a,this.password=c;else if(o===Vp)a?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(a,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+o)},(...r)=>{const[o,a]=r;this.incrementIncomingBytes_(r),this.myPacketOrderer.handleResponse(o,a)},()=>{this.onClosed_()},this.urlFn);const i={};i[vo]="t",i[fc]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(i[zp]=this.scriptTagHolder.uniqueCallbackIdentifier),i[tc]=Hs,this.transportSessionId&&(i[nc]=this.transportSessionId),this.lastSessionId&&(i[oc]=this.lastSessionId),this.applicationId&&(i[ac]=this.applicationId),this.appCheckToken&&(i[ls]=this.appCheckToken),typeof location<"u"&&location.hostname&&rc.test(location.hostname)&&(i[ic]=sc);const s=this.urlFn(i);this.log_("Connecting via long-poll to "+s),this.scriptTagHolder.addTag(s,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){At.forceAllow_=!0}static forceDisallow(){At.forceDisallow_=!0}static isAvailable(){return At.forceAllow_?!0:!At.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!Ap()&&!Np()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){const t=ie(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const i=ea(t),s=Za(i,Jp);for(let r=0;r<s.length;r++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,s.length,s[r]),this.curSegmentNum++}addDisconnectPingFrame(e,t){this.myDisconnFrame=document.createElement("iframe");const i={};i[Yp]="t",i[hc]=e,i[pc]=t,this.myDisconnFrame.src=this.urlFn(i),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){const t=ie(e).length;this.bytesReceived+=t,this.stats_.incrementCounter("bytes_received",t)}}class qs{constructor(e,t,i,s){this.onDisconnect=i,this.urlFn=s,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0;{this.uniqueCallbackIdentifier=Cp(),window[$p+this.uniqueCallbackIdentifier]=e,window[Hp+this.uniqueCallbackIdentifier]=t,this.myIFrame=qs.createIFrame_();let r="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(r='<script>document.domain="'+document.domain+'";<\/script>');const o="<html><body>"+r+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(o),this.myIFrame.doc.close()}catch(a){ce("frame writing exception"),a.stack&&ce(a.stack),ce(a)}}}static createIFrame_(){const e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||ce("No IE domain setting required")}catch{const i=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+i+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));const e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,t){for(this.myID=e,this.myPW=t,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;const e={};e[hc]=this.myID,e[pc]=this.myPW,e[fc]=this.currentSerial;let t=this.urlFn(e),i="",s=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+gc+i.length<=mc;){const o=this.pendingSegs.shift();i=i+"&"+qp+s+"="+o.seg+"&"+Gp+s+"="+o.ts+"&"+Kp+s+"="+o.d,s++}return t=t+i,this.addLongPollTag_(t,this.currentSerial),!0}else return!1}enqueueSegment(e,t,i){this.pendingSegs.push({seg:e,ts:t,d:i}),this.alive&&this.newRequest_()}addLongPollTag_(e,t){this.outstandingRequests.add(t);const i=()=>{this.outstandingRequests.delete(t),this.newRequest_()},s=setTimeout(i,Math.floor(Qp)),r=()=>{clearTimeout(s),i()};this.addTag(e,r)}addTag(e,t){setTimeout(()=>{try{if(!this.sendNewPolls)return;const i=this.myIFrame.doc.createElement("script");i.type="text/javascript",i.async=!0,i.src=e,i.onload=i.onreadystatechange=function(){const s=i.readyState;(!s||s==="loaded"||s==="complete")&&(i.onload=i.onreadystatechange=null,i.parentNode&&i.parentNode.removeChild(i),t())},i.onerror=()=>{ce("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(i)}catch{}},Math.floor(1))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Zp=16384,ef=45e3;let ai=null;typeof MozWebSocket<"u"?ai=MozWebSocket:typeof WebSocket<"u"&&(ai=WebSocket);class Te{constructor(e,t,i,s,r,o,a){this.connId=e,this.applicationId=i,this.appCheckToken=s,this.authToken=r,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=On(this.connId),this.stats_=zs(t),this.connURL=Te.connectionURL_(t,o,a,s,i),this.nodeAdmin=t.nodeAdmin}static connectionURL_(e,t,i,s,r){const o={};return o[tc]=Hs,typeof location<"u"&&location.hostname&&rc.test(location.hostname)&&(o[ic]=sc),t&&(o[nc]=t),i&&(o[oc]=i),s&&(o[ls]=s),r&&(o[ac]=r),uc(e,cc,o)}open(e,t){this.onDisconnect=t,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,ft.set("previous_websocket_failure",!0);try{let i;Dl(),this.mySock=new ai(this.connURL,[],i)}catch(i){this.log_("Error instantiating WebSocket.");const s=i.message||i.data;s&&this.log_(s),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=i=>{this.handleIncomingFrame(i)},this.mySock.onerror=i=>{this.log_("WebSocket error.  Closing connection.");const s=i.message||i.data;s&&this.log_(s),this.onClosed_()}}start(){}static forceDisallow(){Te.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){const t=/Android ([0-9]{0,}\.[0-9]{0,})/,i=navigator.userAgent.match(t);i&&i.length>1&&parseFloat(i[1])<4.4&&(e=!0)}return!e&&ai!==null&&!Te.forceDisallow_}static previouslyFailed(){return ft.isInMemoryStorage||ft.get("previous_websocket_failure")===!0}markConnectionHealthy(){ft.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){const t=this.frames.join("");this.frames=null;const i=pn(t);this.onMessage(i)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(v(this.frames===null,"We already have a frame buffer"),e.length<=6){const t=Number(e);if(!isNaN(t))return this.handleNewFrameCount_(t),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;const t=e.data;if(this.bytesReceived+=t.length,this.stats_.incrementCounter("bytes_received",t.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(t);else{const i=this.extractFrameCount_(t);i!==null&&this.appendFrame_(i)}}send(e){this.resetKeepAlive();const t=ie(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const i=Za(t,Zp);i.length>1&&this.sendString_(String(i.length));for(let s=0;s<i.length;s++)this.sendString_(i[s])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(ef))}sendString_(e){try{this.mySock.send(e)}catch(t){this.log_("Exception thrown from WebSocket.send():",t.message||t.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}}Te.responsesRequiredToBeHealthy=2;Te.healthyTimeout=3e4;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _n{static get ALL_TRANSPORTS(){return[At,Te]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){const t=Te&&Te.isAvailable();let i=t&&!Te.previouslyFailed();if(e.webSocketOnly&&(t||pe("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),i=!0),i)this.transports_=[Te];else{const s=this.transports_=[];for(const r of _n.ALL_TRANSPORTS)r&&r.isAvailable()&&s.push(r);_n.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}}_n.globalTransportInitialized_=!1;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const tf=6e4,nf=5e3,sf=10*1024,rf=100*1024,Gi="t",yo="d",of="s",bo="r",af="e",Eo="o",wo="a",Io="n",Co="p",cf="h";class lf{constructor(e,t,i,s,r,o,a,c,d,u){this.id=e,this.repoInfo_=t,this.applicationId_=i,this.appCheckToken_=s,this.authToken_=r,this.onMessage_=o,this.onReady_=a,this.onDisconnect_=c,this.onKill_=d,this.lastSessionId=u,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=On("c:"+this.id+":"),this.transportManager_=new _n(t),this.log_("Connection created"),this.start_()}start_(){const e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.conn_),i=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(t,i)},Math.floor(0));const s=e.healthyTimeout||0;s>0&&(this.healthyTimeout_=ln(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>rf?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>sf?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(s)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return t=>{e===this.conn_?this.onConnectionLost_(t):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return t=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(t):e===this.secondaryConn_?this.onSecondaryMessageReceived_(t):this.log_("message on old connection"))}}sendRequest(e){const t={t:"d",d:e};this.sendData_(t)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(Gi in e){const t=e[Gi];t===wo?this.upgradeIfSecondaryHealthy_():t===bo?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):t===Eo&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){const t=Xt("t",e),i=Xt("d",e);if(t==="c")this.onSecondaryControl_(i);else if(t==="d")this.pendingDataMessages.push(i);else throw new Error("Unknown protocol layer: "+t)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:Co,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:wo,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:Io,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){const t=Xt("t",e),i=Xt("d",e);t==="c"?this.onControl_(i):t==="d"&&this.onDataMessage_(i)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){const t=Xt(Gi,e);if(yo in e){const i=e[yo];if(t===cf){const s={...i};this.repoInfo_.isUsingEmulator&&(s.h=this.repoInfo_.host),this.onHandshake_(s)}else if(t===Io){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let s=0;s<this.pendingDataMessages.length;++s)this.onDataMessage_(this.pendingDataMessages[s]);this.pendingDataMessages=[],this.tryCleanupConnection()}else t===of?this.onConnectionShutdown_(i):t===bo?this.onReset_(i):t===af?cs("Server Error: "+i):t===Eo?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):cs("Unknown control packet command: "+t)}}onHandshake_(e){const t=e.ts,i=e.v,s=e.h;this.sessionId=e.s,this.repoInfo_.host=s,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,t),Hs!==i&&pe("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){const e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.secondaryConn_),i=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(t,i),ln(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(tf))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,t){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(t,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):ln(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(nf))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:Co,d:{}}}))}onSecondaryConnectionLost_(){const e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(ft.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _c{put(e,t,i,s){}merge(e,t,i,s){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,t,i){}onDisconnectMerge(e,t,i){}onDisconnectCancel(e,t){}reportStats(e){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class vc{constructor(e){this.allowedEvents_=e,this.listeners_={},v(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...t){if(Array.isArray(this.listeners_[e])){const i=[...this.listeners_[e]];for(let s=0;s<i.length;s++)i[s].callback.apply(i[s].context,t)}}on(e,t,i){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:t,context:i});const s=this.getInitialEvent(e);s&&t.apply(i,s)}off(e,t,i){this.validateEventType_(e);const s=this.listeners_[e]||[];for(let r=0;r<s.length;r++)if(s[r].callback===t&&(!i||i===s[r].context)){s.splice(r,1);return}}validateEventType_(e){v(this.allowedEvents_.find(t=>t===e),"Unknown event: "+e)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ci extends vc{static getInstance(){return new ci}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!Ps()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return v(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const To=32,So=768;class q{constructor(e,t){if(t===void 0){this.pieces_=e.split("/");let i=0;for(let s=0;s<this.pieces_.length;s++)this.pieces_[s].length>0&&(this.pieces_[i]=this.pieces_[s],i++);this.pieces_.length=i,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=t}toString(){let e="";for(let t=this.pieceNum_;t<this.pieces_.length;t++)this.pieces_[t]!==""&&(e+="/"+this.pieces_[t]);return e||"/"}}function $(){return new q("")}function W(n){return n.pieceNum_>=n.pieces_.length?null:n.pieces_[n.pieceNum_]}function ot(n){return n.pieces_.length-n.pieceNum_}function J(n){let e=n.pieceNum_;return e<n.pieces_.length&&e++,new q(n.pieces_,e)}function Gs(n){return n.pieceNum_<n.pieces_.length?n.pieces_[n.pieces_.length-1]:null}function df(n){let e="";for(let t=n.pieceNum_;t<n.pieces_.length;t++)n.pieces_[t]!==""&&(e+="/"+encodeURIComponent(String(n.pieces_[t])));return e||"/"}function vn(n,e=0){return n.pieces_.slice(n.pieceNum_+e)}function yc(n){if(n.pieceNum_>=n.pieces_.length)return null;const e=[];for(let t=n.pieceNum_;t<n.pieces_.length-1;t++)e.push(n.pieces_[t]);return new q(e,0)}function X(n,e){const t=[];for(let i=n.pieceNum_;i<n.pieces_.length;i++)t.push(n.pieces_[i]);if(e instanceof q)for(let i=e.pieceNum_;i<e.pieces_.length;i++)t.push(e.pieces_[i]);else{const i=e.split("/");for(let s=0;s<i.length;s++)i[s].length>0&&t.push(i[s])}return new q(t,0)}function j(n){return n.pieceNum_>=n.pieces_.length}function he(n,e){const t=W(n),i=W(e);if(t===null)return e;if(t===i)return he(J(n),J(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+n+")")}function uf(n,e){const t=vn(n,0),i=vn(e,0);for(let s=0;s<t.length&&s<i.length;s++){const r=It(t[s],i[s]);if(r!==0)return r}return t.length===i.length?0:t.length<i.length?-1:1}function bc(n,e){if(ot(n)!==ot(e))return!1;for(let t=n.pieceNum_,i=e.pieceNum_;t<=n.pieces_.length;t++,i++)if(n.pieces_[t]!==e.pieces_[i])return!1;return!0}function Ee(n,e){let t=n.pieceNum_,i=e.pieceNum_;if(ot(n)>ot(e))return!1;for(;t<n.pieces_.length;){if(n.pieces_[t]!==e.pieces_[i])return!1;++t,++i}return!0}class hf{constructor(e,t){this.errorPrefix_=t,this.parts_=vn(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let i=0;i<this.parts_.length;i++)this.byteLength_+=wi(this.parts_[i]);Ec(this)}}function pf(n,e){n.parts_.length>0&&(n.byteLength_+=1),n.parts_.push(e),n.byteLength_+=wi(e),Ec(n)}function ff(n){const e=n.parts_.pop();n.byteLength_-=wi(e),n.parts_.length>0&&(n.byteLength_-=1)}function Ec(n){if(n.byteLength_>So)throw new Error(n.errorPrefix_+"has a key path longer than "+So+" bytes ("+n.byteLength_+").");if(n.parts_.length>To)throw new Error(n.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+To+") or object contains a cycle "+pt(n))}function pt(n){return n.parts_.length===0?"":"in property '"+n.parts_.join(".")+"'"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ks extends vc{static getInstance(){return new Ks}constructor(){super(["visible"]);let e,t;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(t="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(t="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(t="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(t="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,t&&document.addEventListener(t,()=>{const i=!document[e];i!==this.visible_&&(this.visible_=i,this.trigger("visible",i))},!1)}getInitialEvent(e){return v(e==="visible","Unknown event type: "+e),[this.visible_]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Zt=1e3,mf=300*1e3,ko=30*1e3,gf=1.3,_f=3e4,vf="server_kill",Po=3;class We extends _c{constructor(e,t,i,s,r,o,a,c){if(super(),this.repoInfo_=e,this.applicationId_=t,this.onDataUpdate_=i,this.onConnectStatus_=s,this.onServerInfoUpdate_=r,this.authTokenProvider_=o,this.appCheckTokenProvider_=a,this.authOverride_=c,this.id=We.nextPersistentConnectionId_++,this.log_=On("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=Zt,this.maxReconnectDelay_=mf,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,c)throw new Error("Auth override specified in options, but not supported on non Node.js platforms");Ks.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&ci.getInstance().on("online",this.onOnline_,this)}sendRequest(e,t,i){const s=++this.requestNumber_,r={r:s,a:e,b:t};this.log_(ie(r)),v(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(r),i&&(this.requestCBHash_[s]=i)}get(e){this.initConnection_();const t=new Ht,s={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:o=>{const a=o.d;o.s==="ok"?t.resolve(a):t.reject(a)}};this.outstandingGets_.push(s),this.outstandingGetCount_++;const r=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(r),t.promise}listen(e,t,i,s){this.initConnection_();const r=e._queryIdentifier,o=e._path.toString();this.log_("Listen called for "+o+" "+r),this.listens.has(o)||this.listens.set(o,new Map),v(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),v(!this.listens.get(o).has(r),"listen() called twice for same path/queryId.");const a={onComplete:s,hashFn:t,query:e,tag:i};this.listens.get(o).set(r,a),this.connected_&&this.sendListen_(a)}sendGet_(e){const t=this.outstandingGets_[e];this.sendRequest("g",t.request,i=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),t.onComplete&&t.onComplete(i)})}sendListen_(e){const t=e.query,i=t._path.toString(),s=t._queryIdentifier;this.log_("Listen on "+i+" for "+s);const r={p:i},o="q";e.tag&&(r.q=t._queryObject,r.t=e.tag),r.h=e.hashFn(),this.sendRequest(o,r,a=>{const c=a.d,d=a.s;We.warnOnListenWarnings_(c,t),(this.listens.get(i)&&this.listens.get(i).get(s))===e&&(this.log_("listen response",a),d!=="ok"&&this.removeListen_(i,s),e.onComplete&&e.onComplete(d,c))})}static warnOnListenWarnings_(e,t){if(e&&typeof e=="object"&&De(e,"w")){const i=Dt(e,"w");if(Array.isArray(i)&&~i.indexOf("no_index")){const s='".indexOn": "'+t._queryParams.getIndex().toString()+'"',r=t._path.toString();pe(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${s} at ${r} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||Wl(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=ko)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){const e=this.authToken_,t=jl(e)?"auth":"gauth",i={cred:e};this.authOverride_===null?i.noauth=!0:typeof this.authOverride_=="object"&&(i.authvar=this.authOverride_),this.sendRequest(t,i,s=>{const r=s.s,o=s.d||"error";this.authToken_===e&&(r==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(r,o))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{const t=e.s,i=e.d||"error";t==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(t,i)})}unlisten(e,t){const i=e._path.toString(),s=e._queryIdentifier;this.log_("Unlisten called for "+i+" "+s),v(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(i,s)&&this.connected_&&this.sendUnlisten_(i,s,e._queryObject,t)}sendUnlisten_(e,t,i,s){this.log_("Unlisten on "+e+" for "+t);const r={p:e},o="n";s&&(r.q=i,r.t=s),this.sendRequest(o,r)}onDisconnectPut(e,t,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,t,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:t,onComplete:i})}onDisconnectMerge(e,t,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,t,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:t,onComplete:i})}onDisconnectCancel(e,t){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,t):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:t})}sendOnDisconnect_(e,t,i,s){const r={p:t,d:i};this.log_("onDisconnect "+e,r),this.sendRequest(e,r,o=>{s&&setTimeout(()=>{s(o.s,o.d)},Math.floor(0))})}put(e,t,i,s){this.putInternal("p",e,t,i,s)}merge(e,t,i,s){this.putInternal("m",e,t,i,s)}putInternal(e,t,i,s,r){this.initConnection_();const o={p:t,d:i};r!==void 0&&(o.h=r),this.outstandingPuts_.push({action:e,request:o,onComplete:s}),this.outstandingPutCount_++;const a=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(a):this.log_("Buffering put: "+t)}sendPut_(e){const t=this.outstandingPuts_[e].action,i=this.outstandingPuts_[e].request,s=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(t,i,r=>{this.log_(t+" response",r),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),s&&s(r.s,r.d)})}reportStats(e){if(this.connected_){const t={c:e};this.log_("reportStats",t),this.sendRequest("s",t,i=>{if(i.s!=="ok"){const r=i.d;this.log_("reportStats","Error sending stats: "+r)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+ie(e));const t=e.r,i=this.requestCBHash_[t];i&&(delete this.requestCBHash_[t],i(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,t){this.log_("handleServerMessage",e,t),e==="d"?this.onDataUpdate_(t.p,t.d,!1,t.t):e==="m"?this.onDataUpdate_(t.p,t.d,!0,t.t):e==="c"?this.onListenRevoked_(t.p,t.q):e==="ac"?this.onAuthRevoked_(t.s,t.d):e==="apc"?this.onAppCheckRevoked_(t.s,t.d):e==="sd"?this.onSecurityDebugPacket_(t):cs("Unrecognized action received from server: "+ie(e)+`
Are you using the latest client?`)}onReady_(e,t){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=t,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){v(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=Zt,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=Zt,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>_f&&(this.reconnectDelay_=Zt),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());const e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_);let t=Math.max(0,this.reconnectDelay_-e);t=Math.random()*t,this.log_("Trying to reconnect in "+t+"ms"),this.scheduleConnect_(t),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*gf)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;const e=this.onDataMessage_.bind(this),t=this.onReady_.bind(this),i=this.onRealtimeDisconnect_.bind(this),s=this.id+":"+We.nextConnectionId_++,r=this.lastSessionId;let o=!1,a=null;const c=function(){a?a.close():(o=!0,i())},d=function(h){v(a,"sendRequest call when we're not connected not allowed."),a.sendRequest(h)};this.realtime_={close:c,sendRequest:d};const u=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{const[h,p]=await Promise.all([this.authTokenProvider_.getToken(u),this.appCheckTokenProvider_.getToken(u)]);o?ce("getToken() completed but was canceled"):(ce("getToken() completed. Creating connection."),this.authToken_=h&&h.accessToken,this.appCheckToken_=p&&p.token,a=new lf(s,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,t,i,f=>{pe(f+" ("+this.repoInfo_.toString()+")"),this.interrupt(vf)},r))}catch(h){this.log_("Failed to get token: "+h),o||(this.repoInfo_.nodeAdmin&&pe(h),c())}}}interrupt(e){ce("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){ce("Resuming connection for reason: "+e),delete this.interruptReasons_[e],Xi(this.interruptReasons_)&&(this.reconnectDelay_=Zt,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){const t=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:t})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){const t=this.outstandingPuts_[e];t&&"h"in t.request&&t.queued&&(t.onComplete&&t.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,t){let i;t?i=t.map(r=>$s(r)).join("$"):i="default";const s=this.removeListen_(e,i);s&&s.onComplete&&s.onComplete("permission_denied")}removeListen_(e,t){const i=new q(e).toString();let s;if(this.listens.has(i)){const r=this.listens.get(i);s=r.get(t),r.delete(t),r.size===0&&this.listens.delete(i)}else s=void 0;return s}onAuthRevoked_(e,t){ce("Auth token revoked: "+e+"/"+t),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=Po&&(this.reconnectDelay_=ko,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,t){ce("App check token revoked: "+e+"/"+t),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=Po&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(const e of this.listens.values())for(const t of e.values())this.sendListen_(t);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){const e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){const e={};let t="js";e["sdk."+t+"."+Ja.replace(/\./g,"-")]=1,Ps()?e["framework.cordova"]=1:ra()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){const e=ci.getInstance().currentlyOnline();return Xi(this.interruptReasons_)&&e}}We.nextPersistentConnectionId_=0;We.nextConnectionId_=0;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class U{constructor(e,t){this.name=e,this.node=t}static Wrap(e,t){return new U(e,t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pi{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,t){const i=new U(Ft,e),s=new U(Ft,t);return this.compare(i,s)!==0}minPost(){return U.MIN}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Bn;class wc extends Pi{static get __EMPTY_NODE(){return Bn}static set __EMPTY_NODE(e){Bn=e}compare(e,t){return It(e.name,t.name)}isDefinedOn(e){throw $t("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,t){return!1}minPost(){return U.MIN}maxPost(){return new U(yt,Bn)}makePost(e,t){return v(typeof e=="string","KeyIndex indexValue must always be a string."),new U(e,Bn)}toString(){return".key"}}const xt=new wc;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vn{constructor(e,t,i,s,r=null){this.isReverse_=s,this.resultGenerator_=r,this.nodeStack_=[];let o=1;for(;!e.isEmpty();)if(e=e,o=t?i(e.key,t):1,s&&(o*=-1),o<0)this.isReverse_?e=e.left:e=e.right;else if(o===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),t;if(this.resultGenerator_?t=this.resultGenerator_(e.key,e.value):t={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return t}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;const e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}}class ae{constructor(e,t,i,s,r){this.key=e,this.value=t,this.color=i??ae.RED,this.left=s??ve.EMPTY_NODE,this.right=r??ve.EMPTY_NODE}copy(e,t,i,s,r){return new ae(e??this.key,t??this.value,i??this.color,s??this.left,r??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,t,i){let s=this;const r=i(e,s.key);return r<0?s=s.copy(null,null,null,s.left.insert(e,t,i),null):r===0?s=s.copy(null,t,null,null,null):s=s.copy(null,null,null,null,s.right.insert(e,t,i)),s.fixUp_()}removeMin_(){if(this.left.isEmpty())return ve.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,t){let i,s;if(i=this,t(e,i.key)<0)!i.left.isEmpty()&&!i.left.isRed_()&&!i.left.left.isRed_()&&(i=i.moveRedLeft_()),i=i.copy(null,null,null,i.left.remove(e,t),null);else{if(i.left.isRed_()&&(i=i.rotateRight_()),!i.right.isEmpty()&&!i.right.isRed_()&&!i.right.left.isRed_()&&(i=i.moveRedRight_()),t(e,i.key)===0){if(i.right.isEmpty())return ve.EMPTY_NODE;s=i.right.min_(),i=i.copy(s.key,s.value,null,null,i.right.removeMin_())}i=i.copy(null,null,null,null,i.right.remove(e,t))}return i.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){const e=this.copy(null,null,ae.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){const e=this.copy(null,null,ae.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){const e=this.left.copy(null,null,!this.left.color,null,null),t=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,t)}checkMaxDepth_(){const e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");const e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}}ae.RED=!0;ae.BLACK=!1;class yf{copy(e,t,i,s,r){return this}insert(e,t,i){return new ae(e,t,null)}remove(e,t){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}}class ve{constructor(e,t=ve.EMPTY_NODE){this.comparator_=e,this.root_=t}insert(e,t){return new ve(this.comparator_,this.root_.insert(e,t,this.comparator_).copy(null,null,ae.BLACK,null,null))}remove(e){return new ve(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,ae.BLACK,null,null))}get(e){let t,i=this.root_;for(;!i.isEmpty();){if(t=this.comparator_(e,i.key),t===0)return i.value;t<0?i=i.left:t>0&&(i=i.right)}return null}getPredecessorKey(e){let t,i=this.root_,s=null;for(;!i.isEmpty();)if(t=this.comparator_(e,i.key),t===0){if(i.left.isEmpty())return s?s.key:null;for(i=i.left;!i.right.isEmpty();)i=i.right;return i.key}else t<0?i=i.left:t>0&&(s=i,i=i.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new Vn(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,t){return new Vn(this.root_,e,this.comparator_,!1,t)}getReverseIteratorFrom(e,t){return new Vn(this.root_,e,this.comparator_,!0,t)}getReverseIterator(e){return new Vn(this.root_,null,this.comparator_,!0,e)}}ve.EMPTY_NODE=new yf;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function bf(n,e){return It(n.name,e.name)}function Ys(n,e){return It(n,e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let ds;function Ef(n){ds=n}const Ic=function(n){return typeof n=="number"?"number:"+ec(n):"string:"+n},Cc=function(n){if(n.isLeafNode()){const e=n.val();v(typeof e=="string"||typeof e=="number"||typeof e=="object"&&De(e,".sv"),"Priority must be a string or number.")}else v(n===ds||n.isEmpty(),"priority of unexpected type.");v(n===ds||n.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Ao;class oe{static set __childrenNodeConstructor(e){Ao=e}static get __childrenNodeConstructor(){return Ao}constructor(e,t=oe.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=t,this.lazyHash_=null,v(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),Cc(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new oe(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:oe.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return j(e)?this:W(e)===".priority"?this.priorityNode_:oe.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,t){return null}updateImmediateChild(e,t){return e===".priority"?this.updatePriority(t):t.isEmpty()&&e!==".priority"?this:oe.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,t).updatePriority(this.priorityNode_)}updateChild(e,t){const i=W(e);return i===null?t:t.isEmpty()&&i!==".priority"?this:(v(i!==".priority"||ot(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(i,oe.__childrenNodeConstructor.EMPTY_NODE.updateChild(J(e),t)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,t){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+Ic(this.priorityNode_.val())+":");const t=typeof this.value_;e+=t+":",t==="number"?e+=ec(this.value_):e+=this.value_,this.lazyHash_=Xa(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===oe.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof oe.__childrenNodeConstructor?-1:(v(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){const t=typeof e.value_,i=typeof this.value_,s=oe.VALUE_TYPE_ORDER.indexOf(t),r=oe.VALUE_TYPE_ORDER.indexOf(i);return v(s>=0,"Unknown leaf type: "+t),v(r>=0,"Unknown leaf type: "+i),s===r?i==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:r-s}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){const t=e;return this.value_===t.value_&&this.priorityNode_.equals(t.priorityNode_)}else return!1}}oe.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Tc,Sc;function wf(n){Tc=n}function If(n){Sc=n}class Cf extends Pi{compare(e,t){const i=e.node.getPriority(),s=t.node.getPriority(),r=i.compareTo(s);return r===0?It(e.name,t.name):r}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,t){return!e.getPriority().equals(t.getPriority())}minPost(){return U.MIN}maxPost(){return new U(yt,new oe("[PRIORITY-POST]",Sc))}makePost(e,t){const i=Tc(e);return new U(t,new oe("[PRIORITY-POST]",i))}toString(){return".priority"}}const Z=new Cf;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Tf=Math.log(2);class Sf{constructor(e){const t=r=>parseInt(Math.log(r)/Tf,10),i=r=>parseInt(Array(r+1).join("1"),2);this.count=t(e+1),this.current_=this.count-1;const s=i(this.count);this.bits_=e+1&s}nextBitIsOne(){const e=!(this.bits_&1<<this.current_);return this.current_--,e}}const li=function(n,e,t,i){n.sort(e);const s=function(c,d){const u=d-c;let h,p;if(u===0)return null;if(u===1)return h=n[c],p=t?t(h):h,new ae(p,h.node,ae.BLACK,null,null);{const f=parseInt(u/2,10)+c,m=s(c,f),E=s(f+1,d);return h=n[f],p=t?t(h):h,new ae(p,h.node,ae.BLACK,m,E)}},r=function(c){let d=null,u=null,h=n.length;const p=function(m,E){const T=h-m,x=h;h-=m;const V=s(T+1,x),S=n[T],N=t?t(S):S;f(new ae(N,S.node,E,null,V))},f=function(m){d?(d.left=m,d=m):(u=m,d=m)};for(let m=0;m<c.count;++m){const E=c.nextBitIsOne(),T=Math.pow(2,c.count-(m+1));E?p(T,ae.BLACK):(p(T,ae.BLACK),p(T,ae.RED))}return u},o=new Sf(n.length),a=r(o);return new ve(i||e,a)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Ki;const St={};class Ue{static get Default(){return v(St&&Z,"ChildrenNode.ts has not been loaded"),Ki=Ki||new Ue({".priority":St},{".priority":Z}),Ki}constructor(e,t){this.indexes_=e,this.indexSet_=t}get(e){const t=Dt(this.indexes_,e);if(!t)throw new Error("No index defined for "+e);return t instanceof ve?t:null}hasIndex(e){return De(this.indexSet_,e.toString())}addIndex(e,t){v(e!==xt,"KeyIndex always exists and isn't meant to be added to the IndexMap.");const i=[];let s=!1;const r=t.getIterator(U.Wrap);let o=r.getNext();for(;o;)s=s||e.isDefinedOn(o.node),i.push(o),o=r.getNext();let a;s?a=li(i,e.getCompare()):a=St;const c=e.toString(),d={...this.indexSet_};d[c]=e;const u={...this.indexes_};return u[c]=a,new Ue(u,d)}addToIndexes(e,t){const i=Zn(this.indexes_,(s,r)=>{const o=Dt(this.indexSet_,r);if(v(o,"Missing index implementation for "+r),s===St)if(o.isDefinedOn(e.node)){const a=[],c=t.getIterator(U.Wrap);let d=c.getNext();for(;d;)d.name!==e.name&&a.push(d),d=c.getNext();return a.push(e),li(a,o.getCompare())}else return St;else{const a=t.get(e.name);let c=s;return a&&(c=c.remove(new U(e.name,a))),c.insert(e,e.node)}});return new Ue(i,this.indexSet_)}removeFromIndexes(e,t){const i=Zn(this.indexes_,s=>{if(s===St)return s;{const r=t.get(e.name);return r?s.remove(new U(e.name,r)):s}});return new Ue(i,this.indexSet_)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let en;class A{static get EMPTY_NODE(){return en||(en=new A(new ve(Ys),null,Ue.Default))}constructor(e,t,i){this.children_=e,this.priorityNode_=t,this.indexMap_=i,this.lazyHash_=null,this.priorityNode_&&Cc(this.priorityNode_),this.children_.isEmpty()&&v(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||en}updatePriority(e){return this.children_.isEmpty()?this:new A(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{const t=this.children_.get(e);return t===null?en:t}}getChild(e){const t=W(e);return t===null?this:this.getImmediateChild(t).getChild(J(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,t){if(v(t,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(t);{const i=new U(e,t);let s,r;t.isEmpty()?(s=this.children_.remove(e),r=this.indexMap_.removeFromIndexes(i,this.children_)):(s=this.children_.insert(e,t),r=this.indexMap_.addToIndexes(i,this.children_));const o=s.isEmpty()?en:this.priorityNode_;return new A(s,o,r)}}updateChild(e,t){const i=W(e);if(i===null)return t;{v(W(e)!==".priority"||ot(e)===1,".priority must be the last token in a path");const s=this.getImmediateChild(i).updateChild(J(e),t);return this.updateImmediateChild(i,s)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;const t={};let i=0,s=0,r=!0;if(this.forEachChild(Z,(o,a)=>{t[o]=a.val(e),i++,r&&A.INTEGER_REGEXP_.test(o)?s=Math.max(s,Number(o)):r=!1}),!e&&r&&s<2*i){const o=[];for(const a in t)o[a]=t[a];return o}else return e&&!this.getPriority().isEmpty()&&(t[".priority"]=this.getPriority().val()),t}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+Ic(this.getPriority().val())+":"),this.forEachChild(Z,(t,i)=>{const s=i.hash();s!==""&&(e+=":"+t+":"+s)}),this.lazyHash_=e===""?"":Xa(e)}return this.lazyHash_}getPredecessorChildName(e,t,i){const s=this.resolveIndex_(i);if(s){const r=s.getPredecessorKey(new U(e,t));return r?r.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){const t=this.resolveIndex_(e);if(t){const i=t.minKey();return i&&i.name}else return this.children_.minKey()}getFirstChild(e){const t=this.getFirstChildName(e);return t?new U(t,this.children_.get(t)):null}getLastChildName(e){const t=this.resolveIndex_(e);if(t){const i=t.maxKey();return i&&i.name}else return this.children_.maxKey()}getLastChild(e){const t=this.getLastChildName(e);return t?new U(t,this.children_.get(t)):null}forEachChild(e,t){const i=this.resolveIndex_(e);return i?i.inorderTraversal(s=>t(s.name,s.node)):this.children_.inorderTraversal(t)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,t){const i=this.resolveIndex_(t);if(i)return i.getIteratorFrom(e,s=>s);{const s=this.children_.getIteratorFrom(e.name,U.Wrap);let r=s.peek();for(;r!=null&&t.compare(r,e)<0;)s.getNext(),r=s.peek();return s}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,t){const i=this.resolveIndex_(t);if(i)return i.getReverseIteratorFrom(e,s=>s);{const s=this.children_.getReverseIteratorFrom(e.name,U.Wrap);let r=s.peek();for(;r!=null&&t.compare(r,e)>0;)s.getNext(),r=s.peek();return s}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===xn?-1:0}withIndex(e){if(e===xt||this.indexMap_.hasIndex(e))return this;{const t=this.indexMap_.addIndex(e,this.children_);return new A(this.children_,this.priorityNode_,t)}}isIndexed(e){return e===xt||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{const t=e;if(this.getPriority().equals(t.getPriority()))if(this.children_.count()===t.children_.count()){const i=this.getIterator(Z),s=t.getIterator(Z);let r=i.getNext(),o=s.getNext();for(;r&&o;){if(r.name!==o.name||!r.node.equals(o.node))return!1;r=i.getNext(),o=s.getNext()}return r===null&&o===null}else return!1;else return!1}}resolveIndex_(e){return e===xt?null:this.indexMap_.get(e.toString())}}A.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;class kf extends A{constructor(){super(new ve(Ys),A.EMPTY_NODE,Ue.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return A.EMPTY_NODE}isEmpty(){return!1}}const xn=new kf;Object.defineProperties(U,{MIN:{value:new U(Ft,A.EMPTY_NODE)},MAX:{value:new U(yt,xn)}});wc.__EMPTY_NODE=A.EMPTY_NODE;oe.__childrenNodeConstructor=A;Ef(xn);If(xn);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Pf=!0;function ne(n,e=null){if(n===null)return A.EMPTY_NODE;if(typeof n=="object"&&".priority"in n&&(e=n[".priority"]),v(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof n=="object"&&".value"in n&&n[".value"]!==null&&(n=n[".value"]),typeof n!="object"||".sv"in n){const t=n;return new oe(t,ne(e))}if(!(n instanceof Array)&&Pf){const t=[];let i=!1;if(le(n,(o,a)=>{if(o.substring(0,1)!=="."){const c=ne(a);c.isEmpty()||(i=i||!c.getPriority().isEmpty(),t.push(new U(o,c)))}}),t.length===0)return A.EMPTY_NODE;const r=li(t,bf,o=>o.name,Ys);if(i){const o=li(t,Z.getCompare());return new A(r,ne(e),new Ue({".priority":o},{".priority":Z}))}else return new A(r,ne(e),Ue.Default)}else{let t=A.EMPTY_NODE;return le(n,(i,s)=>{if(De(n,i)&&i.substring(0,1)!=="."){const r=ne(s);(r.isLeafNode()||!r.isEmpty())&&(t=t.updateImmediateChild(i,r))}}),t.updatePriority(ne(e))}}wf(ne);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Af extends Pi{constructor(e){super(),this.indexPath_=e,v(!j(e)&&W(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,t){const i=this.extractChild(e.node),s=this.extractChild(t.node),r=i.compareTo(s);return r===0?It(e.name,t.name):r}makePost(e,t){const i=ne(e),s=A.EMPTY_NODE.updateChild(this.indexPath_,i);return new U(t,s)}maxPost(){const e=A.EMPTY_NODE.updateChild(this.indexPath_,xn);return new U(yt,e)}toString(){return vn(this.indexPath_,0).join("/")}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nf extends Pi{compare(e,t){const i=e.node.compareTo(t.node);return i===0?It(e.name,t.name):i}isDefinedOn(e){return!0}indexedValueChanged(e,t){return!e.equals(t)}minPost(){return U.MIN}maxPost(){return U.MAX}makePost(e,t){const i=ne(e);return new U(t,i)}toString(){return".value"}}const Rf=new Nf;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function kc(n){return{type:"value",snapshotNode:n}}function Ut(n,e){return{type:"child_added",snapshotNode:e,childName:n}}function yn(n,e){return{type:"child_removed",snapshotNode:e,childName:n}}function bn(n,e,t){return{type:"child_changed",snapshotNode:e,childName:n,oldSnap:t}}function Of(n,e){return{type:"child_moved",snapshotNode:e,childName:n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Js{constructor(e){this.index_=e}updateChild(e,t,i,s,r,o){v(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");const a=e.getImmediateChild(t);return a.getChild(s).equals(i.getChild(s))&&a.isEmpty()===i.isEmpty()||(o!=null&&(i.isEmpty()?e.hasChild(t)?o.trackChildChange(yn(t,a)):v(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):a.isEmpty()?o.trackChildChange(Ut(t,i)):o.trackChildChange(bn(t,i,a))),e.isLeafNode()&&i.isEmpty())?e:e.updateImmediateChild(t,i).withIndex(this.index_)}updateFullNode(e,t,i){return i!=null&&(e.isLeafNode()||e.forEachChild(Z,(s,r)=>{t.hasChild(s)||i.trackChildChange(yn(s,r))}),t.isLeafNode()||t.forEachChild(Z,(s,r)=>{if(e.hasChild(s)){const o=e.getImmediateChild(s);o.equals(r)||i.trackChildChange(bn(s,r,o))}else i.trackChildChange(Ut(s,r))})),t.withIndex(this.index_)}updatePriority(e,t){return e.isEmpty()?A.EMPTY_NODE:e.updatePriority(t)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class En{constructor(e){this.indexedFilter_=new Js(e.getIndex()),this.index_=e.getIndex(),this.startPost_=En.getStartPost_(e),this.endPost_=En.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){const t=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,i=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return t&&i}updateChild(e,t,i,s,r,o){return this.matches(new U(t,i))||(i=A.EMPTY_NODE),this.indexedFilter_.updateChild(e,t,i,s,r,o)}updateFullNode(e,t,i){t.isLeafNode()&&(t=A.EMPTY_NODE);let s=t.withIndex(this.index_);s=s.updatePriority(A.EMPTY_NODE);const r=this;return t.forEachChild(Z,(o,a)=>{r.matches(new U(o,a))||(s=s.updateImmediateChild(o,A.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,s,i)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){const t=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),t)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){const t=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),t)}else return e.getIndex().maxPost()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class xf{constructor(e){this.withinDirectionalStart=t=>this.reverse_?this.withinEndPost(t):this.withinStartPost(t),this.withinDirectionalEnd=t=>this.reverse_?this.withinStartPost(t):this.withinEndPost(t),this.withinStartPost=t=>{const i=this.index_.compare(this.rangedFilter_.getStartPost(),t);return this.startIsInclusive_?i<=0:i<0},this.withinEndPost=t=>{const i=this.index_.compare(t,this.rangedFilter_.getEndPost());return this.endIsInclusive_?i<=0:i<0},this.rangedFilter_=new En(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,t,i,s,r,o){return this.rangedFilter_.matches(new U(t,i))||(i=A.EMPTY_NODE),e.getImmediateChild(t).equals(i)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,t,i,s,r,o):this.fullLimitUpdateChild_(e,t,i,r,o)}updateFullNode(e,t,i){let s;if(t.isLeafNode()||t.isEmpty())s=A.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<t.numChildren()&&t.isIndexed(this.index_)){s=A.EMPTY_NODE.withIndex(this.index_);let r;this.reverse_?r=t.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):r=t.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let o=0;for(;r.hasNext()&&o<this.limit_;){const a=r.getNext();if(this.withinDirectionalStart(a))if(this.withinDirectionalEnd(a))s=s.updateImmediateChild(a.name,a.node),o++;else break;else continue}}else{s=t.withIndex(this.index_),s=s.updatePriority(A.EMPTY_NODE);let r;this.reverse_?r=s.getReverseIterator(this.index_):r=s.getIterator(this.index_);let o=0;for(;r.hasNext();){const a=r.getNext();o<this.limit_&&this.withinDirectionalStart(a)&&this.withinDirectionalEnd(a)?o++:s=s.updateImmediateChild(a.name,A.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,s,i)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,t,i,s,r){let o;if(this.reverse_){const h=this.index_.getCompare();o=(p,f)=>h(f,p)}else o=this.index_.getCompare();const a=e;v(a.numChildren()===this.limit_,"");const c=new U(t,i),d=this.reverse_?a.getFirstChild(this.index_):a.getLastChild(this.index_),u=this.rangedFilter_.matches(c);if(a.hasChild(t)){const h=a.getImmediateChild(t);let p=s.getChildAfterChild(this.index_,d,this.reverse_);for(;p!=null&&(p.name===t||a.hasChild(p.name));)p=s.getChildAfterChild(this.index_,p,this.reverse_);const f=p==null?1:o(p,c);if(u&&!i.isEmpty()&&f>=0)return r!=null&&r.trackChildChange(bn(t,i,h)),a.updateImmediateChild(t,i);{r!=null&&r.trackChildChange(yn(t,h));const E=a.updateImmediateChild(t,A.EMPTY_NODE);return p!=null&&this.rangedFilter_.matches(p)?(r!=null&&r.trackChildChange(Ut(p.name,p.node)),E.updateImmediateChild(p.name,p.node)):E}}else return i.isEmpty()?e:u&&o(d,c)>=0?(r!=null&&(r.trackChildChange(yn(d.name,d.node)),r.trackChildChange(Ut(t,i))),a.updateImmediateChild(t,i).updateImmediateChild(d.name,A.EMPTY_NODE)):e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Qs{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=Z}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return v(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return v(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:Ft}hasEnd(){return this.endSet_}getIndexEndValue(){return v(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return v(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:yt}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return v(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===Z}copy(){const e=new Qs;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}}function Df(n){return n.loadsAllData()?new Js(n.getIndex()):n.hasLimit()?new xf(n):new En(n)}function No(n){const e={};if(n.isDefault())return e;let t;if(n.index_===Z?t="$priority":n.index_===Rf?t="$value":n.index_===xt?t="$key":(v(n.index_ instanceof Af,"Unrecognized index type!"),t=n.index_.toString()),e.orderBy=ie(t),n.startSet_){const i=n.startAfterSet_?"startAfter":"startAt";e[i]=ie(n.indexStartValue_),n.startNameSet_&&(e[i]+=","+ie(n.indexStartName_))}if(n.endSet_){const i=n.endBeforeSet_?"endBefore":"endAt";e[i]=ie(n.indexEndValue_),n.endNameSet_&&(e[i]+=","+ie(n.indexEndName_))}return n.limitSet_&&(n.isViewFromLeft()?e.limitToFirst=n.limit_:e.limitToLast=n.limit_),e}function Ro(n){const e={};if(n.startSet_&&(e.sp=n.indexStartValue_,n.startNameSet_&&(e.sn=n.indexStartName_),e.sin=!n.startAfterSet_),n.endSet_&&(e.ep=n.indexEndValue_,n.endNameSet_&&(e.en=n.indexEndName_),e.ein=!n.endBeforeSet_),n.limitSet_){e.l=n.limit_;let t=n.viewFrom_;t===""&&(n.isViewFromLeft()?t="l":t="r"),e.vf=t}return n.index_!==Z&&(e.i=n.index_.toString()),e}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class di extends _c{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,t){return t!==void 0?"tag$"+t:(v(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,t,i,s){super(),this.repoInfo_=e,this.onDataUpdate_=t,this.authTokenProvider_=i,this.appCheckTokenProvider_=s,this.log_=On("p:rest:"),this.listens_={}}listen(e,t,i,s){const r=e._path.toString();this.log_("Listen called for "+r+" "+e._queryIdentifier);const o=di.getListenId_(e,i),a={};this.listens_[o]=a;const c=No(e._queryParams);this.restRequest_(r+".json",c,(d,u)=>{let h=u;if(d===404&&(h=null,d=null),d===null&&this.onDataUpdate_(r,h,!1,i),Dt(this.listens_,o)===a){let p;d?d===401?p="permission_denied":p="rest_error:"+d:p="ok",s(p,null)}})}unlisten(e,t){const i=di.getListenId_(e,t);delete this.listens_[i]}get(e){const t=No(e._queryParams),i=e._path.toString(),s=new Ht;return this.restRequest_(i+".json",t,(r,o)=>{let a=o;r===404&&(a=null,r=null),r===null?(this.onDataUpdate_(i,a,!1,null),s.resolve(a)):s.reject(new Error(a))}),s.promise}refreshAuthToken(e){}restRequest_(e,t={},i){return t.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([s,r])=>{s&&s.accessToken&&(t.auth=s.accessToken),r&&r.token&&(t.ac=r.token);const o=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+zt(t);this.log_("Sending REST request for "+o);const a=new XMLHttpRequest;a.onreadystatechange=()=>{if(i&&a.readyState===4){this.log_("REST Response for "+o+" received. status:",a.status,"response:",a.responseText);let c=null;if(a.status>=200&&a.status<300){try{c=pn(a.responseText)}catch{pe("Failed to parse JSON response for "+o+": "+a.responseText)}i(null,c)}else a.status!==401&&a.status!==404&&pe("Got unsuccessful REST response for "+o+" Status: "+a.status),i(a.status);i=null}},a.open("GET",o,!0),a.send()})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mf{constructor(){this.rootNode_=A.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,t){this.rootNode_=this.rootNode_.updateChild(e,t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ui(){return{value:null,children:new Map}}function Pc(n,e,t){if(j(e))n.value=t,n.children.clear();else if(n.value!==null)n.value=n.value.updateChild(e,t);else{const i=W(e);n.children.has(i)||n.children.set(i,ui());const s=n.children.get(i);e=J(e),Pc(s,e,t)}}function us(n,e,t){n.value!==null?t(e,n.value):Lf(n,(i,s)=>{const r=new q(e.toString()+"/"+i);us(s,r,t)})}function Lf(n,e){n.children.forEach((t,i)=>{e(i,t)})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ff{constructor(e){this.collection_=e,this.last_=null}get(){const e=this.collection_.get(),t={...e};return this.last_&&le(this.last_,(i,s)=>{t[i]=t[i]-s}),this.last_=e,t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Oo=10*1e3,Uf=30*1e3,jf=300*1e3;class Wf{constructor(e,t){this.server_=t,this.statsToReport_={},this.statsListener_=new Ff(e);const i=Oo+(Uf-Oo)*Math.random();ln(this.reportStats_.bind(this),Math.floor(i))}reportStats_(){const e=this.statsListener_.get(),t={};let i=!1;le(e,(s,r)=>{r>0&&De(this.statsToReport_,s)&&(t[s]=r,i=!0)}),i&&this.server_.reportStats(t),ln(this.reportStats_.bind(this),Math.floor(Math.random()*2*jf))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ke;(function(n){n[n.OVERWRITE=0]="OVERWRITE",n[n.MERGE=1]="MERGE",n[n.ACK_USER_WRITE=2]="ACK_USER_WRITE",n[n.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(ke||(ke={}));function Xs(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function Zs(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function er(n){return{fromUser:!1,fromServer:!0,queryId:n,tagged:!0}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hi{constructor(e,t,i){this.path=e,this.affectedTree=t,this.revert=i,this.type=ke.ACK_USER_WRITE,this.source=Xs()}operationForChild(e){if(j(this.path)){if(this.affectedTree.value!=null)return v(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{const t=this.affectedTree.subtree(new q(e));return new hi($(),t,this.revert)}}else return v(W(this.path)===e,"operationForChild called for unrelated child."),new hi(J(this.path),this.affectedTree,this.revert)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wn{constructor(e,t){this.source=e,this.path=t,this.type=ke.LISTEN_COMPLETE}operationForChild(e){return j(this.path)?new wn(this.source,$()):new wn(this.source,J(this.path))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bt{constructor(e,t,i){this.source=e,this.path=t,this.snap=i,this.type=ke.OVERWRITE}operationForChild(e){return j(this.path)?new bt(this.source,$(),this.snap.getImmediateChild(e)):new bt(this.source,J(this.path),this.snap)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class jt{constructor(e,t,i){this.source=e,this.path=t,this.children=i,this.type=ke.MERGE}operationForChild(e){if(j(this.path)){const t=this.children.subtree(new q(e));return t.isEmpty()?null:t.value?new bt(this.source,$(),t.value):new jt(this.source,$(),t)}else return v(W(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new jt(this.source,J(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class at{constructor(e,t,i){this.node_=e,this.fullyInitialized_=t,this.filtered_=i}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if(j(e))return this.isFullyInitialized()&&!this.filtered_;const t=W(e);return this.isCompleteForChild(t)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bf{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}}function Vf(n,e,t,i){const s=[],r=[];return e.forEach(o=>{o.type==="child_changed"&&n.index_.indexedValueChanged(o.oldSnap,o.snapshotNode)&&r.push(Of(o.childName,o.snapshotNode))}),tn(n,s,"child_removed",e,i,t),tn(n,s,"child_added",e,i,t),tn(n,s,"child_moved",r,i,t),tn(n,s,"child_changed",e,i,t),tn(n,s,"value",e,i,t),s}function tn(n,e,t,i,s,r){const o=i.filter(a=>a.type===t);o.sort((a,c)=>Hf(n,a,c)),o.forEach(a=>{const c=$f(n,a,r);s.forEach(d=>{d.respondsTo(a.type)&&e.push(d.createEvent(c,n.query_))})})}function $f(n,e,t){return e.type==="value"||e.type==="child_removed"||(e.prevName=t.getPredecessorChildName(e.childName,e.snapshotNode,n.index_)),e}function Hf(n,e,t){if(e.childName==null||t.childName==null)throw $t("Should only compare child_ events.");const i=new U(e.childName,e.snapshotNode),s=new U(t.childName,t.snapshotNode);return n.index_.compare(i,s)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ai(n,e){return{eventCache:n,serverCache:e}}function dn(n,e,t,i){return Ai(new at(e,t,i),n.serverCache)}function Ac(n,e,t,i){return Ai(n.eventCache,new at(e,t,i))}function pi(n){return n.eventCache.isFullyInitialized()?n.eventCache.getNode():null}function Et(n){return n.serverCache.isFullyInitialized()?n.serverCache.getNode():null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Yi;const zf=()=>(Yi||(Yi=new ve(Pp)),Yi);class K{static fromObject(e){let t=new K(null);return le(e,(i,s)=>{t=t.set(new q(i),s)}),t}constructor(e,t=zf()){this.value=e,this.children=t}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,t){if(this.value!=null&&t(this.value))return{path:$(),value:this.value};if(j(e))return null;{const i=W(e),s=this.children.get(i);if(s!==null){const r=s.findRootMostMatchingPathAndValue(J(e),t);return r!=null?{path:X(new q(i),r.path),value:r.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(j(e))return this;{const t=W(e),i=this.children.get(t);return i!==null?i.subtree(J(e)):new K(null)}}set(e,t){if(j(e))return new K(t,this.children);{const i=W(e),r=(this.children.get(i)||new K(null)).set(J(e),t),o=this.children.insert(i,r);return new K(this.value,o)}}remove(e){if(j(e))return this.children.isEmpty()?new K(null):new K(null,this.children);{const t=W(e),i=this.children.get(t);if(i){const s=i.remove(J(e));let r;return s.isEmpty()?r=this.children.remove(t):r=this.children.insert(t,s),this.value===null&&r.isEmpty()?new K(null):new K(this.value,r)}else return this}}get(e){if(j(e))return this.value;{const t=W(e),i=this.children.get(t);return i?i.get(J(e)):null}}setTree(e,t){if(j(e))return t;{const i=W(e),r=(this.children.get(i)||new K(null)).setTree(J(e),t);let o;return r.isEmpty()?o=this.children.remove(i):o=this.children.insert(i,r),new K(this.value,o)}}fold(e){return this.fold_($(),e)}fold_(e,t){const i={};return this.children.inorderTraversal((s,r)=>{i[s]=r.fold_(X(e,s),t)}),t(e,this.value,i)}findOnPath(e,t){return this.findOnPath_(e,$(),t)}findOnPath_(e,t,i){const s=this.value?i(t,this.value):!1;if(s)return s;if(j(e))return null;{const r=W(e),o=this.children.get(r);return o?o.findOnPath_(J(e),X(t,r),i):null}}foreachOnPath(e,t){return this.foreachOnPath_(e,$(),t)}foreachOnPath_(e,t,i){if(j(e))return this;{this.value&&i(t,this.value);const s=W(e),r=this.children.get(s);return r?r.foreachOnPath_(J(e),X(t,s),i):new K(null)}}foreach(e){this.foreach_($(),e)}foreach_(e,t){this.children.inorderTraversal((i,s)=>{s.foreach_(X(e,i),t)}),this.value&&t(e,this.value)}foreachChild(e){this.children.inorderTraversal((t,i)=>{i.value&&e(t,i.value)})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pe{constructor(e){this.writeTree_=e}static empty(){return new Pe(new K(null))}}function un(n,e,t){if(j(e))return new Pe(new K(t));{const i=n.writeTree_.findRootMostValueAndPath(e);if(i!=null){const s=i.path;let r=i.value;const o=he(s,e);return r=r.updateChild(o,t),new Pe(n.writeTree_.set(s,r))}else{const s=new K(t),r=n.writeTree_.setTree(e,s);return new Pe(r)}}}function hs(n,e,t){let i=n;return le(t,(s,r)=>{i=un(i,X(e,s),r)}),i}function xo(n,e){if(j(e))return Pe.empty();{const t=n.writeTree_.setTree(e,new K(null));return new Pe(t)}}function ps(n,e){return Ct(n,e)!=null}function Ct(n,e){const t=n.writeTree_.findRootMostValueAndPath(e);return t!=null?n.writeTree_.get(t.path).getChild(he(t.path,e)):null}function Do(n){const e=[],t=n.writeTree_.value;return t!=null?t.isLeafNode()||t.forEachChild(Z,(i,s)=>{e.push(new U(i,s))}):n.writeTree_.children.inorderTraversal((i,s)=>{s.value!=null&&e.push(new U(i,s.value))}),e}function nt(n,e){if(j(e))return n;{const t=Ct(n,e);return t!=null?new Pe(new K(t)):new Pe(n.writeTree_.subtree(e))}}function fs(n){return n.writeTree_.isEmpty()}function Wt(n,e){return Nc($(),n.writeTree_,e)}function Nc(n,e,t){if(e.value!=null)return t.updateChild(n,e.value);{let i=null;return e.children.inorderTraversal((s,r)=>{s===".priority"?(v(r.value!==null,"Priority writes must always be leaf nodes"),i=r.value):t=Nc(X(n,s),r,t)}),!t.getChild(n).isEmpty()&&i!==null&&(t=t.updateChild(X(n,".priority"),i)),t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ni(n,e){return Dc(e,n)}function qf(n,e,t,i,s){v(i>n.lastWriteId,"Stacking an older write on top of newer ones"),s===void 0&&(s=!0),n.allWrites.push({path:e,snap:t,writeId:i,visible:s}),s&&(n.visibleWrites=un(n.visibleWrites,e,t)),n.lastWriteId=i}function Gf(n,e,t,i){v(i>n.lastWriteId,"Stacking an older merge on top of newer ones"),n.allWrites.push({path:e,children:t,writeId:i,visible:!0}),n.visibleWrites=hs(n.visibleWrites,e,t),n.lastWriteId=i}function Kf(n,e){for(let t=0;t<n.allWrites.length;t++){const i=n.allWrites[t];if(i.writeId===e)return i}return null}function Yf(n,e){const t=n.allWrites.findIndex(a=>a.writeId===e);v(t>=0,"removeWrite called with nonexistent writeId.");const i=n.allWrites[t];n.allWrites.splice(t,1);let s=i.visible,r=!1,o=n.allWrites.length-1;for(;s&&o>=0;){const a=n.allWrites[o];a.visible&&(o>=t&&Jf(a,i.path)?s=!1:Ee(i.path,a.path)&&(r=!0)),o--}if(s){if(r)return Qf(n),!0;if(i.snap)n.visibleWrites=xo(n.visibleWrites,i.path);else{const a=i.children;le(a,c=>{n.visibleWrites=xo(n.visibleWrites,X(i.path,c))})}return!0}else return!1}function Jf(n,e){if(n.snap)return Ee(n.path,e);for(const t in n.children)if(n.children.hasOwnProperty(t)&&Ee(X(n.path,t),e))return!0;return!1}function Qf(n){n.visibleWrites=Rc(n.allWrites,Xf,$()),n.allWrites.length>0?n.lastWriteId=n.allWrites[n.allWrites.length-1].writeId:n.lastWriteId=-1}function Xf(n){return n.visible}function Rc(n,e,t){let i=Pe.empty();for(let s=0;s<n.length;++s){const r=n[s];if(e(r)){const o=r.path;let a;if(r.snap)Ee(t,o)?(a=he(t,o),i=un(i,a,r.snap)):Ee(o,t)&&(a=he(o,t),i=un(i,$(),r.snap.getChild(a)));else if(r.children){if(Ee(t,o))a=he(t,o),i=hs(i,a,r.children);else if(Ee(o,t))if(a=he(o,t),j(a))i=hs(i,$(),r.children);else{const c=Dt(r.children,W(a));if(c){const d=c.getChild(J(a));i=un(i,$(),d)}}}else throw $t("WriteRecord should have .snap or .children")}}return i}function Oc(n,e,t,i,s){if(!i&&!s){const r=Ct(n.visibleWrites,e);if(r!=null)return r;{const o=nt(n.visibleWrites,e);if(fs(o))return t;if(t==null&&!ps(o,$()))return null;{const a=t||A.EMPTY_NODE;return Wt(o,a)}}}else{const r=nt(n.visibleWrites,e);if(!s&&fs(r))return t;if(!s&&t==null&&!ps(r,$()))return null;{const o=function(d){return(d.visible||s)&&(!i||!~i.indexOf(d.writeId))&&(Ee(d.path,e)||Ee(e,d.path))},a=Rc(n.allWrites,o,e),c=t||A.EMPTY_NODE;return Wt(a,c)}}}function Zf(n,e,t){let i=A.EMPTY_NODE;const s=Ct(n.visibleWrites,e);if(s)return s.isLeafNode()||s.forEachChild(Z,(r,o)=>{i=i.updateImmediateChild(r,o)}),i;if(t){const r=nt(n.visibleWrites,e);return t.forEachChild(Z,(o,a)=>{const c=Wt(nt(r,new q(o)),a);i=i.updateImmediateChild(o,c)}),Do(r).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}else{const r=nt(n.visibleWrites,e);return Do(r).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}}function em(n,e,t,i,s){v(i||s,"Either existingEventSnap or existingServerSnap must exist");const r=X(e,t);if(ps(n.visibleWrites,r))return null;{const o=nt(n.visibleWrites,r);return fs(o)?s.getChild(t):Wt(o,s.getChild(t))}}function tm(n,e,t,i){const s=X(e,t),r=Ct(n.visibleWrites,s);if(r!=null)return r;if(i.isCompleteForChild(t)){const o=nt(n.visibleWrites,s);return Wt(o,i.getNode().getImmediateChild(t))}else return null}function nm(n,e){return Ct(n.visibleWrites,e)}function im(n,e,t,i,s,r,o){let a;const c=nt(n.visibleWrites,e),d=Ct(c,$());if(d!=null)a=d;else if(t!=null)a=Wt(c,t);else return[];if(a=a.withIndex(o),!a.isEmpty()&&!a.isLeafNode()){const u=[],h=o.getCompare(),p=r?a.getReverseIteratorFrom(i,o):a.getIteratorFrom(i,o);let f=p.getNext();for(;f&&u.length<s;)h(f,i)!==0&&u.push(f),f=p.getNext();return u}else return[]}function sm(){return{visibleWrites:Pe.empty(),allWrites:[],lastWriteId:-1}}function fi(n,e,t,i){return Oc(n.writeTree,n.treePath,e,t,i)}function tr(n,e){return Zf(n.writeTree,n.treePath,e)}function Mo(n,e,t,i){return em(n.writeTree,n.treePath,e,t,i)}function mi(n,e){return nm(n.writeTree,X(n.treePath,e))}function rm(n,e,t,i,s,r){return im(n.writeTree,n.treePath,e,t,i,s,r)}function nr(n,e,t){return tm(n.writeTree,n.treePath,e,t)}function xc(n,e){return Dc(X(n.treePath,e),n.writeTree)}function Dc(n,e){return{treePath:n,writeTree:e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class om{constructor(){this.changeMap=new Map}trackChildChange(e){const t=e.type,i=e.childName;v(t==="child_added"||t==="child_changed"||t==="child_removed","Only child changes supported for tracking"),v(i!==".priority","Only non-priority child changes can be tracked.");const s=this.changeMap.get(i);if(s){const r=s.type;if(t==="child_added"&&r==="child_removed")this.changeMap.set(i,bn(i,e.snapshotNode,s.snapshotNode));else if(t==="child_removed"&&r==="child_added")this.changeMap.delete(i);else if(t==="child_removed"&&r==="child_changed")this.changeMap.set(i,yn(i,s.oldSnap));else if(t==="child_changed"&&r==="child_added")this.changeMap.set(i,Ut(i,e.snapshotNode));else if(t==="child_changed"&&r==="child_changed")this.changeMap.set(i,bn(i,e.snapshotNode,s.oldSnap));else throw $t("Illegal combination of changes: "+e+" occurred after "+s)}else this.changeMap.set(i,e)}getChanges(){return Array.from(this.changeMap.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class am{getCompleteChild(e){return null}getChildAfterChild(e,t,i){return null}}const Mc=new am;class ir{constructor(e,t,i=null){this.writes_=e,this.viewCache_=t,this.optCompleteServerCache_=i}getCompleteChild(e){const t=this.viewCache_.eventCache;if(t.isCompleteForChild(e))return t.getNode().getImmediateChild(e);{const i=this.optCompleteServerCache_!=null?new at(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return nr(this.writes_,e,i)}}getChildAfterChild(e,t,i){const s=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:Et(this.viewCache_),r=rm(this.writes_,s,t,1,i,e);return r.length===0?null:r[0]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function cm(n){return{filter:n}}function lm(n,e){v(e.eventCache.getNode().isIndexed(n.filter.getIndex()),"Event snap not indexed"),v(e.serverCache.getNode().isIndexed(n.filter.getIndex()),"Server snap not indexed")}function dm(n,e,t,i,s){const r=new om;let o,a;if(t.type===ke.OVERWRITE){const d=t;d.source.fromUser?o=ms(n,e,d.path,d.snap,i,s,r):(v(d.source.fromServer,"Unknown source."),a=d.source.tagged||e.serverCache.isFiltered()&&!j(d.path),o=gi(n,e,d.path,d.snap,i,s,a,r))}else if(t.type===ke.MERGE){const d=t;d.source.fromUser?o=hm(n,e,d.path,d.children,i,s,r):(v(d.source.fromServer,"Unknown source."),a=d.source.tagged||e.serverCache.isFiltered(),o=gs(n,e,d.path,d.children,i,s,a,r))}else if(t.type===ke.ACK_USER_WRITE){const d=t;d.revert?o=mm(n,e,d.path,i,s,r):o=pm(n,e,d.path,d.affectedTree,i,s,r)}else if(t.type===ke.LISTEN_COMPLETE)o=fm(n,e,t.path,i,r);else throw $t("Unknown operation type: "+t.type);const c=r.getChanges();return um(e,o,c),{viewCache:o,changes:c}}function um(n,e,t){const i=e.eventCache;if(i.isFullyInitialized()){const s=i.getNode().isLeafNode()||i.getNode().isEmpty(),r=pi(n);(t.length>0||!n.eventCache.isFullyInitialized()||s&&!i.getNode().equals(r)||!i.getNode().getPriority().equals(r.getPriority()))&&t.push(kc(pi(e)))}}function Lc(n,e,t,i,s,r){const o=e.eventCache;if(mi(i,t)!=null)return e;{let a,c;if(j(t))if(v(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){const d=Et(e),u=d instanceof A?d:A.EMPTY_NODE,h=tr(i,u);a=n.filter.updateFullNode(e.eventCache.getNode(),h,r)}else{const d=fi(i,Et(e));a=n.filter.updateFullNode(e.eventCache.getNode(),d,r)}else{const d=W(t);if(d===".priority"){v(ot(t)===1,"Can't have a priority with additional path components");const u=o.getNode();c=e.serverCache.getNode();const h=Mo(i,t,u,c);h!=null?a=n.filter.updatePriority(u,h):a=o.getNode()}else{const u=J(t);let h;if(o.isCompleteForChild(d)){c=e.serverCache.getNode();const p=Mo(i,t,o.getNode(),c);p!=null?h=o.getNode().getImmediateChild(d).updateChild(u,p):h=o.getNode().getImmediateChild(d)}else h=nr(i,d,e.serverCache);h!=null?a=n.filter.updateChild(o.getNode(),d,h,u,s,r):a=o.getNode()}}return dn(e,a,o.isFullyInitialized()||j(t),n.filter.filtersNodes())}}function gi(n,e,t,i,s,r,o,a){const c=e.serverCache;let d;const u=o?n.filter:n.filter.getIndexedFilter();if(j(t))d=u.updateFullNode(c.getNode(),i,null);else if(u.filtersNodes()&&!c.isFiltered()){const f=c.getNode().updateChild(t,i);d=u.updateFullNode(c.getNode(),f,null)}else{const f=W(t);if(!c.isCompleteForPath(t)&&ot(t)>1)return e;const m=J(t),T=c.getNode().getImmediateChild(f).updateChild(m,i);f===".priority"?d=u.updatePriority(c.getNode(),T):d=u.updateChild(c.getNode(),f,T,m,Mc,null)}const h=Ac(e,d,c.isFullyInitialized()||j(t),u.filtersNodes()),p=new ir(s,h,r);return Lc(n,h,t,s,p,a)}function ms(n,e,t,i,s,r,o){const a=e.eventCache;let c,d;const u=new ir(s,e,r);if(j(t))d=n.filter.updateFullNode(e.eventCache.getNode(),i,o),c=dn(e,d,!0,n.filter.filtersNodes());else{const h=W(t);if(h===".priority")d=n.filter.updatePriority(e.eventCache.getNode(),i),c=dn(e,d,a.isFullyInitialized(),a.isFiltered());else{const p=J(t),f=a.getNode().getImmediateChild(h);let m;if(j(p))m=i;else{const E=u.getCompleteChild(h);E!=null?Gs(p)===".priority"&&E.getChild(yc(p)).isEmpty()?m=E:m=E.updateChild(p,i):m=A.EMPTY_NODE}if(f.equals(m))c=e;else{const E=n.filter.updateChild(a.getNode(),h,m,p,u,o);c=dn(e,E,a.isFullyInitialized(),n.filter.filtersNodes())}}}return c}function Lo(n,e){return n.eventCache.isCompleteForChild(e)}function hm(n,e,t,i,s,r,o){let a=e;return i.foreach((c,d)=>{const u=X(t,c);Lo(e,W(u))&&(a=ms(n,a,u,d,s,r,o))}),i.foreach((c,d)=>{const u=X(t,c);Lo(e,W(u))||(a=ms(n,a,u,d,s,r,o))}),a}function Fo(n,e,t){return t.foreach((i,s)=>{e=e.updateChild(i,s)}),e}function gs(n,e,t,i,s,r,o,a){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let c=e,d;j(t)?d=i:d=new K(null).setTree(t,i);const u=e.serverCache.getNode();return d.children.inorderTraversal((h,p)=>{if(u.hasChild(h)){const f=e.serverCache.getNode().getImmediateChild(h),m=Fo(n,f,p);c=gi(n,c,new q(h),m,s,r,o,a)}}),d.children.inorderTraversal((h,p)=>{const f=!e.serverCache.isCompleteForChild(h)&&p.value===null;if(!u.hasChild(h)&&!f){const m=e.serverCache.getNode().getImmediateChild(h),E=Fo(n,m,p);c=gi(n,c,new q(h),E,s,r,o,a)}}),c}function pm(n,e,t,i,s,r,o){if(mi(s,t)!=null)return e;const a=e.serverCache.isFiltered(),c=e.serverCache;if(i.value!=null){if(j(t)&&c.isFullyInitialized()||c.isCompleteForPath(t))return gi(n,e,t,c.getNode().getChild(t),s,r,a,o);if(j(t)){let d=new K(null);return c.getNode().forEachChild(xt,(u,h)=>{d=d.set(new q(u),h)}),gs(n,e,t,d,s,r,a,o)}else return e}else{let d=new K(null);return i.foreach((u,h)=>{const p=X(t,u);c.isCompleteForPath(p)&&(d=d.set(u,c.getNode().getChild(p)))}),gs(n,e,t,d,s,r,a,o)}}function fm(n,e,t,i,s){const r=e.serverCache,o=Ac(e,r.getNode(),r.isFullyInitialized()||j(t),r.isFiltered());return Lc(n,o,t,i,Mc,s)}function mm(n,e,t,i,s,r){let o;if(mi(i,t)!=null)return e;{const a=new ir(i,e,s),c=e.eventCache.getNode();let d;if(j(t)||W(t)===".priority"){let u;if(e.serverCache.isFullyInitialized())u=fi(i,Et(e));else{const h=e.serverCache.getNode();v(h instanceof A,"serverChildren would be complete if leaf node"),u=tr(i,h)}u=u,d=n.filter.updateFullNode(c,u,r)}else{const u=W(t);let h=nr(i,u,e.serverCache);h==null&&e.serverCache.isCompleteForChild(u)&&(h=c.getImmediateChild(u)),h!=null?d=n.filter.updateChild(c,u,h,J(t),a,r):e.eventCache.getNode().hasChild(u)?d=n.filter.updateChild(c,u,A.EMPTY_NODE,J(t),a,r):d=c,d.isEmpty()&&e.serverCache.isFullyInitialized()&&(o=fi(i,Et(e)),o.isLeafNode()&&(d=n.filter.updateFullNode(d,o,r)))}return o=e.serverCache.isFullyInitialized()||mi(i,$())!=null,dn(e,d,o,n.filter.filtersNodes())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gm{constructor(e,t){this.query_=e,this.eventRegistrations_=[];const i=this.query_._queryParams,s=new Js(i.getIndex()),r=Df(i);this.processor_=cm(r);const o=t.serverCache,a=t.eventCache,c=s.updateFullNode(A.EMPTY_NODE,o.getNode(),null),d=r.updateFullNode(A.EMPTY_NODE,a.getNode(),null),u=new at(c,o.isFullyInitialized(),s.filtersNodes()),h=new at(d,a.isFullyInitialized(),r.filtersNodes());this.viewCache_=Ai(h,u),this.eventGenerator_=new Bf(this.query_)}get query(){return this.query_}}function _m(n){return n.viewCache_.serverCache.getNode()}function vm(n){return pi(n.viewCache_)}function ym(n,e){const t=Et(n.viewCache_);return t&&(n.query._queryParams.loadsAllData()||!j(e)&&!t.getImmediateChild(W(e)).isEmpty())?t.getChild(e):null}function Uo(n){return n.eventRegistrations_.length===0}function bm(n,e){n.eventRegistrations_.push(e)}function jo(n,e,t){const i=[];if(t){v(e==null,"A cancel should cancel all event registrations.");const s=n.query._path;n.eventRegistrations_.forEach(r=>{const o=r.createCancelEvent(t,s);o&&i.push(o)})}if(e){let s=[];for(let r=0;r<n.eventRegistrations_.length;++r){const o=n.eventRegistrations_[r];if(!o.matches(e))s.push(o);else if(e.hasAnyCallback()){s=s.concat(n.eventRegistrations_.slice(r+1));break}}n.eventRegistrations_=s}else n.eventRegistrations_=[];return i}function Wo(n,e,t,i){e.type===ke.MERGE&&e.source.queryId!==null&&(v(Et(n.viewCache_),"We should always have a full cache before handling merges"),v(pi(n.viewCache_),"Missing event cache, even though we have a server cache"));const s=n.viewCache_,r=dm(n.processor_,s,e,t,i);return lm(n.processor_,r.viewCache),v(r.viewCache.serverCache.isFullyInitialized()||!s.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),n.viewCache_=r.viewCache,Fc(n,r.changes,r.viewCache.eventCache.getNode(),null)}function Em(n,e){const t=n.viewCache_.eventCache,i=[];return t.getNode().isLeafNode()||t.getNode().forEachChild(Z,(r,o)=>{i.push(Ut(r,o))}),t.isFullyInitialized()&&i.push(kc(t.getNode())),Fc(n,i,t.getNode(),e)}function Fc(n,e,t,i){const s=i?[i]:n.eventRegistrations_;return Vf(n.eventGenerator_,e,t,s)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let _i;class Uc{constructor(){this.views=new Map}}function wm(n){v(!_i,"__referenceConstructor has already been defined"),_i=n}function Im(){return v(_i,"Reference.ts has not been loaded"),_i}function Cm(n){return n.views.size===0}function sr(n,e,t,i){const s=e.source.queryId;if(s!==null){const r=n.views.get(s);return v(r!=null,"SyncTree gave us an op for an invalid query."),Wo(r,e,t,i)}else{let r=[];for(const o of n.views.values())r=r.concat(Wo(o,e,t,i));return r}}function jc(n,e,t,i,s){const r=e._queryIdentifier,o=n.views.get(r);if(!o){let a=fi(t,s?i:null),c=!1;a?c=!0:i instanceof A?(a=tr(t,i),c=!1):(a=A.EMPTY_NODE,c=!1);const d=Ai(new at(a,c,!1),new at(i,s,!1));return new gm(e,d)}return o}function Tm(n,e,t,i,s,r){const o=jc(n,e,i,s,r);return n.views.has(e._queryIdentifier)||n.views.set(e._queryIdentifier,o),bm(o,t),Em(o,t)}function Sm(n,e,t,i){const s=e._queryIdentifier,r=[];let o=[];const a=ct(n);if(s==="default")for(const[c,d]of n.views.entries())o=o.concat(jo(d,t,i)),Uo(d)&&(n.views.delete(c),d.query._queryParams.loadsAllData()||r.push(d.query));else{const c=n.views.get(s);c&&(o=o.concat(jo(c,t,i)),Uo(c)&&(n.views.delete(s),c.query._queryParams.loadsAllData()||r.push(c.query)))}return a&&!ct(n)&&r.push(new(Im())(e._repo,e._path)),{removed:r,events:o}}function Wc(n){const e=[];for(const t of n.views.values())t.query._queryParams.loadsAllData()||e.push(t);return e}function it(n,e){let t=null;for(const i of n.views.values())t=t||ym(i,e);return t}function Bc(n,e){if(e._queryParams.loadsAllData())return Ri(n);{const i=e._queryIdentifier;return n.views.get(i)}}function Vc(n,e){return Bc(n,e)!=null}function ct(n){return Ri(n)!=null}function Ri(n){for(const e of n.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let vi;function km(n){v(!vi,"__referenceConstructor has already been defined"),vi=n}function Pm(){return v(vi,"Reference.ts has not been loaded"),vi}let Am=1;class Bo{constructor(e){this.listenProvider_=e,this.syncPointTree_=new K(null),this.pendingWriteTree_=sm(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}}function $c(n,e,t,i,s){return qf(n.pendingWriteTree_,e,t,i,s),s?Yt(n,new bt(Xs(),e,t)):[]}function Nm(n,e,t,i){Gf(n.pendingWriteTree_,e,t,i);const s=K.fromObject(t);return Yt(n,new jt(Xs(),e,s))}function Qe(n,e,t=!1){const i=Kf(n.pendingWriteTree_,e);if(Yf(n.pendingWriteTree_,e)){let r=new K(null);return i.snap!=null?r=r.set($(),!0):le(i.children,o=>{r=r.set(new q(o),!0)}),Yt(n,new hi(i.path,r,t))}else return[]}function Dn(n,e,t){return Yt(n,new bt(Zs(),e,t))}function Rm(n,e,t){const i=K.fromObject(t);return Yt(n,new jt(Zs(),e,i))}function Om(n,e){return Yt(n,new wn(Zs(),e))}function xm(n,e,t){const i=or(n,t);if(i){const s=ar(i),r=s.path,o=s.queryId,a=he(r,e),c=new wn(er(o),a);return cr(n,r,c)}else return[]}function Hc(n,e,t,i,s=!1){const r=e._path,o=n.syncPointTree_.get(r);let a=[];if(o&&(e._queryIdentifier==="default"||Vc(o,e))){const c=Sm(o,e,t,i);Cm(o)&&(n.syncPointTree_=n.syncPointTree_.remove(r));const d=c.removed;if(a=c.events,!s){const u=d.findIndex(p=>p._queryParams.loadsAllData())!==-1,h=n.syncPointTree_.findOnPath(r,(p,f)=>ct(f));if(u&&!h){const p=n.syncPointTree_.subtree(r);if(!p.isEmpty()){const f=Fm(p);for(let m=0;m<f.length;++m){const E=f[m],T=E.query,x=Kc(n,E);n.listenProvider_.startListening(hn(T),In(n,T),x.hashFn,x.onComplete)}}}!h&&d.length>0&&!i&&(u?n.listenProvider_.stopListening(hn(e),null):d.forEach(p=>{const f=n.queryToTagMap.get(Oi(p));n.listenProvider_.stopListening(hn(p),f)}))}Um(n,d)}return a}function zc(n,e,t,i){const s=or(n,i);if(s!=null){const r=ar(s),o=r.path,a=r.queryId,c=he(o,e),d=new bt(er(a),c,t);return cr(n,o,d)}else return[]}function Dm(n,e,t,i){const s=or(n,i);if(s){const r=ar(s),o=r.path,a=r.queryId,c=he(o,e),d=K.fromObject(t),u=new jt(er(a),c,d);return cr(n,o,u)}else return[]}function Mm(n,e,t,i=!1){const s=e._path;let r=null,o=!1;n.syncPointTree_.foreachOnPath(s,(p,f)=>{const m=he(p,s);r=r||it(f,m),o=o||ct(f)});let a=n.syncPointTree_.get(s);a?(o=o||ct(a),r=r||it(a,$())):(a=new Uc,n.syncPointTree_=n.syncPointTree_.set(s,a));let c;r!=null?c=!0:(c=!1,r=A.EMPTY_NODE,n.syncPointTree_.subtree(s).foreachChild((f,m)=>{const E=it(m,$());E&&(r=r.updateImmediateChild(f,E))}));const d=Vc(a,e);if(!d&&!e._queryParams.loadsAllData()){const p=Oi(e);v(!n.queryToTagMap.has(p),"View does not exist, but we have a tag");const f=jm();n.queryToTagMap.set(p,f),n.tagToQueryMap.set(f,p)}const u=Ni(n.pendingWriteTree_,s);let h=Tm(a,e,t,u,r,c);if(!d&&!o&&!i){const p=Bc(a,e);h=h.concat(Wm(n,e,p))}return h}function rr(n,e,t){const s=n.pendingWriteTree_,r=n.syncPointTree_.findOnPath(e,(o,a)=>{const c=he(o,e),d=it(a,c);if(d)return d});return Oc(s,e,r,t,!0)}function Lm(n,e){const t=e._path;let i=null;n.syncPointTree_.foreachOnPath(t,(d,u)=>{const h=he(d,t);i=i||it(u,h)});let s=n.syncPointTree_.get(t);s?i=i||it(s,$()):(s=new Uc,n.syncPointTree_=n.syncPointTree_.set(t,s));const r=i!=null,o=r?new at(i,!0,!1):null,a=Ni(n.pendingWriteTree_,e._path),c=jc(s,e,a,r?o.getNode():A.EMPTY_NODE,r);return vm(c)}function Yt(n,e){return qc(e,n.syncPointTree_,null,Ni(n.pendingWriteTree_,$()))}function qc(n,e,t,i){if(j(n.path))return Gc(n,e,t,i);{const s=e.get($());t==null&&s!=null&&(t=it(s,$()));let r=[];const o=W(n.path),a=n.operationForChild(o),c=e.children.get(o);if(c&&a){const d=t?t.getImmediateChild(o):null,u=xc(i,o);r=r.concat(qc(a,c,d,u))}return s&&(r=r.concat(sr(s,n,i,t))),r}}function Gc(n,e,t,i){const s=e.get($());t==null&&s!=null&&(t=it(s,$()));let r=[];return e.children.inorderTraversal((o,a)=>{const c=t?t.getImmediateChild(o):null,d=xc(i,o),u=n.operationForChild(o);u&&(r=r.concat(Gc(u,a,c,d)))}),s&&(r=r.concat(sr(s,n,i,t))),r}function Kc(n,e){const t=e.query,i=In(n,t);return{hashFn:()=>(_m(e)||A.EMPTY_NODE).hash(),onComplete:s=>{if(s==="ok")return i?xm(n,t._path,i):Om(n,t._path);{const r=Rp(s,t);return Hc(n,t,null,r)}}}}function In(n,e){const t=Oi(e);return n.queryToTagMap.get(t)}function Oi(n){return n._path.toString()+"$"+n._queryIdentifier}function or(n,e){return n.tagToQueryMap.get(e)}function ar(n){const e=n.indexOf("$");return v(e!==-1&&e<n.length-1,"Bad queryKey."),{queryId:n.substr(e+1),path:new q(n.substr(0,e))}}function cr(n,e,t){const i=n.syncPointTree_.get(e);v(i,"Missing sync point for query tag that we're tracking");const s=Ni(n.pendingWriteTree_,e);return sr(i,t,s,null)}function Fm(n){return n.fold((e,t,i)=>{if(t&&ct(t))return[Ri(t)];{let s=[];return t&&(s=Wc(t)),le(i,(r,o)=>{s=s.concat(o)}),s}})}function hn(n){return n._queryParams.loadsAllData()&&!n._queryParams.isDefault()?new(Pm())(n._repo,n._path):n}function Um(n,e){for(let t=0;t<e.length;++t){const i=e[t];if(!i._queryParams.loadsAllData()){const s=Oi(i),r=n.queryToTagMap.get(s);n.queryToTagMap.delete(s),n.tagToQueryMap.delete(r)}}}function jm(){return Am++}function Wm(n,e,t){const i=e._path,s=In(n,e),r=Kc(n,t),o=n.listenProvider_.startListening(hn(e),s,r.hashFn,r.onComplete),a=n.syncPointTree_.subtree(i);if(s)v(!ct(a.value),"If we're adding a query, it shouldn't be shadowed");else{const c=a.fold((d,u,h)=>{if(!j(d)&&u&&ct(u))return[Ri(u).query];{let p=[];return u&&(p=p.concat(Wc(u).map(f=>f.query))),le(h,(f,m)=>{p=p.concat(m)}),p}});for(let d=0;d<c.length;++d){const u=c[d];n.listenProvider_.stopListening(hn(u),In(n,u))}}return o}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class lr{constructor(e){this.node_=e}getImmediateChild(e){const t=this.node_.getImmediateChild(e);return new lr(t)}node(){return this.node_}}class dr{constructor(e,t){this.syncTree_=e,this.path_=t}getImmediateChild(e){const t=X(this.path_,e);return new dr(this.syncTree_,t)}node(){return rr(this.syncTree_,this.path_)}}const Bm=function(n){return n=n||{},n.timestamp=n.timestamp||new Date().getTime(),n},Vo=function(n,e,t){if(!n||typeof n!="object")return n;if(v(".sv"in n,"Unexpected leaf node or priority contents"),typeof n[".sv"]=="string")return Vm(n[".sv"],e,t);if(typeof n[".sv"]=="object")return $m(n[".sv"],e);v(!1,"Unexpected server value: "+JSON.stringify(n,null,2))},Vm=function(n,e,t){switch(n){case"timestamp":return t.timestamp;default:v(!1,"Unexpected server value: "+n)}},$m=function(n,e,t){n.hasOwnProperty("increment")||v(!1,"Unexpected server value: "+JSON.stringify(n,null,2));const i=n.increment;typeof i!="number"&&v(!1,"Unexpected increment value: "+i);const s=e.node();if(v(s!==null&&typeof s<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!s.isLeafNode())return i;const o=s.getValue();return typeof o!="number"?i:o+i},Yc=function(n,e,t,i){return ur(e,new dr(t,n),i)},Jc=function(n,e,t){return ur(n,new lr(e),t)};function ur(n,e,t){const i=n.getPriority().val(),s=Vo(i,e.getImmediateChild(".priority"),t);let r;if(n.isLeafNode()){const o=n,a=Vo(o.getValue(),e,t);return a!==o.getValue()||s!==o.getPriority().val()?new oe(a,ne(s)):n}else{const o=n;return r=o,s!==o.getPriority().val()&&(r=r.updatePriority(new oe(s))),o.forEachChild(Z,(a,c)=>{const d=ur(c,e.getImmediateChild(a),t);d!==c&&(r=r.updateImmediateChild(a,d))}),r}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hr{constructor(e="",t=null,i={children:{},childCount:0}){this.name=e,this.parent=t,this.node=i}}function pr(n,e){let t=e instanceof q?e:new q(e),i=n,s=W(t);for(;s!==null;){const r=Dt(i.node.children,s)||{children:{},childCount:0};i=new hr(s,i,r),t=J(t),s=W(t)}return i}function Jt(n){return n.node.value}function Qc(n,e){n.node.value=e,_s(n)}function Xc(n){return n.node.childCount>0}function Hm(n){return Jt(n)===void 0&&!Xc(n)}function xi(n,e){le(n.node.children,(t,i)=>{e(new hr(t,n,i))})}function Zc(n,e,t,i){t&&e(n),xi(n,s=>{Zc(s,e,!0)})}function zm(n,e,t){let i=n.parent;for(;i!==null;){if(e(i))return!0;i=i.parent}return!1}function Mn(n){return new q(n.parent===null?n.name:Mn(n.parent)+"/"+n.name)}function _s(n){n.parent!==null&&qm(n.parent,n.name,n)}function qm(n,e,t){const i=Hm(t),s=De(n.node.children,e);i&&s?(delete n.node.children[e],n.node.childCount--,_s(n)):!i&&!s&&(n.node.children[e]=t.node,n.node.childCount++,_s(n))}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gm=/[\[\].#$\/\u0000-\u001F\u007F]/,Km=/[\[\].#$\u0000-\u001F\u007F]/,Ji=10*1024*1024,fr=function(n){return typeof n=="string"&&n.length!==0&&!Gm.test(n)},el=function(n){return typeof n=="string"&&n.length!==0&&!Km.test(n)},Ym=function(n){return n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),el(n)},Jm=function(n){return n===null||typeof n=="string"||typeof n=="number"&&!Vs(n)||n&&typeof n=="object"&&De(n,".sv")},Qm=function(n,e,t,i){Di(Ei(n,"value"),e,t)},Di=function(n,e,t){const i=t instanceof q?new hf(t,n):t;if(e===void 0)throw new Error(n+"contains undefined "+pt(i));if(typeof e=="function")throw new Error(n+"contains a function "+pt(i)+" with contents = "+e.toString());if(Vs(e))throw new Error(n+"contains "+e.toString()+" "+pt(i));if(typeof e=="string"&&e.length>Ji/3&&wi(e)>Ji)throw new Error(n+"contains a string greater than "+Ji+" utf8 bytes "+pt(i)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let s=!1,r=!1;if(le(e,(o,a)=>{if(o===".value")s=!0;else if(o!==".priority"&&o!==".sv"&&(r=!0,!fr(o)))throw new Error(n+" contains an invalid key ("+o+") "+pt(i)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);pf(i,o),Di(n,a,i),ff(i)}),s&&r)throw new Error(n+' contains ".value" child '+pt(i)+" in addition to actual children.")}},Xm=function(n,e){let t,i;for(t=0;t<e.length;t++){i=e[t];const r=vn(i);for(let o=0;o<r.length;o++)if(!(r[o]===".priority"&&o===r.length-1)){if(!fr(r[o]))throw new Error(n+"contains an invalid key ("+r[o]+") in path "+i.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(uf);let s=null;for(t=0;t<e.length;t++){if(i=e[t],s!==null&&Ee(s,i))throw new Error(n+"contains a path "+s.toString()+" that is ancestor of another path "+i.toString());s=i}},Zm=function(n,e,t,i){const s=Ei(n,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(s+" must be an object containing the children to replace.");const r=[];le(e,(o,a)=>{const c=new q(o);if(Di(s,a,X(t,c)),Gs(c)===".priority"&&!Jm(a))throw new Error(s+"contains an invalid value for '"+c.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");r.push(c)}),Xm(s,r)},tl=function(n,e,t,i){if(!el(t))throw new Error(Ei(n,e)+'was an invalid path = "'+t+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},eg=function(n,e,t,i){t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),tl(n,e,t)},tg=function(n,e){if(W(e)===".info")throw new Error(n+" failed = Can't modify data under /.info/")},ng=function(n,e){const t=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!fr(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||t.length!==0&&!Ym(t))throw new Error(Ei(n,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ig{constructor(){this.eventLists_=[],this.recursionDepth_=0}}function mr(n,e){let t=null;for(let i=0;i<e.length;i++){const s=e[i],r=s.getPath();t!==null&&!bc(r,t.path)&&(n.eventLists_.push(t),t=null),t===null&&(t={events:[],path:r}),t.events.push(s)}t&&n.eventLists_.push(t)}function we(n,e,t){mr(n,t),sg(n,i=>Ee(i,e)||Ee(e,i))}function sg(n,e){n.recursionDepth_++;let t=!0;for(let i=0;i<n.eventLists_.length;i++){const s=n.eventLists_[i];if(s){const r=s.path;e(r)?(rg(n.eventLists_[i]),n.eventLists_[i]=null):t=!1}}t&&(n.eventLists_=[]),n.recursionDepth_--}function rg(n){for(let e=0;e<n.events.length;e++){const t=n.events[e];if(t!==null){n.events[e]=null;const i=t.getEventRunner();cn&&ce("event: "+t.toString()),Kt(i)}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const og="repo_interrupt",ag=25;class cg{constructor(e,t,i,s){this.repoInfo_=e,this.forceRestClient_=t,this.authTokenProvider_=i,this.appCheckProvider_=s,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new ig,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=ui(),this.transactionQueueTree_=new hr,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}}function lg(n,e,t){if(n.stats_=zs(n.repoInfo_),n.forceRestClient_||Mp())n.server_=new di(n.repoInfo_,(i,s,r,o)=>{$o(n,i,s,r,o)},n.authTokenProvider_,n.appCheckProvider_),setTimeout(()=>Ho(n,!0),0);else{if(typeof t<"u"&&t!==null){if(typeof t!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{ie(t)}catch(i){throw new Error("Invalid authOverride provided: "+i)}}n.persistentConnection_=new We(n.repoInfo_,e,(i,s,r,o)=>{$o(n,i,s,r,o)},i=>{Ho(n,i)},i=>{ug(n,i)},n.authTokenProvider_,n.appCheckProvider_,t),n.server_=n.persistentConnection_}n.authTokenProvider_.addTokenChangeListener(i=>{n.server_.refreshAuthToken(i)}),n.appCheckProvider_.addTokenChangeListener(i=>{n.server_.refreshAppCheckToken(i.token)}),n.statsReporter_=Wp(n.repoInfo_,()=>new Wf(n.stats_,n.server_)),n.infoData_=new Mf,n.infoSyncTree_=new Bo({startListening:(i,s,r,o)=>{let a=[];const c=n.infoData_.getNode(i._path);return c.isEmpty()||(a=Dn(n.infoSyncTree_,i._path,c),setTimeout(()=>{o("ok")},0)),a},stopListening:()=>{}}),gr(n,"connected",!1),n.serverSyncTree_=new Bo({startListening:(i,s,r,o)=>(n.server_.listen(i,r,s,(a,c)=>{const d=o(a,c);we(n.eventQueue_,i._path,d)}),[]),stopListening:(i,s)=>{n.server_.unlisten(i,s)}})}function dg(n){const t=n.infoData_.getNode(new q(".info/serverTimeOffset")).val()||0;return new Date().getTime()+t}function Mi(n){return Bm({timestamp:dg(n)})}function $o(n,e,t,i,s){n.dataUpdateCount++;const r=new q(e);t=n.interceptServerDataCallback_?n.interceptServerDataCallback_(e,t):t;let o=[];if(s)if(i){const c=Zn(t,d=>ne(d));o=Dm(n.serverSyncTree_,r,c,s)}else{const c=ne(t);o=zc(n.serverSyncTree_,r,c,s)}else if(i){const c=Zn(t,d=>ne(d));o=Rm(n.serverSyncTree_,r,c)}else{const c=ne(t);o=Dn(n.serverSyncTree_,r,c)}let a=r;o.length>0&&(a=Bt(n,r)),we(n.eventQueue_,a,o)}function Ho(n,e){gr(n,"connected",e),e===!1&&mg(n)}function ug(n,e){le(e,(t,i)=>{gr(n,t,i)})}function gr(n,e,t){const i=new q("/.info/"+e),s=ne(t);n.infoData_.updateSnapshot(i,s);const r=Dn(n.infoSyncTree_,i,s);we(n.eventQueue_,i,r)}function _r(n){return n.nextWriteId_++}function hg(n,e,t){const i=Lm(n.serverSyncTree_,e);return i!=null?Promise.resolve(i):n.server_.get(e).then(s=>{const r=ne(s).withIndex(e._queryParams.getIndex());Mm(n.serverSyncTree_,e,t,!0);let o;if(e._queryParams.loadsAllData())o=Dn(n.serverSyncTree_,e._path,r);else{const a=In(n.serverSyncTree_,e);o=zc(n.serverSyncTree_,e._path,r,a)}return we(n.eventQueue_,e._path,o),Hc(n.serverSyncTree_,e,t,null,!0),r},s=>(Ln(n,"get for query "+ie(e)+" failed: "+s),Promise.reject(new Error(s))))}function pg(n,e,t,i,s){Ln(n,"set",{path:e.toString(),value:t,priority:i});const r=Mi(n),o=ne(t,i),a=rr(n.serverSyncTree_,e),c=Jc(o,a,r),d=_r(n),u=$c(n.serverSyncTree_,e,c,d,!0);mr(n.eventQueue_,u),n.server_.put(e.toString(),o.val(!0),(p,f)=>{const m=p==="ok";m||pe("set at "+e+" failed: "+p);const E=Qe(n.serverSyncTree_,d,!m);we(n.eventQueue_,e,E),vs(n,s,p,f)});const h=yr(n,e);Bt(n,h),we(n.eventQueue_,h,[])}function fg(n,e,t,i){Ln(n,"update",{path:e.toString(),value:t});let s=!0;const r=Mi(n),o={};if(le(t,(a,c)=>{s=!1,o[a]=Yc(X(e,a),ne(c),n.serverSyncTree_,r)}),s)ce("update() called with empty data.  Don't do anything."),vs(n,i,"ok",void 0);else{const a=_r(n),c=Nm(n.serverSyncTree_,e,o,a);mr(n.eventQueue_,c),n.server_.merge(e.toString(),t,(d,u)=>{const h=d==="ok";h||pe("update at "+e+" failed: "+d);const p=Qe(n.serverSyncTree_,a,!h),f=p.length>0?Bt(n,e):e;we(n.eventQueue_,f,p),vs(n,i,d,u)}),le(t,d=>{const u=yr(n,X(e,d));Bt(n,u)}),we(n.eventQueue_,e,[])}}function mg(n){Ln(n,"onDisconnectEvents");const e=Mi(n),t=ui();us(n.onDisconnect_,$(),(s,r)=>{const o=Yc(s,r,n.serverSyncTree_,e);Pc(t,s,o)});let i=[];us(t,$(),(s,r)=>{i=i.concat(Dn(n.serverSyncTree_,s,r));const o=yr(n,s);Bt(n,o)}),n.onDisconnect_=ui(),we(n.eventQueue_,$(),i)}function gg(n){n.persistentConnection_&&n.persistentConnection_.interrupt(og)}function Ln(n,...e){let t="";n.persistentConnection_&&(t=n.persistentConnection_.id+":"),ce(t,...e)}function vs(n,e,t,i){e&&Kt(()=>{if(t==="ok")e(null);else{const s=(t||"error").toUpperCase();let r=s;i&&(r+=": "+i);const o=new Error(r);o.code=s,e(o)}})}function nl(n,e,t){return rr(n.serverSyncTree_,e,t)||A.EMPTY_NODE}function vr(n,e=n.transactionQueueTree_){if(e||Li(n,e),Jt(e)){const t=sl(n,e);v(t.length>0,"Sending zero length transaction queue"),t.every(s=>s.status===0)&&_g(n,Mn(e),t)}else Xc(e)&&xi(e,t=>{vr(n,t)})}function _g(n,e,t){const i=t.map(d=>d.currentWriteId),s=nl(n,e,i);let r=s;const o=s.hash();for(let d=0;d<t.length;d++){const u=t[d];v(u.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),u.status=1,u.retryCount++;const h=he(e,u.path);r=r.updateChild(h,u.currentOutputSnapshotRaw)}const a=r.val(!0),c=e;n.server_.put(c.toString(),a,d=>{Ln(n,"transaction put response",{path:c.toString(),status:d});let u=[];if(d==="ok"){const h=[];for(let p=0;p<t.length;p++)t[p].status=2,u=u.concat(Qe(n.serverSyncTree_,t[p].currentWriteId)),t[p].onComplete&&h.push(()=>t[p].onComplete(null,!0,t[p].currentOutputSnapshotResolved)),t[p].unwatcher();Li(n,pr(n.transactionQueueTree_,e)),vr(n,n.transactionQueueTree_),we(n.eventQueue_,e,u);for(let p=0;p<h.length;p++)Kt(h[p])}else{if(d==="datastale")for(let h=0;h<t.length;h++)t[h].status===3?t[h].status=4:t[h].status=0;else{pe("transaction at "+c.toString()+" failed: "+d);for(let h=0;h<t.length;h++)t[h].status=4,t[h].abortReason=d}Bt(n,e)}},o)}function Bt(n,e){const t=il(n,e),i=Mn(t),s=sl(n,t);return vg(n,s,i),i}function vg(n,e,t){if(e.length===0)return;const i=[];let s=[];const o=e.filter(a=>a.status===0).map(a=>a.currentWriteId);for(let a=0;a<e.length;a++){const c=e[a],d=he(t,c.path);let u=!1,h;if(v(d!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),c.status===4)u=!0,h=c.abortReason,s=s.concat(Qe(n.serverSyncTree_,c.currentWriteId,!0));else if(c.status===0)if(c.retryCount>=ag)u=!0,h="maxretry",s=s.concat(Qe(n.serverSyncTree_,c.currentWriteId,!0));else{const p=nl(n,c.path,o);c.currentInputSnapshot=p;const f=e[a].update(p.val());if(f!==void 0){Di("transaction failed: Data returned ",f,c.path);let m=ne(f);typeof f=="object"&&f!=null&&De(f,".priority")||(m=m.updatePriority(p.getPriority()));const T=c.currentWriteId,x=Mi(n),V=Jc(m,p,x);c.currentOutputSnapshotRaw=m,c.currentOutputSnapshotResolved=V,c.currentWriteId=_r(n),o.splice(o.indexOf(T),1),s=s.concat($c(n.serverSyncTree_,c.path,V,c.currentWriteId,c.applyLocally)),s=s.concat(Qe(n.serverSyncTree_,T,!0))}else u=!0,h="nodata",s=s.concat(Qe(n.serverSyncTree_,c.currentWriteId,!0))}we(n.eventQueue_,t,s),s=[],u&&(e[a].status=2,(function(p){setTimeout(p,Math.floor(0))})(e[a].unwatcher),e[a].onComplete&&(h==="nodata"?i.push(()=>e[a].onComplete(null,!1,e[a].currentInputSnapshot)):i.push(()=>e[a].onComplete(new Error(h),!1,null))))}Li(n,n.transactionQueueTree_);for(let a=0;a<i.length;a++)Kt(i[a]);vr(n,n.transactionQueueTree_)}function il(n,e){let t,i=n.transactionQueueTree_;for(t=W(e);t!==null&&Jt(i)===void 0;)i=pr(i,t),e=J(e),t=W(e);return i}function sl(n,e){const t=[];return rl(n,e,t),t.sort((i,s)=>i.order-s.order),t}function rl(n,e,t){const i=Jt(e);if(i)for(let s=0;s<i.length;s++)t.push(i[s]);xi(e,s=>{rl(n,s,t)})}function Li(n,e){const t=Jt(e);if(t){let i=0;for(let s=0;s<t.length;s++)t[s].status!==2&&(t[i]=t[s],i++);t.length=i,Qc(e,t.length>0?t:void 0)}xi(e,i=>{Li(n,i)})}function yr(n,e){const t=Mn(il(n,e)),i=pr(n.transactionQueueTree_,e);return zm(i,s=>{Qi(n,s)}),Qi(n,i),Zc(i,s=>{Qi(n,s)}),t}function Qi(n,e){const t=Jt(e);if(t){const i=[];let s=[],r=-1;for(let o=0;o<t.length;o++)t[o].status===3?(v(r===o-1,"All SENT_NEEDS_ABORT items should be at beginning of queue."),r=o):t[o].status===1?(v(r===o-1,"All SENT items should be at beginning of queue."),r=o,t[o].status=3,t[o].abortReason="set"):(v(t[o].status===0,"Unexpected transaction status in abort"),t[o].unwatcher(),s=s.concat(Qe(n.serverSyncTree_,t[o].currentWriteId,!0)),t[o].onComplete&&i.push(t[o].onComplete.bind(null,new Error("set"),!1,null)));r===-1?Qc(e,void 0):t.length=r+1,we(n.eventQueue_,Mn(e),s);for(let o=0;o<i.length;o++)Kt(i[o])}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function yg(n){let e="";const t=n.split("/");for(let i=0;i<t.length;i++)if(t[i].length>0){let s=t[i];try{s=decodeURIComponent(s.replace(/\+/g," "))}catch{}e+="/"+s}return e}function bg(n){const e={};n.charAt(0)==="?"&&(n=n.substring(1));for(const t of n.split("&")){if(t.length===0)continue;const i=t.split("=");i.length===2?e[decodeURIComponent(i[0])]=decodeURIComponent(i[1]):pe(`Invalid query segment '${t}' in query '${n}'`)}return e}const zo=function(n,e){const t=Eg(n),i=t.namespace;t.domain==="firebase.com"&&Ve(t.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!i||i==="undefined")&&t.domain!=="localhost"&&Ve("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),t.secure||Sp();const s=t.scheme==="ws"||t.scheme==="wss";return{repoInfo:new dc(t.host,t.secure,i,s,e,"",i!==t.subdomain),path:new q(t.pathString)}},Eg=function(n){let e="",t="",i="",s="",r="",o=!0,a="https",c=443;if(typeof n=="string"){let d=n.indexOf("//");d>=0&&(a=n.substring(0,d-1),n=n.substring(d+2));let u=n.indexOf("/");u===-1&&(u=n.length);let h=n.indexOf("?");h===-1&&(h=n.length),e=n.substring(0,Math.min(u,h)),u<h&&(s=yg(n.substring(u,h)));const p=bg(n.substring(Math.min(n.length,h)));d=e.indexOf(":"),d>=0?(o=a==="https"||a==="wss",c=parseInt(e.substring(d+1),10)):d=e.length;const f=e.slice(0,d);if(f.toLowerCase()==="localhost")t="localhost";else if(f.split(".").length<=2)t=f;else{const m=e.indexOf(".");i=e.substring(0,m).toLowerCase(),t=e.substring(m+1),r=i}"ns"in p&&(r=p.ns)}return{host:e,port:c,domain:t,subdomain:i,secure:o,scheme:a,pathString:s,namespace:r}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wg{constructor(e,t,i,s){this.eventType=e,this.eventRegistration=t,this.snapshot=i,this.prevName=s}getPath(){const e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+ie(this.snapshot.exportVal())}}class Ig{constructor(e,t,i){this.eventRegistration=e,this.error=t,this.path=i}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Cg{constructor(e,t){this.snapshotCallback=e,this.cancelCallback=t}onValue(e,t){this.snapshotCallback.call(null,e,t)}onCancel(e){return v(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class br{constructor(e,t,i,s){this._repo=e,this._path=t,this._queryParams=i,this._orderByCalled=s}get key(){return j(this._path)?null:Gs(this._path)}get ref(){return new He(this._repo,this._path)}get _queryIdentifier(){const e=Ro(this._queryParams),t=$s(e);return t==="{}"?"default":t}get _queryObject(){return Ro(this._queryParams)}isEqual(e){if(e=me(e),!(e instanceof br))return!1;const t=this._repo===e._repo,i=bc(this._path,e._path),s=this._queryIdentifier===e._queryIdentifier;return t&&i&&s}toJSON(){return this.toString()}toString(){return this._repo.toString()+df(this._path)}}class He extends br{constructor(e,t){super(e,t,new Qs,!1)}get parent(){const e=yc(this._path);return e===null?null:new He(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}}class Cn{constructor(e,t,i){this._node=e,this.ref=t,this._index=i}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){const t=new q(e),i=ys(this.ref,e);return new Cn(this._node.getChild(t),i,Z)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(i,s)=>e(new Cn(s,ys(this.ref,i),Z)))}hasChild(e){const t=new q(e);return!this._node.getChild(t).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}}function M(n,e){return n=me(n),n._checkNotDeleted("ref"),e!==void 0?ys(n._root,e):n._root}function ys(n,e){return n=me(n),W(n._path)===null?eg("child","path",e):tl("child","path",e),new He(n._repo,X(n._path,e))}function Tn(n,e){n=me(n),tg("set",n._path),Qm("set",e,n._path);const t=new Ht;return pg(n._repo,n._path,e,null,t.wrapCallback(()=>{})),t.promise}function te(n,e){Zm("update",e,n._path);const t=new Ht;return fg(n._repo,n._path,e,t.wrapCallback(()=>{})),t.promise}function ge(n){n=me(n);const e=new Cg(()=>{}),t=new Er(e);return hg(n._repo,n,t).then(i=>new Cn(i,new He(n._repo,n._path),n._queryParams.getIndex()))}class Er{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,t){const i=t._queryParams.getIndex();return new wg("value",this,new Cn(e.snapshotNode,new He(t._repo,t._path),i))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,t){return this.callbackContext.hasCancelCallback?new Ig(this,e,t):null}matches(e){return e instanceof Er?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}}wm(He);km(He);/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Tg="FIREBASE_DATABASE_EMULATOR_HOST",bs={};let Sg=!1;function kg(n,e,t,i){const s=e.lastIndexOf(":"),r=e.substring(0,s),o=kn(r);n.repoInfo_=new dc(e,o,n.repoInfo_.namespace,n.repoInfo_.webSocketOnly,n.repoInfo_.nodeAdmin,n.repoInfo_.persistenceKey,n.repoInfo_.includeNamespaceInQueryParams,!0,t),i&&(n.authTokenProvider_=i)}function Pg(n,e,t,i,s){let r=i||n.options.databaseURL;r===void 0&&(n.options.projectId||Ve("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),ce("Using default host for project ",n.options.projectId),r=`${n.options.projectId}-default-rtdb.firebaseio.com`);let o=zo(r,s),a=o.repoInfo,c;typeof process<"u"&&po&&(c=po[Tg]),c?(r=`http://${c}?ns=${a.namespace}`,o=zo(r,s),a=o.repoInfo):o.repoInfo.secure;const d=new Fp(n.name,n.options,e);ng("Invalid Firebase Database URL",o),j(o.path)||Ve("Database URL must point to the root of a Firebase Database (not including a child path).");const u=Ng(a,n,d,new Lp(n,t));return new Rg(u,n)}function Ag(n,e){const t=bs[e];(!t||t[n.key]!==n)&&Ve(`Database ${e}(${n.repoInfo_}) has already been deleted.`),gg(n),delete t[n.key]}function Ng(n,e,t,i){let s=bs[e.name];s||(s={},bs[e.name]=s);let r=s[n.toURLString()];return r&&Ve("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),r=new cg(n,Sg,t,i),s[n.toURLString()]=r,r}class Rg{constructor(e,t){this._repoInternal=e,this.app=t,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(lg(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new He(this._repo,$())),this._rootInternal}_delete(){return this._rootInternal!==null&&(Ag(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&Ve("Cannot call "+e+" on a deleted database.")}}function Og(n=ua(),e){const t=Rs(n,"database").getImmediate({identifier:e});if(!t._instanceStarted){const i=Al("database");i&&xg(t,...i)}return t}function xg(n,e,t,i={}){n=me(n),n._checkNotDeleted("useEmulator");const s=`${e}:${t}`,r=n._repoInternal;if(n._instanceStarted){if(s===n._repoInternal.repoInfo_.host&&gt(i,r.repoInfo_.emulatorOptions))return;Ve("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let o;if(r.repoInfo_.nodeAdmin)i.mockUserToken&&Ve('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),o=new Jn(Jn.OWNER);else if(i.mockUserToken){const a=typeof i.mockUserToken=="string"?i.mockUserToken:Nl(i.mockUserToken,n.app.options.projectId);o=new Jn(a)}kn(e)&&aa(e),kg(r,s,i,o)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Dg(n){bp(qt),Mt(new _t("database",(e,{instanceIdentifier:t})=>{const i=e.getProvider("app").getImmediate(),s=e.getProvider("auth-internal"),r=e.getProvider("app-check-internal");return Pg(i,s,r,t)},"PUBLIC").setMultipleInstances(!0)),et(fo,mo,n),et(fo,mo,"esm2020")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */We.prototype.simpleListen=function(n,e){this.sendRequest("q",{p:n},e)};We.prototype.echo=function(n,e){this.sendRequest("echo",{d:n},e)};Dg();const Xe="/punto-bici/admin/".replace(/\/$/,"");function ol(n){return!Xe||!n.startsWith("/")||n.startsWith("//")||n===Xe||n.startsWith(Xe+"/")?n:Xe+n}function Mg(n){return Xe&&(n===Xe||n.startsWith(Xe+"/"))?n.slice(Xe.length)||"/":n}if(typeof location<"u"){const n=new URLSearchParams(location.search).get("__r");n&&n.startsWith("/")&&history.replaceState(null,"",n)}function l(n,e={},t=[]){const i=document.createElement(n);for(const[s,r]of Object.entries(e))r==null||r===!1||(s==="class"?i.className=String(r):s==="for"?i.setAttribute("for",String(r)):r===!0?i.setAttribute(s,""):(s==="href"||s==="src")&&typeof r=="string"?i.setAttribute(s,ol(r)):i.setAttribute(s,String(r)));for(const s of t)s==null||s===!1||i.append(s instanceof Node?s:document.createTextNode(s));return i}function lt(n){for(;n.firstChild;)n.removeChild(n.firstChild)}function Lg(n){n.setAttribute("tabindex","-1"),n.focus()}function al(n,e){var o;const t=document.activeElement,i='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',s=()=>[...n.querySelectorAll(i)].filter(a=>!a.hasAttribute("disabled")&&a.tabIndex!==-1),r=a=>{if(a.key==="Escape"){a.preventDefault(),e();return}if(a.key!=="Tab")return;const c=s();if(!c.length)return;const d=c[0],u=c[c.length-1];a.shiftKey&&document.activeElement===d?(a.preventDefault(),u.focus()):!a.shiftKey&&document.activeElement===u&&(a.preventDefault(),d.focus())};return n.addEventListener("keydown",r),(o=s()[0])==null||o.focus(),()=>{n.removeEventListener("keydown",r),t==null||t.focus()}}const Fg={menu:'<path d="M4 5h16" /> <path d="M4 12h16" /> <path d="M4 19h16" />',search:'<path d="m21 21-4.34-4.34" /> <circle cx="11" cy="11" r="8" />',user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /> <circle cx="12" cy="7" r="4" />',"shopping-cart":'<circle cx="8" cy="21" r="1" /> <circle cx="19" cy="21" r="1" /> <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />',"map-pin":'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" />',clock:'<path d="M12 6v6l4 2" /> <circle cx="12" cy="12" r="10" />',phone:'<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',"message-circle":'<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />',instagram:'<rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />',facebook:'<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" />',tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /> <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /> <path d="M15 18H9" /> <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /> <circle cx="17" cy="18" r="2" /> <circle cx="7" cy="18" r="2" />',shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />',"credit-card":'<rect width="20" height="14" x="2" y="5" rx="2" /> <line x1="2" x2="22" y1="10" y2="10" />',star:'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />',"chevron-left":'<path d="m15 18-6-6 6-6" />',"chevron-right":'<path d="m9 18 6-6-6-6" />',"chevron-down":'<path d="m6 9 6 6 6-6" />',"chevron-up":'<path d="m18 15-6-6-6 6" />',x:'<path d="M18 6 6 18" /> <path d="m6 6 12 12" />',plus:'<path d="M5 12h14" /> <path d="M12 5v14" />',minus:'<path d="M5 12h14" />',"sliders-horizontal":'<path d="M10 5H3" /> <path d="M12 19H3" /> <path d="M14 3v4" /> <path d="M16 17v4" /> <path d="M21 12h-9" /> <path d="M21 19h-5" /> <path d="M21 5h-7" /> <path d="M8 10v4" /> <path d="M8 12H3" />',check:'<path d="M20 6 9 17l-5-5" />',"triangle-alert":'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />',info:'<circle cx="12" cy="12" r="10" /> <path d="M12 16v-4" /> <path d="M12 8h.01" />',house:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',"layout-grid":'<rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" />',bike:'<circle cx="18.5" cy="17.5" r="3.5" /> <circle cx="5.5" cy="17.5" r="3.5" /> <circle cx="15" cy="5" r="1" /> <path d="M12 17.5V14l-3-3 4-3 2 3h2" />',"trash-2":'<path d="M10 11v6" /> <path d="M14 11v6" /> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /> <path d="M3 6h18" /> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',"arrow-left":'<path d="m12 19-7-7 7-7" /> <path d="M19 12H5" />',"loader-circle":'<path d="M21 12a9 9 0 1 1-6.219-8.56" />',package:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path d="M12 22V12" /> <polyline points="3.29 7 12 12 20.71 7" /> <path d="m7.5 4.27 9 5.15" />',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />',mail:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /> <rect x="2" y="4" width="20" height="16" rx="2" />',pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />',image:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /> <circle cx="9" cy="9" r="2" /> <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',"log-out":'<path d="m16 17 5-5-5-5" /> <path d="M21 12H9" /> <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />',"circle-check":'<circle cx="12" cy="12" r="10" /> <path d="m9 12 2 2 4-4" />',"undo-2":'<path d="M9 14 4 9l5-5" /> <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />',"circle-alert":'<circle cx="12" cy="12" r="10" /> <line x1="12" x2="12" y1="8" y2="12" /> <line x1="12" x2="12.01" y1="16" y2="16" />',store:'<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" /> <path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" /> <path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" />',printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /> <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /> <rect x="6" y="14" width="12" height="8" rx="1" />',eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /> <circle cx="12" cy="12" r="3" />',whatsapp:'<path d="M7 19.5 4.5 21l.7-3A8 8 0 1 1 7 19.5Z"/><path d="M9 10c.2 1.6 1.8 3 3.6 3.2"/>',tiktok:'<path d="M14 6v8.2a3.2 3.2 0 1 1-2.2-3"/><path d="M14 6c.6 2 2.2 3.2 4 3.4"/>'},Ug="http://www.w3.org/2000/svg";function se(n,e=24){const t=document.createElementNS(Ug,"svg");t.setAttribute("viewBox","0 0 24 24"),t.setAttribute("width",String(e)),t.setAttribute("height",String(e)),t.setAttribute("fill","none"),t.setAttribute("stroke","currentColor"),t.setAttribute("stroke-width","2"),t.setAttribute("stroke-linecap","round"),t.setAttribute("stroke-linejoin","round"),t.setAttribute("aria-hidden","true");const i=Fg[n]||"";return t.innerHTML=i,t}function Fn(n){return new Promise(e=>{const t=l("div",{class:"ad-modal",role:"dialog","aria-modal":"true"}),i=l("div",{class:"ad-dialogo"}),s=l("h2",{id:"ad-modal-titulo"},[n.titulo]),r=l("p",{id:"ad-modal-cuerpo"},[n.cuerpo]);t.setAttribute("aria-labelledby","ad-modal-titulo"),t.setAttribute("aria-describedby","ad-modal-cuerpo");const o=l("div",{class:"fila",style:"justify-content:flex-end"}),a=l("button",{class:"btn sec",type:"button"},["Cancelar"]),c=l("button",{class:n.peligro?"ad-btn ad-btn--peligro":"btn",type:"button"},[n.confirmar]),d=h=>{u(),t.remove(),e(h)};a.addEventListener("click",()=>d(!1)),c.addEventListener("click",()=>d(!0)),o.append(a,c),i.append(s,r,o),t.append(i),document.body.append(t);const u=al(i,()=>d(!1));a.focus()})}function ue(n,e){document.querySelectorAll(".ad-toast").forEach(i=>i.remove());const t=l("div",{class:"ad-toast",role:"status"},[n]);if(e){const i=l("button",{class:"ad-toast-accion",type:"button"},[e.texto]);i.addEventListener("click",()=>{t.remove(),e.alHacer()}),t.append(i)}document.body.append(t),window.setTimeout(()=>t.remove(),e?8e3:5e3)}function jg(n,e){const t=[];let i=n.get(e);const s=new Set;for(;i&&!s.has(i.id);)s.add(i.id),t.unshift(i),i=i.parentId?n.get(i.parentId):void 0;return t}function Wg(n,e){const t=[];let i=e;const s=new Set;for(;i&&n[i]&&!s.has(i);)s.add(i),t.unshift(i),i=n[i].parentId;return t}function Bg(n){return n.reduce((e,t)=>Math.max(e,Number(t.orden)||0),0)+1}function Vg(n){const e={};return n.forEach((t,i)=>{e[t.id]=i+1}),e}function $g(n,e,t){const i=Object.values(e).filter(r=>r.parentId===n&&!r.archivado).length,s=t.filter(r=>r.catId===n||(r.catPath??[]).includes(n)).length;return i||s?{ok:!1,productos:s,hijas:i}:{ok:!0}}function Hg(n){return n.replaceAll("/","__")}function cl(n){const e=Object.values(n),t=new Map(e.map(s=>[s.id,s])),i={};for(const s of e){const r=jg(t,s.id);i[s.id]={...s,profundidad:r.length,ruta:r.map(o=>o.slug).join("/")}}return i}const zg={pendiente_pago:["cancelado"],pagado:["preparando","cancelado","reembolsado"],pagado_revisar_stock:["preparando","cancelado","reembolsado"],pagado_revisar_monto:["preparando","cancelado","reembolsado"],preparando:["listo","cancelado"],listo:["entregado","cancelado"],entregado:[],cancelado:[],reembolsado:[]},qg={pendiente_pago:"Pendiente de pago",pagado:"Para preparar",pagado_revisar_stock:"Revisar stock",pagado_revisar_monto:"Revisar monto",preparando:"Preparando",listo:"Listo",entregado:"Entregado",cancelado:"Cancelado",reembolsado:"Reembolsado"};function qo(n){return qg[n]||n}function Gg(n){return n==="pagado"||n==="pagado_revisar_stock"||n==="pagado_revisar_monto"?"preparando":n==="preparando"?"listo":n==="listo"?"entregado":null}function Kg(n){const e=zg[n]??[],t=Gg(n),i=e.filter(s=>s!==t);return t?[t,...i]:i}function Yg(n,e){return n&&(e==null||!Number.isInteger(e)||e<1||e>24)?"Poné la cantidad de cuotas (de 1 a 24) o apagá la opción.":null}function Jg(n,e=Date.now()){return n.archivada||n.activa===!1||n.desde&&e<n.desde||n.hasta&&e>n.hasta||n.tipo==="porcentaje"&&!(n.valor>0&&n.valor<100)||n.tipo==="precio_fijo"&&!(n.valor>0)?!1:n.tipo==="porcentaje"||n.tipo==="precio_fijo"||n.tipo==="combo"}function Qg(n,e){var r,o;const t=((r=n.alcance)==null?void 0:r.productos)??[],i=((o=n.alcance)==null?void 0:o.categorias)??[];if(t.includes(e.id))return!0;const s=e.catPath??[];return i.some(a=>a===e.catId||s.includes(a))}function Xg(n,e){return e.tipo==="porcentaje"?Math.max(1,Math.round(n*(1-e.valor/100))):e.tipo==="precio_fijo"||e.tipo==="combo"&&e.valor>0&&e.valor<n?Math.round(e.valor):n}function wr(n,e,t=Date.now()){const i=n.precio,s=e.filter(c=>Jg(c,t)&&Qg(c,n));let r=null,o=i;for(const c of s){const d=Math.min(i,Xg(i,c));(d<o||d===o&&d<i&&(c.prioridad??0)>((r==null?void 0:r.prioridad)??0))&&(o=d,r=c)}o===i&&(r=s.filter(c=>c.tipo==="combo").sort((c,d)=>(d.prioridad??0)-(c.prioridad??0))[0]??null);const a=i>0&&o<i?Math.round((1-o/i)*100):0;return{lista:i,precio:o,promo:r,porcentaje:a}}function Zg(n){var e;return n.promo&&n.precio<n.lista?"oferta":((e=n.promo)==null?void 0:e.tipo)==="combo"?"combo":null}function yi(n){return n.normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ")}function e_(n){const e=yi(n);return e?e.split(" "):[]}function t_(n){const e=[];for(const[t,i]of Object.entries(n??{})){const s=[yi(t),...(i??[]).map(yi)].filter(Boolean);s.length&&e.push([...new Set(s)])}return e}function n_(n,e){const t=new Set([n]);for(const i of e)i.includes(n)&&i.forEach(s=>t.add(s));return[...t]}function i_(n,e,t,i=[],s=Date.now()){const r=t_(t),o={};for(const a of n){if(a.visible===!1)continue;const c=e[a.catId],d=(a.catPath??[]).map(m=>{var E;return(E=e[m])==null?void 0:E.nombre}).filter(Boolean),u=[a.nombre,a.marca??"",a.codigo??"",...a.palabras??[],...d].join(" "),h=e_(u),p=new Set;for(const m of h)n_(m,r).forEach(E=>p.add(E));const f=wr(a,i,s).precio;o[a.id]={id:a.id,slug:a.slug,nombre:a.nombre,nombreNorm:yi(a.nombre),tokens:[...p],marca:a.marca??"",codigo:a.codigo??"",catPath:a.catPath??[],catNombre:(c==null?void 0:c.nombre)??d[d.length-1]??"",keys:[...p].join(" "),visible:!0,precio:f,stock:s_(a)}}return o}function s_(n){return n.variantes&&Object.keys(n.variantes).length?Object.values(n.variantes).reduce((e,t)=>e+(t.stock||0),0):n.stock||0}const ll={mini:"f_auto,q_auto,c_limit,w_400",grande:"f_auto,q_auto,c_limit,w_900",zoom:"f_auto,q_auto,c_limit,w_1200",borrosa:"f_auto,q_auto,c_limit,w_32,e_blur:1000"};function dl(n){return typeof n=="string"&&n.startsWith("https://res.cloudinary.com/")&&n.includes("/image/upload/")}function r_(n,e="mini"){const t="/image/upload/",i=n.indexOf(t);if(i<0)return n;const r=n.slice(i+t.length).split("/");for(;r.length>1&&(r[0].includes("_")||r[0].includes(",")||/^v\d+$/.test(r[0]))&&!/^v\d+$/.test(r[0]);)r.shift();return`${n.slice(0,i+t.length)}${ll[e]}/${r.join("/")}`}function st(n){const e=n.tamano??"mini";if(dl(n.url))return r_(n.url,e);if(n.publicId&&n.cloud){const t=n.publicId.replace(/^\//,"");return`https://res.cloudinary.com/${n.cloud}/image/upload/${ll[e]}/${t}`}return n.url&&n.url.startsWith("https://")&&!n.url.includes("data:")?n.url:""}const $n=/^#[0-9A-Fa-f]{6}$/,o_=[{id:"punto-bici",nombre:"Punto Bici",colorPrincipal:"#D00A0A",colorFondo:"#FFFFFF",colorTexto:"#1A1A1A",colorOscuro:"#0D0D0D"},{id:"bosque",nombre:"Bosque",colorPrincipal:"#1F7A4D",colorFondo:"#F7F8F3",colorTexto:"#16241C",colorOscuro:"#12301F"},{id:"oceano",nombre:"Océano",colorPrincipal:"#1D5FA8",colorFondo:"#F5F8FC",colorTexto:"#13233A",colorOscuro:"#0E2240"},{id:"energia",nombre:"Energía",colorPrincipal:"#C2410C",colorFondo:"#FFF8F1",colorTexto:"#2A1A10",colorOscuro:"#231510"},{id:"violeta",nombre:"Violeta",colorPrincipal:"#6D28D9",colorFondo:"#FAF7FF",colorTexto:"#1E1530",colorOscuro:"#1B1033"},{id:"grafito",nombre:"Grafito",colorPrincipal:"#111827",colorFondo:"#F4F4F5",colorTexto:"#18181B",colorOscuro:"#27272A"}],Es=[{id:"inter",nombre:"Moderna",pila:"Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif"},{id:"sistema",nombre:"Del celular",pila:"system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif"},{id:"redondeada",nombre:"Redondeada",pila:"ui-rounded,'SF Pro Rounded','Nunito','Varela Round','Arial Rounded MT Bold',system-ui,sans-serif"},{id:"editorial",nombre:"Editorial",pila:"ui-serif,Georgia,'Times New Roman',serif"},{id:"geometrica",nombre:"Geométrica",pila:"'Avenir Next',Avenir,'Century Gothic',Futura,Montserrat,system-ui,sans-serif"},{id:"deportiva",nombre:"Deportiva",pila:"'Barlow Semi Condensed','Arial Narrow',system-ui,sans-serif",soloTitulos:!0,cursiva:!0}],ws={compacto:{nombre:"Compacto",escala:.92},normal:{nombre:"Normal",escala:1},grande:{nombre:"Grande",escala:1.12}},Go={colorPrincipal:"#D00A0A",colorFondo:"#FFFFFF",colorTexto:"#1A1A1A",colorOscuro:"#0D0D0D",fuente:"inter",fuenteTitulos:"deportiva",tamano:"normal"};function Is(n){return[0,1,2].map(e=>parseInt(n.slice(1+e*2,3+e*2),16))}function a_(n){return"#"+n.map(e=>Math.max(0,Math.min(255,Math.round(e))).toString(16).padStart(2,"0")).join("").toUpperCase()}function Hn(n,e,t){const i=Is(n),s=Is(e);return a_(i.map((r,o)=>r+(s[o]-r)*t))}function Ko(n){const e=r=>{const o=r/255;return o<=.03928?o/12.92:((o+.055)/1.055)**2.4},[t,i,s]=Is(n);return .2126*e(t)+.7152*e(i)+.0722*e(s)}function Cs(n,e){const[t,i]=[Ko(n),Ko(e)].sort((s,r)=>r-s);return(t+.05)/(i+.05)}function c_(n){return Cs("#FFFFFF",n)>=Cs("#1A1A1A",n)?"#FFFFFF":"#1A1A1A"}function Yo(n){return Es.find(e=>e.id===n)}function l_(n){const e={};if(!n)return e;n.colorPrincipal&&$n.test(n.colorPrincipal)&&(e["--pb-rojo"]=n.colorPrincipal,e["--pb-rojo-hover"]=Hn(n.colorPrincipal,"#000000",.18),e["--pb-rojo-activo"]=Hn(n.colorPrincipal,"#000000",.3),e["--pb-rojo-tinte"]=Hn(n.colorPrincipal,"#FFFFFF",.9),e["--pb-sobre-rojo"]=c_(n.colorPrincipal)),n.colorFondo&&$n.test(n.colorFondo)&&(e["--pb-fondo"]=n.colorFondo),n.colorTexto&&$n.test(n.colorTexto)&&(e["--pb-tinta"]=n.colorTexto),n.colorOscuro&&$n.test(n.colorOscuro)&&(e["--pb-negro"]=n.colorOscuro,e["--pb-carbon"]=Hn(n.colorOscuro,"#FFFFFF",.08));const t=Yo(n.fuente);t&&!t.soloTitulos&&(e["--fuente-texto"]=t.pila);const i=Yo(n.fuenteTitulos);return i&&(e["--fuente-titulo"]=i.pila,e["--titulo-estilo"]=i.cursiva?"italic":"normal"),n.tamano&&ws[n.tamano]&&(e["--pb-escala"]=String(ws[n.tamano].escala)),e}function ul(n){return n.normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)}function L(n=""){return String(n).replace(/^\/+|\/+$/g,"")}const d_={apiKey:"AIzaSyA_USvfSXAqZf7hQhJCon0WulnrrINB7cI",authDomain:"the-pic-c437e.firebaseapp.com",databaseURL:"https://the-pic-c437e-default-rtdb.firebaseio.com",projectId:"the-pic-c437e",messagingSenderId:"750954597180",appId:"1:750954597180:web:d7b67c6b60f4d3bb17ec39"},hl=da(d_),Vt=yp(hl),F=Og(hl),bi=document.getElementById("app");let Y=null,nn=null,kt=null;oh(Vt,async n=>{if(Y=n,!n)return Jo();if((await ge(M(F,L(`admins/${n.uid}`)))).val()!==!0)return await js(Vt),Jo("sin-permiso",n.uid);Q()});function Jo(n="",e=""){lt(bi);const t=l("form",{class:"card login"});t.append(l("p",{class:"ad-marca"},["PUNTO BICI"])),t.append(l("h1",{},["Ingresar al panel"]));const i=l("p",{role:"alert"});if(n==="sin-permiso"){i.textContent="Esta cuenta no tiene permiso para administrar la tienda.";const a=l("details");a.append(l("summary",{},["Detalle técnico"])),a.append(l("p",{},[`Falta admins/${e} = true.`])),t.append(i,a)}else n&&(i.textContent=n,t.append(i));const s=l("input",{name:"email",type:"email",autocomplete:"username",required:"true"}),r=l("input",{name:"pass",type:"password",autocomplete:"current-password",required:"true"});t.append(l("label",{class:"campo"},[l("span",{},["Email"]),s])),t.append(l("label",{class:"campo"},[l("span",{},["Contraseña"]),r])),t.append(l("button",{class:"btn",type:"submit"},["Ingresar"]));const o=l("button",{class:"btn sec",type:"button"},["Olvidé mi contraseña"]);o.addEventListener("click",async()=>{if(!s.value){i.textContent="Escribí tu email para mandarte el enlace.",i.parentElement||t.prepend(i);return}await nh(Vt,s.value),i.removeAttribute("role"),i.textContent="Si el email está registrado, te mandamos un correo para cambiar la contraseña.",i.parentElement||t.prepend(i)}),t.append(o),t.append(l("p",{},["¿No tenés acceso? Pedilo a quien administra la tienda."])),t.addEventListener("submit",async a=>{a.preventDefault();try{await ih(Vt,s.value,r.value)}catch{i.setAttribute("role","alert"),i.textContent="Email o contraseña incorrectos. Revisalos y probá de nuevo.",i.parentElement||t.prepend(i)}}),bi.append(l("div",{class:"login-wrap"},[t]))}function rt(n){return`${"https://punto-bici.netlify.app".replace(/\/$/,"")}${n}`}function H(n,e,t="text",i=""){return l("label",{class:"campo"},[l("span",{},[n]),l("input",{name:e,type:t,value:i})])}async function pl(){const[n,e,t,i,s,r,o,a,c,d,u,h,p]=await Promise.all([ge(M(F,L("config"))),ge(M(F,L("categorias"))),ge(M(F,L("catalogo"))),ge(M(F,L("promociones"))),ge(M(F,L("banners"))),ge(M(F,L("pedidos"))),ge(M(F,L("turnos"))),ge(M(F,L("avisos"))),ge(M(F,L("arrepentimientos"))),ge(M(F,L("metrics/visitas"))),ge(M(F,L("metrics/dias"))),ge(M(F,L("customers"))),ge(M(F,L("redirecciones")))]);return{config:n.val()||{},categorias:e.val()||{},catalogo:t.val()||{},promociones:i.val()||{},banners:s.val()||{},pedidos:r.val()||{},turnos:o.val()||{},avisos:a.val()||{},arrepentimientos:c.val()||{},visitas:d.val()||{},dias:u.val()||{},customers:h.val()||{},redirecciones:p.val()||{}}}const Ir=[["",[["/","Inicio","house"]]],["Ventas",[["/pedidos","Pedidos","package"],["/turnos","Turnos y avisos","wrench"]]],["Catálogo",[["/productos","Productos","bike"],["/categorias","Categorías","layout-grid"],["/promociones","Promociones","tag"]]],["Tienda",[["/diseno","Diseño y marca","sliders-horizontal"],["/portada","Portada y textos","image"],["/banners","Publicidad","star"],["/contenido","Datos del negocio","store"],["/mercadopago","Mercado Pago","credit-card"]]]],u_=Object.fromEntries(Ir.flatMap(([,n])=>n.map(([e,t])=>[e,t])));function Cr(n){history.pushState({},"",ol(n)),Q()}function je(n,e,t={}){const i=l("a",{href:n,...t},e);return i.addEventListener("click",s=>{s.preventDefault(),Cr(n)}),i}function fl(){return"https://punto-bici.netlify.app".replace(/\/$/,"")||"/"}function h_(){const n=l("div",{class:"ad-modal",role:"dialog","aria-modal":"true","aria-labelledby":"hoja-titulo"}),e=l("div",{class:"ad-dialogo ad-hoja"}),t=()=>{o(),n.remove()};e.append(l("h2",{id:"hoja-titulo"},["Todas las secciones"]));const i=l("div",{class:"hoja-grid"});for(const[,a]of Ir)for(const[c,d,u]of a){const h=l("a",{href:c,class:"hoja-item"},[se(u,22),d]);h.addEventListener("click",p=>{p.preventDefault(),t(),Cr(c)}),i.append(h)}i.append(l("a",{href:fl(),class:"hoja-item",target:"_blank",rel:"noopener"},[se("eye",22),"Ver tienda"]));const s=l("button",{class:"hoja-item",type:"button"},[se("log-out",22),"Salir"]);s.addEventListener("click",()=>{t(),js(Vt)}),i.append(s);const r=l("button",{class:"btn sec",type:"button",style:"width:100%;margin-top:12px"},["Cerrar"]);r.addEventListener("click",t),e.append(i,r),n.append(e),n.addEventListener("click",a=>{a.target===n&&t()}),document.body.append(n);const o=al(e,t);r.focus()}function p_(){if(document.querySelector(".ad-nav"))return;lt(bi);const n=l("nav",{class:"ad-nav sobre-oscuro","aria-label":"Principal"});n.append(l("p",{class:"ad-marca"},["PUNTO BICI",l("small",{},["Panel"])]));for(const[o,a]of Ir){o&&n.append(l("div",{class:"ad-rotulo"},[o.toUpperCase()]));for(const[c,d,u]of a)n.append(je(c,[se(u,18),d]))}const e=l("button",{class:"ad-salir",type:"button"},["Salir"]);e.addEventListener("click",()=>js(Vt)),n.append(e);const t=l("header",{class:"ad-header"});t.append(l("strong",{},["Punto Bici"])),t.append(l("a",{href:fl(),target:"_blank",rel:"noopener","aria-label":"Ver tienda (se abre en una pestaña nueva)"},[se("eye",18),"Ver tienda"]));const i=l("main",{id:"contenido",class:"ad-contenido"}),s=l("nav",{class:"ad-bottom","aria-label":"Secciones"});for(const[o,a,c]of[["/","Inicio","house"],["/productos","Productos","bike"],["/pedidos","Pedidos","package"],["/diseno","Diseño","sliders-horizontal"]])s.append(je(o,[se(c,22),l("span",{},[a])]));const r=l("button",{type:"button","aria-haspopup":"dialog"},[se("menu",22),l("span",{},["Más"])]);r.addEventListener("click",h_),s.append(r),bi.append(l("div",{class:"ad-app"},[n,l("div",{class:"ad-main"},[t,i])]),s)}function ye(n,e){p_(),document.querySelectorAll(".ad-nav a, .ad-bottom a").forEach(o=>{const a=o.getAttribute("href")||"";(a==="/"?n==="/":n===a||n.startsWith(a+"/"))?o.setAttribute("aria-current","page"):o.removeAttribute("aria-current")});const t=document.getElementById("contenido");lt(t);const i="/"+(n.split("/").filter(Boolean)[0]||""),s=u_[i]||"Inicio";if(document.title=s+" · Panel Punto Bici",n!=="/"){const o=l("nav",{class:"ad-migas","aria-label":"Miguitas"});o.append(l("ol",{},[l("li",{},[je("/",["Inicio"])]),l("li",{"aria-current":"page"},[s])])),t.append(o)}t.append(e),window.scrollTo(0,0);const r=t.querySelector("h1");r instanceof HTMLElement&&Lg(r)}function ml(){let n=Mg(location.pathname);return n.endsWith("/index.html")&&(n=n.slice(0,-11)),n.length>1&&n.endsWith("/")&&(n=n.slice(0,-1)),n||"/"}async function Q(){const n=ml();let e;try{e=await pl()}catch{const t=l("div",{class:"card estado-vacio"});t.append(l("h1",{},["No pudimos cargar el panel"])),t.append(l("p",{},["Revisá la conexión a internet y probá de nuevo."]));const i=l("button",{class:"btn",type:"button"},["Reintentar"]);return i.addEventListener("click",()=>void Q()),t.append(i),ye(n,t)}if(n.startsWith("/productos"))return ye(n,await g_(e));if(n.startsWith("/categorias"))return ye(n,w_(e));if(n.startsWith("/promociones"))return ye(n,I_(e));if(n.startsWith("/banners"))return ye(n,C_(e));if(n.startsWith("/contenido"))return ye(n,T_(e));if(n.startsWith("/diseno"))return ye(n,S_(e));if(n.startsWith("/portada"))return ye(n,k_(e));if(n.startsWith("/mercadopago"))return ye(n,m_());if(n.startsWith("/pedidos"))return ye(n,P_(e));if(n.startsWith("/turnos"))return ye(n,A_(e));ye(n,f_(e))}window.addEventListener("popstate",()=>{Y&&Q()});function f_(n){const e=l("div",{class:"inicio"}),t=Object.values(n.visitas).reduce((_,b)=>_+Number(b||0),0),i=Object.values(n.pedidos),s=i.filter(_=>["pagado","preparando","listo","entregado","pagado_revisar_stock"].includes(_.estado)),r=s.reduce((_,b)=>_+(b.total||0),0),o=new Set(s.map(_=>{var b;return(b=_.cliente)==null?void 0:b.email}).filter(Boolean)),a=i.filter(_=>_.estado==="pagado"||_.estado==="pagado_revisar_stock").length,c=Object.values(n.turnos).filter(_=>!_.estado||_.estado==="nuevo").length,d=Object.values(n.catalogo).filter(_=>_.visible!==!1&&Number(_.stock)<=0).length;e.append(l("h1",{},["¿Qué querés hacer hoy?"])),e.append(l("p",{class:"ad-ayuda"},["Tocá una tarjeta y te guiamos paso a paso. Nada cambia en la tienda hasta que toques «Guardar»."]));const u=new URLSearchParams(location.search);if(u.get("mp")){const _=u.get("motivo")||"",b={state:"El permiso venció o ya se usó. Empezá de nuevo con «Conectar Mercado Pago».",token:"Mercado Pago no nos devolvió la autorización. Probá de nuevo.",guardar:"Mercado Pago autorizó la cuenta, pero no pudimos guardar la conexión. Probá de nuevo.",config:"Falta configurar la integración con Mercado Pago en el servidor."};u.get("mp")==="conectado"?ue("Mercado Pago quedó conectado. La tienda ya puede cobrar."):e.append(l("p",{class:"aviso",role:"alert"},[b[_]||"No se pudo conectar Mercado Pago. Probá de nuevo desde esta pantalla."])),history.replaceState({},"",location.pathname),e.append(gl())}const h=[["/productos/nuevo","Subir un producto","Foto, nombre y precio en 3 pasos.","plus","destacada"],["/productos","Editar productos y stock",d?d+" sin stock":"Precios, stock y fotos.","bike"],["/diseno","Cambiar diseño y marca","Logo, colores y tipo de letra.","sliders-horizontal"],["/portada","Editar portada y textos","Lo primero que ve quien entra.","image"],["/pedidos","Ver pedidos",a?a+" para preparar":"Ventas y envíos.","package"],["/categorias","Categorías","El menú de la tienda.","layout-grid"],["/promociones","Promociones","Ofertas y combos.","tag"],["/turnos","Turnos de service",c?c+" nuevos":"Pedidos de service.","wrench"],["/mercadopago","Mercado Pago","Conectá la cuenta para cobrar.","credit-card"]],p=l("div",{class:"acciones"});for(const[_,b,R,C,g]of h)p.append(je(_,[l("span",{class:"accion-ico","aria-hidden":"true"},[se(C,26)]),l("strong",{},[b]),l("small",{},[R])],{class:"accion"+(g?" accion--"+g:"")}));e.append(p),e.append(l("h2",{class:"ad-subtitulo"},["Cómo viene la tienda"]));const f=l("div",{class:"grid metricas"});for(const[_,b]of[[String(t),"Visitas"],[String(i.length),"Pedidos"],[String(o.size||Object.keys(n.customers).length),"Clientes"],["$"+r.toLocaleString("es-AR"),"Ingresos"]])f.append(l("article",{class:"card"},[l("div",{class:"num"},[_]),l("div",{},[b])]));e.append(f);const m=Object.entries(n.visitas).sort(([_],[b])=>_.localeCompare(b)).slice(-14),E=Math.max(1,...m.map(([,_])=>Number(_))),T=l("details",{class:"card"});T.append(l("summary",{},["Visitas por día"]));for(const[_,b]of m){const R=l("div",{class:"fila"});R.append(l("span",{style:"width:110px"},[_]));const C=l("div",{class:"bar",style:"flex:1"});C.append(l("i",{style:"width:"+Math.round(Number(b)/E*100)+"%"})),R.append(C,l("span",{},[String(b)])),T.append(R)}m.length||T.append(l("p",{},["Todavía no hay visitas registradas."])),e.append(T);const x=new Map;for(const _ of s)for(const b of _.items??[])x.set(b.nombre,(x.get(b.nombre)||0)+b.cantidad);const V=[...x.entries()].sort((_,b)=>b[1]-_[1]).slice(0,5),S=l("details",{class:"card"});S.append(l("summary",{},["Productos más vendidos"])),V.length||S.append(l("p",{},["Cuando haya pagos aprobados, aparecen acá."]));for(const[_,b]of V)S.append(l("div",{},[_+" · "+b]));e.append(S);const N=l("button",{class:"btn sec",type:"button"},["Descargar copia de seguridad"]);return N.addEventListener("click",()=>{const _=new Blob([JSON.stringify({config:n.config,categorias:n.categorias,catalogo:n.catalogo,promociones:n.promociones,banners:n.banners},null,2)],{type:"application/json"}),b=document.createElement("a");b.href=URL.createObjectURL(_),b.download="punto-bici-backup.json",b.click()}),e.append(N),e}function m_(){const n=l("div");return n.append(l("h1",{},["Mercado Pago"])),n.append(l("p",{class:"ad-ayuda"},["Con la cuenta conectada, el botón «Pagar con Mercado Pago» del carrito cobra directo a tu cuenta."])),n.append(gl()),n}function gl(){const n=l("div",{class:"card"});n.append(l("h2",{},["Mercado Pago"]));const e=new URLSearchParams(location.search);e.get("mp")==="conectado"&&n.append(l("p",{},["La cuenta quedó conectada."])),e.get("mp")==="error"&&n.append(l("p",{class:"aviso"},["No se pudo conectar. Probá de nuevo desde este panel."]));const t=l("p",{},["Consultando la conexión…"]);n.append(t);const i=l("div",{class:"fila"}),s=l("button",{class:"btn",type:"button"},["Conectar Mercado Pago"]),r=l("button",{class:"btn",type:"button"},["Reconectar"]),o=l("button",{class:"btn sec",type:"button"},["Desconectar"]);i.append(s,r,o),n.append(i);const a=l("p");n.append(a),s.hidden=!0,r.hidden=!0,o.hidden=!0;const c=h=>{if(a.textContent=h.alerta||"",h.reconectar){t.textContent="Mercado Pago pidió volver a autorizar la cuenta. Hasta que lo hagas, la tienda no puede cobrar.",s.hidden=!0,o.hidden=!0,r.hidden=!1;return}if(!h.conectado){t.textContent="Todavía no conectaste Mercado Pago. Sin esto, la tienda no puede cobrar.",s.hidden=!1,r.hidden=!0,o.hidden=!0;return}const p=h.vence?new Date(h.vence).toLocaleDateString("es-AR"):"",f=[h.nickname,h.email].filter(Boolean).join(" · ");t.textContent=`Conectado${h.userId?` · cuenta ${h.userId}`:""}${f?` · ${f}`:""}${p?` · vence ${p}`:""}`,s.hidden=!0,r.hidden=!0,o.hidden=!1},d=async()=>{const h=await(Y==null?void 0:Y.getIdToken()),p=await fetch(rt("/api/mp-conexion"),{headers:{Authorization:`Bearer ${h}`}});if(!p.ok){t.textContent="No pudimos leer el estado de Mercado Pago.",s.hidden=!1;return}c(await p.json())},u=async h=>{h.disabled=!0;const p=await(Y==null?void 0:Y.getIdToken()),f=await fetch(rt("/api/mp-oauth-start"),{method:"POST",headers:{Authorization:`Bearer ${p}`}}),m=await f.json().catch(()=>({}));if(!f.ok||!m.url){t.textContent="No se pudo iniciar la conexión.",h.disabled=!1;return}location.href=m.url};return s.addEventListener("click",()=>void u(s)),r.addEventListener("click",()=>void u(r)),o.addEventListener("click",async()=>{if(!await Fn({titulo:"¿Desconectar Mercado Pago?",cuerpo:"La tienda va a dejar de cobrar: los clientes van a ver «Pagos no disponibles por el momento». Los carritos no se pierden y los pedidos ya pagados no cambian. Podés volver a conectar cuando quieras.",confirmar:"Desconectar",peligro:!0}))return;const p=await(Y==null?void 0:Y.getIdToken());if(!(await fetch(rt("/api/mp-desconectar"),{method:"POST",headers:{Authorization:`Bearer ${p}`}})).ok){t.textContent="No se pudo desconectar.";return}await d()}),d(),n}function _e(n){return l("p",{class:"ad-ayuda"},[n])}function G(n){const e=l("label",{class:"campo"},[l("span",{},[n.label]),n.input]);return n.ayuda&&e.append(l("small",{class:"campo-ayuda"},[n.ayuda])),n.zona&&(e.dataset.zona=n.zona),e}function de(n,e={}){const t=l("input",{type:"text",...e});return t.value=n,t}function Tr(n,e,t){let i=0;const s=l("ol",{class:"pasos"}),r=l("div",{class:"paso-panel"}),o=l("div",{class:"asis-nav"}),a=l("button",{class:"btn sec",type:"button"},["Atrás"]),c=l("button",{class:"btn",type:"button"},["Siguiente"]);o.append(a,c,t);const d=n.map((h,p)=>{const f=l("button",{type:"button"},[l("span",{class:"paso-num"},[String(p+1)]),l("span",{class:"paso-txt"},[h])]);return f.addEventListener("click",()=>u(p)),s.append(l("li",{},[f])),f}),u=h=>{i=Math.max(0,Math.min(n.length-1,h)),d.forEach((p,f)=>{f===i?p.setAttribute("aria-current","step"):p.removeAttribute("aria-current"),p.classList.toggle("hecho",f<i)}),lt(r),r.append(l("h2",{class:"paso-titulo"},["Paso "+(i+1)+" de "+n.length+" · "+n[i]])),e(i,r),a.hidden=i===0,c.hidden=i===n.length-1,t.classList.toggle("sec",i!==n.length-1)};return a.addEventListener("click",()=>u(i-1)),c.addEventListener("click",()=>{u(i+1),s.scrollIntoView({block:"nearest"})}),{ol:s,panel:r,nav:o,mostrar:u,actual:()=>i}}function Sr(n){const e=l("div",{class:"pv"});for(const[t,i]of Object.entries(l_(n)))e.style.setProperty(t,i);return e}function _l(n,e,t){var c,d,u,h;const i=l("div",{class:"pv-logo"}),s=e==null?void 0:e.logoModo,r=t||(s==="texto"?"":st({url:(c=s==="imagen"?e==null?void 0:e.logo:n.logo)==null?void 0:c.url,publicId:(d=s==="imagen"?e==null?void 0:e.logo:n.logo)==null?void 0:d.publicId,cloud:(u=n.cloudinary)==null?void 0:u.cloudName,tamano:"mini"}));if(r&&s!=="texto")return i.append(l("img",{src:r,alt:"Logo"})),i;const o={...n.logo??{},...(e==null?void 0:e.marca)??{}},a=l("strong",{},[o.linea1||((h=n.negocio)==null?void 0:h.nombre)||"Tu tienda"]);return o.acento&&a.append(l("span",{},[o.acento])),i.append(se("bike",22),l("div",{},[a,o.bajada?l("small",{},[o.bajada]):""])),i}const Ts=n=>"$"+Math.round(n||0).toLocaleString("es-AR");function vl(n,e,t,i=3){const s=wr(n,e),r=Zg(s),o=l("article",{class:"pv-card"});o.append(t?l("img",{src:t,alt:""}):l("div",{class:"pv-sinfoto"},["Foto próximamente"])),r==="oferta"?o.append(l("span",{class:"pv-badge"},["-"+s.porcentaje+"%"])):(r==="combo"||n.combo)&&o.append(l("span",{class:"pv-badge"},["Combo"])),o.append(l("strong",{class:"pv-nombre"},[n.nombre||"Nombre del producto"])),n.dato&&o.append(l("small",{class:"pv-dato"},[n.dato]));const a=l("div",{class:"pv-precio"},[Ts(s.precio)]);return s.precio<s.lista&&a.append(l("s",{},[Ts(s.lista)])),o.append(a),n.stock>0&&n.stock<=i&&o.append(l("small",{class:"pv-ultimas"},["¡Últimas unidades!"])),n.stock<=0?o.append(l("small",{class:"pv-dato"},["Sin stock"]),l("span",{class:"pv-btn pv-btn--sec"},["Avisame cuando llegue"])):o.append(l("span",{class:"pv-btn"},["Agregar al carrito"])),o}function kr(n,e=!1){const t=l("div",{class:"selector-img"}),i=l("input",{type:"file",accept:"image/*",class:"sr",...e?{multiple:"true"}:{}}),s=l("label",{class:"btn"},[se("image",18),e?"Subir fotos desde el celular o la compu":"Subir imagen",i]);i.addEventListener("change",()=>{for(const d of[...i.files??[]]){const u=new FileReader;u.onload=()=>n({archivo:d,previa:String(u.result)}),u.readAsDataURL(d)}i.value=""});const r=de("",{inputmode:"url",placeholder:"https://res.cloudinary.com/…","aria-label":"Enlace de la imagen"}),o=l("button",{class:"btn sec",type:"button"},["Usar enlace"]),a=l("small",{class:"campo-error",role:"alert"});o.addEventListener("click",()=>{const d=r.value.trim();if(!dl(d)){a.textContent="Pegá un enlace de Cloudinary (empieza con https://res.cloudinary.com/). Si la foto está en tu celular, usá «Subir».";return}a.textContent="",r.value="",n({url:d})});const c=l("details",{class:"pegar-url"},[l("summary",{},["O pegar un enlace"]),l("div",{class:"fila"},[r,o]),a]);return t.append(s,c),t}async function g_(n){var a,c,d;const e=ml().split("/")[2];if(e)return __(n,e==="nuevo"?null:e);const t=l("div");t.append(l("div",{class:"ad-titular"},[l("h1",{},["Productos"]),je("/productos/nuevo",[se("plus",18),"Subir producto"],{class:"btn"})])),t.append(_e("Cambiá el precio y tocá «Guardar», o sumá unidades con «+ Reponer». Para fotos y textos, tocá «Editar»."));const i=Object.values(n.catalogo).sort((u,h)=>(u.nombre||"").localeCompare(h.nombre||""));if(!i.length)return t.append(l("div",{class:"card estado-vacio"},[l("p",{},["Todavía no cargaste productos."]),je("/productos/nuevo",["Subir el primero"],{class:"btn"})])),t;const s=de("",{type:"search",placeholder:"Buscar por nombre…","aria-label":"Buscar producto"});t.append(l("div",{class:"campo buscador"},[s]));const r=l("div",{class:"pl-lista"}),o=((a=n.config.stock)==null?void 0:a.umbralBajo)??3;for(const u of i){const h=l("article",{class:"pl-item"});h.dataset.nombre=(u.nombre||"").toLowerCase();const p=(c=u.fotos)==null?void 0:c[0],f=p?st({url:p.url,publicId:p.publicId,cloud:(d=n.config.cloudinary)==null?void 0:d.cloudName,tamano:"mini"}):"";h.append(f?l("img",{class:"pl-foto",src:f,alt:"",width:"64",height:"64",loading:"lazy"}):l("div",{class:"pl-foto pl-sinfoto"},[se("image",22)]));const m=l("div",{class:"pl-info"});m.append(je("/productos/"+u.id,[u.nombre],{class:"pl-nombre"}));const E=l("div",{class:"fila pl-badges"});E.append(l("span",{class:"ad-badge "+(u.visible===!1?"ad-badge--neutro":"ad-badge--exito")},[u.visible===!1?"Archivado":"En la tienda"])),u.stock<=0?E.append(l("span",{class:"ad-badge ad-badge--error"},["Sin stock"])):u.stock<=o?E.append(l("span",{class:"ad-badge ad-badge--aviso"},["Quedan "+u.stock])):E.append(l("span",{class:"ad-badge ad-badge--neutro"},[u.stock+" en stock"])),m.append(E);const T=de(String(u.precio),{inputmode:"numeric","aria-label":"Precio de "+u.nombre}),x=l("button",{class:"btn sec",type:"button"},["Guardar"]);x.addEventListener("click",async()=>{const b=Math.round(Number(T.value));if(!(b>0)){ue("Poné un precio mayor a 0.");return}const R=u.precio;await te(M(F,L("catalogo/"+u.id)),{precio:b}),await be(),ue("Precio de «"+u.nombre+"» guardado.",{texto:"Deshacer",alHacer:async()=>{await te(M(F,L("catalogo/"+u.id)),{precio:R}),await be(),Q()}})});const V=de("1",{inputmode:"numeric","aria-label":"Unidades a sumar de "+u.nombre,class:"pl-cant"}),S=l("button",{class:"btn sec",type:"button"},["+ Reponer"]);S.addEventListener("click",async()=>{const b=Math.round(Number(V.value));if(!Number.isInteger(b)||b<1||b>999){ue("Poné un número de 1 a 999.");return}const R=await(Y==null?void 0:Y.getIdToken());(await fetch(rt("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+R},body:JSON.stringify({accion:"reponer",id:u.id,cantidad:b})})).ok?ue("Sumaste "+b+" unidades a «"+u.nombre+"»."):ue("No pudimos sumar el stock."),Q()});const N=l("button",{class:"btn sec",type:"button"},[u.visible===!1?"Volver a mostrar":"Archivar"]);N.addEventListener("click",async()=>{u.visible!==!1&&!await Fn({titulo:"¿Archivar «"+u.nombre+"»?",cuerpo:"Deja de verse en la tienda y en la búsqueda. No se borra: lo podés volver a mostrar cuando quieras.",confirmar:"Archivar"})||(await te(M(F,L("catalogo/"+u.id)),{visible:u.visible===!1,actualizado:Date.now()}),await be(),ue(u.visible===!1?"Volvió a la tienda.":"Producto archivado."),Q())});const _=l("div",{class:"pl-acciones"});_.append(l("div",{class:"pl-grupo"},[l("span",{},["Precio"]),T,x]),l("div",{class:"pl-grupo"},[l("span",{},["Stock"]),V,S]),l("div",{class:"pl-grupo"},[je("/productos/"+u.id,[se("pencil",16),"Editar"],{class:"btn sec"}),N])),h.append(m,_),r.append(h)}return s.addEventListener("input",()=>{const u=s.value.trim().toLowerCase();r.querySelectorAll(".pl-item").forEach(h=>{h.hidden=!!u&&!(h.dataset.nombre||"").includes(u)})}),t.append(r),t}function __(n,e){var V;const t=e?n.catalogo[e]:null,i=l("div",{class:"asistente"});if(i.append(je("/productos",[se("arrow-left",16),"Volver a productos"],{class:"ad-volver"})),e&&!t)return i.append(l("h1",{},["No encontramos ese producto"]),l("p",{},["Puede que lo hayan borrado. Volvé a la lista."])),i;const s=(t==null?void 0:t.id)||"pb"+Date.now().toString().slice(-8),r="of-"+s,o=n.promociones[r],a=Object.values(n.categorias).filter(S=>S.tipo!=="enlace"&&!S.archivado).sort((S,N)=>S.ruta.localeCompare(N.ruta)),c={nombre:(t==null?void 0:t.nombre)||"",catId:(t==null?void 0:t.catId)||((V=a[0])==null?void 0:V.id)||"",dato:(t==null?void 0:t.dato)||"",descripcionCorta:(t==null?void 0:t.descripcionCorta)||"",slug:(t==null?void 0:t.slug)||"",codigo:(t==null?void 0:t.codigo)||"",precio:(t==null?void 0:t.precio)??0,stock:(t==null?void 0:t.stock)??1,combo:!!(t!=null&&t.combo),visible:(t==null?void 0:t.visible)!==!1,destacado:!!(t!=null&&t.destacado),oferta:o&&o.activa&&!o.archivada&&o.tipo==="porcentaje"?o.valor:0,hasta:o!=null&&o.hasta?new Date(o.hasta-3*36e5).toISOString().slice(0,10):""},d=((t==null?void 0:t.fotos)??[]).map(S=>({publicId:S.publicId,url:S.url,alt:S.alt})),u=[],h=(S,N="mini")=>{var _;return S?S.previa||st({url:S.url,publicId:S.publicId,cloud:(_=n.config.cloudinary)==null?void 0:_.cloudName,tamano:N}):""};i.append(l("h1",{},[t?"Editar «"+t.nombre+"»":"Subir un producto nuevo"]));const p=l("aside",{class:"asis-previa","aria-label":"Vista previa"}),f=()=>{var C;lt(p),p.append(l("p",{class:"pv-rotulo"},[se("eye",16),"Así lo ve el cliente en el catálogo"]));const S=Sr(n.config.diseno),N={...t??{},id:s,nombre:c.nombre,dato:c.dato,precio:c.precio,stock:c.stock,combo:c.combo,catId:c.catId,catPath:(t==null?void 0:t.catPath)??[c.catId]},_=Object.values(n.promociones).filter(g=>g.id!==r);c.oferta>0&&_.push({id:r,nombre:"Oferta",tipo:"porcentaje",valor:c.oferta,alcance:{productos:[s]},activa:!0});const b=l("div",{class:"pv-sec"});b.append(vl(N,_,h(d[0]),((C=n.config.stock)==null?void 0:C.umbralBajo)??3)),S.append(b),p.append(S),c.visible||p.append(l("p",{class:"aviso"},["Está archivado: no se ve en la tienda."]));const R=wr(N,_);R.promo&&R.promo.id!==r&&p.append(l("p",{class:"ad-ayuda"},["También le aplica la promo «"+(R.promo.nombreVisible||R.promo.nombre)+"»."]))},m=l("p",{class:"campo-error",role:"alert"}),E=l("button",{class:"btn",type:"button"},[t?"Guardar cambios":"Publicar producto"]),T=Tr(["Foto","Nombre y categoría","Precio y stock"],(S,N)=>{if(S===0){N.append(_e("La primera foto es la que se ve en la grilla del catálogo y en la búsqueda. Todas aparecen en la ficha del producto."));const _=l("div",{class:"fotos-lista"}),b=()=>{lt(_),d.length||_.append(l("p",{class:"estado-vacio"},["Todavía no hay fotos. Sin foto, en la tienda se ve «Foto próximamente»."])),d.forEach((R,C)=>{const g=l("div",{class:"foto-item"});g.append(l("img",{src:h(R),alt:""})),C===0&&g.append(l("span",{class:"ad-badge ad-badge--info"},["Principal"]));const w=l("div",{class:"fila"});if(C>0){const y=l("button",{class:"btn sec",type:"button"},["Hacer principal"]);y.addEventListener("click",()=>{d.unshift(...d.splice(C,1)),b(),f()}),w.append(y)}const I=l("button",{class:"btn sec",type:"button"},["Quitar"]);I.addEventListener("click",()=>{R.publicId&&!R.archivo&&u.push(R.publicId),d.splice(C,1),b(),f()}),w.append(I),g.append(w),_.append(g)})};b(),N.append(_,kr(R=>{d.push(R),b(),f()},!0)),N.append(l("small",{class:"campo-ayuda"},["Las fotos se achican solas antes de subir y se guardan en Cloudinary cuando tocás «"+E.textContent+"»."]))}if(S===1){const _=de(c.nombre,{maxlength:"80",autocomplete:"off"});_.addEventListener("input",()=>{c.nombre=_.value,f()}),N.append(G({label:"Nombre",ayuda:"Se ve en la tarjeta, en la ficha y en la búsqueda. Ej: «Bicicleta MTB Rodado 29».",input:_}));const b=l("select");for(const I of a){const y=l("option",{value:I.id},[I.ruta.split("/").join(" › ")]);I.id===c.catId&&(y.selected=!0),b.append(y)}b.addEventListener("change",()=>{c.catId=b.value,f()}),N.append(G({label:"Categoría",ayuda:"La sección del menú donde aparece el producto.",input:b}));const R=de(c.dato,{maxlength:"80"});R.addEventListener("input",()=>{c.dato=R.value,f()}),N.append(G({label:"Dato corto (opcional)",ayuda:"Una línea chica debajo del nombre en la tarjeta. Ej: «21 cambios · frenos a disco».",input:R}));const C=l("textarea",{maxlength:"400",rows:"3"});C.value=c.descripcionCorta,C.addEventListener("input",()=>{c.descripcionCorta=C.value}),N.append(G({label:"Descripción corta",ayuda:"Se lee en la ficha del producto, cuando el cliente lo abre.",input:C}));const g=de(c.slug,{placeholder:"se arma sola desde el nombre"});g.addEventListener("input",()=>c.slug=g.value);const w=de(c.codigo);w.addEventListener("input",()=>c.codigo=w.value),N.append(l("details",{class:"avanzado"},[l("summary",{},["Opciones avanzadas"]),G({label:"Dirección web (slug)",input:g}),G({label:"Código interno",input:w})]))}if(S===2){const _=de(c.precio?String(c.precio):"",{inputmode:"numeric",placeholder:"Ej: 250000"});_.addEventListener("input",()=>{c.precio=Math.round(Number(_.value.replace(/\D/g,"")))||0,f()}),N.append(G({label:"Precio",ayuda:"El precio normal, sin descuento. Solo números.",input:_}));const b=de(c.oferta?String(c.oferta):"",{inputmode:"numeric",placeholder:"0 = sin oferta"});b.addEventListener("input",()=>{c.oferta=Math.max(0,Math.min(90,Math.round(Number(b.value))||0)),f()});const R=l("input",{type:"date",value:c.hasta});R.addEventListener("input",()=>c.hasta=R.value),N.append(l("div",{class:"fila-campos"},[G({label:"Oferta: % de descuento",ayuda:"En la tarjeta se ve el precio tachado y la etiqueta «-X%».",input:b}),G({label:"Oferta hasta (opcional)",input:R})]));const C=l("input",{type:"checkbox"});C.checked=c.combo,C.addEventListener("change",()=>{c.combo=C.checked,f()}),N.append(l("label",{class:"interruptor"},[C,l("span",{},["Es un combo ",l("small",{},["(muestra la etiqueta «Combo»)"])])]));const g=de(String(c.stock),{inputmode:"numeric"});g.addEventListener("input",()=>{c.stock=Math.max(0,Math.round(Number(g.value))||0),f()}),N.append(G({label:"Stock (unidades disponibles)",ayuda:"Con 0 se ve «Sin stock» y el botón «Avisame». Con pocas, «¡Últimas unidades!».",input:g}));const w=l("input",{type:"checkbox"});w.checked=c.visible,w.addEventListener("change",()=>{c.visible=w.checked,f()});const I=l("input",{type:"checkbox"});I.checked=c.destacado,I.addEventListener("change",()=>c.destacado=I.checked),N.append(l("label",{class:"interruptor"},[w,l("span",{},["Mostrar en la tienda"])]),l("label",{class:"interruptor"},[I,l("span",{},["Destacar en el inicio"])]))}N.append(m)},E);E.addEventListener("click",async()=>{var _;const S=c.nombre.trim();if(S.length<2){T.mostrar(1),m.textContent="Falta el nombre del producto (mínimo 2 letras).";return}if(!(c.precio>0)){T.mostrar(2),m.textContent="Poné un precio mayor a 0.";return}E.disabled=!0,E.setAttribute("aria-busy","true");const N=E.textContent;E.textContent="Guardando…";try{const b=[];for(const I of d)if(I.archivo){const y=await Pr(I.archivo);y.cloudName&&!((_=n.config.cloudinary)!=null&&_.cloudName)&&await te(M(F,L("config/cloudinary")),{cloudName:y.cloudName}),b.push({publicId:y.publicId,url:y.url,alt:S,orden:b.length})}else b.push({publicId:I.publicId,url:I.url,alt:I.alt||S,orden:b.length});const R=[];let C=c.catId;const g=new Set;for(;C&&n.categorias[C]&&!g.has(C);)g.add(C),R.unshift(C),C=n.categorias[C].parentId;const w={...t??{id:s},id:s,nombre:S,slug:ul(c.slug||S)||s,precio:c.precio,stock:c.stock,codigo:c.codigo,dato:c.dato,descripcionCorta:c.descripcionCorta,catId:c.catId,catPath:R,visible:c.visible,destacado:c.destacado,combo:c.combo,fotos:b,actualizado:Date.now()};await Tn(M(F,L("catalogo/"+s)),JSON.parse(JSON.stringify(w))),c.oferta>0?await Tn(M(F,L("promociones/"+r)),{id:r,nombre:("Oferta "+S).slice(0,80),tipo:"porcentaje",valor:c.oferta,hasta:c.hasta?Date.parse(c.hasta+"T23:59:00-03:00"):null,alcance:{productos:[s]},activa:!0,prioridad:2,archivada:!1,actualizado:Date.now()}):o!=null&&o.activa&&await te(M(F,L("promociones/"+r)),{activa:!1,actualizado:Date.now()});for(const I of u)try{await v_(I)}catch{}await be(),ue(t?"Cambios guardados. Ya se ven en la tienda.":"Producto publicado. Ya está en la tienda."),Cr("/productos")}catch(b){m.textContent=b instanceof Error?b.message:"No pudimos guardar. Probá de nuevo.",E.disabled=!1,E.removeAttribute("aria-busy"),E.textContent=N}});const x=l("div",{class:"asis-cuerpo"});return x.append(l("div",{class:"card asis-panel"},[T.ol,T.panel,T.nav]),p),i.append(x),T.mostrar(0),f(),i}async function Pr(n,e){const t=await(Y==null?void 0:Y.getIdToken()),i=await fetch(rt("/api/cloudinary-sign"),{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify({})}),s=await i.json().catch(()=>({}));if(!i.ok)throw new Error("Cloudinary no está configurado. Cargá las variables en el entorno y reintentá. No se subió nada.");const r=await y_(n),o=new FormData;o.set("file",r,"foto.webp"),o.set("api_key",s.apiKey),o.set("timestamp",String(s.timestamp)),o.set("signature",s.signature),s.publicId?(o.set("public_id",s.publicId),o.set("overwrite","true")):o.set("folder",s.folder);const a=await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`,{method:"POST",body:o}),c=await a.json();if(!a.ok||!c.secure_url||!c.public_id)throw new Error("Cloudinary rechazó la foto.");return{publicId:c.public_id,url:c.secure_url,cloudName:s.cloudName}}async function v_(n){const e=await(Y==null?void 0:Y.getIdToken());if(!(await fetch(rt("/api/cloudinary-borrar"),{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({publicId:n})})).ok)throw new Error("No se pudo borrar la foto en Cloudinary.")}async function y_(n){const e=await createImageBitmap(n),i=Math.min(1,1600/Math.max(e.width,e.height)),s=document.createElement("canvas");s.width=Math.max(1,Math.round(e.width*i)),s.height=Math.max(1,Math.round(e.height*i));const r=s.getContext("2d");return r.fillStyle="#fff",r.fillRect(0,0,s.width,s.height),r.drawImage(e,0,0,s.width,s.height),await new Promise(a=>s.toBlob(a,"image/webp",.8))||n}async function be(){const n=await pl(),e=cl(n.categorias),t=Object.values(n.catalogo).map(s=>{const r=[];let o=s.catId;const a=new Set;for(;o&&e[o]&&!a.has(o);)a.add(o),r.unshift(o),o=e[o].parentId;return{...s,catPath:r}}),i=i_(t,e,n.config.sinonimos,Object.values(n.promociones));await Tn(M(F,L("indiceBusqueda")),i),await te(M(F,L("config")),{version:Date.now()})}function b_(n,e){const t=new Set([e]);let i=!0;for(;i;){i=!1;for(const s of Object.values(n))s.parentId&&t.has(s.parentId)&&!t.has(s.id)&&(t.add(s.id),i=!0)}return t}function E_(n,e){let t=0;const i=(s,r)=>{r>t&&(t=r);for(const o of Object.values(n))o.parentId===s&&!o.archivado&&i(o.id,r+1)};return i(e,0),t}function w_(n){const e=l("div");e.append(l("h1",{},["Categorías"])),e.append(l("p",{},["Máximo 3 niveles. Las vacías no se muestran en la tienda. No se archiva una rama con productos o hijos."]));const t=l("div"),i=(u,h)=>{const p=Object.values(n.categorias).filter(f=>(f.parentId||null)===u&&!f.archivado).sort((f,m)=>f.orden-m.orden);for(const f of p){const m=l("div",{class:"fila",style:`padding-left:${h*16}px`}),E=Object.values(n.catalogo).filter(_=>(_.catPath??[]).includes(f.id)||_.catId===f.id).length;m.append(l("strong",{},[f.nombreCorto||f.nombre])),m.append(l("span",{},[` /${f.ruta} · nivel ${f.profundidad} · ${f.tipo==="enlace"?"enlace":E+" productos"}`])),!E&&f.tipo!=="enlace"&&m.append(l("span",{class:"aviso"},["Sin productos (oculta en la tienda)"]));const T=l("button",{class:"btn sec",type:"button"},["Subir"]);T.addEventListener("click",()=>Qo(n,f,-1));const x=l("button",{class:"btn sec",type:"button"},["Bajar"]);x.addEventListener("click",()=>Qo(n,f,1));const V=l("button",{class:"btn sec",type:"button"},["Editar"]);V.addEventListener("click",()=>{nn=f.id,Q()});const S=l("button",{class:"btn sec",type:"button"},[f.visible===!1?"Mostrar":"Ocultar"]);S.addEventListener("click",async()=>{if(f.visible===!1){await te(M(F,L(`categorias/${f.id}`)),{visible:!0,ocultarProductos:!1}),await be(),Q();return}const _=l("div",{class:"card",role:"group","aria-label":`Ocultar ${f.nombre}`});_.append(l("p",{},[`¿Cómo querés ocultar «${f.nombre}»?`])),_.append(l("p",{},["Solo ocultar del menú: la categoría deja de verse. Sus productos siguen en la tienda."])),_.append(l("p",{},["Ocultar también sus productos: dejan de verse en la tienda y en la búsqueda."]));const b=l("button",{class:"btn sec",type:"button"},["Solo ocultar del menú"]),R=l("button",{class:"btn sec",type:"button"},["Ocultar también sus productos"]);b.addEventListener("click",async()=>{await te(M(F,L(`categorias/${f.id}`)),{visible:!1,ocultarProductos:!1}),await be(),Q()}),R.addEventListener("click",async()=>{await te(M(F,L(`categorias/${f.id}`)),{visible:!1,ocultarProductos:!0}),await be(),Q()}),_.append(b,R),m.append(_)});const N=l("button",{class:"btn sec",type:"button"},["Archivar"]);N.addEventListener("click",async()=>{const _=$g(f.id,n.categorias,Object.values(n.catalogo));if(!_.ok){Fn({titulo:`No se puede archivar «${f.nombre}»`,cuerpo:`Tiene ${_.productos} productos y ${_.hijas} subcategorías. Movelos antes de seguir.`,confirmar:"Entendido"});return}await te(M(F,L(`categorias/${f.id}`)),{archivado:!0,visible:!1}),await be(),Q()}),m.append(T,x,V,S,N),t.append(m),h<2&&i(f.id,h+1)}};i(null,0),e.append(t);const s=nn?n.categorias[nn]:null,r=l("form",{class:"card"});r.append(l("h2",{},[s?`Editar ${s.nombre}`:"Nueva categoría"])),r.append(H("Nombre","nombre","text",(s==null?void 0:s.nombre)||"")),r.append(H("Slug (vacío = desde el nombre)","slug","text",(s==null?void 0:s.slug)||""));const o=l("select",{name:"parentId"}),a=l("option",{value:""},["Nivel superior"]);s!=null&&s.parentId||a.setAttribute("selected",""),o.append(a);const c=s?E_(n.categorias,s.id):0,d=s?b_(n.categorias,s.id):new Set;for(const u of Object.values(n.categorias).filter(h=>!h.archivado&&h.tipo!=="enlace")){if(d.has(u.id)||u.profundidad+1+c>3)continue;const h=l("option",{value:u.id},[u.ruta]);(s==null?void 0:s.parentId)===u.id&&h.setAttribute("selected",""),o.append(h)}if(r.append(l("label",{class:"campo"},[l("span",{},["Padre"]),o])),r.append(H("Ícono (nombre Lucide)","icono","text",(s==null?void 0:s.icono)||"bike")),r.append(l("button",{class:"btn",type:"submit"},[s?"Guardar cambios":"Guardar categoría"])),s){const u=l("button",{class:"btn sec",type:"button"},["Cancelar"]);u.addEventListener("click",()=>{nn=null,Q()}),r.append(u)}return r.addEventListener("submit",async u=>{u.preventDefault();const h=new FormData(r),p=String(h.get("nombre")||"").trim();if(p.length<2)return;const f=String(h.get("parentId")||"")||null,m=f?n.categorias[f]:null,E=m?m.profundidad+1:1;if(E+c>3){ue("El menú admite hasta 3 niveles. Para afinar (talle, rodado), usá un filtro.");return}const T=ul(String(h.get("slug")||p)),x=(s==null?void 0:s.id)||T;if(!T||Object.values(n.categorias).some(g=>g.slug===T&&g.id!==x)){ue("Esa dirección ya la usa otra categoría. Probá con otra.");return}const V={...s??{},id:x,nombre:p,nombreCorto:s!=null&&s.nombreCorto&&s.nombreCorto!==s.nombre?s.nombreCorto:p,slug:T,parentId:f,ruta:m?`${m.ruta}/${T}`:T,orden:(s==null?void 0:s.orden)??Bg(Object.values(n.categorias).filter(g=>(g.parentId||null)===f&&!g.archivado)),visible:(s==null?void 0:s.visible)!==!1,tipo:(s==null?void 0:s.tipo)==="enlace"?"enlace":"arbol",href:(s==null?void 0:s.tipo)==="enlace"?s.href:void 0,icono:String(h.get("icono")||""),filtros:(s==null?void 0:s.filtros)??[],profundidad:E,archivado:!1},S=(s==null?void 0:s.tipo)==="enlace"?{...n.categorias,[x]:{...s,nombre:V.nombre,nombreCorto:V.nombreCorto,visible:V.visible}}:{...n.categorias,[x]:V},N=cl(S),_={};for(const[g,w]of Object.entries(N)){const I=n.categorias[g];(!I||I.ruta!==w.ruta||I.parentId!==w.parentId||I.nombre!==w.nombre||I.orden!==w.orden||I.profundidad!==w.profundidad||I.slug!==w.slug||I.visible!==w.visible||g===x)&&(_[g]=JSON.parse(JSON.stringify(w)))}Object.keys(_).length&&await te(M(F,L("categorias")),_);const b={...n.redirecciones};let R=!1;for(const g of Object.values(n.categorias)){const w=N[g.id];w&&g.ruta&&w.ruta!==g.ruta&&(b[Hg(g.ruta)]=`/categoria/${w.ruta}`,R=!0)}R&&await te(M(F,L("redirecciones")),b);const C={};for(const g of Object.values(n.catalogo)){const w=Wg(N,g.catId);JSON.stringify(w)!==JSON.stringify(g.catPath??[])&&(C[`${g.id}/catPath`]=w)}Object.keys(C).length&&await te(M(F,L("catalogo")),C),nn=null,await be(),Q()}),e.append(r),e}async function Qo(n,e,t){const i=Object.values(n.categorias).filter(u=>(u.parentId||null)===(e.parentId||null)&&!u.archivado).sort((u,h)=>u.orden-h.orden),s=i.findIndex(u=>u.id===e.id),r=s+t;if(r<0||r>=i.length)return;i[s],i[r];const o=i.slice(),a=o[s];o[s]=o[r],o[r]=a;const c=Vg(o),d={};for(const[u,h]of Object.entries(c))d[`${u}/orden`]=h;await te(M(F,L("categorias")),d),Q()}function I_(n){var u,h;const e=l("div");e.append(l("h1",{},["Promociones"])),e.append(l("p",{},["Si dos promociones aplican al mismo producto, en la tienda queda la que deja el precio más bajo. No se acumulan."]));const t=l("table");for(const p of Object.values(n.promociones).filter(f=>!f.archivada)){const f=l("tr"),m=l("button",{class:"btn sec",type:"button"},["Editar"]);m.addEventListener("click",()=>{kt=p.id,Q()});const E=l("button",{class:"btn sec",type:"button"},[p.activa?"Desactivar":"Activar"]);E.addEventListener("click",async()=>{await te(M(F,L(`promociones/${p.id}`)),{activa:!p.activa,actualizado:Date.now()}),await be(),Q()});const T=l("button",{class:"btn sec",type:"button"},["Archivar"]);T.addEventListener("click",async()=>{await te(M(F,L(`promociones/${p.id}`)),{archivada:!0,activa:!1,actualizado:Date.now()}),kt===p.id&&(kt=null),await be(),Q()}),f.append(l("td",{},[p.nombre]),l("td",{},[p.tipo]),l("td",{},[String(p.valor)]),l("td",{},[p.activa?"Activa":"Inactiva"]),l("td",{},[m,E,T])),t.append(f)}e.append(t);const i=kt?n.promociones[kt]:null,s=l("form",{class:"card"});s.append(l("h2",{},[i?`Editar ${i.nombre}`:"Nueva promoción"])),s.append(H("Nombre interno","nombre","text",(i==null?void 0:i.nombre)||"")),s.append(H("Nombre visible","nombreVisible","text",(i==null?void 0:i.nombreVisible)||""));const r=l("select",{name:"tipo"});for(const[p,f]of[["porcentaje","Porcentaje"],["precio_fijo","Precio fijo"],["combo","Combo"]]){const m=l("option",{value:p},[f]);((i==null?void 0:i.tipo)||"porcentaje")===p&&m.setAttribute("selected",""),r.append(m)}s.append(l("label",{class:"campo"},[l("span",{},["Tipo"]),r])),s.append(H("Valor (porcentaje o precio)","valor","number",i?String(i.valor):"10"));const o=i!=null&&i.hasta?new Date(i.hasta).toISOString().slice(0,10):"";s.append(H("Hasta (AAAA-MM-DD, vacío = sin fin)","hasta","text",o));const a=l("fieldset",{class:"card"});a.append(l("legend",{},["Categorías"]));for(const p of Object.values(n.categorias).filter(f=>!f.archivado&&f.tipo!=="enlace")){const f=l("input",{type:"checkbox",name:"categorias",value:p.id});f.checked=!!((u=i==null?void 0:i.alcance.categorias)!=null&&u.includes(p.id)),a.append(l("label",{},[f,` ${p.nombre}`]))}const c=l("fieldset",{class:"card"});c.append(l("legend",{},["Productos"]));for(const p of Object.values(n.catalogo)){const f=l("input",{type:"checkbox",name:"productos",value:p.id});f.checked=!!((h=i==null?void 0:i.alcance.productos)!=null&&h.includes(p.id)),c.append(l("label",{},[f,` ${p.nombre}`]))}s.append(a,c);const d=l("input",{type:"checkbox",name:"activa"});return d.checked=i?i.activa:!0,s.append(l("label",{},[d," Activa"])),s.append(l("button",{class:"btn",type:"submit"},[i?"Guardar cambios":"Guardar promoción"])),s.addEventListener("submit",async p=>{p.preventDefault();const f=new FormData(s),m=(i==null?void 0:i.id)||"promo"+Date.now().toString().slice(-6),E=String(f.get("hasta")||""),T={id:m,nombre:String(f.get("nombre")||"Promoción"),nombreVisible:String(f.get("nombreVisible")||""),tipo:String(f.get("tipo")),valor:Number(f.get("valor")||0),desde:(i==null?void 0:i.desde)??null,hasta:E?Date.parse(E+"T23:59:00-03:00"):null,alcance:{productos:f.getAll("productos").map(String),categorias:f.getAll("categorias").map(String)},activa:d.checked,prioridad:(i==null?void 0:i.prioridad)??1,archivada:!1,actualizado:Date.now()};await Tn(M(F,L(`promociones/${m}`)),T),kt=null,await be(),Q()}),e.append(s),e}function C_(n){const e=l("div");e.append(l("h1",{},["Publicidad"])),e.append(l("p",{},["Franjas, avisos del inicio o listados. La imagen se sube a Cloudinary cuando la cuenta esté lista."]));for(const s of Object.values(n.banners))e.append(l("div",{class:"card"},[`${s.titulo||""} · ${s.ubicacion} · ${s.activa?"activa":"inactiva"}`,l("div",{},[s.texto||""])]));const t=l("form",{class:"card"});t.append(H("Título","titulo")),t.append(H("Texto","texto")),t.append(H("Link interno o https","href","text","/"));const i=l("select",{name:"ubicacion"});for(const s of["barra","home","listado","popup"])i.append(l("option",{value:s},[s]));return t.append(l("label",{class:"campo"},[l("span",{},["Ubicación"]),i])),t.append(l("button",{class:"btn",type:"submit"},["Publicar"])),t.addEventListener("submit",async s=>{s.preventDefault();const r=new FormData(t),o="b"+Date.now().toString().slice(-6);await Tn(M(F,L(`banners/${o}`)),{id:o,titulo:String(r.get("titulo")||""),texto:String(r.get("texto")||""),href:String(r.get("href")||""),ubicacion:String(r.get("ubicacion")||"home"),activa:!0,orden:10}),Q()}),e.append(t),e}function T_(n){var h,p,f,m,E,T,x,V,S,N,_,b,R,C,g,w,I,y,O,k,D,re;const e=l("div");e.append(l("h1",{},["Datos del negocio"])),e.append(_e("Datos legales, ubicación, horarios, reseñas, medios de pago, taller y cuotas. El logo, los colores y los textos están en «Diseño y marca»; la portada y los avisos, en «Portada y textos»."));const t=n.config.negocio,i=n.config.horarios,s=l("div",{class:"card"});s.append(l("h2",{},["Pendiente de confirmar"]));const r=l("ul");r.append(l("li",{},["Envíos: hoy la tienda muestra solo «Retiro en el local». Más adelante se pueden sumar zonas y tarifas de envío (config → envio → zonas); con zonas cargadas vuelve a aparecer la opción de envío en el checkout."])),r.append(l("li",{},["Medios de pago: efectivo y transferencia figuran en la tienda, pendientes de confirmación final. Mercado Pago se conecta desde «Mercado Pago»; mientras no esté conectado, el checkout ofrece reservar por WhatsApp."])),r.append(l("li",{},["Políticas: falta cargar razón social y CUIT (abajo). Cambios y devoluciones: 30 días."])),r.append(l("li",{},["Fotos: la subida usa Cloudinary. Si las variables de Cloudinary no están cargadas en Netlify, la foto no se sube y te avisamos."])),s.append(r),e.append(s);const o=l("form",{class:"card"});o.append(l("h2",{},["Negocio"])),o.append(H("Nombre","nombre","text",t.nombre)),o.append(H("Dirección","direccion","text",t.direccion)),o.append(H("WhatsApp (549…)","whatsapp","text",t.whatsapp||"")),o.append(H("Teléfono","telefono","text",t.telefono||"")),o.append(H("Email","email","text",t.email||"")),o.append(H("Instagram (link)","ig","text",((h=t.redes)==null?void 0:h.ig)||"")),o.append(H("Link de Google Maps","mapaUrl","text",t.mapaUrl||"")),o.append(H("Mapa embebido (URL con output=embed)","mapaEmbed","text",t.mapaEmbed||"")),o.append(H("CUIT (pendiente)","cuit","text",t.cuit||"")),o.append(H("Razón social (pendiente)","razonSocial","text",t.razonSocial||"")),o.append(l("h2",{},["Horarios por día"])),o.append(l("p",{},["Formato 09:30. Cada día tiene su horario."]));const a=[["lun","Lunes",((p=i.dias)==null?void 0:p.lun)??i.lun_vie],["mar","Martes",((f=i.dias)==null?void 0:f.mar)??i.lun_vie],["mie","Miércoles",((m=i.dias)==null?void 0:m.mie)??i.lun_vie],["jue","Jueves",((E=i.dias)==null?void 0:E.jue)??i.lun_vie],["vie","Viernes",((T=i.dias)==null?void 0:T.vie)??i.lun_vie],["sab","Sábado",((x=i.dias)==null?void 0:x.sab)??i.sab],["dom","Domingo",((V=i.dias)==null?void 0:V.dom)??i.dom]];for(const[ee,B,Ne]of a)o.append(l("div",{class:"fila-campos"},[H(B+" abre",ee+"A","text",Ne.abre),H(B+" cierra",ee+"C","text",Ne.cierra)]));o.append(l("h2",{},["Reseñas de Google"])),o.append(H("Puntaje (ej: 5)","resPuntaje","text",((S=n.config.resenas)==null?void 0:S.puntaje)!=null?String(n.config.resenas.puntaje):"")),o.append(H("Cantidad de reseñas","resCantidad","number",((N=n.config.resenas)==null?void 0:N.cantidad)!=null?String(n.config.resenas.cantidad):"")),o.append(H("Link a las reseñas","resUrl","text",((_=n.config.resenas)==null?void 0:_.url)||"")),o.append(l("h2",{},["Medios de pago y taller"])),o.append(H("Medios de pago (separados por coma)","medios","text",(((b=n.config.pagos)==null?void 0:b.medios)??[]).join(", ")));const c=(C=(R=n.config.servicios)==null?void 0:R.paquetes)==null?void 0:C.find(ee=>ee.id==="completo");o.append(H("Precio del service completo (mano de obra)","precioService","number",c!=null&&c.precioDesde?String(c.precioDesde):"")),o.append(l("h2",{},["Cuotas en la ficha"])),o.append(l("p",{},["Si lo activás, el producto dice «Hasta N cuotas…» con Mercado Pago. No se calcula el monto de cada cuota. El pago sigue siendo online."]));const d=l("input",{type:"checkbox",name:"cuotasActivo"});d.checked=!!((w=(g=n.config.pagos)==null?void 0:g.cuotas)!=null&&w.activo),o.append(l("label",{class:"campo"},[d," Mostrar la línea de cuotas"])),o.append(H("Cantidad de cuotas","cuotasCantidad","number",(y=(I=n.config.pagos)==null?void 0:I.cuotas)!=null&&y.cantidad?String((k=(O=n.config.pagos)==null?void 0:O.cuotas)==null?void 0:k.cantidad):""));const u=l("input",{type:"checkbox",name:"cuotasSin"});return u.checked=!!((re=(D=n.config.pagos)==null?void 0:D.cuotas)!=null&&re.sinInteres),o.append(l("label",{class:"campo"},[u," Sin interés"])),o.append(l("button",{class:"btn",type:"submit"},["Guardar contenido"])),o.addEventListener("submit",async ee=>{ee.preventDefault();const B=new FormData(o),Ne=B.get("cuotasActivo")==="on",Tt=B.get("cuotasCantidad")===""||B.get("cuotasCantidad")==null?null:Math.round(Number(B.get("cuotasCantidad"))),Ar=Yg(Ne,Tt);if(Ar){o.append(l("p",{role:"alert"},[Ar]));return}const Nr=(Ie,Un)=>{const Dr=String(B.get(Ie)||"").trim();return/^\d{1,2}:\d{2}$/.test(Dr)?Dr.padStart(5,"0"):Un},Qt={};for(const[Ie,,Un]of a)Qt[Ie]={abre:Nr(Ie+"A",Un.abre),cierra:Nr(Ie+"C",Un.cierra)};const Fi=Number(String(B.get("resPuntaje")||"").replace(",",".")),Rr=Math.round(Number(B.get("resCantidad")||0)),yl=String(B.get("medios")||"").split(",").map(Ie=>Ie.trim()).filter(Boolean),Or=Math.round(Number(B.get("precioService")||0)),xr=n.config.servicios?{...n.config.servicios,paquetes:(n.config.servicios.paquetes??[]).map(Ie=>Ie.id==="completo"?{...Ie,precioDesde:Or>0?Or:null}:Ie)}:void 0;await te(M(F,L("config")),{version:Date.now(),negocio:{...t,nombre:String(B.get("nombre")),direccion:String(B.get("direccion")),whatsapp:String(B.get("whatsapp")),telefono:String(B.get("telefono")),email:String(B.get("email")),cuit:String(B.get("cuit")),razonSocial:String(B.get("razonSocial")),legalesPendiente:!(String(B.get("cuit")).trim()&&String(B.get("razonSocial")).trim()),mapaUrl:String(B.get("mapaUrl")||""),mapaEmbed:String(B.get("mapaEmbed")||""),redes:{...t.redes??{},ig:String(B.get("ig")||"")}},horarios:{lun_vie:Qt.vie,sab:Qt.sab,dom:Qt.dom,dias:Qt},resenas:{...n.config.resenas??{},puntaje:Fi>0&&Fi<=5?Fi:null,cantidad:Rr>0?Rr:null,url:String(B.get("resUrl")||"")},...xr?{servicios:xr}:{},pagos:{...n.config.pagos??{},medios:yl,cuotas:{activo:Ne,cantidad:Ne?Tt:null,sinInteres:B.get("cuotasSin")==="on"}}}),Q()}),e.append(o),e}function S_(n){var E,T,x,V,S,N,_,b,R;const e=n.config,t={...Go,logoModo:(E=e.logo)!=null&&E.url||(T=e.logo)!=null&&T.publicId?"imagen":"texto",...e.diseno??{}};t.marca={linea1:((x=e.logo)==null?void 0:x.linea1)||"",acento:((V=e.logo)==null?void 0:V.acento)||"",bajada:((S=e.logo)==null?void 0:S.bajada)||"",...((N=e.diseno)==null?void 0:N.marca)??{}},!t.logo&&((_=e.logo)!=null&&_.url||(b=e.logo)!=null&&b.publicId)&&(t.logo={url:e.logo.url,publicId:e.logo.publicId,alt:e.logo.alt});let i=null,s=((R=e.negocio)==null?void 0:R.nombre)||"";const r={...e.textos??{}},o=l("div",{class:"asistente"});o.append(l("h1",{},["Diseño y marca"])),o.append(_e("Elegí cómo se ve tu tienda. A la derecha (o abajo en el celular) ves el cambio al instante. Se publica cuando tocás «Guardar cambios»."));const a=l("aside",{class:"asis-previa","aria-label":"Vista previa"}),c=Object.values(n.catalogo).find(C=>{var g;return C.visible!==!1&&((g=C.fotos)==null?void 0:g.length)})||Object.values(n.catalogo)[0],d=()=>{var k,D,re,ee,B,Ne;lt(a),a.append(l("p",{class:"pv-rotulo"},[se("eye",16),"Vista previa de la tienda"]));const C=Sr(t);(k=e.aviso)!=null&&k.activo&&e.aviso.texto&&C.append(l("div",{class:"pv-aviso"},[e.aviso.texto])),C.append(l("div",{class:"pv-head"},[_l({...e,negocio:{...e.negocio,nombre:s}},t,i==null?void 0:i.previa),se("shopping-cart",20)]));const g=(D=e.hero)==null?void 0:D[0],w=l("div",{class:"pv-hero"}),I=g!=null&&g.imagen?st({url:g.imagen.url,publicId:g.imagen.publicId,cloud:(re=e.cloudinary)==null?void 0:re.cloudName,tamano:"grande"}):"";I&&(w.style.backgroundImage='linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("'+I+'")'),w.append(l("h3",{},[(g==null?void 0:g.titulo)||"Título de la portada"])),g!=null&&g.subtitulo&&w.append(l("p",{},[g.subtitulo])),w.append(l("span",{class:"pv-btn"},[(g==null?void 0:g.boton)||"Ver productos"])),C.append(w);const y=l("div",{class:"pv-sec"});if(y.append(l("h4",{class:"pv-titulo"},[r.departamentos||"Departamentos"])),y.append(l("p",{class:"pv-texto"},["Así se lee el texto común de la tienda, con su tamaño y tipo de letra."])),c){const Tt=(ee=c.fotos)==null?void 0:ee[0];y.append(vl(c,Object.values(n.promociones),Tt?st({url:Tt.url,publicId:Tt.publicId,cloud:(B=e.cloudinary)==null?void 0:B.cloudName,tamano:"mini"}):"",((Ne=e.stock)==null?void 0:Ne.umbralBajo)??3))}C.append(y),a.append(C),Cs(t.colorTexto||"#1A1A1A",t.colorFondo||"#FFFFFF")<4.5&&a.append(l("p",{class:"aviso"},["Ojo: el texto se lee poco sobre ese fondo. Probá un texto más oscuro o un fondo más claro."]))},u=l("button",{class:"btn",type:"button"},["Guardar cambios"]),h=l("p",{class:"campo-error",role:"alert"}),p=Tr(["Logo","Colores","Letra","Textos"],(C,g)=>{var w;if(C===0){g.append(_e("El logo va arriba a la izquierda en todas las páginas de la tienda."));const I=l("div",{class:"opciones",role:"radiogroup","aria-label":"Tipo de logo"});for(const[y,O]of[["texto","Usar texto"],["imagen","Usar una imagen"]]){const k=l("input",{type:"radio",name:"logoModo",value:y});k.checked=t.logoModo===y,k.addEventListener("change",()=>{t.logoModo=y,p.mostrar(0),d()}),I.append(l("label",{class:"opcion"},[k,l("span",{},[O])]))}if(g.append(I),t.logoModo==="imagen"){const y=(i==null?void 0:i.previa)||(t.logo?st({url:t.logo.url,publicId:t.logo.publicId,cloud:(w=e.cloudinary)==null?void 0:w.cloudName,tamano:"mini"}):"");y&&g.append(l("div",{class:"logo-actual"},[l("img",{src:y,alt:"Logo actual"})])),g.append(kr(O=>{O.url?(t.logo={url:O.url,alt:s},i=null):i=O,p.mostrar(0),d()})),g.append(l("small",{class:"campo-ayuda"},["Ideal: PNG con fondo transparente, horizontal. Se ve sobre la barra oscura de arriba."]))}else{const y=t.marca;for(const[O,k,D]of[["linea1","Nombre en el logo","Ej: «PUNTO»"],["acento","Palabra en color","Va pegada y en el color principal. Ej: «BICI»"],["bajada","Bajada chica (opcional)","Una línea fina abajo. Ej: «MAR DEL PLATA»"]]){const re=de(y[O]||"",{maxlength:"30"});re.addEventListener("input",()=>{y[O]=re.value,d()}),g.append(G({label:k,ayuda:D,input:re}))}}}if(C===1){g.append(_e("Elegí una combinación lista con un toque, o ajustá cada color a mano."));const I=l("div",{class:"paletas"});for(const y of o_){const O=l("button",{type:"button",class:"paleta","aria-pressed":String(t.paleta===y.id)},[l("span",{class:"paleta-muestras","aria-hidden":"true"},[y.colorOscuro,y.colorPrincipal,y.colorFondo].map(k=>l("i",{style:"background:"+k}))),y.nombre]);O.addEventListener("click",()=>{Object.assign(t,{paleta:y.id,colorPrincipal:y.colorPrincipal,colorFondo:y.colorFondo,colorTexto:y.colorTexto,colorOscuro:y.colorOscuro}),p.mostrar(1),d()}),I.append(O)}g.append(I);for(const[y,O,k]of[["colorPrincipal","Color principal","Botones «Agregar al carrito», ofertas y detalles."],["colorOscuro","Color de la barra de arriba","La cabecera con el logo y la barra de avisos."],["colorFondo","Color de fondo","El fondo de las páginas."],["colorTexto","Color del texto","Títulos y textos comunes."]]){const D=l("input",{type:"color",value:t[y]||"#000000"});D.addEventListener("input",()=>{t[y]=D.value.toUpperCase(),t.paleta="propia",d()}),g.append(G({label:O,ayuda:k,input:l("div",{class:"color-fila"},[D,l("code",{},[t[y]||""])])}))}}if(C===2){g.append(_e("Todas son fáciles de leer en el celular. Tocá una y mirá la vista previa."));const I=(O,k,D)=>{const re=l("fieldset",{class:"opciones"});re.append(l("legend",{},[O]));for(const ee of D){const B=l("input",{type:"radio",name:k,value:ee.id});B.checked=t[k]===ee.id,B.addEventListener("change",()=>{t[k]=ee.id,d()}),re.append(l("label",{class:"opcion"},[B,l("span",{style:"font-family:"+ee.pila+(ee.cursiva?";font-style:italic;font-weight:800":"")},[ee.nombre])]))}return re};g.append(I("Letra de los textos","fuente",Es.filter(O=>!O.soloTitulos))),g.append(I("Letra de los títulos","fuenteTitulos",Es));const y=l("fieldset",{class:"opciones opciones--fila"});y.append(l("legend",{},["Tamaño del texto"]));for(const[O,k]of Object.entries(ws)){const D=l("input",{type:"radio",name:"tamano",value:O});D.checked=t.tamano===O,D.addEventListener("change",()=>{t.tamano=O,d()}),y.append(l("label",{class:"opcion"},[D,l("span",{},[k.nombre])]))}g.append(y)}if(C===3){g.append(_e("El nombre de la tienda y los textos fijos que se ven en botones, títulos y avisos."));const I=de(s,{maxlength:"80"});I.addEventListener("input",()=>{s=I.value,d()}),g.append(G({label:"Nombre de la tienda",ayuda:"Aparece en la pestaña del navegador, en el pie y cuando compartís el link.",input:I}));const y=de("",{type:"search",placeholder:"Buscar un texto…","aria-label":"Buscar un texto"});g.append(l("div",{class:"campo buscador"},[y]));const O=l("div",{class:"textos-lista"});for(const k of Object.keys(r).sort()){const D=de(r[k],{maxlength:"2000"});D.addEventListener("input",()=>{r[k]=D.value,k==="departamentos"&&d()});const re=G({label:k.replace(/([A-Z])/g," $1").replace(/^./,ee=>ee.toUpperCase()),input:D});re.dataset.buscar=(k+" "+r[k]).toLowerCase(),O.append(re)}y.addEventListener("input",()=>{const k=y.value.trim().toLowerCase();O.querySelectorAll(".campo").forEach(D=>D.hidden=!!k&&!(D.dataset.buscar||"").includes(k))}),g.append(O)}g.append(h)},u),f=l("button",{class:"btn sec",type:"button"},["Volver al diseño original"]);f.addEventListener("click",async()=>{await Fn({titulo:"¿Volver al diseño original?",cuerpo:"Vuelven los colores rojo y negro, la letra y el tamaño de siempre. El logo y los textos no cambian.",confirmar:"Volver al original"})&&(Object.assign(t,Go,{paleta:"punto-bici"}),p.mostrar(p.actual()),d())}),u.addEventListener("click",async()=>{if(!s.trim()){p.mostrar(3),h.textContent="La tienda necesita un nombre.";return}u.disabled=!0,u.setAttribute("aria-busy","true"),u.textContent="Guardando…";try{if(t.logoModo==="imagen"&&(i!=null&&i.archivo)){const g=await Pr(i.archivo);t.logo={publicId:g.publicId,url:g.url,alt:s},i=null}const C=JSON.parse(JSON.stringify({...t,actualizado:Date.now()}));await te(M(F,L("config")),{diseno:C,textos:r,"negocio/nombre":s.trim(),version:Date.now()}),ue("Diseño guardado. Ya se ve en la tienda."),Q()}catch(C){h.textContent=C instanceof Error?C.message:"No pudimos guardar. Probá de nuevo.",u.disabled=!1,u.removeAttribute("aria-busy"),u.textContent="Guardar cambios"}}),p.nav.append(f);const m=l("div",{class:"asis-cuerpo"});return m.append(l("div",{class:"card asis-panel"},[p.ol,p.panel,p.nav]),a),o.append(m),p.mostrar(0),d(),o}function k_(n){var T,x,V,S,N,_,b,R,C;const e=n.config,t={id:"h1",titulo:"",activo:!0,...((T=e.hero)==null?void 0:T[0])??{}},i=(e.atajos??[]).slice(0,3).map(g=>({...g}));for(;i.length<3;)i.push({id:"a"+(i.length+1),titulo:"",href:"/productos"});const s={avisoActivo:((x=e.aviso)==null?void 0:x.activo)!==!1&&!!((V=e.aviso)!=null&&V.texto),avisoTexto:((S=e.aviso)==null?void 0:S.texto)||"",notaEnvio:((N=e.envio)==null?void 0:N.nota)||"",gratisDesde:(_=e.envio)!=null&&_.gratisDesde?String(e.envio.gratisDesde):"",whatsapp:((b=e.negocio)==null?void 0:b.whatsapp)||"",telefono:((R=e.negocio)==null?void 0:R.telefono)||"",direccion:((C=e.negocio)==null?void 0:C.direccion)||""};let r=null;const o=l("div",{class:"asistente"});o.append(l("h1",{},["Portada, avisos y textos"])),o.append(_e("Lo primero que ve quien entra a la tienda. Cuando tocás un campo, en la vista previa se marca qué parte cambia."));const a=l("aside",{class:"asis-previa","aria-label":"Vista previa"});let c="";const d=()=>{var k;lt(a),a.append(l("p",{class:"pv-rotulo"},[se("eye",16),"Así queda la página de inicio"]));const g=Sr(e.diseno),w=(D,re,ee,B="")=>l("div",{class:"pv-zona "+B+(c===D?" on":""),"data-nombre":re},ee);g.append(w("barra","Barra de avisos",[s.avisoActivo&&s.avisoTexto?s.avisoTexto:"(barra de avisos apagada)"],"pv-aviso"+(s.avisoActivo?"":" pv-apagado"))),g.append(l("div",{class:"pv-head"},[_l(e,e.diseno),se("shopping-cart",20)]));const I=w("hero","Portada",[],"pv-hero"),y=(r==null?void 0:r.previa)||(t.imagen?st({url:t.imagen.url,publicId:t.imagen.publicId,cloud:(k=e.cloudinary)==null?void 0:k.cloudName,tamano:"grande"}):"");y&&(I.style.backgroundImage='linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("'+y+'")'),I.append(l("h3",{},[t.titulo||"Título de la portada"])),t.subtitulo&&I.append(l("p",{},[t.subtitulo])),t.boton&&I.append(l("span",{class:"pv-btn"},[t.boton])),g.append(I),g.append(w("atajos","Atajos",i.filter(D=>D.titulo).map(D=>l("div",{class:"pv-atajo"},[l("strong",{},[D.titulo]),D.texto?l("small",{},[D.texto]):""])),"pv-atajos")),g.append(w("envios","Envíos",[l("strong",{},["Envíos"]),l("small",{},[s.notaEnvio||"Sin nota de envíos"]),s.gratisDesde?l("small",{},["Gratis desde "+Ts(Number(s.gratisDesde))]):""],"pv-sec pv-info")),g.append(w("contacto","Contacto",[l("strong",{},["Contacto"]),l("small",{},[s.direccion||"Dirección"]),l("small",{},[s.whatsapp?"WhatsApp "+s.whatsapp:"Sin WhatsApp"]),s.telefono?l("small",{},["Tel. "+s.telefono]):""],"pv-sec pv-info pv-pie")),a.append(g);const O=g.querySelector(".pv-zona.on");O&&matchMedia("(min-width:1024px)").matches&&O.scrollIntoView({block:"nearest"})},u=(g,w)=>(g.addEventListener("focusin",()=>{c=w,d()}),g),h=(g,w,I={})=>{const y=de(g,I);return y.addEventListener("input",()=>{w(y.value),d()}),y},p=l("button",{class:"btn",type:"button"},["Guardar cambios"]),f=l("p",{class:"campo-error",role:"alert"}),m=Tr(["Barra de avisos","Portada","Atajos","Envíos","Contacto"],(g,w)=>{var I;if(g===0){w.append(_e("La franja finita arriba de todo. Sirve para avisos cortos: «Envíos gratis en MdP», «Cerrado el feriado»."));const y=l("input",{type:"checkbox"});y.checked=s.avisoActivo,y.addEventListener("change",()=>{s.avisoActivo=y.checked,c="barra",d()}),w.append(u(l("label",{class:"interruptor"},[y,l("span",{},["Mostrar la barra de avisos"])]),"barra")),w.append(u(G({label:"Texto del aviso",input:h(s.avisoTexto,O=>s.avisoTexto=O,{maxlength:"140"})}),"barra"))}if(g===1){w.append(_e("El cartel grande de la página de inicio: imagen, título, frase y botón."));const y=(r==null?void 0:r.previa)||(t.imagen?st({url:t.imagen.url,publicId:t.imagen.publicId,cloud:(I=e.cloudinary)==null?void 0:I.cloudName,tamano:"mini"}):""),O=u(l("div",{class:"campo",tabindex:"-1"},[l("span",{},["Imagen de portada"])]),"hero");y&&O.append(l("div",{class:"logo-actual"},[l("img",{src:y,alt:""})])),O.append(kr(k=>{k.url?(t.imagen={url:k.url,alt:t.titulo},r=null):r=k,c="hero",m.mostrar(1),d()})),O.append(l("small",{class:"campo-ayuda"},["Mejor una foto horizontal. Le ponemos un velo oscuro para que el texto se lea."])),w.append(O),w.append(u(G({label:"Título",ayuda:"Corto y en mayúsculas queda mejor. Ej: «TODO PARA TU BICI».",input:h(t.titulo,k=>t.titulo=k,{maxlength:"60"})}),"hero")),w.append(u(G({label:"Frase de abajo",input:h(t.subtitulo||"",k=>t.subtitulo=k,{maxlength:"140"})}),"hero")),w.append(l("div",{class:"fila-campos"},[u(G({label:"Texto del botón",input:h(t.boton||"",k=>t.boton=k,{maxlength:"30"})}),"hero"),u(G({label:"A dónde lleva",ayuda:"Ej: /productos, /ofertas o /servicios",input:h(t.botonHref||"/productos",k=>t.botonHref=k)}),"hero")]))}g===2&&(w.append(_e("Tres accesos rápidos debajo de la portada. Ej: «Service» → /servicios.")),i.forEach((y,O)=>{const k=l("fieldset",{class:"grupo"},[l("legend",{},["Atajo "+(O+1)])]);k.append(u(G({label:"Título",input:h(y.titulo,D=>y.titulo=D,{maxlength:"40"})}),"atajos")),k.append(u(G({label:"Texto chico",input:h(y.texto||"",D=>y.texto=D,{maxlength:"80"})}),"atajos")),k.append(u(G({label:"A dónde lleva",input:h(y.href,D=>y.href=D)}),"atajos")),w.append(k)})),g===3&&(w.append(_e("Se lee en el carrito y en la ficha de cada producto, donde dice cómo llega la compra.")),w.append(u(G({label:"Nota de envíos",input:h(s.notaEnvio,y=>s.notaEnvio=y,{maxlength:"200"})}),"envios")),w.append(u(G({label:"Envío gratis desde ($, opcional)",input:h(s.gratisDesde,y=>s.gratisDesde=y.replace(/\D/g,""),{inputmode:"numeric"})}),"envios"))),g===4&&(w.append(_e("Va en el pie de la tienda y en el botón verde de WhatsApp.")),w.append(u(G({label:"WhatsApp",ayuda:"Con código de país, sin espacios. Ej: 5492231234567",input:h(s.whatsapp,y=>s.whatsapp=y,{inputmode:"tel",maxlength:"20"})}),"contacto")),w.append(u(G({label:"Teléfono",input:h(s.telefono,y=>s.telefono=y,{inputmode:"tel"})}),"contacto")),w.append(u(G({label:"Dirección del local",input:h(s.direccion,y=>s.direccion=y)}),"contacto"))),w.append(f)},p);p.addEventListener("click",async()=>{p.disabled=!0,p.setAttribute("aria-busy","true"),p.textContent="Guardando…";try{if(r!=null&&r.archivo){const I=await Pr(r.archivo);t.imagen={publicId:I.publicId,url:I.url,alt:t.titulo},r=null}const g=[...e.hero??[]];g[0]=t;const w=[...i.filter(I=>I.titulo.trim()),...(e.atajos??[]).slice(3)];await te(M(F,L("config")),JSON.parse(JSON.stringify({aviso:{activo:s.avisoActivo,texto:s.avisoTexto},hero:g,atajos:w,"envio/nota":s.notaEnvio,"envio/gratisDesde":s.gratisDesde?Number(s.gratisDesde):null,"negocio/whatsapp":s.whatsapp.replace(/\D/g,""),"negocio/telefono":s.telefono,"negocio/direccion":s.direccion,version:Date.now()}))),ue("Portada guardada. Ya se ve en la tienda."),Q()}catch(g){f.textContent=g instanceof Error?g.message:"No pudimos guardar. Probá de nuevo.",p.disabled=!1,p.removeAttribute("aria-busy"),p.textContent="Guardar cambios"}});const E=l("div",{class:"asis-cuerpo"});return E.append(l("div",{class:"card asis-panel"},[m.ol,m.panel,m.nav]),a),o.append(E),m.mostrar(0),d(),o}function P_(n){var r;const e=l("div");e.append(l("h1",{},["Pedidos"]));const t=l("table",{class:"tabla-tarjetas"});t.append(l("caption",{class:"sr"},["Pedidos"]));const i=l("thead");i.append(l("tr",{},[l("th",{scope:"col"},["N°"]),l("th",{scope:"col"},["Fecha"]),l("th",{scope:"col"},["Cliente"]),l("th",{scope:"col"},["Estado"]),l("th",{scope:"col"},["Total"]),l("th",{scope:"col"},["Acción"])])),t.append(i);const s=l("tbody");for(const o of Object.values(n.pedidos).sort((a,c)=>(c.creado||0)-(a.creado||0))){const a=l("tr"),c=l("div",{class:"fila"});for(const h of Kg(o.estado)){const p=l("button",{class:h==="cancelado"||h==="reembolsado"?"btn sec":"btn",type:"button"},[qo(h)]);p.addEventListener("click",async()=>{if((h==="cancelado"||h==="reembolsado")&&!await Fn({titulo:h==="cancelado"?`¿Cancelar el pedido ${o.id}?`:`¿Marcar ${o.id} como reembolsado?`,cuerpo:h==="cancelado"?"El pedido pasa a “Cancelado”. Si ya se había descontado el stock, se devuelve solo. Esto no devuelve la plata: hacelo desde tu cuenta de Mercado Pago.":"Solo marca el pedido y devuelve el stock. No mueve plata: primero devolvé el pago desde Mercado Pago.",confirmar:h==="cancelado"?"Cancelar pedido":"Marcar reembolsado",peligro:!0}))return;const f=await(Y==null?void 0:Y.getIdToken()),m=await fetch(rt("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${f}`},body:JSON.stringify({accion:"pedido",id:o.id,estado:h})});m.status===409?ue("El pedido ya cambió de estado. Actualizamos la lista."):m.ok&&h==="preparando"&&ue(`Pedido ${o.id}: ahora está en preparación.`),Q()}),c.append(p)}const d=o.creado?new Date(o.creado).toLocaleString("es-AR",{timeZone:"America/Argentina/Buenos_Aires",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"",u=new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(o.total||0);a.append(l("th",{scope:"row","data-etiqueta":"N°"},[o.id]),l("td",{"data-etiqueta":"Fecha"},[d]),l("td",{"data-etiqueta":"Cliente"},[((r=o.cliente)==null?void 0:r.nombre)||""]),l("td",{"data-etiqueta":"Estado"},[l("span",{class:"ad-badge ad-badge--"+(["entregado","listo"].includes(o.estado)?"exito":["cancelado","reembolsado","rechazado"].includes(o.estado)?"neutro":o.estado==="pendiente"?"aviso":"info")},[qo(o.estado)])]),l("td",{"data-etiqueta":"Total"},[u]),l("td",{"data-etiqueta":"Acción"},[c])),s.append(a)}return t.append(s),Object.keys(n.pedidos).length||e.append(l("p",{},["No hay pedidos todavía."])),e.append(t),e}function A_(n){const e=l("div");e.append(l("h1",{},["Turnos de service"]));const t={nuevo:"contactado",contactado:"hecho"},i={nuevo:"Marcar contactado",contactado:"Marcar hecho"};Object.keys(n.turnos).length||e.append(l("p",{},["No hay turnos nuevos. Cuando alguien pida uno desde la tienda, aparece acá."]));for(const s of Object.values(n.turnos)){const r=l("div",{class:"card"});r.append(l("p",{},[`${s.id} · ${s.nombre||""} · ${s.servicio||""} · ${s.estado||"nuevo"}`]));const o=t[s.estado||"nuevo"];if(o){const a=l("button",{class:"btn",type:"button"},[i[s.estado||"nuevo"]]);a.addEventListener("click",async()=>{const c=await(Y==null?void 0:Y.getIdToken());(await fetch(rt("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${c}`},body:JSON.stringify({accion:"turno",id:s.id,estado:o})})).ok?ue(`Turno ${s.id}: marcado como ${o}.`):ue("No pudimos actualizar el turno."),Q()}),r.append(a)}e.append(r)}e.append(l("h2",{},["Avisos de stock"])),Object.keys(n.avisos).length||e.append(l("p",{},["Nadie pidió que le avisemos todavía."]));for(const s of Object.values(n.avisos))e.append(l("div",{},[`${s.productoId} · ${s.contacto}`]));e.append(l("h2",{},["Arrepentimientos"])),e.append(l("p",{class:"aviso"},["Por ahora el estado se gestiona fuera del panel."])),Object.keys(n.arrepentimientos).length||e.append(l("p",{},["No hay arrepentimientos. Si un cliente usa el botón de arrepentimiento, lo ves acá."]));for(const s of Object.values(n.arrepentimientos))e.append(l("div",{},[`${s.codigo} · ${s.pedido} · ${s.email}`]));return e}
