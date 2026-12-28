(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const ld=()=>{};var so={};/**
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
 */const Ta={NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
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
 */const S=function(n,e){if(!n)throw Yt(e)},Yt=function(n){return new Error("Firebase Database ("+Ta.SDK_VERSION+") INTERNAL ASSERT FAILED: "+n)};/**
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
 */const Aa=function(n){const e=[];let t=0;for(let i=0;i<n.length;i++){let s=n.charCodeAt(i);s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):(s&64512)===55296&&i+1<n.length&&(n.charCodeAt(i+1)&64512)===56320?(s=65536+((s&1023)<<10)+(n.charCodeAt(++i)&1023),e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},dd=function(n){const e=[];let t=0,i=0;for(;t<n.length;){const s=n[t++];if(s<128)e[i++]=String.fromCharCode(s);else if(s>191&&s<224){const r=n[t++];e[i++]=String.fromCharCode((s&31)<<6|r&63)}else if(s>239&&s<365){const r=n[t++],o=n[t++],a=n[t++],l=((s&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;e[i++]=String.fromCharCode(55296+(l>>10)),e[i++]=String.fromCharCode(56320+(l&1023))}else{const r=n[t++],o=n[t++];e[i++]=String.fromCharCode((s&15)<<12|(r&63)<<6|o&63)}}return e.join("")},Ks={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let s=0;s<n.length;s+=3){const r=n[s],o=s+1<n.length,a=o?n[s+1]:0,l=s+2<n.length,d=l?n[s+2]:0,u=r>>2,h=(r&3)<<4|a>>4;let p=(a&15)<<2|d>>6,f=d&63;l||(f=64,o||(p=64)),i.push(t[u],t[h],t[p],t[f])}return i.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(Aa(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):dd(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let s=0;s<n.length;){const r=t[n.charAt(s++)],a=s<n.length?t[n.charAt(s)]:0;++s;const d=s<n.length?t[n.charAt(s)]:64;++s;const h=s<n.length?t[n.charAt(s)]:64;if(++s,r==null||a==null||d==null||h==null)throw new ud;const p=r<<2|a>>4;if(i.push(p),d!==64){const f=a<<4&240|d>>2;if(i.push(f),h!==64){const g=d<<6&192|h;i.push(g)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class ud extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const ka=function(n){const e=Aa(n);return Ks.encodeByteArray(e,!0)},ci=function(n){return ka(n).replace(/\./g,"")},li=function(n){try{return Ks.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function hd(n){return Pa(void 0,n)}function Pa(n,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:const t=e;return new Date(t.getTime());case Object:n===void 0&&(n={});break;case Array:n=[];break;default:return e}for(const t in e)!e.hasOwnProperty(t)||!pd(t)||(n[t]=Pa(n[t],e[t]));return n}function pd(n){return n!=="__proto__"}/**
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
 */function fd(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */const md=()=>fd().__FIREBASE_DEFAULTS__,gd=()=>{if(typeof process>"u"||typeof so>"u")return;const n=so.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},_d=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&li(n[1]);return e&&JSON.parse(e)},Ys=()=>{try{return ld()||md()||gd()||_d()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},Na=n=>{var e,t;return(t=(e=Ys())==null?void 0:e.emulatorHosts)==null?void 0:t[n]},vd=n=>{const e=Na(n);if(!e)return;const t=e.lastIndexOf(":");if(t<=0||t+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const i=parseInt(e.substring(t+1),10);return e[0]==="["?[e.substring(1,t-1),i]:[e.substring(0,t),i]},Ra=()=>{var n;return(n=Ys())==null?void 0:n.config},Oa=n=>{var e;return(e=Ys())==null?void 0:e[`_${n}`]};/**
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
 */class Jt{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,i)=>{t?this.reject(t):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,i))}}}/**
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
 */function bd(n,e){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const t={alg:"none",type:"JWT"},i=e||"demo-project",s=n.iat||0,r=n.sub||n.user_id;if(!r)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const o={iss:`https://securetoken.google.com/${i}`,aud:i,iat:s,exp:s+3600,auth_time:s,sub:r,user_id:r,firebase:{sign_in_provider:"custom",identities:{}},...n};return[ci(JSON.stringify(t)),ci(JSON.stringify(o)),""].join(".")}/**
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
 */function ye(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Js(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(ye())}function yd(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Ed(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function xa(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function wd(){const n=ye();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function Id(){return Ta.NODE_ADMIN===!0}function Cd(){try{return typeof indexedDB=="object"}catch{return!1}}function Sd(){return new Promise((n,e)=>{try{let t=!0;const i="validate-browser-context-for-indexeddb-analytics-module",s=self.indexedDB.open(i);s.onsuccess=()=>{s.result.close(),t||self.indexedDB.deleteDatabase(i),n(!0)},s.onupgradeneeded=()=>{t=!1},s.onerror=()=>{var r;e(((r=s.error)==null?void 0:r.message)||"")}}catch(t){e(t)}})}/**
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
 */const Td="FirebaseError";class mt extends Error{constructor(e,t,i){super(t),this.code=e,this.customData=i,this.name=Td,Object.setPrototypeOf(this,mt.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Fn.prototype.create)}}class Fn{constructor(e,t,i){this.service=e,this.serviceName=t,this.errors=i}create(e,...t){const i=t[0]||{},s=`${this.service}/${e}`,r=this.errors[e],o=r?Ad(r,i):"Error",a=`${this.serviceName}: ${o} (${s}).`;return new mt(s,a,i)}}function Ad(n,e){try{let t=0,i="";for(;t<n.length;){const s=n.indexOf("{$",t);if(s===-1){i+=n.substring(t);break}const r=n.indexOf("}",s+2);if(r===-1){i+=n.substring(t);break}const o=n.substring(s+2,r),a=e[o];i+=n.substring(t,s)+(a!=null?String(a):`<${o}?>`),t=r+1}return i}catch{return n}}/**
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
 */function wn(n){return JSON.parse(n)}function de(n){return JSON.stringify(n)}/**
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
 */const Da=function(n){let e={},t={},i={},s="";try{const r=n.split(".");e=wn(li(r[0])||""),t=wn(li(r[1])||""),s=r[2],i=t.d||{},delete t.d}catch{}return{header:e,claims:t,data:i,signature:s}},kd=function(n){const e=Da(n),t=e.claims;return!!t&&typeof t=="object"&&t.hasOwnProperty("iat")},Pd=function(n){const e=Da(n).claims;return typeof e=="object"&&e.admin===!0};/**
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
 */function Ve(n,e){return Object.prototype.hasOwnProperty.call(n,e)}function Vt(n,e){if(Object.prototype.hasOwnProperty.call(n,e))return n[e]}function bs(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function di(n,e,t){const i={};for(const s in n)Object.prototype.hasOwnProperty.call(n,s)&&(i[s]=e.call(t,n[s],s,n));return i}function Et(n,e){if(n===e)return!0;const t=Object.keys(n),i=Object.keys(e);for(const s of t){if(!i.includes(s))return!1;const r=n[s],o=e[s];if(ro(r)&&ro(o)){if(!Et(r,o))return!1}else if(r!==o)return!1}for(const s of i)if(!t.includes(s))return!1;return!0}function ro(n){return n!==null&&typeof n=="object"}/**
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
 */function Qt(n){const e=[];for(const[t,i]of Object.entries(n))Array.isArray(i)?i.forEach(s=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(s))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function pn(n){const e={};return n.replace(/^\?/,"").split("&").forEach(i=>{if(i){const[s,r]=i.split("=");e[decodeURIComponent(s)]=decodeURIComponent(r)}}),e}function fn(n){const e=n.indexOf("?");if(!e)return"";const t=n.indexOf("#",e);return n.substring(e,t>0?t:void 0)}/**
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
 */class Nd{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,t){t||(t=0);const i=this.W_;if(typeof e=="string")for(let h=0;h<16;h++)i[h]=e.charCodeAt(t)<<24|e.charCodeAt(t+1)<<16|e.charCodeAt(t+2)<<8|e.charCodeAt(t+3),t+=4;else for(let h=0;h<16;h++)i[h]=e[t]<<24|e[t+1]<<16|e[t+2]<<8|e[t+3],t+=4;for(let h=16;h<80;h++){const p=i[h-3]^i[h-8]^i[h-14]^i[h-16];i[h]=(p<<1|p>>>31)&4294967295}let s=this.chain_[0],r=this.chain_[1],o=this.chain_[2],a=this.chain_[3],l=this.chain_[4],d,u;for(let h=0;h<80;h++){h<40?h<20?(d=a^r&(o^a),u=1518500249):(d=r^o^a,u=1859775393):h<60?(d=r&o|a&(r|o),u=2400959708):(d=r^o^a,u=3395469782);const p=(s<<5|s>>>27)+d+l+u+i[h]&4294967295;l=a,a=o,o=(r<<30|r>>>2)&4294967295,r=s,s=p}this.chain_[0]=this.chain_[0]+s&4294967295,this.chain_[1]=this.chain_[1]+r&4294967295,this.chain_[2]=this.chain_[2]+o&4294967295,this.chain_[3]=this.chain_[3]+a&4294967295,this.chain_[4]=this.chain_[4]+l&4294967295}update(e,t){if(e==null)return;t===void 0&&(t=e.length);const i=t-this.blockSize;let s=0;const r=this.buf_;let o=this.inbuf_;for(;s<t;){if(o===0)for(;s<=i;)this.compress_(e,s),s+=this.blockSize;if(typeof e=="string"){for(;s<t;)if(r[o]=e.charCodeAt(s),++o,++s,o===this.blockSize){this.compress_(r),o=0;break}}else for(;s<t;)if(r[o]=e[s],++o,++s,o===this.blockSize){this.compress_(r),o=0;break}}this.inbuf_=o,this.total_+=t}digest(){const e=[];let t=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let s=this.blockSize-1;s>=56;s--)this.buf_[s]=t&255,t/=256;this.compress_(this.buf_);let i=0;for(let s=0;s<5;s++)for(let r=24;r>=0;r-=8)e[i]=this.chain_[s]>>r&255,++i;return e}}function Rd(n,e){const t=new Od(n,e);return t.subscribe.bind(t)}class Od{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,i){let s;if(e===void 0&&t===void 0&&i===void 0)throw new Error("Missing Observer.");xd(e,["next","error","complete"])?s=e:s={next:e,error:t,complete:i},s.next===void 0&&(s.next=ns),s.error===void 0&&(s.error=ns),s.complete===void 0&&(s.complete=ns);const r=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?s.error(this.finalError):s.complete()}catch{}}),this.observers.push(s),r}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function xd(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function ns(){}function Li(n,e){return`${n} failed: ${e} argument `}/**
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
 */const Dd=function(n){const e=[];let t=0;for(let i=0;i<n.length;i++){let s=n.charCodeAt(i);if(s>=55296&&s<=56319){const r=s-55296;i++,S(i<n.length,"Surrogate pair missing trail surrogate.");const o=n.charCodeAt(i)-56320;s=65536+(r<<10)+o}s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):s<65536?(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},Fi=function(n){let e=0;for(let t=0;t<n.length;t++){const i=n.charCodeAt(t);i<128?e++:i<2048?e+=2:i>=55296&&i<=56319?(e+=4,t++):e+=3}return e};/**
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
 */function Ee(n){return n&&n._delegate?n._delegate:n}/**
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
 */function Un(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function Ma(n){return(await fetch(n,{credentials:"include"})).ok}class wt{constructor(e,t,i){this.name=e,this.instanceFactory=t,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */const _t="[DEFAULT]";/**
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
 */class Md{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const i=new Jt;if(this.instancesDeferred.set(t,i),this.isInitialized(t)||this.shouldAutoInitialize())try{const s=this.getOrInitializeService({instanceIdentifier:t});s&&i.resolve(s)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),i=(e==null?void 0:e.optional)??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(s){if(i)return null;throw s}else{if(i)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Fd(e))try{this.getOrInitializeService({instanceIdentifier:_t})}catch{}for(const[t,i]of this.instancesDeferred.entries()){const s=this.normalizeInstanceIdentifier(t);try{const r=this.getOrInitializeService({instanceIdentifier:s});i.resolve(r)}catch{}}}}clearInstance(e=_t){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=_t){return this.instances.has(e)}getOptions(e=_t){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const s=this.getOrInitializeService({instanceIdentifier:i,options:t});for(const[r,o]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(r);i===a&&o.resolve(s)}return s}onInit(e,t){const i=this.normalizeInstanceIdentifier(t),s=this.onInitCallbacks.get(i)??new Set;s.add(e),this.onInitCallbacks.set(i,s);const r=this.instances.get(i);return r&&e(r,i),()=>{s.delete(e)}}invokeOnInitCallbacks(e,t){const i=this.onInitCallbacks.get(t);if(i)for(const s of i)try{s(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:Ld(e),options:t}),this.instances.set(e,i),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=_t){return this.component?this.component.multipleInstances?e:_t:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Ld(n){return n===_t?void 0:n}function Fd(n){return n.instantiationMode==="EAGER"}/**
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
 */class Ud{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new Md(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var Y;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(Y||(Y={}));const jd={debug:Y.DEBUG,verbose:Y.VERBOSE,info:Y.INFO,warn:Y.WARN,error:Y.ERROR,silent:Y.SILENT},Vd=Y.INFO,Wd={[Y.DEBUG]:"log",[Y.VERBOSE]:"log",[Y.INFO]:"info",[Y.WARN]:"warn",[Y.ERROR]:"error"},Bd=(n,e,...t)=>{if(e<n.logLevel)return;const i=new Date().toISOString(),s=Wd[e];if(s)console[s](`[${i}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Qs{constructor(e){this.name=e,this._logLevel=Vd,this._logHandler=Bd,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in Y))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?jd[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,Y.DEBUG,...e),this._logHandler(this,Y.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,Y.VERBOSE,...e),this._logHandler(this,Y.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,Y.INFO,...e),this._logHandler(this,Y.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,Y.WARN,...e),this._logHandler(this,Y.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,Y.ERROR,...e),this._logHandler(this,Y.ERROR,...e)}}const Hd=(n,e)=>e.some(t=>n instanceof t);let oo,ao;function $d(){return oo||(oo=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function zd(){return ao||(ao=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const La=new WeakMap,ys=new WeakMap,Fa=new WeakMap,is=new WeakMap,Xs=new WeakMap;function qd(n){const e=new Promise((t,i)=>{const s=()=>{n.removeEventListener("success",r),n.removeEventListener("error",o)},r=()=>{t(at(n.result)),s()},o=()=>{i(n.error),s()};n.addEventListener("success",r),n.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&La.set(t,n)}).catch(()=>{}),Xs.set(e,n),e}function Gd(n){if(ys.has(n))return;const e=new Promise((t,i)=>{const s=()=>{n.removeEventListener("complete",r),n.removeEventListener("error",o),n.removeEventListener("abort",o)},r=()=>{t(),s()},o=()=>{i(n.error||new DOMException("AbortError","AbortError")),s()};n.addEventListener("complete",r),n.addEventListener("error",o),n.addEventListener("abort",o)});ys.set(n,e)}let Es={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return ys.get(n);if(e==="objectStoreNames")return n.objectStoreNames||Fa.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return at(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function Kd(n){Es=n(Es)}function Yd(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const i=n.call(ss(this),e,...t);return Fa.set(i,e.sort?e.sort():[e]),at(i)}:zd().includes(n)?function(...e){return n.apply(ss(this),e),at(La.get(this))}:function(...e){return at(n.apply(ss(this),e))}}function Jd(n){return typeof n=="function"?Yd(n):(n instanceof IDBTransaction&&Gd(n),Hd(n,$d())?new Proxy(n,Es):n)}function at(n){if(n instanceof IDBRequest)return qd(n);if(is.has(n))return is.get(n);const e=Jd(n);return e!==n&&(is.set(n,e),Xs.set(e,n)),e}const ss=n=>Xs.get(n);function Qd(n,e,{blocked:t,upgrade:i,blocking:s,terminated:r}={}){const o=indexedDB.open(n,e),a=at(o);return i&&o.addEventListener("upgradeneeded",l=>{i(at(o.result),l.oldVersion,l.newVersion,at(o.transaction),l)}),t&&o.addEventListener("blocked",l=>t(l.oldVersion,l.newVersion,l)),a.then(l=>{r&&l.addEventListener("close",()=>r()),s&&l.addEventListener("versionchange",d=>s(d.oldVersion,d.newVersion,d))}).catch(()=>{}),a}const Xd=["get","getKey","getAll","getAllKeys","count"],Zd=["put","add","delete","clear"],rs=new Map;function co(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(rs.get(e))return rs.get(e);const t=e.replace(/FromIndex$/,""),i=e!==t,s=Zd.includes(t);if(!(t in(i?IDBIndex:IDBObjectStore).prototype)||!(s||Xd.includes(t)))return;const r=async function(o,...a){const l=this.transaction(o,s?"readwrite":"readonly");let d=l.store;return i&&(d=d.index(a.shift())),(await Promise.all([d[t](...a),s&&l.done]))[0]};return rs.set(e,r),r}Kd(n=>({...n,get:(e,t,i)=>co(e,t)||n.get(e,t,i),has:(e,t)=>!!co(e,t)||n.has(e,t)}));/**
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
 */class eu{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(tu(t)){const i=t.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(t=>t).join(" ")}}function tu(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const ws="@firebase/app",lo="0.16.7";/**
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
 */const je=new Qs("@firebase/app"),nu="@firebase/app-compat",iu="@firebase/analytics-compat",su="@firebase/analytics",ru="@firebase/app-check-compat",ou="@firebase/app-check",au="@firebase/auth",cu="@firebase/auth-compat",lu="@firebase/crashlytics",du="@firebase/database",uu="@firebase/data-connect",hu="@firebase/database-compat",pu="@firebase/functions",fu="@firebase/functions-compat",mu="@firebase/installations",gu="@firebase/installations-compat",_u="@firebase/messaging",vu="@firebase/messaging-compat",bu="@firebase/performance",yu="@firebase/performance-compat",Eu="@firebase/remote-config",wu="@firebase/remote-config-compat",Iu="@firebase/storage",Cu="@firebase/storage-compat",Su="@firebase/firestore",Tu="@firebase/ai",Au="@firebase/firestore-compat",ku="firebase",Pu="13.4.0";/**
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
 */const Is="[DEFAULT]",Nu={[ws]:"fire-core",[nu]:"fire-core-compat",[su]:"fire-analytics",[iu]:"fire-analytics-compat",[ou]:"fire-app-check",[ru]:"fire-app-check-compat",[au]:"fire-auth",[cu]:"fire-auth-compat",[lu]:"fire-cls",[du]:"fire-rtdb",[uu]:"fire-data-connect",[hu]:"fire-rtdb-compat",[pu]:"fire-fn",[fu]:"fire-fn-compat",[mu]:"fire-iid",[gu]:"fire-iid-compat",[_u]:"fire-fcm",[vu]:"fire-fcm-compat",[bu]:"fire-perf",[yu]:"fire-perf-compat",[Eu]:"fire-rc",[wu]:"fire-rc-compat",[Iu]:"fire-gcs",[Cu]:"fire-gcs-compat",[Su]:"fire-fst",[Au]:"fire-fst-compat",[Tu]:"fire-vertex","fire-js":"fire-js",[ku]:"fire-js-all"};/**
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
 */const ui=new Map,Ru=new Map,Cs=new Map;function uo(n,e){try{n.container.addComponent(e)}catch(t){je.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Wt(n){const e=n.name;if(Cs.has(e))return je.debug(`There were multiple attempts to register component ${e}.`),!1;Cs.set(e,n);for(const t of ui.values())uo(t,n);for(const t of Ru.values())uo(t,n);return!0}function Zs(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function Pe(n){return n==null?!1:n.settings!==void 0}/**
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
 */const Ou={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Be=new Fn("app","Firebase",Ou);/**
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
 */class xu{constructor(e,t,i){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new wt("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw Be.create("app-deleted",{appName:this._name})}}/**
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
 */const Xt=Pu;function Ua(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const i={name:Is,automaticDataCollectionEnabled:!0,...e},s=i.name;if(typeof s!="string"||!s)throw Be.create("bad-app-name",{appName:String(s)});if(t||(t=Ra()),!t)throw Be.create("no-options");const r=ui.get(s);if(r)if(Et(t,r.options)){if(Et(i,r.config))return r;throw Be.create("duplicate-app",{appName:s,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(i)})}else throw Be.create("duplicate-app",{appName:s,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(t)});const o=new Ud(s);for(const l of Cs.values())o.addComponent(l);const a=new xu(t,i,o);return ui.set(s,a),a}function ja(n=Is){const e=ui.get(n);if(!e&&n===Is&&Ra())return Ua();if(!e)throw Be.create("no-app",{appName:n});return e}function ct(n,e,t){let i=Nu[n]??n;t&&(i+=`-${t}`);const s=i.match(/\s|\//),r=e.match(/\s|\//);if(s||r){const o=[`Unable to register library "${i}" with version "${e}":`];s&&o.push(`library name "${i}" contains illegal characters (whitespace or "/")`),s&&r&&o.push("and"),r&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),je.warn(o.join(" "));return}Wt(new wt(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}/**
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
 */const Du="firebase-heartbeat-database",Mu=1,In="firebase-heartbeat-store";let os=null;function Va(){return os||(os=Qd(Du,Mu,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(In)}catch(t){console.warn(t)}}}}).catch(n=>{throw Be.create("idb-open",{originalErrorMessage:n.message})})),os}async function Lu(n){try{const t=(await Va()).transaction(In),i=await t.objectStore(In).get(Wa(n));return await t.done,i}catch(e){if(e instanceof mt)je.warn(e.message);else{const t=Be.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});je.warn(t.message)}}}async function ho(n,e){try{const i=(await Va()).transaction(In,"readwrite");await i.objectStore(In).put(e,Wa(n)),await i.done}catch(t){if(t instanceof mt)je.warn(t.message);else{const i=Be.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});je.warn(i.message)}}}function Wa(n){return`${n.name}!${n.options.appId}`}/**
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
 */const Fu=1024,Uu=30;class ju{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new Wu(t),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){var e,t;try{const s=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=po();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(o=>o.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:s}),this._heartbeatsCache.heartbeats.length>Uu){const o=Bu(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(i){je.warn(i)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=po(),{heartbeatsToSend:i,unsentEntries:s}=Vu(this._heartbeatsCache.heartbeats),r=ci(JSON.stringify({version:2,heartbeats:i}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(t){return je.warn(t),""}}}function po(){return new Date().toISOString().substring(0,10)}function Vu(n,e=Fu){const t=[];let i=n.slice();for(const s of n){const r=t.find(o=>o.agent===s.agent);if(r){if(r.dates.push(s.date),fo(t)>e){r.dates.pop();break}}else if(t.push({agent:s.agent,dates:[s.date]}),fo(t)>e){t.pop();break}i=i.slice(1)}return{heartbeatsToSend:t,unsentEntries:i}}class Wu{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Cd()?Sd().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await Lu(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return ho(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return ho(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}}function fo(n){return ci(JSON.stringify({version:2,heartbeats:n})).length}function Bu(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let i=1;i<n.length;i++)n[i].date<t&&(t=n[i].date,e=i);return e}/**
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
 */function Hu(n){Wt(new wt("platform-logger",e=>new eu(e),"PRIVATE")),Wt(new wt("heartbeat",e=>new ju(e),"PRIVATE")),ct(ws,lo,n),ct(ws,lo,"esm2020"),ct("fire-js","")}/**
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
 */const Ss="firebase-js-sdk-policy",$u=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"];let Yn,Ba=!1;function Ha(n){if(!$u.some(t=>n.startsWith(t)&&(n.length===t.length||n.charAt(t.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${n}`);return n}function zu(){if(Yn===void 0){Yn=null;const n=typeof window<"u"?window.trustedTypes:void 0;if(n!=null&&n.createPolicy)try{Yn=n.createPolicy(Ss,{createScriptURL:Ha})}catch{Ba=!0}}return Yn}function qu(n,e){Ha(e);const t=zu();if(t){n.src=t.createScriptURL(e);return}try{n.src=e}catch(i){throw Ba&&je.error(`Unable to load ${e} because this page requires Trusted Types for scripts but does not allow the "${Ss}" Trusted Types policy. To fix this, add "${Ss}" to the trusted-types directive of the page's Content-Security-Policy.`),i}}/**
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
 */Hu("");var Gu="firebase",Ku="13.4.0";/**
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
 */ct(Gu,Ku,"app");function $a(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const Yu=$a,za=new Fn("auth","Firebase",$a());/**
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
 */const hi=new Qs("@firebase/auth");function ni(n,...e){hi.logLevel<=Y.WARN&&hi.warn(`Auth (${Xt}): ${n}`,...e)}function ii(n,...e){hi.logLevel<=Y.ERROR&&hi.error(`Auth (${Xt}): ${n}`,...e)}/**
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
 */function De(n,...e){throw tr(n,...e)}function Fe(n,...e){return tr(n,...e)}function er(n,e,t){const i={...Yu(),[e]:t};return new Fn("auth","Firebase",i).create(e,{appName:n.name})}function lt(n){return er(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function tr(n,...e){if(typeof n!="string"){const t=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=n.name),n._errorFactory.create(t,...i)}return za.create(n,...e)}function L(n,e,...t){if(!n)throw tr(e,...t)}function He(n){const e="INTERNAL ASSERTION FAILED: "+n;throw ii(e),new Error(e)}function Ge(n,e){n||He(e)}/**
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
 */function Ts(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.href)||""}function Ju(){return mo()==="http:"||mo()==="https:"}function mo(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.protocol)||null}/**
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
 */function Qu(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(Ju()||Ed()||"connection"in navigator)?navigator.onLine:!0}function Xu(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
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
 */class jn{constructor(e,t){this.shortDelay=e,this.longDelay=t,Ge(t>e,"Short delay should be less than long delay!"),this.isMobile=Js()||xa()}get(){return Qu()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function nr(n,e){Ge(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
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
 */class qa{static initialize(e,t,i){this.fetchImpl=e,t&&(this.headersImpl=t),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;He("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;He("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;He("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const Zu={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */const eh=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],th=new jn(3e4,6e4);function gt(n,e){return n.tenantId&&!e.tenantId?{...e,tenantId:n.tenantId}:e}async function Je(n,e,t,i,s={}){return Ga(n,s,async()=>{let r={},o={};i&&(e==="GET"?o=i:r={body:JSON.stringify(i)});const a=Qt({...o,key:n.config.apiKey}).slice(1),l=await n._getAdditionalHeaders();l["Content-Type"]="application/json",n.languageCode&&(l["X-Firebase-Locale"]=n.languageCode);const d={method:e,headers:l,...r};return yd()||(d.referrerPolicy="strict-origin-when-cross-origin"),n.emulatorConfig&&Un(n.emulatorConfig.host)&&(d.credentials="include"),qa.fetch()(await Ka(n,n.config.apiHost,t,a),d)})}async function Ga(n,e,t){n._canInitEmulator=!1;const i={...Zu,...e};try{const s=new ih(n),r=await Promise.race([t(),s.promise]);s.clearNetworkTimeout();const o=await r.json();if("needConfirmation"in o)throw Jn(n,"account-exists-with-different-credential",o);if(r.ok&&!("errorMessage"in o))return o;{const a=r.ok?o.errorMessage:o.error.message,[l,d]=a.split(" : ");if(l==="FEDERATED_USER_ID_ALREADY_LINKED")throw Jn(n,"credential-already-in-use",o);if(l==="EMAIL_EXISTS")throw Jn(n,"email-already-in-use",o);if(l==="USER_DISABLED")throw Jn(n,"user-disabled",o);const u=i[l]||l.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw er(n,u,d);De(n,u)}}catch(s){if(s instanceof mt)throw s;De(n,"network-request-failed",{message:String(s)})}}async function Ui(n,e,t,i,s={}){const r=await Je(n,e,t,i,s);return"mfaPendingCredential"in r&&De(n,"multi-factor-auth-required",{_serverResponse:r}),r}async function Ka(n,e,t,i){const s=`${e}${t}?${i}`,r=n,o=r.config.emulator?nr(n.config,s):`${n.config.apiScheme}://${s}`;return eh.includes(t)&&(await r._persistenceManagerAvailable,r._getPersistenceType()==="COOKIE")?r._getPersistence()._getFinalTarget(o).toString():o}function nh(n){switch(n){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}class ih{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,i)=>{this.timer=setTimeout(()=>i(Fe(this.auth,"network-request-failed")),th.get())})}}function Jn(n,e,t){const i={appName:n.name};t.email&&(i.email=t.email),t.phoneNumber&&(i.phoneNumber=t.phoneNumber);const s=Fe(n,e,i);return s.customData._tokenResponse=t,s}function go(n){return n!==void 0&&n.enterprise!==void 0}class sh{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(const t of this.recaptchaEnforcementState)if(t.provider&&t.provider===e)return nh(t.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}}async function rh(n,e){return Je(n,"GET","/v2/recaptchaConfig",gt(n,e))}/**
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
 */async function oh(n,e){return Je(n,"POST","/v1/accounts:delete",e)}async function pi(n,e){return Je(n,"POST","/v1/accounts:lookup",e)}/**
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
 */function mn(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function ah(n,e=!1){const t=Ee(n),i=await t.getIdToken(e),s=ir(i);L(s&&s.exp&&s.auth_time&&s.iat,t.auth,"internal-error");const r=typeof s.firebase=="object"?s.firebase:void 0,o=r==null?void 0:r.sign_in_provider;return{claims:s,token:i,authTime:mn(as(s.auth_time)),issuedAtTime:mn(as(s.iat)),expirationTime:mn(as(s.exp)),signInProvider:o||null,signInSecondFactor:(r==null?void 0:r.sign_in_second_factor)||null}}function as(n){return Number(n)*1e3}function ir(n){const[e,t,i]=n.split(".");if(e===void 0||t===void 0||i===void 0)return ii("JWT malformed, contained fewer than 3 sections"),null;try{const s=li(t);return s?JSON.parse(s):(ii("Failed to decode base64 JWT payload"),null)}catch(s){return ii("Caught error parsing JWT payload as JSON",s==null?void 0:s.toString()),null}}function _o(n){const e=ir(n);return L(e,"internal-error"),L(typeof e.exp<"u","internal-error"),L(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function Cn(n,e,t=!1){if(t)return e;try{return await e}catch(i){throw Ya(i)&&n.auth.currentUser===n&&await n.auth.signOut(),i}}function Ya(n){return n instanceof mt?n.code==="auth/user-disabled"||n.code==="auth/user-token-expired":!1}/**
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
 */class ch{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const i=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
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
 */class As{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=mn(this.lastLoginAt),this.creationTime=mn(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function fi(n){var h;const e=n.auth,t=await n.getIdToken(),i=await Cn(n,pi(e,{idToken:t}));L(i==null?void 0:i.users.length,e,"internal-error");const s=i.users[0];n._notifyReloadListener(s);const r=(h=s.providerUserInfo)!=null&&h.length?Ja(s.providerUserInfo):[],o=dh(n.providerData,r),a=n.isAnonymous,l=!(n.email&&s.passwordHash)&&!(o!=null&&o.length),d=a?l:!1,u={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:o,metadata:new As(s.createdAt,s.lastLoginAt),isAnonymous:d};Object.assign(n,u)}async function lh(n){const e=Ee(n);await fi(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function dh(n,e){return[...n.filter(i=>!e.some(s=>s.providerId===i.providerId)),...e]}function Ja(n){return n.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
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
 */async function uh(n,e){const t=await Ga(n,{},async()=>{const i=Qt({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:s,apiKey:r}=n.config,o=await Ka(n,s,"/v1/token",`key=${r}`),a=await n._getAdditionalHeaders();a["Content-Type"]="application/x-www-form-urlencoded";const l={method:"POST",headers:a,body:i};return n.emulatorConfig&&Un(n.emulatorConfig.host)&&(l.credentials="include"),qa.fetch()(o,l)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function hh(n,e){return Je(n,"POST","/v2/accounts:revokeToken",gt(n,e))}/**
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
 */class Dt{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e5}updateFromServerResponse(e){L(e.idToken,"internal-error"),L(typeof e.idToken<"u","internal-error"),L(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):_o(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){L(e.length!==0,"internal-error");const t=_o(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(L(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:i,refreshToken:s,expiresIn:r}=await uh(e,t);this.updateTokensAndExpiration(i,s,Number(r))}updateTokensAndExpiration(e,t,i){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,t){const{refreshToken:i,accessToken:s,expirationTime:r}=t,o=new Dt;return i&&(L(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),s&&(L(typeof s=="string","internal-error",{appName:e}),o.accessToken=s),r&&(L(typeof r=="number","internal-error",{appName:e}),o.expirationTime=r),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new Dt,this.toJSON())}_performRefresh(){return He("not implemented")}}/**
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
 */function Xe(n,e){L(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class Re{constructor({uid:e,auth:t,stsTokenManager:i,...s}){this.providerId="firebase",this.proactiveRefresh=new ch(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=s.displayName||null,this.email=s.email||null,this.emailVerified=s.emailVerified||!1,this.phoneNumber=s.phoneNumber||null,this.photoURL=s.photoURL||null,this.isAnonymous=s.isAnonymous||!1,this.tenantId=s.tenantId||null,this.providerData=s.providerData?[...s.providerData]:[],this.metadata=new As(s.createdAt||void 0,s.lastLoginAt||void 0)}async getIdToken(e){const t=await Cn(this,this.stsTokenManager.getToken(this.auth,e));return L(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return ah(this,e)}reload(){return lh(this)}_assign(e){this!==e&&(L(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new Re({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){L(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),t&&await fi(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(Pe(this.auth.app))return Promise.reject(lt(this.auth));const e=await this.getIdToken();return await Cn(this,oh(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const i=t.displayName??void 0,s=t.email??void 0,r=t.phoneNumber??void 0,o=t.photoURL??void 0,a=t.tenantId??void 0,l=t._redirectEventId??void 0,d=t.createdAt??void 0,u=t.lastLoginAt??void 0,{uid:h,emailVerified:p,isAnonymous:f,providerData:g,stsTokenManager:C}=t;L(h&&C,e,"internal-error");const R=Dt.fromJSON(this.name,C);L(typeof h=="string",e,"internal-error"),Xe(i,e.name),Xe(s,e.name),L(typeof p=="boolean",e,"internal-error"),L(typeof f=="boolean",e,"internal-error"),Xe(r,e.name),Xe(o,e.name),Xe(a,e.name),Xe(l,e.name),Xe(d,e.name),Xe(u,e.name);const U=new Re({uid:h,auth:e,email:s,emailVerified:p,displayName:i,isAnonymous:f,photoURL:o,phoneNumber:r,tenantId:a,stsTokenManager:R,createdAt:d,lastLoginAt:u});return g&&Array.isArray(g)&&(U.providerData=g.map(B=>({...B}))),l&&(U._redirectEventId=l),U}static async _fromIdTokenResponse(e,t,i=!1){const s=new Dt;s.updateFromServerResponse(t);const r=new Re({uid:t.localId,auth:e,stsTokenManager:s,isAnonymous:i});return await fi(r),r}static async _fromGetAccountInfoResponse(e,t,i){const s=t.users[0];L(s.localId!==void 0,"internal-error");const r=s.providerUserInfo!==void 0?Ja(s.providerUserInfo):[],o=!(s.email&&s.passwordHash)&&!(r!=null&&r.length),a=new Dt;a.updateFromIdToken(i);const l=new Re({uid:s.localId,auth:e,stsTokenManager:a,isAnonymous:o}),d={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:r,metadata:new As(s.createdAt,s.lastLoginAt),isAnonymous:!(s.email&&s.passwordHash)&&!(r!=null&&r.length)};return Object.assign(l,d),l}}/**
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
 */const vo=new Map;function $e(n){Ge(n instanceof Function,"Expected a class definition");let e=vo.get(n);return e?(Ge(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,vo.set(n,e),e)}/**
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
 */class Qa{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}Qa.type="NONE";const bo=Qa;/**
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
 */function si(n,e,t){return`firebase:${n}:${e}:${t}`}class yt{constructor(e,t,i){this.persistence=e,this.auth=t,this.userKey=i;const{config:s,name:r}=this.auth;this.fullUserKey=si(this.userKey,s.apiKey,r),this.fullPersistenceKey=si("persistence",s.apiKey,r),this.boundEventHandler=t._onStorageEvent.bind(t);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await pi(this.auth,{idToken:e}).catch(()=>{});return t?Re._fromGetAccountInfoResponse(this.auth,t,e):null}return Re._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,i="authUser"){if(!t.length)return new yt($e(bo),e,i);const s=si(i,e.config.apiKey,e.name);let r=null,o=null;const a=new Set;for(const p of t){let f=null;try{f=await p._get(s)}catch{a.add(p);continue}try{if(f){let g;if(typeof f=="string"){const C=await pi(e,{idToken:f}).catch(()=>{});if(!C)break;g=await Re._fromGetAccountInfoResponse(e,C,f)}else g=Re._fromJSON(e,f);r=g,o=p;break}}catch{}}const l=(await Promise.all(t.map(async p=>{try{if(await p._isAvailable())return p;p._lastProbeTimedOut&&a.add(p)}catch{return}}))).filter(p=>p);let d=l[0]||$e(bo),u=null;o&&r&&(o!==d&&(u=r),d=o);const h=l.filter(p=>p._shouldAllowMigration);return!d._shouldAllowMigration||!h.length?new yt(d,e,i):(d=h[0],u&&await d._set(s,u.toJSON()),await Promise.all(t.map(async p=>{if(p!==d&&!a.has(p))try{await p._remove(s)}catch{}})),new yt(d,e,i))}}/**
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
 */function yo(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(tc(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Xa(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(ic(e))return"Blackberry";if(sc(e))return"Webos";if(Za(e))return"Safari";if((e.includes("chrome/")||ec(e))&&!e.includes("edge/"))return"Chrome";if(nc(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=n.match(t);if((i==null?void 0:i.length)===2)return i[1]}return"Other"}function Xa(n=ye()){return/firefox\//i.test(n)}function Za(n=ye()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function ec(n=ye()){return/crios\//i.test(n)}function tc(n=ye()){return/iemobile/i.test(n)}function nc(n=ye()){return/android/i.test(n)}function ic(n=ye()){return/blackberry/i.test(n)}function sc(n=ye()){return/webos/i.test(n)}function sr(n=ye()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function ph(n=ye()){var e;return sr(n)&&!!((e=window.navigator)!=null&&e.standalone)}function fh(){return wd()&&document.documentMode===10}function rc(n=ye()){return sr(n)||nc(n)||sc(n)||ic(n)||/windows phone/i.test(n)||tc(n)}/**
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
 */function oc(n,e=[]){let t;switch(n){case"Browser":t=yo(ye());break;case"Worker":t=`${yo(ye())}-${n}`;break;default:t=n}const i=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Xt}/${i}`}/**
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
 */class mh{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const i=r=>new Promise((o,a)=>{try{const l=e(r);o(l)}catch(l){a(l)}});i.onAbort=t,this.queue.push(i);const s=this.queue.length-1;return()=>{this.queue[s]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const i of this.queue)await i(e),i.onAbort&&t.push(i.onAbort)}catch(i){t.reverse();for(const s of t)try{s()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i==null?void 0:i.message})}}}/**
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
 */async function gh(n,e={}){return Je(n,"GET","/v2/passwordPolicy",gt(n,e))}/**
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
 */const _h=6;class vh{constructor(e){var i;const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??_h,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((i=e.allowedNonAlphanumericCharacters)==null?void 0:i.join(""))??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const i=this.customStrengthOptions.minPasswordLength,s=this.customStrengthOptions.maxPasswordLength;i&&(t.meetsMinPasswordLength=e.length>=i),s&&(t.meetsMaxPasswordLength=e.length<=s)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let i;for(let s=0;s<e.length;s++)i=e.charAt(s),this.updatePasswordCharacterOptionsStatuses(t,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,t,i,s,r){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=s)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=r))}}/**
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
 */class bh{constructor(e,t,i,s){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=i,this.config=s,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Eo(this),this.idTokenSubscription=new Eo(this),this.beforeStateQueue=new mh(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=za,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=s.sdkClientVersion,this._persistenceManagerAvailable=new Promise(r=>this._resolvePersistenceManagerAvailable=r)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=$e(t)),this._initializationPromise=this.queue(async()=>{var i,s,r;if(!this._deleted){try{this.persistenceManager=await yt.create(this,e)}catch(o){ni(`Failed to initialize persistence: ${o}`),this.persistenceManager=await yt.create(this,[])}finally{(i=this._resolvePersistenceManagerAvailable)==null||i.call(this)}if(!this._deleted){if((s=this._popupRedirectResolver)!=null&&s._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(o){ni(`Failed to initialize current user: ${o}`)}this.lastNotifiedUid=((r=this.currentUser)==null?void 0:r.uid)||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await pi(this,{idToken:e}),i=await Re._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(i)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var r;if(Pe(this.app)){const o=this.app.settings.authIdToken;return o?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(a,a))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let i=t,s=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const o=(r=this.redirectUser)==null?void 0:r._redirectEventId,a=i==null?void 0:i._redirectEventId,l=await this.tryRedirectSignIn(e);(!o||o===a)&&(l!=null&&l.user)&&(i=l.user,s=!0)}if(!i)return this.directlySetCurrentUser(null);if(!i._redirectEventId){if(s)try{await this.beforeStateQueue.runMiddleware(i)}catch(o){i=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return i?this.reloadAndSetCurrentUserOrClear(i):this.directlySetCurrentUser(null)}return L(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===i._redirectEventId?this.directlySetCurrentUser(i):this.reloadAndSetCurrentUserOrClear(i)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await fi(e)}catch(t){if(Ya(t))return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Xu()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(Pe(this.app))return Promise.reject(lt(this));const t=e?Ee(e):null;return t&&L(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&L(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return Pe(this.app)?Promise.reject(lt(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return Pe(this.app)?Promise.reject(lt(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence($e(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await gh(this),t=new vh(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Fn("auth","Firebase",e())}onAuthStateChanged(e,t,i){return this.registerStateListener(this.authStateSubscription,e,t,i)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,i){return this.registerStateListener(this.idTokenSubscription,e,t,i)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const i=this.onAuthStateChanged(()=>{i(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(i.tenantId=this.tenantId),await hh(this,i)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)==null?void 0:e.toJSON()}}async _setRedirectUser(e,t){const i=await this.getOrInitRedirectPersistenceManager(t);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&$e(e)||this._popupRedirectResolver;L(t,this,"argument-error"),this.redirectPersistenceManager=await yt.create(this,[$e(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,i;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)==null?void 0:t._redirectEventId)===e?this._currentUser:((i=this.redirectUser)==null?void 0:i._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=((t=this.currentUser)==null?void 0:t.uid)??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,i,s){if(this._deleted)return()=>{};const r=typeof t=="function"?t:t.next.bind(t);let o=!1;const a=this._isInitialized?Promise.resolve():this._initializationPromise;if(L(a,this,"internal-error"),a.then(()=>{o||r(this.currentUser)}).catch(l=>{if(!o)if(typeof t!="function"&&t.error)t.error(l);else if(i)i(l);else throw l}),typeof t=="function"){const l=e.addObserver(t,i,s);return()=>{o=!0,l()}}else{const l=e.addObserver(t);return()=>{o=!0,l()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(t){const i=(t==null?void 0:t.message)||String(t),s=er(this,"internal-error",`An internal AuthError has occurred: ${i}`);throw s.customData={originalError:t},s}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return L(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=oc(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var s;const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await((s=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:s.getHeartbeatsHeader());t&&(e["X-Firebase-Client"]=t);const i=await this._getAppCheckToken();return i&&(e["X-Firebase-AppCheck"]=i),e}async _getAppCheckToken(){var t;if(Pe(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await((t=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:t.getToken());return e!=null&&e.error&&ni(`Error while retrieving App Check token: ${e.error}`),e==null?void 0:e.token}}function At(n){return Ee(n)}class Eo{constructor(e){this.auth=e,this.observer=null,this.addObserver=Rd(t=>this.observer=t)}get next(){return L(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */let ji={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function yh(n){ji=n}function ac(n){return ji.loadJS(n)}function Eh(){return ji.recaptchaEnterpriseScript}function wh(){return ji.gapiScript}function Ih(n){return`__${n}${Math.floor(Math.random()*1e6)}`}class Ch{constructor(){this.enterprise=new Sh}ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}class Sh{ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}/**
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
 */const Th="recaptcha-enterprise",cc="NO_RECAPTCHA",wo="onFirebaseAuthREInstanceReady";class et{constructor(e){this.type=Th,this.auth=At(e)}async verify(e="verify",t=!1){async function i(r){if(!t){if(r.tenantId==null&&r._agentRecaptchaConfig!=null)return r._agentRecaptchaConfig.siteKey;if(r.tenantId!=null&&r._tenantRecaptchaConfigs[r.tenantId]!==void 0)return r._tenantRecaptchaConfigs[r.tenantId].siteKey}return new Promise(async(o,a)=>{rh(r,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(l=>{if(l.recaptchaKey===void 0)a(new Error("recaptcha Enterprise site key undefined"));else{const d=new sh(l);return r.tenantId==null?r._agentRecaptchaConfig=d:r._tenantRecaptchaConfigs[r.tenantId]=d,o(d.siteKey)}}).catch(l=>{a(l)})})}function s(r,o,a){const l=window.grecaptcha;go(l)?l.enterprise.ready(()=>{l.enterprise.execute(r,{action:e}).then(d=>{o(d)}).catch(()=>{o(cc)})}):a(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new Ch().execute("siteKey",{action:"verify"}):new Promise((r,o)=>{i(this.auth).then(async a=>{if(!t&&go(window.grecaptcha)&&et.scriptInjectionDeferred)await et.scriptInjectionDeferred.promise,s(a,r,o);else{if(typeof window>"u"){o(new Error("RecaptchaVerifier is only supported in browser"));return}let l=Eh();l.length!==0&&(l+=a+`&onload=${wo}`),et.scriptInjectionDeferred=new Jt,window[wo]=()=>{var d;(d=et.scriptInjectionDeferred)==null||d.resolve()},ac(l).then(()=>{var d;return(d=et.scriptInjectionDeferred)==null?void 0:d.promise}).then(()=>{s(a,r,o)}).catch(d=>{o(d)})}}).catch(a=>{o(a)})})}}et.scriptInjectionDeferred=null;async function Io(n,e,t,i=!1,s=!1){const r=new et(n);let o;if(s)o=cc;else try{o=await r.verify(t)}catch{o=await r.verify(t,!0)}const a={...e};if(t==="mfaSmsEnrollment"||t==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in a){const l=a.phoneEnrollmentInfo.phoneNumber,d=a.phoneEnrollmentInfo.recaptchaToken;Object.assign(a,{phoneEnrollmentInfo:{phoneNumber:l,recaptchaToken:d,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in a){const l=a.phoneSignInInfo.recaptchaToken;Object.assign(a,{phoneSignInInfo:{recaptchaToken:l,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return a}return i?Object.assign(a,{captchaResp:o}):Object.assign(a,{captchaResponse:o}),Object.assign(a,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(a,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),a}async function ks(n,e,t,i,s){var r;if((r=n._getRecaptchaConfig())!=null&&r.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){const o=await Io(n,e,t,t==="getOobCode");return i(n,o)}else return i(n,e).catch(async o=>{if(o.code==="auth/missing-recaptcha-token"){console.log(`${t} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);const a=await Io(n,e,t,t==="getOobCode");return i(n,a)}else return Promise.reject(o)})}/**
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
 */function Ah(n,e){const t=Zs(n,"auth");if(t.isInitialized()){const s=t.getImmediate(),r=t.getOptions();if(Et(r,e??{}))return s;De(s,"already-initialized")}return t.initialize({options:e})}function kh(n,e){const t=(e==null?void 0:e.persistence)||[],i=(Array.isArray(t)?t:[t]).map($e);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(i,e==null?void 0:e.popupRedirectResolver)}function Ph(n,e,t){const i=At(n);L(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");const s=!1,r=lc(e),{host:o,port:a}=Nh(e),l=a===null?"":`:${a}`,d={url:`${r}//${o}${l}/`},u=Object.freeze({host:o,port:a,protocol:r.replace(":",""),options:Object.freeze({disableWarnings:s})});if(!i._canInitEmulator){L(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),L(Et(d,i.config.emulator)&&Et(u,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=d,i.emulatorConfig=u,i.settings.appVerificationDisabledForTesting=!0,Un(o)?Ma(`${r}//${o}${l}`):Rh()}function lc(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function Nh(n){const e=lc(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const i=t[2].split("@").pop()||"",s=/^(\[[^\]]+\])(:|$)/.exec(i);if(s){const r=s[1];return{host:r,port:Co(i.substr(r.length+1))}}else{const[r,o]=i.split(":");return{host:r,port:Co(o)}}}function Co(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function Rh(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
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
 */class rr{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return He("not implemented")}_getIdTokenResponse(e){return He("not implemented")}_linkToIdToken(e,t){return He("not implemented")}_getReauthenticationResolver(e){return He("not implemented")}}async function Oh(n,e){return Je(n,"POST","/v1/accounts:signUp",e)}/**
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
 */async function xh(n,e){return Ui(n,"POST","/v1/accounts:signInWithPassword",gt(n,e))}async function Dh(n,e){return Je(n,"POST","/v1/accounts:sendOobCode",gt(n,e))}async function Mh(n,e){return Dh(n,e)}/**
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
 */async function Lh(n,e){return Ui(n,"POST","/v1/accounts:signInWithEmailLink",gt(n,e))}async function Fh(n,e){return Ui(n,"POST","/v1/accounts:signInWithEmailLink",gt(n,e))}/**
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
 */class Sn extends rr{constructor(e,t,i,s=null){super("password",i),this._email=e,this._password=t,this._tenantId=s}static _fromEmailAndPassword(e,t){return new Sn(e,t,"password")}static _fromEmailAndCode(e,t,i=null){return new Sn(e,t,"emailLink",i)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e;if(t!=null&&t.email&&(t!=null&&t.password)){if(t.signInMethod==="password")return this._fromEmailAndPassword(t.email,t.password);if(t.signInMethod==="emailLink")return this._fromEmailAndCode(t.email,t.password,t.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":const t={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return ks(e,t,"signInWithPassword",xh);case"emailLink":return Lh(e,{email:this._email,oobCode:this._password});default:De(e,"internal-error")}}async _linkToIdToken(e,t){switch(this.signInMethod){case"password":const i={idToken:t,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return ks(e,i,"signUpPassword",Oh);case"emailLink":return Fh(e,{idToken:t,email:this._email,oobCode:this._password});default:De(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}}/**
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
 */async function Mt(n,e){return Ui(n,"POST","/v1/accounts:signInWithIdp",gt(n,e))}/**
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
 */const Uh="http://localhost";class It extends rr{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new It(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):De("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:s,...r}=t;if(!i||!s)return null;const o=new It(i,s);return o.idToken=r.idToken||void 0,o.accessToken=r.accessToken||void 0,o.secret=r.secret,o.nonce=r.nonce,o.pendingToken=r.pendingToken||null,o}_getIdTokenResponse(e){const t=this.buildRequest();return Mt(e,t)}_linkToIdToken(e,t){const i=this.buildRequest();return i.idToken=t,Mt(e,i)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,Mt(e,t)}buildRequest(){const e={requestUri:Uh,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=Qt(t)}return e}}/**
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
 */function jh(n){switch(n){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function Vh(n){const e=pn(fn(n)).link,t=e?pn(fn(e)).deep_link_id:null,i=pn(fn(n)).deep_link_id;return(i?pn(fn(i)).link:null)||i||t||e||n}class or{constructor(e){const t=pn(fn(e)),i=t.apiKey??null,s=t.oobCode??null,r=jh(t.mode??null);L(i&&s&&r,"argument-error"),this.apiKey=i,this.operation=r,this.code=s,this.continueUrl=t.continueUrl??null,this.languageCode=t.lang??null,this.tenantId=t.tenantId??null}static parseLink(e){const t=Vh(e);try{return new or(t)}catch{return null}}}/**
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
 */class Zt{constructor(){this.providerId=Zt.PROVIDER_ID}static credential(e,t){return Sn._fromEmailAndPassword(e,t)}static credentialWithLink(e,t){const i=or.parseLink(t);return L(i,"argument-error"),Sn._fromEmailAndCode(e,i.code,i.tenantId)}}Zt.PROVIDER_ID="password";Zt.EMAIL_PASSWORD_SIGN_IN_METHOD="password";Zt.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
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
 */class dc{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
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
 */class Vn extends dc{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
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
 */class tt extends Vn{constructor(){super("facebook.com")}static credential(e){return It._fromParams({providerId:tt.PROVIDER_ID,signInMethod:tt.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return tt.credentialFromTaggedObject(e)}static credentialFromError(e){return tt.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return tt.credential(e.oauthAccessToken)}catch{return null}}}tt.FACEBOOK_SIGN_IN_METHOD="facebook.com";tt.PROVIDER_ID="facebook.com";/**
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
 */class nt extends Vn{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return It._fromParams({providerId:nt.PROVIDER_ID,signInMethod:nt.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return nt.credentialFromTaggedObject(e)}static credentialFromError(e){return nt.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:i}=e;if(!t&&!i)return null;try{return nt.credential(t,i)}catch{return null}}}nt.GOOGLE_SIGN_IN_METHOD="google.com";nt.PROVIDER_ID="google.com";/**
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
 */class it extends Vn{constructor(){super("github.com")}static credential(e){return It._fromParams({providerId:it.PROVIDER_ID,signInMethod:it.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return it.credentialFromTaggedObject(e)}static credentialFromError(e){return it.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return it.credential(e.oauthAccessToken)}catch{return null}}}it.GITHUB_SIGN_IN_METHOD="github.com";it.PROVIDER_ID="github.com";/**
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
 */class st extends Vn{constructor(){super("twitter.com")}static credential(e,t){return It._fromParams({providerId:st.PROVIDER_ID,signInMethod:st.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return st.credentialFromTaggedObject(e)}static credentialFromError(e){return st.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:i}=e;if(!t||!i)return null;try{return st.credential(t,i)}catch{return null}}}st.TWITTER_SIGN_IN_METHOD="twitter.com";st.PROVIDER_ID="twitter.com";/**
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
 */class Bt{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,i,s=!1){const r=await Re._fromIdTokenResponse(e,i,s),o=So(i);return new Bt({user:r,providerId:o,_tokenResponse:i,operationType:t})}static async _forOperation(e,t,i){await e._updateTokensIfNecessary(i,!0);const s=So(i);return new Bt({user:e,providerId:s,_tokenResponse:i,operationType:t})}}function So(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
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
 */class mi extends mt{constructor(e,t,i,s){super(t.code,t.message),this.operationType=i,this.user=s,Object.setPrototypeOf(this,mi.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,t,i,s){return new mi(e,t,i,s)}}function uc(n,e,t,i){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(r=>{throw r.code==="auth/multi-factor-auth-required"?mi._fromErrorAndOperation(n,r,e,i):r})}async function Wh(n,e,t=!1){const i=await Cn(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return Bt._forOperation(n,"link",i)}/**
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
 */async function Bh(n,e,t=!1){const{auth:i}=n;if(Pe(i.app))return Promise.reject(lt(i));const s="reauthenticate";try{const r=await Cn(n,uc(i,s,e,n),t);L(r.idToken,i,"internal-error");const o=ir(r.idToken);L(o,i,"internal-error");const{sub:a}=o;return L(n.uid===a,i,"user-mismatch"),Bt._forOperation(n,s,r)}catch(r){throw(r==null?void 0:r.code)==="auth/user-not-found"&&De(i,"user-mismatch"),r}}/**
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
 */async function hc(n,e,t=!1){if(Pe(n.app))return Promise.reject(lt(n));const i="signIn",s=await uc(n,i,e),r=await Bt._fromIdTokenResponse(n,i,s);return t||await n._updateCurrentUser(r.user),r}async function Hh(n,e){return hc(At(n),e)}/**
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
 */async function $h(n){const e=At(n);e._getPasswordPolicyInternal()&&await e._updatePasswordPolicy()}async function zh(n,e,t){const i=At(n);await ks(i,{requestType:"PASSWORD_RESET",email:e,clientType:"CLIENT_TYPE_WEB"},"getOobCode",Mh)}function qh(n,e,t){return Pe(n.app)?Promise.reject(lt(n)):Hh(Ee(n),Zt.credential(e,t)).catch(async i=>{throw i.code==="auth/password-does-not-meet-requirements"&&$h(n),i})}function Gh(n,e,t,i){return Ee(n).onIdTokenChanged(e,t,i)}function Kh(n,e,t){return Ee(n).beforeAuthStateChanged(e,t)}function Yh(n,e,t,i){return Ee(n).onAuthStateChanged(e,t,i)}function ar(n){return Ee(n).signOut()}const gi="__sak";/**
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
 */class pc{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(gi,"1"),this.storage.removeItem(gi),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const Jh=1e3,Qh=10;class fc extends pc{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=rc(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const i=this.storage.getItem(t),s=this.localCache[t];i!==s&&e(t,s,i)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,a,l)=>{this.notifyListeners(o,l)});return}const i=e.key;t?this.detachListener():this.stopPolling();const s=()=>{const o=this.storage.getItem(i);!t&&this.localCache[i]===o||this.notifyListeners(i,o)},r=this.storage.getItem(i);fh()&&r!==e.newValue&&e.newValue!==e.oldValue?setTimeout(s,Qh):s()}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const s of Array.from(i))s(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:i}),!0)})},Jh)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}fc.type="LOCAL";const Xh=fc;/**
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
 */class mc extends pc{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}mc.type="SESSION";const gc=mc;/**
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
 */function Zh(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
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
 */class Vi{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(s=>s.isListeningto(e));if(t)return t;const i=new Vi(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:i,eventType:s,data:r}=t.data,o=this.handlersMap[s];if(!(o!=null&&o.size))return;t.ports[0].postMessage({status:"ack",eventId:i,eventType:s});const a=Array.from(o).map(async d=>d(t.origin,r)),l=await Zh(a);t.ports[0].postMessage({status:"done",eventId:i,eventType:s,response:l})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Vi.receivers=[];/**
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
 */function cr(n="",e=10){let t="";for(let i=0;i<e;i++)t+=Math.floor(Math.random()*10);return n+t}/**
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
 */class ep{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,i=50){const s=typeof MessageChannel<"u"?new MessageChannel:null;if(!s)throw new Error("connection_unavailable");let r,o;return new Promise((a,l)=>{const d=cr("",20);s.port1.start();const u=setTimeout(()=>{l(new Error("unsupported_event"))},i);o={messageChannel:s,onMessage(h){const p=h;if(p.data.eventId===d)switch(p.data.status){case"ack":clearTimeout(u),r=setTimeout(()=>{l(new Error("timeout"))},3e3);break;case"done":clearTimeout(r),a(p.data.response);break;default:clearTimeout(u),clearTimeout(r),l(new Error("invalid_response"));break}}},this.handlers.add(o),s.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[s.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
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
 */function Ue(){return window}function tp(n){Ue().location.href=n}/**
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
 */function _c(){return typeof Ue().WorkerGlobalScope<"u"&&typeof Ue().importScripts=="function"}async function np(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function ip(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)==null?void 0:n.controller)||null}function sp(){return _c()?self:null}/**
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
 */const vc="firebaseLocalStorageDb",rp=1,_i="firebaseLocalStorage",bc="fbase_key",op=800,ap=3,To=800,Wi=2500,gn="DB_TIMEOUT";class Wn{constructor(e){this.request=e}toPromise(e=Wi){return new Promise((t,i)=>{let s=!1;const r=setTimeout(()=>{var o;if(!s){s=!0;try{(o=this.request.transaction)==null||o.abort()}catch{}i(new Error(gn))}},e);this.request.addEventListener("success",()=>{s||(s=!0,clearTimeout(r),t(this.request.result))}),this.request.addEventListener("error",()=>{s||(s=!0,clearTimeout(r),i(this.request.error))})})}}function Bi(n,e){return n.transaction([_i],e?"readwrite":"readonly").objectStore(_i)}function cp(){const n=indexedDB.deleteDatabase(vc);return new Wn(n).toPromise()}function yc(){const n=indexedDB.open(vc,rp);return new Promise((e,t)=>{let i=!1;const s=setTimeout(()=>{i||(i=!0,t(new Error(gn)))},Wi);n.addEventListener("error",()=>{i||(i=!0,clearTimeout(s),t(n.error))}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore(_i,{keyPath:bc})}catch(o){i||(i=!0,clearTimeout(s),t(o))}}),n.addEventListener("success",async()=>{const r=n.result;if(i){r.close();return}if(clearTimeout(s),r.objectStoreNames.contains(_i))i=!0,e(r);else{r.close();try{await cp();const o=await yc();i=!0,e(o)}catch(o){i||(i=!0,t(o))}}})})}async function Ao(n,e,t,i=Wi){const s=Bi(n,!0).put({[bc]:e,value:t});return new Wn(s).toPromise(i)}async function lp(n,e){const t=Bi(n,!1).get(e),i=await new Wn(t).toPromise();return i===void 0?null:i.value}function ko(n,e,t=Wi){const i=Bi(n,!0).delete(e);return new Wn(i).toPromise(t)}class Ec{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this._lastProbeTimedOut=!1,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){if(this.dbPromise)return this.dbPromise;const e=yc();return this.dbPromise=e,e.catch(()=>{this.dbPromise===e&&(this.dbPromise=null)}),e}async _withRetries(e){let t=0;for(;;){let i,s=null;try{const r=this._openDb();return s=this.dbPromise,i=await r,await e(i)}catch(r){if(i)i.close(),s&&this.dbPromise===s&&(this.dbPromise=null);else if(this.dbPromise&&this.dbPromise===s){const a=this.dbPromise;this.dbPromise=null;try{(await a).close()}catch{}}if(r instanceof Error&&r.message===gn||t++>ap)throw r}}}async initializeServiceWorkerMessaging(){return _c()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Vi._getInstance(sp()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var t,i;if(this.activeServiceWorker=await np(),!this.activeServiceWorker)return;this.sender=new ep(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&(t=e[0])!=null&&t.fulfilled&&(i=e[0])!=null&&i.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||ip()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){this._lastProbeTimedOut=!1;try{return indexedDB?(await this._withRetries(async e=>{await Ao(e,gi,"1",To),await ko(e,gi,To)}),!0):!1}catch(e){this._lastProbeTimedOut=e instanceof Error&&e.message===gn}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(i=>Ao(i,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){try{const t=await this._withRetries(i=>lp(i,e));return this.localCache[e]=t,t}catch(t){if(t instanceof Error&&t.message===gn&&this.localCache[e]!=null)return this.localCache[e];throw t}}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>ko(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){if(this.isClosing)return[];try{const e=await this._withRetries(s=>{const r=Bi(s,!1).getAll();return new Wn(r).toPromise()});if(this.isClosing)return[];if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],i=new Set;if(e.length!==0)for(const{fbase_key:s,value:r}of e)i.add(s),JSON.stringify(this.localCache[s])!==JSON.stringify(r)&&(this.notifyListeners(s,r),t.push(s));for(const s of Object.keys(this.localCache))this.localCache[s]&&!i.has(s)&&(this.notifyListeners(s,null),t.push(s));return t}catch(e){return this.isClosing||ni(`Firebase Auth cross-tab polling failed with error: ${e}`),[]}}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const s of Array.from(i))s(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),op)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,e in this.localCache||this._get(e).catch(()=>{})),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}Ec.type="LOCAL";const dp=Ec;new jn(3e4,6e4);/**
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
 */function up(n,e){return e?$e(e):(L(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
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
 */class lr extends rr{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Mt(e,this._buildIdpRequest())}_linkToIdToken(e,t){return Mt(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return Mt(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function hp(n){return hc(n.auth,new lr(n),n.bypassAuthState)}function pp(n){const{auth:e,user:t}=n;return L(t,e,"internal-error"),Bh(t,new lr(n),n.bypassAuthState)}async function fp(n){const{auth:e,user:t}=n;return L(t,e,"internal-error"),Wh(t,new lr(n),n.bypassAuthState)}/**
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
 */class wc{constructor(e,t,i,s,r=!1){this.auth=e,this.resolver=i,this.user=s,this.bypassAuthState=r,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{if(this.eventManager=await this.resolver._initialize(this.auth),!this.pendingPromise||(await this.onExecution(),!this.pendingPromise))return;this.eventManager.registerConsumer(this)}catch(i){this.pendingPromise&&this.reject(i)}})}async onAuthEvent(e){if(!this.pendingPromise)return;const{urlResponse:t,sessionId:i,postBody:s,tenantId:r,error:o,type:a}=e;if(o){this.reject(o);return}const l={auth:this.auth,requestUri:t,sessionId:i,tenantId:r||void 0,postBody:s||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(a)(l))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return hp;case"linkViaPopup":case"linkViaRedirect":return fp;case"reauthViaPopup":case"reauthViaRedirect":return pp;default:De(this.auth,"internal-error")}}resolve(e){Ge(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){Ge(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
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
 */const mp=new jn(2e3,1e4);class Ot extends wc{constructor(e,t,i,s,r){super(e,t,s,r),this.provider=i,this.authWindow=null,this.pollId=null,Ot.currentPopupAction&&Ot.currentPopupAction.cancel(),Ot.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return L(e,this.auth,"internal-error"),e}async onExecution(){Ge(this.filter.length===1,"Popup operations only handle one event");const e=cr();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(Fe(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)==null?void 0:e.associatedEvent)||null}cancel(){this.reject(Fe(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,Ot.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,i;if((i=(t=this.authWindow)==null?void 0:t.window)!=null&&i.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(Fe(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,mp.get())};e()}}Ot.currentPopupAction=null;/**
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
 */const gp="pendingRedirect",ri=new Map;class _p extends wc{constructor(e,t,i=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,i),this.eventId=null}async execute(){let e=ri.get(this.auth._key());if(!e){try{const i=await vp(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(i)}catch(t){e=()=>Promise.reject(t)}ri.set(this.auth._key(),e)}return this.bypassAuthState||ri.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function vp(n,e){const t=Ep(e),i=yp(n);if(!await i._isAvailable())return!1;const s=await i._get(t)==="true";return await i._remove(t),s}function bp(n,e){ri.set(n._key(),e)}function yp(n){return $e(n._redirectPersistence)}function Ep(n){return si(gp,n.config.apiKey,n.name)}async function wp(n,e,t=!1){if(Pe(n.app))return Promise.reject(lt(n));const i=At(n),s=up(i,e),o=await new _p(i,s,t).execute();return o&&!t&&(delete o.user._redirectEventId,await i._persistUserIfCurrent(o.user),await i._setRedirectUser(null,e)),o}/**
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
 */const Ip=600*1e3;class Cp{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(i=>{this.isEventForConsumer(e,i)&&(t=!0,this.sendToConsumer(e,i),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!Sp(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var i;if(e.error&&!Ic(e)){const s=((i=e.error.code)==null?void 0:i.split("auth/")[1])||"internal-error";t.onError(Fe(this.auth,s))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const i=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&i}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=Ip&&this.cachedEventUids.clear(),this.cachedEventUids.has(Po(e))}saveEventToCache(e){this.cachedEventUids.add(Po(e)),this.lastProcessedEventTime=Date.now()}}function Po(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function Ic({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function Sp(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return Ic(n);default:return!1}}/**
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
 */async function Tp(n,e={}){return Je(n,"GET","/v1/projects",e)}/**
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
 */const Ap=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,kp=/^https?/;async function Pp(n){if(n.config.emulator)return;const{authorizedDomains:e}=await Tp(n);for(const t of e)try{if(Np(t))return}catch{}De(n,"unauthorized-domain")}function Np(n){const e=Ts(),{protocol:t,hostname:i}=new URL(e);if(n.startsWith("chrome-extension://")){const o=new URL(n);return o.hostname===""&&i===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&o.hostname===i}if(!kp.test(t))return!1;if(Ap.test(n))return i===n;const s=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+s+"|"+s+")$","i").test(i)}/**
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
 */const Rp=new jn(3e4,6e4);function No(){const n=Ue().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function Op(n){return new Promise((e,t)=>{var s,r,o;function i(){No(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{No(),t(Fe(n,"network-request-failed"))},timeout:Rp.get()})}if((r=(s=Ue().gapi)==null?void 0:s.iframes)!=null&&r.Iframe)e(gapi.iframes.getContext());else if((o=Ue().gapi)!=null&&o.load)i();else{const a=Ih("iframefcb");return Ue()[a]=()=>{gapi.load?i():t(Fe(n,"network-request-failed"))},ac(`${wh()}?onload=${a}`).catch(l=>t(l))}}).catch(e=>{throw oi=null,e})}let oi=null;function xp(n){return oi=oi||Op(n),oi}/**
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
 */const Dp=new jn(5e3,15e3),Mp="__/auth/iframe",Lp="emulator/auth/iframe",Fp={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Up=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function jp(n){const e=n.config;L(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?nr(e,Lp):`https://${n.config.authDomain}/${Mp}`,i={apiKey:e.apiKey,appName:n.name,v:Xt},s=Up.get(n.config.apiHost);s&&(i.eid=s);const r=n._getFrameworks();return r.length&&(i.fw=r.join(",")),`${t}?${Qt(i).slice(1)}`}async function Vp(n){const e=await xp(n),t=Ue().gapi;return L(t,n,"internal-error"),e.open({where:document.body,url:jp(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:Fp,dontclear:!0},i=>new Promise(async(s,r)=>{await i.restyle({setHideOnLeave:!1});const o=Fe(n,"network-request-failed"),a=Ue().setTimeout(()=>{r(o)},Dp.get());function l(){Ue().clearTimeout(a),s(i)}i.ping(l).then(l,()=>{r(o)})}))}/**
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
 */const Wp={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Bp=500,Hp=600,$p="_blank",zp="http://localhost";class Ro{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function qp(n,e,t,i=Bp,s=Hp){const r=Math.max((window.screen.availHeight-s)/2,0).toString(),o=Math.max((window.screen.availWidth-i)/2,0).toString();let a="";const l={...Wp,width:i.toString(),height:s.toString(),top:r,left:o},d=ye().toLowerCase();t&&(a=ec(d)?$p:t),Xa(d)&&(e=e||zp,l.scrollbars="yes");const u=Object.entries(l).reduce((p,[f,g])=>`${p}${f}=${g},`,"");if(ph(d)&&a!=="_self")return Gp(e||"",a),new Ro(null);const h=window.open(e||"",a,u);L(h,n,"popup-blocked");try{h.focus()}catch{}return new Ro(h)}function Gp(n,e){const t=document.createElement("a");t.href=n,t.target=e;const i=document.createEvent("MouseEvent");i.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(i)}/**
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
 */const Kp="__/auth/handler",Yp="emulator/auth/handler",Jp=encodeURIComponent("fac");async function Oo(n,e,t,i,s,r){L(n.config.authDomain,n,"auth-domain-config-required"),L(n.config.apiKey,n,"invalid-api-key");const o={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:i,v:Xt,eventId:s};if(e instanceof dc){e.setDefaultLanguage(n.languageCode),o.providerId=e.providerId||"",bs(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[u,h]of Object.entries({}))o[u]=h}if(e instanceof Vn){const u=e.getScopes().filter(h=>h!=="");u.length>0&&(o.scopes=u.join(","))}n.tenantId&&(o.tid=n.tenantId);const a=o;for(const u of Object.keys(a))a[u]===void 0&&delete a[u];const l=await n._getAppCheckToken(),d=l?`#${Jp}=${encodeURIComponent(l)}`:"";return`${Qp(n)}?${Qt(a).slice(1)}${d}`}function Qp({config:n}){return n.emulator?nr(n,Yp):`https://${n.authDomain}/${Kp}`}/**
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
 */const cs="webStorageSupport";class Xp{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=gc,this._completeRedirectFn=wp,this._overrideRedirectResult=bp}async _openPopup(e,t,i,s){var o;Ge((o=this.eventManagers[e._key()])==null?void 0:o.manager,"_initialize() not called before _openPopup()");const r=await Oo(e,t,i,Ts(),s);return qp(e,r,cr())}async _openRedirect(e,t,i,s){await this._originValidation(e);const r=await Oo(e,t,i,Ts(),s);return tp(r),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:s,promise:r}=this.eventManagers[t];return s?Promise.resolve(s):(Ge(r,"If manager is not set, promise should be"),r)}const i=this.initAndGetManager(e);return this.eventManagers[t]={promise:i},i.catch(()=>{delete this.eventManagers[t]}),i}async initAndGetManager(e){const t=await Vp(e),i=new Cp(e);return t.register("authEvent",s=>(L(s==null?void 0:s.authEvent,e,"invalid-auth-event"),{status:i.onEvent(s.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:i},this.iframes[e._key()]=t,i}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(cs,{type:cs},s=>{var o;const r=(o=s==null?void 0:s[0])==null?void 0:o[cs];r!==void 0&&t(!!r),De(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=Pp(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return rc()||Za()||sr()}}const Zp=Xp;var xo="@firebase/auth",Do="1.13.11";/**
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
 */class ef{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)==null?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(i=>{e((i==null?void 0:i.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){L(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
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
 */function tf(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function nf(n){Wt(new wt("auth",(e,{options:t})=>{const i=e.getProvider("app").getImmediate(),s=e.getProvider("heartbeat"),r=e.getProvider("app-check-internal"),{apiKey:o,authDomain:a}=i.options;L(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});const l={apiKey:o,authDomain:a,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:oc(n)},d=new bh(i,s,r,l);return kh(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,i)=>{e.getProvider("auth-internal").initialize()})),Wt(new wt("auth-internal",e=>{const t=At(e.getProvider("auth").getImmediate());return(i=>new ef(i))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),ct(xo,Do,tf(n)),ct(xo,Do,"esm2020")}/**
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
 */function sf(){var n;return((n=document.getElementsByTagName("head"))==null?void 0:n[0])??document}function rf(n){return new Promise((e,t)=>{const i=document.createElement("script");try{qu(i,n)}catch(s){t(s);return}i.onload=e,i.onerror=s=>{const r=Fe("internal-error");r.customData=s,t(r)},i.type="text/javascript",i.charset="UTF-8",sf().appendChild(i)})}/**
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
 */const of=300,af=Oa("authIdTokenMaxAge")||of;let Mo=null;const cf=n=>async e=>{const t=e&&await e.getIdTokenResult(),i=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(i&&i>af)return;const s=t==null?void 0:t.token;Mo!==s&&(Mo=s,await fetch(n,{method:s?"POST":"DELETE",headers:s?{Authorization:`Bearer ${s}`}:{}}))};function lf(n=ja()){const e=Zs(n,"auth");if(e.isInitialized())return e.getImmediate();const t=Ah(n,{popupRedirectResolver:Zp,persistence:[dp,Xh,gc]}),i=Oa("authTokenSyncURL");if(i&&typeof isSecureContext=="boolean"&&isSecureContext){const r=new URL(i,location.origin);if(location.origin===r.origin){const o=cf(r.toString());Kh(t,o,()=>o(t.currentUser)),Gh(t,a=>o(a))}}const s=Na("auth");return s&&Ph(t,`http://${s}`),t}yh({loadJS:rf,gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});nf("Browser");var Lo={};const Fo="@firebase/database",Uo="1.1.6";/**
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
 */let Cc="";function df(n){Cc=n}/**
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
 */class uf{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,t){t==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),de(t))}get(e){const t=this.domStorage_.getItem(this.prefixedName_(e));return t==null?null:wn(t)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}}/**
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
 */class hf{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,t){t==null?delete this.cache_[e]:this.cache_[e]=t}get(e){return Ve(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}}/**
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
 */const Sc=function(n){try{if(typeof window<"u"&&typeof window[n]<"u"){const e=window[n];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new uf(e)}}catch{}return new hf},bt=Sc("localStorage"),pf=Sc("sessionStorage");/**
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
 */const Lt=new Qs("@firebase/database"),ff=(function(){let n=1;return function(){return n++}})(),Tc=function(n){const e=Dd(n),t=new Nd;t.update(e);const i=t.digest();return Ks.encodeByteArray(i)},Bn=function(...n){let e="";for(let t=0;t<n.length;t++){const i=n[t];Array.isArray(i)||i&&typeof i=="object"&&typeof i.length=="number"?e+=Bn.apply(null,i):typeof i=="object"?e+=de(i):e+=i,e+=" "}return e};let _n=null,jo=!0;const mf=function(n,e){S(!0,"Can't turn on custom loggers persistently."),Lt.logLevel=Y.VERBOSE,_n=Lt.log.bind(Lt)},pe=function(...n){if(jo===!0&&(jo=!1,_n===null&&pf.get("logging_enabled")===!0&&mf()),_n){const e=Bn.apply(null,n);_n(e)}},Hn=function(n){return function(...e){pe(n,...e)}},Ps=function(...n){const e="FIREBASE INTERNAL ERROR: "+Bn(...n);Lt.error(e)},Ke=function(...n){const e=`FIREBASE FATAL ERROR: ${Bn(...n)}`;throw Lt.error(e),new Error(e)},be=function(...n){const e="FIREBASE WARNING: "+Bn(...n);Lt.warn(e)},gf=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&be("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},dr=function(n){return typeof n=="number"&&(n!==n||n===Number.POSITIVE_INFINITY||n===Number.NEGATIVE_INFINITY)},_f=function(n){if(document.readyState==="complete")n();else{let e=!1;const t=function(){if(!document.body){setTimeout(t,Math.floor(10));return}e||(e=!0,n())};document.addEventListener?(document.addEventListener("DOMContentLoaded",t,!1),window.addEventListener("load",t,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&t()}),window.attachEvent("onload",t))}},Ht="[MIN_NAME]",Ct="[MAX_NAME]",kt=function(n,e){if(n===e)return 0;if(n===Ht||e===Ct)return-1;if(e===Ht||n===Ct)return 1;{const t=Vo(n),i=Vo(e);return t!==null?i!==null?t-i===0?n.length-e.length:t-i:-1:i!==null?1:n<e?-1:1}},vf=function(n,e){return n===e?0:n<e?-1:1},on=function(n,e){if(e&&n in e)return e[n];throw new Error("Missing required key ("+n+") in object: "+de(e))},ur=function(n){if(typeof n!="object"||n===null)return de(n);const e=[];for(const i in n)e.push(i);e.sort();let t="{";for(let i=0;i<e.length;i++)i!==0&&(t+=","),t+=de(e[i]),t+=":",t+=ur(n[e[i]]);return t+="}",t},Ac=function(n,e){const t=n.length;if(t<=e)return[n];const i=[];for(let s=0;s<t;s+=e)s+e>t?i.push(n.substring(s,t)):i.push(n.substring(s,s+e));return i};function fe(n,e){for(const t in n)n.hasOwnProperty(t)&&e(t,n[t])}const kc=function(n){S(!dr(n),"Invalid JSON number");const e=11,t=52,i=(1<<e-1)-1;let s,r,o,a,l;n===0?(r=0,o=0,s=1/n===-1/0?1:0):(s=n<0,n=Math.abs(n),n>=Math.pow(2,1-i)?(a=Math.min(Math.floor(Math.log(n)/Math.LN2),i),r=a+i,o=Math.round(n*Math.pow(2,t-a)-Math.pow(2,t))):(r=0,o=Math.round(n/Math.pow(2,1-i-t))));const d=[];for(l=t;l;l-=1)d.push(o%2?1:0),o=Math.floor(o/2);for(l=e;l;l-=1)d.push(r%2?1:0),r=Math.floor(r/2);d.push(s?1:0),d.reverse();const u=d.join("");let h="";for(l=0;l<64;l+=8){let p=parseInt(u.substr(l,8),2).toString(16);p.length===1&&(p="0"+p),h=h+p}return h.toLowerCase()},bf=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},yf=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function Ef(n,e){let t="Unknown Error";n==="too_big"?t="The data requested exceeds the maximum size that can be accessed with a single request.":n==="permission_denied"?t="Client doesn't have permission to access the desired data.":n==="unavailable"&&(t="The service is unavailable");const i=new Error(n+" at "+e._path.toString()+": "+t);return i.code=n.toUpperCase(),i}const wf=new RegExp("^-?(0*)\\d{1,10}$"),If=-2147483648,Cf=2147483647,Vo=function(n){if(wf.test(n)){const e=Number(n);if(e>=If&&e<=Cf)return e}return null},en=function(n){try{n()}catch(e){setTimeout(()=>{const t=e.stack||"";throw be("Exception was thrown by user callback.",t),e},Math.floor(0))}},Sf=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},vn=function(n,e){const t=setTimeout(n,e);return typeof t=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(t):typeof t=="object"&&t.unref&&t.unref(),t};/**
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
 */class Tf{constructor(e,t){this.appCheckProvider=t,this.appName=e.name,Pe(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=t==null?void 0:t.getImmediate({optional:!0}),this.appCheck||t==null||t.get().then(i=>this.appCheck=i)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((t,i)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(t,i):t(null)},0)})}addTokenChangeListener(e){var t;(t=this.appCheckProvider)==null||t.get().then(i=>i.addTokenListener(e))}notifyForInvalidToken(){be(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}}/**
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
 */class Af{constructor(e,t,i){this.appName_=e,this.firebaseOptions_=t,this.authProvider_=i,this.auth_=null,this.auth_=i.getImmediate({optional:!0}),this.auth_||i.onInit(s=>this.auth_=s)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(t=>t&&t.code==="auth/token-not-initialized"?(pe("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(t)):new Promise((t,i)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(t,i):t(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(t=>t.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(t=>t.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',be(e)}}class ai{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}}ai.OWNER="owner";/**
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
 */const hr="5",Pc="v",Nc="s",Rc="r",Oc="f",xc=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,Dc="ls",Mc="p",Ns="ac",Lc="websocket",Fc="long_polling";/**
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
 */class Uc{constructor(e,t,i,s,r=!1,o="",a=!1,l=!1,d=null){this.secure=t,this.namespace=i,this.webSocketOnly=s,this.nodeAdmin=r,this.persistenceKey=o,this.includeNamespaceInQueryParams=a,this.isUsingEmulator=l,this.emulatorOptions=d,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=bt.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&bt.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){const e=this.secure?"https://":"http://",t=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${t}`}}function kf(n){return n.host!==n.internalHost||n.isCustomHost()||n.includeNamespaceInQueryParams}function jc(n,e,t){S(typeof e=="string","typeof type must == string"),S(typeof t=="object","typeof params must == object");let i;if(e===Lc)i=(n.secure?"wss://":"ws://")+n.internalHost+"/.ws?";else if(e===Fc)i=(n.secure?"https://":"http://")+n.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);kf(n)&&(t.ns=n.namespace);const s=[];return fe(t,(r,o)=>{s.push(r+"="+o)}),i+s.join("&")}/**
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
 */class Pf{constructor(){this.counters_={}}incrementCounter(e,t=1){Ve(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=t}get(){return hd(this.counters_)}}/**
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
 */const ls={},ds={};function pr(n){const e=n.toString();return ls[e]||(ls[e]=new Pf),ls[e]}function Nf(n,e){const t=n.toString();return ds[t]||(ds[t]=e()),ds[t]}/**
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
 */class Rf{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,t){this.closeAfterResponse=e,this.onClose=t,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,t){for(this.pendingResponses[e]=t;this.pendingResponses[this.currentResponseNum];){const i=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let s=0;s<i.length;++s)i[s]&&en(()=>{this.onMessage_(i[s])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}}/**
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
 */const Wo="start",Of="close",xf="pLPCommand",Df="pRTLPCB",Vc="id",Wc="pw",Bc="ser",Mf="cb",Lf="seg",Ff="ts",Uf="d",jf="dframe",Hc=1870,$c=30,Vf=Hc-$c,Wf=25e3,Bf=3e4;class xt{constructor(e,t,i,s,r,o,a){this.connId=e,this.repoInfo=t,this.applicationId=i,this.appCheckToken=s,this.authToken=r,this.transportSessionId=o,this.lastSessionId=a,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=Hn(e),this.stats_=pr(t),this.urlFn=l=>(this.appCheckToken&&(l[Ns]=this.appCheckToken),jc(t,Fc,l))}open(e,t){this.curSegmentNum=0,this.onDisconnect_=t,this.myPacketOrderer=new Rf(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(Bf)),_f(()=>{if(this.isClosed_)return;this.scriptTagHolder=new fr((...r)=>{const[o,a,l,d,u]=r;if(this.incrementIncomingBytes_(r),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,o===Wo)this.id=a,this.password=l;else if(o===Of)a?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(a,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+o)},(...r)=>{const[o,a]=r;this.incrementIncomingBytes_(r),this.myPacketOrderer.handleResponse(o,a)},()=>{this.onClosed_()},this.urlFn);const i={};i[Wo]="t",i[Bc]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(i[Mf]=this.scriptTagHolder.uniqueCallbackIdentifier),i[Pc]=hr,this.transportSessionId&&(i[Nc]=this.transportSessionId),this.lastSessionId&&(i[Dc]=this.lastSessionId),this.applicationId&&(i[Mc]=this.applicationId),this.appCheckToken&&(i[Ns]=this.appCheckToken),typeof location<"u"&&location.hostname&&xc.test(location.hostname)&&(i[Rc]=Oc);const s=this.urlFn(i);this.log_("Connecting via long-poll to "+s),this.scriptTagHolder.addTag(s,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){xt.forceAllow_=!0}static forceDisallow(){xt.forceDisallow_=!0}static isAvailable(){return xt.forceAllow_?!0:!xt.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!bf()&&!yf()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){const t=de(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const i=ka(t),s=Ac(i,Vf);for(let r=0;r<s.length;r++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,s.length,s[r]),this.curSegmentNum++}addDisconnectPingFrame(e,t){this.myDisconnFrame=document.createElement("iframe");const i={};i[jf]="t",i[Vc]=e,i[Wc]=t,this.myDisconnFrame.src=this.urlFn(i),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){const t=de(e).length;this.bytesReceived+=t,this.stats_.incrementCounter("bytes_received",t)}}class fr{constructor(e,t,i,s){this.onDisconnect=i,this.urlFn=s,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0;{this.uniqueCallbackIdentifier=ff(),window[xf+this.uniqueCallbackIdentifier]=e,window[Df+this.uniqueCallbackIdentifier]=t,this.myIFrame=fr.createIFrame_();let r="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(r='<script>document.domain="'+document.domain+'";<\/script>');const o="<html><body>"+r+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(o),this.myIFrame.doc.close()}catch(a){pe("frame writing exception"),a.stack&&pe(a.stack),pe(a)}}}static createIFrame_(){const e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||pe("No IE domain setting required")}catch{const i=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+i+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));const e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,t){for(this.myID=e,this.myPW=t,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;const e={};e[Vc]=this.myID,e[Wc]=this.myPW,e[Bc]=this.currentSerial;let t=this.urlFn(e),i="",s=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+$c+i.length<=Hc;){const o=this.pendingSegs.shift();i=i+"&"+Lf+s+"="+o.seg+"&"+Ff+s+"="+o.ts+"&"+Uf+s+"="+o.d,s++}return t=t+i,this.addLongPollTag_(t,this.currentSerial),!0}else return!1}enqueueSegment(e,t,i){this.pendingSegs.push({seg:e,ts:t,d:i}),this.alive&&this.newRequest_()}addLongPollTag_(e,t){this.outstandingRequests.add(t);const i=()=>{this.outstandingRequests.delete(t),this.newRequest_()},s=setTimeout(i,Math.floor(Wf)),r=()=>{clearTimeout(s),i()};this.addTag(e,r)}addTag(e,t){setTimeout(()=>{try{if(!this.sendNewPolls)return;const i=this.myIFrame.doc.createElement("script");i.type="text/javascript",i.async=!0,i.src=e,i.onload=i.onreadystatechange=function(){const s=i.readyState;(!s||s==="loaded"||s==="complete")&&(i.onload=i.onreadystatechange=null,i.parentNode&&i.parentNode.removeChild(i),t())},i.onerror=()=>{pe("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(i)}catch{}},Math.floor(1))}}/**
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
 */const Hf=16384,$f=45e3;let vi=null;typeof MozWebSocket<"u"?vi=MozWebSocket:typeof WebSocket<"u"&&(vi=WebSocket);class Ne{constructor(e,t,i,s,r,o,a){this.connId=e,this.applicationId=i,this.appCheckToken=s,this.authToken=r,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=Hn(this.connId),this.stats_=pr(t),this.connURL=Ne.connectionURL_(t,o,a,s,i),this.nodeAdmin=t.nodeAdmin}static connectionURL_(e,t,i,s,r){const o={};return o[Pc]=hr,typeof location<"u"&&location.hostname&&xc.test(location.hostname)&&(o[Rc]=Oc),t&&(o[Nc]=t),i&&(o[Dc]=i),s&&(o[Ns]=s),r&&(o[Mc]=r),jc(e,Lc,o)}open(e,t){this.onDisconnect=t,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,bt.set("previous_websocket_failure",!0);try{let i;Id(),this.mySock=new vi(this.connURL,[],i)}catch(i){this.log_("Error instantiating WebSocket.");const s=i.message||i.data;s&&this.log_(s),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=i=>{this.handleIncomingFrame(i)},this.mySock.onerror=i=>{this.log_("WebSocket error.  Closing connection.");const s=i.message||i.data;s&&this.log_(s),this.onClosed_()}}start(){}static forceDisallow(){Ne.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){const t=/Android ([0-9]{0,}\.[0-9]{0,})/,i=navigator.userAgent.match(t);i&&i.length>1&&parseFloat(i[1])<4.4&&(e=!0)}return!e&&vi!==null&&!Ne.forceDisallow_}static previouslyFailed(){return bt.isInMemoryStorage||bt.get("previous_websocket_failure")===!0}markConnectionHealthy(){bt.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){const t=this.frames.join("");this.frames=null;const i=wn(t);this.onMessage(i)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(S(this.frames===null,"We already have a frame buffer"),e.length<=6){const t=Number(e);if(!isNaN(t))return this.handleNewFrameCount_(t),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;const t=e.data;if(this.bytesReceived+=t.length,this.stats_.incrementCounter("bytes_received",t.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(t);else{const i=this.extractFrameCount_(t);i!==null&&this.appendFrame_(i)}}send(e){this.resetKeepAlive();const t=de(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const i=Ac(t,Hf);i.length>1&&this.sendString_(String(i.length));for(let s=0;s<i.length;s++)this.sendString_(i[s])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor($f))}sendString_(e){try{this.mySock.send(e)}catch(t){this.log_("Exception thrown from WebSocket.send():",t.message||t.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}}Ne.responsesRequiredToBeHealthy=2;Ne.healthyTimeout=3e4;/**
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
 */class Tn{static get ALL_TRANSPORTS(){return[xt,Ne]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){const t=Ne&&Ne.isAvailable();let i=t&&!Ne.previouslyFailed();if(e.webSocketOnly&&(t||be("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),i=!0),i)this.transports_=[Ne];else{const s=this.transports_=[];for(const r of Tn.ALL_TRANSPORTS)r&&r.isAvailable()&&s.push(r);Tn.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}}Tn.globalTransportInitialized_=!1;/**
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
 */const zf=6e4,qf=5e3,Gf=10*1024,Kf=100*1024,us="t",Bo="d",Yf="s",Ho="r",Jf="e",$o="o",zo="a",qo="n",Go="p",Qf="h";class Xf{constructor(e,t,i,s,r,o,a,l,d,u){this.id=e,this.repoInfo_=t,this.applicationId_=i,this.appCheckToken_=s,this.authToken_=r,this.onMessage_=o,this.onReady_=a,this.onDisconnect_=l,this.onKill_=d,this.lastSessionId=u,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=Hn("c:"+this.id+":"),this.transportManager_=new Tn(t),this.log_("Connection created"),this.start_()}start_(){const e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.conn_),i=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(t,i)},Math.floor(0));const s=e.healthyTimeout||0;s>0&&(this.healthyTimeout_=vn(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>Kf?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>Gf?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(s)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return t=>{e===this.conn_?this.onConnectionLost_(t):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return t=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(t):e===this.secondaryConn_?this.onSecondaryMessageReceived_(t):this.log_("message on old connection"))}}sendRequest(e){const t={t:"d",d:e};this.sendData_(t)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(us in e){const t=e[us];t===zo?this.upgradeIfSecondaryHealthy_():t===Ho?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):t===$o&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){const t=on("t",e),i=on("d",e);if(t==="c")this.onSecondaryControl_(i);else if(t==="d")this.pendingDataMessages.push(i);else throw new Error("Unknown protocol layer: "+t)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:Go,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:zo,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:qo,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){const t=on("t",e),i=on("d",e);t==="c"?this.onControl_(i):t==="d"&&this.onDataMessage_(i)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){const t=on(us,e);if(Bo in e){const i=e[Bo];if(t===Qf){const s={...i};this.repoInfo_.isUsingEmulator&&(s.h=this.repoInfo_.host),this.onHandshake_(s)}else if(t===qo){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let s=0;s<this.pendingDataMessages.length;++s)this.onDataMessage_(this.pendingDataMessages[s]);this.pendingDataMessages=[],this.tryCleanupConnection()}else t===Yf?this.onConnectionShutdown_(i):t===Ho?this.onReset_(i):t===Jf?Ps("Server Error: "+i):t===$o?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):Ps("Unknown control packet command: "+t)}}onHandshake_(e){const t=e.ts,i=e.v,s=e.h;this.sessionId=e.s,this.repoInfo_.host=s,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,t),hr!==i&&be("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){const e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.secondaryConn_),i=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(t,i),vn(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(zf))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,t){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(t,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):vn(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(qf))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:Go,d:{}}}))}onSecondaryConnectionLost_(){const e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(bt.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}}/**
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
 */class zc{put(e,t,i,s){}merge(e,t,i,s){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,t,i){}onDisconnectMerge(e,t,i){}onDisconnectCancel(e,t){}reportStats(e){}}/**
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
 */class qc{constructor(e){this.allowedEvents_=e,this.listeners_={},S(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...t){if(Array.isArray(this.listeners_[e])){const i=[...this.listeners_[e]];for(let s=0;s<i.length;s++)i[s].callback.apply(i[s].context,t)}}on(e,t,i){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:t,context:i});const s=this.getInitialEvent(e);s&&t.apply(i,s)}off(e,t,i){this.validateEventType_(e);const s=this.listeners_[e]||[];for(let r=0;r<s.length;r++)if(s[r].callback===t&&(!i||i===s[r].context)){s.splice(r,1);return}}validateEventType_(e){S(this.allowedEvents_.find(t=>t===e),"Unknown event: "+e)}}/**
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
 */class bi extends qc{static getInstance(){return new bi}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!Js()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return S(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}}/**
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
 */const Ko=32,Yo=768;class Q{constructor(e,t){if(t===void 0){this.pieces_=e.split("/");let i=0;for(let s=0;s<this.pieces_.length;s++)this.pieces_[s].length>0&&(this.pieces_[i]=this.pieces_[s],i++);this.pieces_.length=i,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=t}toString(){let e="";for(let t=this.pieceNum_;t<this.pieces_.length;t++)this.pieces_[t]!==""&&(e+="/"+this.pieces_[t]);return e||"/"}}function q(){return new Q("")}function z(n){return n.pieceNum_>=n.pieces_.length?null:n.pieces_[n.pieceNum_]}function ht(n){return n.pieces_.length-n.pieceNum_}function Z(n){let e=n.pieceNum_;return e<n.pieces_.length&&e++,new Q(n.pieces_,e)}function mr(n){return n.pieceNum_<n.pieces_.length?n.pieces_[n.pieces_.length-1]:null}function Zf(n){let e="";for(let t=n.pieceNum_;t<n.pieces_.length;t++)n.pieces_[t]!==""&&(e+="/"+encodeURIComponent(String(n.pieces_[t])));return e||"/"}function An(n,e=0){return n.pieces_.slice(n.pieceNum_+e)}function Gc(n){if(n.pieceNum_>=n.pieces_.length)return null;const e=[];for(let t=n.pieceNum_;t<n.pieces_.length-1;t++)e.push(n.pieces_[t]);return new Q(e,0)}function re(n,e){const t=[];for(let i=n.pieceNum_;i<n.pieces_.length;i++)t.push(n.pieces_[i]);if(e instanceof Q)for(let i=e.pieceNum_;i<e.pieces_.length;i++)t.push(e.pieces_[i]);else{const i=e.split("/");for(let s=0;s<i.length;s++)i[s].length>0&&t.push(i[s])}return new Q(t,0)}function $(n){return n.pieceNum_>=n.pieces_.length}function ve(n,e){const t=z(n),i=z(e);if(t===null)return e;if(t===i)return ve(Z(n),Z(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+n+")")}function em(n,e){const t=An(n,0),i=An(e,0);for(let s=0;s<t.length&&s<i.length;s++){const r=kt(t[s],i[s]);if(r!==0)return r}return t.length===i.length?0:t.length<i.length?-1:1}function Kc(n,e){if(ht(n)!==ht(e))return!1;for(let t=n.pieceNum_,i=e.pieceNum_;t<=n.pieces_.length;t++,i++)if(n.pieces_[t]!==e.pieces_[i])return!1;return!0}function Se(n,e){let t=n.pieceNum_,i=e.pieceNum_;if(ht(n)>ht(e))return!1;for(;t<n.pieces_.length;){if(n.pieces_[t]!==e.pieces_[i])return!1;++t,++i}return!0}class tm{constructor(e,t){this.errorPrefix_=t,this.parts_=An(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let i=0;i<this.parts_.length;i++)this.byteLength_+=Fi(this.parts_[i]);Yc(this)}}function nm(n,e){n.parts_.length>0&&(n.byteLength_+=1),n.parts_.push(e),n.byteLength_+=Fi(e),Yc(n)}function im(n){const e=n.parts_.pop();n.byteLength_-=Fi(e),n.parts_.length>0&&(n.byteLength_-=1)}function Yc(n){if(n.byteLength_>Yo)throw new Error(n.errorPrefix_+"has a key path longer than "+Yo+" bytes ("+n.byteLength_+").");if(n.parts_.length>Ko)throw new Error(n.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+Ko+") or object contains a cycle "+vt(n))}function vt(n){return n.parts_.length===0?"":"in property '"+n.parts_.join(".")+"'"}/**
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
 */class gr extends qc{static getInstance(){return new gr}constructor(){super(["visible"]);let e,t;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(t="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(t="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(t="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(t="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,t&&document.addEventListener(t,()=>{const i=!document[e];i!==this.visible_&&(this.visible_=i,this.trigger("visible",i))},!1)}getInitialEvent(e){return S(e==="visible","Unknown event type: "+e),[this.visible_]}}/**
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
 */const an=1e3,sm=300*1e3,Jo=30*1e3,rm=1.3,om=3e4,am="server_kill",Qo=3;class qe extends zc{constructor(e,t,i,s,r,o,a,l){if(super(),this.repoInfo_=e,this.applicationId_=t,this.onDataUpdate_=i,this.onConnectStatus_=s,this.onServerInfoUpdate_=r,this.authTokenProvider_=o,this.appCheckTokenProvider_=a,this.authOverride_=l,this.id=qe.nextPersistentConnectionId_++,this.log_=Hn("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=an,this.maxReconnectDelay_=sm,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,l)throw new Error("Auth override specified in options, but not supported on non Node.js platforms");gr.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&bi.getInstance().on("online",this.onOnline_,this)}sendRequest(e,t,i){const s=++this.requestNumber_,r={r:s,a:e,b:t};this.log_(de(r)),S(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(r),i&&(this.requestCBHash_[s]=i)}get(e){this.initConnection_();const t=new Jt,s={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:o=>{const a=o.d;o.s==="ok"?t.resolve(a):t.reject(a)}};this.outstandingGets_.push(s),this.outstandingGetCount_++;const r=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(r),t.promise}listen(e,t,i,s){this.initConnection_();const r=e._queryIdentifier,o=e._path.toString();this.log_("Listen called for "+o+" "+r),this.listens.has(o)||this.listens.set(o,new Map),S(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),S(!this.listens.get(o).has(r),"listen() called twice for same path/queryId.");const a={onComplete:s,hashFn:t,query:e,tag:i};this.listens.get(o).set(r,a),this.connected_&&this.sendListen_(a)}sendGet_(e){const t=this.outstandingGets_[e];this.sendRequest("g",t.request,i=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),t.onComplete&&t.onComplete(i)})}sendListen_(e){const t=e.query,i=t._path.toString(),s=t._queryIdentifier;this.log_("Listen on "+i+" for "+s);const r={p:i},o="q";e.tag&&(r.q=t._queryObject,r.t=e.tag),r.h=e.hashFn(),this.sendRequest(o,r,a=>{const l=a.d,d=a.s;qe.warnOnListenWarnings_(l,t),(this.listens.get(i)&&this.listens.get(i).get(s))===e&&(this.log_("listen response",a),d!=="ok"&&this.removeListen_(i,s),e.onComplete&&e.onComplete(d,l))})}static warnOnListenWarnings_(e,t){if(e&&typeof e=="object"&&Ve(e,"w")){const i=Vt(e,"w");if(Array.isArray(i)&&~i.indexOf("no_index")){const s='".indexOn": "'+t._queryParams.getIndex().toString()+'"',r=t._path.toString();be(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${s} at ${r} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||Pd(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=Jo)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){const e=this.authToken_,t=kd(e)?"auth":"gauth",i={cred:e};this.authOverride_===null?i.noauth=!0:typeof this.authOverride_=="object"&&(i.authvar=this.authOverride_),this.sendRequest(t,i,s=>{const r=s.s,o=s.d||"error";this.authToken_===e&&(r==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(r,o))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{const t=e.s,i=e.d||"error";t==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(t,i)})}unlisten(e,t){const i=e._path.toString(),s=e._queryIdentifier;this.log_("Unlisten called for "+i+" "+s),S(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(i,s)&&this.connected_&&this.sendUnlisten_(i,s,e._queryObject,t)}sendUnlisten_(e,t,i,s){this.log_("Unlisten on "+e+" for "+t);const r={p:e},o="n";s&&(r.q=i,r.t=s),this.sendRequest(o,r)}onDisconnectPut(e,t,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,t,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:t,onComplete:i})}onDisconnectMerge(e,t,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,t,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:t,onComplete:i})}onDisconnectCancel(e,t){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,t):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:t})}sendOnDisconnect_(e,t,i,s){const r={p:t,d:i};this.log_("onDisconnect "+e,r),this.sendRequest(e,r,o=>{s&&setTimeout(()=>{s(o.s,o.d)},Math.floor(0))})}put(e,t,i,s){this.putInternal("p",e,t,i,s)}merge(e,t,i,s){this.putInternal("m",e,t,i,s)}putInternal(e,t,i,s,r){this.initConnection_();const o={p:t,d:i};r!==void 0&&(o.h=r),this.outstandingPuts_.push({action:e,request:o,onComplete:s}),this.outstandingPutCount_++;const a=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(a):this.log_("Buffering put: "+t)}sendPut_(e){const t=this.outstandingPuts_[e].action,i=this.outstandingPuts_[e].request,s=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(t,i,r=>{this.log_(t+" response",r),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),s&&s(r.s,r.d)})}reportStats(e){if(this.connected_){const t={c:e};this.log_("reportStats",t),this.sendRequest("s",t,i=>{if(i.s!=="ok"){const r=i.d;this.log_("reportStats","Error sending stats: "+r)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+de(e));const t=e.r,i=this.requestCBHash_[t];i&&(delete this.requestCBHash_[t],i(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,t){this.log_("handleServerMessage",e,t),e==="d"?this.onDataUpdate_(t.p,t.d,!1,t.t):e==="m"?this.onDataUpdate_(t.p,t.d,!0,t.t):e==="c"?this.onListenRevoked_(t.p,t.q):e==="ac"?this.onAuthRevoked_(t.s,t.d):e==="apc"?this.onAppCheckRevoked_(t.s,t.d):e==="sd"?this.onSecurityDebugPacket_(t):Ps("Unrecognized action received from server: "+de(e)+`
Are you using the latest client?`)}onReady_(e,t){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=t,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){S(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=an,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=an,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>om&&(this.reconnectDelay_=an),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());const e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_);let t=Math.max(0,this.reconnectDelay_-e);t=Math.random()*t,this.log_("Trying to reconnect in "+t+"ms"),this.scheduleConnect_(t),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*rm)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;const e=this.onDataMessage_.bind(this),t=this.onReady_.bind(this),i=this.onRealtimeDisconnect_.bind(this),s=this.id+":"+qe.nextConnectionId_++,r=this.lastSessionId;let o=!1,a=null;const l=function(){a?a.close():(o=!0,i())},d=function(h){S(a,"sendRequest call when we're not connected not allowed."),a.sendRequest(h)};this.realtime_={close:l,sendRequest:d};const u=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{const[h,p]=await Promise.all([this.authTokenProvider_.getToken(u),this.appCheckTokenProvider_.getToken(u)]);o?pe("getToken() completed but was canceled"):(pe("getToken() completed. Creating connection."),this.authToken_=h&&h.accessToken,this.appCheckToken_=p&&p.token,a=new Xf(s,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,t,i,f=>{be(f+" ("+this.repoInfo_.toString()+")"),this.interrupt(am)},r))}catch(h){this.log_("Failed to get token: "+h),o||(this.repoInfo_.nodeAdmin&&be(h),l())}}}interrupt(e){pe("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){pe("Resuming connection for reason: "+e),delete this.interruptReasons_[e],bs(this.interruptReasons_)&&(this.reconnectDelay_=an,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){const t=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:t})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){const t=this.outstandingPuts_[e];t&&"h"in t.request&&t.queued&&(t.onComplete&&t.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,t){let i;t?i=t.map(r=>ur(r)).join("$"):i="default";const s=this.removeListen_(e,i);s&&s.onComplete&&s.onComplete("permission_denied")}removeListen_(e,t){const i=new Q(e).toString();let s;if(this.listens.has(i)){const r=this.listens.get(i);s=r.get(t),r.delete(t),r.size===0&&this.listens.delete(i)}else s=void 0;return s}onAuthRevoked_(e,t){pe("Auth token revoked: "+e+"/"+t),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=Qo&&(this.reconnectDelay_=Jo,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,t){pe("App check token revoked: "+e+"/"+t),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=Qo&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(const e of this.listens.values())for(const t of e.values())this.sendListen_(t);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){const e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){const e={};let t="js";e["sdk."+t+"."+Cc.replace(/\./g,"-")]=1,Js()?e["framework.cordova"]=1:xa()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){const e=bi.getInstance().currentlyOnline();return bs(this.interruptReasons_)&&e}}qe.nextPersistentConnectionId_=0;qe.nextConnectionId_=0;/**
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
 */class H{constructor(e,t){this.name=e,this.node=t}static Wrap(e,t){return new H(e,t)}}/**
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
 */class Hi{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,t){const i=new H(Ht,e),s=new H(Ht,t);return this.compare(i,s)!==0}minPost(){return H.MIN}}/**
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
 */let Qn;class Jc extends Hi{static get __EMPTY_NODE(){return Qn}static set __EMPTY_NODE(e){Qn=e}compare(e,t){return kt(e.name,t.name)}isDefinedOn(e){throw Yt("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,t){return!1}minPost(){return H.MIN}maxPost(){return new H(Ct,Qn)}makePost(e,t){return S(typeof e=="string","KeyIndex indexValue must always be a string."),new H(e,Qn)}toString(){return".key"}}const Ft=new Jc;/**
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
 */class Xn{constructor(e,t,i,s,r=null){this.isReverse_=s,this.resultGenerator_=r,this.nodeStack_=[];let o=1;for(;!e.isEmpty();)if(e=e,o=t?i(e.key,t):1,s&&(o*=-1),o<0)this.isReverse_?e=e.left:e=e.right;else if(o===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),t;if(this.resultGenerator_?t=this.resultGenerator_(e.key,e.value):t={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return t}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;const e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}}class he{constructor(e,t,i,s,r){this.key=e,this.value=t,this.color=i??he.RED,this.left=s??we.EMPTY_NODE,this.right=r??we.EMPTY_NODE}copy(e,t,i,s,r){return new he(e??this.key,t??this.value,i??this.color,s??this.left,r??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,t,i){let s=this;const r=i(e,s.key);return r<0?s=s.copy(null,null,null,s.left.insert(e,t,i),null):r===0?s=s.copy(null,t,null,null,null):s=s.copy(null,null,null,null,s.right.insert(e,t,i)),s.fixUp_()}removeMin_(){if(this.left.isEmpty())return we.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,t){let i,s;if(i=this,t(e,i.key)<0)!i.left.isEmpty()&&!i.left.isRed_()&&!i.left.left.isRed_()&&(i=i.moveRedLeft_()),i=i.copy(null,null,null,i.left.remove(e,t),null);else{if(i.left.isRed_()&&(i=i.rotateRight_()),!i.right.isEmpty()&&!i.right.isRed_()&&!i.right.left.isRed_()&&(i=i.moveRedRight_()),t(e,i.key)===0){if(i.right.isEmpty())return we.EMPTY_NODE;s=i.right.min_(),i=i.copy(s.key,s.value,null,null,i.right.removeMin_())}i=i.copy(null,null,null,null,i.right.remove(e,t))}return i.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){const e=this.copy(null,null,he.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){const e=this.copy(null,null,he.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){const e=this.left.copy(null,null,!this.left.color,null,null),t=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,t)}checkMaxDepth_(){const e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");const e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}}he.RED=!0;he.BLACK=!1;class cm{copy(e,t,i,s,r){return this}insert(e,t,i){return new he(e,t,null)}remove(e,t){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}}class we{constructor(e,t=we.EMPTY_NODE){this.comparator_=e,this.root_=t}insert(e,t){return new we(this.comparator_,this.root_.insert(e,t,this.comparator_).copy(null,null,he.BLACK,null,null))}remove(e){return new we(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,he.BLACK,null,null))}get(e){let t,i=this.root_;for(;!i.isEmpty();){if(t=this.comparator_(e,i.key),t===0)return i.value;t<0?i=i.left:t>0&&(i=i.right)}return null}getPredecessorKey(e){let t,i=this.root_,s=null;for(;!i.isEmpty();)if(t=this.comparator_(e,i.key),t===0){if(i.left.isEmpty())return s?s.key:null;for(i=i.left;!i.right.isEmpty();)i=i.right;return i.key}else t<0?i=i.left:t>0&&(s=i,i=i.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new Xn(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,t){return new Xn(this.root_,e,this.comparator_,!1,t)}getReverseIteratorFrom(e,t){return new Xn(this.root_,e,this.comparator_,!0,t)}getReverseIterator(e){return new Xn(this.root_,null,this.comparator_,!0,e)}}we.EMPTY_NODE=new cm;/**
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
 */function lm(n,e){return kt(n.name,e.name)}function _r(n,e){return kt(n,e)}/**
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
 */let Rs;function dm(n){Rs=n}const Qc=function(n){return typeof n=="number"?"number:"+kc(n):"string:"+n},Xc=function(n){if(n.isLeafNode()){const e=n.val();S(typeof e=="string"||typeof e=="number"||typeof e=="object"&&Ve(e,".sv"),"Priority must be a string or number.")}else S(n===Rs||n.isEmpty(),"priority of unexpected type.");S(n===Rs||n.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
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
 */let Xo;class ue{static set __childrenNodeConstructor(e){Xo=e}static get __childrenNodeConstructor(){return Xo}constructor(e,t=ue.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=t,this.lazyHash_=null,S(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),Xc(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new ue(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:ue.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return $(e)?this:z(e)===".priority"?this.priorityNode_:ue.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,t){return null}updateImmediateChild(e,t){return e===".priority"?this.updatePriority(t):t.isEmpty()&&e!==".priority"?this:ue.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,t).updatePriority(this.priorityNode_)}updateChild(e,t){const i=z(e);return i===null?t:t.isEmpty()&&i!==".priority"?this:(S(i!==".priority"||ht(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(i,ue.__childrenNodeConstructor.EMPTY_NODE.updateChild(Z(e),t)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,t){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+Qc(this.priorityNode_.val())+":");const t=typeof this.value_;e+=t+":",t==="number"?e+=kc(this.value_):e+=this.value_,this.lazyHash_=Tc(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===ue.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof ue.__childrenNodeConstructor?-1:(S(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){const t=typeof e.value_,i=typeof this.value_,s=ue.VALUE_TYPE_ORDER.indexOf(t),r=ue.VALUE_TYPE_ORDER.indexOf(i);return S(s>=0,"Unknown leaf type: "+t),S(r>=0,"Unknown leaf type: "+i),s===r?i==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:r-s}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){const t=e;return this.value_===t.value_&&this.priorityNode_.equals(t.priorityNode_)}else return!1}}ue.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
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
 */let Zc,el;function um(n){Zc=n}function hm(n){el=n}class pm extends Hi{compare(e,t){const i=e.node.getPriority(),s=t.node.getPriority(),r=i.compareTo(s);return r===0?kt(e.name,t.name):r}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,t){return!e.getPriority().equals(t.getPriority())}minPost(){return H.MIN}maxPost(){return new H(Ct,new ue("[PRIORITY-POST]",el))}makePost(e,t){const i=Zc(e);return new H(t,new ue("[PRIORITY-POST]",i))}toString(){return".priority"}}const oe=new pm;/**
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
 */const fm=Math.log(2);class mm{constructor(e){const t=r=>parseInt(Math.log(r)/fm,10),i=r=>parseInt(Array(r+1).join("1"),2);this.count=t(e+1),this.current_=this.count-1;const s=i(this.count);this.bits_=e+1&s}nextBitIsOne(){const e=!(this.bits_&1<<this.current_);return this.current_--,e}}const yi=function(n,e,t,i){n.sort(e);const s=function(l,d){const u=d-l;let h,p;if(u===0)return null;if(u===1)return h=n[l],p=t?t(h):h,new he(p,h.node,he.BLACK,null,null);{const f=parseInt(u/2,10)+l,g=s(l,f),C=s(f+1,d);return h=n[f],p=t?t(h):h,new he(p,h.node,he.BLACK,g,C)}},r=function(l){let d=null,u=null,h=n.length;const p=function(g,C){const R=h-g,U=h;h-=g;const B=s(R+1,U),k=n[R],O=t?t(k):k;f(new he(O,k.node,C,null,B))},f=function(g){d?(d.left=g,d=g):(u=g,d=g)};for(let g=0;g<l.count;++g){const C=l.nextBitIsOne(),R=Math.pow(2,l.count-(g+1));C?p(R,he.BLACK):(p(R,he.BLACK),p(R,he.RED))}return u},o=new mm(n.length),a=r(o);return new we(i||e,a)};/**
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
 */let hs;const Nt={};class ze{static get Default(){return S(Nt&&oe,"ChildrenNode.ts has not been loaded"),hs=hs||new ze({".priority":Nt},{".priority":oe}),hs}constructor(e,t){this.indexes_=e,this.indexSet_=t}get(e){const t=Vt(this.indexes_,e);if(!t)throw new Error("No index defined for "+e);return t instanceof we?t:null}hasIndex(e){return Ve(this.indexSet_,e.toString())}addIndex(e,t){S(e!==Ft,"KeyIndex always exists and isn't meant to be added to the IndexMap.");const i=[];let s=!1;const r=t.getIterator(H.Wrap);let o=r.getNext();for(;o;)s=s||e.isDefinedOn(o.node),i.push(o),o=r.getNext();let a;s?a=yi(i,e.getCompare()):a=Nt;const l=e.toString(),d={...this.indexSet_};d[l]=e;const u={...this.indexes_};return u[l]=a,new ze(u,d)}addToIndexes(e,t){const i=di(this.indexes_,(s,r)=>{const o=Vt(this.indexSet_,r);if(S(o,"Missing index implementation for "+r),s===Nt)if(o.isDefinedOn(e.node)){const a=[],l=t.getIterator(H.Wrap);let d=l.getNext();for(;d;)d.name!==e.name&&a.push(d),d=l.getNext();return a.push(e),yi(a,o.getCompare())}else return Nt;else{const a=t.get(e.name);let l=s;return a&&(l=l.remove(new H(e.name,a))),l.insert(e,e.node)}});return new ze(i,this.indexSet_)}removeFromIndexes(e,t){const i=di(this.indexes_,s=>{if(s===Nt)return s;{const r=t.get(e.name);return r?s.remove(new H(e.name,r)):s}});return new ze(i,this.indexSet_)}}/**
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
 */let cn;class F{static get EMPTY_NODE(){return cn||(cn=new F(new we(_r),null,ze.Default))}constructor(e,t,i){this.children_=e,this.priorityNode_=t,this.indexMap_=i,this.lazyHash_=null,this.priorityNode_&&Xc(this.priorityNode_),this.children_.isEmpty()&&S(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||cn}updatePriority(e){return this.children_.isEmpty()?this:new F(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{const t=this.children_.get(e);return t===null?cn:t}}getChild(e){const t=z(e);return t===null?this:this.getImmediateChild(t).getChild(Z(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,t){if(S(t,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(t);{const i=new H(e,t);let s,r;t.isEmpty()?(s=this.children_.remove(e),r=this.indexMap_.removeFromIndexes(i,this.children_)):(s=this.children_.insert(e,t),r=this.indexMap_.addToIndexes(i,this.children_));const o=s.isEmpty()?cn:this.priorityNode_;return new F(s,o,r)}}updateChild(e,t){const i=z(e);if(i===null)return t;{S(z(e)!==".priority"||ht(e)===1,".priority must be the last token in a path");const s=this.getImmediateChild(i).updateChild(Z(e),t);return this.updateImmediateChild(i,s)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;const t={};let i=0,s=0,r=!0;if(this.forEachChild(oe,(o,a)=>{t[o]=a.val(e),i++,r&&F.INTEGER_REGEXP_.test(o)?s=Math.max(s,Number(o)):r=!1}),!e&&r&&s<2*i){const o=[];for(const a in t)o[a]=t[a];return o}else return e&&!this.getPriority().isEmpty()&&(t[".priority"]=this.getPriority().val()),t}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+Qc(this.getPriority().val())+":"),this.forEachChild(oe,(t,i)=>{const s=i.hash();s!==""&&(e+=":"+t+":"+s)}),this.lazyHash_=e===""?"":Tc(e)}return this.lazyHash_}getPredecessorChildName(e,t,i){const s=this.resolveIndex_(i);if(s){const r=s.getPredecessorKey(new H(e,t));return r?r.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){const t=this.resolveIndex_(e);if(t){const i=t.minKey();return i&&i.name}else return this.children_.minKey()}getFirstChild(e){const t=this.getFirstChildName(e);return t?new H(t,this.children_.get(t)):null}getLastChildName(e){const t=this.resolveIndex_(e);if(t){const i=t.maxKey();return i&&i.name}else return this.children_.maxKey()}getLastChild(e){const t=this.getLastChildName(e);return t?new H(t,this.children_.get(t)):null}forEachChild(e,t){const i=this.resolveIndex_(e);return i?i.inorderTraversal(s=>t(s.name,s.node)):this.children_.inorderTraversal(t)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,t){const i=this.resolveIndex_(t);if(i)return i.getIteratorFrom(e,s=>s);{const s=this.children_.getIteratorFrom(e.name,H.Wrap);let r=s.peek();for(;r!=null&&t.compare(r,e)<0;)s.getNext(),r=s.peek();return s}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,t){const i=this.resolveIndex_(t);if(i)return i.getReverseIteratorFrom(e,s=>s);{const s=this.children_.getReverseIteratorFrom(e.name,H.Wrap);let r=s.peek();for(;r!=null&&t.compare(r,e)>0;)s.getNext(),r=s.peek();return s}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===$n?-1:0}withIndex(e){if(e===Ft||this.indexMap_.hasIndex(e))return this;{const t=this.indexMap_.addIndex(e,this.children_);return new F(this.children_,this.priorityNode_,t)}}isIndexed(e){return e===Ft||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{const t=e;if(this.getPriority().equals(t.getPriority()))if(this.children_.count()===t.children_.count()){const i=this.getIterator(oe),s=t.getIterator(oe);let r=i.getNext(),o=s.getNext();for(;r&&o;){if(r.name!==o.name||!r.node.equals(o.node))return!1;r=i.getNext(),o=s.getNext()}return r===null&&o===null}else return!1;else return!1}}resolveIndex_(e){return e===Ft?null:this.indexMap_.get(e.toString())}}F.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;class gm extends F{constructor(){super(new we(_r),F.EMPTY_NODE,ze.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return F.EMPTY_NODE}isEmpty(){return!1}}const $n=new gm;Object.defineProperties(H,{MIN:{value:new H(Ht,F.EMPTY_NODE)},MAX:{value:new H(Ct,$n)}});Jc.__EMPTY_NODE=F.EMPTY_NODE;ue.__childrenNodeConstructor=F;dm($n);hm($n);/**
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
 */const _m=!0;function ce(n,e=null){if(n===null)return F.EMPTY_NODE;if(typeof n=="object"&&".priority"in n&&(e=n[".priority"]),S(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof n=="object"&&".value"in n&&n[".value"]!==null&&(n=n[".value"]),typeof n!="object"||".sv"in n){const t=n;return new ue(t,ce(e))}if(!(n instanceof Array)&&_m){const t=[];let i=!1;if(fe(n,(o,a)=>{if(o.substring(0,1)!=="."){const l=ce(a);l.isEmpty()||(i=i||!l.getPriority().isEmpty(),t.push(new H(o,l)))}}),t.length===0)return F.EMPTY_NODE;const r=yi(t,lm,o=>o.name,_r);if(i){const o=yi(t,oe.getCompare());return new F(r,ce(e),new ze({".priority":o},{".priority":oe}))}else return new F(r,ce(e),ze.Default)}else{let t=F.EMPTY_NODE;return fe(n,(i,s)=>{if(Ve(n,i)&&i.substring(0,1)!=="."){const r=ce(s);(r.isLeafNode()||!r.isEmpty())&&(t=t.updateImmediateChild(i,r))}}),t.updatePriority(ce(e))}}um(ce);/**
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
 */class vm extends Hi{constructor(e){super(),this.indexPath_=e,S(!$(e)&&z(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,t){const i=this.extractChild(e.node),s=this.extractChild(t.node),r=i.compareTo(s);return r===0?kt(e.name,t.name):r}makePost(e,t){const i=ce(e),s=F.EMPTY_NODE.updateChild(this.indexPath_,i);return new H(t,s)}maxPost(){const e=F.EMPTY_NODE.updateChild(this.indexPath_,$n);return new H(Ct,e)}toString(){return An(this.indexPath_,0).join("/")}}/**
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
 */class bm extends Hi{compare(e,t){const i=e.node.compareTo(t.node);return i===0?kt(e.name,t.name):i}isDefinedOn(e){return!0}indexedValueChanged(e,t){return!e.equals(t)}minPost(){return H.MIN}maxPost(){return H.MAX}makePost(e,t){const i=ce(e);return new H(t,i)}toString(){return".value"}}const ym=new bm;/**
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
 */function tl(n){return{type:"value",snapshotNode:n}}function $t(n,e){return{type:"child_added",snapshotNode:e,childName:n}}function kn(n,e){return{type:"child_removed",snapshotNode:e,childName:n}}function Pn(n,e,t){return{type:"child_changed",snapshotNode:e,childName:n,oldSnap:t}}function Em(n,e){return{type:"child_moved",snapshotNode:e,childName:n}}/**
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
 */class vr{constructor(e){this.index_=e}updateChild(e,t,i,s,r,o){S(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");const a=e.getImmediateChild(t);return a.getChild(s).equals(i.getChild(s))&&a.isEmpty()===i.isEmpty()||(o!=null&&(i.isEmpty()?e.hasChild(t)?o.trackChildChange(kn(t,a)):S(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):a.isEmpty()?o.trackChildChange($t(t,i)):o.trackChildChange(Pn(t,i,a))),e.isLeafNode()&&i.isEmpty())?e:e.updateImmediateChild(t,i).withIndex(this.index_)}updateFullNode(e,t,i){return i!=null&&(e.isLeafNode()||e.forEachChild(oe,(s,r)=>{t.hasChild(s)||i.trackChildChange(kn(s,r))}),t.isLeafNode()||t.forEachChild(oe,(s,r)=>{if(e.hasChild(s)){const o=e.getImmediateChild(s);o.equals(r)||i.trackChildChange(Pn(s,r,o))}else i.trackChildChange($t(s,r))})),t.withIndex(this.index_)}updatePriority(e,t){return e.isEmpty()?F.EMPTY_NODE:e.updatePriority(t)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}}/**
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
 */class Nn{constructor(e){this.indexedFilter_=new vr(e.getIndex()),this.index_=e.getIndex(),this.startPost_=Nn.getStartPost_(e),this.endPost_=Nn.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){const t=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,i=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return t&&i}updateChild(e,t,i,s,r,o){return this.matches(new H(t,i))||(i=F.EMPTY_NODE),this.indexedFilter_.updateChild(e,t,i,s,r,o)}updateFullNode(e,t,i){t.isLeafNode()&&(t=F.EMPTY_NODE);let s=t.withIndex(this.index_);s=s.updatePriority(F.EMPTY_NODE);const r=this;return t.forEachChild(oe,(o,a)=>{r.matches(new H(o,a))||(s=s.updateImmediateChild(o,F.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,s,i)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){const t=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),t)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){const t=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),t)}else return e.getIndex().maxPost()}}/**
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
 */class wm{constructor(e){this.withinDirectionalStart=t=>this.reverse_?this.withinEndPost(t):this.withinStartPost(t),this.withinDirectionalEnd=t=>this.reverse_?this.withinStartPost(t):this.withinEndPost(t),this.withinStartPost=t=>{const i=this.index_.compare(this.rangedFilter_.getStartPost(),t);return this.startIsInclusive_?i<=0:i<0},this.withinEndPost=t=>{const i=this.index_.compare(t,this.rangedFilter_.getEndPost());return this.endIsInclusive_?i<=0:i<0},this.rangedFilter_=new Nn(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,t,i,s,r,o){return this.rangedFilter_.matches(new H(t,i))||(i=F.EMPTY_NODE),e.getImmediateChild(t).equals(i)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,t,i,s,r,o):this.fullLimitUpdateChild_(e,t,i,r,o)}updateFullNode(e,t,i){let s;if(t.isLeafNode()||t.isEmpty())s=F.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<t.numChildren()&&t.isIndexed(this.index_)){s=F.EMPTY_NODE.withIndex(this.index_);let r;this.reverse_?r=t.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):r=t.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let o=0;for(;r.hasNext()&&o<this.limit_;){const a=r.getNext();if(this.withinDirectionalStart(a))if(this.withinDirectionalEnd(a))s=s.updateImmediateChild(a.name,a.node),o++;else break;else continue}}else{s=t.withIndex(this.index_),s=s.updatePriority(F.EMPTY_NODE);let r;this.reverse_?r=s.getReverseIterator(this.index_):r=s.getIterator(this.index_);let o=0;for(;r.hasNext();){const a=r.getNext();o<this.limit_&&this.withinDirectionalStart(a)&&this.withinDirectionalEnd(a)?o++:s=s.updateImmediateChild(a.name,F.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,s,i)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,t,i,s,r){let o;if(this.reverse_){const h=this.index_.getCompare();o=(p,f)=>h(f,p)}else o=this.index_.getCompare();const a=e;S(a.numChildren()===this.limit_,"");const l=new H(t,i),d=this.reverse_?a.getFirstChild(this.index_):a.getLastChild(this.index_),u=this.rangedFilter_.matches(l);if(a.hasChild(t)){const h=a.getImmediateChild(t);let p=s.getChildAfterChild(this.index_,d,this.reverse_);for(;p!=null&&(p.name===t||a.hasChild(p.name));)p=s.getChildAfterChild(this.index_,p,this.reverse_);const f=p==null?1:o(p,l);if(u&&!i.isEmpty()&&f>=0)return r!=null&&r.trackChildChange(Pn(t,i,h)),a.updateImmediateChild(t,i);{r!=null&&r.trackChildChange(kn(t,h));const C=a.updateImmediateChild(t,F.EMPTY_NODE);return p!=null&&this.rangedFilter_.matches(p)?(r!=null&&r.trackChildChange($t(p.name,p.node)),C.updateImmediateChild(p.name,p.node)):C}}else return i.isEmpty()?e:u&&o(d,l)>=0?(r!=null&&(r.trackChildChange(kn(d.name,d.node)),r.trackChildChange($t(t,i))),a.updateImmediateChild(t,i).updateImmediateChild(d.name,F.EMPTY_NODE)):e}}/**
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
 */class br{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=oe}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return S(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return S(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:Ht}hasEnd(){return this.endSet_}getIndexEndValue(){return S(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return S(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:Ct}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return S(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===oe}copy(){const e=new br;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}}function Im(n){return n.loadsAllData()?new vr(n.getIndex()):n.hasLimit()?new wm(n):new Nn(n)}function Zo(n){const e={};if(n.isDefault())return e;let t;if(n.index_===oe?t="$priority":n.index_===ym?t="$value":n.index_===Ft?t="$key":(S(n.index_ instanceof vm,"Unrecognized index type!"),t=n.index_.toString()),e.orderBy=de(t),n.startSet_){const i=n.startAfterSet_?"startAfter":"startAt";e[i]=de(n.indexStartValue_),n.startNameSet_&&(e[i]+=","+de(n.indexStartName_))}if(n.endSet_){const i=n.endBeforeSet_?"endBefore":"endAt";e[i]=de(n.indexEndValue_),n.endNameSet_&&(e[i]+=","+de(n.indexEndName_))}return n.limitSet_&&(n.isViewFromLeft()?e.limitToFirst=n.limit_:e.limitToLast=n.limit_),e}function ea(n){const e={};if(n.startSet_&&(e.sp=n.indexStartValue_,n.startNameSet_&&(e.sn=n.indexStartName_),e.sin=!n.startAfterSet_),n.endSet_&&(e.ep=n.indexEndValue_,n.endNameSet_&&(e.en=n.indexEndName_),e.ein=!n.endBeforeSet_),n.limitSet_){e.l=n.limit_;let t=n.viewFrom_;t===""&&(n.isViewFromLeft()?t="l":t="r"),e.vf=t}return n.index_!==oe&&(e.i=n.index_.toString()),e}/**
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
 */class Ei extends zc{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,t){return t!==void 0?"tag$"+t:(S(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,t,i,s){super(),this.repoInfo_=e,this.onDataUpdate_=t,this.authTokenProvider_=i,this.appCheckTokenProvider_=s,this.log_=Hn("p:rest:"),this.listens_={}}listen(e,t,i,s){const r=e._path.toString();this.log_("Listen called for "+r+" "+e._queryIdentifier);const o=Ei.getListenId_(e,i),a={};this.listens_[o]=a;const l=Zo(e._queryParams);this.restRequest_(r+".json",l,(d,u)=>{let h=u;if(d===404&&(h=null,d=null),d===null&&this.onDataUpdate_(r,h,!1,i),Vt(this.listens_,o)===a){let p;d?d===401?p="permission_denied":p="rest_error:"+d:p="ok",s(p,null)}})}unlisten(e,t){const i=Ei.getListenId_(e,t);delete this.listens_[i]}get(e){const t=Zo(e._queryParams),i=e._path.toString(),s=new Jt;return this.restRequest_(i+".json",t,(r,o)=>{let a=o;r===404&&(a=null,r=null),r===null?(this.onDataUpdate_(i,a,!1,null),s.resolve(a)):s.reject(new Error(a))}),s.promise}refreshAuthToken(e){}restRequest_(e,t={},i){return t.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([s,r])=>{s&&s.accessToken&&(t.auth=s.accessToken),r&&r.token&&(t.ac=r.token);const o=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+Qt(t);this.log_("Sending REST request for "+o);const a=new XMLHttpRequest;a.onreadystatechange=()=>{if(i&&a.readyState===4){this.log_("REST Response for "+o+" received. status:",a.status,"response:",a.responseText);let l=null;if(a.status>=200&&a.status<300){try{l=wn(a.responseText)}catch{be("Failed to parse JSON response for "+o+": "+a.responseText)}i(null,l)}else a.status!==401&&a.status!==404&&be("Got unsuccessful REST response for "+o+" Status: "+a.status),i(a.status);i=null}},a.open("GET",o,!0),a.send()})}}/**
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
 */class Cm{constructor(){this.rootNode_=F.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,t){this.rootNode_=this.rootNode_.updateChild(e,t)}}/**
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
 */function wi(){return{value:null,children:new Map}}function nl(n,e,t){if($(e))n.value=t,n.children.clear();else if(n.value!==null)n.value=n.value.updateChild(e,t);else{const i=z(e);n.children.has(i)||n.children.set(i,wi());const s=n.children.get(i);e=Z(e),nl(s,e,t)}}function Os(n,e,t){n.value!==null?t(e,n.value):Sm(n,(i,s)=>{const r=new Q(e.toString()+"/"+i);Os(s,r,t)})}function Sm(n,e){n.children.forEach((t,i)=>{e(i,t)})}/**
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
 */class Tm{constructor(e){this.collection_=e,this.last_=null}get(){const e=this.collection_.get(),t={...e};return this.last_&&fe(this.last_,(i,s)=>{t[i]=t[i]-s}),this.last_=e,t}}/**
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
 */const ta=10*1e3,Am=30*1e3,km=300*1e3;class Pm{constructor(e,t){this.server_=t,this.statsToReport_={},this.statsListener_=new Tm(e);const i=ta+(Am-ta)*Math.random();vn(this.reportStats_.bind(this),Math.floor(i))}reportStats_(){const e=this.statsListener_.get(),t={};let i=!1;fe(e,(s,r)=>{r>0&&Ve(this.statsToReport_,s)&&(t[s]=r,i=!0)}),i&&this.server_.reportStats(t),vn(this.reportStats_.bind(this),Math.floor(Math.random()*2*km))}}/**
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
 */var Oe;(function(n){n[n.OVERWRITE=0]="OVERWRITE",n[n.MERGE=1]="MERGE",n[n.ACK_USER_WRITE=2]="ACK_USER_WRITE",n[n.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(Oe||(Oe={}));function yr(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function Er(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function wr(n){return{fromUser:!1,fromServer:!0,queryId:n,tagged:!0}}/**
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
 */class Ii{constructor(e,t,i){this.path=e,this.affectedTree=t,this.revert=i,this.type=Oe.ACK_USER_WRITE,this.source=yr()}operationForChild(e){if($(this.path)){if(this.affectedTree.value!=null)return S(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{const t=this.affectedTree.subtree(new Q(e));return new Ii(q(),t,this.revert)}}else return S(z(this.path)===e,"operationForChild called for unrelated child."),new Ii(Z(this.path),this.affectedTree,this.revert)}}/**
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
 */class Rn{constructor(e,t){this.source=e,this.path=t,this.type=Oe.LISTEN_COMPLETE}operationForChild(e){return $(this.path)?new Rn(this.source,q()):new Rn(this.source,Z(this.path))}}/**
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
 */class St{constructor(e,t,i){this.source=e,this.path=t,this.snap=i,this.type=Oe.OVERWRITE}operationForChild(e){return $(this.path)?new St(this.source,q(),this.snap.getImmediateChild(e)):new St(this.source,Z(this.path),this.snap)}}/**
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
 */class zt{constructor(e,t,i){this.source=e,this.path=t,this.children=i,this.type=Oe.MERGE}operationForChild(e){if($(this.path)){const t=this.children.subtree(new Q(e));return t.isEmpty()?null:t.value?new St(this.source,q(),t.value):new zt(this.source,q(),t)}else return S(z(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new zt(this.source,Z(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}}/**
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
 */class pt{constructor(e,t,i){this.node_=e,this.fullyInitialized_=t,this.filtered_=i}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if($(e))return this.isFullyInitialized()&&!this.filtered_;const t=z(e);return this.isCompleteForChild(t)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}}/**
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
 */class Nm{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}}function Rm(n,e,t,i){const s=[],r=[];return e.forEach(o=>{o.type==="child_changed"&&n.index_.indexedValueChanged(o.oldSnap,o.snapshotNode)&&r.push(Em(o.childName,o.snapshotNode))}),ln(n,s,"child_removed",e,i,t),ln(n,s,"child_added",e,i,t),ln(n,s,"child_moved",r,i,t),ln(n,s,"child_changed",e,i,t),ln(n,s,"value",e,i,t),s}function ln(n,e,t,i,s,r){const o=i.filter(a=>a.type===t);o.sort((a,l)=>xm(n,a,l)),o.forEach(a=>{const l=Om(n,a,r);s.forEach(d=>{d.respondsTo(a.type)&&e.push(d.createEvent(l,n.query_))})})}function Om(n,e,t){return e.type==="value"||e.type==="child_removed"||(e.prevName=t.getPredecessorChildName(e.childName,e.snapshotNode,n.index_)),e}function xm(n,e,t){if(e.childName==null||t.childName==null)throw Yt("Should only compare child_ events.");const i=new H(e.childName,e.snapshotNode),s=new H(t.childName,t.snapshotNode);return n.index_.compare(i,s)}/**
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
 */function $i(n,e){return{eventCache:n,serverCache:e}}function bn(n,e,t,i){return $i(new pt(e,t,i),n.serverCache)}function il(n,e,t,i){return $i(n.eventCache,new pt(e,t,i))}function Ci(n){return n.eventCache.isFullyInitialized()?n.eventCache.getNode():null}function Tt(n){return n.serverCache.isFullyInitialized()?n.serverCache.getNode():null}/**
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
 */let ps;const Dm=()=>(ps||(ps=new we(vf)),ps);class X{static fromObject(e){let t=new X(null);return fe(e,(i,s)=>{t=t.set(new Q(i),s)}),t}constructor(e,t=Dm()){this.value=e,this.children=t}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,t){if(this.value!=null&&t(this.value))return{path:q(),value:this.value};if($(e))return null;{const i=z(e),s=this.children.get(i);if(s!==null){const r=s.findRootMostMatchingPathAndValue(Z(e),t);return r!=null?{path:re(new Q(i),r.path),value:r.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if($(e))return this;{const t=z(e),i=this.children.get(t);return i!==null?i.subtree(Z(e)):new X(null)}}set(e,t){if($(e))return new X(t,this.children);{const i=z(e),r=(this.children.get(i)||new X(null)).set(Z(e),t),o=this.children.insert(i,r);return new X(this.value,o)}}remove(e){if($(e))return this.children.isEmpty()?new X(null):new X(null,this.children);{const t=z(e),i=this.children.get(t);if(i){const s=i.remove(Z(e));let r;return s.isEmpty()?r=this.children.remove(t):r=this.children.insert(t,s),this.value===null&&r.isEmpty()?new X(null):new X(this.value,r)}else return this}}get(e){if($(e))return this.value;{const t=z(e),i=this.children.get(t);return i?i.get(Z(e)):null}}setTree(e,t){if($(e))return t;{const i=z(e),r=(this.children.get(i)||new X(null)).setTree(Z(e),t);let o;return r.isEmpty()?o=this.children.remove(i):o=this.children.insert(i,r),new X(this.value,o)}}fold(e){return this.fold_(q(),e)}fold_(e,t){const i={};return this.children.inorderTraversal((s,r)=>{i[s]=r.fold_(re(e,s),t)}),t(e,this.value,i)}findOnPath(e,t){return this.findOnPath_(e,q(),t)}findOnPath_(e,t,i){const s=this.value?i(t,this.value):!1;if(s)return s;if($(e))return null;{const r=z(e),o=this.children.get(r);return o?o.findOnPath_(Z(e),re(t,r),i):null}}foreachOnPath(e,t){return this.foreachOnPath_(e,q(),t)}foreachOnPath_(e,t,i){if($(e))return this;{this.value&&i(t,this.value);const s=z(e),r=this.children.get(s);return r?r.foreachOnPath_(Z(e),re(t,s),i):new X(null)}}foreach(e){this.foreach_(q(),e)}foreach_(e,t){this.children.inorderTraversal((i,s)=>{s.foreach_(re(e,i),t)}),this.value&&t(e,this.value)}foreachChild(e){this.children.inorderTraversal((t,i)=>{i.value&&e(t,i.value)})}}/**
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
 */class xe{constructor(e){this.writeTree_=e}static empty(){return new xe(new X(null))}}function yn(n,e,t){if($(e))return new xe(new X(t));{const i=n.writeTree_.findRootMostValueAndPath(e);if(i!=null){const s=i.path;let r=i.value;const o=ve(s,e);return r=r.updateChild(o,t),new xe(n.writeTree_.set(s,r))}else{const s=new X(t),r=n.writeTree_.setTree(e,s);return new xe(r)}}}function xs(n,e,t){let i=n;return fe(t,(s,r)=>{i=yn(i,re(e,s),r)}),i}function na(n,e){if($(e))return xe.empty();{const t=n.writeTree_.setTree(e,new X(null));return new xe(t)}}function Ds(n,e){return Pt(n,e)!=null}function Pt(n,e){const t=n.writeTree_.findRootMostValueAndPath(e);return t!=null?n.writeTree_.get(t.path).getChild(ve(t.path,e)):null}function ia(n){const e=[],t=n.writeTree_.value;return t!=null?t.isLeafNode()||t.forEachChild(oe,(i,s)=>{e.push(new H(i,s))}):n.writeTree_.children.inorderTraversal((i,s)=>{s.value!=null&&e.push(new H(i,s.value))}),e}function dt(n,e){if($(e))return n;{const t=Pt(n,e);return t!=null?new xe(new X(t)):new xe(n.writeTree_.subtree(e))}}function Ms(n){return n.writeTree_.isEmpty()}function qt(n,e){return sl(q(),n.writeTree_,e)}function sl(n,e,t){if(e.value!=null)return t.updateChild(n,e.value);{let i=null;return e.children.inorderTraversal((s,r)=>{s===".priority"?(S(r.value!==null,"Priority writes must always be leaf nodes"),i=r.value):t=sl(re(n,s),r,t)}),!t.getChild(n).isEmpty()&&i!==null&&(t=t.updateChild(re(n,".priority"),i)),t}}/**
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
 */function zi(n,e){return cl(e,n)}function Mm(n,e,t,i,s){S(i>n.lastWriteId,"Stacking an older write on top of newer ones"),s===void 0&&(s=!0),n.allWrites.push({path:e,snap:t,writeId:i,visible:s}),s&&(n.visibleWrites=yn(n.visibleWrites,e,t)),n.lastWriteId=i}function Lm(n,e,t,i){S(i>n.lastWriteId,"Stacking an older merge on top of newer ones"),n.allWrites.push({path:e,children:t,writeId:i,visible:!0}),n.visibleWrites=xs(n.visibleWrites,e,t),n.lastWriteId=i}function Fm(n,e){for(let t=0;t<n.allWrites.length;t++){const i=n.allWrites[t];if(i.writeId===e)return i}return null}function Um(n,e){const t=n.allWrites.findIndex(a=>a.writeId===e);S(t>=0,"removeWrite called with nonexistent writeId.");const i=n.allWrites[t];n.allWrites.splice(t,1);let s=i.visible,r=!1,o=n.allWrites.length-1;for(;s&&o>=0;){const a=n.allWrites[o];a.visible&&(o>=t&&jm(a,i.path)?s=!1:Se(i.path,a.path)&&(r=!0)),o--}if(s){if(r)return Vm(n),!0;if(i.snap)n.visibleWrites=na(n.visibleWrites,i.path);else{const a=i.children;fe(a,l=>{n.visibleWrites=na(n.visibleWrites,re(i.path,l))})}return!0}else return!1}function jm(n,e){if(n.snap)return Se(n.path,e);for(const t in n.children)if(n.children.hasOwnProperty(t)&&Se(re(n.path,t),e))return!0;return!1}function Vm(n){n.visibleWrites=rl(n.allWrites,Wm,q()),n.allWrites.length>0?n.lastWriteId=n.allWrites[n.allWrites.length-1].writeId:n.lastWriteId=-1}function Wm(n){return n.visible}function rl(n,e,t){let i=xe.empty();for(let s=0;s<n.length;++s){const r=n[s];if(e(r)){const o=r.path;let a;if(r.snap)Se(t,o)?(a=ve(t,o),i=yn(i,a,r.snap)):Se(o,t)&&(a=ve(o,t),i=yn(i,q(),r.snap.getChild(a)));else if(r.children){if(Se(t,o))a=ve(t,o),i=xs(i,a,r.children);else if(Se(o,t))if(a=ve(o,t),$(a))i=xs(i,q(),r.children);else{const l=Vt(r.children,z(a));if(l){const d=l.getChild(Z(a));i=yn(i,q(),d)}}}else throw Yt("WriteRecord should have .snap or .children")}}return i}function ol(n,e,t,i,s){if(!i&&!s){const r=Pt(n.visibleWrites,e);if(r!=null)return r;{const o=dt(n.visibleWrites,e);if(Ms(o))return t;if(t==null&&!Ds(o,q()))return null;{const a=t||F.EMPTY_NODE;return qt(o,a)}}}else{const r=dt(n.visibleWrites,e);if(!s&&Ms(r))return t;if(!s&&t==null&&!Ds(r,q()))return null;{const o=function(d){return(d.visible||s)&&(!i||!~i.indexOf(d.writeId))&&(Se(d.path,e)||Se(e,d.path))},a=rl(n.allWrites,o,e),l=t||F.EMPTY_NODE;return qt(a,l)}}}function Bm(n,e,t){let i=F.EMPTY_NODE;const s=Pt(n.visibleWrites,e);if(s)return s.isLeafNode()||s.forEachChild(oe,(r,o)=>{i=i.updateImmediateChild(r,o)}),i;if(t){const r=dt(n.visibleWrites,e);return t.forEachChild(oe,(o,a)=>{const l=qt(dt(r,new Q(o)),a);i=i.updateImmediateChild(o,l)}),ia(r).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}else{const r=dt(n.visibleWrites,e);return ia(r).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}}function Hm(n,e,t,i,s){S(i||s,"Either existingEventSnap or existingServerSnap must exist");const r=re(e,t);if(Ds(n.visibleWrites,r))return null;{const o=dt(n.visibleWrites,r);return Ms(o)?s.getChild(t):qt(o,s.getChild(t))}}function $m(n,e,t,i){const s=re(e,t),r=Pt(n.visibleWrites,s);if(r!=null)return r;if(i.isCompleteForChild(t)){const o=dt(n.visibleWrites,s);return qt(o,i.getNode().getImmediateChild(t))}else return null}function zm(n,e){return Pt(n.visibleWrites,e)}function qm(n,e,t,i,s,r,o){let a;const l=dt(n.visibleWrites,e),d=Pt(l,q());if(d!=null)a=d;else if(t!=null)a=qt(l,t);else return[];if(a=a.withIndex(o),!a.isEmpty()&&!a.isLeafNode()){const u=[],h=o.getCompare(),p=r?a.getReverseIteratorFrom(i,o):a.getIteratorFrom(i,o);let f=p.getNext();for(;f&&u.length<s;)h(f,i)!==0&&u.push(f),f=p.getNext();return u}else return[]}function Gm(){return{visibleWrites:xe.empty(),allWrites:[],lastWriteId:-1}}function Si(n,e,t,i){return ol(n.writeTree,n.treePath,e,t,i)}function Ir(n,e){return Bm(n.writeTree,n.treePath,e)}function sa(n,e,t,i){return Hm(n.writeTree,n.treePath,e,t,i)}function Ti(n,e){return zm(n.writeTree,re(n.treePath,e))}function Km(n,e,t,i,s,r){return qm(n.writeTree,n.treePath,e,t,i,s,r)}function Cr(n,e,t){return $m(n.writeTree,n.treePath,e,t)}function al(n,e){return cl(re(n.treePath,e),n.writeTree)}function cl(n,e){return{treePath:n,writeTree:e}}/**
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
 */class Ym{constructor(){this.changeMap=new Map}trackChildChange(e){const t=e.type,i=e.childName;S(t==="child_added"||t==="child_changed"||t==="child_removed","Only child changes supported for tracking"),S(i!==".priority","Only non-priority child changes can be tracked.");const s=this.changeMap.get(i);if(s){const r=s.type;if(t==="child_added"&&r==="child_removed")this.changeMap.set(i,Pn(i,e.snapshotNode,s.snapshotNode));else if(t==="child_removed"&&r==="child_added")this.changeMap.delete(i);else if(t==="child_removed"&&r==="child_changed")this.changeMap.set(i,kn(i,s.oldSnap));else if(t==="child_changed"&&r==="child_added")this.changeMap.set(i,$t(i,e.snapshotNode));else if(t==="child_changed"&&r==="child_changed")this.changeMap.set(i,Pn(i,e.snapshotNode,s.oldSnap));else throw Yt("Illegal combination of changes: "+e+" occurred after "+s)}else this.changeMap.set(i,e)}getChanges(){return Array.from(this.changeMap.values())}}/**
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
 */class Jm{getCompleteChild(e){return null}getChildAfterChild(e,t,i){return null}}const ll=new Jm;class Sr{constructor(e,t,i=null){this.writes_=e,this.viewCache_=t,this.optCompleteServerCache_=i}getCompleteChild(e){const t=this.viewCache_.eventCache;if(t.isCompleteForChild(e))return t.getNode().getImmediateChild(e);{const i=this.optCompleteServerCache_!=null?new pt(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return Cr(this.writes_,e,i)}}getChildAfterChild(e,t,i){const s=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:Tt(this.viewCache_),r=Km(this.writes_,s,t,1,i,e);return r.length===0?null:r[0]}}/**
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
 */function Qm(n){return{filter:n}}function Xm(n,e){S(e.eventCache.getNode().isIndexed(n.filter.getIndex()),"Event snap not indexed"),S(e.serverCache.getNode().isIndexed(n.filter.getIndex()),"Server snap not indexed")}function Zm(n,e,t,i,s){const r=new Ym;let o,a;if(t.type===Oe.OVERWRITE){const d=t;d.source.fromUser?o=Ls(n,e,d.path,d.snap,i,s,r):(S(d.source.fromServer,"Unknown source."),a=d.source.tagged||e.serverCache.isFiltered()&&!$(d.path),o=Ai(n,e,d.path,d.snap,i,s,a,r))}else if(t.type===Oe.MERGE){const d=t;d.source.fromUser?o=tg(n,e,d.path,d.children,i,s,r):(S(d.source.fromServer,"Unknown source."),a=d.source.tagged||e.serverCache.isFiltered(),o=Fs(n,e,d.path,d.children,i,s,a,r))}else if(t.type===Oe.ACK_USER_WRITE){const d=t;d.revert?o=sg(n,e,d.path,i,s,r):o=ng(n,e,d.path,d.affectedTree,i,s,r)}else if(t.type===Oe.LISTEN_COMPLETE)o=ig(n,e,t.path,i,r);else throw Yt("Unknown operation type: "+t.type);const l=r.getChanges();return eg(e,o,l),{viewCache:o,changes:l}}function eg(n,e,t){const i=e.eventCache;if(i.isFullyInitialized()){const s=i.getNode().isLeafNode()||i.getNode().isEmpty(),r=Ci(n);(t.length>0||!n.eventCache.isFullyInitialized()||s&&!i.getNode().equals(r)||!i.getNode().getPriority().equals(r.getPriority()))&&t.push(tl(Ci(e)))}}function dl(n,e,t,i,s,r){const o=e.eventCache;if(Ti(i,t)!=null)return e;{let a,l;if($(t))if(S(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){const d=Tt(e),u=d instanceof F?d:F.EMPTY_NODE,h=Ir(i,u);a=n.filter.updateFullNode(e.eventCache.getNode(),h,r)}else{const d=Si(i,Tt(e));a=n.filter.updateFullNode(e.eventCache.getNode(),d,r)}else{const d=z(t);if(d===".priority"){S(ht(t)===1,"Can't have a priority with additional path components");const u=o.getNode();l=e.serverCache.getNode();const h=sa(i,t,u,l);h!=null?a=n.filter.updatePriority(u,h):a=o.getNode()}else{const u=Z(t);let h;if(o.isCompleteForChild(d)){l=e.serverCache.getNode();const p=sa(i,t,o.getNode(),l);p!=null?h=o.getNode().getImmediateChild(d).updateChild(u,p):h=o.getNode().getImmediateChild(d)}else h=Cr(i,d,e.serverCache);h!=null?a=n.filter.updateChild(o.getNode(),d,h,u,s,r):a=o.getNode()}}return bn(e,a,o.isFullyInitialized()||$(t),n.filter.filtersNodes())}}function Ai(n,e,t,i,s,r,o,a){const l=e.serverCache;let d;const u=o?n.filter:n.filter.getIndexedFilter();if($(t))d=u.updateFullNode(l.getNode(),i,null);else if(u.filtersNodes()&&!l.isFiltered()){const f=l.getNode().updateChild(t,i);d=u.updateFullNode(l.getNode(),f,null)}else{const f=z(t);if(!l.isCompleteForPath(t)&&ht(t)>1)return e;const g=Z(t),R=l.getNode().getImmediateChild(f).updateChild(g,i);f===".priority"?d=u.updatePriority(l.getNode(),R):d=u.updateChild(l.getNode(),f,R,g,ll,null)}const h=il(e,d,l.isFullyInitialized()||$(t),u.filtersNodes()),p=new Sr(s,h,r);return dl(n,h,t,s,p,a)}function Ls(n,e,t,i,s,r,o){const a=e.eventCache;let l,d;const u=new Sr(s,e,r);if($(t))d=n.filter.updateFullNode(e.eventCache.getNode(),i,o),l=bn(e,d,!0,n.filter.filtersNodes());else{const h=z(t);if(h===".priority")d=n.filter.updatePriority(e.eventCache.getNode(),i),l=bn(e,d,a.isFullyInitialized(),a.isFiltered());else{const p=Z(t),f=a.getNode().getImmediateChild(h);let g;if($(p))g=i;else{const C=u.getCompleteChild(h);C!=null?mr(p)===".priority"&&C.getChild(Gc(p)).isEmpty()?g=C:g=C.updateChild(p,i):g=F.EMPTY_NODE}if(f.equals(g))l=e;else{const C=n.filter.updateChild(a.getNode(),h,g,p,u,o);l=bn(e,C,a.isFullyInitialized(),n.filter.filtersNodes())}}}return l}function ra(n,e){return n.eventCache.isCompleteForChild(e)}function tg(n,e,t,i,s,r,o){let a=e;return i.foreach((l,d)=>{const u=re(t,l);ra(e,z(u))&&(a=Ls(n,a,u,d,s,r,o))}),i.foreach((l,d)=>{const u=re(t,l);ra(e,z(u))||(a=Ls(n,a,u,d,s,r,o))}),a}function oa(n,e,t){return t.foreach((i,s)=>{e=e.updateChild(i,s)}),e}function Fs(n,e,t,i,s,r,o,a){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let l=e,d;$(t)?d=i:d=new X(null).setTree(t,i);const u=e.serverCache.getNode();return d.children.inorderTraversal((h,p)=>{if(u.hasChild(h)){const f=e.serverCache.getNode().getImmediateChild(h),g=oa(n,f,p);l=Ai(n,l,new Q(h),g,s,r,o,a)}}),d.children.inorderTraversal((h,p)=>{const f=!e.serverCache.isCompleteForChild(h)&&p.value===null;if(!u.hasChild(h)&&!f){const g=e.serverCache.getNode().getImmediateChild(h),C=oa(n,g,p);l=Ai(n,l,new Q(h),C,s,r,o,a)}}),l}function ng(n,e,t,i,s,r,o){if(Ti(s,t)!=null)return e;const a=e.serverCache.isFiltered(),l=e.serverCache;if(i.value!=null){if($(t)&&l.isFullyInitialized()||l.isCompleteForPath(t))return Ai(n,e,t,l.getNode().getChild(t),s,r,a,o);if($(t)){let d=new X(null);return l.getNode().forEachChild(Ft,(u,h)=>{d=d.set(new Q(u),h)}),Fs(n,e,t,d,s,r,a,o)}else return e}else{let d=new X(null);return i.foreach((u,h)=>{const p=re(t,u);l.isCompleteForPath(p)&&(d=d.set(u,l.getNode().getChild(p)))}),Fs(n,e,t,d,s,r,a,o)}}function ig(n,e,t,i,s){const r=e.serverCache,o=il(e,r.getNode(),r.isFullyInitialized()||$(t),r.isFiltered());return dl(n,o,t,i,ll,s)}function sg(n,e,t,i,s,r){let o;if(Ti(i,t)!=null)return e;{const a=new Sr(i,e,s),l=e.eventCache.getNode();let d;if($(t)||z(t)===".priority"){let u;if(e.serverCache.isFullyInitialized())u=Si(i,Tt(e));else{const h=e.serverCache.getNode();S(h instanceof F,"serverChildren would be complete if leaf node"),u=Ir(i,h)}u=u,d=n.filter.updateFullNode(l,u,r)}else{const u=z(t);let h=Cr(i,u,e.serverCache);h==null&&e.serverCache.isCompleteForChild(u)&&(h=l.getImmediateChild(u)),h!=null?d=n.filter.updateChild(l,u,h,Z(t),a,r):e.eventCache.getNode().hasChild(u)?d=n.filter.updateChild(l,u,F.EMPTY_NODE,Z(t),a,r):d=l,d.isEmpty()&&e.serverCache.isFullyInitialized()&&(o=Si(i,Tt(e)),o.isLeafNode()&&(d=n.filter.updateFullNode(d,o,r)))}return o=e.serverCache.isFullyInitialized()||Ti(i,q())!=null,bn(e,d,o,n.filter.filtersNodes())}}/**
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
 */class rg{constructor(e,t){this.query_=e,this.eventRegistrations_=[];const i=this.query_._queryParams,s=new vr(i.getIndex()),r=Im(i);this.processor_=Qm(r);const o=t.serverCache,a=t.eventCache,l=s.updateFullNode(F.EMPTY_NODE,o.getNode(),null),d=r.updateFullNode(F.EMPTY_NODE,a.getNode(),null),u=new pt(l,o.isFullyInitialized(),s.filtersNodes()),h=new pt(d,a.isFullyInitialized(),r.filtersNodes());this.viewCache_=$i(h,u),this.eventGenerator_=new Nm(this.query_)}get query(){return this.query_}}function og(n){return n.viewCache_.serverCache.getNode()}function ag(n){return Ci(n.viewCache_)}function cg(n,e){const t=Tt(n.viewCache_);return t&&(n.query._queryParams.loadsAllData()||!$(e)&&!t.getImmediateChild(z(e)).isEmpty())?t.getChild(e):null}function aa(n){return n.eventRegistrations_.length===0}function lg(n,e){n.eventRegistrations_.push(e)}function ca(n,e,t){const i=[];if(t){S(e==null,"A cancel should cancel all event registrations.");const s=n.query._path;n.eventRegistrations_.forEach(r=>{const o=r.createCancelEvent(t,s);o&&i.push(o)})}if(e){let s=[];for(let r=0;r<n.eventRegistrations_.length;++r){const o=n.eventRegistrations_[r];if(!o.matches(e))s.push(o);else if(e.hasAnyCallback()){s=s.concat(n.eventRegistrations_.slice(r+1));break}}n.eventRegistrations_=s}else n.eventRegistrations_=[];return i}function la(n,e,t,i){e.type===Oe.MERGE&&e.source.queryId!==null&&(S(Tt(n.viewCache_),"We should always have a full cache before handling merges"),S(Ci(n.viewCache_),"Missing event cache, even though we have a server cache"));const s=n.viewCache_,r=Zm(n.processor_,s,e,t,i);return Xm(n.processor_,r.viewCache),S(r.viewCache.serverCache.isFullyInitialized()||!s.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),n.viewCache_=r.viewCache,ul(n,r.changes,r.viewCache.eventCache.getNode(),null)}function dg(n,e){const t=n.viewCache_.eventCache,i=[];return t.getNode().isLeafNode()||t.getNode().forEachChild(oe,(r,o)=>{i.push($t(r,o))}),t.isFullyInitialized()&&i.push(tl(t.getNode())),ul(n,i,t.getNode(),e)}function ul(n,e,t,i){const s=i?[i]:n.eventRegistrations_;return Rm(n.eventGenerator_,e,t,s)}/**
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
 */let ki;class hl{constructor(){this.views=new Map}}function ug(n){S(!ki,"__referenceConstructor has already been defined"),ki=n}function hg(){return S(ki,"Reference.ts has not been loaded"),ki}function pg(n){return n.views.size===0}function Tr(n,e,t,i){const s=e.source.queryId;if(s!==null){const r=n.views.get(s);return S(r!=null,"SyncTree gave us an op for an invalid query."),la(r,e,t,i)}else{let r=[];for(const o of n.views.values())r=r.concat(la(o,e,t,i));return r}}function pl(n,e,t,i,s){const r=e._queryIdentifier,o=n.views.get(r);if(!o){let a=Si(t,s?i:null),l=!1;a?l=!0:i instanceof F?(a=Ir(t,i),l=!1):(a=F.EMPTY_NODE,l=!1);const d=$i(new pt(a,l,!1),new pt(i,s,!1));return new rg(e,d)}return o}function fg(n,e,t,i,s,r){const o=pl(n,e,i,s,r);return n.views.has(e._queryIdentifier)||n.views.set(e._queryIdentifier,o),lg(o,t),dg(o,t)}function mg(n,e,t,i){const s=e._queryIdentifier,r=[];let o=[];const a=ft(n);if(s==="default")for(const[l,d]of n.views.entries())o=o.concat(ca(d,t,i)),aa(d)&&(n.views.delete(l),d.query._queryParams.loadsAllData()||r.push(d.query));else{const l=n.views.get(s);l&&(o=o.concat(ca(l,t,i)),aa(l)&&(n.views.delete(s),l.query._queryParams.loadsAllData()||r.push(l.query)))}return a&&!ft(n)&&r.push(new(hg())(e._repo,e._path)),{removed:r,events:o}}function fl(n){const e=[];for(const t of n.views.values())t.query._queryParams.loadsAllData()||e.push(t);return e}function ut(n,e){let t=null;for(const i of n.views.values())t=t||cg(i,e);return t}function ml(n,e){if(e._queryParams.loadsAllData())return qi(n);{const i=e._queryIdentifier;return n.views.get(i)}}function gl(n,e){return ml(n,e)!=null}function ft(n){return qi(n)!=null}function qi(n){for(const e of n.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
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
 */let Pi;function gg(n){S(!Pi,"__referenceConstructor has already been defined"),Pi=n}function _g(){return S(Pi,"Reference.ts has not been loaded"),Pi}let vg=1;class da{constructor(e){this.listenProvider_=e,this.syncPointTree_=new X(null),this.pendingWriteTree_=Gm(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}}function _l(n,e,t,i,s){return Mm(n.pendingWriteTree_,e,t,i,s),s?tn(n,new St(yr(),e,t)):[]}function bg(n,e,t,i){Lm(n.pendingWriteTree_,e,t,i);const s=X.fromObject(t);return tn(n,new zt(yr(),e,s))}function rt(n,e,t=!1){const i=Fm(n.pendingWriteTree_,e);if(Um(n.pendingWriteTree_,e)){let r=new X(null);return i.snap!=null?r=r.set(q(),!0):fe(i.children,o=>{r=r.set(new Q(o),!0)}),tn(n,new Ii(i.path,r,t))}else return[]}function zn(n,e,t){return tn(n,new St(Er(),e,t))}function yg(n,e,t){const i=X.fromObject(t);return tn(n,new zt(Er(),e,i))}function Eg(n,e){return tn(n,new Rn(Er(),e))}function wg(n,e,t){const i=kr(n,t);if(i){const s=Pr(i),r=s.path,o=s.queryId,a=ve(r,e),l=new Rn(wr(o),a);return Nr(n,r,l)}else return[]}function vl(n,e,t,i,s=!1){const r=e._path,o=n.syncPointTree_.get(r);let a=[];if(o&&(e._queryIdentifier==="default"||gl(o,e))){const l=mg(o,e,t,i);pg(o)&&(n.syncPointTree_=n.syncPointTree_.remove(r));const d=l.removed;if(a=l.events,!s){const u=d.findIndex(p=>p._queryParams.loadsAllData())!==-1,h=n.syncPointTree_.findOnPath(r,(p,f)=>ft(f));if(u&&!h){const p=n.syncPointTree_.subtree(r);if(!p.isEmpty()){const f=Tg(p);for(let g=0;g<f.length;++g){const C=f[g],R=C.query,U=wl(n,C);n.listenProvider_.startListening(En(R),On(n,R),U.hashFn,U.onComplete)}}}!h&&d.length>0&&!i&&(u?n.listenProvider_.stopListening(En(e),null):d.forEach(p=>{const f=n.queryToTagMap.get(Gi(p));n.listenProvider_.stopListening(En(p),f)}))}Ag(n,d)}return a}function bl(n,e,t,i){const s=kr(n,i);if(s!=null){const r=Pr(s),o=r.path,a=r.queryId,l=ve(o,e),d=new St(wr(a),l,t);return Nr(n,o,d)}else return[]}function Ig(n,e,t,i){const s=kr(n,i);if(s){const r=Pr(s),o=r.path,a=r.queryId,l=ve(o,e),d=X.fromObject(t),u=new zt(wr(a),l,d);return Nr(n,o,u)}else return[]}function Cg(n,e,t,i=!1){const s=e._path;let r=null,o=!1;n.syncPointTree_.foreachOnPath(s,(p,f)=>{const g=ve(p,s);r=r||ut(f,g),o=o||ft(f)});let a=n.syncPointTree_.get(s);a?(o=o||ft(a),r=r||ut(a,q())):(a=new hl,n.syncPointTree_=n.syncPointTree_.set(s,a));let l;r!=null?l=!0:(l=!1,r=F.EMPTY_NODE,n.syncPointTree_.subtree(s).foreachChild((f,g)=>{const C=ut(g,q());C&&(r=r.updateImmediateChild(f,C))}));const d=gl(a,e);if(!d&&!e._queryParams.loadsAllData()){const p=Gi(e);S(!n.queryToTagMap.has(p),"View does not exist, but we have a tag");const f=kg();n.queryToTagMap.set(p,f),n.tagToQueryMap.set(f,p)}const u=zi(n.pendingWriteTree_,s);let h=fg(a,e,t,u,r,l);if(!d&&!o&&!i){const p=ml(a,e);h=h.concat(Pg(n,e,p))}return h}function Ar(n,e,t){const s=n.pendingWriteTree_,r=n.syncPointTree_.findOnPath(e,(o,a)=>{const l=ve(o,e),d=ut(a,l);if(d)return d});return ol(s,e,r,t,!0)}function Sg(n,e){const t=e._path;let i=null;n.syncPointTree_.foreachOnPath(t,(d,u)=>{const h=ve(d,t);i=i||ut(u,h)});let s=n.syncPointTree_.get(t);s?i=i||ut(s,q()):(s=new hl,n.syncPointTree_=n.syncPointTree_.set(t,s));const r=i!=null,o=r?new pt(i,!0,!1):null,a=zi(n.pendingWriteTree_,e._path),l=pl(s,e,a,r?o.getNode():F.EMPTY_NODE,r);return ag(l)}function tn(n,e){return yl(e,n.syncPointTree_,null,zi(n.pendingWriteTree_,q()))}function yl(n,e,t,i){if($(n.path))return El(n,e,t,i);{const s=e.get(q());t==null&&s!=null&&(t=ut(s,q()));let r=[];const o=z(n.path),a=n.operationForChild(o),l=e.children.get(o);if(l&&a){const d=t?t.getImmediateChild(o):null,u=al(i,o);r=r.concat(yl(a,l,d,u))}return s&&(r=r.concat(Tr(s,n,i,t))),r}}function El(n,e,t,i){const s=e.get(q());t==null&&s!=null&&(t=ut(s,q()));let r=[];return e.children.inorderTraversal((o,a)=>{const l=t?t.getImmediateChild(o):null,d=al(i,o),u=n.operationForChild(o);u&&(r=r.concat(El(u,a,l,d)))}),s&&(r=r.concat(Tr(s,n,i,t))),r}function wl(n,e){const t=e.query,i=On(n,t);return{hashFn:()=>(og(e)||F.EMPTY_NODE).hash(),onComplete:s=>{if(s==="ok")return i?wg(n,t._path,i):Eg(n,t._path);{const r=Ef(s,t);return vl(n,t,null,r)}}}}function On(n,e){const t=Gi(e);return n.queryToTagMap.get(t)}function Gi(n){return n._path.toString()+"$"+n._queryIdentifier}function kr(n,e){return n.tagToQueryMap.get(e)}function Pr(n){const e=n.indexOf("$");return S(e!==-1&&e<n.length-1,"Bad queryKey."),{queryId:n.substr(e+1),path:new Q(n.substr(0,e))}}function Nr(n,e,t){const i=n.syncPointTree_.get(e);S(i,"Missing sync point for query tag that we're tracking");const s=zi(n.pendingWriteTree_,e);return Tr(i,t,s,null)}function Tg(n){return n.fold((e,t,i)=>{if(t&&ft(t))return[qi(t)];{let s=[];return t&&(s=fl(t)),fe(i,(r,o)=>{s=s.concat(o)}),s}})}function En(n){return n._queryParams.loadsAllData()&&!n._queryParams.isDefault()?new(_g())(n._repo,n._path):n}function Ag(n,e){for(let t=0;t<e.length;++t){const i=e[t];if(!i._queryParams.loadsAllData()){const s=Gi(i),r=n.queryToTagMap.get(s);n.queryToTagMap.delete(s),n.tagToQueryMap.delete(r)}}}function kg(){return vg++}function Pg(n,e,t){const i=e._path,s=On(n,e),r=wl(n,t),o=n.listenProvider_.startListening(En(e),s,r.hashFn,r.onComplete),a=n.syncPointTree_.subtree(i);if(s)S(!ft(a.value),"If we're adding a query, it shouldn't be shadowed");else{const l=a.fold((d,u,h)=>{if(!$(d)&&u&&ft(u))return[qi(u).query];{let p=[];return u&&(p=p.concat(fl(u).map(f=>f.query))),fe(h,(f,g)=>{p=p.concat(g)}),p}});for(let d=0;d<l.length;++d){const u=l[d];n.listenProvider_.stopListening(En(u),On(n,u))}}return o}/**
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
 */class Rr{constructor(e){this.node_=e}getImmediateChild(e){const t=this.node_.getImmediateChild(e);return new Rr(t)}node(){return this.node_}}class Or{constructor(e,t){this.syncTree_=e,this.path_=t}getImmediateChild(e){const t=re(this.path_,e);return new Or(this.syncTree_,t)}node(){return Ar(this.syncTree_,this.path_)}}const Ng=function(n){return n=n||{},n.timestamp=n.timestamp||new Date().getTime(),n},ua=function(n,e,t){if(!n||typeof n!="object")return n;if(S(".sv"in n,"Unexpected leaf node or priority contents"),typeof n[".sv"]=="string")return Rg(n[".sv"],e,t);if(typeof n[".sv"]=="object")return Og(n[".sv"],e);S(!1,"Unexpected server value: "+JSON.stringify(n,null,2))},Rg=function(n,e,t){switch(n){case"timestamp":return t.timestamp;default:S(!1,"Unexpected server value: "+n)}},Og=function(n,e,t){n.hasOwnProperty("increment")||S(!1,"Unexpected server value: "+JSON.stringify(n,null,2));const i=n.increment;typeof i!="number"&&S(!1,"Unexpected increment value: "+i);const s=e.node();if(S(s!==null&&typeof s<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!s.isLeafNode())return i;const o=s.getValue();return typeof o!="number"?i:o+i},Il=function(n,e,t,i){return xr(e,new Or(t,n),i)},Cl=function(n,e,t){return xr(n,new Rr(e),t)};function xr(n,e,t){const i=n.getPriority().val(),s=ua(i,e.getImmediateChild(".priority"),t);let r;if(n.isLeafNode()){const o=n,a=ua(o.getValue(),e,t);return a!==o.getValue()||s!==o.getPriority().val()?new ue(a,ce(s)):n}else{const o=n;return r=o,s!==o.getPriority().val()&&(r=r.updatePriority(new ue(s))),o.forEachChild(oe,(a,l)=>{const d=xr(l,e.getImmediateChild(a),t);d!==l&&(r=r.updateImmediateChild(a,d))}),r}}/**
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
 */class Dr{constructor(e="",t=null,i={children:{},childCount:0}){this.name=e,this.parent=t,this.node=i}}function Mr(n,e){let t=e instanceof Q?e:new Q(e),i=n,s=z(t);for(;s!==null;){const r=Vt(i.node.children,s)||{children:{},childCount:0};i=new Dr(s,i,r),t=Z(t),s=z(t)}return i}function nn(n){return n.node.value}function Sl(n,e){n.node.value=e,Us(n)}function Tl(n){return n.node.childCount>0}function xg(n){return nn(n)===void 0&&!Tl(n)}function Ki(n,e){fe(n.node.children,(t,i)=>{e(new Dr(t,n,i))})}function Al(n,e,t,i){t&&e(n),Ki(n,s=>{Al(s,e,!0)})}function Dg(n,e,t){let i=n.parent;for(;i!==null;){if(e(i))return!0;i=i.parent}return!1}function qn(n){return new Q(n.parent===null?n.name:qn(n.parent)+"/"+n.name)}function Us(n){n.parent!==null&&Mg(n.parent,n.name,n)}function Mg(n,e,t){const i=xg(t),s=Ve(n.node.children,e);i&&s?(delete n.node.children[e],n.node.childCount--,Us(n)):!i&&!s&&(n.node.children[e]=t.node,n.node.childCount++,Us(n))}/**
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
 */const Lg=/[\[\].#$\/\u0000-\u001F\u007F]/,Fg=/[\[\].#$\u0000-\u001F\u007F]/,fs=10*1024*1024,Lr=function(n){return typeof n=="string"&&n.length!==0&&!Lg.test(n)},kl=function(n){return typeof n=="string"&&n.length!==0&&!Fg.test(n)},Ug=function(n){return n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),kl(n)},jg=function(n){return n===null||typeof n=="string"||typeof n=="number"&&!dr(n)||n&&typeof n=="object"&&Ve(n,".sv")},Vg=function(n,e,t,i){Yi(Li(n,"value"),e,t)},Yi=function(n,e,t){const i=t instanceof Q?new tm(t,n):t;if(e===void 0)throw new Error(n+"contains undefined "+vt(i));if(typeof e=="function")throw new Error(n+"contains a function "+vt(i)+" with contents = "+e.toString());if(dr(e))throw new Error(n+"contains "+e.toString()+" "+vt(i));if(typeof e=="string"&&e.length>fs/3&&Fi(e)>fs)throw new Error(n+"contains a string greater than "+fs+" utf8 bytes "+vt(i)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let s=!1,r=!1;if(fe(e,(o,a)=>{if(o===".value")s=!0;else if(o!==".priority"&&o!==".sv"&&(r=!0,!Lr(o)))throw new Error(n+" contains an invalid key ("+o+") "+vt(i)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);nm(i,o),Yi(n,a,i),im(i)}),s&&r)throw new Error(n+' contains ".value" child '+vt(i)+" in addition to actual children.")}},Wg=function(n,e){let t,i;for(t=0;t<e.length;t++){i=e[t];const r=An(i);for(let o=0;o<r.length;o++)if(!(r[o]===".priority"&&o===r.length-1)){if(!Lr(r[o]))throw new Error(n+"contains an invalid key ("+r[o]+") in path "+i.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(em);let s=null;for(t=0;t<e.length;t++){if(i=e[t],s!==null&&Se(s,i))throw new Error(n+"contains a path "+s.toString()+" that is ancestor of another path "+i.toString());s=i}},Bg=function(n,e,t,i){const s=Li(n,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(s+" must be an object containing the children to replace.");const r=[];fe(e,(o,a)=>{const l=new Q(o);if(Yi(s,a,re(t,l)),mr(l)===".priority"&&!jg(a))throw new Error(s+"contains an invalid value for '"+l.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");r.push(l)}),Wg(s,r)},Pl=function(n,e,t,i){if(!kl(t))throw new Error(Li(n,e)+'was an invalid path = "'+t+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},Hg=function(n,e,t,i){t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),Pl(n,e,t)},$g=function(n,e){if(z(e)===".info")throw new Error(n+" failed = Can't modify data under /.info/")},zg=function(n,e){const t=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!Lr(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||t.length!==0&&!Ug(t))throw new Error(Li(n,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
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
 */class qg{constructor(){this.eventLists_=[],this.recursionDepth_=0}}function Fr(n,e){let t=null;for(let i=0;i<e.length;i++){const s=e[i],r=s.getPath();t!==null&&!Kc(r,t.path)&&(n.eventLists_.push(t),t=null),t===null&&(t={events:[],path:r}),t.events.push(s)}t&&n.eventLists_.push(t)}function Ae(n,e,t){Fr(n,t),Gg(n,i=>Se(i,e)||Se(e,i))}function Gg(n,e){n.recursionDepth_++;let t=!0;for(let i=0;i<n.eventLists_.length;i++){const s=n.eventLists_[i];if(s){const r=s.path;e(r)?(Kg(n.eventLists_[i]),n.eventLists_[i]=null):t=!1}}t&&(n.eventLists_=[]),n.recursionDepth_--}function Kg(n){for(let e=0;e<n.events.length;e++){const t=n.events[e];if(t!==null){n.events[e]=null;const i=t.getEventRunner();_n&&pe("event: "+t.toString()),en(i)}}}/**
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
 */const Yg="repo_interrupt",Jg=25;class Qg{constructor(e,t,i,s){this.repoInfo_=e,this.forceRestClient_=t,this.authTokenProvider_=i,this.appCheckProvider_=s,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new qg,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=wi(),this.transactionQueueTree_=new Dr,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}}function Xg(n,e,t){if(n.stats_=pr(n.repoInfo_),n.forceRestClient_||Sf())n.server_=new Ei(n.repoInfo_,(i,s,r,o)=>{ha(n,i,s,r,o)},n.authTokenProvider_,n.appCheckProvider_),setTimeout(()=>pa(n,!0),0);else{if(typeof t<"u"&&t!==null){if(typeof t!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{de(t)}catch(i){throw new Error("Invalid authOverride provided: "+i)}}n.persistentConnection_=new qe(n.repoInfo_,e,(i,s,r,o)=>{ha(n,i,s,r,o)},i=>{pa(n,i)},i=>{e_(n,i)},n.authTokenProvider_,n.appCheckProvider_,t),n.server_=n.persistentConnection_}n.authTokenProvider_.addTokenChangeListener(i=>{n.server_.refreshAuthToken(i)}),n.appCheckProvider_.addTokenChangeListener(i=>{n.server_.refreshAppCheckToken(i.token)}),n.statsReporter_=Nf(n.repoInfo_,()=>new Pm(n.stats_,n.server_)),n.infoData_=new Cm,n.infoSyncTree_=new da({startListening:(i,s,r,o)=>{let a=[];const l=n.infoData_.getNode(i._path);return l.isEmpty()||(a=zn(n.infoSyncTree_,i._path,l),setTimeout(()=>{o("ok")},0)),a},stopListening:()=>{}}),Ur(n,"connected",!1),n.serverSyncTree_=new da({startListening:(i,s,r,o)=>(n.server_.listen(i,r,s,(a,l)=>{const d=o(a,l);Ae(n.eventQueue_,i._path,d)}),[]),stopListening:(i,s)=>{n.server_.unlisten(i,s)}})}function Zg(n){const t=n.infoData_.getNode(new Q(".info/serverTimeOffset")).val()||0;return new Date().getTime()+t}function Ji(n){return Ng({timestamp:Zg(n)})}function ha(n,e,t,i,s){n.dataUpdateCount++;const r=new Q(e);t=n.interceptServerDataCallback_?n.interceptServerDataCallback_(e,t):t;let o=[];if(s)if(i){const l=di(t,d=>ce(d));o=Ig(n.serverSyncTree_,r,l,s)}else{const l=ce(t);o=bl(n.serverSyncTree_,r,l,s)}else if(i){const l=di(t,d=>ce(d));o=yg(n.serverSyncTree_,r,l)}else{const l=ce(t);o=zn(n.serverSyncTree_,r,l)}let a=r;o.length>0&&(a=Gt(n,r)),Ae(n.eventQueue_,a,o)}function pa(n,e){Ur(n,"connected",e),e===!1&&s_(n)}function e_(n,e){fe(e,(t,i)=>{Ur(n,t,i)})}function Ur(n,e,t){const i=new Q("/.info/"+e),s=ce(t);n.infoData_.updateSnapshot(i,s);const r=zn(n.infoSyncTree_,i,s);Ae(n.eventQueue_,i,r)}function jr(n){return n.nextWriteId_++}function t_(n,e,t){const i=Sg(n.serverSyncTree_,e);return i!=null?Promise.resolve(i):n.server_.get(e).then(s=>{const r=ce(s).withIndex(e._queryParams.getIndex());Cg(n.serverSyncTree_,e,t,!0);let o;if(e._queryParams.loadsAllData())o=zn(n.serverSyncTree_,e._path,r);else{const a=On(n.serverSyncTree_,e);o=bl(n.serverSyncTree_,e._path,r,a)}return Ae(n.eventQueue_,e._path,o),vl(n.serverSyncTree_,e,t,null,!0),r},s=>(Gn(n,"get for query "+de(e)+" failed: "+s),Promise.reject(new Error(s))))}function n_(n,e,t,i,s){Gn(n,"set",{path:e.toString(),value:t,priority:i});const r=Ji(n),o=ce(t,i),a=Ar(n.serverSyncTree_,e),l=Cl(o,a,r),d=jr(n),u=_l(n.serverSyncTree_,e,l,d,!0);Fr(n.eventQueue_,u),n.server_.put(e.toString(),o.val(!0),(p,f)=>{const g=p==="ok";g||be("set at "+e+" failed: "+p);const C=rt(n.serverSyncTree_,d,!g);Ae(n.eventQueue_,e,C),js(n,s,p,f)});const h=Wr(n,e);Gt(n,h),Ae(n.eventQueue_,h,[])}function i_(n,e,t,i){Gn(n,"update",{path:e.toString(),value:t});let s=!0;const r=Ji(n),o={};if(fe(t,(a,l)=>{s=!1,o[a]=Il(re(e,a),ce(l),n.serverSyncTree_,r)}),s)pe("update() called with empty data.  Don't do anything."),js(n,i,"ok",void 0);else{const a=jr(n),l=bg(n.serverSyncTree_,e,o,a);Fr(n.eventQueue_,l),n.server_.merge(e.toString(),t,(d,u)=>{const h=d==="ok";h||be("update at "+e+" failed: "+d);const p=rt(n.serverSyncTree_,a,!h),f=p.length>0?Gt(n,e):e;Ae(n.eventQueue_,f,p),js(n,i,d,u)}),fe(t,d=>{const u=Wr(n,re(e,d));Gt(n,u)}),Ae(n.eventQueue_,e,[])}}function s_(n){Gn(n,"onDisconnectEvents");const e=Ji(n),t=wi();Os(n.onDisconnect_,q(),(s,r)=>{const o=Il(s,r,n.serverSyncTree_,e);nl(t,s,o)});let i=[];Os(t,q(),(s,r)=>{i=i.concat(zn(n.serverSyncTree_,s,r));const o=Wr(n,s);Gt(n,o)}),n.onDisconnect_=wi(),Ae(n.eventQueue_,q(),i)}function r_(n){n.persistentConnection_&&n.persistentConnection_.interrupt(Yg)}function Gn(n,...e){let t="";n.persistentConnection_&&(t=n.persistentConnection_.id+":"),pe(t,...e)}function js(n,e,t,i){e&&en(()=>{if(t==="ok")e(null);else{const s=(t||"error").toUpperCase();let r=s;i&&(r+=": "+i);const o=new Error(r);o.code=s,e(o)}})}function Nl(n,e,t){return Ar(n.serverSyncTree_,e,t)||F.EMPTY_NODE}function Vr(n,e=n.transactionQueueTree_){if(e||Qi(n,e),nn(e)){const t=Ol(n,e);S(t.length>0,"Sending zero length transaction queue"),t.every(s=>s.status===0)&&o_(n,qn(e),t)}else Tl(e)&&Ki(e,t=>{Vr(n,t)})}function o_(n,e,t){const i=t.map(d=>d.currentWriteId),s=Nl(n,e,i);let r=s;const o=s.hash();for(let d=0;d<t.length;d++){const u=t[d];S(u.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),u.status=1,u.retryCount++;const h=ve(e,u.path);r=r.updateChild(h,u.currentOutputSnapshotRaw)}const a=r.val(!0),l=e;n.server_.put(l.toString(),a,d=>{Gn(n,"transaction put response",{path:l.toString(),status:d});let u=[];if(d==="ok"){const h=[];for(let p=0;p<t.length;p++)t[p].status=2,u=u.concat(rt(n.serverSyncTree_,t[p].currentWriteId)),t[p].onComplete&&h.push(()=>t[p].onComplete(null,!0,t[p].currentOutputSnapshotResolved)),t[p].unwatcher();Qi(n,Mr(n.transactionQueueTree_,e)),Vr(n,n.transactionQueueTree_),Ae(n.eventQueue_,e,u);for(let p=0;p<h.length;p++)en(h[p])}else{if(d==="datastale")for(let h=0;h<t.length;h++)t[h].status===3?t[h].status=4:t[h].status=0;else{be("transaction at "+l.toString()+" failed: "+d);for(let h=0;h<t.length;h++)t[h].status=4,t[h].abortReason=d}Gt(n,e)}},o)}function Gt(n,e){const t=Rl(n,e),i=qn(t),s=Ol(n,t);return a_(n,s,i),i}function a_(n,e,t){if(e.length===0)return;const i=[];let s=[];const o=e.filter(a=>a.status===0).map(a=>a.currentWriteId);for(let a=0;a<e.length;a++){const l=e[a],d=ve(t,l.path);let u=!1,h;if(S(d!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),l.status===4)u=!0,h=l.abortReason,s=s.concat(rt(n.serverSyncTree_,l.currentWriteId,!0));else if(l.status===0)if(l.retryCount>=Jg)u=!0,h="maxretry",s=s.concat(rt(n.serverSyncTree_,l.currentWriteId,!0));else{const p=Nl(n,l.path,o);l.currentInputSnapshot=p;const f=e[a].update(p.val());if(f!==void 0){Yi("transaction failed: Data returned ",f,l.path);let g=ce(f);typeof f=="object"&&f!=null&&Ve(f,".priority")||(g=g.updatePriority(p.getPriority()));const R=l.currentWriteId,U=Ji(n),B=Cl(g,p,U);l.currentOutputSnapshotRaw=g,l.currentOutputSnapshotResolved=B,l.currentWriteId=jr(n),o.splice(o.indexOf(R),1),s=s.concat(_l(n.serverSyncTree_,l.path,B,l.currentWriteId,l.applyLocally)),s=s.concat(rt(n.serverSyncTree_,R,!0))}else u=!0,h="nodata",s=s.concat(rt(n.serverSyncTree_,l.currentWriteId,!0))}Ae(n.eventQueue_,t,s),s=[],u&&(e[a].status=2,(function(p){setTimeout(p,Math.floor(0))})(e[a].unwatcher),e[a].onComplete&&(h==="nodata"?i.push(()=>e[a].onComplete(null,!1,e[a].currentInputSnapshot)):i.push(()=>e[a].onComplete(new Error(h),!1,null))))}Qi(n,n.transactionQueueTree_);for(let a=0;a<i.length;a++)en(i[a]);Vr(n,n.transactionQueueTree_)}function Rl(n,e){let t,i=n.transactionQueueTree_;for(t=z(e);t!==null&&nn(i)===void 0;)i=Mr(i,t),e=Z(e),t=z(e);return i}function Ol(n,e){const t=[];return xl(n,e,t),t.sort((i,s)=>i.order-s.order),t}function xl(n,e,t){const i=nn(e);if(i)for(let s=0;s<i.length;s++)t.push(i[s]);Ki(e,s=>{xl(n,s,t)})}function Qi(n,e){const t=nn(e);if(t){let i=0;for(let s=0;s<t.length;s++)t[s].status!==2&&(t[i]=t[s],i++);t.length=i,Sl(e,t.length>0?t:void 0)}Ki(e,i=>{Qi(n,i)})}function Wr(n,e){const t=qn(Rl(n,e)),i=Mr(n.transactionQueueTree_,e);return Dg(i,s=>{ms(n,s)}),ms(n,i),Al(i,s=>{ms(n,s)}),t}function ms(n,e){const t=nn(e);if(t){const i=[];let s=[],r=-1;for(let o=0;o<t.length;o++)t[o].status===3?(S(r===o-1,"All SENT_NEEDS_ABORT items should be at beginning of queue."),r=o):t[o].status===1?(S(r===o-1,"All SENT items should be at beginning of queue."),r=o,t[o].status=3,t[o].abortReason="set"):(S(t[o].status===0,"Unexpected transaction status in abort"),t[o].unwatcher(),s=s.concat(rt(n.serverSyncTree_,t[o].currentWriteId,!0)),t[o].onComplete&&i.push(t[o].onComplete.bind(null,new Error("set"),!1,null)));r===-1?Sl(e,void 0):t.length=r+1,Ae(n.eventQueue_,qn(e),s);for(let o=0;o<i.length;o++)en(i[o])}}/**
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
 */function c_(n){let e="";const t=n.split("/");for(let i=0;i<t.length;i++)if(t[i].length>0){let s=t[i];try{s=decodeURIComponent(s.replace(/\+/g," "))}catch{}e+="/"+s}return e}function l_(n){const e={};n.charAt(0)==="?"&&(n=n.substring(1));for(const t of n.split("&")){if(t.length===0)continue;const i=t.split("=");i.length===2?e[decodeURIComponent(i[0])]=decodeURIComponent(i[1]):be(`Invalid query segment '${t}' in query '${n}'`)}return e}const fa=function(n,e){const t=d_(n),i=t.namespace;t.domain==="firebase.com"&&Ke(t.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!i||i==="undefined")&&t.domain!=="localhost"&&Ke("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),t.secure||gf();const s=t.scheme==="ws"||t.scheme==="wss";return{repoInfo:new Uc(t.host,t.secure,i,s,e,"",i!==t.subdomain),path:new Q(t.pathString)}},d_=function(n){let e="",t="",i="",s="",r="",o=!0,a="https",l=443;if(typeof n=="string"){let d=n.indexOf("//");d>=0&&(a=n.substring(0,d-1),n=n.substring(d+2));let u=n.indexOf("/");u===-1&&(u=n.length);let h=n.indexOf("?");h===-1&&(h=n.length),e=n.substring(0,Math.min(u,h)),u<h&&(s=c_(n.substring(u,h)));const p=l_(n.substring(Math.min(n.length,h)));d=e.indexOf(":"),d>=0?(o=a==="https"||a==="wss",l=parseInt(e.substring(d+1),10)):d=e.length;const f=e.slice(0,d);if(f.toLowerCase()==="localhost")t="localhost";else if(f.split(".").length<=2)t=f;else{const g=e.indexOf(".");i=e.substring(0,g).toLowerCase(),t=e.substring(g+1),r=i}"ns"in p&&(r=p.ns)}return{host:e,port:l,domain:t,subdomain:i,secure:o,scheme:a,pathString:s,namespace:r}};/**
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
 */class u_{constructor(e,t,i,s){this.eventType=e,this.eventRegistration=t,this.snapshot=i,this.prevName=s}getPath(){const e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+de(this.snapshot.exportVal())}}class h_{constructor(e,t,i){this.eventRegistration=e,this.error=t,this.path=i}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}}/**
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
 */class p_{constructor(e,t){this.snapshotCallback=e,this.cancelCallback=t}onValue(e,t){this.snapshotCallback.call(null,e,t)}onCancel(e){return S(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}}/**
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
 */class Br{constructor(e,t,i,s){this._repo=e,this._path=t,this._queryParams=i,this._orderByCalled=s}get key(){return $(this._path)?null:mr(this._path)}get ref(){return new Qe(this._repo,this._path)}get _queryIdentifier(){const e=ea(this._queryParams),t=ur(e);return t==="{}"?"default":t}get _queryObject(){return ea(this._queryParams)}isEqual(e){if(e=Ee(e),!(e instanceof Br))return!1;const t=this._repo===e._repo,i=Kc(this._path,e._path),s=this._queryIdentifier===e._queryIdentifier;return t&&i&&s}toJSON(){return this.toString()}toString(){return this._repo.toString()+Zf(this._path)}}class Qe extends Br{constructor(e,t){super(e,t,new br,!1)}get parent(){const e=Gc(this._path);return e===null?null:new Qe(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}}class xn{constructor(e,t,i){this._node=e,this.ref=t,this._index=i}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){const t=new Q(e),i=Vs(this.ref,e);return new xn(this._node.getChild(t),i,oe)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(i,s)=>e(new xn(s,Vs(this.ref,i),oe)))}hasChild(e){const t=new Q(e);return!this._node.getChild(t).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}}function j(n,e){return n=Ee(n),n._checkNotDeleted("ref"),e!==void 0?Vs(n._root,e):n._root}function Vs(n,e){return n=Ee(n),z(n._path)===null?Hg("child","path",e):Pl("child","path",e),new Qe(n._repo,re(n._path,e))}function Dn(n,e){n=Ee(n),$g("set",n._path),Vg("set",e,n._path);const t=new Jt;return n_(n._repo,n._path,e,null,t.wrapCallback(()=>{})),t.promise}function ie(n,e){Bg("update",e,n._path);const t=new Jt;return i_(n._repo,n._path,e,t.wrapCallback(()=>{})),t.promise}function _e(n){n=Ee(n);const e=new p_(()=>{}),t=new Hr(e);return t_(n._repo,n,t).then(i=>new xn(i,new Qe(n._repo,n._path),n._queryParams.getIndex()))}class Hr{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,t){const i=t._queryParams.getIndex();return new u_("value",this,new xn(e.snapshotNode,new Qe(t._repo,t._path),i))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,t){return this.callbackContext.hasCancelCallback?new h_(this,e,t):null}matches(e){return e instanceof Hr?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}}ug(Qe);gg(Qe);/**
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
 */const f_="FIREBASE_DATABASE_EMULATOR_HOST",Ws={};let m_=!1;function g_(n,e,t,i){const s=e.lastIndexOf(":"),r=e.substring(0,s),o=Un(r);n.repoInfo_=new Uc(e,o,n.repoInfo_.namespace,n.repoInfo_.webSocketOnly,n.repoInfo_.nodeAdmin,n.repoInfo_.persistenceKey,n.repoInfo_.includeNamespaceInQueryParams,!0,t),i&&(n.authTokenProvider_=i)}function __(n,e,t,i,s){let r=i||n.options.databaseURL;r===void 0&&(n.options.projectId||Ke("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),pe("Using default host for project ",n.options.projectId),r=`${n.options.projectId}-default-rtdb.firebaseio.com`);let o=fa(r,s),a=o.repoInfo,l;typeof process<"u"&&Lo&&(l=Lo[f_]),l?(r=`http://${l}?ns=${a.namespace}`,o=fa(r,s),a=o.repoInfo):o.repoInfo.secure;const d=new Af(n.name,n.options,e);zg("Invalid Firebase Database URL",o),$(o.path)||Ke("Database URL must point to the root of a Firebase Database (not including a child path).");const u=b_(a,n,d,new Tf(n,t));return new y_(u,n)}function v_(n,e){const t=Ws[e];(!t||t[n.key]!==n)&&Ke(`Database ${e}(${n.repoInfo_}) has already been deleted.`),r_(n),delete t[n.key]}function b_(n,e,t,i){let s=Ws[e.name];s||(s={},Ws[e.name]=s);let r=s[n.toURLString()];return r&&Ke("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),r=new Qg(n,m_,t,i),s[n.toURLString()]=r,r}class y_{constructor(e,t){this._repoInternal=e,this.app=t,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(Xg(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new Qe(this._repo,q())),this._rootInternal}_delete(){return this._rootInternal!==null&&(v_(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&Ke("Cannot call "+e+" on a deleted database.")}}function E_(n=ja(),e){const t=Zs(n,"database").getImmediate({identifier:e});if(!t._instanceStarted){const i=vd("database");i&&w_(t,...i)}return t}function w_(n,e,t,i={}){n=Ee(n),n._checkNotDeleted("useEmulator");const s=`${e}:${t}`,r=n._repoInternal;if(n._instanceStarted){if(s===n._repoInternal.repoInfo_.host&&Et(i,r.repoInfo_.emulatorOptions))return;Ke("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let o;if(r.repoInfo_.nodeAdmin)i.mockUserToken&&Ke('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),o=new ai(ai.OWNER);else if(i.mockUserToken){const a=typeof i.mockUserToken=="string"?i.mockUserToken:bd(i.mockUserToken,n.app.options.projectId);o=new ai(a)}Un(e)&&Ma(e),g_(r,s,i,o)}/**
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
 */function I_(n){df(Xt),Wt(new wt("database",(e,{instanceIdentifier:t})=>{const i=e.getProvider("app").getImmediate(),s=e.getProvider("auth-internal"),r=e.getProvider("app-check-internal");return __(i,s,r,t)},"PUBLIC").setMultipleInstances(!0)),ct(Fo,Uo,n),ct(Fo,Uo,"esm2020")}/**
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
 */qe.prototype.simpleListen=function(n,e){this.sendRequest("q",{p:n},e)};qe.prototype.echo=function(n,e){this.sendRequest("echo",{d:n},e)};I_();const ot="/admin/".replace(/\/$/,"");function Dl(n){return!ot||!n.startsWith("/")||n.startsWith("//")||n===ot||n.startsWith(ot+"/")?n:ot+n}function C_(n){return ot&&(n===ot||n.startsWith(ot+"/"))?n.slice(ot.length)||"/":n}if(typeof location<"u"){const n=new URLSearchParams(location.search).get("__r");n&&n.startsWith("/")&&history.replaceState(null,"",n)}function c(n,e={},t=[]){const i=document.createElement(n);for(const[s,r]of Object.entries(e))r==null||r===!1||(s==="class"?i.className=String(r):s==="for"?i.setAttribute("for",String(r)):r===!0?i.setAttribute(s,""):(s==="href"||s==="src")&&typeof r=="string"?i.setAttribute(s,Dl(r)):i.setAttribute(s,String(r)));for(const s of t)s==null||s===!1||i.append(s instanceof Node?s:document.createTextNode(s));return i}function ge(n){for(;n.firstChild;)n.removeChild(n.firstChild)}function S_(n){n.setAttribute("tabindex","-1"),n.focus({preventScroll:!0})}function Ml(n,e){var o;const t=document.activeElement,i='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',s=()=>[...n.querySelectorAll(i)].filter(a=>!a.hasAttribute("disabled")&&a.tabIndex!==-1),r=a=>{if(a.key==="Escape"){a.preventDefault(),e();return}if(a.key!=="Tab")return;const l=s();if(!l.length)return;const d=l[0],u=l[l.length-1];a.shiftKey&&document.activeElement===d?(a.preventDefault(),u.focus()):!a.shiftKey&&document.activeElement===u&&(a.preventDefault(),d.focus())};return n.addEventListener("keydown",r),(o=s()[0])==null||o.focus(),()=>{n.removeEventListener("keydown",r),t==null||t.focus()}}const T_={menu:'<path d="M4 5h16" /> <path d="M4 12h16" /> <path d="M4 19h16" />',search:'<path d="m21 21-4.34-4.34" /> <circle cx="11" cy="11" r="8" />',user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /> <circle cx="12" cy="7" r="4" />',"shopping-cart":'<circle cx="8" cy="21" r="1" /> <circle cx="19" cy="21" r="1" /> <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />',"map-pin":'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" />',clock:'<path d="M12 6v6l4 2" /> <circle cx="12" cy="12" r="10" />',phone:'<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',"message-circle":'<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />',instagram:'<rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />',facebook:'<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" />',tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /> <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /> <path d="M15 18H9" /> <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /> <circle cx="17" cy="18" r="2" /> <circle cx="7" cy="18" r="2" />',shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />',"credit-card":'<rect width="20" height="14" x="2" y="5" rx="2" /> <line x1="2" x2="22" y1="10" y2="10" />',star:'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />',play:'<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />',"chevron-left":'<path d="m15 18-6-6 6-6" />',"chevron-right":'<path d="m9 18 6-6-6-6" />',"chevron-down":'<path d="m6 9 6 6 6-6" />',"chevron-up":'<path d="m18 15-6-6-6 6" />',x:'<path d="M18 6 6 18" /> <path d="m6 6 12 12" />',plus:'<path d="M5 12h14" /> <path d="M12 5v14" />',minus:'<path d="M5 12h14" />',"sliders-horizontal":'<path d="M10 5H3" /> <path d="M12 19H3" /> <path d="M14 3v4" /> <path d="M16 17v4" /> <path d="M21 12h-9" /> <path d="M21 19h-5" /> <path d="M21 5h-7" /> <path d="M8 10v4" /> <path d="M8 12H3" />',check:'<path d="M20 6 9 17l-5-5" />',"triangle-alert":'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />',info:'<circle cx="12" cy="12" r="10" /> <path d="M12 16v-4" /> <path d="M12 8h.01" />',house:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',"layout-grid":'<rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" />',bike:'<circle cx="18.5" cy="17.5" r="3.5" /> <circle cx="5.5" cy="17.5" r="3.5" /> <circle cx="15" cy="5" r="1" /> <path d="M12 17.5V14l-3-3 4-3 2 3h2" />',"trash-2":'<path d="M10 11v6" /> <path d="M14 11v6" /> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /> <path d="M3 6h18" /> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',"arrow-left":'<path d="m12 19-7-7 7-7" /> <path d="M19 12H5" />',"loader-circle":'<path d="M21 12a9 9 0 1 1-6.219-8.56" />',package:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path d="M12 22V12" /> <polyline points="3.29 7 12 12 20.71 7" /> <path d="m7.5 4.27 9 5.15" />',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />',mail:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /> <rect x="2" y="4" width="20" height="16" rx="2" />',pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />',image:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /> <circle cx="9" cy="9" r="2" /> <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',"log-out":'<path d="m16 17 5-5-5-5" /> <path d="M21 12H9" /> <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />',"circle-check":'<circle cx="12" cy="12" r="10" /> <path d="m9 12 2 2 4-4" />',"undo-2":'<path d="M9 14 4 9l5-5" /> <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />',"circle-alert":'<circle cx="12" cy="12" r="10" /> <line x1="12" x2="12" y1="8" y2="12" /> <line x1="12" x2="12.01" y1="16" y2="16" />',store:'<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" /> <path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" /> <path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" />',printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /> <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /> <rect x="6" y="14" width="12" height="8" rx="1" />',eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /> <circle cx="12" cy="12" r="3" />',whatsapp:'<path d="M7 19.5 4.5 21l.7-3A8 8 0 1 1 7 19.5Z"/><path d="M9 10c.2 1.6 1.8 3 3.6 3.2"/>',tiktok:'<path d="M14 6v8.2a3.2 3.2 0 1 1-2.2-3"/><path d="M14 6c.6 2 2.2 3.2 4 3.4"/>',pause:'<rect x="14" y="3" width="5" height="18" rx="1" /> <rect x="5" y="3" width="5" height="18" rx="1" />',"arrow-right":'<path d="M5 12h14" /> <path d="m12 5 7 7-7 7" />',sparkles:'<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /> <path d="M20 2v4" /> <path d="M22 4h-4" /> <circle cx="4" cy="20" r="2" />',"arrow-up":'<path d="m5 12 7-7 7 7" /> <path d="M12 19V5" />',"arrow-down":'<path d="M12 5v14" /> <path d="m19 12-7 7-7-7" />'},A_="http://www.w3.org/2000/svg";function J(n,e=24){const t=document.createElementNS(A_,"svg");t.setAttribute("viewBox","0 0 24 24"),t.setAttribute("width",String(e)),t.setAttribute("height",String(e)),t.setAttribute("fill","none"),t.setAttribute("stroke","currentColor"),t.setAttribute("stroke-width","2"),t.setAttribute("stroke-linecap","round"),t.setAttribute("stroke-linejoin","round"),t.setAttribute("aria-hidden","true");const i=T_[n]||"";return t.innerHTML=i,t}function sn(n){return new Promise(e=>{const t=c("div",{class:"ad-modal",role:"dialog","aria-modal":"true"}),i=c("div",{class:"ad-dialogo"}),s=c("h2",{id:"ad-modal-titulo"},[n.titulo]),r=c("p",{id:"ad-modal-cuerpo"},[n.cuerpo]);t.setAttribute("aria-labelledby","ad-modal-titulo"),t.setAttribute("aria-describedby","ad-modal-cuerpo");const o=c("div",{class:"fila",style:"justify-content:flex-end"}),a=c("button",{class:"btn sec",type:"button"},["Cancelar"]),l=c("button",{class:n.peligro?"ad-btn ad-btn--peligro":"btn",type:"button"},[n.confirmar]),d=h=>{u(),t.remove(),e(h)};a.addEventListener("click",()=>d(!1)),l.addEventListener("click",()=>d(!0)),o.append(a,l),i.append(s,r,o),t.append(i),document.body.append(t);const u=Ml(i,()=>d(!1));a.focus()})}function ne(n,e){document.querySelectorAll(".ad-toast").forEach(i=>i.remove());const t=c("div",{class:"ad-toast",role:"status"},[n]);if(e){const i=c("button",{class:"ad-toast-accion",type:"button"},[e.texto]);i.addEventListener("click",()=>{t.remove(),e.alHacer()}),t.append(i)}document.body.append(t),window.setTimeout(()=>t.remove(),e?8e3:5e3)}const ma=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,$r=n=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`,k_=$r('<path d="M6 6l12 12M18 6L6 18"/>'),P_=$r('<path d="M15 5l-7 7 7 7"/>'),N_=$r('<path d="M9 5l7 7-7 7"/>');let dn=null;function R_(n,e=0){var b,y;const t=n.filter(w=>w.src);if(!t.length)return;dn==null||dn.cerrar();const i=t.length>1,s=document.activeElement;let r=Math.min(Math.max(0,e),t.length-1);const o=document.createElement("div");o.className="visor",o.setAttribute("role","dialog"),o.setAttribute("aria-modal","true"),o.setAttribute("aria-label","Visor de fotos"),o.innerHTML=`<div class="visor__escena"><img class="visor__img" alt="" draggable="false"></div><button type="button" class="visor__btn visor__cerrar" aria-label="Cerrar">${k_}</button>`+(i?`<button type="button" class="visor__btn visor__flecha visor__flecha--ant" aria-label="Foto anterior">${P_}</button><button type="button" class="visor__btn visor__flecha visor__flecha--sig" aria-label="Foto siguiente">${N_}</button><div class="visor__contador" aria-live="polite"></div>`:"");const a=o.querySelector(".visor__escena"),l=o.querySelector(".visor__img"),d=o.querySelector(".visor__contador"),u=[...o.querySelectorAll("button")],h=(w,E=0)=>{r=(w+t.length)%t.length;const m=t[r];if(l.alt=m.alt||"Foto "+(r+1)+" de "+t.length,l.style.transform="",l.classList.remove("visor__img--der","visor__img--izq"),E&&!ma()&&(l.offsetWidth,l.classList.add(E>0?"visor__img--der":"visor__img--izq")),l.src=m.src,d&&(d.textContent=r+1+"/"+t.length),i)for(const _ of[r-1,r+1])new Image().src=t[(_+t.length)%t.length].src},p=document.documentElement,f=innerWidth-p.clientWidth;p.style.setProperty("--visor-barra",f+"px"),p.classList.add("visor-abierto");let g=!1;const C=()=>{if(g)return;g=!0,dn=null,document.removeEventListener("keydown",R,!0);const w=()=>{o.remove(),p.classList.remove("visor-abierto"),p.style.removeProperty("--visor-barra"),s&&document.contains(s)&&s.focus({preventScroll:!0})};if(ma())return w();o.classList.remove("visor--visible"),setTimeout(w,220)};dn={cerrar:C};function R(w){if(w.key==="Escape")C();else if(i&&w.key==="ArrowLeft")h(r-1,-1);else if(i&&w.key==="ArrowRight")h(r+1,1);else if(w.key==="Tab"){const E=u.indexOf(document.activeElement),m=w.shiftKey?E<=0?u.length-1:E-1:E===u.length-1?0:E+1;u[m].focus()}else return;w.preventDefault(),w.stopPropagation()}document.addEventListener("keydown",R,!0),o.querySelector(".visor__cerrar").addEventListener("click",C),(b=o.querySelector(".visor__flecha--ant"))==null||b.addEventListener("click",()=>h(r-1,-1)),(y=o.querySelector(".visor__flecha--sig"))==null||y.addEventListener("click",()=>h(r+1,1)),o.addEventListener("click",w=>{(w.target===o||w.target===a)&&C()});let U=0,B=0,k=0,O=!1;a.addEventListener("touchstart",w=>{w.touches.length===1&&(U=w.touches[0].clientX,B=w.touches[0].clientY,k=0,O=i,l.classList.add("visor__img--arrastra"))},{passive:!0}),a.addEventListener("touchmove",w=>{O&&(k=w.touches[0].clientX-U,Math.abs(k)>Math.abs(w.touches[0].clientY-B)&&(l.style.transform=`translateX(${k}px)`))},{passive:!0}),a.addEventListener("touchend",w=>{if(l.classList.remove("visor__img--arrastra"),!O)return;O=!1;const E=w.changedTouches[0].clientY-B;Math.abs(k)>50&&Math.abs(k)>Math.abs(E)*1.3?h(r+(k<0?1:-1),k<0?1:-1):l.style.transform=""},{passive:!0}),h(r),document.body.append(o),o.offsetWidth,o.classList.add("visor--visible"),o.querySelector(".visor__cerrar").focus({preventScroll:!0})}function zr(n,e){n.classList.add("visor-ampliable");const t=i=>{i.preventDefault(),i.stopPropagation();const{lista:s,inicio:r}=e();R_(s,r)};n.addEventListener("click",t),n.closest("a, button")||(n.tabIndex=0,n.setAttribute("role","button"),n.setAttribute("aria-label","Ampliar foto"),n.addEventListener("keydown",i=>{(i.key==="Enter"||i.key===" ")&&t(i)}))}const O_={completo:"Service completo",basico:"Service básico",presupuesto:"Presupuesto",frenos:"Frenos",transmision:"Transmisión",ruedas:"Ruedas",cubierta:"Cubierta",otro:"Otro"},x_=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],D_=(n="")=>O_[n]||n;function Ni(n=""){const e=/^(\d{4})-(\d{2})-(\d{2})$/.exec(n);return e?x_[new Date(Date.UTC(+e[1],+e[2]-1,+e[3])).getUTCDay()]+" "+e[3]+"/"+e[2]:n}function M_(n=""){let e=n.replace(/\D/g,"");return e.startsWith("549")?e:(e.startsWith("54")&&(e=e.slice(2)),e.startsWith("0")&&(e=e.slice(1)),e.length===7&&(e="223"+e),"549"+e)}function L_(n){return[n.nombre,n.apellido].map(e=>String(e||"").trim()).filter(Boolean).join(" ")}const gs=n=>n.fecha||n.dia||"",ga={pendiente:0,nuevo:1,aprobado:2,contactado:3,hecho:4,rechazado:5,cancelado:6},F_={pendiente:"Pendiente",nuevo:"Nuevo",aprobado:"Aprobado",contactado:"Contactado",hecho:"Hecho",rechazado:"Rechazado",cancelado:"Cancelado"},U_=(n="")=>/tarde/i.test(n)?"15:00":"09:30";function j_(n){const e=n.fecha?Ni(n.fecha)+(n.hora?" a las "+n.hora+" hs":""):Ni(n.dia)+(n.franja?" ("+n.franja.toLowerCase()+")":""),t="Hola "+(n.nombre||"")+", te escribimos de Punto Bici por tu turno "+n.id+" del "+e+".";return"https://wa.me/"+M_(n.telefono)+"?text="+encodeURIComponent(t)}function V_(n,e){const t=c("div",{class:"tu-lista"}),i=Object.values(n).filter(Boolean).sort((r,o)=>(ga[r.estado||"nuevo"]??9)-(ga[o.estado||"nuevo"]??9)||String(gs(r)).localeCompare(String(gs(o)))||(o.creado||0)-(r.creado||0)),s=i.filter(r=>r.estado==="pendiente"||!r.estado||r.estado==="nuevo").length;t.append(c("p",{class:"tu-resumen"},[s?s+(s===1?" turno por aprobar.":" turnos por aprobar."):"No hay turnos por aprobar."]));for(const r of i){const o=r.estado||"nuevo",a=c("div",{class:"card tu-card tu-"+o});a.append(c("div",{class:"tu-cabeza"},[c("strong",{},[r.id]),c("span",{class:"tu-estado"},[F_[o]||o])])),a.append(c("p",{class:"tu-cuando"},[D_(r.servicio)+" · "+(r.bici||"")+(r.marca?" "+r.marca:"")])),r.fecha&&a.append(c("p",{class:"tu-fecha"},["Confirmado: "+Ni(r.fecha)+(r.hora?" · "+r.hora+" hs":"")])),a.append(c("p",{class:"tu-pedido"},["Pidió: "+Ni(r.dia)+(r.franja?" · "+r.franja:"")])),a.append(c("p",{class:"tu-datos"},[(L_(r)||"Sin nombre")+(r.telefono?" · "+r.telefono:"")+(r.email?" · "+r.email:"")+(r.push?" · avisos en el navegador activos":"")])),r.comentario&&a.append(c("p",{class:"tu-nota"},["“"+r.comentario+"”"]));const l=c("div",{class:"tu-botones"}),d=c("form",{class:"tu-panel",hidden:!0}),u=c("input",{type:"date",required:"true",value:gs(r),"aria-label":"Día de la visita"}),h=c("input",{type:"time",required:"true",value:r.hora||U_(r.franja),"aria-label":"Hora de la visita"}),p=c("button",{class:"btn",type:"submit"},["Confirmar y avisar"]),f=c("button",{class:"btn sec",type:"button"},["Cancelar"]),g=c("p",{class:"tu-panel-t"},["Día y hora definitivos de la visita"]);d.append(g,c("div",{class:"tu-panel-f"},[c("label",{},["Día",u]),c("label",{},["Hora",h])]),c("div",{class:"tu-botones"},[p,f]));let C="aprobado";const R=(k,O)=>{C=k,p.textContent=O,d.hidden=!1,u.focus()};f.addEventListener("click",()=>{d.hidden=!0}),d.addEventListener("submit",async k=>{k.preventDefault(),!(!u.value||!h.value)&&(a.querySelectorAll("button").forEach(O=>O.setAttribute("disabled","true")),await e(r.id,C,{fecha:u.value,hora:h.value}))});const U=(k,O,b,y)=>{const w=c("button",{class:O,type:"button"},[k]);w.addEventListener("click",async()=>{y&&!confirm(y)||(l.querySelectorAll("button").forEach(E=>E.setAttribute("disabled","true")),await e(r.id,b))}),l.append(w)},B=(k,O,b,y)=>{const w=c("button",{class:O,type:"button"},[k]);w.addEventListener("click",()=>R(b,y)),l.append(w)};(o==="pendiente"||o==="nuevo")&&(B("Aprobar","btn","aprobado","Aprobar y avisar"),U("Rechazar","btn sec","rechazado","¿Rechazar el turno "+r.id+"? Le mandamos un email avisando.")),o==="nuevo"&&U("Marcar contactado","btn sec","contactado"),o==="aprobado"&&B("Cambiar día u hora","btn sec","reprogramar","Guardar y avisar"),(o==="aprobado"||o==="contactado")&&U("Marcar hecho","btn sec","hecho"),r.telefono&&l.append(c("a",{class:"btn sec tu-wa",href:j_(r),target:"_blank",rel:"noopener"},["WhatsApp"])),a.append(l,d),r.telefono&&a.append(c("p",{class:"tu-ayuda"},["WhatsApp abre el chat con un mensaje listo; lo mandás vos."])),t.append(a)}return t}function W_(n,e){const t=[];let i=n.get(e);const s=new Set;for(;i&&!s.has(i.id);)s.add(i.id),t.unshift(i),i=i.parentId?n.get(i.parentId):void 0;return t}function B_(n,e){const t=[];let i=e;const s=new Set;for(;i&&n[i]&&!s.has(i);)s.add(i),t.unshift(i),i=n[i].parentId;return t}function H_(n){return n.reduce((e,t)=>Math.max(e,Number(t.orden)||0),0)+1}function $_(n){const e={};return n.forEach((t,i)=>{e[t.id]=i+1}),e}function z_(n,e,t){const i=Object.values(e).filter(r=>r.parentId===n&&!r.archivado).length,s=t.filter(r=>r.catId===n||(r.catPath??[]).includes(n)).length;return i||s?{ok:!1,productos:s,hijas:i}:{ok:!0}}function q_(n){return n.replaceAll("/","__")}function Ll(n){const e=Object.values(n),t=new Map(e.map(s=>[s.id,s])),i={};for(const s of e){const r=W_(t,s.id);i[s.id]={...s,profundidad:r.length,ruta:r.map(o=>o.slug).join("/")}}return i}const G_={pendiente_pago:["cancelado"],pagado:["preparando","cancelado","reembolsado"],pagado_revisar_stock:["preparando","cancelado","reembolsado"],pagado_revisar_monto:["preparando","cancelado","reembolsado"],preparando:["listo","cancelado"],listo:["entregado","cancelado"],entregado:[],cancelado:[],reembolsado:[]},K_={pendiente_pago:"Pendiente de pago",pagado:"Para preparar",pagado_revisar_stock:"Revisar stock",pagado_revisar_monto:"Revisar monto",preparando:"Preparando",listo:"Listo",entregado:"Entregado",cancelado:"Cancelado",reembolsado:"Reembolsado"};function _a(n){return K_[n]||n}function Y_(n){return n==="pagado"||n==="pagado_revisar_stock"||n==="pagado_revisar_monto"?"preparando":n==="preparando"?"listo":n==="listo"?"entregado":null}function J_(n){const e=G_[n]??[],t=Y_(n),i=e.filter(s=>s!==t);return t?[t,...i]:i}function Q_(n,e){return n&&(e==null||!Number.isInteger(e)||e<1||e>24)?"Poné la cantidad de cuotas (de 1 a 24) o apagá la opción.":null}function X_(n,e=Date.now()){return n.archivada||n.activa===!1||n.desde&&e<n.desde||n.hasta&&e>n.hasta||n.tipo==="porcentaje"&&!(n.valor>0&&n.valor<100)||n.tipo==="precio_fijo"&&!(n.valor>0)?!1:n.tipo==="porcentaje"||n.tipo==="precio_fijo"||n.tipo==="combo"}function Z_(n,e){var r,o;const t=((r=n.alcance)==null?void 0:r.productos)??[],i=((o=n.alcance)==null?void 0:o.categorias)??[];if(t.includes(e.id))return!0;const s=e.catPath??[];return i.some(a=>a===e.catId||s.includes(a))}function ev(n,e){return e.tipo==="porcentaje"?Math.max(1,Math.round(n*(1-e.valor/100))):e.tipo==="precio_fijo"||e.tipo==="combo"&&e.valor>0&&e.valor<n?Math.round(e.valor):n}function qr(n,e,t=Date.now()){const i=n.precio,s=e.filter(l=>X_(l,t)&&Z_(l,n));let r=null,o=i;for(const l of s){const d=Math.min(i,ev(i,l));(d<o||d===o&&d<i&&(l.prioridad??0)>((r==null?void 0:r.prioridad)??0))&&(o=d,r=l)}o===i&&(r=s.filter(l=>l.tipo==="combo").sort((l,d)=>(d.prioridad??0)-(l.prioridad??0))[0]??null);const a=i>0&&o<i?Math.round((1-o/i)*100):0;return{lista:i,precio:o,promo:r,porcentaje:a}}function tv(n){var e;return n.promo&&n.precio<n.lista?"oferta":((e=n.promo)==null?void 0:e.tipo)==="combo"?"combo":null}function Ri(n){return n.normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ")}function nv(n){const e=Ri(n);return e?e.split(" "):[]}function iv(n){const e=[];for(const[t,i]of Object.entries(n??{})){const s=[Ri(t),...(i??[]).map(Ri)].filter(Boolean);s.length&&e.push([...new Set(s)])}return e}function sv(n,e){const t=new Set([n]);for(const i of e)i.includes(n)&&i.forEach(s=>t.add(s));return[...t]}function rv(n,e,t,i=[],s=Date.now()){const r=iv(t),o={};for(const a of n){if(a.visible===!1)continue;const l=e[a.catId],d=(a.catPath??[]).map(g=>{var C;return(C=e[g])==null?void 0:C.nombre}).filter(Boolean),u=[a.nombre,a.marca??"",a.codigo??"",...a.palabras??[],...d].join(" "),h=nv(u),p=new Set;for(const g of h)sv(g,r).forEach(C=>p.add(C));const f=qr(a,i,s).precio;o[a.id]={id:a.id,slug:a.slug,nombre:a.nombre,nombreNorm:Ri(a.nombre),tokens:[...p],marca:a.marca??"",codigo:a.codigo??"",catPath:a.catPath??[],catNombre:(l==null?void 0:l.nombre)??d[d.length-1]??"",keys:[...p].join(" "),visible:!0,precio:f,stock:ov(a)}}return o}function ov(n){return n.variantes&&Object.keys(n.variantes).length?Object.values(n.variantes).reduce((e,t)=>e+(t.stock||0),0):n.stock||0}const Fl={mini:"f_auto,q_auto,c_limit,w_400",grande:"f_auto,q_auto,c_limit,w_900",zoom:"f_auto,q_auto,c_limit,w_1200",borrosa:"f_auto,q_auto,c_limit,w_32,e_blur:1000"};function av(n){return typeof n=="string"&&n.startsWith("https://res.cloudinary.com/")&&n.includes("/image/upload/")}function cv(n,e="mini"){const t="/image/upload/",i=n.indexOf(t);if(i<0)return n;const r=n.slice(i+t.length).split("/");for(;r.length>1&&(r[0].includes("_")||r[0].includes(",")||/^v\d+$/.test(r[0]))&&!/^v\d+$/.test(r[0]);)r.shift();return`${n.slice(0,i+t.length)}${Fl[e]}/${r.join("/")}`}function Te(n){const e=n.tamano??"mini";if(av(n.url))return cv(n.url,e);if(n.publicId&&n.cloud){const t=n.publicId.replace(/^\//,"");return`https://res.cloudinary.com/${n.cloud}/image/upload/${Fl[e]}/${t}`}return n.url&&n.url.startsWith("https://")&&!n.url.includes("data:")?n.url:""}const va={cloudName:"w8tmvcpi",uploadPreset:"Puntobici"};function Ul(n,e={}){const t=i=>typeof i=="string"?i.trim():"";return{cloudName:t(n==null?void 0:n.cloudName)||t(e.cloudName)||va.cloudName,uploadPreset:t(n==null?void 0:n.uploadPreset)||t(e.uploadPreset)||va.uploadPreset}}function jl(n){const e=[];return(!(n!=null&&n.cloudName)||!Vl(n.cloudName))&&e.push("cloudName"),(!(n!=null&&n.uploadPreset)||!Wl(n.uploadPreset))&&e.push("uploadPreset"),e}function Vl(n){return/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(n.trim())}function Wl(n){return/^[A-Za-z0-9_-]{1,100}$/.test(n.trim())}const Bl="Para subir fotos o videos desde la compu o el celular, primero cargá el «Cloud name» y el «Upload preset (sin firmar)» de Cloudinary en Datos del negocio → Fotos y videos. Mientras tanto podés pegar un enlace.";function lv(n){const e=n.tipo??"image",t={upload_preset:n.uploadPreset.trim()};return n.carpeta&&(t.folder=n.carpeta),{url:`https://api.cloudinary.com/v1_1/${encodeURIComponent(n.cloudName.trim())}/${e}/upload`,campos:t}}function dv(n,e){const t=(e||"").toLowerCase();return t.includes("preset")&&(t.includes("not found")||t.includes("unknown"))?"Cloudinary no encuentra ese «Upload preset». Revisá el nombre en Datos del negocio → Fotos y videos.":t.includes("unsigned")||t.includes("whitelisted")||t.includes("must be")?"El «Upload preset» tiene que ser «Unsigned» (sin firmar). Cambialo en Cloudinary → Settings → Upload.":t.includes("too large")||t.includes("file size")?"El archivo es muy pesado para Cloudinary. Probá con uno más liviano.":n===401||n===404?"Cloudinary no reconoce la cuenta. Revisá el «Cloud name» en Datos del negocio → Fotos y videos.":"Cloudinary rechazó el archivo"+(e?": "+e:".")}const uv=/\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i;function Gr(n){return typeof n=="string"&&n.startsWith("https://res.cloudinary.com/")&&n.includes("/video/upload/")}function Hl(n){return typeof n!="string"||!n.startsWith("https://")||n.includes("data:")?!1:Gr(n)||uv.test(n)}function hv(n){if(typeof n!="string")return!1;const e=n.trim();if(!e.startsWith("https://")||e.includes("data:")||/\s/.test(e))return!1;try{return!!new URL(e).hostname}catch{return!1}}function $l(n){const e="/video/upload/",t=n.indexOf(e);if(t<0)return null;const i=n.slice(t+e.length).split("/");for(;i.length>1&&!/^v\d+$/.test(i[0])&&(i[0].includes("_")||i[0].includes(","));)i.shift();return{base:n.slice(0,t+e.length),resto:i.join("/")}}function zl(n,e=1280){if(Gr(n.url)){const t=$l(n.url);if(t)return`${t.base}q_auto,c_limit,w_${e}/${t.resto}`}return n.publicId&&n.cloud?`https://res.cloudinary.com/${n.cloud}/video/upload/q_auto,c_limit,w_${e}/${n.publicId.replace(/^\//,"")}.mp4`:Hl(n.url)?n.url:""}function pv(n,e=900){if(n.poster&&n.poster.startsWith("https://"))return n.poster;let t="",i="";if(Gr(n.url)){const r=$l(n.url);if(!r)return"";t=r.base,i=r.resto}else if(n.publicId&&n.cloud)t=`https://res.cloudinary.com/${n.cloud}/video/upload/`,i=n.publicId.replace(/^\//,"");else return"";const s=i.replace(/\.[a-z0-9]{2,5}$/i,"");return`${t}so_0,f_jpg,q_auto,c_limit,w_${e}/${s}.jpg`}function ql(n){return n?(Array.isArray(n)?n:Object.values(n)).filter(t=>t!=null&&typeof t=="object"):[]}function Gl(n){return ql(n).map((e,t)=>({f:e,i:t})).sort((e,t)=>(e.f.orden??e.i)-(t.f.orden??t.i)||e.i-t.i).map(({f:e},t)=>({...e,orden:t}))}function _s(n,e,t){const i=[...n];if(e<0||e>=i.length)return i;const s=Math.max(0,Math.min(i.length-1,t));if(s===e)return i;const[r]=i.splice(e,1);return i.splice(s,0,r),i}function ba(n,e){return n.filter((t,i)=>i!==e)}function fv(n){return ql(n==null?void 0:n.videos).filter(e=>typeof e.url=="string"&&e.url.startsWith("https://")).map((e,t)=>({v:e,i:t})).sort((e,t)=>(e.v.orden??e.i)-(t.v.orden??t.i)||e.i-t.i).map(({v:e},t)=>({...e,orden:t}))}function Kl(n){const e=(n.type||"").toLowerCase(),t=(n.name||"").toLowerCase();return e.startsWith("video/")||/\.(mp4|webm|mov|m4v)$/.test(t)?"video":e.startsWith("image/")||/\.(svg|png|jpe?g|webp|avif|gif|heic|heif|bmp|ico)$/.test(t)?"image":null}function mv(n){const e=(n.type||"").toLowerCase(),t=(n.name||"").toLowerCase();return e.includes("svg")||t.endsWith(".svg")||e==="image/gif"||t.endsWith(".gif")?!1:/^image\/(jpeg|png|webp|bmp)$/.test(e)}const Zn=/^#[0-9A-Fa-f]{6}$/,gv=[{id:"punto-bici",nombre:"Punto Bici",colorPrincipal:"#D00A0A",colorFondo:"#FFFFFF",colorTexto:"#1A1A1A",colorOscuro:"#0D0D0D"},{id:"bosque",nombre:"Bosque",colorPrincipal:"#1F7A4D",colorFondo:"#F7F8F3",colorTexto:"#16241C",colorOscuro:"#12301F"},{id:"oceano",nombre:"Océano",colorPrincipal:"#1D5FA8",colorFondo:"#F5F8FC",colorTexto:"#13233A",colorOscuro:"#0E2240"},{id:"energia",nombre:"Energía",colorPrincipal:"#C2410C",colorFondo:"#FFF8F1",colorTexto:"#2A1A10",colorOscuro:"#231510"},{id:"violeta",nombre:"Violeta",colorPrincipal:"#6D28D9",colorFondo:"#FAF7FF",colorTexto:"#1E1530",colorOscuro:"#1B1033"},{id:"grafito",nombre:"Grafito",colorPrincipal:"#111827",colorFondo:"#F4F4F5",colorTexto:"#18181B",colorOscuro:"#27272A"}],Bs=[{id:"inter",nombre:"Moderna",pila:"Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif"},{id:"sistema",nombre:"Del celular",pila:"system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif"},{id:"redondeada",nombre:"Redondeada",pila:"ui-rounded,'SF Pro Rounded','Nunito','Varela Round','Arial Rounded MT Bold',system-ui,sans-serif"},{id:"editorial",nombre:"Editorial",pila:"ui-serif,Georgia,'Times New Roman',serif"},{id:"geometrica",nombre:"Geométrica",pila:"'Avenir Next',Avenir,'Century Gothic',Futura,Montserrat,system-ui,sans-serif"},{id:"deportiva",nombre:"Deportiva",pila:"'Barlow Semi Condensed','Arial Narrow',system-ui,sans-serif",soloTitulos:!0,cursiva:!0}],Hs={compacto:{nombre:"Compacto",escala:.92},normal:{nombre:"Normal",escala:1},grande:{nombre:"Grande",escala:1.12}},ya={colorPrincipal:"#D00A0A",colorFondo:"#FFFFFF",colorTexto:"#1A1A1A",colorOscuro:"#0D0D0D",fuente:"inter",fuenteTitulos:"deportiva",tamano:"normal"};function $s(n){return[0,1,2].map(e=>parseInt(n.slice(1+e*2,3+e*2),16))}function _v(n){return"#"+n.map(e=>Math.max(0,Math.min(255,Math.round(e))).toString(16).padStart(2,"0")).join("").toUpperCase()}function ei(n,e,t){const i=$s(n),s=$s(e);return _v(i.map((r,o)=>r+(s[o]-r)*t))}function Ea(n){const e=r=>{const o=r/255;return o<=.03928?o/12.92:((o+.055)/1.055)**2.4},[t,i,s]=$s(n);return .2126*e(t)+.7152*e(i)+.0722*e(s)}function zs(n,e){const[t,i]=[Ea(n),Ea(e)].sort((s,r)=>r-s);return(t+.05)/(i+.05)}function vv(n){return zs("#FFFFFF",n)>=zs("#1A1A1A",n)?"#FFFFFF":"#1A1A1A"}function wa(n){return Bs.find(e=>e.id===n)}function bv(n){const e={};if(!n)return e;n.colorPrincipal&&Zn.test(n.colorPrincipal)&&(e["--pb-rojo"]=n.colorPrincipal,e["--pb-rojo-hover"]=ei(n.colorPrincipal,"#000000",.18),e["--pb-rojo-activo"]=ei(n.colorPrincipal,"#000000",.3),e["--pb-rojo-tinte"]=ei(n.colorPrincipal,"#FFFFFF",.9),e["--pb-sobre-rojo"]=vv(n.colorPrincipal)),n.colorFondo&&Zn.test(n.colorFondo)&&(e["--pb-fondo"]=n.colorFondo),n.colorTexto&&Zn.test(n.colorTexto)&&(e["--pb-tinta"]=n.colorTexto),n.colorOscuro&&Zn.test(n.colorOscuro)&&(e["--pb-negro"]=n.colorOscuro,e["--pb-carbon"]=ei(n.colorOscuro,"#FFFFFF",.08));const t=wa(n.fuente);t&&!t.soloTitulos&&(e["--fuente-texto"]=t.pila);const i=wa(n.fuenteTitulos);return i&&(e["--fuente-titulo"]=i.pila,e["--titulo-estilo"]=i.cursiva?"italic":"normal"),n.tamano&&Hs[n.tamano]&&(e["--pb-escala"]=String(Hs[n.tamano].escala)),e}function Yl(n){return n.normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)}function V(n=""){return String(n).replace(/^\/+|\/+$/g,"")}const M={titular:120,subtitulo:240,boton:40,href:300,url:1e3,punto:80,chip:40,puntos:6,chips:8,items:12,tituloItem:80,subtituloItem:140,insignia:30,descripcion:280,id:40},un=["#D00A0A","#0D0D0D","#B97300","#0B7A3B","#1D5FA8"],Jl={heroVideo:{activo:!0,videoUrl:"",posterUrl:"",titular:"Tu bici, lista para rodar",subtitulo:"Taller, repuestos y accesorios en Neuquén 2176 (Colón y Neuquén), Mar del Plata. Comprá online y retirá gratis en el local.",botonTexto:"Ver repuestos",botonHref:"/productos",puntosClave:["5,0★ en Google · 181 reseñas","Service completo $39.000","Neuquén 2176 · Mar del Plata"],chips:[{etiqueta:"Repuestos",href:"/categoria/repuestos"},{etiqueta:"Accesorios",href:"/categoria/accesorios"},{etiqueta:"Bicicletas",href:"/categoria/bicicletas"},{etiqueta:"Ofertas",href:"/ofertas"},{etiqueta:"Service",href:"/servicios/turno?servicio=completo"}]},galeriaHorizontal:{activo:!0,titulo:"Lo que más sale del taller",subtitulo:"Deslizá y mirá los repuestos y accesorios que elegimos para tu bici.",items:[]},tarjetasApiladas:{activo:!0,titulo:"Todo para tu bici, en un solo lugar",subtitulo:"Service, ofertas, retiro en el local y asesoramiento de verdad.",items:[{id:"service",insignia:"Taller",titulo:"Service completo $39.000",descripcion:"Limpieza, ajuste de cambios y frenos, centrado de ruedas y lubricación. Mano de obra; los repuestos van aparte. Presupuesto sin cargo.",botonTexto:"Pedir turno",href:"/servicios/turno?servicio=completo",acento:"#D00A0A"},{id:"ofertas",insignia:"Ofertas",titulo:"Ofertas en repuestos",descripcion:"Cubiertas, cámaras, frenos y transmisión con precios especiales. Mirá las promociones vigentes antes de que se terminen.",botonTexto:"Ver ofertas",href:"/ofertas",acento:"#0D0D0D"},{id:"retiro",insignia:"Gratis",titulo:"Retiro en el local",descripcion:"Comprá online y retirá sin costo en Neuquén 2176 (Colón y Neuquén), Mar del Plata. Te avisamos cuando está listo.",botonTexto:"Cómo llegar",href:"/contacto",acento:"#B97300"},{id:"whatsapp",insignia:"Asesoramiento",titulo:"Te asesoramos por WhatsApp",descripcion:"¿No sabés qué repuesto le va a tu bici? Mandanos una foto o el modelo y te decimos qué necesitás y cómo se coloca.",botonTexto:"Escribinos",href:"/contacto",acento:"#0B7A3B"}]},carritoElastico:{activo:!0}},Ye=n=>!!n&&typeof n=="object"&&!Array.isArray(n);function Oi(n){return Array.isArray(n)?n.filter(e=>e!=null):Ye(n)?Object.keys(n).sort((e,t)=>Number(e)-Number(t)||e.localeCompare(t)).map(e=>n[e]).filter(e=>e!=null):[]}function le(n,e){return typeof n=="string"?n.trim().slice(0,e):""}function xi(n){const e=le(n,M.url+1);return!e||e.length>M.url||!e.startsWith("https://")||e.includes("data:")||/[\s<>"]/.test(e)?"":e}function We(n){const e=le(n,M.href+1);return!e||e.length>M.href||/[\s<>"]/.test(e)?"":e.startsWith("/")&&!e.startsWith("//")||e.startsWith("https://")?e:""}function yv(n){const e=le(n,9);return/^#[0-9a-fA-F]{6}$/.test(e)?e.toUpperCase():""}function Ql(n,e){return le(n,M.id).replace(/[^A-Za-z0-9_-]/g,"")||e}let vs=0;function Ia(n="i"){return vs=(vs+1)%1e3,(n+Date.now().toString(36)+vs.toString(36)).slice(0,M.id)}const Xi=(n,e)=>typeof n=="boolean"?n:e,Zi=Jl;function Ev(n,e=!1){const t=Zi.heroVideo;if(!Ye(n))return structuredClone(t);const i=o=>Object.prototype.hasOwnProperty.call(n,o),s=i("puntosClave")||e?Oi(n.puntosClave).map(o=>le(o,M.punto)).filter(Boolean).slice(0,M.puntos):[...t.puntosClave??[]],r=i("chips")||e?Oi(n.chips).map(o=>Ye(o)?{etiqueta:le(o.etiqueta,M.chip),href:We(o.href)}:null).filter(o=>!!(o&&o.etiqueta&&o.href)).slice(0,M.chips):structuredClone(t.chips??[]);return{activo:Xi(n.activo,t.activo),videoUrl:xi(n.videoUrl),posterUrl:xi(n.posterUrl),titular:i("titular")?le(n.titular,M.titular):t.titular,subtitulo:i("subtitulo")?le(n.subtitulo,M.subtitulo):t.subtitulo,botonTexto:i("botonTexto")?le(n.botonTexto,M.boton):t.botonTexto,botonHref:i("botonHref")?We(n.botonHref):t.botonHref,puntosClave:s,chips:r}}function wv(n){const e=Zi.galeriaHorizontal;if(!Ye(n))return structuredClone(e);const t=r=>Object.prototype.hasOwnProperty.call(n,r),i=new Set,s=Oi(n.items).map((r,o)=>{if(!Ye(r))return null;const a=xi(r.imagenUrl);if(!a)return null;let l=Ql(r.id,"g"+o);for(;i.has(l);)l=l+"x";i.add(l);const d={id:l,imagenUrl:a,titulo:le(r.titulo,M.tituloItem)},u=le(r.subtitulo,M.subtituloItem),h=We(r.href);return u&&(d.subtitulo=u),h&&(d.href=h),d}).filter(r=>!!r).slice(0,M.items);return{activo:Xi(n.activo,e.activo),titulo:t("titulo")?le(n.titulo,M.titular):e.titulo,subtitulo:t("subtitulo")?le(n.subtitulo,M.subtitulo):e.subtitulo,items:s}}function Iv(n,e=!1){const t=Zi.tarjetasApiladas;if(!Ye(n))return structuredClone(t);const i=o=>Object.prototype.hasOwnProperty.call(n,o),s=new Set,r=i("items")||e?Oi(n.items).map((o,a)=>{if(!Ye(o))return null;const l=le(o.titulo,M.tituloItem);if(!l)return null;let d=Ql(o.id,"t"+a);for(;s.has(d);)d=d+"x";s.add(d);const u={id:d,titulo:l,descripcion:le(o.descripcion,M.descripcion)},h=le(o.insignia,M.insignia),p=xi(o.imagenUrl),f=le(o.botonTexto,M.boton),g=We(o.href),C=yv(o.acento);return h&&(u.insignia=h),p&&(u.imagenUrl=p),f&&(u.botonTexto=f),g&&(u.href=g),C&&(u.acento=C),u}).filter(o=>!!o).slice(0,M.items):structuredClone(t.items??[]);return{activo:Xi(n.activo,t.activo),titulo:i("titulo")?le(n.titulo,M.titular):t.titulo,subtitulo:i("subtitulo")?le(n.subtitulo,M.subtitulo):t.subtitulo,items:r}}function qs(n){const e=Ye(n)?n:{},t=Ye(e.carritoElastico)?e.carritoElastico:{},i=typeof e.actualizado=="number",s={heroVideo:Ev(e.heroVideo,i),galeriaHorizontal:wv(e.galeriaHorizontal),tarjetasApiladas:Iv(e.tarjetasApiladas,i),carritoElastico:{activo:Xi(t.activo,Zi.carritoElastico.activo)}};return typeof e.actualizado=="number"&&Number.isFinite(e.actualizado)&&(s.actualizado=e.actualizado),s}function Cv(n,e=Date.now()){const t=qs(JSON.parse(JSON.stringify(n))),i=s=>{const r={};for(const[o,a]of Object.entries(s))a!=null&&(typeof a=="string"&&a===""&&!["titular","subtitulo","titulo","botonTexto","botonHref","descripcion"].includes(o)||(r[o]=a));return r};return{heroVideo:i({...t.heroVideo}),galeriaHorizontal:i({...t.galeriaHorizontal,items:(t.galeriaHorizontal.items??[]).map(s=>i({...s}))}),tarjetasApiladas:i({...t.tarjetasApiladas,items:(t.tarjetasApiladas.items??[]).map(s=>i({...s}))}),carritoElastico:{activo:t.carritoElastico.activo},actualizado:e}}function Sv(n,e,t){return{...n,[e]:{...n[e],activo:t}}}function Ze(n,e,t){const i=[...n];if(e<0||e>=i.length||t<0||t>=i.length||e===t)return i;const[s]=i.splice(e,1);return i.splice(t,0,s),i}function ti(n,e){return n.filter((t,i)=>i!==e)}const Tv={apiKey:"AIzaSyA_USvfSXAqZf7hQhJCon0WulnrrINB7cI",authDomain:"the-pic-c437e.firebaseapp.com",databaseURL:"https://the-pic-c437e-default-rtdb.firebaseio.com",projectId:"the-pic-c437e",messagingSenderId:"750954597180",appId:"1:750954597180:web:d7b67c6b60f4d3bb17ec39"},Xl=Ua(Tv),Kt=lf(Xl),W=E_(Xl),Di=document.getElementById("app");let ae=null,hn=null,Rt=null;Yh(Kt,async n=>{if(ae=n,!n)return Ca();if((await _e(j(W,V(`admins/${n.uid}`)))).val()!==!0)return await ar(Kt),Ca("sin-permiso",n.uid);ee()});function Ca(n="",e=""){ge(Di);const t=c("form",{class:"card login"});t.append(c("p",{class:"ad-marca"},["PUNTO BICI"])),t.append(c("h1",{},["Ingresar al panel"]));const i=c("p",{role:"alert"});if(n==="sin-permiso"){i.textContent="Esta cuenta no tiene permiso para administrar la tienda.";const a=c("details");a.append(c("summary",{},["Detalle técnico"])),a.append(c("p",{},[`Falta admins/${e} = true.`])),t.append(i,a)}else n&&(i.textContent=n,t.append(i));const s=c("input",{name:"email",type:"email",autocomplete:"username",required:"true"}),r=c("input",{name:"pass",type:"password",autocomplete:"current-password",required:"true"});t.append(c("label",{class:"campo"},[c("span",{},["Email"]),s])),t.append(c("label",{class:"campo"},[c("span",{},["Contraseña"]),r])),t.append(c("button",{class:"btn",type:"submit"},["Ingresar"]));const o=c("button",{class:"btn sec",type:"button"},["Olvidé mi contraseña"]);o.addEventListener("click",async()=>{if(!s.value){i.textContent="Escribí tu email para mandarte el enlace.",i.parentElement||t.prepend(i);return}await zh(Kt,s.value),i.removeAttribute("role"),i.textContent="Si el email está registrado, te mandamos un correo para cambiar la contraseña.",i.parentElement||t.prepend(i)}),t.append(o),t.append(c("p",{},["¿No tenés acceso? Pedilo a quien administra la tienda."])),t.addEventListener("submit",async a=>{a.preventDefault();try{await qh(Kt,s.value,r.value)}catch{i.setAttribute("role","alert"),i.textContent="Email o contraseña incorrectos. Revisalos y probá de nuevo.",i.parentElement||t.prepend(i)}}),Di.append(c("div",{class:"login-wrap"},[t]))}function Ut(n){return`${"https://punto-bici-mp-api.punto-bici.workers.dev".replace(/\/$/,"")}${n}`}function G(n,e,t="text",i=""){return c("label",{class:"campo"},[c("span",{},[n]),c("input",{name:e,type:t,value:i})])}async function Zl(){const[n,e,t,i,s,r,o,a,l,d,u,h,p]=await Promise.all([_e(j(W,V("config"))),_e(j(W,V("categorias"))),_e(j(W,V("catalogo"))),_e(j(W,V("promociones"))),_e(j(W,V("banners"))),_e(j(W,V("pedidos"))),_e(j(W,V("turnos"))),_e(j(W,V("avisos"))),_e(j(W,V("arrepentimientos"))),_e(j(W,V("metrics/visitas"))),_e(j(W,V("metrics/dias"))),_e(j(W,V("customers"))),_e(j(W,V("redirecciones")))]);return{config:n.val()||{},categorias:e.val()||{},catalogo:t.val()||{},promociones:i.val()||{},banners:s.val()||{},pedidos:r.val()||{},turnos:o.val()||{},avisos:a.val()||{},arrepentimientos:l.val()||{},visitas:d.val()||{},dias:u.val()||{},customers:h.val()||{},redirecciones:p.val()||{}}}const Kr=[["",[["/","Inicio","house"]]],["Ventas",[["/pedidos","Pedidos","package"],["/turnos","Turnos y avisos","wrench"]]],["Catálogo",[["/productos","Productos","bike"],["/categorias","Categorías","layout-grid"],["/promociones","Promociones","tag"]]],["Tienda",[["/diseno","Diseño y marca","sliders-horizontal"],["/portada","Portada y textos","image"],["/animaciones","Animaciones","sparkles"],["/banners","Publicidad","star"],["/contenido","Datos del negocio","store"],["/mercadopago","Mercado Pago","credit-card"]]]],Av=Object.fromEntries(Kr.flatMap(([,n])=>n.map(([e,t])=>[e,t])));function Yr(n){history.pushState({},"",Dl(n)),ee()}function Le(n,e,t={}){const i=c("a",{href:n,...t},e);return i.addEventListener("click",s=>{s.preventDefault(),Yr(n)}),i}function ed(){return"https://punto-bici.pages.dev/".replace(/\/?$/,"/")}function kv(){const n=c("div",{class:"ad-modal",role:"dialog","aria-modal":"true","aria-labelledby":"hoja-titulo"}),e=c("div",{class:"ad-dialogo ad-hoja"}),t=()=>{o(),n.remove()};e.append(c("h2",{id:"hoja-titulo"},["Todas las secciones"]));const i=c("div",{class:"hoja-grid"});for(const[,a]of Kr)for(const[l,d,u]of a){const h=c("a",{href:l,class:"hoja-item"},[J(u,22),d]);h.addEventListener("click",p=>{p.preventDefault(),t(),Yr(l)}),i.append(h)}i.append(c("a",{href:ed(),class:"hoja-item",target:"_blank",rel:"noopener"},[J("eye",22),"Ver tienda"]));const s=c("button",{class:"hoja-item",type:"button"},[J("log-out",22),"Salir"]);s.addEventListener("click",()=>{t(),ar(Kt)}),i.append(s);const r=c("button",{class:"btn sec",type:"button",style:"width:100%;margin-top:12px"},["Cerrar"]);r.addEventListener("click",t),e.append(i,r),n.append(e),n.addEventListener("click",a=>{a.target===n&&t()}),document.body.append(n);const o=Ml(e,t);r.focus()}function Pv(){if(document.querySelector(".ad-nav"))return;ge(Di);const n=c("nav",{class:"ad-nav sobre-oscuro","aria-label":"Principal"});n.append(c("p",{class:"ad-marca"},["PUNTO BICI",c("small",{},["Panel"])]));for(const[o,a]of Kr){o&&n.append(c("div",{class:"ad-rotulo"},[o.toUpperCase()]));for(const[l,d,u]of a)n.append(Le(l,[J(u,18),d]))}const e=c("button",{class:"ad-salir",type:"button"},["Salir"]);e.addEventListener("click",()=>ar(Kt)),n.append(e);const t=c("header",{class:"ad-header"});t.append(c("strong",{},["Punto Bici"])),t.append(c("a",{href:ed(),target:"_blank",rel:"noopener","aria-label":"Ver tienda (se abre en una pestaña nueva)"},[J("eye",18),"Ver tienda"]));const i=c("main",{id:"contenido",class:"ad-contenido"}),s=c("nav",{class:"ad-bottom","aria-label":"Secciones"});for(const[o,a,l]of[["/","Inicio","house"],["/productos","Productos","bike"],["/pedidos","Pedidos","package"],["/diseno","Diseño","sliders-horizontal"]])s.append(Le(o,[J(l,22),c("span",{},[a])]));const r=c("button",{type:"button","aria-haspopup":"dialog"},[J("menu",22),c("span",{},["Más"])]);r.addEventListener("click",kv),s.append(r),Di.append(c("div",{class:"ad-app"},[n,c("div",{class:"ad-main"},[t,i])]),s)}function Ie(n,e){Pv(),document.querySelectorAll(".ad-nav a, .ad-bottom a").forEach(o=>{const a=o.getAttribute("href")||"";(a==="/"?n==="/":n===a||n.startsWith(a+"/"))?o.setAttribute("aria-current","page"):o.removeAttribute("aria-current")});const t=document.getElementById("contenido");ge(t);const i="/"+(n.split("/").filter(Boolean)[0]||""),s=Av[i]||"Inicio";if(document.title=s+" · Panel Punto Bici",n!=="/"){const o=c("nav",{class:"ad-migas","aria-label":"Miguitas"});o.append(c("ol",{},[c("li",{},[Le("/",["Inicio"])]),c("li",{"aria-current":"page"},[s])])),t.append(o)}t.append(e),window.scrollTo(0,0);const r=t.querySelector("h1");r instanceof HTMLElement&&S_(r)}function td(){let n=C_(location.pathname);return n.endsWith("/index.html")&&(n=n.slice(0,-11)),n.length>1&&n.endsWith("/")&&(n=n.slice(0,-1)),n||"/"}async function ee(){const n=td();let e;try{e=await Zl(),Mn=e.config.cloudinary}catch{const t=c("div",{class:"card estado-vacio"});t.append(c("h1",{},["No pudimos cargar el panel"])),t.append(c("p",{},["Revisá la conexión a internet y probá de nuevo."]));const i=c("button",{class:"btn",type:"button"},["Reintentar"]);return i.addEventListener("click",()=>void ee()),t.append(i),Ie(n,t)}if(n.startsWith("/productos"))return Ie(n,await Dv(e));if(n.startsWith("/categorias"))return Ie(n,jv(e));if(n.startsWith("/promociones"))return Ie(n,Vv(e));if(n.startsWith("/banners"))return Ie(n,Wv(e));if(n.startsWith("/contenido"))return Ie(n,Hv(e));if(n.startsWith("/diseno"))return Ie(n,$v(e));if(n.startsWith("/portada"))return Ie(n,zv(e));if(n.startsWith("/animaciones"))return Ie(n,Yv(e));if(n.startsWith("/mercadopago"))return Ie(n,Rv());if(n.startsWith("/pedidos"))return Ie(n,Gv(e));if(n.startsWith("/turnos"))return Ie(n,Kv(e));Ie(n,Nv(e))}window.addEventListener("popstate",()=>{ae&&ee()});function Nv(n){const e=c("div",{class:"inicio"}),t=Object.values(n.visitas).reduce((b,y)=>b+Number(y||0),0),i=Object.values(n.pedidos),s=i.filter(b=>["pagado","preparando","listo","entregado","pagado_revisar_stock"].includes(b.estado)),r=s.reduce((b,y)=>b+(y.total||0),0),o=new Set(s.map(b=>{var y;return(y=b.cliente)==null?void 0:y.email}).filter(Boolean)),a=i.filter(b=>b.estado==="pagado"||b.estado==="pagado_revisar_stock").length,l=Object.values(n.turnos).filter(b=>!b.estado||b.estado==="nuevo"||b.estado==="pendiente").length,d=Object.values(n.catalogo).filter(b=>b.visible!==!1&&Number(b.stock)<=0).length;e.append(c("h1",{},["¿Qué querés hacer hoy?"])),e.append(c("p",{class:"ad-ayuda"},["Tocá una tarjeta y te guiamos paso a paso. Nada cambia en la tienda hasta que toques «Guardar»."]));const u=new URLSearchParams(location.search);if(u.get("mp")){const b=u.get("motivo")||"",y={state:"El permiso venció o ya se usó. Empezá de nuevo con «Conectar con Mercado Pago».",token:"Mercado Pago no nos devolvió la autorización. Probá de nuevo.",guardar:"Mercado Pago autorizó la cuenta, pero no pudimos guardar la conexión. Probá de nuevo.",config:"Falta configurar la integración con Mercado Pago en el servidor.",cancelado:"Cancelaste la autorización en Mercado Pago. Podés intentarlo de nuevo cuando quieras."};u.get("mp")==="conectado"?ne("Mercado Pago quedó conectado. La tienda ya puede cobrar."):e.append(c("p",{class:"aviso",role:"alert"},[y[b]||"No se pudo conectar Mercado Pago. Probá de nuevo desde esta pantalla."])),history.replaceState({},"",location.pathname),e.append(nd())}const h=[["/productos/nuevo","Subir un producto","Foto, nombre y precio en 3 pasos.","plus","destacada"],["/productos","Editar productos y stock",d?d+" sin stock":"Precios, stock y fotos.","bike"],["/diseno","Cambiar diseño y marca","Logo, colores y tipo de letra.","sliders-horizontal"],["/portada","Editar portada y textos","Lo primero que ve quien entra.","image"],["/pedidos","Ver pedidos",a?a+" para preparar":"Ventas y envíos.","package"],["/categorias","Categorías","El menú de la tienda.","layout-grid"],["/promociones","Promociones","Ofertas y combos.","tag"],["/turnos","Turnos de service",l?l+" por aprobar":"Pedidos de service.","wrench"],["/mercadopago","Mercado Pago","Conectá la cuenta para cobrar.","credit-card"]],p=c("div",{class:"acciones"});for(const[b,y,w,E,m]of h)p.append(Le(b,[c("span",{class:"accion-ico","aria-hidden":"true"},[J(E,26)]),c("strong",{},[y]),c("small",{},[w])],{class:"accion"+(m?" accion--"+m:"")}));e.append(p),e.append(c("h2",{class:"ad-subtitulo"},["Cómo viene la tienda"]));const f=c("div",{class:"grid metricas"});for(const[b,y]of[[String(t),"Visitas"],[String(i.length),"Pedidos"],[String(o.size||Object.keys(n.customers).length),"Clientes"],["$"+r.toLocaleString("es-AR"),"Ingresos"]])f.append(c("article",{class:"card"},[c("div",{class:"num"},[b]),c("div",{},[y])]));e.append(f);const g=Object.entries(n.visitas).sort(([b],[y])=>b.localeCompare(y)).slice(-14),C=Math.max(1,...g.map(([,b])=>Number(b))),R=c("details",{class:"card"});R.append(c("summary",{},["Visitas por día"]));for(const[b,y]of g){const w=c("div",{class:"fila"});w.append(c("span",{style:"width:110px"},[b]));const E=c("div",{class:"bar",style:"flex:1"});E.append(c("i",{style:"width:"+Math.round(Number(y)/C*100)+"%"})),w.append(E,c("span",{},[String(y)])),R.append(w)}g.length||R.append(c("p",{},["Todavía no hay visitas registradas."])),e.append(R);const U=new Map;for(const b of s)for(const y of b.items??[])U.set(y.nombre,(U.get(y.nombre)||0)+y.cantidad);const B=[...U.entries()].sort((b,y)=>y[1]-b[1]).slice(0,5),k=c("details",{class:"card"});k.append(c("summary",{},["Productos más vendidos"])),B.length||k.append(c("p",{},["Cuando haya pagos aprobados, aparecen acá."]));for(const[b,y]of B)k.append(c("div",{},[b+" · "+y]));e.append(k);const O=c("button",{class:"btn sec",type:"button"},["Descargar copia de seguridad"]);return O.addEventListener("click",()=>{const b=new Blob([JSON.stringify({config:n.config,categorias:n.categorias,catalogo:n.catalogo,promociones:n.promociones,banners:n.banners},null,2)],{type:"application/json"}),y=document.createElement("a");y.href=URL.createObjectURL(b),y.download="punto-bici-backup.json",y.click()}),e.append(O),e}function Rv(){const n=c("div");return n.append(c("h1",{},["Mercado Pago"])),n.append(c("p",{class:"ad-ayuda"},["Con la cuenta conectada, el botón «Pagar con Mercado Pago» del carrito cobra directo a tu cuenta."])),n.append(nd()),n}function Ov(n){return/^https:\/\/auth\.mercadopago\.com(\.[a-z]{2})?\/authorization\?/.test(n)}function xv(n){const e=s=>s?new Date(s).toLocaleDateString("es-AR"):"",t=[n.nickname,n.email].filter(Boolean).join(" · "),i=["Conectado"];return n.userId&&i.push("cuenta "+n.userId),t&&i.push(t),n.conectadoEn&&i.push("desde "+e(n.conectadoEn)),n.vence&&i.push("el permiso se renueva solo (vence "+e(n.vence)+")"),n.liveMode===!1&&i.push("modo prueba"),i.join(" · ")}function nd(){const n=c("div",{class:"card"});n.append(c("h2",{},["Mercado Pago"]));const e=new URLSearchParams(location.search);e.get("mp")==="conectado"&&n.append(c("p",{},["La cuenta quedó conectada."])),e.get("mp")==="error"&&n.append(c("p",{class:"aviso"},["No se pudo conectar. Probá de nuevo desde este panel."]));const t=c("p",{},["Consultando la conexión…"]);n.append(t);const i=c("div",{class:"fila"}),s=c("button",{class:"btn",type:"button"},["Conectar con Mercado Pago"]),r=c("button",{class:"btn",type:"button"},["Reconectar"]),o=c("button",{class:"btn sec",type:"button"},["Desconectar"]);i.append(s,r,o),n.append(i);const a=c("p");n.append(a);const l=c("p",{class:"ad-ayuda"},["Al conectar, te llevamos a la página oficial de Mercado Pago: entrás con tu cuenta (DNI o email, contraseña y la verificación que te pida) y aceptás. La tienda nunca ve tu contraseña. Desconectar borra el permiso guardado acá; si además querés quitarle el acceso desde tu cuenta, entrá en Mercado Pago a Seguridad › Aplicaciones conectadas (",c("a",{href:"https://www.mercadopago.com.ar/ayuda/26873",target:"_blank",rel:"noopener noreferrer"},["cómo hacerlo"]),")."]);n.append(l),s.hidden=!0,r.hidden=!0,o.hidden=!0;const d=p=>{if(a.textContent=p.alerta||"",p.reconectar){t.textContent="Mercado Pago pidió volver a autorizar la cuenta. Hasta que lo hagas, la tienda no puede cobrar.",s.hidden=!0,o.hidden=!0,r.hidden=!1;return}if(!p.conectado){t.textContent="Todavía no conectaste Mercado Pago. Sin esto, la tienda no puede cobrar.",s.hidden=!1,r.hidden=!0,o.hidden=!0;return}t.textContent=xv(p),s.hidden=!0,r.hidden=!0,o.hidden=!1},u=async()=>{const p=await(ae==null?void 0:ae.getIdToken()),f=await fetch(Ut("/api/mp-conexion"),{headers:{Authorization:`Bearer ${p}`}}).catch(()=>null);if(!(f!=null&&f.ok)){t.textContent="No pudimos leer el estado de Mercado Pago.",s.hidden=!1;return}d(await f.json())},h=async p=>{p.disabled=!0;const f=await(ae==null?void 0:ae.getIdToken()),g=await fetch(Ut("/api/mp-oauth-start"),{method:"POST",headers:{Authorization:`Bearer ${f}`}}).catch(()=>null),C=await(g==null?void 0:g.json().catch(()=>({})));if(!(g!=null&&g.ok)||!(C!=null&&C.url)||!Ov(C.url)){t.textContent=(C==null?void 0:C.error)==="mp_no_configurado"?"Falta configurar la integración con Mercado Pago en el servidor.":"No se pudo iniciar la conexión.",p.disabled=!1;return}location.href=C.url};return s.addEventListener("click",()=>void h(s)),r.addEventListener("click",()=>void h(r)),o.addEventListener("click",async()=>{if(!await sn({titulo:"¿Desconectar Mercado Pago?",cuerpo:"La tienda va a dejar de cobrar: los clientes van a ver «Pagos no disponibles por el momento». Los carritos no se pierden y los pedidos ya pagados no cambian. Podés volver a conectar cuando quieras.",confirmar:"Desconectar",peligro:!0}))return;const f=await(ae==null?void 0:ae.getIdToken()),g=await fetch(Ut("/api/mp-desconectar"),{method:"POST",headers:{Authorization:`Bearer ${f}`}}).catch(()=>null);if(!(g!=null&&g.ok)){t.textContent="No se pudo desconectar.";return}await u()}),u(),n}function me(n){return c("p",{class:"ad-ayuda"},[n])}function K(n){const e=c("label",{class:"campo"},[c("span",{},[n.label]),n.input]);return n.ayuda&&e.append(c("small",{class:"campo-ayuda"},[n.ayuda])),n.zona&&(e.dataset.zona=n.zona),e}function te(n,e={}){const t=c("input",{type:"text",...e});return t.value=n,t}function Jr(n,e,t){let i=0;const s=c("ol",{class:"pasos"}),r=c("div",{class:"paso-panel"}),o=c("div",{class:"asis-nav"}),a=c("button",{class:"btn sec",type:"button"},["Atrás"]),l=c("button",{class:"btn",type:"button"},["Siguiente"]);o.append(a,l,t);const d=n.map((h,p)=>{const f=c("button",{type:"button"},[c("span",{class:"paso-num"},[String(p+1)]),c("span",{class:"paso-txt"},[h])]);return f.addEventListener("click",()=>u(p)),s.append(c("li",{},[f])),f}),u=h=>{i=Math.max(0,Math.min(n.length-1,h)),d.forEach((p,f)=>{f===i?p.setAttribute("aria-current","step"):p.removeAttribute("aria-current"),p.classList.toggle("hecho",f<i)}),ge(r),r.append(c("h2",{class:"paso-titulo"},["Paso "+(i+1)+" de "+n.length+" · "+n[i]])),e(i,r),a.hidden=i===0,l.hidden=i===n.length-1,t.classList.toggle("sec",i!==n.length-1)};return a.addEventListener("click",()=>u(i-1)),l.addEventListener("click",()=>{u(i+1),s.scrollIntoView({block:"nearest"})}),{ol:s,panel:r,nav:o,mostrar:u,actual:()=>i}}function Qr(n){const e=c("div",{class:"pv"});for(const[t,i]of Object.entries(bv(n)))e.style.setProperty(t,i);return e}function id(n,e,t){var l,d,u,h;const i=c("div",{class:"pv-logo"}),s=e==null?void 0:e.logoModo,r=t||(s==="texto"?"":Te({url:(l=s==="imagen"?e==null?void 0:e.logo:n.logo)==null?void 0:l.url,publicId:(d=s==="imagen"?e==null?void 0:e.logo:n.logo)==null?void 0:d.publicId,cloud:(u=n.cloudinary)==null?void 0:u.cloudName,tamano:"mini"}));if(r&&s!=="texto")return i.append(c("img",{src:r,alt:"Logo"})),i;const o={...n.logo??{},...(e==null?void 0:e.marca)??{}},a=c("strong",{},[o.linea1||((h=n.negocio)==null?void 0:h.nombre)||"Tu tienda"]);return o.acento&&a.append(c("span",{},[o.acento])),i.append(J("bike",22),c("div",{},[a,o.bajada?c("small",{},[o.bajada]):""])),i}const Gs=n=>"$"+Math.round(n||0).toLocaleString("es-AR");function sd(n,e,t,i=3){const s=qr(n,e),r=tv(s),o=c("article",{class:"pv-card"}),a=t?c("img",{src:t,alt:""}):null;a&&zr(a,()=>({lista:[{src:t}],inicio:0})),o.append(a??c("div",{class:"pv-sinfoto"},["Foto próximamente"])),r==="oferta"?o.append(c("span",{class:"pv-badge"},["-"+s.porcentaje+"%"])):(r==="combo"||n.combo)&&o.append(c("span",{class:"pv-badge"},["Combo"])),o.append(c("strong",{class:"pv-nombre"},[n.nombre||"Nombre del producto"])),n.dato&&o.append(c("small",{class:"pv-dato"},[n.dato]));const l=c("div",{class:"pv-precio"},[Gs(s.precio)]);return s.precio<s.lista&&l.append(c("s",{},[Gs(s.lista)])),o.append(l),n.stock>0&&n.stock<=i&&o.append(c("small",{class:"pv-ultimas"},["¡Últimas unidades!"])),n.stock<=0?o.append(c("small",{class:"pv-dato"},["Sin stock"]),c("span",{class:"pv-btn pv-btn--sec"},["Avisame cuando llegue"])):o.append(c("span",{class:"pv-btn"},["Agregar al carrito"])),o}let Mn;const rd={cloudName:void 0,uploadPreset:void 0},Mi=()=>Ul(Mn,rd),es=()=>jl(Mi()).length===0;function od(n){ge(n),n.append(Bl+" ",Le("/contenido",["Configurar ahora"],{class:"enlace-config"}))}function jt(n,e=!1,t="image/*,.svg"){const i=c("div",{class:"selector-img"}),s=c("input",{type:"file",accept:t,class:"sr",...e?{multiple:"true"}:{}}),r=c("label",{class:"btn"},[J("image",18),e?"Subir fotos desde el celular o la compu":"Subir imagen",s]),o=c("small",{class:"campo-error",role:"alert"});s.addEventListener("change",()=>{const u=[...s.files??[]];if(s.value="",!!u.length){if(!es())return od(o);ge(o);for(const h of u){if(Kl(h)!=="image"){o.textContent="«"+h.name+"» no es una imagen. Usá PNG, JPG, WebP, SVG o AVIF.";continue}const p=new FileReader;p.onload=()=>n({archivo:h,previa:String(p.result)}),p.readAsDataURL(h)}}});const a=te("",{inputmode:"url",placeholder:"https://res.cloudinary.com/…","aria-label":"Enlace de la imagen"}),l=c("button",{class:"btn sec",type:"button"},["Usar enlace"]);l.addEventListener("click",()=>{const u=a.value.trim();if(!hv(u)){o.textContent="Pegá un enlace que empiece con https:// (por ejemplo de Cloudinary: https://res.cloudinary.com/…). Si la foto está en tu celular, usá «Subir».";return}ge(o),a.value="",n({url:u})});const d=c("details",{class:"pegar-url"},[c("summary",{},["O pegar un enlace"]),c("div",{class:"fila"},[a,l])]);return i.append(r,d,o),i}function ad(n){const e=c("div",{class:"selector-img"}),t=c("input",{type:"file",accept:"video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v",class:"sr",multiple:"true"}),i=c("label",{class:"btn sec"},[J("play",18),"Subir videos (MP4, WebM o MOV)",t]),s=c("small",{class:"campo-error",role:"alert"});t.addEventListener("change",()=>{const l=[...t.files??[]];if(t.value="",!!l.length){if(!es())return od(s);ge(s);for(const d of l){if(Kl(d)!=="video"){s.textContent="«"+d.name+"» no es un video. Usá MP4, WebM o MOV.";continue}if(d.size>100*1024*1024){s.textContent="«"+d.name+"» pesa más de 100 MB. Recortalo o bajale la calidad y probá de nuevo.";continue}n({archivo:d,previa:URL.createObjectURL(d),titulo:d.name.replace(/\.[^.]+$/,"")})}}});const r=te("",{inputmode:"url",placeholder:"https://res.cloudinary.com/…/video/upload/… o .mp4","aria-label":"Enlace del video"}),o=c("button",{class:"btn sec",type:"button"},["Usar enlace"]);o.addEventListener("click",()=>{const l=r.value.trim();if(!Hl(l)){s.textContent="Pegá un enlace de video que empiece con https:// (de Cloudinary o terminado en .mp4, .webm o .mov).";return}ge(s),r.value="",n({url:l})});const a=c("details",{class:"pegar-url"},[c("summary",{},["O pegar un enlace de video"]),c("div",{class:"fila"},[r,o])]);return e.append(i,a,s),e}async function Dv(n){var a,l,d;const e=td().split("/")[2];if(e)return Mv(n,e==="nuevo"?null:e);const t=c("div");t.append(c("div",{class:"ad-titular"},[c("h1",{},["Productos"]),Le("/productos/nuevo",[J("plus",18),"Subir producto"],{class:"btn"})])),t.append(me("Cambiá el precio y tocá «Guardar», o sumá unidades con «+ Reponer». Para fotos y textos, tocá «Editar»."));const i=Object.values(n.catalogo).sort((u,h)=>(u.nombre||"").localeCompare(h.nombre||""));if(!i.length)return t.append(c("div",{class:"card estado-vacio"},[c("p",{},["Todavía no cargaste productos."]),Le("/productos/nuevo",["Subir el primero"],{class:"btn"})])),t;const s=te("",{type:"search",placeholder:"Buscar por nombre…","aria-label":"Buscar producto"});t.append(c("div",{class:"campo buscador"},[s]));const r=c("div",{class:"pl-lista"}),o=((a=n.config.stock)==null?void 0:a.umbralBajo)??3;for(const u of i){const h=c("article",{class:"pl-item"});h.dataset.nombre=(u.nombre||"").toLowerCase();const p=(l=u.fotos)==null?void 0:l[0],f=p?Te({url:p.url,publicId:p.publicId,cloud:(d=n.config.cloudinary)==null?void 0:d.cloudName,tamano:"mini"}):"",g=f?c("img",{class:"pl-foto",src:f,alt:"",width:"64",height:"64",loading:"lazy"}):null;g&&zr(g,()=>({lista:Gl(u.fotos).map(w=>{var E;return{src:Te({url:w.url,publicId:w.publicId,cloud:(E=n.config.cloudinary)==null?void 0:E.cloudName,tamano:"grande"}),alt:u.nombre}}),inicio:0})),h.append(g??c("div",{class:"pl-foto pl-sinfoto"},[J("image",22)]));const C=c("div",{class:"pl-info"});C.append(Le("/productos/"+u.id,[u.nombre],{class:"pl-nombre"}));const R=c("div",{class:"fila pl-badges"});R.append(c("span",{class:"ad-badge "+(u.visible===!1?"ad-badge--neutro":"ad-badge--exito")},[u.visible===!1?"Archivado":"En la tienda"])),u.stock<=0?R.append(c("span",{class:"ad-badge ad-badge--error"},["Sin stock"])):u.stock<=o?R.append(c("span",{class:"ad-badge ad-badge--aviso"},["Quedan "+u.stock])):R.append(c("span",{class:"ad-badge ad-badge--neutro"},[u.stock+" en stock"])),C.append(R);const U=te(String(u.precio),{inputmode:"numeric","aria-label":"Precio de "+u.nombre}),B=c("button",{class:"btn sec",type:"button"},["Guardar"]);B.addEventListener("click",async()=>{const w=Math.round(Number(U.value));if(!(w>0)){ne("Poné un precio mayor a 0.");return}const E=u.precio;await ie(j(W,V("catalogo/"+u.id)),{precio:w}),await Ce(),ne("Precio de «"+u.nombre+"» guardado.",{texto:"Deshacer",alHacer:async()=>{await ie(j(W,V("catalogo/"+u.id)),{precio:E}),await Ce(),ee()}})});const k=te("1",{inputmode:"numeric","aria-label":"Unidades a sumar de "+u.nombre,class:"pl-cant"}),O=c("button",{class:"btn sec",type:"button"},["+ Reponer"]);O.addEventListener("click",async()=>{const w=Math.round(Number(k.value));if(!Number.isInteger(w)||w<1||w>999){ne("Poné un número de 1 a 999.");return}const E=await(ae==null?void 0:ae.getIdToken());(await fetch(Ut("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+E},body:JSON.stringify({accion:"reponer",id:u.id,cantidad:w})})).ok?ne("Sumaste "+w+" unidades a «"+u.nombre+"»."):ne("No pudimos sumar el stock."),ee()});const b=c("button",{class:"btn sec",type:"button"},[u.visible===!1?"Volver a mostrar":"Archivar"]);b.addEventListener("click",async()=>{u.visible!==!1&&!await sn({titulo:"¿Archivar «"+u.nombre+"»?",cuerpo:"Deja de verse en la tienda y en la búsqueda. No se borra: lo podés volver a mostrar cuando quieras.",confirmar:"Archivar"})||(await ie(j(W,V("catalogo/"+u.id)),{visible:u.visible===!1,actualizado:Date.now()}),await Ce(),ne(u.visible===!1?"Volvió a la tienda.":"Producto archivado."),ee())});const y=c("div",{class:"pl-acciones"});y.append(c("div",{class:"pl-grupo"},[c("span",{},["Precio"]),U,B]),c("div",{class:"pl-grupo"},[c("span",{},["Stock"]),k,O]),c("div",{class:"pl-grupo"},[Le("/productos/"+u.id,[J("pencil",16),"Editar"],{class:"btn sec"}),b])),h.append(C,y),r.append(h)}return s.addEventListener("input",()=>{const u=s.value.trim().toLowerCase();r.querySelectorAll(".pl-item").forEach(h=>{h.hidden=!!u&&!(h.dataset.nombre||"").includes(u)})}),t.append(r),t}function Mv(n,e){var B;const t=e?n.catalogo[e]:null,i=c("div",{class:"asistente"});if(i.append(Le("/productos",[J("arrow-left",16),"Volver a productos"],{class:"ad-volver"})),e&&!t)return i.append(c("h1",{},["No encontramos ese producto"]),c("p",{},["Puede que lo hayan borrado. Volvé a la lista."])),i;const s=(t==null?void 0:t.id)||"pb"+Date.now().toString().slice(-8),r="of-"+s,o=n.promociones[r],a=Object.values(n.categorias).filter(k=>k.tipo!=="enlace"&&!k.archivado).sort((k,O)=>k.ruta.localeCompare(O.ruta)),l={nombre:(t==null?void 0:t.nombre)||"",catId:(t==null?void 0:t.catId)||((B=a[0])==null?void 0:B.id)||"",dato:(t==null?void 0:t.dato)||"",descripcionCorta:(t==null?void 0:t.descripcionCorta)||"",slug:(t==null?void 0:t.slug)||"",codigo:(t==null?void 0:t.codigo)||"",precio:(t==null?void 0:t.precio)??0,stock:(t==null?void 0:t.stock)??1,combo:!!(t!=null&&t.combo),visible:(t==null?void 0:t.visible)!==!1,destacado:!!(t!=null&&t.destacado),oferta:o&&o.activa&&!o.archivada&&o.tipo==="porcentaje"?o.valor:0,hasta:o!=null&&o.hasta?new Date(o.hasta-3*36e5).toISOString().slice(0,10):""};let d=Gl(t==null?void 0:t.fotos).map(k=>({publicId:k.publicId,url:k.url,alt:k.alt})),u=fv(t).map(k=>({publicId:k.publicId,url:k.url,titulo:k.titulo,poster:k.poster}));const h=(k,O="mini")=>{var b;return k?k.previa||Te({url:k.url,publicId:k.publicId,cloud:(b=n.config.cloudinary)==null?void 0:b.cloudName,tamano:O}):""};i.append(c("h1",{},[t?"Editar «"+t.nombre+"»":"Subir un producto nuevo"]));const p=c("aside",{class:"asis-previa","aria-label":"Vista previa"}),f=()=>{var E;ge(p),p.append(c("p",{class:"pv-rotulo"},[J("eye",16),"Así lo ve el cliente en el catálogo"]));const k=Qr(n.config.diseno),O={...t??{},id:s,nombre:l.nombre,dato:l.dato,precio:l.precio,stock:l.stock,combo:l.combo,catId:l.catId,catPath:(t==null?void 0:t.catPath)??[l.catId]},b=Object.values(n.promociones).filter(m=>m.id!==r);l.oferta>0&&b.push({id:r,nombre:"Oferta",tipo:"porcentaje",valor:l.oferta,alcance:{productos:[s]},activa:!0});const y=c("div",{class:"pv-sec"});y.append(sd(O,b,h(d[0]),((E=n.config.stock)==null?void 0:E.umbralBajo)??3)),k.append(y),p.append(k),l.visible||p.append(c("p",{class:"aviso"},["Está archivado: no se ve en la tienda."]));const w=qr(O,b);w.promo&&w.promo.id!==r&&p.append(c("p",{class:"ad-ayuda"},["También le aplica la promo «"+(w.promo.nombreVisible||w.promo.nombre)+"»."]))},g=c("p",{class:"campo-error",role:"alert"}),C=c("button",{class:"btn",type:"button"},[t?"Guardar cambios":"Publicar producto"]),R=Jr(["Fotos y videos","Nombre y categoría","Precio y stock"],(k,O)=>{if(k===0){O.append(me("La primera foto es la portada: se ve en la grilla del catálogo y en la búsqueda. Todas (y los videos) aparecen en la galería de la ficha del producto."));const b=c("div",{class:"fotos-lista"});let y=-1;const w=(I,v,T,A=!1)=>{const x=c("button",{class:"btn sec",type:"button","aria-label":I,title:I},[J(v,16)]);return A&&x.setAttribute("disabled","true"),x.addEventListener("click",T),x},E=()=>{ge(b),d.length||b.append(c("p",{class:"estado-vacio"},["Todavía no hay fotos. Sin foto, en la tienda se ve «Foto próximamente»."])),d.forEach((I,v)=>{const T=c("div",{class:"foto-item",draggable:"true"});T.addEventListener("dragstart",()=>y=v),T.addEventListener("dragover",N=>N.preventDefault()),T.addEventListener("drop",N=>{N.preventDefault(),!(y<0||y===v)&&(d=_s(d,y,v),y=-1,E(),f())});const A=c("img",{src:h(I),alt:"Foto "+(v+1)});zr(A,()=>({lista:d.map((N,se)=>({src:h(N,"grande"),alt:"Foto "+(se+1)})),inicio:v})),T.append(A),T.append(c("span",{class:"ad-badge "+(v===0?"ad-badge--info":"foto-num")},[v===0?"Portada":String(v+1)]));const x=N=>()=>{d=_s(d,v,N),E(),f()},D=c("div",{class:"fila"});D.append(w("Mover a la izquierda","chevron-left",x(v-1),v===0),w("Mover a la derecha","chevron-right",x(v+1),v===d.length-1));const P=c("button",{class:"btn sec",type:"button"},["Quitar"]);if(P.addEventListener("click",()=>{d=ba(d,v),E(),f()}),D.append(P),T.append(D),v>0){const N=c("button",{class:"btn sec",type:"button"},["Poner de portada"]);N.addEventListener("click",x(0)),T.append(N)}b.append(T)})};E(),O.append(b,jt(I=>{d.push(I),E(),f()},!0)),O.append(c("small",{class:"campo-ayuda"},["Podés elegir varias a la vez. Ordenalas con las flechas o arrastrándolas. Se suben a Cloudinary cuando tocás «"+C.textContent+"»."])),O.append(c("h3",{class:"sub-videos"},["Videos (opcional)"]));const m=c("div",{class:"fotos-lista"}),_=()=>{ge(m),u.length||m.append(c("p",{class:"estado-vacio"},["Sin videos. Se ven en la galería de la ficha, después de las fotos."])),u.forEach((I,v)=>{const T=c("div",{class:"foto-item"}),A=I.previa||zl({url:I.url,publicId:I.publicId,cloud:Mi().cloudName},480),x=I.previa?"":pv({url:I.url,publicId:I.publicId,cloud:Mi().cloudName,poster:I.poster},400);T.append(c("video",{src:A,...x?{poster:x}:{},muted:"true",playsinline:"true",preload:"metadata",controls:"true",class:"video-previa"})),T.append(c("small",{class:"video-nombre"},[I.titulo||"Video "+(v+1)]));const D=se=>()=>{u=_s(u,v,se),_()},P=c("div",{class:"fila"});P.append(w("Mover a la izquierda","chevron-left",D(v-1),v===0),w("Mover a la derecha","chevron-right",D(v+1),v===u.length-1));const N=c("button",{class:"btn sec",type:"button"},["Quitar"]);N.addEventListener("click",()=>{u=ba(u,v),_()}),P.append(N),T.append(P),m.append(T)})};_(),O.append(m,ad(I=>{u.push(I),_()}))}if(k===1){const b=te(l.nombre,{maxlength:"80",autocomplete:"off"});b.addEventListener("input",()=>{l.nombre=b.value,f()}),O.append(K({label:"Nombre",ayuda:"Se ve en la tarjeta, en la ficha y en la búsqueda. Ej: «Bicicleta MTB Rodado 29».",input:b}));const y=c("select");for(const I of a){const v=c("option",{value:I.id},[I.ruta.split("/").join(" › ")]);I.id===l.catId&&(v.selected=!0),y.append(v)}y.addEventListener("change",()=>{l.catId=y.value,f()}),O.append(K({label:"Categoría",ayuda:"La sección del menú donde aparece el producto.",input:y}));const w=te(l.dato,{maxlength:"80"});w.addEventListener("input",()=>{l.dato=w.value,f()}),O.append(K({label:"Dato corto (opcional)",ayuda:"Una línea chica debajo del nombre en la tarjeta. Ej: «21 cambios · frenos a disco».",input:w}));const E=c("textarea",{maxlength:"400",rows:"3"});E.value=l.descripcionCorta,E.addEventListener("input",()=>{l.descripcionCorta=E.value}),O.append(K({label:"Descripción corta",ayuda:"Se lee en la ficha del producto, cuando el cliente lo abre.",input:E}));const m=te(l.slug,{placeholder:"se arma sola desde el nombre"});m.addEventListener("input",()=>l.slug=m.value);const _=te(l.codigo);_.addEventListener("input",()=>l.codigo=_.value),O.append(c("details",{class:"avanzado"},[c("summary",{},["Opciones avanzadas"]),K({label:"Dirección web (slug)",input:m}),K({label:"Código interno",input:_})]))}if(k===2){const b=te(l.precio?String(l.precio):"",{inputmode:"numeric",placeholder:"Ej: 250000"});b.addEventListener("input",()=>{l.precio=Math.round(Number(b.value.replace(/\D/g,"")))||0,f()}),O.append(K({label:"Precio",ayuda:"El precio normal, sin descuento. Solo números.",input:b}));const y=te(l.oferta?String(l.oferta):"",{inputmode:"numeric",placeholder:"0 = sin oferta"});y.addEventListener("input",()=>{l.oferta=Math.max(0,Math.min(90,Math.round(Number(y.value))||0)),f()});const w=c("input",{type:"date",value:l.hasta});w.addEventListener("input",()=>l.hasta=w.value),O.append(c("div",{class:"fila-campos"},[K({label:"Oferta: % de descuento",ayuda:"En la tarjeta se ve el precio tachado y la etiqueta «-X%».",input:y}),K({label:"Oferta hasta (opcional)",input:w})]));const E=c("input",{type:"checkbox"});E.checked=l.combo,E.addEventListener("change",()=>{l.combo=E.checked,f()}),O.append(c("label",{class:"interruptor"},[E,c("span",{},["Es un combo ",c("small",{},["(muestra la etiqueta «Combo»)"])])]));const m=te(String(l.stock),{inputmode:"numeric"});m.addEventListener("input",()=>{l.stock=Math.max(0,Math.round(Number(m.value))||0),f()}),O.append(K({label:"Stock (unidades disponibles)",ayuda:"Con 0 se ve «Sin stock» y el botón «Avisame». Con pocas, «¡Últimas unidades!».",input:m}));const _=c("input",{type:"checkbox"});_.checked=l.visible,_.addEventListener("change",()=>{l.visible=_.checked,f()});const I=c("input",{type:"checkbox"});I.checked=l.destacado,I.addEventListener("change",()=>l.destacado=I.checked),O.append(c("label",{class:"interruptor"},[_,c("span",{},["Mostrar en la tienda"])]),c("label",{class:"interruptor"},[I,c("span",{},["Destacar en el inicio"])]))}O.append(g)},C);C.addEventListener("click",async()=>{const k=l.nombre.trim();if(k.length<2){R.mostrar(1),g.textContent="Falta el nombre del producto (mínimo 2 letras).";return}if(!(l.precio>0)){R.mostrar(2),g.textContent="Poné un precio mayor a 0.";return}C.disabled=!0,C.setAttribute("aria-busy","true");const O=C.textContent;C.textContent="Guardando…";try{const b=[];for(const I of d)if(I.archivo){C.textContent="Subiendo foto "+(b.length+1)+" de "+d.length+"…";const v=await Ln(I.archivo,"image",{carpeta:"punto-bici/productos"});b.push({publicId:v.publicId,url:v.url,alt:k,orden:b.length})}else b.push({publicId:I.publicId,url:I.url,alt:I.alt||k,orden:b.length});const y=[];for(const I of u)if(I.archivo){C.textContent="Subiendo video "+(y.length+1)+" de "+u.length+"…";const v=await Ln(I.archivo,"video",{carpeta:"punto-bici/videos"});y.push({url:v.url,publicId:v.publicId,titulo:I.titulo||k,orden:y.length})}else I.url&&y.push({url:I.url,publicId:I.publicId,poster:I.poster,titulo:I.titulo||k,orden:y.length});C.textContent="Guardando…";const w=[];let E=l.catId;const m=new Set;for(;E&&n.categorias[E]&&!m.has(E);)m.add(E),w.unshift(E),E=n.categorias[E].parentId;const _={...t??{id:s},id:s,nombre:k,slug:Yl(l.slug||k)||s,precio:l.precio,stock:l.stock,codigo:l.codigo,dato:l.dato,descripcionCorta:l.descripcionCorta,catId:l.catId,catPath:w,visible:l.visible,destacado:l.destacado,combo:l.combo,fotos:b,videos:y,actualizado:Date.now()};await Dn(j(W,V("catalogo/"+s)),JSON.parse(JSON.stringify(_))),t&&(t.descripcionCorta||"")!==l.descripcionCorta&&await ie(j(W,V("detalle/"+s)),{descripcion:l.descripcionCorta}),l.oferta>0?await Dn(j(W,V("promociones/"+r)),{id:r,nombre:("Oferta "+k).slice(0,80),tipo:"porcentaje",valor:l.oferta,hasta:l.hasta?Date.parse(l.hasta+"T23:59:00-03:00"):null,alcance:{productos:[s]},activa:!0,prioridad:2,archivada:!1,actualizado:Date.now()}):o!=null&&o.activa&&await ie(j(W,V("promociones/"+r)),{activa:!1,actualizado:Date.now()}),await Ce(),ne(t?"Cambios guardados. Ya se ven en la tienda.":"Producto publicado. Ya está en la tienda."),Yr("/productos")}catch(b){g.textContent=b instanceof Error?b.message:"No pudimos guardar. Probá de nuevo.",C.disabled=!1,C.removeAttribute("aria-busy"),C.textContent=O}});const U=c("div",{class:"asis-cuerpo"});return U.append(c("div",{class:"card asis-panel"},[R.ol,R.panel,R.nav]),p),i.append(U),R.mostrar(0),f(),i}async function Ln(n,e="image",t={}){var d;try{const u=await _e(j(W,V("config/cloudinary")));u.exists()&&(Mn=u.val())}catch{}const i=Mi();if(jl(i).length)throw new Error(Bl);const{url:s,campos:r}=lv({cloudName:i.cloudName,uploadPreset:i.uploadPreset,tipo:e,carpeta:t.carpeta}),o=new FormData;if(e==="image"&&t.comprimir!==!1&&mv(n)){const u=await Lv(n).catch(()=>n);o.set("file",u,u===n?n.name:"foto.webp")}else o.set("file",n,n.name);for(const[u,h]of Object.entries(r))o.set(u,h);let a;try{a=await fetch(s,{method:"POST",body:o})}catch{throw new Error("No pudimos conectar con Cloudinary. Revisá internet y probá de nuevo. No se guardó nada.")}const l=await a.json().catch(()=>({}));if(!a.ok||!l.secure_url||!l.public_id)throw new Error(dv(a.status,(d=l==null?void 0:l.error)==null?void 0:d.message));return{publicId:l.public_id,url:l.secure_url,cloudName:i.cloudName}}async function Lv(n){const e=await createImageBitmap(n),i=Math.min(1,1600/Math.max(e.width,e.height)),s=document.createElement("canvas");s.width=Math.max(1,Math.round(e.width*i)),s.height=Math.max(1,Math.round(e.height*i));const r=s.getContext("2d");return r.fillStyle="#fff",r.fillRect(0,0,s.width,s.height),r.drawImage(e,0,0,s.width,s.height),await new Promise(a=>s.toBlob(a,"image/webp",.8))||n}async function Ce(){const n=await Zl(),e=Ll(n.categorias),t=Object.values(n.catalogo).map(s=>{const r=[];let o=s.catId;const a=new Set;for(;o&&e[o]&&!a.has(o);)a.add(o),r.unshift(o),o=e[o].parentId;return{...s,catPath:r}}),i=rv(t,e,n.config.sinonimos,Object.values(n.promociones));await Dn(j(W,V("indiceBusqueda")),i),await ie(j(W,V("config")),{version:Date.now()})}function Fv(n,e){const t=new Set([e]);let i=!0;for(;i;){i=!1;for(const s of Object.values(n))s.parentId&&t.has(s.parentId)&&!t.has(s.id)&&(t.add(s.id),i=!0)}return t}function Uv(n,e){let t=0;const i=(s,r)=>{r>t&&(t=r);for(const o of Object.values(n))o.parentId===s&&!o.archivado&&i(o.id,r+1)};return i(e,0),t}function jv(n){const e=c("div");e.append(c("h1",{},["Categorías"])),e.append(c("p",{},["Máximo 3 niveles. Las vacías no se muestran en la tienda. No se archiva una rama con productos o hijos."]));const t=c("div"),i=(u,h)=>{const p=Object.values(n.categorias).filter(f=>(f.parentId||null)===u&&!f.archivado).sort((f,g)=>f.orden-g.orden);for(const f of p){const g=c("div",{class:"fila",style:`padding-left:${h*16}px`}),C=Object.values(n.catalogo).filter(b=>(b.catPath??[]).includes(f.id)||b.catId===f.id).length;g.append(c("strong",{},[f.nombreCorto||f.nombre])),g.append(c("span",{},[` /${f.ruta} · nivel ${f.profundidad} · ${f.tipo==="enlace"?"enlace":C+" productos"}`])),!C&&f.tipo!=="enlace"&&g.append(c("span",{class:"aviso"},["Sin productos (oculta en la tienda)"]));const R=c("button",{class:"btn sec",type:"button"},["Subir"]);R.addEventListener("click",()=>Sa(n,f,-1));const U=c("button",{class:"btn sec",type:"button"},["Bajar"]);U.addEventListener("click",()=>Sa(n,f,1));const B=c("button",{class:"btn sec",type:"button"},["Editar"]);B.addEventListener("click",()=>{hn=f.id,ee()});const k=c("button",{class:"btn sec",type:"button"},[f.visible===!1?"Mostrar":"Ocultar"]);k.addEventListener("click",async()=>{if(f.visible===!1){await ie(j(W,V(`categorias/${f.id}`)),{visible:!0,ocultarProductos:!1}),await Ce(),ee();return}const b=c("div",{class:"card",role:"group","aria-label":`Ocultar ${f.nombre}`});b.append(c("p",{},[`¿Cómo querés ocultar «${f.nombre}»?`])),b.append(c("p",{},["Solo ocultar del menú: la categoría deja de verse. Sus productos siguen en la tienda."])),b.append(c("p",{},["Ocultar también sus productos: dejan de verse en la tienda y en la búsqueda."]));const y=c("button",{class:"btn sec",type:"button"},["Solo ocultar del menú"]),w=c("button",{class:"btn sec",type:"button"},["Ocultar también sus productos"]);y.addEventListener("click",async()=>{await ie(j(W,V(`categorias/${f.id}`)),{visible:!1,ocultarProductos:!1}),await Ce(),ee()}),w.addEventListener("click",async()=>{await ie(j(W,V(`categorias/${f.id}`)),{visible:!1,ocultarProductos:!0}),await Ce(),ee()}),b.append(y,w),g.append(b)});const O=c("button",{class:"btn sec",type:"button"},["Archivar"]);O.addEventListener("click",async()=>{const b=z_(f.id,n.categorias,Object.values(n.catalogo));if(!b.ok){sn({titulo:`No se puede archivar «${f.nombre}»`,cuerpo:`Tiene ${b.productos} productos y ${b.hijas} subcategorías. Movelos antes de seguir.`,confirmar:"Entendido"});return}await ie(j(W,V(`categorias/${f.id}`)),{archivado:!0,visible:!1}),await Ce(),ee()}),g.append(R,U,B,k,O),t.append(g),h<2&&i(f.id,h+1)}};i(null,0),e.append(t);const s=hn?n.categorias[hn]:null,r=c("form",{class:"card"});r.append(c("h2",{},[s?`Editar ${s.nombre}`:"Nueva categoría"])),r.append(G("Nombre","nombre","text",(s==null?void 0:s.nombre)||"")),r.append(G("Slug (vacío = desde el nombre)","slug","text",(s==null?void 0:s.slug)||""));const o=c("select",{name:"parentId"}),a=c("option",{value:""},["Nivel superior"]);s!=null&&s.parentId||a.setAttribute("selected",""),o.append(a);const l=s?Uv(n.categorias,s.id):0,d=s?Fv(n.categorias,s.id):new Set;for(const u of Object.values(n.categorias).filter(h=>!h.archivado&&h.tipo!=="enlace")){if(d.has(u.id)||u.profundidad+1+l>3)continue;const h=c("option",{value:u.id},[u.ruta]);(s==null?void 0:s.parentId)===u.id&&h.setAttribute("selected",""),o.append(h)}if(r.append(c("label",{class:"campo"},[c("span",{},["Padre"]),o])),r.append(G("Ícono (nombre Lucide)","icono","text",(s==null?void 0:s.icono)||"bike")),r.append(c("button",{class:"btn",type:"submit"},[s?"Guardar cambios":"Guardar categoría"])),s){const u=c("button",{class:"btn sec",type:"button"},["Cancelar"]);u.addEventListener("click",()=>{hn=null,ee()}),r.append(u)}return r.addEventListener("submit",async u=>{u.preventDefault();const h=new FormData(r),p=String(h.get("nombre")||"").trim();if(p.length<2)return;const f=String(h.get("parentId")||"")||null,g=f?n.categorias[f]:null,C=g?g.profundidad+1:1;if(C+l>3){ne("El menú admite hasta 3 niveles. Para afinar (talle, rodado), usá un filtro.");return}const R=Yl(String(h.get("slug")||p)),U=(s==null?void 0:s.id)||R;if(!R||Object.values(n.categorias).some(m=>m.slug===R&&m.id!==U)){ne("Esa dirección ya la usa otra categoría. Probá con otra.");return}const B={...s??{},id:U,nombre:p,nombreCorto:s!=null&&s.nombreCorto&&s.nombreCorto!==s.nombre?s.nombreCorto:p,slug:R,parentId:f,ruta:g?`${g.ruta}/${R}`:R,orden:(s==null?void 0:s.orden)??H_(Object.values(n.categorias).filter(m=>(m.parentId||null)===f&&!m.archivado)),visible:(s==null?void 0:s.visible)!==!1,tipo:(s==null?void 0:s.tipo)==="enlace"?"enlace":"arbol",href:(s==null?void 0:s.tipo)==="enlace"?s.href:void 0,icono:String(h.get("icono")||""),filtros:(s==null?void 0:s.filtros)??[],profundidad:C,archivado:!1},k=(s==null?void 0:s.tipo)==="enlace"?{...n.categorias,[U]:{...s,nombre:B.nombre,nombreCorto:B.nombreCorto,visible:B.visible}}:{...n.categorias,[U]:B},O=Ll(k),b={};for(const[m,_]of Object.entries(O)){const I=n.categorias[m];(!I||I.ruta!==_.ruta||I.parentId!==_.parentId||I.nombre!==_.nombre||I.orden!==_.orden||I.profundidad!==_.profundidad||I.slug!==_.slug||I.visible!==_.visible||m===U)&&(b[m]=JSON.parse(JSON.stringify(_)))}Object.keys(b).length&&await ie(j(W,V("categorias")),b);const y={...n.redirecciones};let w=!1;for(const m of Object.values(n.categorias)){const _=O[m.id];_&&m.ruta&&_.ruta!==m.ruta&&(y[q_(m.ruta)]=`/categoria/${_.ruta}`,w=!0)}w&&await ie(j(W,V("redirecciones")),y);const E={};for(const m of Object.values(n.catalogo)){const _=B_(O,m.catId);JSON.stringify(_)!==JSON.stringify(m.catPath??[])&&(E[`${m.id}/catPath`]=_)}Object.keys(E).length&&await ie(j(W,V("catalogo")),E),hn=null,await Ce(),ee()}),e.append(r),e}async function Sa(n,e,t){const i=Object.values(n.categorias).filter(u=>(u.parentId||null)===(e.parentId||null)&&!u.archivado).sort((u,h)=>u.orden-h.orden),s=i.findIndex(u=>u.id===e.id),r=s+t;if(r<0||r>=i.length)return;i[s],i[r];const o=i.slice(),a=o[s];o[s]=o[r],o[r]=a;const l=$_(o),d={};for(const[u,h]of Object.entries(l))d[`${u}/orden`]=h;await ie(j(W,V("categorias")),d),await ie(j(W,V("config")),{version:Date.now()}),ee()}function Vv(n){var u,h;const e=c("div");e.append(c("h1",{},["Promociones"])),e.append(c("p",{},["Si dos promociones aplican al mismo producto, en la tienda queda la que deja el precio más bajo. No se acumulan."]));const t=c("table");for(const p of Object.values(n.promociones).filter(f=>!f.archivada)){const f=c("tr"),g=c("button",{class:"btn sec",type:"button"},["Editar"]);g.addEventListener("click",()=>{Rt=p.id,ee()});const C=c("button",{class:"btn sec",type:"button"},[p.activa?"Desactivar":"Activar"]);C.addEventListener("click",async()=>{await ie(j(W,V(`promociones/${p.id}`)),{activa:!p.activa,actualizado:Date.now()}),await Ce(),ee()});const R=c("button",{class:"btn sec",type:"button"},["Archivar"]);R.addEventListener("click",async()=>{await ie(j(W,V(`promociones/${p.id}`)),{archivada:!0,activa:!1,actualizado:Date.now()}),Rt===p.id&&(Rt=null),await Ce(),ee()}),f.append(c("td",{},[p.nombre]),c("td",{},[p.tipo]),c("td",{},[String(p.valor)]),c("td",{},[p.activa?"Activa":"Inactiva"]),c("td",{},[g,C,R])),t.append(f)}e.append(t);const i=Rt?n.promociones[Rt]:null,s=c("form",{class:"card"});s.append(c("h2",{},[i?`Editar ${i.nombre}`:"Nueva promoción"])),s.append(G("Nombre interno","nombre","text",(i==null?void 0:i.nombre)||"")),s.append(G("Nombre visible","nombreVisible","text",(i==null?void 0:i.nombreVisible)||""));const r=c("select",{name:"tipo"});for(const[p,f]of[["porcentaje","Porcentaje"],["precio_fijo","Precio fijo"],["combo","Combo"]]){const g=c("option",{value:p},[f]);((i==null?void 0:i.tipo)||"porcentaje")===p&&g.setAttribute("selected",""),r.append(g)}s.append(c("label",{class:"campo"},[c("span",{},["Tipo"]),r])),s.append(G("Valor (porcentaje o precio)","valor","number",i?String(i.valor):"10"));const o=i!=null&&i.hasta?new Date(i.hasta).toISOString().slice(0,10):"";s.append(G("Hasta (AAAA-MM-DD, vacío = sin fin)","hasta","text",o));const a=c("fieldset",{class:"card"});a.append(c("legend",{},["Categorías"]));for(const p of Object.values(n.categorias).filter(f=>!f.archivado&&f.tipo!=="enlace")){const f=c("input",{type:"checkbox",name:"categorias",value:p.id});f.checked=!!((u=i==null?void 0:i.alcance.categorias)!=null&&u.includes(p.id)),a.append(c("label",{},[f,` ${p.nombre}`]))}const l=c("fieldset",{class:"card"});l.append(c("legend",{},["Productos"]));for(const p of Object.values(n.catalogo)){const f=c("input",{type:"checkbox",name:"productos",value:p.id});f.checked=!!((h=i==null?void 0:i.alcance.productos)!=null&&h.includes(p.id)),l.append(c("label",{},[f,` ${p.nombre}`]))}s.append(a,l);const d=c("input",{type:"checkbox",name:"activa"});return d.checked=i?i.activa:!0,s.append(c("label",{},[d," Activa"])),s.append(c("button",{class:"btn",type:"submit"},[i?"Guardar cambios":"Guardar promoción"])),s.addEventListener("submit",async p=>{p.preventDefault();const f=new FormData(s),g=(i==null?void 0:i.id)||"promo"+Date.now().toString().slice(-6),C=String(f.get("hasta")||""),R={id:g,nombre:String(f.get("nombre")||"Promoción"),nombreVisible:String(f.get("nombreVisible")||""),tipo:String(f.get("tipo")),valor:Number(f.get("valor")||0),desde:(i==null?void 0:i.desde)??null,hasta:C?Date.parse(C+"T23:59:00-03:00"):null,alcance:{productos:f.getAll("productos").map(String),categorias:f.getAll("categorias").map(String)},activa:d.checked,prioridad:(i==null?void 0:i.prioridad)??1,archivada:!1,actualizado:Date.now()};await Dn(j(W,V(`promociones/${g}`)),R),Rt=null,await Ce(),ee()}),e.append(s),e}function Wv(n){const e=c("div");e.append(c("h1",{},["Publicidad"])),e.append(c("p",{},["Franjas, avisos del inicio o listados. La imagen se sube a Cloudinary cuando la cuenta esté lista."]));for(const s of Object.values(n.banners))e.append(c("div",{class:"card"},[`${s.titulo||""} · ${s.ubicacion} · ${s.activa?"activa":"inactiva"}`,c("div",{},[s.texto||""])]));const t=c("form",{class:"card"});t.append(G("Título","titulo")),t.append(G("Texto","texto")),t.append(G("Link interno o https","href","text","/"));const i=c("select",{name:"ubicacion"});for(const s of["barra","home","listado","popup"])i.append(c("option",{value:s},[s]));return t.append(c("label",{class:"campo"},[c("span",{},["Ubicación"]),i])),t.append(c("button",{class:"btn",type:"submit"},["Publicar"])),t.addEventListener("submit",async s=>{s.preventDefault();const r=new FormData(t),o="b"+Date.now().toString().slice(-6);await Dn(j(W,V(`banners/${o}`)),{id:o,titulo:String(r.get("titulo")||""),texto:String(r.get("texto")||""),href:String(r.get("href")||""),ubicacion:String(r.get("ubicacion")||"home"),activa:!0,orden:10}),await ie(j(W,V("config")),{version:Date.now()}),ee()}),e.append(t),e}function Bv(n){const e=n.cloudinary??{},t=c("form",{class:"card",id:"cloudinary"}),i=es();t.append(c("h2",{},["Fotos y videos (Cloudinary) ",c("span",{class:"ad-badge "+(i?"ad-badge--exito":"ad-badge--aviso")},[i?"Listo":"Falta configurar"])])),t.append(me("Las fotos (logo, portada, productos) y los videos se suben directo a tu cuenta de Cloudinary, sin servidor."));const s=Ul(e,rd);t.append(G("Cloud name","cloudName","text",s.cloudName)),t.append(G("Upload preset (sin firmar)","uploadPreset","text",s.uploadPreset)),t.append(c("small",{class:"campo-ayuda"},["Cómo crearlo: en Cloudinary, Settings → Upload → Upload presets → «Add upload preset», elegí «Signing mode: Unsigned», guardá y copiá su nombre acá."]));const r=c("p",{class:"campo-error",role:"alert"});return t.append(r,c("button",{class:"btn",type:"submit"},["Guardar Cloudinary"])),t.addEventListener("submit",async o=>{o.preventDefault();const a=new FormData(t),l=String(a.get("cloudName")||"").trim(),d=String(a.get("uploadPreset")||"").trim();if(!Vl(l)){r.textContent="El «Cloud name» tiene solo letras, números, guiones o guiones bajos (lo ves arriba a la izquierda en Cloudinary).";return}if(!Wl(d)){r.textContent="El «Upload preset» tiene solo letras, números, guiones o guiones bajos.";return}r.textContent="",await ie(j(W,V("config/cloudinary")),{cloudName:l,uploadPreset:d}),Mn={...Mn??{},cloudName:l,uploadPreset:d},ne("Cloudinary guardado. Ya podés subir fotos y videos."),ee()}),t}function Hv(n){var h,p,f,g,C,R,U,B,k,O,b,y,w,E,m,_,I,v,T,A,x,D;const e=c("div");e.append(c("h1",{},["Datos del negocio"])),e.append(me("Datos legales, ubicación, horarios, reseñas, medios de pago, taller y cuotas. El logo, los colores y los textos están en «Diseño y marca»; la portada y los avisos, en «Portada y textos»."));const t=n.config.negocio,i=n.config.horarios,s=c("div",{class:"card"});s.append(c("h2",{},["Pendiente de confirmar"]));const r=c("ul");r.append(c("li",{},["Envíos: hoy la tienda muestra solo «Retiro en el local». Más adelante se pueden sumar zonas y tarifas de envío (config → envio → zonas); con zonas cargadas vuelve a aparecer la opción de envío en el checkout."])),r.append(c("li",{},["Medios de pago: efectivo y transferencia figuran en la tienda, pendientes de confirmación final. Mercado Pago se conecta desde «Mercado Pago»; mientras no esté conectado, el checkout ofrece reservar por WhatsApp."])),r.append(c("li",{},["Políticas: falta cargar razón social y CUIT (abajo). Cambios y devoluciones: 30 días."])),r.append(c("li",{},[es()?"Fotos y videos: listo, se suben directo a Cloudinary.":"Fotos y videos: falta cargar el «Upload preset» de Cloudinary (abajo, en «Fotos y videos»). Mientras tanto se pueden pegar enlaces."])),s.append(r),e.append(s),e.append(Bv(n.config));const o=c("form",{class:"card"});o.append(c("h2",{},["Negocio"])),o.append(G("Nombre","nombre","text",t.nombre)),o.append(G("Dirección","direccion","text",t.direccion)),o.append(G("WhatsApp (549…)","whatsapp","text",t.whatsapp||"")),o.append(G("Teléfono","telefono","text",t.telefono||"")),o.append(G("Email","email","text",t.email||"")),o.append(G("Instagram (link)","ig","text",((h=t.redes)==null?void 0:h.ig)||"")),o.append(G("Link de Google Maps","mapaUrl","text",t.mapaUrl||"")),o.append(G("Mapa embebido (URL con output=embed)","mapaEmbed","text",t.mapaEmbed||"")),o.append(G("CUIT (pendiente)","cuit","text",t.cuit||"")),o.append(G("Razón social (pendiente)","razonSocial","text",t.razonSocial||"")),o.append(c("h2",{},["Horarios por día"])),o.append(c("p",{},["Formato 09:30. Cada día tiene su horario."]));const a=[["lun","Lunes",((p=i.dias)==null?void 0:p.lun)??i.lun_vie],["mar","Martes",((f=i.dias)==null?void 0:f.mar)??i.lun_vie],["mie","Miércoles",((g=i.dias)==null?void 0:g.mie)??i.lun_vie],["jue","Jueves",((C=i.dias)==null?void 0:C.jue)??i.lun_vie],["vie","Viernes",((R=i.dias)==null?void 0:R.vie)??i.lun_vie],["sab","Sábado",((U=i.dias)==null?void 0:U.sab)??i.sab],["dom","Domingo",((B=i.dias)==null?void 0:B.dom)??i.dom]];for(const[P,N,se]of a)o.append(c("div",{class:"fila-campos"},[G(N+" abre",P+"A","text",se.abre),G(N+" cierra",P+"C","text",se.cierra)]));o.append(c("h2",{},["Reseñas de Google"])),o.append(G("Puntaje (ej: 5)","resPuntaje","text",((k=n.config.resenas)==null?void 0:k.puntaje)!=null?String(n.config.resenas.puntaje):"")),o.append(G("Cantidad de reseñas","resCantidad","number",((O=n.config.resenas)==null?void 0:O.cantidad)!=null?String(n.config.resenas.cantidad):"")),o.append(G("Link a las reseñas","resUrl","text",((b=n.config.resenas)==null?void 0:b.url)||"")),o.append(c("h2",{},["Medios de pago y taller"])),o.append(G("Medios de pago (separados por coma)","medios","text",(((y=n.config.pagos)==null?void 0:y.medios)??[]).join(", ")));const l=(E=(w=n.config.servicios)==null?void 0:w.paquetes)==null?void 0:E.find(P=>P.id==="completo");o.append(G("Precio del service completo (mano de obra)","precioService","number",l!=null&&l.precioDesde?String(l.precioDesde):"")),o.append(c("h2",{},["Cuotas en la ficha"])),o.append(c("p",{},["Si lo activás, el producto dice «Hasta N cuotas…» con Mercado Pago. No se calcula el monto de cada cuota. El pago sigue siendo online."]));const d=c("input",{type:"checkbox",name:"cuotasActivo"});d.checked=!!((_=(m=n.config.pagos)==null?void 0:m.cuotas)!=null&&_.activo),o.append(c("label",{class:"campo"},[d," Mostrar la línea de cuotas"])),o.append(G("Cantidad de cuotas","cuotasCantidad","number",(v=(I=n.config.pagos)==null?void 0:I.cuotas)!=null&&v.cantidad?String((A=(T=n.config.pagos)==null?void 0:T.cuotas)==null?void 0:A.cantidad):""));const u=c("input",{type:"checkbox",name:"cuotasSin"});return u.checked=!!((D=(x=n.config.pagos)==null?void 0:x.cuotas)!=null&&D.sinInteres),o.append(c("label",{class:"campo"},[u," Sin interés"])),o.append(c("button",{class:"btn",type:"submit"},["Guardar contenido"])),o.addEventListener("submit",async P=>{P.preventDefault();const N=new FormData(o),se=N.get("cuotasActivo")==="on",Me=N.get("cuotasCantidad")===""||N.get("cuotasCantidad")==null?null:Math.round(Number(N.get("cuotasCantidad"))),Xr=Q_(se,Me);if(Xr){o.append(c("p",{role:"alert"},[Xr]));return}const Zr=(ke,Kn)=>{const io=String(N.get(ke)||"").trim();return/^\d{1,2}:\d{2}$/.test(io)?io.padStart(5,"0"):Kn},rn={};for(const[ke,,Kn]of a)rn[ke]={abre:Zr(ke+"A",Kn.abre),cierra:Zr(ke+"C",Kn.cierra)};const ts=Number(String(N.get("resPuntaje")||"").replace(",",".")),eo=Math.round(Number(N.get("resCantidad")||0)),cd=String(N.get("medios")||"").split(",").map(ke=>ke.trim()).filter(Boolean),to=Math.round(Number(N.get("precioService")||0)),no=n.config.servicios?{...n.config.servicios,paquetes:(n.config.servicios.paquetes??[]).map(ke=>ke.id==="completo"?{...ke,precioDesde:to>0?to:null}:ke)}:void 0;await ie(j(W,V("config")),{version:Date.now(),negocio:{...t,nombre:String(N.get("nombre")),direccion:String(N.get("direccion")),whatsapp:String(N.get("whatsapp")),telefono:String(N.get("telefono")),email:String(N.get("email")),cuit:String(N.get("cuit")),razonSocial:String(N.get("razonSocial")),legalesPendiente:!(String(N.get("cuit")).trim()&&String(N.get("razonSocial")).trim()),mapaUrl:String(N.get("mapaUrl")||""),mapaEmbed:String(N.get("mapaEmbed")||""),redes:{...t.redes??{},ig:String(N.get("ig")||"")}},horarios:{lun_vie:rn.vie,sab:rn.sab,dom:rn.dom,dias:rn},resenas:{...n.config.resenas??{},puntaje:ts>0&&ts<=5?ts:null,cantidad:eo>0?eo:null,url:String(N.get("resUrl")||"")},...no?{servicios:no}:{},pagos:{...n.config.pagos??{},medios:cd,cuotas:{activo:se,cantidad:se?Me:null,sinInteres:N.get("cuotasSin")==="on"}}}),ee()}),e.append(o),e}function $v(n){var C,R,U,B,k,O,b,y,w;const e=n.config,t={...ya,logoModo:(C=e.logo)!=null&&C.url||(R=e.logo)!=null&&R.publicId?"imagen":"texto",...e.diseno??{}};t.marca={linea1:((U=e.logo)==null?void 0:U.linea1)||"",acento:((B=e.logo)==null?void 0:B.acento)||"",bajada:((k=e.logo)==null?void 0:k.bajada)||"",...((O=e.diseno)==null?void 0:O.marca)??{}},!t.logo&&((b=e.logo)!=null&&b.url||(y=e.logo)!=null&&y.publicId)&&(t.logo={url:e.logo.url,publicId:e.logo.publicId,alt:e.logo.alt});let i=null,s=((w=e.negocio)==null?void 0:w.nombre)||"";const r={...e.textos??{}},o=c("div",{class:"asistente"});o.append(c("h1",{},["Diseño y marca"])),o.append(me("Elegí cómo se ve tu tienda. A la derecha (o abajo en el celular) ves el cambio al instante. Se publica cuando tocás «Guardar cambios»."));const a=c("aside",{class:"asis-previa","aria-label":"Vista previa"}),l=Object.values(n.catalogo).find(E=>{var m;return E.visible!==!1&&((m=E.fotos)==null?void 0:m.length)})||Object.values(n.catalogo)[0],d=()=>{var A,x,D,P,N,se;ge(a),a.append(c("p",{class:"pv-rotulo"},[J("eye",16),"Vista previa de la tienda"]));const E=Qr(t);(A=e.aviso)!=null&&A.activo&&e.aviso.texto&&E.append(c("div",{class:"pv-aviso"},[e.aviso.texto])),E.append(c("div",{class:"pv-head"},[id({...e,negocio:{...e.negocio,nombre:s}},t,i==null?void 0:i.previa),J("shopping-cart",20)]));const m=(x=e.hero)==null?void 0:x[0],_=c("div",{class:"pv-hero"}),I=m!=null&&m.imagen?Te({url:m.imagen.url,publicId:m.imagen.publicId,cloud:(D=e.cloudinary)==null?void 0:D.cloudName,tamano:"grande"}):"";I&&(_.style.backgroundImage='linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("'+I+'")'),_.append(c("h3",{},[(m==null?void 0:m.titulo)||"Título de la portada"])),m!=null&&m.subtitulo&&_.append(c("p",{},[m.subtitulo])),_.append(c("span",{class:"pv-btn"},[(m==null?void 0:m.boton)||"Ver productos"])),E.append(_);const v=c("div",{class:"pv-sec"});if(v.append(c("h4",{class:"pv-titulo"},[r.departamentos||"Departamentos"])),v.append(c("p",{class:"pv-texto"},["Así se lee el texto común de la tienda, con su tamaño y tipo de letra."])),l){const Me=(P=l.fotos)==null?void 0:P[0];v.append(sd(l,Object.values(n.promociones),Me?Te({url:Me.url,publicId:Me.publicId,cloud:(N=e.cloudinary)==null?void 0:N.cloudName,tamano:"mini"}):"",((se=e.stock)==null?void 0:se.umbralBajo)??3))}E.append(v),a.append(E),zs(t.colorTexto||"#1A1A1A",t.colorFondo||"#FFFFFF")<4.5&&a.append(c("p",{class:"aviso"},["Ojo: el texto se lee poco sobre ese fondo. Probá un texto más oscuro o un fondo más claro."]))},u=c("button",{class:"btn",type:"button"},["Guardar cambios"]),h=c("p",{class:"campo-error",role:"alert"}),p=Jr(["Logo","Colores","Letra","Textos"],(E,m)=>{var _;if(E===0){m.append(me("El logo va arriba a la izquierda en todas las páginas de la tienda."));const I=c("div",{class:"opciones",role:"radiogroup","aria-label":"Tipo de logo"});for(const[v,T]of[["texto","Usar texto"],["imagen","Usar una imagen"]]){const A=c("input",{type:"radio",name:"logoModo",value:v});A.checked=t.logoModo===v,A.addEventListener("change",()=>{t.logoModo=v,p.mostrar(0),d()}),I.append(c("label",{class:"opcion"},[A,c("span",{},[T])]))}if(m.append(I),t.logoModo==="imagen"){const v=(i==null?void 0:i.previa)||(t.logo?Te({url:t.logo.url,publicId:t.logo.publicId,cloud:(_=e.cloudinary)==null?void 0:_.cloudName,tamano:"mini"}):"");v&&m.append(c("div",{class:"logo-actual"},[c("img",{src:v,alt:"Logo actual"})])),m.append(jt(T=>{T.url?(t.logo={url:T.url,alt:s},i=null):i=T,p.mostrar(0),d()})),m.append(c("small",{class:"campo-ayuda"},["Sirve cualquier formato de imagen (PNG, JPG, WebP, SVG, AVIF…). Se ajusta solo a la barra, sin deformarse ni cortarse. Ideal: horizontal y con fondo transparente."]))}else{const v=t.marca;for(const[T,A,x]of[["linea1","Nombre en el logo","Ej: «PUNTO»"],["acento","Palabra en color","Va pegada y en el color principal. Ej: «BICI»"],["bajada","Bajada chica (opcional)","Una línea fina abajo. Ej: «MAR DEL PLATA»"]]){const D=te(v[T]||"",{maxlength:"30"});D.addEventListener("input",()=>{v[T]=D.value,d()}),m.append(K({label:A,ayuda:x,input:D}))}}}if(E===1){m.append(me("Elegí una combinación lista con un toque, o ajustá cada color a mano."));const I=c("div",{class:"paletas"});for(const v of gv){const T=c("button",{type:"button",class:"paleta","aria-pressed":String(t.paleta===v.id)},[c("span",{class:"paleta-muestras","aria-hidden":"true"},[v.colorOscuro,v.colorPrincipal,v.colorFondo].map(A=>c("i",{style:"background:"+A}))),v.nombre]);T.addEventListener("click",()=>{Object.assign(t,{paleta:v.id,colorPrincipal:v.colorPrincipal,colorFondo:v.colorFondo,colorTexto:v.colorTexto,colorOscuro:v.colorOscuro}),p.mostrar(1),d()}),I.append(T)}m.append(I);for(const[v,T,A]of[["colorPrincipal","Color principal","Botones «Agregar al carrito», ofertas y detalles."],["colorOscuro","Color de la barra de arriba","La cabecera con el logo y la barra de avisos."],["colorFondo","Color de fondo","El fondo de las páginas."],["colorTexto","Color del texto","Títulos y textos comunes."]]){const x=c("input",{type:"color",value:t[v]||"#000000"});x.addEventListener("input",()=>{t[v]=x.value.toUpperCase(),t.paleta="propia",d()}),m.append(K({label:T,ayuda:A,input:c("div",{class:"color-fila"},[x,c("code",{},[t[v]||""])])}))}}if(E===2){m.append(me("Todas son fáciles de leer en el celular. Tocá una y mirá la vista previa."));const I=(T,A,x)=>{const D=c("fieldset",{class:"opciones"});D.append(c("legend",{},[T]));for(const P of x){const N=c("input",{type:"radio",name:A,value:P.id});N.checked=t[A]===P.id,N.addEventListener("change",()=>{t[A]=P.id,d()}),D.append(c("label",{class:"opcion"},[N,c("span",{style:"font-family:"+P.pila+(P.cursiva?";font-style:italic;font-weight:800":"")},[P.nombre])]))}return D};m.append(I("Letra de los textos","fuente",Bs.filter(T=>!T.soloTitulos))),m.append(I("Letra de los títulos","fuenteTitulos",Bs));const v=c("fieldset",{class:"opciones opciones--fila"});v.append(c("legend",{},["Tamaño del texto"]));for(const[T,A]of Object.entries(Hs)){const x=c("input",{type:"radio",name:"tamano",value:T});x.checked=t.tamano===T,x.addEventListener("change",()=>{t.tamano=T,d()}),v.append(c("label",{class:"opcion"},[x,c("span",{},[A.nombre])]))}m.append(v)}if(E===3){m.append(me("El nombre de la tienda y los textos fijos que se ven en botones, títulos y avisos."));const I=te(s,{maxlength:"80"});I.addEventListener("input",()=>{s=I.value,d()}),m.append(K({label:"Nombre de la tienda",ayuda:"Aparece en la pestaña del navegador, en el pie y cuando compartís el link.",input:I}));const v=te("",{type:"search",placeholder:"Buscar un texto…","aria-label":"Buscar un texto"});m.append(c("div",{class:"campo buscador"},[v]));const T=c("div",{class:"textos-lista"});for(const A of Object.keys(r).sort()){const x=te(r[A],{maxlength:"2000"});x.addEventListener("input",()=>{r[A]=x.value,A==="departamentos"&&d()});const D=K({label:A.replace(/([A-Z])/g," $1").replace(/^./,P=>P.toUpperCase()),input:x});D.dataset.buscar=(A+" "+r[A]).toLowerCase(),T.append(D)}v.addEventListener("input",()=>{const A=v.value.trim().toLowerCase();T.querySelectorAll(".campo").forEach(x=>x.hidden=!!A&&!(x.dataset.buscar||"").includes(A))}),m.append(T)}m.append(h)},u),f=c("button",{class:"btn sec",type:"button"},["Volver al diseño original"]);f.addEventListener("click",async()=>{await sn({titulo:"¿Volver al diseño original?",cuerpo:"Vuelven los colores rojo y negro, la letra y el tamaño de siempre. El logo y los textos no cambian.",confirmar:"Volver al original"})&&(Object.assign(t,ya,{paleta:"punto-bici"}),p.mostrar(p.actual()),d())}),u.addEventListener("click",async()=>{if(!s.trim()){p.mostrar(3),h.textContent="La tienda necesita un nombre.";return}u.disabled=!0,u.setAttribute("aria-busy","true"),u.textContent="Guardando…";try{if(t.logoModo==="imagen"&&(i!=null&&i.archivo)){const m=await Ln(i.archivo,"image",{carpeta:"punto-bici/marca",comprimir:!1});t.logo={publicId:m.publicId,url:m.url,alt:s},i=null}const E=JSON.parse(JSON.stringify({...t,actualizado:Date.now()}));await ie(j(W,V("config")),{diseno:E,textos:r,"negocio/nombre":s.trim(),version:Date.now()}),ne("Diseño guardado. Ya se ve en la tienda."),ee()}catch(E){h.textContent=E instanceof Error?E.message:"No pudimos guardar. Probá de nuevo.",u.disabled=!1,u.removeAttribute("aria-busy"),u.textContent="Guardar cambios"}}),p.nav.append(f);const g=c("div",{class:"asis-cuerpo"});return g.append(c("div",{class:"card asis-panel"},[p.ol,p.panel,p.nav]),a),o.append(g),p.mostrar(0),d(),o}function zv(n){var R,U,B,k,O,b,y,w,E;const e=n.config,t={id:"h1",titulo:"",activo:!0,...((R=e.hero)==null?void 0:R[0])??{}},i=(e.atajos??[]).slice(0,3).map(m=>({...m}));for(;i.length<3;)i.push({id:"a"+(i.length+1),titulo:"",href:"/productos"});const s={avisoActivo:((U=e.aviso)==null?void 0:U.activo)!==!1&&!!((B=e.aviso)!=null&&B.texto),avisoTexto:((k=e.aviso)==null?void 0:k.texto)||"",notaEnvio:((O=e.envio)==null?void 0:O.nota)||"",gratisDesde:(b=e.envio)!=null&&b.gratisDesde?String(e.envio.gratisDesde):"",whatsapp:((y=e.negocio)==null?void 0:y.whatsapp)||"",telefono:((w=e.negocio)==null?void 0:w.telefono)||"",direccion:((E=e.negocio)==null?void 0:E.direccion)||""};let r=null;const o=c("div",{class:"asistente"});o.append(c("h1",{},["Portada, avisos y textos"])),o.append(me("Lo primero que ve quien entra a la tienda. Cuando tocás un campo, en la vista previa se marca qué parte cambia."));const a=c("aside",{class:"asis-previa","aria-label":"Vista previa"});let l="";const d=()=>{var A;ge(a),a.append(c("p",{class:"pv-rotulo"},[J("eye",16),"Así queda la página de inicio"]));const m=Qr(e.diseno),_=(x,D,P,N="")=>c("div",{class:"pv-zona "+N+(l===x?" on":""),"data-nombre":D},P);m.append(_("barra","Barra de avisos",[s.avisoActivo&&s.avisoTexto?s.avisoTexto:"(barra de avisos apagada)"],"pv-aviso"+(s.avisoActivo?"":" pv-apagado"))),m.append(c("div",{class:"pv-head"},[id(e,e.diseno),J("shopping-cart",20)]));const I=_("hero","Portada",[],"pv-hero"),v=(r==null?void 0:r.previa)||(t.imagen?Te({url:t.imagen.url,publicId:t.imagen.publicId,cloud:(A=e.cloudinary)==null?void 0:A.cloudName,tamano:"grande"}):"");v&&(I.style.backgroundImage='linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("'+v+'")'),I.append(c("h3",{},[t.titulo||"Título de la portada"])),t.subtitulo&&I.append(c("p",{},[t.subtitulo])),t.boton&&I.append(c("span",{class:"pv-btn"},[t.boton])),m.append(I),m.append(_("atajos","Atajos",i.filter(x=>x.titulo).map(x=>c("div",{class:"pv-atajo"},[c("strong",{},[x.titulo]),x.texto?c("small",{},[x.texto]):""])),"pv-atajos")),m.append(_("envios","Envíos",[c("strong",{},["Envíos"]),c("small",{},[s.notaEnvio||"Sin nota de envíos"]),s.gratisDesde?c("small",{},["Gratis desde "+Gs(Number(s.gratisDesde))]):""],"pv-sec pv-info")),m.append(_("contacto","Contacto",[c("strong",{},["Contacto"]),c("small",{},[s.direccion||"Dirección"]),c("small",{},[s.whatsapp?"WhatsApp "+s.whatsapp:"Sin WhatsApp"]),s.telefono?c("small",{},["Tel. "+s.telefono]):""],"pv-sec pv-info pv-pie")),a.append(m);const T=m.querySelector(".pv-zona.on");T&&matchMedia("(min-width:1024px)").matches&&T.scrollIntoView({block:"nearest"})},u=(m,_)=>(m.addEventListener("focusin",()=>{l=_,d()}),m),h=(m,_,I={})=>{const v=te(m,I);return v.addEventListener("input",()=>{_(v.value),d()}),v},p=c("button",{class:"btn",type:"button"},["Guardar cambios"]),f=c("p",{class:"campo-error",role:"alert"}),g=Jr(["Barra de avisos","Portada","Atajos","Envíos","Contacto"],(m,_)=>{var I;if(m===0){_.append(me("La franja finita arriba de todo. Sirve para avisos cortos: «Envíos gratis en MdP», «Cerrado el feriado»."));const v=c("input",{type:"checkbox"});v.checked=s.avisoActivo,v.addEventListener("change",()=>{s.avisoActivo=v.checked,l="barra",d()}),_.append(u(c("label",{class:"interruptor"},[v,c("span",{},["Mostrar la barra de avisos"])]),"barra")),_.append(u(K({label:"Texto del aviso",input:h(s.avisoTexto,T=>s.avisoTexto=T,{maxlength:"140"})}),"barra"))}if(m===1){_.append(me("El cartel grande de la página de inicio: imagen, título, frase y botón."));const v=(r==null?void 0:r.previa)||(t.imagen?Te({url:t.imagen.url,publicId:t.imagen.publicId,cloud:(I=e.cloudinary)==null?void 0:I.cloudName,tamano:"mini"}):""),T=u(c("div",{class:"campo",tabindex:"-1"},[c("span",{},["Imagen de portada"])]),"hero");v&&T.append(c("div",{class:"logo-actual"},[c("img",{src:v,alt:""})])),T.append(jt(A=>{A.url?(t.imagen={url:A.url,alt:t.titulo},r=null):r=A,l="hero",g.mostrar(1),d()})),T.append(c("small",{class:"campo-ayuda"},["Mejor una foto horizontal. Le ponemos un velo oscuro para que el texto se lea."])),_.append(T),_.append(u(K({label:"Título",ayuda:"Corto y en mayúsculas queda mejor. Ej: «TODO PARA TU BICI».",input:h(t.titulo,A=>t.titulo=A,{maxlength:"60"})}),"hero")),_.append(u(K({label:"Frase de abajo",input:h(t.subtitulo||"",A=>t.subtitulo=A,{maxlength:"140"})}),"hero")),_.append(c("div",{class:"fila-campos"},[u(K({label:"Texto del botón",input:h(t.boton||"",A=>t.boton=A,{maxlength:"30"})}),"hero"),u(K({label:"A dónde lleva",ayuda:"Ej: /productos, /ofertas o /servicios",input:h(t.botonHref||"/productos",A=>t.botonHref=A)}),"hero")]))}m===2&&(_.append(me("Tres accesos rápidos debajo de la portada. Ej: «Service» → /servicios.")),i.forEach((v,T)=>{const A=c("fieldset",{class:"grupo"},[c("legend",{},["Atajo "+(T+1)])]);A.append(u(K({label:"Título",input:h(v.titulo,x=>v.titulo=x,{maxlength:"40"})}),"atajos")),A.append(u(K({label:"Texto chico",input:h(v.texto||"",x=>v.texto=x,{maxlength:"80"})}),"atajos")),A.append(u(K({label:"A dónde lleva",input:h(v.href,x=>v.href=x)}),"atajos")),_.append(A)})),m===3&&(_.append(me("Se lee en el carrito y en la ficha de cada producto, donde dice cómo llega la compra.")),_.append(u(K({label:"Nota de envíos",input:h(s.notaEnvio,v=>s.notaEnvio=v,{maxlength:"200"})}),"envios")),_.append(u(K({label:"Envío gratis desde ($, opcional)",input:h(s.gratisDesde,v=>s.gratisDesde=v.replace(/\D/g,""),{inputmode:"numeric"})}),"envios"))),m===4&&(_.append(me("Va en el pie de la tienda y en el botón verde de WhatsApp.")),_.append(u(K({label:"WhatsApp",ayuda:"Con código de país, sin espacios. Ej: 5492231234567",input:h(s.whatsapp,v=>s.whatsapp=v,{inputmode:"tel",maxlength:"20"})}),"contacto")),_.append(u(K({label:"Teléfono",input:h(s.telefono,v=>s.telefono=v,{inputmode:"tel"})}),"contacto")),_.append(u(K({label:"Dirección del local",input:h(s.direccion,v=>s.direccion=v)}),"contacto"))),_.append(f)},p);p.addEventListener("click",async()=>{p.disabled=!0,p.setAttribute("aria-busy","true"),p.textContent="Guardando…";try{if(r!=null&&r.archivo){const I=await Ln(r.archivo,"image",{carpeta:"punto-bici/portada"});t.imagen={publicId:I.publicId,url:I.url,alt:t.titulo},r=null}const m=[...e.hero??[]];m[0]=t;const _=[...i.filter(I=>I.titulo.trim()),...(e.atajos??[]).slice(3)];await ie(j(W,V("config")),JSON.parse(JSON.stringify({aviso:{activo:s.avisoActivo,texto:s.avisoTexto},hero:m,atajos:_,"envio/nota":s.notaEnvio,"envio/gratisDesde":s.gratisDesde?Number(s.gratisDesde):null,"negocio/whatsapp":s.whatsapp.replace(/\D/g,""),"negocio/telefono":s.telefono,"negocio/direccion":s.direccion,version:Date.now()}))),ne("Portada guardada. Ya se ve en la tienda."),ee()}catch(m){f.textContent=m instanceof Error?m.message:"No pudimos guardar. Probá de nuevo.",p.disabled=!1,p.removeAttribute("aria-busy"),p.textContent="Guardar cambios"}});const C=c("div",{class:"asis-cuerpo"});return C.append(c("div",{class:"card asis-panel"},[g.ol,g.panel,g.nav]),a),o.append(C),g.mostrar(0),d(),o}function qv(n){const e=c("ul",{style:"margin:0;padding-left:1.1em"}),t=new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0});for(const i of n??[])e.append(c("li",{},[i.nombre+" × "+i.cantidad+(i.precio?" · "+t.format(i.precio):"")]));return e}function Gv(n){var r;const e=c("div");e.append(c("h1",{},["Pedidos"]));const t=c("table",{class:"tabla-tarjetas"});t.append(c("caption",{class:"sr"},["Pedidos"]));const i=c("thead");i.append(c("tr",{},[c("th",{scope:"col"},["N°"]),c("th",{scope:"col"},["Fecha"]),c("th",{scope:"col"},["Cliente"]),c("th",{scope:"col"},["Productos"]),c("th",{scope:"col"},["Estado"]),c("th",{scope:"col"},["Total"]),c("th",{scope:"col"},["Acción"])])),t.append(i);const s=c("tbody");for(const o of Object.values(n.pedidos).sort((a,l)=>(l.creado||0)-(a.creado||0))){const a=c("tr"),l=c("div",{class:"fila"});for(const h of J_(o.estado)){const p=c("button",{class:h==="cancelado"||h==="reembolsado"?"btn sec":"btn",type:"button"},[_a(h)]);p.addEventListener("click",async()=>{if((h==="cancelado"||h==="reembolsado")&&!await sn({titulo:h==="cancelado"?`¿Cancelar el pedido ${o.id}?`:`¿Marcar ${o.id} como reembolsado?`,cuerpo:h==="cancelado"?"El pedido pasa a “Cancelado”. Si ya se había descontado el stock, se devuelve solo. Esto no devuelve la plata: hacelo desde tu cuenta de Mercado Pago.":"Solo marca el pedido y devuelve el stock. No mueve plata: primero devolvé el pago desde Mercado Pago.",confirmar:h==="cancelado"?"Cancelar pedido":"Marcar reembolsado",peligro:!0}))return;const f=await(ae==null?void 0:ae.getIdToken()),g=await fetch(Ut("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${f}`},body:JSON.stringify({accion:"pedido",id:o.id,estado:h})});g.status===409?ne("El pedido ya cambió de estado. Actualizamos la lista."):g.ok&&h==="preparando"&&ne(`Pedido ${o.id}: ahora está en preparación.`),ee()}),l.append(p)}const d=o.creado?new Date(o.creado).toLocaleString("es-AR",{timeZone:"America/Argentina/Buenos_Aires",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"",u=new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(o.total||0);a.append(c("th",{scope:"row","data-etiqueta":"N°"},[o.id]),c("td",{"data-etiqueta":"Fecha"},[d]),c("td",{"data-etiqueta":"Cliente"},[((r=o.cliente)==null?void 0:r.nombre)||""]),c("td",{"data-etiqueta":"Productos"},[qv(o.items)]),c("td",{"data-etiqueta":"Estado"},[c("span",{class:"ad-badge ad-badge--"+(["entregado","listo"].includes(o.estado)?"exito":["cancelado","reembolsado","rechazado"].includes(o.estado)?"neutro":o.estado==="pendiente"?"aviso":"info")},[_a(o.estado)])]),c("td",{"data-etiqueta":"Total"},[u]),c("td",{"data-etiqueta":"Acción"},[l])),s.append(a)}return t.append(s),Object.keys(n.pedidos).length||e.append(c("p",{},["No hay pedidos todavía."])),e.append(t),e}function Kv(n){const e=c("div");e.append(c("h1",{},["Turnos de service"])),Object.keys(n.turnos).length?e.append(V_(n.turnos,async(t,i,s)=>{const r=await(ae==null?void 0:ae.getIdToken()),o=await fetch(Ut("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${r}`},body:JSON.stringify({accion:"turno",id:t,estado:i,...s})}),a=await o.json().catch(()=>({}));o.ok?ne(i==="aprobado"?`Turno ${t} aprobado. Email: ${a.email?"enviado":"no enviado"} · Aviso al navegador: ${a.push?"enviado":"no"}.`:i==="reprogramar"?`Turno ${t} reprogramado. Email: ${a.email?"enviado":"no enviado"} · Aviso al navegador: ${a.push?"enviado":"no"}.`:i==="rechazado"?`Turno ${t} rechazado. Email: ${a.email?"enviado":"no enviado"}.`:`Turno ${t}: marcado como ${i}.`):ne("No pudimos actualizar el turno."),ee()})):e.append(c("p",{},["No hay turnos nuevos. Cuando alguien pida uno desde la tienda, aparece acá."])),e.append(c("h2",{},["Avisos de stock"])),Object.keys(n.avisos).length||e.append(c("p",{},["Nadie pidió que le avisemos todavía."]));for(const t of Object.values(n.avisos))e.append(c("div",{},[`${t.productoId} · ${t.contacto}`]));e.append(c("h2",{},["Arrepentimientos"])),e.append(c("p",{class:"aviso"},["Por ahora el estado se gestiona fuera del panel."])),Object.keys(n.arrepentimientos).length||e.append(c("p",{},["No hay arrepentimientos. Si un cliente usa el botón de arrepentimiento, lo ves acá."]));for(const t of Object.values(n.arrepentimientos))e.append(c("div",{},[`${t.codigo} · ${t.pedido} · ${t.email}`]));return e}function Yv(n){let e=qs(n.config.animaciones);const t=new Set,i=c("div",{class:"asistente anim-panel"});i.append(c("h1",{},["Animaciones"])),i.append(me("Los efectos de la página de inicio: la portada con video, la galería que se desliza de costado, las tarjetas que se apilan al bajar y el carrito con rebote. Prendé o apagá cada una y cambiá fotos, textos y orden. Nada se publica hasta que tocás «Guardar cambios».")),n.config.animaciones||i.append(c("p",{class:"ad-ayuda"},[c("span",{class:"ad-badge ad-badge--info"},["Valores sugeridos"])," Todavía no guardaste nada: la tienda ya muestra estos textos de ejemplo. Cambialos y guardá."]));const s=c("div",{class:"anim-secciones"});i.append(s);const r=c("p",{class:"campo-error",role:"alert"}),o=c("button",{class:"btn",type:"button"},["Guardar cambios"]),a=c("button",{class:"btn sec",type:"button"},["Restablecer valores sugeridos"]),l=c("div",{class:"anim-acciones"},[o]),d=c("div",{class:"anim-pie"},[a,c("small",{class:"campo-ayuda"},["Vuelve a los textos y tarjetas de ejemplo de Punto Bici. No se publica hasta que guardes."])]),u=(y,w,E,m=!1)=>{const _=c("button",{class:"btn sec",type:"button","aria-label":y,title:y},[J(w,16)]);return m&&_.setAttribute("disabled","true"),_.addEventListener("click",E),_},h=(y,w,E,m,_={})=>{const I=_.area?c("textarea",{maxlength:String(E),rows:"3"}):te(w,{maxlength:String(E)});return I.value=w,_.placeholder&&I.setAttribute("placeholder",_.placeholder),I.addEventListener("input",()=>m(I.value)),K({label:y,ayuda:_.ayuda,input:I})},p=(y,w,E,m="Ej: /productos, /ofertas, /categoria/repuestos o un enlace https://")=>{const _=te(w,{maxlength:String(M.href),inputmode:"url"}),I=K({label:y,ayuda:m,input:_});return _.addEventListener("input",()=>{E(_.value.trim()),I.classList.toggle("campo-invalido",!!_.value.trim()&&!We(_.value))}),I},f=(y,w)=>{const E=c("input",{type:"checkbox"});return E.checked=e[y].activo,E.addEventListener("change",()=>{e=Sv(e,y,E.checked),b()}),c("label",{class:"interruptor"},[E,c("span",{},[w,c("small",{},[E.checked?" · Prendida":" · Apagada"])])])},g=(y,w,E,m)=>{const _=c("section",{class:"card anim-seccion"+(e[y].activo?"":" anim-apagada"),"aria-labelledby":"anim-"+y});return _.append(c("div",{class:"anim-cab"},[J(m,22),c("div",{},[c("h2",{id:"anim-"+y},[w]),c("p",{class:"ad-ayuda"},[E])])])),_.append(f(y,"Mostrar en la tienda")),_},C=async(y,w,E,m)=>{t.add(y),b();try{const _=await Ln(w,E,{carpeta:"punto-bici/animaciones"});m(_.url),ne(E==="video"?"Video subido. Guardá los cambios para publicarlo.":"Foto subida. Guardá los cambios para publicarla.")}catch(_){ne(_ instanceof Error?_.message:"No pudimos subir el archivo. Probá de nuevo.")}finally{t.delete(y),b()}},R=y=>t.has(y)?c("p",{class:"ad-ayuda anim-subiendo",role:"status"},[J("loader-circle",16),"Subiendo…"]):null,U=()=>{const y=e.heroVideo,w=g("heroVideo","Portada con video","Video a pantalla completa con titular grande, puntos clave y botones redondos (chips). Sin video, se ve la foto del local con efecto de cine.","play"),E=c("div",{class:"anim-campos"}),m=c("div",{class:"campo"},[c("span",{},["Video de fondo (opcional)"])]);y.videoUrl&&m.append(c("div",{class:"foto-item anim-media"},[c("video",{src:zl({url:y.videoUrl},480),muted:"true",playsinline:"true",preload:"metadata",controls:"true",class:"video-previa"}),c("div",{class:"fila"},[(()=>{const P=c("button",{class:"btn sec",type:"button"},["Quitar video"]);return P.addEventListener("click",()=>{e.heroVideo.videoUrl="",b()}),P})()])]));const _=R("hero-video");_?m.append(_):m.append(ad(P=>{P.archivo?C("hero-video",P.archivo,"video",N=>e.heroVideo.videoUrl=N):P.url&&(e.heroVideo.videoUrl=P.url,b())})),m.append(c("small",{class:"campo-ayuda"},["Ideal: un clip horizontal de 10 a 20 segundos, sin sonido (se reproduce mudo y en loop). Se sube directo desde tu galería."])),E.append(m);const I=c("div",{class:"campo"},[c("span",{},["Foto de portada (se ve mientras carga el video o si no hay video)"])]);y.posterUrl?I.append(c("div",{class:"foto-item anim-media"},[c("img",{src:Te({url:y.posterUrl,tamano:"mini"})||y.posterUrl,alt:"Foto de portada"}),c("div",{class:"fila"},[(()=>{const P=c("button",{class:"btn sec",type:"button"},["Quitar foto"]);return P.addEventListener("click",()=>{e.heroVideo.posterUrl="",b()}),P})()])])):I.append(c("small",{class:"campo-ayuda"},["Sin foto elegida: se usa la foto de «Portada y textos» (o la del local)."]));const v=R("hero-poster");v?I.append(v):I.append(jt(P=>{P.archivo?C("hero-poster",P.archivo,"image",N=>e.heroVideo.posterUrl=N):P.url&&(e.heroVideo.posterUrl=P.url,b())})),E.append(I),E.append(h("Titular",y.titular||"",M.titular,P=>e.heroVideo.titular=P,{ayuda:"Corto y con fuerza. Ej: «Tu bici, lista para rodar»."})),E.append(h("Subtítulo",y.subtitulo||"",M.subtitulo,P=>e.heroVideo.subtitulo=P,{area:!0})),E.append(c("div",{class:"fila-campos"},[h("Texto del botón",y.botonTexto||"",M.boton,P=>e.heroVideo.botonTexto=P),p("A dónde lleva el botón",y.botonHref||"",P=>e.heroVideo.botonHref=P)]));const T=c("fieldset",{class:"grupo"},[c("legend",{},["Puntos clave (abajo de la portada)"])]),A=y.puntosClave??[];if(A.length||T.append(c("p",{class:"estado-vacio"},["Sin puntos clave."])),A.forEach((P,N)=>{const se=te(P,{maxlength:String(M.punto),"aria-label":"Punto clave "+(N+1)});se.addEventListener("input",()=>A[N]=se.value),T.append(c("div",{class:"fila anim-fila"},[se,u("Subir","chevron-up",()=>{e.heroVideo.puntosClave=Ze(A,N,N-1),b()},N===0),u("Bajar","chevron-down",()=>{e.heroVideo.puntosClave=Ze(A,N,N+1),b()},N===A.length-1),u("Eliminar","trash-2",()=>{e.heroVideo.puntosClave=ti(A,N),b()})]))}),A.length<M.puntos){const P=c("button",{class:"btn sec",type:"button"},[J("plus",16),"Agregar punto clave"]);P.addEventListener("click",()=>{e.heroVideo.puntosClave=[...A,""],b()}),T.append(P)}T.append(c("small",{class:"campo-ayuda"},["Ej: «5,0★ en Google · 181 reseñas», «Service completo $39.000», «Neuquén 2176 · Mar del Plata»."])),E.append(T);const x=c("fieldset",{class:"grupo"},[c("legend",{},["Chips (botones redondos que llevan a una sección)"])]),D=y.chips??[];if(D.length||x.append(c("p",{class:"estado-vacio"},["Sin chips."])),D.forEach((P,N)=>{const se=te(P.etiqueta,{maxlength:String(M.chip),"aria-label":"Texto del chip "+(N+1),placeholder:"Repuestos"});se.addEventListener("input",()=>P.etiqueta=se.value);const Me=te(P.href,{maxlength:String(M.href),"aria-label":"A dónde lleva el chip "+(N+1),placeholder:"/categoria/repuestos",inputmode:"url"});Me.addEventListener("input",()=>P.href=Me.value.trim()),x.append(c("div",{class:"fila anim-fila"},[se,Me,u("Mover a la izquierda","chevron-left",()=>{e.heroVideo.chips=Ze(D,N,N-1),b()},N===0),u("Mover a la derecha","chevron-right",()=>{e.heroVideo.chips=Ze(D,N,N+1),b()},N===D.length-1),u("Eliminar","trash-2",()=>{e.heroVideo.chips=ti(D,N),b()})]))}),D.length<M.chips){const P=c("button",{class:"btn sec",type:"button"},[J("plus",16),"Agregar chip"]);P.addEventListener("click",()=>{e.heroVideo.chips=[...D,{etiqueta:"",href:"/"}],b()}),x.append(P)}return E.append(x),w.append(E),w},B=()=>{const y=e.galeriaHorizontal,w=g("galeriaHorizontal","Galería horizontal","Una franja oscura con fotos grandes que se desliza de costado mientras bajás. En el celu también se puede deslizar con el dedo.","layout-grid"),E=c("div",{class:"anim-campos"});E.append(h("Título",y.titulo||"",M.titular,v=>e.galeriaHorizontal.titulo=v)),E.append(h("Subtítulo",y.subtitulo||"",M.subtitulo,v=>e.galeriaHorizontal.subtitulo=v));const m=y.items??[],_=c("div",{class:"fotos-lista anim-lista"});m.length||_.append(c("p",{class:"estado-vacio"},["Sin fotos propias: la tienda muestra automáticamente la foto del local y los productos destacados. Subí fotos para elegir vos qué se ve."])),m.forEach((v,T)=>{const A=c("div",{class:"foto-item"});A.append(c("img",{src:Te({url:v.imagenUrl,tamano:"mini"})||v.imagenUrl,alt:v.titulo||"Foto "+(T+1)})),A.append(c("span",{class:"ad-badge foto-num"},[String(T+1)]));const x=te(v.titulo,{maxlength:String(M.tituloItem),"aria-label":"Título de la foto "+(T+1),placeholder:"Título"});x.addEventListener("input",()=>v.titulo=x.value);const D=te(v.subtitulo||"",{maxlength:String(M.subtituloItem),"aria-label":"Bajada de la foto "+(T+1),placeholder:"Bajada (opcional)"});D.addEventListener("input",()=>v.subtitulo=D.value);const P=te(v.href||"",{maxlength:String(M.href),"aria-label":"Link de la foto "+(T+1),placeholder:"Link: /productos (opcional)",inputmode:"url"});P.addEventListener("input",()=>v.href=P.value.trim()),A.append(x,D,P),A.append(c("div",{class:"fila"},[u("Mover a la izquierda","chevron-left",()=>{e.galeriaHorizontal.items=Ze(m,T,T-1),b()},T===0),u("Mover a la derecha","chevron-right",()=>{e.galeriaHorizontal.items=Ze(m,T,T+1),b()},T===m.length-1),u("Eliminar","trash-2",()=>{e.galeriaHorizontal.items=ti(m,T),b()})])),_.append(A)}),E.append(_);const I=R("galeria");return I?E.append(I):m.length<M.items&&E.append(jt(v=>{const T=A=>{const x=e.galeriaHorizontal.items??[];x.length>=M.items||(e.galeriaHorizontal.items=[...x,{id:Ia("g"),imagenUrl:A,titulo:""}])};v.archivo?C("galeria",v.archivo,"image",T):v.url&&(T(v.url),b())},!0)),E.append(c("small",{class:"campo-ayuda"},["Hasta "+M.items+" fotos. Mejor verticales o cuadradas. Ordenalas con las flechas."])),w.append(E),w},k=()=>{const y=e.tarjetasApiladas,w=g("tarjetasApiladas","Tarjetas apiladas","Tarjetas grandes de colores que se van apilando una arriba de la otra al bajar. Sirven para el service, ofertas, retiro en el local o pasos del taller.","package"),E=c("div",{class:"anim-campos"});E.append(h("Título",y.titulo||"",M.titular,_=>e.tarjetasApiladas.titulo=_)),E.append(h("Subtítulo",y.subtitulo||"",M.subtitulo,_=>e.tarjetasApiladas.subtitulo=_));const m=y.items??[];if(m.length||E.append(c("p",{class:"estado-vacio"},["Sin tarjetas: la sección no se muestra."])),m.forEach((_,I)=>{const v=c("fieldset",{class:"grupo anim-tarjeta",style:"--anim-acento:"+(_.acento||un[0])},[c("legend",{},["Tarjeta "+(I+1)+(_.titulo?" · "+_.titulo:"")])]);v.append(c("div",{class:"fila-campos"},[h("Etiqueta",_.insignia||"",M.insignia,D=>_.insignia=D,{placeholder:"Ej: Taller"}),h("Título",_.titulo,M.tituloItem,D=>_.titulo=D)])),v.append(h("Descripción",_.descripcion,M.descripcion,D=>_.descripcion=D,{area:!0})),v.append(c("div",{class:"fila-campos"},[h("Texto del botón",_.botonTexto||"",M.boton,D=>_.botonTexto=D,{placeholder:"Ej: Pedir turno"}),p("A dónde lleva",_.href||"",D=>_.href=D)]));const T=c("div",{class:"anim-colores",role:"radiogroup","aria-label":"Color de la tarjeta "+(I+1)});for(const D of un){const P=c("button",{type:"button",class:"anim-color",role:"radio","aria-checked":String((_.acento||un[0]).toUpperCase()===D),"aria-label":"Color "+D,style:"background:"+D});P.addEventListener("click",()=>{_.acento=D,b()}),T.append(P)}v.append(c("div",{class:"campo"},[c("span",{},["Color"]),T]));const A=c("div",{class:"campo"},[c("span",{},["Foto (opcional)"])]);_.imagenUrl&&A.append(c("div",{class:"foto-item anim-media"},[c("img",{src:Te({url:_.imagenUrl,tamano:"mini"})||_.imagenUrl,alt:"Foto de la tarjeta "+(I+1)}),c("div",{class:"fila"},[(()=>{const D=c("button",{class:"btn sec",type:"button"},["Quitar foto"]);return D.addEventListener("click",()=>{delete _.imagenUrl,b()}),D})()])]));const x=R("tarjeta-"+_.id);x?A.append(x):A.append(jt(D=>{D.archivo?C("tarjeta-"+_.id,D.archivo,"image",P=>_.imagenUrl=P):D.url&&(_.imagenUrl=D.url,b())})),v.append(A),v.append(c("div",{class:"fila"},[u("Subir","chevron-up",()=>{e.tarjetasApiladas.items=Ze(m,I,I-1),b()},I===0),u("Bajar","chevron-down",()=>{e.tarjetasApiladas.items=Ze(m,I,I+1),b()},I===m.length-1),(()=>{const D=c("button",{class:"btn sec",type:"button"},[J("trash-2",16),"Eliminar tarjeta"]);return D.addEventListener("click",()=>{e.tarjetasApiladas.items=ti(m,I),b()}),D})()])),E.append(v)}),m.length<M.items){const _=c("button",{class:"btn sec",type:"button"},[J("plus",16),"Agregar tarjeta"]);_.addEventListener("click",()=>{e.tarjetasApiladas.items=[...m,{id:Ia("t"),titulo:"Nueva tarjeta",descripcion:"",acento:un[m.length%un.length]}],b()}),E.append(_)}return w.append(E),w},O=()=>g("carritoElastico","Carrito elástico","Al tocar «Agregar al carrito», la foto del producto vuela con rebote hasta el carrito de arriba a la derecha y el número rebota. Si alguien tiene activado «reducir movimiento» en su celu, solo se actualiza el número.","shopping-cart");function b(){var E;const y=window.scrollY,w=document.activeElement instanceof HTMLElement&&i.contains(document.activeElement)?document.activeElement.getAttribute("aria-label"):null;ge(s),s.append(U(),B(),k(),O(),d,r,l),o.disabled=t.size>0,window.scrollTo(0,y),w&&((E=s.querySelector('[aria-label="'+w.replace(/"/g,"")+'"]'))==null||E.focus({preventScroll:!0}))}return o.addEventListener("click",async()=>{if(t.size)return;ge(r);const y=[];if(e.heroVideo.botonHref&&!We(e.heroVideo.botonHref)&&y.push("el botón de la portada"),(e.heroVideo.chips??[]).forEach((w,E)=>{w.etiqueta.trim()&&!We(w.href)&&y.push("el chip "+(E+1))}),(e.tarjetasApiladas.items??[]).forEach((w,E)=>{w.href&&!We(w.href)&&y.push("la tarjeta "+(E+1))}),(e.galeriaHorizontal.items??[]).forEach((w,E)=>{w.href&&!We(w.href)&&y.push("la foto "+(E+1)+" de la galería")}),y.length){r.textContent="Revisá el link de "+y.join(", ")+": tiene que empezar con / (ej: /productos) o con https://.";return}o.disabled=!0,o.setAttribute("aria-busy","true"),o.textContent="Guardando…";try{const w=Cv(e);await ie(j(W,V("config")),{animaciones:w,version:Date.now()}),e=qs(w),ne("Animaciones guardadas. Ya se ven en la tienda.")}catch(w){r.textContent=w instanceof Error&&/permission|denied/i.test(w.message)?"No tenés permiso para guardar. Volvé a entrar al panel.":"No pudimos guardar. Revisá la conexión y probá de nuevo."}finally{o.disabled=!1,o.removeAttribute("aria-busy"),o.textContent="Guardar cambios",b()}}),a.addEventListener("click",async()=>{await sn({titulo:"¿Volver a los valores sugeridos?",cuerpo:"Vuelven los textos, puntos clave, chips y tarjetas de ejemplo de Punto Bici, y se prenden las 4 animaciones. No se publica hasta que toques «Guardar cambios».",confirmar:"Restablecer"})&&(e=structuredClone(Jl),b(),ne("Listo. Revisá y tocá «Guardar cambios» para publicarlo."))}),b(),i}
