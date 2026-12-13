(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const Gl=()=>{};var Hr={};/**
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
 */const ua={NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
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
 */const y=function(n,e){if(!n)throw zt(e)},zt=function(n){return new Error("Firebase Database ("+ua.SDK_VERSION+") INTERNAL ASSERT FAILED: "+n)};/**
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
 */const ha=function(n){const e=[];let t=0;for(let i=0;i<n.length;i++){let s=n.charCodeAt(i);s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):(s&64512)===55296&&i+1<n.length&&(n.charCodeAt(i+1)&64512)===56320?(s=65536+((s&1023)<<10)+(n.charCodeAt(++i)&1023),e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},Kl=function(n){const e=[];let t=0,i=0;for(;t<n.length;){const s=n[t++];if(s<128)e[i++]=String.fromCharCode(s);else if(s>191&&s<224){const r=n[t++];e[i++]=String.fromCharCode((s&31)<<6|r&63)}else if(s>239&&s<365){const r=n[t++],o=n[t++],a=n[t++],c=((s&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;e[i++]=String.fromCharCode(55296+(c>>10)),e[i++]=String.fromCharCode(56320+(c&1023))}else{const r=n[t++],o=n[t++];e[i++]=String.fromCharCode((s&15)<<12|(r&63)<<6|o&63)}}return e.join("")},Ms={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let s=0;s<n.length;s+=3){const r=n[s],o=s+1<n.length,a=o?n[s+1]:0,c=s+2<n.length,d=c?n[s+2]:0,u=r>>2,h=(r&3)<<4|a>>4;let p=(a&15)<<2|d>>6,f=d&63;c||(f=64,o||(p=64)),i.push(t[u],t[h],t[p],t[f])}return i.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(ha(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):Kl(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let s=0;s<n.length;){const r=t[n.charAt(s++)],a=s<n.length?t[n.charAt(s)]:0;++s;const d=s<n.length?t[n.charAt(s)]:64;++s;const h=s<n.length?t[n.charAt(s)]:64;if(++s,r==null||a==null||d==null||h==null)throw new Yl;const p=r<<2|a>>4;if(i.push(p),d!==64){const f=a<<4&240|d>>2;if(i.push(f),h!==64){const m=d<<6&192|h;i.push(m)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class Yl extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const pa=function(n){const e=ha(n);return Ms.encodeByteArray(e,!0)},ti=function(n){return pa(n).replace(/\./g,"")},ni=function(n){try{return Ms.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function Jl(n){return fa(void 0,n)}function fa(n,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:const t=e;return new Date(t.getTime());case Object:n===void 0&&(n={});break;case Array:n=[];break;default:return e}for(const t in e)!e.hasOwnProperty(t)||!Ql(t)||(n[t]=fa(n[t],e[t]));return n}function Ql(n){return n!=="__proto__"}/**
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
 */function Xl(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */const Zl=()=>Xl().__FIREBASE_DEFAULTS__,ed=()=>{if(typeof process>"u"||typeof Hr>"u")return;const n=Hr.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},td=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&ni(n[1]);return e&&JSON.parse(e)},Ls=()=>{try{return Gl()||Zl()||ed()||td()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},ma=n=>{var e,t;return(t=(e=Ls())==null?void 0:e.emulatorHosts)==null?void 0:t[n]},nd=n=>{const e=ma(n);if(!e)return;const t=e.lastIndexOf(":");if(t<=0||t+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const i=parseInt(e.substring(t+1),10);return e[0]==="["?[e.substring(1,t-1),i]:[e.substring(0,t),i]},ga=()=>{var n;return(n=Ls())==null?void 0:n.config},_a=n=>{var e;return(e=Ls())==null?void 0:e[`_${n}`]};/**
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
 */class qt{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,i)=>{t?this.reject(t):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,i))}}}/**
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
 */function id(n,e){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const t={alg:"none",type:"JWT"},i=e||"demo-project",s=n.iat||0,r=n.sub||n.user_id;if(!r)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const o={iss:`https://securetoken.google.com/${i}`,aud:i,iat:s,exp:s+3600,auth_time:s,sub:r,user_id:r,firebase:{sign_in_provider:"custom",identities:{}},...n};return[ti(JSON.stringify(t)),ti(JSON.stringify(o)),""].join(".")}/**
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
 */function me(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Fs(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(me())}function sd(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function rd(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function va(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function od(){const n=me();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function ad(){return ua.NODE_ADMIN===!0}function cd(){try{return typeof indexedDB=="object"}catch{return!1}}function ld(){return new Promise((n,e)=>{try{let t=!0;const i="validate-browser-context-for-indexeddb-analytics-module",s=self.indexedDB.open(i);s.onsuccess=()=>{s.result.close(),t||self.indexedDB.deleteDatabase(i),n(!0)},s.onupgradeneeded=()=>{t=!1},s.onerror=()=>{var r;e(((r=s.error)==null?void 0:r.message)||"")}}catch(t){e(t)}})}/**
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
 */const dd="FirebaseError";class ut extends Error{constructor(e,t,i){super(t),this.code=e,this.customData=i,this.name=dd,Object.setPrototypeOf(this,ut.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Pn.prototype.create)}}class Pn{constructor(e,t,i){this.service=e,this.serviceName=t,this.errors=i}create(e,...t){const i=t[0]||{},s=`${this.service}/${e}`,r=this.errors[e],o=r?ud(r,i):"Error",a=`${this.serviceName}: ${o} (${s}).`;return new ut(s,a,i)}}function ud(n,e){try{let t=0,i="";for(;t<n.length;){const s=n.indexOf("{$",t);if(s===-1){i+=n.substring(t);break}const r=n.indexOf("}",s+2);if(r===-1){i+=n.substring(t);break}const o=n.substring(s+2,r),a=e[o];i+=n.substring(t,s)+(a!=null?String(a):`<${o}?>`),t=r+1}return i}catch{return n}}/**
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
 */function mn(n){return JSON.parse(n)}function se(n){return JSON.stringify(n)}/**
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
 */const ba=function(n){let e={},t={},i={},s="";try{const r=n.split(".");e=mn(ni(r[0])||""),t=mn(ni(r[1])||""),s=r[2],i=t.d||{},delete t.d}catch{}return{header:e,claims:t,data:i,signature:s}},hd=function(n){const e=ba(n),t=e.claims;return!!t&&typeof t=="object"&&t.hasOwnProperty("iat")},pd=function(n){const e=ba(n).claims;return typeof e=="object"&&e.admin===!0};/**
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
 */function Le(n,e){return Object.prototype.hasOwnProperty.call(n,e)}function Lt(n,e){if(Object.prototype.hasOwnProperty.call(n,e))return n[e]}function os(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function ii(n,e,t){const i={};for(const s in n)Object.prototype.hasOwnProperty.call(n,s)&&(i[s]=e.call(t,n[s],s,n));return i}function _t(n,e){if(n===e)return!0;const t=Object.keys(n),i=Object.keys(e);for(const s of t){if(!i.includes(s))return!1;const r=n[s],o=e[s];if(zr(r)&&zr(o)){if(!_t(r,o))return!1}else if(r!==o)return!1}for(const s of i)if(!t.includes(s))return!1;return!0}function zr(n){return n!==null&&typeof n=="object"}/**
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
 */function Gt(n){const e=[];for(const[t,i]of Object.entries(n))Array.isArray(i)?i.forEach(s=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(s))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function on(n){const e={};return n.replace(/^\?/,"").split("&").forEach(i=>{if(i){const[s,r]=i.split("=");e[decodeURIComponent(s)]=decodeURIComponent(r)}}),e}function an(n){const e=n.indexOf("?");if(!e)return"";const t=n.indexOf("#",e);return n.substring(e,t>0?t:void 0)}/**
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
 */class fd{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,t){t||(t=0);const i=this.W_;if(typeof e=="string")for(let h=0;h<16;h++)i[h]=e.charCodeAt(t)<<24|e.charCodeAt(t+1)<<16|e.charCodeAt(t+2)<<8|e.charCodeAt(t+3),t+=4;else for(let h=0;h<16;h++)i[h]=e[t]<<24|e[t+1]<<16|e[t+2]<<8|e[t+3],t+=4;for(let h=16;h<80;h++){const p=i[h-3]^i[h-8]^i[h-14]^i[h-16];i[h]=(p<<1|p>>>31)&4294967295}let s=this.chain_[0],r=this.chain_[1],o=this.chain_[2],a=this.chain_[3],c=this.chain_[4],d,u;for(let h=0;h<80;h++){h<40?h<20?(d=a^r&(o^a),u=1518500249):(d=r^o^a,u=1859775393):h<60?(d=r&o|a&(r|o),u=2400959708):(d=r^o^a,u=3395469782);const p=(s<<5|s>>>27)+d+c+u+i[h]&4294967295;c=a,a=o,o=(r<<30|r>>>2)&4294967295,r=s,s=p}this.chain_[0]=this.chain_[0]+s&4294967295,this.chain_[1]=this.chain_[1]+r&4294967295,this.chain_[2]=this.chain_[2]+o&4294967295,this.chain_[3]=this.chain_[3]+a&4294967295,this.chain_[4]=this.chain_[4]+c&4294967295}update(e,t){if(e==null)return;t===void 0&&(t=e.length);const i=t-this.blockSize;let s=0;const r=this.buf_;let o=this.inbuf_;for(;s<t;){if(o===0)for(;s<=i;)this.compress_(e,s),s+=this.blockSize;if(typeof e=="string"){for(;s<t;)if(r[o]=e.charCodeAt(s),++o,++s,o===this.blockSize){this.compress_(r),o=0;break}}else for(;s<t;)if(r[o]=e[s],++o,++s,o===this.blockSize){this.compress_(r),o=0;break}}this.inbuf_=o,this.total_+=t}digest(){const e=[];let t=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let s=this.blockSize-1;s>=56;s--)this.buf_[s]=t&255,t/=256;this.compress_(this.buf_);let i=0;for(let s=0;s<5;s++)for(let r=24;r>=0;r-=8)e[i]=this.chain_[s]>>r&255,++i;return e}}function md(n,e){const t=new gd(n,e);return t.subscribe.bind(t)}class gd{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,i){let s;if(e===void 0&&t===void 0&&i===void 0)throw new Error("Missing Observer.");_d(e,["next","error","complete"])?s=e:s={next:e,error:t,complete:i},s.next===void 0&&(s.next=zi),s.error===void 0&&(s.error=zi),s.complete===void 0&&(s.complete=zi);const r=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?s.error(this.finalError):s.complete()}catch{}}),this.observers.push(s),r}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function _d(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function zi(){}function Pi(n,e){return`${n} failed: ${e} argument `}/**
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
 */const vd=function(n){const e=[];let t=0;for(let i=0;i<n.length;i++){let s=n.charCodeAt(i);if(s>=55296&&s<=56319){const r=s-55296;i++,y(i<n.length,"Surrogate pair missing trail surrogate.");const o=n.charCodeAt(i)-56320;s=65536+(r<<10)+o}s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):s<65536?(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},ki=function(n){let e=0;for(let t=0;t<n.length;t++){const i=n.charCodeAt(t);i<128?e++:i<2048?e+=2:i>=55296&&i<=56319?(e+=4,t++):e+=3}return e};/**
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
 */function ge(n){return n&&n._delegate?n._delegate:n}/**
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
 */function kn(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function ya(n){return(await fetch(n,{credentials:"include"})).ok}class vt{constructor(e,t,i){this.name=e,this.instanceFactory=t,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */const pt="[DEFAULT]";/**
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
 */class bd{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const i=new qt;if(this.instancesDeferred.set(t,i),this.isInitialized(t)||this.shouldAutoInitialize())try{const s=this.getOrInitializeService({instanceIdentifier:t});s&&i.resolve(s)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),i=(e==null?void 0:e.optional)??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(s){if(i)return null;throw s}else{if(i)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Ed(e))try{this.getOrInitializeService({instanceIdentifier:pt})}catch{}for(const[t,i]of this.instancesDeferred.entries()){const s=this.normalizeInstanceIdentifier(t);try{const r=this.getOrInitializeService({instanceIdentifier:s});i.resolve(r)}catch{}}}}clearInstance(e=pt){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=pt){return this.instances.has(e)}getOptions(e=pt){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const s=this.getOrInitializeService({instanceIdentifier:i,options:t});for(const[r,o]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(r);i===a&&o.resolve(s)}return s}onInit(e,t){const i=this.normalizeInstanceIdentifier(t),s=this.onInitCallbacks.get(i)??new Set;s.add(e),this.onInitCallbacks.set(i,s);const r=this.instances.get(i);return r&&e(r,i),()=>{s.delete(e)}}invokeOnInitCallbacks(e,t){const i=this.onInitCallbacks.get(t);if(i)for(const s of i)try{s(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:yd(e),options:t}),this.instances.set(e,i),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=pt){return this.component?this.component.multipleInstances?e:pt:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function yd(n){return n===pt?void 0:n}function Ed(n){return n.instantiationMode==="EAGER"}/**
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
 */class wd{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new bd(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var q;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(q||(q={}));const Id={debug:q.DEBUG,verbose:q.VERBOSE,info:q.INFO,warn:q.WARN,error:q.ERROR,silent:q.SILENT},Cd=q.INFO,Sd={[q.DEBUG]:"log",[q.VERBOSE]:"log",[q.INFO]:"info",[q.WARN]:"warn",[q.ERROR]:"error"},Td=(n,e,...t)=>{if(e<n.logLevel)return;const i=new Date().toISOString(),s=Sd[e];if(s)console[s](`[${i}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Us{constructor(e){this.name=e,this._logLevel=Cd,this._logHandler=Td,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in q))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Id[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,q.DEBUG,...e),this._logHandler(this,q.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,q.VERBOSE,...e),this._logHandler(this,q.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,q.INFO,...e),this._logHandler(this,q.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,q.WARN,...e),this._logHandler(this,q.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,q.ERROR,...e),this._logHandler(this,q.ERROR,...e)}}const Pd=(n,e)=>e.some(t=>n instanceof t);let qr,Gr;function kd(){return qr||(qr=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Ad(){return Gr||(Gr=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Ea=new WeakMap,as=new WeakMap,wa=new WeakMap,qi=new WeakMap,js=new WeakMap;function Rd(n){const e=new Promise((t,i)=>{const s=()=>{n.removeEventListener("success",r),n.removeEventListener("error",o)},r=()=>{t(tt(n.result)),s()},o=()=>{i(n.error),s()};n.addEventListener("success",r),n.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&Ea.set(t,n)}).catch(()=>{}),js.set(e,n),e}function Nd(n){if(as.has(n))return;const e=new Promise((t,i)=>{const s=()=>{n.removeEventListener("complete",r),n.removeEventListener("error",o),n.removeEventListener("abort",o)},r=()=>{t(),s()},o=()=>{i(n.error||new DOMException("AbortError","AbortError")),s()};n.addEventListener("complete",r),n.addEventListener("error",o),n.addEventListener("abort",o)});as.set(n,e)}let cs={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return as.get(n);if(e==="objectStoreNames")return n.objectStoreNames||wa.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return tt(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function Od(n){cs=n(cs)}function Dd(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const i=n.call(Gi(this),e,...t);return wa.set(i,e.sort?e.sort():[e]),tt(i)}:Ad().includes(n)?function(...e){return n.apply(Gi(this),e),tt(Ea.get(this))}:function(...e){return tt(n.apply(Gi(this),e))}}function xd(n){return typeof n=="function"?Dd(n):(n instanceof IDBTransaction&&Nd(n),Pd(n,kd())?new Proxy(n,cs):n)}function tt(n){if(n instanceof IDBRequest)return Rd(n);if(qi.has(n))return qi.get(n);const e=xd(n);return e!==n&&(qi.set(n,e),js.set(e,n)),e}const Gi=n=>js.get(n);function Md(n,e,{blocked:t,upgrade:i,blocking:s,terminated:r}={}){const o=indexedDB.open(n,e),a=tt(o);return i&&o.addEventListener("upgradeneeded",c=>{i(tt(o.result),c.oldVersion,c.newVersion,tt(o.transaction),c)}),t&&o.addEventListener("blocked",c=>t(c.oldVersion,c.newVersion,c)),a.then(c=>{r&&c.addEventListener("close",()=>r()),s&&c.addEventListener("versionchange",d=>s(d.oldVersion,d.newVersion,d))}).catch(()=>{}),a}const Ld=["get","getKey","getAll","getAllKeys","count"],Fd=["put","add","delete","clear"],Ki=new Map;function Kr(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(Ki.get(e))return Ki.get(e);const t=e.replace(/FromIndex$/,""),i=e!==t,s=Fd.includes(t);if(!(t in(i?IDBIndex:IDBObjectStore).prototype)||!(s||Ld.includes(t)))return;const r=async function(o,...a){const c=this.transaction(o,s?"readwrite":"readonly");let d=c.store;return i&&(d=d.index(a.shift())),(await Promise.all([d[t](...a),s&&c.done]))[0]};return Ki.set(e,r),r}Od(n=>({...n,get:(e,t,i)=>Kr(e,t)||n.get(e,t,i),has:(e,t)=>!!Kr(e,t)||n.has(e,t)}));/**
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
 */class Ud{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(jd(t)){const i=t.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(t=>t).join(" ")}}function jd(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const ls="@firebase/app",Yr="0.16.7";/**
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
 */const Me=new Us("@firebase/app"),Wd="@firebase/app-compat",Bd="@firebase/analytics-compat",Vd="@firebase/analytics",$d="@firebase/app-check-compat",Hd="@firebase/app-check",zd="@firebase/auth",qd="@firebase/auth-compat",Gd="@firebase/crashlytics",Kd="@firebase/database",Yd="@firebase/data-connect",Jd="@firebase/database-compat",Qd="@firebase/functions",Xd="@firebase/functions-compat",Zd="@firebase/installations",eu="@firebase/installations-compat",tu="@firebase/messaging",nu="@firebase/messaging-compat",iu="@firebase/performance",su="@firebase/performance-compat",ru="@firebase/remote-config",ou="@firebase/remote-config-compat",au="@firebase/storage",cu="@firebase/storage-compat",lu="@firebase/firestore",du="@firebase/ai",uu="@firebase/firestore-compat",hu="firebase",pu="13.4.0";/**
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
 */const ds="[DEFAULT]",fu={[ls]:"fire-core",[Wd]:"fire-core-compat",[Vd]:"fire-analytics",[Bd]:"fire-analytics-compat",[Hd]:"fire-app-check",[$d]:"fire-app-check-compat",[zd]:"fire-auth",[qd]:"fire-auth-compat",[Gd]:"fire-cls",[Kd]:"fire-rtdb",[Yd]:"fire-data-connect",[Jd]:"fire-rtdb-compat",[Qd]:"fire-fn",[Xd]:"fire-fn-compat",[Zd]:"fire-iid",[eu]:"fire-iid-compat",[tu]:"fire-fcm",[nu]:"fire-fcm-compat",[iu]:"fire-perf",[su]:"fire-perf-compat",[ru]:"fire-rc",[ou]:"fire-rc-compat",[au]:"fire-gcs",[cu]:"fire-gcs-compat",[lu]:"fire-fst",[uu]:"fire-fst-compat",[du]:"fire-vertex","fire-js":"fire-js",[hu]:"fire-js-all"};/**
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
 */const si=new Map,mu=new Map,us=new Map;function Jr(n,e){try{n.container.addComponent(e)}catch(t){Me.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Ft(n){const e=n.name;if(us.has(e))return Me.debug(`There were multiple attempts to register component ${e}.`),!1;us.set(e,n);for(const t of si.values())Jr(t,n);for(const t of mu.values())Jr(t,n);return!0}function Ws(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function Te(n){return n==null?!1:n.settings!==void 0}/**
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
 */const gu={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Fe=new Pn("app","Firebase",gu);/**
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
 */class _u{constructor(e,t,i){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new vt("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw Fe.create("app-deleted",{appName:this._name})}}/**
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
 */const Kt=pu;function Ia(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const i={name:ds,automaticDataCollectionEnabled:!0,...e},s=i.name;if(typeof s!="string"||!s)throw Fe.create("bad-app-name",{appName:String(s)});if(t||(t=ga()),!t)throw Fe.create("no-options");const r=si.get(s);if(r)if(_t(t,r.options)){if(_t(i,r.config))return r;throw Fe.create("duplicate-app",{appName:s,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(i)})}else throw Fe.create("duplicate-app",{appName:s,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(t)});const o=new wd(s);for(const c of us.values())o.addComponent(c);const a=new _u(t,i,o);return si.set(s,a),a}function Ca(n=ds){const e=si.get(n);if(!e&&n===ds&&ga())return Ia();if(!e)throw Fe.create("no-app",{appName:n});return e}function nt(n,e,t){let i=fu[n]??n;t&&(i+=`-${t}`);const s=i.match(/\s|\//),r=e.match(/\s|\//);if(s||r){const o=[`Unable to register library "${i}" with version "${e}":`];s&&o.push(`library name "${i}" contains illegal characters (whitespace or "/")`),s&&r&&o.push("and"),r&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),Me.warn(o.join(" "));return}Ft(new vt(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}/**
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
 */const vu="firebase-heartbeat-database",bu=1,gn="firebase-heartbeat-store";let Yi=null;function Sa(){return Yi||(Yi=Md(vu,bu,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(gn)}catch(t){console.warn(t)}}}}).catch(n=>{throw Fe.create("idb-open",{originalErrorMessage:n.message})})),Yi}async function yu(n){try{const t=(await Sa()).transaction(gn),i=await t.objectStore(gn).get(Ta(n));return await t.done,i}catch(e){if(e instanceof ut)Me.warn(e.message);else{const t=Fe.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});Me.warn(t.message)}}}async function Qr(n,e){try{const i=(await Sa()).transaction(gn,"readwrite");await i.objectStore(gn).put(e,Ta(n)),await i.done}catch(t){if(t instanceof ut)Me.warn(t.message);else{const i=Fe.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});Me.warn(i.message)}}}function Ta(n){return`${n.name}!${n.options.appId}`}/**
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
 */const Eu=1024,wu=30;class Iu{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new Su(t),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){var e,t;try{const s=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=Xr();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(o=>o.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:s}),this._heartbeatsCache.heartbeats.length>wu){const o=Tu(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(i){Me.warn(i)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=Xr(),{heartbeatsToSend:i,unsentEntries:s}=Cu(this._heartbeatsCache.heartbeats),r=ti(JSON.stringify({version:2,heartbeats:i}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(t){return Me.warn(t),""}}}function Xr(){return new Date().toISOString().substring(0,10)}function Cu(n,e=Eu){const t=[];let i=n.slice();for(const s of n){const r=t.find(o=>o.agent===s.agent);if(r){if(r.dates.push(s.date),Zr(t)>e){r.dates.pop();break}}else if(t.push({agent:s.agent,dates:[s.date]}),Zr(t)>e){t.pop();break}i=i.slice(1)}return{heartbeatsToSend:t,unsentEntries:i}}class Su{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return cd()?ld().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await yu(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return Qr(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return Qr(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}}function Zr(n){return ti(JSON.stringify({version:2,heartbeats:n})).length}function Tu(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let i=1;i<n.length;i++)n[i].date<t&&(t=n[i].date,e=i);return e}/**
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
 */function Pu(n){Ft(new vt("platform-logger",e=>new Ud(e),"PRIVATE")),Ft(new vt("heartbeat",e=>new Iu(e),"PRIVATE")),nt(ls,Yr,n),nt(ls,Yr,"esm2020"),nt("fire-js","")}/**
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
 */const hs="firebase-js-sdk-policy",ku=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"];let Vn,Pa=!1;function ka(n){if(!ku.some(t=>n.startsWith(t)&&(n.length===t.length||n.charAt(t.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${n}`);return n}function Au(){if(Vn===void 0){Vn=null;const n=typeof window<"u"?window.trustedTypes:void 0;if(n!=null&&n.createPolicy)try{Vn=n.createPolicy(hs,{createScriptURL:ka})}catch{Pa=!0}}return Vn}function Ru(n,e){ka(e);const t=Au();if(t){n.src=t.createScriptURL(e);return}try{n.src=e}catch(i){throw Pa&&Me.error(`Unable to load ${e} because this page requires Trusted Types for scripts but does not allow the "${hs}" Trusted Types policy. To fix this, add "${hs}" to the trusted-types directive of the page's Content-Security-Policy.`),i}}/**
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
 */Pu("");var Nu="firebase",Ou="13.4.0";/**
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
 */nt(Nu,Ou,"app");function Aa(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const Du=Aa,Ra=new Pn("auth","Firebase",Aa());/**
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
 */const ri=new Us("@firebase/auth");function Kn(n,...e){ri.logLevel<=q.WARN&&ri.warn(`Auth (${Kt}): ${n}`,...e)}function Yn(n,...e){ri.logLevel<=q.ERROR&&ri.error(`Auth (${Kt}): ${n}`,...e)}/**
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
 */function Ne(n,...e){throw Vs(n,...e)}function De(n,...e){return Vs(n,...e)}function Bs(n,e,t){const i={...Du(),[e]:t};return new Pn("auth","Firebase",i).create(e,{appName:n.name})}function it(n){return Bs(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function Vs(n,...e){if(typeof n!="string"){const t=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=n.name),n._errorFactory.create(t,...i)}return Ra.create(n,...e)}function N(n,e,...t){if(!n)throw Vs(e,...t)}function Ue(n){const e="INTERNAL ASSERTION FAILED: "+n;throw Yn(e),new Error(e)}function $e(n,e){n||Ue(e)}/**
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
 */function ps(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.href)||""}function xu(){return eo()==="http:"||eo()==="https:"}function eo(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.protocol)||null}/**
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
 */function Mu(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(xu()||rd()||"connection"in navigator)?navigator.onLine:!0}function Lu(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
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
 */class An{constructor(e,t){this.shortDelay=e,this.longDelay=t,$e(t>e,"Short delay should be less than long delay!"),this.isMobile=Fs()||va()}get(){return Mu()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function $s(n,e){$e(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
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
 */class Na{static initialize(e,t,i){this.fetchImpl=e,t&&(this.headersImpl=t),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;Ue("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;Ue("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;Ue("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const Fu={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */const Uu=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],ju=new An(3e4,6e4);function ht(n,e){return n.tenantId&&!e.tenantId?{...e,tenantId:n.tenantId}:e}async function ze(n,e,t,i,s={}){return Oa(n,s,async()=>{let r={},o={};i&&(e==="GET"?o=i:r={body:JSON.stringify(i)});const a=Gt({...o,key:n.config.apiKey}).slice(1),c=await n._getAdditionalHeaders();c["Content-Type"]="application/json",n.languageCode&&(c["X-Firebase-Locale"]=n.languageCode);const d={method:e,headers:c,...r};return sd()||(d.referrerPolicy="strict-origin-when-cross-origin"),n.emulatorConfig&&kn(n.emulatorConfig.host)&&(d.credentials="include"),Na.fetch()(await Da(n,n.config.apiHost,t,a),d)})}async function Oa(n,e,t){n._canInitEmulator=!1;const i={...Fu,...e};try{const s=new Bu(n),r=await Promise.race([t(),s.promise]);s.clearNetworkTimeout();const o=await r.json();if("needConfirmation"in o)throw $n(n,"account-exists-with-different-credential",o);if(r.ok&&!("errorMessage"in o))return o;{const a=r.ok?o.errorMessage:o.error.message,[c,d]=a.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw $n(n,"credential-already-in-use",o);if(c==="EMAIL_EXISTS")throw $n(n,"email-already-in-use",o);if(c==="USER_DISABLED")throw $n(n,"user-disabled",o);const u=i[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw Bs(n,u,d);Ne(n,u)}}catch(s){if(s instanceof ut)throw s;Ne(n,"network-request-failed",{message:String(s)})}}async function Ai(n,e,t,i,s={}){const r=await ze(n,e,t,i,s);return"mfaPendingCredential"in r&&Ne(n,"multi-factor-auth-required",{_serverResponse:r}),r}async function Da(n,e,t,i){const s=`${e}${t}?${i}`,r=n,o=r.config.emulator?$s(n.config,s):`${n.config.apiScheme}://${s}`;return Uu.includes(t)&&(await r._persistenceManagerAvailable,r._getPersistenceType()==="COOKIE")?r._getPersistence()._getFinalTarget(o).toString():o}function Wu(n){switch(n){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}class Bu{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,i)=>{this.timer=setTimeout(()=>i(De(this.auth,"network-request-failed")),ju.get())})}}function $n(n,e,t){const i={appName:n.name};t.email&&(i.email=t.email),t.phoneNumber&&(i.phoneNumber=t.phoneNumber);const s=De(n,e,i);return s.customData._tokenResponse=t,s}function to(n){return n!==void 0&&n.enterprise!==void 0}class Vu{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(const t of this.recaptchaEnforcementState)if(t.provider&&t.provider===e)return Wu(t.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}}async function $u(n,e){return ze(n,"GET","/v2/recaptchaConfig",ht(n,e))}/**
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
 */async function Hu(n,e){return ze(n,"POST","/v1/accounts:delete",e)}async function oi(n,e){return ze(n,"POST","/v1/accounts:lookup",e)}/**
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
 */function cn(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function zu(n,e=!1){const t=ge(n),i=await t.getIdToken(e),s=Hs(i);N(s&&s.exp&&s.auth_time&&s.iat,t.auth,"internal-error");const r=typeof s.firebase=="object"?s.firebase:void 0,o=r==null?void 0:r.sign_in_provider;return{claims:s,token:i,authTime:cn(Ji(s.auth_time)),issuedAtTime:cn(Ji(s.iat)),expirationTime:cn(Ji(s.exp)),signInProvider:o||null,signInSecondFactor:(r==null?void 0:r.sign_in_second_factor)||null}}function Ji(n){return Number(n)*1e3}function Hs(n){const[e,t,i]=n.split(".");if(e===void 0||t===void 0||i===void 0)return Yn("JWT malformed, contained fewer than 3 sections"),null;try{const s=ni(t);return s?JSON.parse(s):(Yn("Failed to decode base64 JWT payload"),null)}catch(s){return Yn("Caught error parsing JWT payload as JSON",s==null?void 0:s.toString()),null}}function no(n){const e=Hs(n);return N(e,"internal-error"),N(typeof e.exp<"u","internal-error"),N(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function _n(n,e,t=!1){if(t)return e;try{return await e}catch(i){throw xa(i)&&n.auth.currentUser===n&&await n.auth.signOut(),i}}function xa(n){return n instanceof ut?n.code==="auth/user-disabled"||n.code==="auth/user-token-expired":!1}/**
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
 */class qu{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const i=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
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
 */class fs{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=cn(this.lastLoginAt),this.creationTime=cn(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function ai(n){var h;const e=n.auth,t=await n.getIdToken(),i=await _n(n,oi(e,{idToken:t}));N(i==null?void 0:i.users.length,e,"internal-error");const s=i.users[0];n._notifyReloadListener(s);const r=(h=s.providerUserInfo)!=null&&h.length?Ma(s.providerUserInfo):[],o=Ku(n.providerData,r),a=n.isAnonymous,c=!(n.email&&s.passwordHash)&&!(o!=null&&o.length),d=a?c:!1,u={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:o,metadata:new fs(s.createdAt,s.lastLoginAt),isAnonymous:d};Object.assign(n,u)}async function Gu(n){const e=ge(n);await ai(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function Ku(n,e){return[...n.filter(i=>!e.some(s=>s.providerId===i.providerId)),...e]}function Ma(n){return n.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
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
 */async function Yu(n,e){const t=await Oa(n,{},async()=>{const i=Gt({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:s,apiKey:r}=n.config,o=await Da(n,s,"/v1/token",`key=${r}`),a=await n._getAdditionalHeaders();a["Content-Type"]="application/x-www-form-urlencoded";const c={method:"POST",headers:a,body:i};return n.emulatorConfig&&kn(n.emulatorConfig.host)&&(c.credentials="include"),Na.fetch()(o,c)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function Ju(n,e){return ze(n,"POST","/v2/accounts:revokeToken",ht(n,e))}/**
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
 */class Nt{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e5}updateFromServerResponse(e){N(e.idToken,"internal-error"),N(typeof e.idToken<"u","internal-error"),N(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):no(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){N(e.length!==0,"internal-error");const t=no(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(N(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:i,refreshToken:s,expiresIn:r}=await Yu(e,t);this.updateTokensAndExpiration(i,s,Number(r))}updateTokensAndExpiration(e,t,i){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,t){const{refreshToken:i,accessToken:s,expirationTime:r}=t,o=new Nt;return i&&(N(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),s&&(N(typeof s=="string","internal-error",{appName:e}),o.accessToken=s),r&&(N(typeof r=="number","internal-error",{appName:e}),o.expirationTime=r),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new Nt,this.toJSON())}_performRefresh(){return Ue("not implemented")}}/**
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
 */function Ge(n,e){N(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class ke{constructor({uid:e,auth:t,stsTokenManager:i,...s}){this.providerId="firebase",this.proactiveRefresh=new qu(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=s.displayName||null,this.email=s.email||null,this.emailVerified=s.emailVerified||!1,this.phoneNumber=s.phoneNumber||null,this.photoURL=s.photoURL||null,this.isAnonymous=s.isAnonymous||!1,this.tenantId=s.tenantId||null,this.providerData=s.providerData?[...s.providerData]:[],this.metadata=new fs(s.createdAt||void 0,s.lastLoginAt||void 0)}async getIdToken(e){const t=await _n(this,this.stsTokenManager.getToken(this.auth,e));return N(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return zu(this,e)}reload(){return Gu(this)}_assign(e){this!==e&&(N(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new ke({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){N(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),t&&await ai(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(Te(this.auth.app))return Promise.reject(it(this.auth));const e=await this.getIdToken();return await _n(this,Hu(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const i=t.displayName??void 0,s=t.email??void 0,r=t.phoneNumber??void 0,o=t.photoURL??void 0,a=t.tenantId??void 0,c=t._redirectEventId??void 0,d=t.createdAt??void 0,u=t.lastLoginAt??void 0,{uid:h,emailVerified:p,isAnonymous:f,providerData:m,stsTokenManager:E}=t;N(h&&E,e,"internal-error");const P=Nt.fromJSON(this.name,E);N(typeof h=="string",e,"internal-error"),Ge(i,e.name),Ge(s,e.name),N(typeof p=="boolean",e,"internal-error"),N(typeof f=="boolean",e,"internal-error"),Ge(r,e.name),Ge(o,e.name),Ge(a,e.name),Ge(c,e.name),Ge(d,e.name),Ge(u,e.name);const F=new ke({uid:h,auth:e,email:s,emailVerified:p,displayName:i,isAnonymous:f,photoURL:o,phoneNumber:r,tenantId:a,stsTokenManager:P,createdAt:d,lastLoginAt:u});return m&&Array.isArray(m)&&(F.providerData=m.map($=>({...$}))),c&&(F._redirectEventId=c),F}static async _fromIdTokenResponse(e,t,i=!1){const s=new Nt;s.updateFromServerResponse(t);const r=new ke({uid:t.localId,auth:e,stsTokenManager:s,isAnonymous:i});return await ai(r),r}static async _fromGetAccountInfoResponse(e,t,i){const s=t.users[0];N(s.localId!==void 0,"internal-error");const r=s.providerUserInfo!==void 0?Ma(s.providerUserInfo):[],o=!(s.email&&s.passwordHash)&&!(r!=null&&r.length),a=new Nt;a.updateFromIdToken(i);const c=new ke({uid:s.localId,auth:e,stsTokenManager:a,isAnonymous:o}),d={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:r,metadata:new fs(s.createdAt,s.lastLoginAt),isAnonymous:!(s.email&&s.passwordHash)&&!(r!=null&&r.length)};return Object.assign(c,d),c}}/**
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
 */const io=new Map;function je(n){$e(n instanceof Function,"Expected a class definition");let e=io.get(n);return e?($e(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,io.set(n,e),e)}/**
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
 */class La{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}La.type="NONE";const so=La;/**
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
 */function Jn(n,e,t){return`firebase:${n}:${e}:${t}`}class gt{constructor(e,t,i){this.persistence=e,this.auth=t,this.userKey=i;const{config:s,name:r}=this.auth;this.fullUserKey=Jn(this.userKey,s.apiKey,r),this.fullPersistenceKey=Jn("persistence",s.apiKey,r),this.boundEventHandler=t._onStorageEvent.bind(t);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await oi(this.auth,{idToken:e}).catch(()=>{});return t?ke._fromGetAccountInfoResponse(this.auth,t,e):null}return ke._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,i="authUser"){if(!t.length)return new gt(je(so),e,i);const s=Jn(i,e.config.apiKey,e.name);let r=null,o=null;const a=new Set;for(const p of t){let f=null;try{f=await p._get(s)}catch{a.add(p);continue}try{if(f){let m;if(typeof f=="string"){const E=await oi(e,{idToken:f}).catch(()=>{});if(!E)break;m=await ke._fromGetAccountInfoResponse(e,E,f)}else m=ke._fromJSON(e,f);r=m,o=p;break}}catch{}}const c=(await Promise.all(t.map(async p=>{try{if(await p._isAvailable())return p;p._lastProbeTimedOut&&a.add(p)}catch{return}}))).filter(p=>p);let d=c[0]||je(so),u=null;o&&r&&(o!==d&&(u=r),d=o);const h=c.filter(p=>p._shouldAllowMigration);return!d._shouldAllowMigration||!h.length?new gt(d,e,i):(d=h[0],u&&await d._set(s,u.toJSON()),await Promise.all(t.map(async p=>{if(p!==d&&!a.has(p))try{await p._remove(s)}catch{}})),new gt(d,e,i))}}/**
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
 */function ro(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(Wa(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Fa(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Va(e))return"Blackberry";if($a(e))return"Webos";if(Ua(e))return"Safari";if((e.includes("chrome/")||ja(e))&&!e.includes("edge/"))return"Chrome";if(Ba(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=n.match(t);if((i==null?void 0:i.length)===2)return i[1]}return"Other"}function Fa(n=me()){return/firefox\//i.test(n)}function Ua(n=me()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function ja(n=me()){return/crios\//i.test(n)}function Wa(n=me()){return/iemobile/i.test(n)}function Ba(n=me()){return/android/i.test(n)}function Va(n=me()){return/blackberry/i.test(n)}function $a(n=me()){return/webos/i.test(n)}function zs(n=me()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function Qu(n=me()){var e;return zs(n)&&!!((e=window.navigator)!=null&&e.standalone)}function Xu(){return od()&&document.documentMode===10}function Ha(n=me()){return zs(n)||Ba(n)||$a(n)||Va(n)||/windows phone/i.test(n)||Wa(n)}/**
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
 */function za(n,e=[]){let t;switch(n){case"Browser":t=ro(me());break;case"Worker":t=`${ro(me())}-${n}`;break;default:t=n}const i=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Kt}/${i}`}/**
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
 */class Zu{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const i=r=>new Promise((o,a)=>{try{const c=e(r);o(c)}catch(c){a(c)}});i.onAbort=t,this.queue.push(i);const s=this.queue.length-1;return()=>{this.queue[s]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const i of this.queue)await i(e),i.onAbort&&t.push(i.onAbort)}catch(i){t.reverse();for(const s of t)try{s()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i==null?void 0:i.message})}}}/**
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
 */async function eh(n,e={}){return ze(n,"GET","/v2/passwordPolicy",ht(n,e))}/**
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
 */const th=6;class nh{constructor(e){var i;const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??th,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((i=e.allowedNonAlphanumericCharacters)==null?void 0:i.join(""))??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const i=this.customStrengthOptions.minPasswordLength,s=this.customStrengthOptions.maxPasswordLength;i&&(t.meetsMinPasswordLength=e.length>=i),s&&(t.meetsMaxPasswordLength=e.length<=s)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let i;for(let s=0;s<e.length;s++)i=e.charAt(s),this.updatePasswordCharacterOptionsStatuses(t,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,t,i,s,r){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=s)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=r))}}/**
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
 */class ih{constructor(e,t,i,s){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=i,this.config=s,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new oo(this),this.idTokenSubscription=new oo(this),this.beforeStateQueue=new Zu(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Ra,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=s.sdkClientVersion,this._persistenceManagerAvailable=new Promise(r=>this._resolvePersistenceManagerAvailable=r)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=je(t)),this._initializationPromise=this.queue(async()=>{var i,s,r;if(!this._deleted){try{this.persistenceManager=await gt.create(this,e)}catch(o){Kn(`Failed to initialize persistence: ${o}`),this.persistenceManager=await gt.create(this,[])}finally{(i=this._resolvePersistenceManagerAvailable)==null||i.call(this)}if(!this._deleted){if((s=this._popupRedirectResolver)!=null&&s._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(o){Kn(`Failed to initialize current user: ${o}`)}this.lastNotifiedUid=((r=this.currentUser)==null?void 0:r.uid)||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await oi(this,{idToken:e}),i=await ke._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(i)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var r;if(Te(this.app)){const o=this.app.settings.authIdToken;return o?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(a,a))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let i=t,s=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const o=(r=this.redirectUser)==null?void 0:r._redirectEventId,a=i==null?void 0:i._redirectEventId,c=await this.tryRedirectSignIn(e);(!o||o===a)&&(c!=null&&c.user)&&(i=c.user,s=!0)}if(!i)return this.directlySetCurrentUser(null);if(!i._redirectEventId){if(s)try{await this.beforeStateQueue.runMiddleware(i)}catch(o){i=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return i?this.reloadAndSetCurrentUserOrClear(i):this.directlySetCurrentUser(null)}return N(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===i._redirectEventId?this.directlySetCurrentUser(i):this.reloadAndSetCurrentUserOrClear(i)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await ai(e)}catch(t){if(xa(t))return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Lu()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(Te(this.app))return Promise.reject(it(this));const t=e?ge(e):null;return t&&N(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&N(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return Te(this.app)?Promise.reject(it(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return Te(this.app)?Promise.reject(it(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(je(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await eh(this),t=new nh(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Pn("auth","Firebase",e())}onAuthStateChanged(e,t,i){return this.registerStateListener(this.authStateSubscription,e,t,i)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,i){return this.registerStateListener(this.idTokenSubscription,e,t,i)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const i=this.onAuthStateChanged(()=>{i(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(i.tenantId=this.tenantId),await Ju(this,i)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)==null?void 0:e.toJSON()}}async _setRedirectUser(e,t){const i=await this.getOrInitRedirectPersistenceManager(t);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&je(e)||this._popupRedirectResolver;N(t,this,"argument-error"),this.redirectPersistenceManager=await gt.create(this,[je(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,i;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)==null?void 0:t._redirectEventId)===e?this._currentUser:((i=this.redirectUser)==null?void 0:i._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=((t=this.currentUser)==null?void 0:t.uid)??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,i,s){if(this._deleted)return()=>{};const r=typeof t=="function"?t:t.next.bind(t);let o=!1;const a=this._isInitialized?Promise.resolve():this._initializationPromise;if(N(a,this,"internal-error"),a.then(()=>{o||r(this.currentUser)}).catch(c=>{if(!o)if(typeof t!="function"&&t.error)t.error(c);else if(i)i(c);else throw c}),typeof t=="function"){const c=e.addObserver(t,i,s);return()=>{o=!0,c()}}else{const c=e.addObserver(t);return()=>{o=!0,c()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(t){const i=(t==null?void 0:t.message)||String(t),s=Bs(this,"internal-error",`An internal AuthError has occurred: ${i}`);throw s.customData={originalError:t},s}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return N(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=za(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var s;const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await((s=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:s.getHeartbeatsHeader());t&&(e["X-Firebase-Client"]=t);const i=await this._getAppCheckToken();return i&&(e["X-Firebase-AppCheck"]=i),e}async _getAppCheckToken(){var t;if(Te(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await((t=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:t.getToken());return e!=null&&e.error&&Kn(`Error while retrieving App Check token: ${e.error}`),e==null?void 0:e.token}}function Ct(n){return ge(n)}class oo{constructor(e){this.auth=e,this.observer=null,this.addObserver=md(t=>this.observer=t)}get next(){return N(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */let Ri={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function sh(n){Ri=n}function qa(n){return Ri.loadJS(n)}function rh(){return Ri.recaptchaEnterpriseScript}function oh(){return Ri.gapiScript}function ah(n){return`__${n}${Math.floor(Math.random()*1e6)}`}class ch{constructor(){this.enterprise=new lh}ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}class lh{ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}/**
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
 */const dh="recaptcha-enterprise",Ga="NO_RECAPTCHA",ao="onFirebaseAuthREInstanceReady";class Ke{constructor(e){this.type=dh,this.auth=Ct(e)}async verify(e="verify",t=!1){async function i(r){if(!t){if(r.tenantId==null&&r._agentRecaptchaConfig!=null)return r._agentRecaptchaConfig.siteKey;if(r.tenantId!=null&&r._tenantRecaptchaConfigs[r.tenantId]!==void 0)return r._tenantRecaptchaConfigs[r.tenantId].siteKey}return new Promise(async(o,a)=>{$u(r,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(c=>{if(c.recaptchaKey===void 0)a(new Error("recaptcha Enterprise site key undefined"));else{const d=new Vu(c);return r.tenantId==null?r._agentRecaptchaConfig=d:r._tenantRecaptchaConfigs[r.tenantId]=d,o(d.siteKey)}}).catch(c=>{a(c)})})}function s(r,o,a){const c=window.grecaptcha;to(c)?c.enterprise.ready(()=>{c.enterprise.execute(r,{action:e}).then(d=>{o(d)}).catch(()=>{o(Ga)})}):a(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new ch().execute("siteKey",{action:"verify"}):new Promise((r,o)=>{i(this.auth).then(async a=>{if(!t&&to(window.grecaptcha)&&Ke.scriptInjectionDeferred)await Ke.scriptInjectionDeferred.promise,s(a,r,o);else{if(typeof window>"u"){o(new Error("RecaptchaVerifier is only supported in browser"));return}let c=rh();c.length!==0&&(c+=a+`&onload=${ao}`),Ke.scriptInjectionDeferred=new qt,window[ao]=()=>{var d;(d=Ke.scriptInjectionDeferred)==null||d.resolve()},qa(c).then(()=>{var d;return(d=Ke.scriptInjectionDeferred)==null?void 0:d.promise}).then(()=>{s(a,r,o)}).catch(d=>{o(d)})}}).catch(a=>{o(a)})})}}Ke.scriptInjectionDeferred=null;async function co(n,e,t,i=!1,s=!1){const r=new Ke(n);let o;if(s)o=Ga;else try{o=await r.verify(t)}catch{o=await r.verify(t,!0)}const a={...e};if(t==="mfaSmsEnrollment"||t==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in a){const c=a.phoneEnrollmentInfo.phoneNumber,d=a.phoneEnrollmentInfo.recaptchaToken;Object.assign(a,{phoneEnrollmentInfo:{phoneNumber:c,recaptchaToken:d,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in a){const c=a.phoneSignInInfo.recaptchaToken;Object.assign(a,{phoneSignInInfo:{recaptchaToken:c,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return a}return i?Object.assign(a,{captchaResp:o}):Object.assign(a,{captchaResponse:o}),Object.assign(a,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(a,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),a}async function ms(n,e,t,i,s){var r;if((r=n._getRecaptchaConfig())!=null&&r.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){const o=await co(n,e,t,t==="getOobCode");return i(n,o)}else return i(n,e).catch(async o=>{if(o.code==="auth/missing-recaptcha-token"){console.log(`${t} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);const a=await co(n,e,t,t==="getOobCode");return i(n,a)}else return Promise.reject(o)})}/**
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
 */function uh(n,e){const t=Ws(n,"auth");if(t.isInitialized()){const s=t.getImmediate(),r=t.getOptions();if(_t(r,e??{}))return s;Ne(s,"already-initialized")}return t.initialize({options:e})}function hh(n,e){const t=(e==null?void 0:e.persistence)||[],i=(Array.isArray(t)?t:[t]).map(je);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(i,e==null?void 0:e.popupRedirectResolver)}function ph(n,e,t){const i=Ct(n);N(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");const s=!1,r=Ka(e),{host:o,port:a}=fh(e),c=a===null?"":`:${a}`,d={url:`${r}//${o}${c}/`},u=Object.freeze({host:o,port:a,protocol:r.replace(":",""),options:Object.freeze({disableWarnings:s})});if(!i._canInitEmulator){N(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),N(_t(d,i.config.emulator)&&_t(u,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=d,i.emulatorConfig=u,i.settings.appVerificationDisabledForTesting=!0,kn(o)?ya(`${r}//${o}${c}`):mh()}function Ka(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function fh(n){const e=Ka(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const i=t[2].split("@").pop()||"",s=/^(\[[^\]]+\])(:|$)/.exec(i);if(s){const r=s[1];return{host:r,port:lo(i.substr(r.length+1))}}else{const[r,o]=i.split(":");return{host:r,port:lo(o)}}}function lo(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function mh(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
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
 */class qs{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return Ue("not implemented")}_getIdTokenResponse(e){return Ue("not implemented")}_linkToIdToken(e,t){return Ue("not implemented")}_getReauthenticationResolver(e){return Ue("not implemented")}}async function gh(n,e){return ze(n,"POST","/v1/accounts:signUp",e)}/**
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
 */async function _h(n,e){return Ai(n,"POST","/v1/accounts:signInWithPassword",ht(n,e))}async function vh(n,e){return ze(n,"POST","/v1/accounts:sendOobCode",ht(n,e))}async function bh(n,e){return vh(n,e)}/**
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
 */async function yh(n,e){return Ai(n,"POST","/v1/accounts:signInWithEmailLink",ht(n,e))}async function Eh(n,e){return Ai(n,"POST","/v1/accounts:signInWithEmailLink",ht(n,e))}/**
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
 */class vn extends qs{constructor(e,t,i,s=null){super("password",i),this._email=e,this._password=t,this._tenantId=s}static _fromEmailAndPassword(e,t){return new vn(e,t,"password")}static _fromEmailAndCode(e,t,i=null){return new vn(e,t,"emailLink",i)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e;if(t!=null&&t.email&&(t!=null&&t.password)){if(t.signInMethod==="password")return this._fromEmailAndPassword(t.email,t.password);if(t.signInMethod==="emailLink")return this._fromEmailAndCode(t.email,t.password,t.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":const t={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return ms(e,t,"signInWithPassword",_h);case"emailLink":return yh(e,{email:this._email,oobCode:this._password});default:Ne(e,"internal-error")}}async _linkToIdToken(e,t){switch(this.signInMethod){case"password":const i={idToken:t,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return ms(e,i,"signUpPassword",gh);case"emailLink":return Eh(e,{idToken:t,email:this._email,oobCode:this._password});default:Ne(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}}/**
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
 */async function Ot(n,e){return Ai(n,"POST","/v1/accounts:signInWithIdp",ht(n,e))}/**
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
 */const wh="http://localhost";class bt extends qs{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new bt(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):Ne("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:s,...r}=t;if(!i||!s)return null;const o=new bt(i,s);return o.idToken=r.idToken||void 0,o.accessToken=r.accessToken||void 0,o.secret=r.secret,o.nonce=r.nonce,o.pendingToken=r.pendingToken||null,o}_getIdTokenResponse(e){const t=this.buildRequest();return Ot(e,t)}_linkToIdToken(e,t){const i=this.buildRequest();return i.idToken=t,Ot(e,i)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,Ot(e,t)}buildRequest(){const e={requestUri:wh,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=Gt(t)}return e}}/**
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
 */function Ih(n){switch(n){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function Ch(n){const e=on(an(n)).link,t=e?on(an(e)).deep_link_id:null,i=on(an(n)).deep_link_id;return(i?on(an(i)).link:null)||i||t||e||n}class Gs{constructor(e){const t=on(an(e)),i=t.apiKey??null,s=t.oobCode??null,r=Ih(t.mode??null);N(i&&s&&r,"argument-error"),this.apiKey=i,this.operation=r,this.code=s,this.continueUrl=t.continueUrl??null,this.languageCode=t.lang??null,this.tenantId=t.tenantId??null}static parseLink(e){const t=Ch(e);try{return new Gs(t)}catch{return null}}}/**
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
 */class Yt{constructor(){this.providerId=Yt.PROVIDER_ID}static credential(e,t){return vn._fromEmailAndPassword(e,t)}static credentialWithLink(e,t){const i=Gs.parseLink(t);return N(i,"argument-error"),vn._fromEmailAndCode(e,i.code,i.tenantId)}}Yt.PROVIDER_ID="password";Yt.EMAIL_PASSWORD_SIGN_IN_METHOD="password";Yt.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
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
 */class Ya{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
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
 */class Rn extends Ya{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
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
 */class Ye extends Rn{constructor(){super("facebook.com")}static credential(e){return bt._fromParams({providerId:Ye.PROVIDER_ID,signInMethod:Ye.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Ye.credentialFromTaggedObject(e)}static credentialFromError(e){return Ye.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Ye.credential(e.oauthAccessToken)}catch{return null}}}Ye.FACEBOOK_SIGN_IN_METHOD="facebook.com";Ye.PROVIDER_ID="facebook.com";/**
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
 */class Je extends Rn{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return bt._fromParams({providerId:Je.PROVIDER_ID,signInMethod:Je.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return Je.credentialFromTaggedObject(e)}static credentialFromError(e){return Je.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:i}=e;if(!t&&!i)return null;try{return Je.credential(t,i)}catch{return null}}}Je.GOOGLE_SIGN_IN_METHOD="google.com";Je.PROVIDER_ID="google.com";/**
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
 */class Qe extends Rn{constructor(){super("github.com")}static credential(e){return bt._fromParams({providerId:Qe.PROVIDER_ID,signInMethod:Qe.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Qe.credentialFromTaggedObject(e)}static credentialFromError(e){return Qe.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Qe.credential(e.oauthAccessToken)}catch{return null}}}Qe.GITHUB_SIGN_IN_METHOD="github.com";Qe.PROVIDER_ID="github.com";/**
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
 */class Xe extends Rn{constructor(){super("twitter.com")}static credential(e,t){return bt._fromParams({providerId:Xe.PROVIDER_ID,signInMethod:Xe.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return Xe.credentialFromTaggedObject(e)}static credentialFromError(e){return Xe.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:i}=e;if(!t||!i)return null;try{return Xe.credential(t,i)}catch{return null}}}Xe.TWITTER_SIGN_IN_METHOD="twitter.com";Xe.PROVIDER_ID="twitter.com";/**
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
 */class Ut{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,i,s=!1){const r=await ke._fromIdTokenResponse(e,i,s),o=uo(i);return new Ut({user:r,providerId:o,_tokenResponse:i,operationType:t})}static async _forOperation(e,t,i){await e._updateTokensIfNecessary(i,!0);const s=uo(i);return new Ut({user:e,providerId:s,_tokenResponse:i,operationType:t})}}function uo(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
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
 */class ci extends ut{constructor(e,t,i,s){super(t.code,t.message),this.operationType=i,this.user=s,Object.setPrototypeOf(this,ci.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,t,i,s){return new ci(e,t,i,s)}}function Ja(n,e,t,i){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(r=>{throw r.code==="auth/multi-factor-auth-required"?ci._fromErrorAndOperation(n,r,e,i):r})}async function Sh(n,e,t=!1){const i=await _n(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return Ut._forOperation(n,"link",i)}/**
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
 */async function Th(n,e,t=!1){const{auth:i}=n;if(Te(i.app))return Promise.reject(it(i));const s="reauthenticate";try{const r=await _n(n,Ja(i,s,e,n),t);N(r.idToken,i,"internal-error");const o=Hs(r.idToken);N(o,i,"internal-error");const{sub:a}=o;return N(n.uid===a,i,"user-mismatch"),Ut._forOperation(n,s,r)}catch(r){throw(r==null?void 0:r.code)==="auth/user-not-found"&&Ne(i,"user-mismatch"),r}}/**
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
 */async function Qa(n,e,t=!1){if(Te(n.app))return Promise.reject(it(n));const i="signIn",s=await Ja(n,i,e),r=await Ut._fromIdTokenResponse(n,i,s);return t||await n._updateCurrentUser(r.user),r}async function Ph(n,e){return Qa(Ct(n),e)}/**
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
 */async function kh(n){const e=Ct(n);e._getPasswordPolicyInternal()&&await e._updatePasswordPolicy()}async function Ah(n,e,t){const i=Ct(n);await ms(i,{requestType:"PASSWORD_RESET",email:e,clientType:"CLIENT_TYPE_WEB"},"getOobCode",bh)}function Rh(n,e,t){return Te(n.app)?Promise.reject(it(n)):Ph(ge(n),Yt.credential(e,t)).catch(async i=>{throw i.code==="auth/password-does-not-meet-requirements"&&kh(n),i})}function Nh(n,e,t,i){return ge(n).onIdTokenChanged(e,t,i)}function Oh(n,e,t){return ge(n).beforeAuthStateChanged(e,t)}function Dh(n,e,t,i){return ge(n).onAuthStateChanged(e,t,i)}function Ks(n){return ge(n).signOut()}const li="__sak";/**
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
 */class Xa{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(li,"1"),this.storage.removeItem(li),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const xh=1e3,Mh=10;class Za extends Xa{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Ha(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const i=this.storage.getItem(t),s=this.localCache[t];i!==s&&e(t,s,i)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,a,c)=>{this.notifyListeners(o,c)});return}const i=e.key;t?this.detachListener():this.stopPolling();const s=()=>{const o=this.storage.getItem(i);!t&&this.localCache[i]===o||this.notifyListeners(i,o)},r=this.storage.getItem(i);Xu()&&r!==e.newValue&&e.newValue!==e.oldValue?setTimeout(s,Mh):s()}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const s of Array.from(i))s(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:i}),!0)})},xh)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}Za.type="LOCAL";const Lh=Za;/**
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
 */class ec extends Xa{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}ec.type="SESSION";const tc=ec;/**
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
 */function Fh(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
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
 */class Ni{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(s=>s.isListeningto(e));if(t)return t;const i=new Ni(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:i,eventType:s,data:r}=t.data,o=this.handlersMap[s];if(!(o!=null&&o.size))return;t.ports[0].postMessage({status:"ack",eventId:i,eventType:s});const a=Array.from(o).map(async d=>d(t.origin,r)),c=await Fh(a);t.ports[0].postMessage({status:"done",eventId:i,eventType:s,response:c})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Ni.receivers=[];/**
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
 */function Ys(n="",e=10){let t="";for(let i=0;i<e;i++)t+=Math.floor(Math.random()*10);return n+t}/**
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
 */class Uh{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,i=50){const s=typeof MessageChannel<"u"?new MessageChannel:null;if(!s)throw new Error("connection_unavailable");let r,o;return new Promise((a,c)=>{const d=Ys("",20);s.port1.start();const u=setTimeout(()=>{c(new Error("unsupported_event"))},i);o={messageChannel:s,onMessage(h){const p=h;if(p.data.eventId===d)switch(p.data.status){case"ack":clearTimeout(u),r=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(r),a(p.data.response);break;default:clearTimeout(u),clearTimeout(r),c(new Error("invalid_response"));break}}},this.handlers.add(o),s.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[s.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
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
 */function xe(){return window}function jh(n){xe().location.href=n}/**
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
 */function nc(){return typeof xe().WorkerGlobalScope<"u"&&typeof xe().importScripts=="function"}async function Wh(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function Bh(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)==null?void 0:n.controller)||null}function Vh(){return nc()?self:null}/**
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
 */const ic="firebaseLocalStorageDb",$h=1,di="firebaseLocalStorage",sc="fbase_key",Hh=800,zh=3,ho=800,Oi=2500,ln="DB_TIMEOUT";class Nn{constructor(e){this.request=e}toPromise(e=Oi){return new Promise((t,i)=>{let s=!1;const r=setTimeout(()=>{var o;if(!s){s=!0;try{(o=this.request.transaction)==null||o.abort()}catch{}i(new Error(ln))}},e);this.request.addEventListener("success",()=>{s||(s=!0,clearTimeout(r),t(this.request.result))}),this.request.addEventListener("error",()=>{s||(s=!0,clearTimeout(r),i(this.request.error))})})}}function Di(n,e){return n.transaction([di],e?"readwrite":"readonly").objectStore(di)}function qh(){const n=indexedDB.deleteDatabase(ic);return new Nn(n).toPromise()}function rc(){const n=indexedDB.open(ic,$h);return new Promise((e,t)=>{let i=!1;const s=setTimeout(()=>{i||(i=!0,t(new Error(ln)))},Oi);n.addEventListener("error",()=>{i||(i=!0,clearTimeout(s),t(n.error))}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore(di,{keyPath:sc})}catch(o){i||(i=!0,clearTimeout(s),t(o))}}),n.addEventListener("success",async()=>{const r=n.result;if(i){r.close();return}if(clearTimeout(s),r.objectStoreNames.contains(di))i=!0,e(r);else{r.close();try{await qh();const o=await rc();i=!0,e(o)}catch(o){i||(i=!0,t(o))}}})})}async function po(n,e,t,i=Oi){const s=Di(n,!0).put({[sc]:e,value:t});return new Nn(s).toPromise(i)}async function Gh(n,e){const t=Di(n,!1).get(e),i=await new Nn(t).toPromise();return i===void 0?null:i.value}function fo(n,e,t=Oi){const i=Di(n,!0).delete(e);return new Nn(i).toPromise(t)}class oc{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this._lastProbeTimedOut=!1,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){if(this.dbPromise)return this.dbPromise;const e=rc();return this.dbPromise=e,e.catch(()=>{this.dbPromise===e&&(this.dbPromise=null)}),e}async _withRetries(e){let t=0;for(;;){let i,s=null;try{const r=this._openDb();return s=this.dbPromise,i=await r,await e(i)}catch(r){if(i)i.close(),s&&this.dbPromise===s&&(this.dbPromise=null);else if(this.dbPromise&&this.dbPromise===s){const a=this.dbPromise;this.dbPromise=null;try{(await a).close()}catch{}}if(r instanceof Error&&r.message===ln||t++>zh)throw r}}}async initializeServiceWorkerMessaging(){return nc()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Ni._getInstance(Vh()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var t,i;if(this.activeServiceWorker=await Wh(),!this.activeServiceWorker)return;this.sender=new Uh(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&(t=e[0])!=null&&t.fulfilled&&(i=e[0])!=null&&i.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||Bh()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){this._lastProbeTimedOut=!1;try{return indexedDB?(await this._withRetries(async e=>{await po(e,li,"1",ho),await fo(e,li,ho)}),!0):!1}catch(e){this._lastProbeTimedOut=e instanceof Error&&e.message===ln}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(i=>po(i,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){try{const t=await this._withRetries(i=>Gh(i,e));return this.localCache[e]=t,t}catch(t){if(t instanceof Error&&t.message===ln&&this.localCache[e]!=null)return this.localCache[e];throw t}}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>fo(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){if(this.isClosing)return[];try{const e=await this._withRetries(s=>{const r=Di(s,!1).getAll();return new Nn(r).toPromise()});if(this.isClosing)return[];if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],i=new Set;if(e.length!==0)for(const{fbase_key:s,value:r}of e)i.add(s),JSON.stringify(this.localCache[s])!==JSON.stringify(r)&&(this.notifyListeners(s,r),t.push(s));for(const s of Object.keys(this.localCache))this.localCache[s]&&!i.has(s)&&(this.notifyListeners(s,null),t.push(s));return t}catch(e){return this.isClosing||Kn(`Firebase Auth cross-tab polling failed with error: ${e}`),[]}}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const s of Array.from(i))s(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Hh)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,e in this.localCache||this._get(e).catch(()=>{})),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}oc.type="LOCAL";const Kh=oc;new An(3e4,6e4);/**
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
 */function Yh(n,e){return e?je(e):(N(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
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
 */class Js extends qs{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Ot(e,this._buildIdpRequest())}_linkToIdToken(e,t){return Ot(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return Ot(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function Jh(n){return Qa(n.auth,new Js(n),n.bypassAuthState)}function Qh(n){const{auth:e,user:t}=n;return N(t,e,"internal-error"),Th(t,new Js(n),n.bypassAuthState)}async function Xh(n){const{auth:e,user:t}=n;return N(t,e,"internal-error"),Sh(t,new Js(n),n.bypassAuthState)}/**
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
 */class ac{constructor(e,t,i,s,r=!1){this.auth=e,this.resolver=i,this.user=s,this.bypassAuthState=r,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{if(this.eventManager=await this.resolver._initialize(this.auth),!this.pendingPromise||(await this.onExecution(),!this.pendingPromise))return;this.eventManager.registerConsumer(this)}catch(i){this.pendingPromise&&this.reject(i)}})}async onAuthEvent(e){if(!this.pendingPromise)return;const{urlResponse:t,sessionId:i,postBody:s,tenantId:r,error:o,type:a}=e;if(o){this.reject(o);return}const c={auth:this.auth,requestUri:t,sessionId:i,tenantId:r||void 0,postBody:s||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(a)(c))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Jh;case"linkViaPopup":case"linkViaRedirect":return Xh;case"reauthViaPopup":case"reauthViaRedirect":return Qh;default:Ne(this.auth,"internal-error")}}resolve(e){$e(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){$e(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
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
 */const Zh=new An(2e3,1e4);class At extends ac{constructor(e,t,i,s,r){super(e,t,s,r),this.provider=i,this.authWindow=null,this.pollId=null,At.currentPopupAction&&At.currentPopupAction.cancel(),At.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return N(e,this.auth,"internal-error"),e}async onExecution(){$e(this.filter.length===1,"Popup operations only handle one event");const e=Ys();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(De(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)==null?void 0:e.associatedEvent)||null}cancel(){this.reject(De(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,At.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,i;if((i=(t=this.authWindow)==null?void 0:t.window)!=null&&i.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(De(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,Zh.get())};e()}}At.currentPopupAction=null;/**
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
 */const ep="pendingRedirect",Qn=new Map;class tp extends ac{constructor(e,t,i=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,i),this.eventId=null}async execute(){let e=Qn.get(this.auth._key());if(!e){try{const i=await np(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(i)}catch(t){e=()=>Promise.reject(t)}Qn.set(this.auth._key(),e)}return this.bypassAuthState||Qn.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function np(n,e){const t=rp(e),i=sp(n);if(!await i._isAvailable())return!1;const s=await i._get(t)==="true";return await i._remove(t),s}function ip(n,e){Qn.set(n._key(),e)}function sp(n){return je(n._redirectPersistence)}function rp(n){return Jn(ep,n.config.apiKey,n.name)}async function op(n,e,t=!1){if(Te(n.app))return Promise.reject(it(n));const i=Ct(n),s=Yh(i,e),o=await new tp(i,s,t).execute();return o&&!t&&(delete o.user._redirectEventId,await i._persistUserIfCurrent(o.user),await i._setRedirectUser(null,e)),o}/**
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
 */const ap=600*1e3;class cp{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(i=>{this.isEventForConsumer(e,i)&&(t=!0,this.sendToConsumer(e,i),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!lp(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var i;if(e.error&&!cc(e)){const s=((i=e.error.code)==null?void 0:i.split("auth/")[1])||"internal-error";t.onError(De(this.auth,s))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const i=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&i}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=ap&&this.cachedEventUids.clear(),this.cachedEventUids.has(mo(e))}saveEventToCache(e){this.cachedEventUids.add(mo(e)),this.lastProcessedEventTime=Date.now()}}function mo(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function cc({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function lp(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return cc(n);default:return!1}}/**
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
 */async function dp(n,e={}){return ze(n,"GET","/v1/projects",e)}/**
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
 */const up=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,hp=/^https?/;async function pp(n){if(n.config.emulator)return;const{authorizedDomains:e}=await dp(n);for(const t of e)try{if(fp(t))return}catch{}Ne(n,"unauthorized-domain")}function fp(n){const e=ps(),{protocol:t,hostname:i}=new URL(e);if(n.startsWith("chrome-extension://")){const o=new URL(n);return o.hostname===""&&i===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&o.hostname===i}if(!hp.test(t))return!1;if(up.test(n))return i===n;const s=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+s+"|"+s+")$","i").test(i)}/**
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
 */const mp=new An(3e4,6e4);function go(){const n=xe().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function gp(n){return new Promise((e,t)=>{var s,r,o;function i(){go(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{go(),t(De(n,"network-request-failed"))},timeout:mp.get()})}if((r=(s=xe().gapi)==null?void 0:s.iframes)!=null&&r.Iframe)e(gapi.iframes.getContext());else if((o=xe().gapi)!=null&&o.load)i();else{const a=ah("iframefcb");return xe()[a]=()=>{gapi.load?i():t(De(n,"network-request-failed"))},qa(`${oh()}?onload=${a}`).catch(c=>t(c))}}).catch(e=>{throw Xn=null,e})}let Xn=null;function _p(n){return Xn=Xn||gp(n),Xn}/**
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
 */const vp=new An(5e3,15e3),bp="__/auth/iframe",yp="emulator/auth/iframe",Ep={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},wp=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Ip(n){const e=n.config;N(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?$s(e,yp):`https://${n.config.authDomain}/${bp}`,i={apiKey:e.apiKey,appName:n.name,v:Kt},s=wp.get(n.config.apiHost);s&&(i.eid=s);const r=n._getFrameworks();return r.length&&(i.fw=r.join(",")),`${t}?${Gt(i).slice(1)}`}async function Cp(n){const e=await _p(n),t=xe().gapi;return N(t,n,"internal-error"),e.open({where:document.body,url:Ip(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:Ep,dontclear:!0},i=>new Promise(async(s,r)=>{await i.restyle({setHideOnLeave:!1});const o=De(n,"network-request-failed"),a=xe().setTimeout(()=>{r(o)},vp.get());function c(){xe().clearTimeout(a),s(i)}i.ping(c).then(c,()=>{r(o)})}))}/**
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
 */const Sp={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Tp=500,Pp=600,kp="_blank",Ap="http://localhost";class _o{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function Rp(n,e,t,i=Tp,s=Pp){const r=Math.max((window.screen.availHeight-s)/2,0).toString(),o=Math.max((window.screen.availWidth-i)/2,0).toString();let a="";const c={...Sp,width:i.toString(),height:s.toString(),top:r,left:o},d=me().toLowerCase();t&&(a=ja(d)?kp:t),Fa(d)&&(e=e||Ap,c.scrollbars="yes");const u=Object.entries(c).reduce((p,[f,m])=>`${p}${f}=${m},`,"");if(Qu(d)&&a!=="_self")return Np(e||"",a),new _o(null);const h=window.open(e||"",a,u);N(h,n,"popup-blocked");try{h.focus()}catch{}return new _o(h)}function Np(n,e){const t=document.createElement("a");t.href=n,t.target=e;const i=document.createEvent("MouseEvent");i.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(i)}/**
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
 */const Op="__/auth/handler",Dp="emulator/auth/handler",xp=encodeURIComponent("fac");async function vo(n,e,t,i,s,r){N(n.config.authDomain,n,"auth-domain-config-required"),N(n.config.apiKey,n,"invalid-api-key");const o={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:i,v:Kt,eventId:s};if(e instanceof Ya){e.setDefaultLanguage(n.languageCode),o.providerId=e.providerId||"",os(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[u,h]of Object.entries({}))o[u]=h}if(e instanceof Rn){const u=e.getScopes().filter(h=>h!=="");u.length>0&&(o.scopes=u.join(","))}n.tenantId&&(o.tid=n.tenantId);const a=o;for(const u of Object.keys(a))a[u]===void 0&&delete a[u];const c=await n._getAppCheckToken(),d=c?`#${xp}=${encodeURIComponent(c)}`:"";return`${Mp(n)}?${Gt(a).slice(1)}${d}`}function Mp({config:n}){return n.emulator?$s(n,Dp):`https://${n.authDomain}/${Op}`}/**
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
 */const Qi="webStorageSupport";class Lp{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=tc,this._completeRedirectFn=op,this._overrideRedirectResult=ip}async _openPopup(e,t,i,s){var o;$e((o=this.eventManagers[e._key()])==null?void 0:o.manager,"_initialize() not called before _openPopup()");const r=await vo(e,t,i,ps(),s);return Rp(e,r,Ys())}async _openRedirect(e,t,i,s){await this._originValidation(e);const r=await vo(e,t,i,ps(),s);return jh(r),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:s,promise:r}=this.eventManagers[t];return s?Promise.resolve(s):($e(r,"If manager is not set, promise should be"),r)}const i=this.initAndGetManager(e);return this.eventManagers[t]={promise:i},i.catch(()=>{delete this.eventManagers[t]}),i}async initAndGetManager(e){const t=await Cp(e),i=new cp(e);return t.register("authEvent",s=>(N(s==null?void 0:s.authEvent,e,"invalid-auth-event"),{status:i.onEvent(s.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:i},this.iframes[e._key()]=t,i}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(Qi,{type:Qi},s=>{var o;const r=(o=s==null?void 0:s[0])==null?void 0:o[Qi];r!==void 0&&t(!!r),Ne(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=pp(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Ha()||Ua()||zs()}}const Fp=Lp;var bo="@firebase/auth",yo="1.13.11";/**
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
 */class Up{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)==null?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(i=>{e((i==null?void 0:i.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){N(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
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
 */function jp(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Wp(n){Ft(new vt("auth",(e,{options:t})=>{const i=e.getProvider("app").getImmediate(),s=e.getProvider("heartbeat"),r=e.getProvider("app-check-internal"),{apiKey:o,authDomain:a}=i.options;N(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});const c={apiKey:o,authDomain:a,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:za(n)},d=new ih(i,s,r,c);return hh(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,i)=>{e.getProvider("auth-internal").initialize()})),Ft(new vt("auth-internal",e=>{const t=Ct(e.getProvider("auth").getImmediate());return(i=>new Up(i))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),nt(bo,yo,jp(n)),nt(bo,yo,"esm2020")}/**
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
 */function Bp(){var n;return((n=document.getElementsByTagName("head"))==null?void 0:n[0])??document}function Vp(n){return new Promise((e,t)=>{const i=document.createElement("script");try{Ru(i,n)}catch(s){t(s);return}i.onload=e,i.onerror=s=>{const r=De("internal-error");r.customData=s,t(r)},i.type="text/javascript",i.charset="UTF-8",Bp().appendChild(i)})}/**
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
 */const $p=300,Hp=_a("authIdTokenMaxAge")||$p;let Eo=null;const zp=n=>async e=>{const t=e&&await e.getIdTokenResult(),i=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(i&&i>Hp)return;const s=t==null?void 0:t.token;Eo!==s&&(Eo=s,await fetch(n,{method:s?"POST":"DELETE",headers:s?{Authorization:`Bearer ${s}`}:{}}))};function qp(n=Ca()){const e=Ws(n,"auth");if(e.isInitialized())return e.getImmediate();const t=uh(n,{popupRedirectResolver:Fp,persistence:[Kh,Lh,tc]}),i=_a("authTokenSyncURL");if(i&&typeof isSecureContext=="boolean"&&isSecureContext){const r=new URL(i,location.origin);if(location.origin===r.origin){const o=zp(r.toString());Oh(t,o,()=>o(t.currentUser)),Nh(t,a=>o(a))}}const s=ma("auth");return s&&ph(t,`http://${s}`),t}sh({loadJS:Vp,gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});Wp("Browser");var wo={};const Io="@firebase/database",Co="1.1.6";/**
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
 */let lc="";function Gp(n){lc=n}/**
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
 */class Kp{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,t){t==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),se(t))}get(e){const t=this.domStorage_.getItem(this.prefixedName_(e));return t==null?null:mn(t)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}}/**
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
 */class Yp{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,t){t==null?delete this.cache_[e]:this.cache_[e]=t}get(e){return Le(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}}/**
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
 */const dc=function(n){try{if(typeof window<"u"&&typeof window[n]<"u"){const e=window[n];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new Kp(e)}}catch{}return new Yp},mt=dc("localStorage"),Jp=dc("sessionStorage");/**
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
 */const Dt=new Us("@firebase/database"),Qp=(function(){let n=1;return function(){return n++}})(),uc=function(n){const e=vd(n),t=new fd;t.update(e);const i=t.digest();return Ms.encodeByteArray(i)},On=function(...n){let e="";for(let t=0;t<n.length;t++){const i=n[t];Array.isArray(i)||i&&typeof i=="object"&&typeof i.length=="number"?e+=On.apply(null,i):typeof i=="object"?e+=se(i):e+=i,e+=" "}return e};let dn=null,So=!0;const Xp=function(n,e){y(!0,"Can't turn on custom loggers persistently."),Dt.logLevel=q.VERBOSE,dn=Dt.log.bind(Dt)},le=function(...n){if(So===!0&&(So=!1,dn===null&&Jp.get("logging_enabled")===!0&&Xp()),dn){const e=On.apply(null,n);dn(e)}},Dn=function(n){return function(...e){le(n,...e)}},gs=function(...n){const e="FIREBASE INTERNAL ERROR: "+On(...n);Dt.error(e)},He=function(...n){const e=`FIREBASE FATAL ERROR: ${On(...n)}`;throw Dt.error(e),new Error(e)},fe=function(...n){const e="FIREBASE WARNING: "+On(...n);Dt.warn(e)},Zp=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&fe("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},Qs=function(n){return typeof n=="number"&&(n!==n||n===Number.POSITIVE_INFINITY||n===Number.NEGATIVE_INFINITY)},ef=function(n){if(document.readyState==="complete")n();else{let e=!1;const t=function(){if(!document.body){setTimeout(t,Math.floor(10));return}e||(e=!0,n())};document.addEventListener?(document.addEventListener("DOMContentLoaded",t,!1),window.addEventListener("load",t,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&t()}),window.attachEvent("onload",t))}},jt="[MIN_NAME]",yt="[MAX_NAME]",St=function(n,e){if(n===e)return 0;if(n===jt||e===yt)return-1;if(e===jt||n===yt)return 1;{const t=To(n),i=To(e);return t!==null?i!==null?t-i===0?n.length-e.length:t-i:-1:i!==null?1:n<e?-1:1}},tf=function(n,e){return n===e?0:n<e?-1:1},en=function(n,e){if(e&&n in e)return e[n];throw new Error("Missing required key ("+n+") in object: "+se(e))},Xs=function(n){if(typeof n!="object"||n===null)return se(n);const e=[];for(const i in n)e.push(i);e.sort();let t="{";for(let i=0;i<e.length;i++)i!==0&&(t+=","),t+=se(e[i]),t+=":",t+=Xs(n[e[i]]);return t+="}",t},hc=function(n,e){const t=n.length;if(t<=e)return[n];const i=[];for(let s=0;s<t;s+=e)s+e>t?i.push(n.substring(s,t)):i.push(n.substring(s,s+e));return i};function de(n,e){for(const t in n)n.hasOwnProperty(t)&&e(t,n[t])}const pc=function(n){y(!Qs(n),"Invalid JSON number");const e=11,t=52,i=(1<<e-1)-1;let s,r,o,a,c;n===0?(r=0,o=0,s=1/n===-1/0?1:0):(s=n<0,n=Math.abs(n),n>=Math.pow(2,1-i)?(a=Math.min(Math.floor(Math.log(n)/Math.LN2),i),r=a+i,o=Math.round(n*Math.pow(2,t-a)-Math.pow(2,t))):(r=0,o=Math.round(n/Math.pow(2,1-i-t))));const d=[];for(c=t;c;c-=1)d.push(o%2?1:0),o=Math.floor(o/2);for(c=e;c;c-=1)d.push(r%2?1:0),r=Math.floor(r/2);d.push(s?1:0),d.reverse();const u=d.join("");let h="";for(c=0;c<64;c+=8){let p=parseInt(u.substr(c,8),2).toString(16);p.length===1&&(p="0"+p),h=h+p}return h.toLowerCase()},nf=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},sf=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function rf(n,e){let t="Unknown Error";n==="too_big"?t="The data requested exceeds the maximum size that can be accessed with a single request.":n==="permission_denied"?t="Client doesn't have permission to access the desired data.":n==="unavailable"&&(t="The service is unavailable");const i=new Error(n+" at "+e._path.toString()+": "+t);return i.code=n.toUpperCase(),i}const of=new RegExp("^-?(0*)\\d{1,10}$"),af=-2147483648,cf=2147483647,To=function(n){if(of.test(n)){const e=Number(n);if(e>=af&&e<=cf)return e}return null},Jt=function(n){try{n()}catch(e){setTimeout(()=>{const t=e.stack||"";throw fe("Exception was thrown by user callback.",t),e},Math.floor(0))}},lf=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},un=function(n,e){const t=setTimeout(n,e);return typeof t=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(t):typeof t=="object"&&t.unref&&t.unref(),t};/**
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
 */class df{constructor(e,t){this.appCheckProvider=t,this.appName=e.name,Te(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=t==null?void 0:t.getImmediate({optional:!0}),this.appCheck||t==null||t.get().then(i=>this.appCheck=i)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((t,i)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(t,i):t(null)},0)})}addTokenChangeListener(e){var t;(t=this.appCheckProvider)==null||t.get().then(i=>i.addTokenListener(e))}notifyForInvalidToken(){fe(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}}/**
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
 */class uf{constructor(e,t,i){this.appName_=e,this.firebaseOptions_=t,this.authProvider_=i,this.auth_=null,this.auth_=i.getImmediate({optional:!0}),this.auth_||i.onInit(s=>this.auth_=s)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(t=>t&&t.code==="auth/token-not-initialized"?(le("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(t)):new Promise((t,i)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(t,i):t(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(t=>t.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(t=>t.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',fe(e)}}class Zn{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}}Zn.OWNER="owner";/**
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
 */const Zs="5",fc="v",mc="s",gc="r",_c="f",vc=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,bc="ls",yc="p",_s="ac",Ec="websocket",wc="long_polling";/**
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
 */class Ic{constructor(e,t,i,s,r=!1,o="",a=!1,c=!1,d=null){this.secure=t,this.namespace=i,this.webSocketOnly=s,this.nodeAdmin=r,this.persistenceKey=o,this.includeNamespaceInQueryParams=a,this.isUsingEmulator=c,this.emulatorOptions=d,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=mt.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&mt.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){const e=this.secure?"https://":"http://",t=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${t}`}}function hf(n){return n.host!==n.internalHost||n.isCustomHost()||n.includeNamespaceInQueryParams}function Cc(n,e,t){y(typeof e=="string","typeof type must == string"),y(typeof t=="object","typeof params must == object");let i;if(e===Ec)i=(n.secure?"wss://":"ws://")+n.internalHost+"/.ws?";else if(e===wc)i=(n.secure?"https://":"http://")+n.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);hf(n)&&(t.ns=n.namespace);const s=[];return de(t,(r,o)=>{s.push(r+"="+o)}),i+s.join("&")}/**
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
 */class pf{constructor(){this.counters_={}}incrementCounter(e,t=1){Le(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=t}get(){return Jl(this.counters_)}}/**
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
 */const Xi={},Zi={};function er(n){const e=n.toString();return Xi[e]||(Xi[e]=new pf),Xi[e]}function ff(n,e){const t=n.toString();return Zi[t]||(Zi[t]=e()),Zi[t]}/**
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
 */class mf{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,t){this.closeAfterResponse=e,this.onClose=t,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,t){for(this.pendingResponses[e]=t;this.pendingResponses[this.currentResponseNum];){const i=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let s=0;s<i.length;++s)i[s]&&Jt(()=>{this.onMessage_(i[s])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}}/**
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
 */const Po="start",gf="close",_f="pLPCommand",vf="pRTLPCB",Sc="id",Tc="pw",Pc="ser",bf="cb",yf="seg",Ef="ts",wf="d",If="dframe",kc=1870,Ac=30,Cf=kc-Ac,Sf=25e3,Tf=3e4;class Rt{constructor(e,t,i,s,r,o,a){this.connId=e,this.repoInfo=t,this.applicationId=i,this.appCheckToken=s,this.authToken=r,this.transportSessionId=o,this.lastSessionId=a,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=Dn(e),this.stats_=er(t),this.urlFn=c=>(this.appCheckToken&&(c[_s]=this.appCheckToken),Cc(t,wc,c))}open(e,t){this.curSegmentNum=0,this.onDisconnect_=t,this.myPacketOrderer=new mf(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(Tf)),ef(()=>{if(this.isClosed_)return;this.scriptTagHolder=new tr((...r)=>{const[o,a,c,d,u]=r;if(this.incrementIncomingBytes_(r),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,o===Po)this.id=a,this.password=c;else if(o===gf)a?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(a,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+o)},(...r)=>{const[o,a]=r;this.incrementIncomingBytes_(r),this.myPacketOrderer.handleResponse(o,a)},()=>{this.onClosed_()},this.urlFn);const i={};i[Po]="t",i[Pc]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(i[bf]=this.scriptTagHolder.uniqueCallbackIdentifier),i[fc]=Zs,this.transportSessionId&&(i[mc]=this.transportSessionId),this.lastSessionId&&(i[bc]=this.lastSessionId),this.applicationId&&(i[yc]=this.applicationId),this.appCheckToken&&(i[_s]=this.appCheckToken),typeof location<"u"&&location.hostname&&vc.test(location.hostname)&&(i[gc]=_c);const s=this.urlFn(i);this.log_("Connecting via long-poll to "+s),this.scriptTagHolder.addTag(s,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){Rt.forceAllow_=!0}static forceDisallow(){Rt.forceDisallow_=!0}static isAvailable(){return Rt.forceAllow_?!0:!Rt.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!nf()&&!sf()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){const t=se(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const i=pa(t),s=hc(i,Cf);for(let r=0;r<s.length;r++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,s.length,s[r]),this.curSegmentNum++}addDisconnectPingFrame(e,t){this.myDisconnFrame=document.createElement("iframe");const i={};i[If]="t",i[Sc]=e,i[Tc]=t,this.myDisconnFrame.src=this.urlFn(i),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){const t=se(e).length;this.bytesReceived+=t,this.stats_.incrementCounter("bytes_received",t)}}class tr{constructor(e,t,i,s){this.onDisconnect=i,this.urlFn=s,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0;{this.uniqueCallbackIdentifier=Qp(),window[_f+this.uniqueCallbackIdentifier]=e,window[vf+this.uniqueCallbackIdentifier]=t,this.myIFrame=tr.createIFrame_();let r="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(r='<script>document.domain="'+document.domain+'";<\/script>');const o="<html><body>"+r+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(o),this.myIFrame.doc.close()}catch(a){le("frame writing exception"),a.stack&&le(a.stack),le(a)}}}static createIFrame_(){const e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||le("No IE domain setting required")}catch{const i=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+i+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));const e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,t){for(this.myID=e,this.myPW=t,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;const e={};e[Sc]=this.myID,e[Tc]=this.myPW,e[Pc]=this.currentSerial;let t=this.urlFn(e),i="",s=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+Ac+i.length<=kc;){const o=this.pendingSegs.shift();i=i+"&"+yf+s+"="+o.seg+"&"+Ef+s+"="+o.ts+"&"+wf+s+"="+o.d,s++}return t=t+i,this.addLongPollTag_(t,this.currentSerial),!0}else return!1}enqueueSegment(e,t,i){this.pendingSegs.push({seg:e,ts:t,d:i}),this.alive&&this.newRequest_()}addLongPollTag_(e,t){this.outstandingRequests.add(t);const i=()=>{this.outstandingRequests.delete(t),this.newRequest_()},s=setTimeout(i,Math.floor(Sf)),r=()=>{clearTimeout(s),i()};this.addTag(e,r)}addTag(e,t){setTimeout(()=>{try{if(!this.sendNewPolls)return;const i=this.myIFrame.doc.createElement("script");i.type="text/javascript",i.async=!0,i.src=e,i.onload=i.onreadystatechange=function(){const s=i.readyState;(!s||s==="loaded"||s==="complete")&&(i.onload=i.onreadystatechange=null,i.parentNode&&i.parentNode.removeChild(i),t())},i.onerror=()=>{le("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(i)}catch{}},Math.floor(1))}}/**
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
 */const Pf=16384,kf=45e3;let ui=null;typeof MozWebSocket<"u"?ui=MozWebSocket:typeof WebSocket<"u"&&(ui=WebSocket);class Pe{constructor(e,t,i,s,r,o,a){this.connId=e,this.applicationId=i,this.appCheckToken=s,this.authToken=r,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=Dn(this.connId),this.stats_=er(t),this.connURL=Pe.connectionURL_(t,o,a,s,i),this.nodeAdmin=t.nodeAdmin}static connectionURL_(e,t,i,s,r){const o={};return o[fc]=Zs,typeof location<"u"&&location.hostname&&vc.test(location.hostname)&&(o[gc]=_c),t&&(o[mc]=t),i&&(o[bc]=i),s&&(o[_s]=s),r&&(o[yc]=r),Cc(e,Ec,o)}open(e,t){this.onDisconnect=t,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,mt.set("previous_websocket_failure",!0);try{let i;ad(),this.mySock=new ui(this.connURL,[],i)}catch(i){this.log_("Error instantiating WebSocket.");const s=i.message||i.data;s&&this.log_(s),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=i=>{this.handleIncomingFrame(i)},this.mySock.onerror=i=>{this.log_("WebSocket error.  Closing connection.");const s=i.message||i.data;s&&this.log_(s),this.onClosed_()}}start(){}static forceDisallow(){Pe.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){const t=/Android ([0-9]{0,}\.[0-9]{0,})/,i=navigator.userAgent.match(t);i&&i.length>1&&parseFloat(i[1])<4.4&&(e=!0)}return!e&&ui!==null&&!Pe.forceDisallow_}static previouslyFailed(){return mt.isInMemoryStorage||mt.get("previous_websocket_failure")===!0}markConnectionHealthy(){mt.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){const t=this.frames.join("");this.frames=null;const i=mn(t);this.onMessage(i)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(y(this.frames===null,"We already have a frame buffer"),e.length<=6){const t=Number(e);if(!isNaN(t))return this.handleNewFrameCount_(t),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;const t=e.data;if(this.bytesReceived+=t.length,this.stats_.incrementCounter("bytes_received",t.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(t);else{const i=this.extractFrameCount_(t);i!==null&&this.appendFrame_(i)}}send(e){this.resetKeepAlive();const t=se(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const i=hc(t,Pf);i.length>1&&this.sendString_(String(i.length));for(let s=0;s<i.length;s++)this.sendString_(i[s])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(kf))}sendString_(e){try{this.mySock.send(e)}catch(t){this.log_("Exception thrown from WebSocket.send():",t.message||t.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}}Pe.responsesRequiredToBeHealthy=2;Pe.healthyTimeout=3e4;/**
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
 */class bn{static get ALL_TRANSPORTS(){return[Rt,Pe]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){const t=Pe&&Pe.isAvailable();let i=t&&!Pe.previouslyFailed();if(e.webSocketOnly&&(t||fe("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),i=!0),i)this.transports_=[Pe];else{const s=this.transports_=[];for(const r of bn.ALL_TRANSPORTS)r&&r.isAvailable()&&s.push(r);bn.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}}bn.globalTransportInitialized_=!1;/**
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
 */const Af=6e4,Rf=5e3,Nf=10*1024,Of=100*1024,es="t",ko="d",Df="s",Ao="r",xf="e",Ro="o",No="a",Oo="n",Do="p",Mf="h";class Lf{constructor(e,t,i,s,r,o,a,c,d,u){this.id=e,this.repoInfo_=t,this.applicationId_=i,this.appCheckToken_=s,this.authToken_=r,this.onMessage_=o,this.onReady_=a,this.onDisconnect_=c,this.onKill_=d,this.lastSessionId=u,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=Dn("c:"+this.id+":"),this.transportManager_=new bn(t),this.log_("Connection created"),this.start_()}start_(){const e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.conn_),i=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(t,i)},Math.floor(0));const s=e.healthyTimeout||0;s>0&&(this.healthyTimeout_=un(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>Of?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>Nf?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(s)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return t=>{e===this.conn_?this.onConnectionLost_(t):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return t=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(t):e===this.secondaryConn_?this.onSecondaryMessageReceived_(t):this.log_("message on old connection"))}}sendRequest(e){const t={t:"d",d:e};this.sendData_(t)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(es in e){const t=e[es];t===No?this.upgradeIfSecondaryHealthy_():t===Ao?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):t===Ro&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){const t=en("t",e),i=en("d",e);if(t==="c")this.onSecondaryControl_(i);else if(t==="d")this.pendingDataMessages.push(i);else throw new Error("Unknown protocol layer: "+t)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:Do,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:No,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:Oo,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){const t=en("t",e),i=en("d",e);t==="c"?this.onControl_(i):t==="d"&&this.onDataMessage_(i)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){const t=en(es,e);if(ko in e){const i=e[ko];if(t===Mf){const s={...i};this.repoInfo_.isUsingEmulator&&(s.h=this.repoInfo_.host),this.onHandshake_(s)}else if(t===Oo){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let s=0;s<this.pendingDataMessages.length;++s)this.onDataMessage_(this.pendingDataMessages[s]);this.pendingDataMessages=[],this.tryCleanupConnection()}else t===Df?this.onConnectionShutdown_(i):t===Ao?this.onReset_(i):t===xf?gs("Server Error: "+i):t===Ro?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):gs("Unknown control packet command: "+t)}}onHandshake_(e){const t=e.ts,i=e.v,s=e.h;this.sessionId=e.s,this.repoInfo_.host=s,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,t),Zs!==i&&fe("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){const e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.secondaryConn_),i=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(t,i),un(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(Af))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,t){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(t,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):un(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(Rf))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:Do,d:{}}}))}onSecondaryConnectionLost_(){const e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(mt.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}}/**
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
 */class Rc{put(e,t,i,s){}merge(e,t,i,s){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,t,i){}onDisconnectMerge(e,t,i){}onDisconnectCancel(e,t){}reportStats(e){}}/**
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
 */class Nc{constructor(e){this.allowedEvents_=e,this.listeners_={},y(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...t){if(Array.isArray(this.listeners_[e])){const i=[...this.listeners_[e]];for(let s=0;s<i.length;s++)i[s].callback.apply(i[s].context,t)}}on(e,t,i){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:t,context:i});const s=this.getInitialEvent(e);s&&t.apply(i,s)}off(e,t,i){this.validateEventType_(e);const s=this.listeners_[e]||[];for(let r=0;r<s.length;r++)if(s[r].callback===t&&(!i||i===s[r].context)){s.splice(r,1);return}}validateEventType_(e){y(this.allowedEvents_.find(t=>t===e),"Unknown event: "+e)}}/**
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
 */class hi extends Nc{static getInstance(){return new hi}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!Fs()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return y(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}}/**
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
 */const xo=32,Mo=768;class G{constructor(e,t){if(t===void 0){this.pieces_=e.split("/");let i=0;for(let s=0;s<this.pieces_.length;s++)this.pieces_[s].length>0&&(this.pieces_[i]=this.pieces_[s],i++);this.pieces_.length=i,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=t}toString(){let e="";for(let t=this.pieceNum_;t<this.pieces_.length;t++)this.pieces_[t]!==""&&(e+="/"+this.pieces_[t]);return e||"/"}}function H(){return new G("")}function B(n){return n.pieceNum_>=n.pieces_.length?null:n.pieces_[n.pieceNum_]}function at(n){return n.pieces_.length-n.pieceNum_}function J(n){let e=n.pieceNum_;return e<n.pieces_.length&&e++,new G(n.pieces_,e)}function nr(n){return n.pieceNum_<n.pieces_.length?n.pieces_[n.pieces_.length-1]:null}function Ff(n){let e="";for(let t=n.pieceNum_;t<n.pieces_.length;t++)n.pieces_[t]!==""&&(e+="/"+encodeURIComponent(String(n.pieces_[t])));return e||"/"}function yn(n,e=0){return n.pieces_.slice(n.pieceNum_+e)}function Oc(n){if(n.pieceNum_>=n.pieces_.length)return null;const e=[];for(let t=n.pieceNum_;t<n.pieces_.length-1;t++)e.push(n.pieces_[t]);return new G(e,0)}function Z(n,e){const t=[];for(let i=n.pieceNum_;i<n.pieces_.length;i++)t.push(n.pieces_[i]);if(e instanceof G)for(let i=e.pieceNum_;i<e.pieces_.length;i++)t.push(e.pieces_[i]);else{const i=e.split("/");for(let s=0;s<i.length;s++)i[s].length>0&&t.push(i[s])}return new G(t,0)}function W(n){return n.pieceNum_>=n.pieces_.length}function pe(n,e){const t=B(n),i=B(e);if(t===null)return e;if(t===i)return pe(J(n),J(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+n+")")}function Uf(n,e){const t=yn(n,0),i=yn(e,0);for(let s=0;s<t.length&&s<i.length;s++){const r=St(t[s],i[s]);if(r!==0)return r}return t.length===i.length?0:t.length<i.length?-1:1}function Dc(n,e){if(at(n)!==at(e))return!1;for(let t=n.pieceNum_,i=e.pieceNum_;t<=n.pieces_.length;t++,i++)if(n.pieces_[t]!==e.pieces_[i])return!1;return!0}function Ie(n,e){let t=n.pieceNum_,i=e.pieceNum_;if(at(n)>at(e))return!1;for(;t<n.pieces_.length;){if(n.pieces_[t]!==e.pieces_[i])return!1;++t,++i}return!0}class jf{constructor(e,t){this.errorPrefix_=t,this.parts_=yn(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let i=0;i<this.parts_.length;i++)this.byteLength_+=ki(this.parts_[i]);xc(this)}}function Wf(n,e){n.parts_.length>0&&(n.byteLength_+=1),n.parts_.push(e),n.byteLength_+=ki(e),xc(n)}function Bf(n){const e=n.parts_.pop();n.byteLength_-=ki(e),n.parts_.length>0&&(n.byteLength_-=1)}function xc(n){if(n.byteLength_>Mo)throw new Error(n.errorPrefix_+"has a key path longer than "+Mo+" bytes ("+n.byteLength_+").");if(n.parts_.length>xo)throw new Error(n.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+xo+") or object contains a cycle "+ft(n))}function ft(n){return n.parts_.length===0?"":"in property '"+n.parts_.join(".")+"'"}/**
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
 */class ir extends Nc{static getInstance(){return new ir}constructor(){super(["visible"]);let e,t;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(t="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(t="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(t="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(t="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,t&&document.addEventListener(t,()=>{const i=!document[e];i!==this.visible_&&(this.visible_=i,this.trigger("visible",i))},!1)}getInitialEvent(e){return y(e==="visible","Unknown event type: "+e),[this.visible_]}}/**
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
 */const tn=1e3,Vf=300*1e3,Lo=30*1e3,$f=1.3,Hf=3e4,zf="server_kill",Fo=3;class Ve extends Rc{constructor(e,t,i,s,r,o,a,c){if(super(),this.repoInfo_=e,this.applicationId_=t,this.onDataUpdate_=i,this.onConnectStatus_=s,this.onServerInfoUpdate_=r,this.authTokenProvider_=o,this.appCheckTokenProvider_=a,this.authOverride_=c,this.id=Ve.nextPersistentConnectionId_++,this.log_=Dn("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=tn,this.maxReconnectDelay_=Vf,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,c)throw new Error("Auth override specified in options, but not supported on non Node.js platforms");ir.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&hi.getInstance().on("online",this.onOnline_,this)}sendRequest(e,t,i){const s=++this.requestNumber_,r={r:s,a:e,b:t};this.log_(se(r)),y(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(r),i&&(this.requestCBHash_[s]=i)}get(e){this.initConnection_();const t=new qt,s={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:o=>{const a=o.d;o.s==="ok"?t.resolve(a):t.reject(a)}};this.outstandingGets_.push(s),this.outstandingGetCount_++;const r=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(r),t.promise}listen(e,t,i,s){this.initConnection_();const r=e._queryIdentifier,o=e._path.toString();this.log_("Listen called for "+o+" "+r),this.listens.has(o)||this.listens.set(o,new Map),y(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),y(!this.listens.get(o).has(r),"listen() called twice for same path/queryId.");const a={onComplete:s,hashFn:t,query:e,tag:i};this.listens.get(o).set(r,a),this.connected_&&this.sendListen_(a)}sendGet_(e){const t=this.outstandingGets_[e];this.sendRequest("g",t.request,i=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),t.onComplete&&t.onComplete(i)})}sendListen_(e){const t=e.query,i=t._path.toString(),s=t._queryIdentifier;this.log_("Listen on "+i+" for "+s);const r={p:i},o="q";e.tag&&(r.q=t._queryObject,r.t=e.tag),r.h=e.hashFn(),this.sendRequest(o,r,a=>{const c=a.d,d=a.s;Ve.warnOnListenWarnings_(c,t),(this.listens.get(i)&&this.listens.get(i).get(s))===e&&(this.log_("listen response",a),d!=="ok"&&this.removeListen_(i,s),e.onComplete&&e.onComplete(d,c))})}static warnOnListenWarnings_(e,t){if(e&&typeof e=="object"&&Le(e,"w")){const i=Lt(e,"w");if(Array.isArray(i)&&~i.indexOf("no_index")){const s='".indexOn": "'+t._queryParams.getIndex().toString()+'"',r=t._path.toString();fe(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${s} at ${r} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||pd(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=Lo)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){const e=this.authToken_,t=hd(e)?"auth":"gauth",i={cred:e};this.authOverride_===null?i.noauth=!0:typeof this.authOverride_=="object"&&(i.authvar=this.authOverride_),this.sendRequest(t,i,s=>{const r=s.s,o=s.d||"error";this.authToken_===e&&(r==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(r,o))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{const t=e.s,i=e.d||"error";t==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(t,i)})}unlisten(e,t){const i=e._path.toString(),s=e._queryIdentifier;this.log_("Unlisten called for "+i+" "+s),y(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(i,s)&&this.connected_&&this.sendUnlisten_(i,s,e._queryObject,t)}sendUnlisten_(e,t,i,s){this.log_("Unlisten on "+e+" for "+t);const r={p:e},o="n";s&&(r.q=i,r.t=s),this.sendRequest(o,r)}onDisconnectPut(e,t,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,t,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:t,onComplete:i})}onDisconnectMerge(e,t,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,t,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:t,onComplete:i})}onDisconnectCancel(e,t){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,t):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:t})}sendOnDisconnect_(e,t,i,s){const r={p:t,d:i};this.log_("onDisconnect "+e,r),this.sendRequest(e,r,o=>{s&&setTimeout(()=>{s(o.s,o.d)},Math.floor(0))})}put(e,t,i,s){this.putInternal("p",e,t,i,s)}merge(e,t,i,s){this.putInternal("m",e,t,i,s)}putInternal(e,t,i,s,r){this.initConnection_();const o={p:t,d:i};r!==void 0&&(o.h=r),this.outstandingPuts_.push({action:e,request:o,onComplete:s}),this.outstandingPutCount_++;const a=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(a):this.log_("Buffering put: "+t)}sendPut_(e){const t=this.outstandingPuts_[e].action,i=this.outstandingPuts_[e].request,s=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(t,i,r=>{this.log_(t+" response",r),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),s&&s(r.s,r.d)})}reportStats(e){if(this.connected_){const t={c:e};this.log_("reportStats",t),this.sendRequest("s",t,i=>{if(i.s!=="ok"){const r=i.d;this.log_("reportStats","Error sending stats: "+r)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+se(e));const t=e.r,i=this.requestCBHash_[t];i&&(delete this.requestCBHash_[t],i(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,t){this.log_("handleServerMessage",e,t),e==="d"?this.onDataUpdate_(t.p,t.d,!1,t.t):e==="m"?this.onDataUpdate_(t.p,t.d,!0,t.t):e==="c"?this.onListenRevoked_(t.p,t.q):e==="ac"?this.onAuthRevoked_(t.s,t.d):e==="apc"?this.onAppCheckRevoked_(t.s,t.d):e==="sd"?this.onSecurityDebugPacket_(t):gs("Unrecognized action received from server: "+se(e)+`
Are you using the latest client?`)}onReady_(e,t){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=t,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){y(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=tn,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=tn,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>Hf&&(this.reconnectDelay_=tn),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());const e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_);let t=Math.max(0,this.reconnectDelay_-e);t=Math.random()*t,this.log_("Trying to reconnect in "+t+"ms"),this.scheduleConnect_(t),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*$f)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;const e=this.onDataMessage_.bind(this),t=this.onReady_.bind(this),i=this.onRealtimeDisconnect_.bind(this),s=this.id+":"+Ve.nextConnectionId_++,r=this.lastSessionId;let o=!1,a=null;const c=function(){a?a.close():(o=!0,i())},d=function(h){y(a,"sendRequest call when we're not connected not allowed."),a.sendRequest(h)};this.realtime_={close:c,sendRequest:d};const u=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{const[h,p]=await Promise.all([this.authTokenProvider_.getToken(u),this.appCheckTokenProvider_.getToken(u)]);o?le("getToken() completed but was canceled"):(le("getToken() completed. Creating connection."),this.authToken_=h&&h.accessToken,this.appCheckToken_=p&&p.token,a=new Lf(s,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,t,i,f=>{fe(f+" ("+this.repoInfo_.toString()+")"),this.interrupt(zf)},r))}catch(h){this.log_("Failed to get token: "+h),o||(this.repoInfo_.nodeAdmin&&fe(h),c())}}}interrupt(e){le("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){le("Resuming connection for reason: "+e),delete this.interruptReasons_[e],os(this.interruptReasons_)&&(this.reconnectDelay_=tn,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){const t=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:t})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){const t=this.outstandingPuts_[e];t&&"h"in t.request&&t.queued&&(t.onComplete&&t.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,t){let i;t?i=t.map(r=>Xs(r)).join("$"):i="default";const s=this.removeListen_(e,i);s&&s.onComplete&&s.onComplete("permission_denied")}removeListen_(e,t){const i=new G(e).toString();let s;if(this.listens.has(i)){const r=this.listens.get(i);s=r.get(t),r.delete(t),r.size===0&&this.listens.delete(i)}else s=void 0;return s}onAuthRevoked_(e,t){le("Auth token revoked: "+e+"/"+t),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=Fo&&(this.reconnectDelay_=Lo,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,t){le("App check token revoked: "+e+"/"+t),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=Fo&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(const e of this.listens.values())for(const t of e.values())this.sendListen_(t);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){const e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){const e={};let t="js";e["sdk."+t+"."+lc.replace(/\./g,"-")]=1,Fs()?e["framework.cordova"]=1:va()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){const e=hi.getInstance().currentlyOnline();return os(this.interruptReasons_)&&e}}Ve.nextPersistentConnectionId_=0;Ve.nextConnectionId_=0;/**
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
 */class j{constructor(e,t){this.name=e,this.node=t}static Wrap(e,t){return new j(e,t)}}/**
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
 */class xi{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,t){const i=new j(jt,e),s=new j(jt,t);return this.compare(i,s)!==0}minPost(){return j.MIN}}/**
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
 */let Hn;class Mc extends xi{static get __EMPTY_NODE(){return Hn}static set __EMPTY_NODE(e){Hn=e}compare(e,t){return St(e.name,t.name)}isDefinedOn(e){throw zt("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,t){return!1}minPost(){return j.MIN}maxPost(){return new j(yt,Hn)}makePost(e,t){return y(typeof e=="string","KeyIndex indexValue must always be a string."),new j(e,Hn)}toString(){return".key"}}const xt=new Mc;/**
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
 */class zn{constructor(e,t,i,s,r=null){this.isReverse_=s,this.resultGenerator_=r,this.nodeStack_=[];let o=1;for(;!e.isEmpty();)if(e=e,o=t?i(e.key,t):1,s&&(o*=-1),o<0)this.isReverse_?e=e.left:e=e.right;else if(o===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),t;if(this.resultGenerator_?t=this.resultGenerator_(e.key,e.value):t={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return t}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;const e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}}class oe{constructor(e,t,i,s,r){this.key=e,this.value=t,this.color=i??oe.RED,this.left=s??ve.EMPTY_NODE,this.right=r??ve.EMPTY_NODE}copy(e,t,i,s,r){return new oe(e??this.key,t??this.value,i??this.color,s??this.left,r??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,t,i){let s=this;const r=i(e,s.key);return r<0?s=s.copy(null,null,null,s.left.insert(e,t,i),null):r===0?s=s.copy(null,t,null,null,null):s=s.copy(null,null,null,null,s.right.insert(e,t,i)),s.fixUp_()}removeMin_(){if(this.left.isEmpty())return ve.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,t){let i,s;if(i=this,t(e,i.key)<0)!i.left.isEmpty()&&!i.left.isRed_()&&!i.left.left.isRed_()&&(i=i.moveRedLeft_()),i=i.copy(null,null,null,i.left.remove(e,t),null);else{if(i.left.isRed_()&&(i=i.rotateRight_()),!i.right.isEmpty()&&!i.right.isRed_()&&!i.right.left.isRed_()&&(i=i.moveRedRight_()),t(e,i.key)===0){if(i.right.isEmpty())return ve.EMPTY_NODE;s=i.right.min_(),i=i.copy(s.key,s.value,null,null,i.right.removeMin_())}i=i.copy(null,null,null,null,i.right.remove(e,t))}return i.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){const e=this.copy(null,null,oe.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){const e=this.copy(null,null,oe.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){const e=this.left.copy(null,null,!this.left.color,null,null),t=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,t)}checkMaxDepth_(){const e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");const e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}}oe.RED=!0;oe.BLACK=!1;class qf{copy(e,t,i,s,r){return this}insert(e,t,i){return new oe(e,t,null)}remove(e,t){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}}class ve{constructor(e,t=ve.EMPTY_NODE){this.comparator_=e,this.root_=t}insert(e,t){return new ve(this.comparator_,this.root_.insert(e,t,this.comparator_).copy(null,null,oe.BLACK,null,null))}remove(e){return new ve(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,oe.BLACK,null,null))}get(e){let t,i=this.root_;for(;!i.isEmpty();){if(t=this.comparator_(e,i.key),t===0)return i.value;t<0?i=i.left:t>0&&(i=i.right)}return null}getPredecessorKey(e){let t,i=this.root_,s=null;for(;!i.isEmpty();)if(t=this.comparator_(e,i.key),t===0){if(i.left.isEmpty())return s?s.key:null;for(i=i.left;!i.right.isEmpty();)i=i.right;return i.key}else t<0?i=i.left:t>0&&(s=i,i=i.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new zn(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,t){return new zn(this.root_,e,this.comparator_,!1,t)}getReverseIteratorFrom(e,t){return new zn(this.root_,e,this.comparator_,!0,t)}getReverseIterator(e){return new zn(this.root_,null,this.comparator_,!0,e)}}ve.EMPTY_NODE=new qf;/**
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
 */function Gf(n,e){return St(n.name,e.name)}function sr(n,e){return St(n,e)}/**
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
 */let vs;function Kf(n){vs=n}const Lc=function(n){return typeof n=="number"?"number:"+pc(n):"string:"+n},Fc=function(n){if(n.isLeafNode()){const e=n.val();y(typeof e=="string"||typeof e=="number"||typeof e=="object"&&Le(e,".sv"),"Priority must be a string or number.")}else y(n===vs||n.isEmpty(),"priority of unexpected type.");y(n===vs||n.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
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
 */let Uo;class re{static set __childrenNodeConstructor(e){Uo=e}static get __childrenNodeConstructor(){return Uo}constructor(e,t=re.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=t,this.lazyHash_=null,y(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),Fc(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new re(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:re.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return W(e)?this:B(e)===".priority"?this.priorityNode_:re.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,t){return null}updateImmediateChild(e,t){return e===".priority"?this.updatePriority(t):t.isEmpty()&&e!==".priority"?this:re.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,t).updatePriority(this.priorityNode_)}updateChild(e,t){const i=B(e);return i===null?t:t.isEmpty()&&i!==".priority"?this:(y(i!==".priority"||at(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(i,re.__childrenNodeConstructor.EMPTY_NODE.updateChild(J(e),t)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,t){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+Lc(this.priorityNode_.val())+":");const t=typeof this.value_;e+=t+":",t==="number"?e+=pc(this.value_):e+=this.value_,this.lazyHash_=uc(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===re.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof re.__childrenNodeConstructor?-1:(y(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){const t=typeof e.value_,i=typeof this.value_,s=re.VALUE_TYPE_ORDER.indexOf(t),r=re.VALUE_TYPE_ORDER.indexOf(i);return y(s>=0,"Unknown leaf type: "+t),y(r>=0,"Unknown leaf type: "+i),s===r?i==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:r-s}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){const t=e;return this.value_===t.value_&&this.priorityNode_.equals(t.priorityNode_)}else return!1}}re.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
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
 */let Uc,jc;function Yf(n){Uc=n}function Jf(n){jc=n}class Qf extends xi{compare(e,t){const i=e.node.getPriority(),s=t.node.getPriority(),r=i.compareTo(s);return r===0?St(e.name,t.name):r}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,t){return!e.getPriority().equals(t.getPriority())}minPost(){return j.MIN}maxPost(){return new j(yt,new re("[PRIORITY-POST]",jc))}makePost(e,t){const i=Uc(e);return new j(t,new re("[PRIORITY-POST]",i))}toString(){return".priority"}}const ee=new Qf;/**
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
 */const Xf=Math.log(2);class Zf{constructor(e){const t=r=>parseInt(Math.log(r)/Xf,10),i=r=>parseInt(Array(r+1).join("1"),2);this.count=t(e+1),this.current_=this.count-1;const s=i(this.count);this.bits_=e+1&s}nextBitIsOne(){const e=!(this.bits_&1<<this.current_);return this.current_--,e}}const pi=function(n,e,t,i){n.sort(e);const s=function(c,d){const u=d-c;let h,p;if(u===0)return null;if(u===1)return h=n[c],p=t?t(h):h,new oe(p,h.node,oe.BLACK,null,null);{const f=parseInt(u/2,10)+c,m=s(c,f),E=s(f+1,d);return h=n[f],p=t?t(h):h,new oe(p,h.node,oe.BLACK,m,E)}},r=function(c){let d=null,u=null,h=n.length;const p=function(m,E){const P=h-m,F=h;h-=m;const $=s(P+1,F),C=n[P],A=t?t(C):C;f(new oe(A,C.node,E,null,$))},f=function(m){d?(d.left=m,d=m):(u=m,d=m)};for(let m=0;m<c.count;++m){const E=c.nextBitIsOne(),P=Math.pow(2,c.count-(m+1));E?p(P,oe.BLACK):(p(P,oe.BLACK),p(P,oe.RED))}return u},o=new Zf(n.length),a=r(o);return new ve(i||e,a)};/**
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
 */let ts;const Pt={};class We{static get Default(){return y(Pt&&ee,"ChildrenNode.ts has not been loaded"),ts=ts||new We({".priority":Pt},{".priority":ee}),ts}constructor(e,t){this.indexes_=e,this.indexSet_=t}get(e){const t=Lt(this.indexes_,e);if(!t)throw new Error("No index defined for "+e);return t instanceof ve?t:null}hasIndex(e){return Le(this.indexSet_,e.toString())}addIndex(e,t){y(e!==xt,"KeyIndex always exists and isn't meant to be added to the IndexMap.");const i=[];let s=!1;const r=t.getIterator(j.Wrap);let o=r.getNext();for(;o;)s=s||e.isDefinedOn(o.node),i.push(o),o=r.getNext();let a;s?a=pi(i,e.getCompare()):a=Pt;const c=e.toString(),d={...this.indexSet_};d[c]=e;const u={...this.indexes_};return u[c]=a,new We(u,d)}addToIndexes(e,t){const i=ii(this.indexes_,(s,r)=>{const o=Lt(this.indexSet_,r);if(y(o,"Missing index implementation for "+r),s===Pt)if(o.isDefinedOn(e.node)){const a=[],c=t.getIterator(j.Wrap);let d=c.getNext();for(;d;)d.name!==e.name&&a.push(d),d=c.getNext();return a.push(e),pi(a,o.getCompare())}else return Pt;else{const a=t.get(e.name);let c=s;return a&&(c=c.remove(new j(e.name,a))),c.insert(e,e.node)}});return new We(i,this.indexSet_)}removeFromIndexes(e,t){const i=ii(this.indexes_,s=>{if(s===Pt)return s;{const r=t.get(e.name);return r?s.remove(new j(e.name,r)):s}});return new We(i,this.indexSet_)}}/**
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
 */let nn;class O{static get EMPTY_NODE(){return nn||(nn=new O(new ve(sr),null,We.Default))}constructor(e,t,i){this.children_=e,this.priorityNode_=t,this.indexMap_=i,this.lazyHash_=null,this.priorityNode_&&Fc(this.priorityNode_),this.children_.isEmpty()&&y(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||nn}updatePriority(e){return this.children_.isEmpty()?this:new O(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{const t=this.children_.get(e);return t===null?nn:t}}getChild(e){const t=B(e);return t===null?this:this.getImmediateChild(t).getChild(J(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,t){if(y(t,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(t);{const i=new j(e,t);let s,r;t.isEmpty()?(s=this.children_.remove(e),r=this.indexMap_.removeFromIndexes(i,this.children_)):(s=this.children_.insert(e,t),r=this.indexMap_.addToIndexes(i,this.children_));const o=s.isEmpty()?nn:this.priorityNode_;return new O(s,o,r)}}updateChild(e,t){const i=B(e);if(i===null)return t;{y(B(e)!==".priority"||at(e)===1,".priority must be the last token in a path");const s=this.getImmediateChild(i).updateChild(J(e),t);return this.updateImmediateChild(i,s)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;const t={};let i=0,s=0,r=!0;if(this.forEachChild(ee,(o,a)=>{t[o]=a.val(e),i++,r&&O.INTEGER_REGEXP_.test(o)?s=Math.max(s,Number(o)):r=!1}),!e&&r&&s<2*i){const o=[];for(const a in t)o[a]=t[a];return o}else return e&&!this.getPriority().isEmpty()&&(t[".priority"]=this.getPriority().val()),t}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+Lc(this.getPriority().val())+":"),this.forEachChild(ee,(t,i)=>{const s=i.hash();s!==""&&(e+=":"+t+":"+s)}),this.lazyHash_=e===""?"":uc(e)}return this.lazyHash_}getPredecessorChildName(e,t,i){const s=this.resolveIndex_(i);if(s){const r=s.getPredecessorKey(new j(e,t));return r?r.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){const t=this.resolveIndex_(e);if(t){const i=t.minKey();return i&&i.name}else return this.children_.minKey()}getFirstChild(e){const t=this.getFirstChildName(e);return t?new j(t,this.children_.get(t)):null}getLastChildName(e){const t=this.resolveIndex_(e);if(t){const i=t.maxKey();return i&&i.name}else return this.children_.maxKey()}getLastChild(e){const t=this.getLastChildName(e);return t?new j(t,this.children_.get(t)):null}forEachChild(e,t){const i=this.resolveIndex_(e);return i?i.inorderTraversal(s=>t(s.name,s.node)):this.children_.inorderTraversal(t)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,t){const i=this.resolveIndex_(t);if(i)return i.getIteratorFrom(e,s=>s);{const s=this.children_.getIteratorFrom(e.name,j.Wrap);let r=s.peek();for(;r!=null&&t.compare(r,e)<0;)s.getNext(),r=s.peek();return s}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,t){const i=this.resolveIndex_(t);if(i)return i.getReverseIteratorFrom(e,s=>s);{const s=this.children_.getReverseIteratorFrom(e.name,j.Wrap);let r=s.peek();for(;r!=null&&t.compare(r,e)>0;)s.getNext(),r=s.peek();return s}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===xn?-1:0}withIndex(e){if(e===xt||this.indexMap_.hasIndex(e))return this;{const t=this.indexMap_.addIndex(e,this.children_);return new O(this.children_,this.priorityNode_,t)}}isIndexed(e){return e===xt||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{const t=e;if(this.getPriority().equals(t.getPriority()))if(this.children_.count()===t.children_.count()){const i=this.getIterator(ee),s=t.getIterator(ee);let r=i.getNext(),o=s.getNext();for(;r&&o;){if(r.name!==o.name||!r.node.equals(o.node))return!1;r=i.getNext(),o=s.getNext()}return r===null&&o===null}else return!1;else return!1}}resolveIndex_(e){return e===xt?null:this.indexMap_.get(e.toString())}}O.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;class em extends O{constructor(){super(new ve(sr),O.EMPTY_NODE,We.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return O.EMPTY_NODE}isEmpty(){return!1}}const xn=new em;Object.defineProperties(j,{MIN:{value:new j(jt,O.EMPTY_NODE)},MAX:{value:new j(yt,xn)}});Mc.__EMPTY_NODE=O.EMPTY_NODE;re.__childrenNodeConstructor=O;Kf(xn);Jf(xn);/**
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
 */const tm=!0;function ie(n,e=null){if(n===null)return O.EMPTY_NODE;if(typeof n=="object"&&".priority"in n&&(e=n[".priority"]),y(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof n=="object"&&".value"in n&&n[".value"]!==null&&(n=n[".value"]),typeof n!="object"||".sv"in n){const t=n;return new re(t,ie(e))}if(!(n instanceof Array)&&tm){const t=[];let i=!1;if(de(n,(o,a)=>{if(o.substring(0,1)!=="."){const c=ie(a);c.isEmpty()||(i=i||!c.getPriority().isEmpty(),t.push(new j(o,c)))}}),t.length===0)return O.EMPTY_NODE;const r=pi(t,Gf,o=>o.name,sr);if(i){const o=pi(t,ee.getCompare());return new O(r,ie(e),new We({".priority":o},{".priority":ee}))}else return new O(r,ie(e),We.Default)}else{let t=O.EMPTY_NODE;return de(n,(i,s)=>{if(Le(n,i)&&i.substring(0,1)!=="."){const r=ie(s);(r.isLeafNode()||!r.isEmpty())&&(t=t.updateImmediateChild(i,r))}}),t.updatePriority(ie(e))}}Yf(ie);/**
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
 */class nm extends xi{constructor(e){super(),this.indexPath_=e,y(!W(e)&&B(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,t){const i=this.extractChild(e.node),s=this.extractChild(t.node),r=i.compareTo(s);return r===0?St(e.name,t.name):r}makePost(e,t){const i=ie(e),s=O.EMPTY_NODE.updateChild(this.indexPath_,i);return new j(t,s)}maxPost(){const e=O.EMPTY_NODE.updateChild(this.indexPath_,xn);return new j(yt,e)}toString(){return yn(this.indexPath_,0).join("/")}}/**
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
 */class im extends xi{compare(e,t){const i=e.node.compareTo(t.node);return i===0?St(e.name,t.name):i}isDefinedOn(e){return!0}indexedValueChanged(e,t){return!e.equals(t)}minPost(){return j.MIN}maxPost(){return j.MAX}makePost(e,t){const i=ie(e);return new j(t,i)}toString(){return".value"}}const sm=new im;/**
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
 */function Wc(n){return{type:"value",snapshotNode:n}}function Wt(n,e){return{type:"child_added",snapshotNode:e,childName:n}}function En(n,e){return{type:"child_removed",snapshotNode:e,childName:n}}function wn(n,e,t){return{type:"child_changed",snapshotNode:e,childName:n,oldSnap:t}}function rm(n,e){return{type:"child_moved",snapshotNode:e,childName:n}}/**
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
 */class rr{constructor(e){this.index_=e}updateChild(e,t,i,s,r,o){y(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");const a=e.getImmediateChild(t);return a.getChild(s).equals(i.getChild(s))&&a.isEmpty()===i.isEmpty()||(o!=null&&(i.isEmpty()?e.hasChild(t)?o.trackChildChange(En(t,a)):y(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):a.isEmpty()?o.trackChildChange(Wt(t,i)):o.trackChildChange(wn(t,i,a))),e.isLeafNode()&&i.isEmpty())?e:e.updateImmediateChild(t,i).withIndex(this.index_)}updateFullNode(e,t,i){return i!=null&&(e.isLeafNode()||e.forEachChild(ee,(s,r)=>{t.hasChild(s)||i.trackChildChange(En(s,r))}),t.isLeafNode()||t.forEachChild(ee,(s,r)=>{if(e.hasChild(s)){const o=e.getImmediateChild(s);o.equals(r)||i.trackChildChange(wn(s,r,o))}else i.trackChildChange(Wt(s,r))})),t.withIndex(this.index_)}updatePriority(e,t){return e.isEmpty()?O.EMPTY_NODE:e.updatePriority(t)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}}/**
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
 */class In{constructor(e){this.indexedFilter_=new rr(e.getIndex()),this.index_=e.getIndex(),this.startPost_=In.getStartPost_(e),this.endPost_=In.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){const t=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,i=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return t&&i}updateChild(e,t,i,s,r,o){return this.matches(new j(t,i))||(i=O.EMPTY_NODE),this.indexedFilter_.updateChild(e,t,i,s,r,o)}updateFullNode(e,t,i){t.isLeafNode()&&(t=O.EMPTY_NODE);let s=t.withIndex(this.index_);s=s.updatePriority(O.EMPTY_NODE);const r=this;return t.forEachChild(ee,(o,a)=>{r.matches(new j(o,a))||(s=s.updateImmediateChild(o,O.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,s,i)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){const t=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),t)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){const t=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),t)}else return e.getIndex().maxPost()}}/**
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
 */class om{constructor(e){this.withinDirectionalStart=t=>this.reverse_?this.withinEndPost(t):this.withinStartPost(t),this.withinDirectionalEnd=t=>this.reverse_?this.withinStartPost(t):this.withinEndPost(t),this.withinStartPost=t=>{const i=this.index_.compare(this.rangedFilter_.getStartPost(),t);return this.startIsInclusive_?i<=0:i<0},this.withinEndPost=t=>{const i=this.index_.compare(t,this.rangedFilter_.getEndPost());return this.endIsInclusive_?i<=0:i<0},this.rangedFilter_=new In(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,t,i,s,r,o){return this.rangedFilter_.matches(new j(t,i))||(i=O.EMPTY_NODE),e.getImmediateChild(t).equals(i)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,t,i,s,r,o):this.fullLimitUpdateChild_(e,t,i,r,o)}updateFullNode(e,t,i){let s;if(t.isLeafNode()||t.isEmpty())s=O.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<t.numChildren()&&t.isIndexed(this.index_)){s=O.EMPTY_NODE.withIndex(this.index_);let r;this.reverse_?r=t.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):r=t.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let o=0;for(;r.hasNext()&&o<this.limit_;){const a=r.getNext();if(this.withinDirectionalStart(a))if(this.withinDirectionalEnd(a))s=s.updateImmediateChild(a.name,a.node),o++;else break;else continue}}else{s=t.withIndex(this.index_),s=s.updatePriority(O.EMPTY_NODE);let r;this.reverse_?r=s.getReverseIterator(this.index_):r=s.getIterator(this.index_);let o=0;for(;r.hasNext();){const a=r.getNext();o<this.limit_&&this.withinDirectionalStart(a)&&this.withinDirectionalEnd(a)?o++:s=s.updateImmediateChild(a.name,O.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,s,i)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,t,i,s,r){let o;if(this.reverse_){const h=this.index_.getCompare();o=(p,f)=>h(f,p)}else o=this.index_.getCompare();const a=e;y(a.numChildren()===this.limit_,"");const c=new j(t,i),d=this.reverse_?a.getFirstChild(this.index_):a.getLastChild(this.index_),u=this.rangedFilter_.matches(c);if(a.hasChild(t)){const h=a.getImmediateChild(t);let p=s.getChildAfterChild(this.index_,d,this.reverse_);for(;p!=null&&(p.name===t||a.hasChild(p.name));)p=s.getChildAfterChild(this.index_,p,this.reverse_);const f=p==null?1:o(p,c);if(u&&!i.isEmpty()&&f>=0)return r!=null&&r.trackChildChange(wn(t,i,h)),a.updateImmediateChild(t,i);{r!=null&&r.trackChildChange(En(t,h));const E=a.updateImmediateChild(t,O.EMPTY_NODE);return p!=null&&this.rangedFilter_.matches(p)?(r!=null&&r.trackChildChange(Wt(p.name,p.node)),E.updateImmediateChild(p.name,p.node)):E}}else return i.isEmpty()?e:u&&o(d,c)>=0?(r!=null&&(r.trackChildChange(En(d.name,d.node)),r.trackChildChange(Wt(t,i))),a.updateImmediateChild(t,i).updateImmediateChild(d.name,O.EMPTY_NODE)):e}}/**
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
 */class or{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=ee}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return y(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return y(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:jt}hasEnd(){return this.endSet_}getIndexEndValue(){return y(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return y(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:yt}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return y(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===ee}copy(){const e=new or;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}}function am(n){return n.loadsAllData()?new rr(n.getIndex()):n.hasLimit()?new om(n):new In(n)}function jo(n){const e={};if(n.isDefault())return e;let t;if(n.index_===ee?t="$priority":n.index_===sm?t="$value":n.index_===xt?t="$key":(y(n.index_ instanceof nm,"Unrecognized index type!"),t=n.index_.toString()),e.orderBy=se(t),n.startSet_){const i=n.startAfterSet_?"startAfter":"startAt";e[i]=se(n.indexStartValue_),n.startNameSet_&&(e[i]+=","+se(n.indexStartName_))}if(n.endSet_){const i=n.endBeforeSet_?"endBefore":"endAt";e[i]=se(n.indexEndValue_),n.endNameSet_&&(e[i]+=","+se(n.indexEndName_))}return n.limitSet_&&(n.isViewFromLeft()?e.limitToFirst=n.limit_:e.limitToLast=n.limit_),e}function Wo(n){const e={};if(n.startSet_&&(e.sp=n.indexStartValue_,n.startNameSet_&&(e.sn=n.indexStartName_),e.sin=!n.startAfterSet_),n.endSet_&&(e.ep=n.indexEndValue_,n.endNameSet_&&(e.en=n.indexEndName_),e.ein=!n.endBeforeSet_),n.limitSet_){e.l=n.limit_;let t=n.viewFrom_;t===""&&(n.isViewFromLeft()?t="l":t="r"),e.vf=t}return n.index_!==ee&&(e.i=n.index_.toString()),e}/**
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
 */class fi extends Rc{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,t){return t!==void 0?"tag$"+t:(y(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,t,i,s){super(),this.repoInfo_=e,this.onDataUpdate_=t,this.authTokenProvider_=i,this.appCheckTokenProvider_=s,this.log_=Dn("p:rest:"),this.listens_={}}listen(e,t,i,s){const r=e._path.toString();this.log_("Listen called for "+r+" "+e._queryIdentifier);const o=fi.getListenId_(e,i),a={};this.listens_[o]=a;const c=jo(e._queryParams);this.restRequest_(r+".json",c,(d,u)=>{let h=u;if(d===404&&(h=null,d=null),d===null&&this.onDataUpdate_(r,h,!1,i),Lt(this.listens_,o)===a){let p;d?d===401?p="permission_denied":p="rest_error:"+d:p="ok",s(p,null)}})}unlisten(e,t){const i=fi.getListenId_(e,t);delete this.listens_[i]}get(e){const t=jo(e._queryParams),i=e._path.toString(),s=new qt;return this.restRequest_(i+".json",t,(r,o)=>{let a=o;r===404&&(a=null,r=null),r===null?(this.onDataUpdate_(i,a,!1,null),s.resolve(a)):s.reject(new Error(a))}),s.promise}refreshAuthToken(e){}restRequest_(e,t={},i){return t.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([s,r])=>{s&&s.accessToken&&(t.auth=s.accessToken),r&&r.token&&(t.ac=r.token);const o=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+Gt(t);this.log_("Sending REST request for "+o);const a=new XMLHttpRequest;a.onreadystatechange=()=>{if(i&&a.readyState===4){this.log_("REST Response for "+o+" received. status:",a.status,"response:",a.responseText);let c=null;if(a.status>=200&&a.status<300){try{c=mn(a.responseText)}catch{fe("Failed to parse JSON response for "+o+": "+a.responseText)}i(null,c)}else a.status!==401&&a.status!==404&&fe("Got unsuccessful REST response for "+o+" Status: "+a.status),i(a.status);i=null}},a.open("GET",o,!0),a.send()})}}/**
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
 */class cm{constructor(){this.rootNode_=O.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,t){this.rootNode_=this.rootNode_.updateChild(e,t)}}/**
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
 */function mi(){return{value:null,children:new Map}}function Bc(n,e,t){if(W(e))n.value=t,n.children.clear();else if(n.value!==null)n.value=n.value.updateChild(e,t);else{const i=B(e);n.children.has(i)||n.children.set(i,mi());const s=n.children.get(i);e=J(e),Bc(s,e,t)}}function bs(n,e,t){n.value!==null?t(e,n.value):lm(n,(i,s)=>{const r=new G(e.toString()+"/"+i);bs(s,r,t)})}function lm(n,e){n.children.forEach((t,i)=>{e(i,t)})}/**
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
 */class dm{constructor(e){this.collection_=e,this.last_=null}get(){const e=this.collection_.get(),t={...e};return this.last_&&de(this.last_,(i,s)=>{t[i]=t[i]-s}),this.last_=e,t}}/**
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
 */const Bo=10*1e3,um=30*1e3,hm=300*1e3;class pm{constructor(e,t){this.server_=t,this.statsToReport_={},this.statsListener_=new dm(e);const i=Bo+(um-Bo)*Math.random();un(this.reportStats_.bind(this),Math.floor(i))}reportStats_(){const e=this.statsListener_.get(),t={};let i=!1;de(e,(s,r)=>{r>0&&Le(this.statsToReport_,s)&&(t[s]=r,i=!0)}),i&&this.server_.reportStats(t),un(this.reportStats_.bind(this),Math.floor(Math.random()*2*hm))}}/**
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
 */var Ae;(function(n){n[n.OVERWRITE=0]="OVERWRITE",n[n.MERGE=1]="MERGE",n[n.ACK_USER_WRITE=2]="ACK_USER_WRITE",n[n.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(Ae||(Ae={}));function ar(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function cr(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function lr(n){return{fromUser:!1,fromServer:!0,queryId:n,tagged:!0}}/**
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
 */class gi{constructor(e,t,i){this.path=e,this.affectedTree=t,this.revert=i,this.type=Ae.ACK_USER_WRITE,this.source=ar()}operationForChild(e){if(W(this.path)){if(this.affectedTree.value!=null)return y(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{const t=this.affectedTree.subtree(new G(e));return new gi(H(),t,this.revert)}}else return y(B(this.path)===e,"operationForChild called for unrelated child."),new gi(J(this.path),this.affectedTree,this.revert)}}/**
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
 */class Cn{constructor(e,t){this.source=e,this.path=t,this.type=Ae.LISTEN_COMPLETE}operationForChild(e){return W(this.path)?new Cn(this.source,H()):new Cn(this.source,J(this.path))}}/**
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
 */class Et{constructor(e,t,i){this.source=e,this.path=t,this.snap=i,this.type=Ae.OVERWRITE}operationForChild(e){return W(this.path)?new Et(this.source,H(),this.snap.getImmediateChild(e)):new Et(this.source,J(this.path),this.snap)}}/**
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
 */class Bt{constructor(e,t,i){this.source=e,this.path=t,this.children=i,this.type=Ae.MERGE}operationForChild(e){if(W(this.path)){const t=this.children.subtree(new G(e));return t.isEmpty()?null:t.value?new Et(this.source,H(),t.value):new Bt(this.source,H(),t)}else return y(B(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new Bt(this.source,J(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}}/**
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
 */class ct{constructor(e,t,i){this.node_=e,this.fullyInitialized_=t,this.filtered_=i}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if(W(e))return this.isFullyInitialized()&&!this.filtered_;const t=B(e);return this.isCompleteForChild(t)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}}/**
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
 */class fm{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}}function mm(n,e,t,i){const s=[],r=[];return e.forEach(o=>{o.type==="child_changed"&&n.index_.indexedValueChanged(o.oldSnap,o.snapshotNode)&&r.push(rm(o.childName,o.snapshotNode))}),sn(n,s,"child_removed",e,i,t),sn(n,s,"child_added",e,i,t),sn(n,s,"child_moved",r,i,t),sn(n,s,"child_changed",e,i,t),sn(n,s,"value",e,i,t),s}function sn(n,e,t,i,s,r){const o=i.filter(a=>a.type===t);o.sort((a,c)=>_m(n,a,c)),o.forEach(a=>{const c=gm(n,a,r);s.forEach(d=>{d.respondsTo(a.type)&&e.push(d.createEvent(c,n.query_))})})}function gm(n,e,t){return e.type==="value"||e.type==="child_removed"||(e.prevName=t.getPredecessorChildName(e.childName,e.snapshotNode,n.index_)),e}function _m(n,e,t){if(e.childName==null||t.childName==null)throw zt("Should only compare child_ events.");const i=new j(e.childName,e.snapshotNode),s=new j(t.childName,t.snapshotNode);return n.index_.compare(i,s)}/**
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
 */function Mi(n,e){return{eventCache:n,serverCache:e}}function hn(n,e,t,i){return Mi(new ct(e,t,i),n.serverCache)}function Vc(n,e,t,i){return Mi(n.eventCache,new ct(e,t,i))}function _i(n){return n.eventCache.isFullyInitialized()?n.eventCache.getNode():null}function wt(n){return n.serverCache.isFullyInitialized()?n.serverCache.getNode():null}/**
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
 */let ns;const vm=()=>(ns||(ns=new ve(tf)),ns);class Y{static fromObject(e){let t=new Y(null);return de(e,(i,s)=>{t=t.set(new G(i),s)}),t}constructor(e,t=vm()){this.value=e,this.children=t}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,t){if(this.value!=null&&t(this.value))return{path:H(),value:this.value};if(W(e))return null;{const i=B(e),s=this.children.get(i);if(s!==null){const r=s.findRootMostMatchingPathAndValue(J(e),t);return r!=null?{path:Z(new G(i),r.path),value:r.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(W(e))return this;{const t=B(e),i=this.children.get(t);return i!==null?i.subtree(J(e)):new Y(null)}}set(e,t){if(W(e))return new Y(t,this.children);{const i=B(e),r=(this.children.get(i)||new Y(null)).set(J(e),t),o=this.children.insert(i,r);return new Y(this.value,o)}}remove(e){if(W(e))return this.children.isEmpty()?new Y(null):new Y(null,this.children);{const t=B(e),i=this.children.get(t);if(i){const s=i.remove(J(e));let r;return s.isEmpty()?r=this.children.remove(t):r=this.children.insert(t,s),this.value===null&&r.isEmpty()?new Y(null):new Y(this.value,r)}else return this}}get(e){if(W(e))return this.value;{const t=B(e),i=this.children.get(t);return i?i.get(J(e)):null}}setTree(e,t){if(W(e))return t;{const i=B(e),r=(this.children.get(i)||new Y(null)).setTree(J(e),t);let o;return r.isEmpty()?o=this.children.remove(i):o=this.children.insert(i,r),new Y(this.value,o)}}fold(e){return this.fold_(H(),e)}fold_(e,t){const i={};return this.children.inorderTraversal((s,r)=>{i[s]=r.fold_(Z(e,s),t)}),t(e,this.value,i)}findOnPath(e,t){return this.findOnPath_(e,H(),t)}findOnPath_(e,t,i){const s=this.value?i(t,this.value):!1;if(s)return s;if(W(e))return null;{const r=B(e),o=this.children.get(r);return o?o.findOnPath_(J(e),Z(t,r),i):null}}foreachOnPath(e,t){return this.foreachOnPath_(e,H(),t)}foreachOnPath_(e,t,i){if(W(e))return this;{this.value&&i(t,this.value);const s=B(e),r=this.children.get(s);return r?r.foreachOnPath_(J(e),Z(t,s),i):new Y(null)}}foreach(e){this.foreach_(H(),e)}foreach_(e,t){this.children.inorderTraversal((i,s)=>{s.foreach_(Z(e,i),t)}),this.value&&t(e,this.value)}foreachChild(e){this.children.inorderTraversal((t,i)=>{i.value&&e(t,i.value)})}}/**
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
 */class Re{constructor(e){this.writeTree_=e}static empty(){return new Re(new Y(null))}}function pn(n,e,t){if(W(e))return new Re(new Y(t));{const i=n.writeTree_.findRootMostValueAndPath(e);if(i!=null){const s=i.path;let r=i.value;const o=pe(s,e);return r=r.updateChild(o,t),new Re(n.writeTree_.set(s,r))}else{const s=new Y(t),r=n.writeTree_.setTree(e,s);return new Re(r)}}}function ys(n,e,t){let i=n;return de(t,(s,r)=>{i=pn(i,Z(e,s),r)}),i}function Vo(n,e){if(W(e))return Re.empty();{const t=n.writeTree_.setTree(e,new Y(null));return new Re(t)}}function Es(n,e){return Tt(n,e)!=null}function Tt(n,e){const t=n.writeTree_.findRootMostValueAndPath(e);return t!=null?n.writeTree_.get(t.path).getChild(pe(t.path,e)):null}function $o(n){const e=[],t=n.writeTree_.value;return t!=null?t.isLeafNode()||t.forEachChild(ee,(i,s)=>{e.push(new j(i,s))}):n.writeTree_.children.inorderTraversal((i,s)=>{s.value!=null&&e.push(new j(i,s.value))}),e}function st(n,e){if(W(e))return n;{const t=Tt(n,e);return t!=null?new Re(new Y(t)):new Re(n.writeTree_.subtree(e))}}function ws(n){return n.writeTree_.isEmpty()}function Vt(n,e){return $c(H(),n.writeTree_,e)}function $c(n,e,t){if(e.value!=null)return t.updateChild(n,e.value);{let i=null;return e.children.inorderTraversal((s,r)=>{s===".priority"?(y(r.value!==null,"Priority writes must always be leaf nodes"),i=r.value):t=$c(Z(n,s),r,t)}),!t.getChild(n).isEmpty()&&i!==null&&(t=t.updateChild(Z(n,".priority"),i)),t}}/**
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
 */function Li(n,e){return Gc(e,n)}function bm(n,e,t,i,s){y(i>n.lastWriteId,"Stacking an older write on top of newer ones"),s===void 0&&(s=!0),n.allWrites.push({path:e,snap:t,writeId:i,visible:s}),s&&(n.visibleWrites=pn(n.visibleWrites,e,t)),n.lastWriteId=i}function ym(n,e,t,i){y(i>n.lastWriteId,"Stacking an older merge on top of newer ones"),n.allWrites.push({path:e,children:t,writeId:i,visible:!0}),n.visibleWrites=ys(n.visibleWrites,e,t),n.lastWriteId=i}function Em(n,e){for(let t=0;t<n.allWrites.length;t++){const i=n.allWrites[t];if(i.writeId===e)return i}return null}function wm(n,e){const t=n.allWrites.findIndex(a=>a.writeId===e);y(t>=0,"removeWrite called with nonexistent writeId.");const i=n.allWrites[t];n.allWrites.splice(t,1);let s=i.visible,r=!1,o=n.allWrites.length-1;for(;s&&o>=0;){const a=n.allWrites[o];a.visible&&(o>=t&&Im(a,i.path)?s=!1:Ie(i.path,a.path)&&(r=!0)),o--}if(s){if(r)return Cm(n),!0;if(i.snap)n.visibleWrites=Vo(n.visibleWrites,i.path);else{const a=i.children;de(a,c=>{n.visibleWrites=Vo(n.visibleWrites,Z(i.path,c))})}return!0}else return!1}function Im(n,e){if(n.snap)return Ie(n.path,e);for(const t in n.children)if(n.children.hasOwnProperty(t)&&Ie(Z(n.path,t),e))return!0;return!1}function Cm(n){n.visibleWrites=Hc(n.allWrites,Sm,H()),n.allWrites.length>0?n.lastWriteId=n.allWrites[n.allWrites.length-1].writeId:n.lastWriteId=-1}function Sm(n){return n.visible}function Hc(n,e,t){let i=Re.empty();for(let s=0;s<n.length;++s){const r=n[s];if(e(r)){const o=r.path;let a;if(r.snap)Ie(t,o)?(a=pe(t,o),i=pn(i,a,r.snap)):Ie(o,t)&&(a=pe(o,t),i=pn(i,H(),r.snap.getChild(a)));else if(r.children){if(Ie(t,o))a=pe(t,o),i=ys(i,a,r.children);else if(Ie(o,t))if(a=pe(o,t),W(a))i=ys(i,H(),r.children);else{const c=Lt(r.children,B(a));if(c){const d=c.getChild(J(a));i=pn(i,H(),d)}}}else throw zt("WriteRecord should have .snap or .children")}}return i}function zc(n,e,t,i,s){if(!i&&!s){const r=Tt(n.visibleWrites,e);if(r!=null)return r;{const o=st(n.visibleWrites,e);if(ws(o))return t;if(t==null&&!Es(o,H()))return null;{const a=t||O.EMPTY_NODE;return Vt(o,a)}}}else{const r=st(n.visibleWrites,e);if(!s&&ws(r))return t;if(!s&&t==null&&!Es(r,H()))return null;{const o=function(d){return(d.visible||s)&&(!i||!~i.indexOf(d.writeId))&&(Ie(d.path,e)||Ie(e,d.path))},a=Hc(n.allWrites,o,e),c=t||O.EMPTY_NODE;return Vt(a,c)}}}function Tm(n,e,t){let i=O.EMPTY_NODE;const s=Tt(n.visibleWrites,e);if(s)return s.isLeafNode()||s.forEachChild(ee,(r,o)=>{i=i.updateImmediateChild(r,o)}),i;if(t){const r=st(n.visibleWrites,e);return t.forEachChild(ee,(o,a)=>{const c=Vt(st(r,new G(o)),a);i=i.updateImmediateChild(o,c)}),$o(r).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}else{const r=st(n.visibleWrites,e);return $o(r).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}}function Pm(n,e,t,i,s){y(i||s,"Either existingEventSnap or existingServerSnap must exist");const r=Z(e,t);if(Es(n.visibleWrites,r))return null;{const o=st(n.visibleWrites,r);return ws(o)?s.getChild(t):Vt(o,s.getChild(t))}}function km(n,e,t,i){const s=Z(e,t),r=Tt(n.visibleWrites,s);if(r!=null)return r;if(i.isCompleteForChild(t)){const o=st(n.visibleWrites,s);return Vt(o,i.getNode().getImmediateChild(t))}else return null}function Am(n,e){return Tt(n.visibleWrites,e)}function Rm(n,e,t,i,s,r,o){let a;const c=st(n.visibleWrites,e),d=Tt(c,H());if(d!=null)a=d;else if(t!=null)a=Vt(c,t);else return[];if(a=a.withIndex(o),!a.isEmpty()&&!a.isLeafNode()){const u=[],h=o.getCompare(),p=r?a.getReverseIteratorFrom(i,o):a.getIteratorFrom(i,o);let f=p.getNext();for(;f&&u.length<s;)h(f,i)!==0&&u.push(f),f=p.getNext();return u}else return[]}function Nm(){return{visibleWrites:Re.empty(),allWrites:[],lastWriteId:-1}}function vi(n,e,t,i){return zc(n.writeTree,n.treePath,e,t,i)}function dr(n,e){return Tm(n.writeTree,n.treePath,e)}function Ho(n,e,t,i){return Pm(n.writeTree,n.treePath,e,t,i)}function bi(n,e){return Am(n.writeTree,Z(n.treePath,e))}function Om(n,e,t,i,s,r){return Rm(n.writeTree,n.treePath,e,t,i,s,r)}function ur(n,e,t){return km(n.writeTree,n.treePath,e,t)}function qc(n,e){return Gc(Z(n.treePath,e),n.writeTree)}function Gc(n,e){return{treePath:n,writeTree:e}}/**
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
 */class Dm{constructor(){this.changeMap=new Map}trackChildChange(e){const t=e.type,i=e.childName;y(t==="child_added"||t==="child_changed"||t==="child_removed","Only child changes supported for tracking"),y(i!==".priority","Only non-priority child changes can be tracked.");const s=this.changeMap.get(i);if(s){const r=s.type;if(t==="child_added"&&r==="child_removed")this.changeMap.set(i,wn(i,e.snapshotNode,s.snapshotNode));else if(t==="child_removed"&&r==="child_added")this.changeMap.delete(i);else if(t==="child_removed"&&r==="child_changed")this.changeMap.set(i,En(i,s.oldSnap));else if(t==="child_changed"&&r==="child_added")this.changeMap.set(i,Wt(i,e.snapshotNode));else if(t==="child_changed"&&r==="child_changed")this.changeMap.set(i,wn(i,e.snapshotNode,s.oldSnap));else throw zt("Illegal combination of changes: "+e+" occurred after "+s)}else this.changeMap.set(i,e)}getChanges(){return Array.from(this.changeMap.values())}}/**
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
 */class xm{getCompleteChild(e){return null}getChildAfterChild(e,t,i){return null}}const Kc=new xm;class hr{constructor(e,t,i=null){this.writes_=e,this.viewCache_=t,this.optCompleteServerCache_=i}getCompleteChild(e){const t=this.viewCache_.eventCache;if(t.isCompleteForChild(e))return t.getNode().getImmediateChild(e);{const i=this.optCompleteServerCache_!=null?new ct(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return ur(this.writes_,e,i)}}getChildAfterChild(e,t,i){const s=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:wt(this.viewCache_),r=Om(this.writes_,s,t,1,i,e);return r.length===0?null:r[0]}}/**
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
 */function Mm(n){return{filter:n}}function Lm(n,e){y(e.eventCache.getNode().isIndexed(n.filter.getIndex()),"Event snap not indexed"),y(e.serverCache.getNode().isIndexed(n.filter.getIndex()),"Server snap not indexed")}function Fm(n,e,t,i,s){const r=new Dm;let o,a;if(t.type===Ae.OVERWRITE){const d=t;d.source.fromUser?o=Is(n,e,d.path,d.snap,i,s,r):(y(d.source.fromServer,"Unknown source."),a=d.source.tagged||e.serverCache.isFiltered()&&!W(d.path),o=yi(n,e,d.path,d.snap,i,s,a,r))}else if(t.type===Ae.MERGE){const d=t;d.source.fromUser?o=jm(n,e,d.path,d.children,i,s,r):(y(d.source.fromServer,"Unknown source."),a=d.source.tagged||e.serverCache.isFiltered(),o=Cs(n,e,d.path,d.children,i,s,a,r))}else if(t.type===Ae.ACK_USER_WRITE){const d=t;d.revert?o=Vm(n,e,d.path,i,s,r):o=Wm(n,e,d.path,d.affectedTree,i,s,r)}else if(t.type===Ae.LISTEN_COMPLETE)o=Bm(n,e,t.path,i,r);else throw zt("Unknown operation type: "+t.type);const c=r.getChanges();return Um(e,o,c),{viewCache:o,changes:c}}function Um(n,e,t){const i=e.eventCache;if(i.isFullyInitialized()){const s=i.getNode().isLeafNode()||i.getNode().isEmpty(),r=_i(n);(t.length>0||!n.eventCache.isFullyInitialized()||s&&!i.getNode().equals(r)||!i.getNode().getPriority().equals(r.getPriority()))&&t.push(Wc(_i(e)))}}function Yc(n,e,t,i,s,r){const o=e.eventCache;if(bi(i,t)!=null)return e;{let a,c;if(W(t))if(y(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){const d=wt(e),u=d instanceof O?d:O.EMPTY_NODE,h=dr(i,u);a=n.filter.updateFullNode(e.eventCache.getNode(),h,r)}else{const d=vi(i,wt(e));a=n.filter.updateFullNode(e.eventCache.getNode(),d,r)}else{const d=B(t);if(d===".priority"){y(at(t)===1,"Can't have a priority with additional path components");const u=o.getNode();c=e.serverCache.getNode();const h=Ho(i,t,u,c);h!=null?a=n.filter.updatePriority(u,h):a=o.getNode()}else{const u=J(t);let h;if(o.isCompleteForChild(d)){c=e.serverCache.getNode();const p=Ho(i,t,o.getNode(),c);p!=null?h=o.getNode().getImmediateChild(d).updateChild(u,p):h=o.getNode().getImmediateChild(d)}else h=ur(i,d,e.serverCache);h!=null?a=n.filter.updateChild(o.getNode(),d,h,u,s,r):a=o.getNode()}}return hn(e,a,o.isFullyInitialized()||W(t),n.filter.filtersNodes())}}function yi(n,e,t,i,s,r,o,a){const c=e.serverCache;let d;const u=o?n.filter:n.filter.getIndexedFilter();if(W(t))d=u.updateFullNode(c.getNode(),i,null);else if(u.filtersNodes()&&!c.isFiltered()){const f=c.getNode().updateChild(t,i);d=u.updateFullNode(c.getNode(),f,null)}else{const f=B(t);if(!c.isCompleteForPath(t)&&at(t)>1)return e;const m=J(t),P=c.getNode().getImmediateChild(f).updateChild(m,i);f===".priority"?d=u.updatePriority(c.getNode(),P):d=u.updateChild(c.getNode(),f,P,m,Kc,null)}const h=Vc(e,d,c.isFullyInitialized()||W(t),u.filtersNodes()),p=new hr(s,h,r);return Yc(n,h,t,s,p,a)}function Is(n,e,t,i,s,r,o){const a=e.eventCache;let c,d;const u=new hr(s,e,r);if(W(t))d=n.filter.updateFullNode(e.eventCache.getNode(),i,o),c=hn(e,d,!0,n.filter.filtersNodes());else{const h=B(t);if(h===".priority")d=n.filter.updatePriority(e.eventCache.getNode(),i),c=hn(e,d,a.isFullyInitialized(),a.isFiltered());else{const p=J(t),f=a.getNode().getImmediateChild(h);let m;if(W(p))m=i;else{const E=u.getCompleteChild(h);E!=null?nr(p)===".priority"&&E.getChild(Oc(p)).isEmpty()?m=E:m=E.updateChild(p,i):m=O.EMPTY_NODE}if(f.equals(m))c=e;else{const E=n.filter.updateChild(a.getNode(),h,m,p,u,o);c=hn(e,E,a.isFullyInitialized(),n.filter.filtersNodes())}}}return c}function zo(n,e){return n.eventCache.isCompleteForChild(e)}function jm(n,e,t,i,s,r,o){let a=e;return i.foreach((c,d)=>{const u=Z(t,c);zo(e,B(u))&&(a=Is(n,a,u,d,s,r,o))}),i.foreach((c,d)=>{const u=Z(t,c);zo(e,B(u))||(a=Is(n,a,u,d,s,r,o))}),a}function qo(n,e,t){return t.foreach((i,s)=>{e=e.updateChild(i,s)}),e}function Cs(n,e,t,i,s,r,o,a){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let c=e,d;W(t)?d=i:d=new Y(null).setTree(t,i);const u=e.serverCache.getNode();return d.children.inorderTraversal((h,p)=>{if(u.hasChild(h)){const f=e.serverCache.getNode().getImmediateChild(h),m=qo(n,f,p);c=yi(n,c,new G(h),m,s,r,o,a)}}),d.children.inorderTraversal((h,p)=>{const f=!e.serverCache.isCompleteForChild(h)&&p.value===null;if(!u.hasChild(h)&&!f){const m=e.serverCache.getNode().getImmediateChild(h),E=qo(n,m,p);c=yi(n,c,new G(h),E,s,r,o,a)}}),c}function Wm(n,e,t,i,s,r,o){if(bi(s,t)!=null)return e;const a=e.serverCache.isFiltered(),c=e.serverCache;if(i.value!=null){if(W(t)&&c.isFullyInitialized()||c.isCompleteForPath(t))return yi(n,e,t,c.getNode().getChild(t),s,r,a,o);if(W(t)){let d=new Y(null);return c.getNode().forEachChild(xt,(u,h)=>{d=d.set(new G(u),h)}),Cs(n,e,t,d,s,r,a,o)}else return e}else{let d=new Y(null);return i.foreach((u,h)=>{const p=Z(t,u);c.isCompleteForPath(p)&&(d=d.set(u,c.getNode().getChild(p)))}),Cs(n,e,t,d,s,r,a,o)}}function Bm(n,e,t,i,s){const r=e.serverCache,o=Vc(e,r.getNode(),r.isFullyInitialized()||W(t),r.isFiltered());return Yc(n,o,t,i,Kc,s)}function Vm(n,e,t,i,s,r){let o;if(bi(i,t)!=null)return e;{const a=new hr(i,e,s),c=e.eventCache.getNode();let d;if(W(t)||B(t)===".priority"){let u;if(e.serverCache.isFullyInitialized())u=vi(i,wt(e));else{const h=e.serverCache.getNode();y(h instanceof O,"serverChildren would be complete if leaf node"),u=dr(i,h)}u=u,d=n.filter.updateFullNode(c,u,r)}else{const u=B(t);let h=ur(i,u,e.serverCache);h==null&&e.serverCache.isCompleteForChild(u)&&(h=c.getImmediateChild(u)),h!=null?d=n.filter.updateChild(c,u,h,J(t),a,r):e.eventCache.getNode().hasChild(u)?d=n.filter.updateChild(c,u,O.EMPTY_NODE,J(t),a,r):d=c,d.isEmpty()&&e.serverCache.isFullyInitialized()&&(o=vi(i,wt(e)),o.isLeafNode()&&(d=n.filter.updateFullNode(d,o,r)))}return o=e.serverCache.isFullyInitialized()||bi(i,H())!=null,hn(e,d,o,n.filter.filtersNodes())}}/**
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
 */class $m{constructor(e,t){this.query_=e,this.eventRegistrations_=[];const i=this.query_._queryParams,s=new rr(i.getIndex()),r=am(i);this.processor_=Mm(r);const o=t.serverCache,a=t.eventCache,c=s.updateFullNode(O.EMPTY_NODE,o.getNode(),null),d=r.updateFullNode(O.EMPTY_NODE,a.getNode(),null),u=new ct(c,o.isFullyInitialized(),s.filtersNodes()),h=new ct(d,a.isFullyInitialized(),r.filtersNodes());this.viewCache_=Mi(h,u),this.eventGenerator_=new fm(this.query_)}get query(){return this.query_}}function Hm(n){return n.viewCache_.serverCache.getNode()}function zm(n){return _i(n.viewCache_)}function qm(n,e){const t=wt(n.viewCache_);return t&&(n.query._queryParams.loadsAllData()||!W(e)&&!t.getImmediateChild(B(e)).isEmpty())?t.getChild(e):null}function Go(n){return n.eventRegistrations_.length===0}function Gm(n,e){n.eventRegistrations_.push(e)}function Ko(n,e,t){const i=[];if(t){y(e==null,"A cancel should cancel all event registrations.");const s=n.query._path;n.eventRegistrations_.forEach(r=>{const o=r.createCancelEvent(t,s);o&&i.push(o)})}if(e){let s=[];for(let r=0;r<n.eventRegistrations_.length;++r){const o=n.eventRegistrations_[r];if(!o.matches(e))s.push(o);else if(e.hasAnyCallback()){s=s.concat(n.eventRegistrations_.slice(r+1));break}}n.eventRegistrations_=s}else n.eventRegistrations_=[];return i}function Yo(n,e,t,i){e.type===Ae.MERGE&&e.source.queryId!==null&&(y(wt(n.viewCache_),"We should always have a full cache before handling merges"),y(_i(n.viewCache_),"Missing event cache, even though we have a server cache"));const s=n.viewCache_,r=Fm(n.processor_,s,e,t,i);return Lm(n.processor_,r.viewCache),y(r.viewCache.serverCache.isFullyInitialized()||!s.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),n.viewCache_=r.viewCache,Jc(n,r.changes,r.viewCache.eventCache.getNode(),null)}function Km(n,e){const t=n.viewCache_.eventCache,i=[];return t.getNode().isLeafNode()||t.getNode().forEachChild(ee,(r,o)=>{i.push(Wt(r,o))}),t.isFullyInitialized()&&i.push(Wc(t.getNode())),Jc(n,i,t.getNode(),e)}function Jc(n,e,t,i){const s=i?[i]:n.eventRegistrations_;return mm(n.eventGenerator_,e,t,s)}/**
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
 */let Ei;class Qc{constructor(){this.views=new Map}}function Ym(n){y(!Ei,"__referenceConstructor has already been defined"),Ei=n}function Jm(){return y(Ei,"Reference.ts has not been loaded"),Ei}function Qm(n){return n.views.size===0}function pr(n,e,t,i){const s=e.source.queryId;if(s!==null){const r=n.views.get(s);return y(r!=null,"SyncTree gave us an op for an invalid query."),Yo(r,e,t,i)}else{let r=[];for(const o of n.views.values())r=r.concat(Yo(o,e,t,i));return r}}function Xc(n,e,t,i,s){const r=e._queryIdentifier,o=n.views.get(r);if(!o){let a=vi(t,s?i:null),c=!1;a?c=!0:i instanceof O?(a=dr(t,i),c=!1):(a=O.EMPTY_NODE,c=!1);const d=Mi(new ct(a,c,!1),new ct(i,s,!1));return new $m(e,d)}return o}function Xm(n,e,t,i,s,r){const o=Xc(n,e,i,s,r);return n.views.has(e._queryIdentifier)||n.views.set(e._queryIdentifier,o),Gm(o,t),Km(o,t)}function Zm(n,e,t,i){const s=e._queryIdentifier,r=[];let o=[];const a=lt(n);if(s==="default")for(const[c,d]of n.views.entries())o=o.concat(Ko(d,t,i)),Go(d)&&(n.views.delete(c),d.query._queryParams.loadsAllData()||r.push(d.query));else{const c=n.views.get(s);c&&(o=o.concat(Ko(c,t,i)),Go(c)&&(n.views.delete(s),c.query._queryParams.loadsAllData()||r.push(c.query)))}return a&&!lt(n)&&r.push(new(Jm())(e._repo,e._path)),{removed:r,events:o}}function Zc(n){const e=[];for(const t of n.views.values())t.query._queryParams.loadsAllData()||e.push(t);return e}function rt(n,e){let t=null;for(const i of n.views.values())t=t||qm(i,e);return t}function el(n,e){if(e._queryParams.loadsAllData())return Fi(n);{const i=e._queryIdentifier;return n.views.get(i)}}function tl(n,e){return el(n,e)!=null}function lt(n){return Fi(n)!=null}function Fi(n){for(const e of n.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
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
 */let wi;function eg(n){y(!wi,"__referenceConstructor has already been defined"),wi=n}function tg(){return y(wi,"Reference.ts has not been loaded"),wi}let ng=1;class Jo{constructor(e){this.listenProvider_=e,this.syncPointTree_=new Y(null),this.pendingWriteTree_=Nm(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}}function nl(n,e,t,i,s){return bm(n.pendingWriteTree_,e,t,i,s),s?Qt(n,new Et(ar(),e,t)):[]}function ig(n,e,t,i){ym(n.pendingWriteTree_,e,t,i);const s=Y.fromObject(t);return Qt(n,new Bt(ar(),e,s))}function Ze(n,e,t=!1){const i=Em(n.pendingWriteTree_,e);if(wm(n.pendingWriteTree_,e)){let r=new Y(null);return i.snap!=null?r=r.set(H(),!0):de(i.children,o=>{r=r.set(new G(o),!0)}),Qt(n,new gi(i.path,r,t))}else return[]}function Mn(n,e,t){return Qt(n,new Et(cr(),e,t))}function sg(n,e,t){const i=Y.fromObject(t);return Qt(n,new Bt(cr(),e,i))}function rg(n,e){return Qt(n,new Cn(cr(),e))}function og(n,e,t){const i=mr(n,t);if(i){const s=gr(i),r=s.path,o=s.queryId,a=pe(r,e),c=new Cn(lr(o),a);return _r(n,r,c)}else return[]}function il(n,e,t,i,s=!1){const r=e._path,o=n.syncPointTree_.get(r);let a=[];if(o&&(e._queryIdentifier==="default"||tl(o,e))){const c=Zm(o,e,t,i);Qm(o)&&(n.syncPointTree_=n.syncPointTree_.remove(r));const d=c.removed;if(a=c.events,!s){const u=d.findIndex(p=>p._queryParams.loadsAllData())!==-1,h=n.syncPointTree_.findOnPath(r,(p,f)=>lt(f));if(u&&!h){const p=n.syncPointTree_.subtree(r);if(!p.isEmpty()){const f=dg(p);for(let m=0;m<f.length;++m){const E=f[m],P=E.query,F=al(n,E);n.listenProvider_.startListening(fn(P),Sn(n,P),F.hashFn,F.onComplete)}}}!h&&d.length>0&&!i&&(u?n.listenProvider_.stopListening(fn(e),null):d.forEach(p=>{const f=n.queryToTagMap.get(Ui(p));n.listenProvider_.stopListening(fn(p),f)}))}ug(n,d)}return a}function sl(n,e,t,i){const s=mr(n,i);if(s!=null){const r=gr(s),o=r.path,a=r.queryId,c=pe(o,e),d=new Et(lr(a),c,t);return _r(n,o,d)}else return[]}function ag(n,e,t,i){const s=mr(n,i);if(s){const r=gr(s),o=r.path,a=r.queryId,c=pe(o,e),d=Y.fromObject(t),u=new Bt(lr(a),c,d);return _r(n,o,u)}else return[]}function cg(n,e,t,i=!1){const s=e._path;let r=null,o=!1;n.syncPointTree_.foreachOnPath(s,(p,f)=>{const m=pe(p,s);r=r||rt(f,m),o=o||lt(f)});let a=n.syncPointTree_.get(s);a?(o=o||lt(a),r=r||rt(a,H())):(a=new Qc,n.syncPointTree_=n.syncPointTree_.set(s,a));let c;r!=null?c=!0:(c=!1,r=O.EMPTY_NODE,n.syncPointTree_.subtree(s).foreachChild((f,m)=>{const E=rt(m,H());E&&(r=r.updateImmediateChild(f,E))}));const d=tl(a,e);if(!d&&!e._queryParams.loadsAllData()){const p=Ui(e);y(!n.queryToTagMap.has(p),"View does not exist, but we have a tag");const f=hg();n.queryToTagMap.set(p,f),n.tagToQueryMap.set(f,p)}const u=Li(n.pendingWriteTree_,s);let h=Xm(a,e,t,u,r,c);if(!d&&!o&&!i){const p=el(a,e);h=h.concat(pg(n,e,p))}return h}function fr(n,e,t){const s=n.pendingWriteTree_,r=n.syncPointTree_.findOnPath(e,(o,a)=>{const c=pe(o,e),d=rt(a,c);if(d)return d});return zc(s,e,r,t,!0)}function lg(n,e){const t=e._path;let i=null;n.syncPointTree_.foreachOnPath(t,(d,u)=>{const h=pe(d,t);i=i||rt(u,h)});let s=n.syncPointTree_.get(t);s?i=i||rt(s,H()):(s=new Qc,n.syncPointTree_=n.syncPointTree_.set(t,s));const r=i!=null,o=r?new ct(i,!0,!1):null,a=Li(n.pendingWriteTree_,e._path),c=Xc(s,e,a,r?o.getNode():O.EMPTY_NODE,r);return zm(c)}function Qt(n,e){return rl(e,n.syncPointTree_,null,Li(n.pendingWriteTree_,H()))}function rl(n,e,t,i){if(W(n.path))return ol(n,e,t,i);{const s=e.get(H());t==null&&s!=null&&(t=rt(s,H()));let r=[];const o=B(n.path),a=n.operationForChild(o),c=e.children.get(o);if(c&&a){const d=t?t.getImmediateChild(o):null,u=qc(i,o);r=r.concat(rl(a,c,d,u))}return s&&(r=r.concat(pr(s,n,i,t))),r}}function ol(n,e,t,i){const s=e.get(H());t==null&&s!=null&&(t=rt(s,H()));let r=[];return e.children.inorderTraversal((o,a)=>{const c=t?t.getImmediateChild(o):null,d=qc(i,o),u=n.operationForChild(o);u&&(r=r.concat(ol(u,a,c,d)))}),s&&(r=r.concat(pr(s,n,i,t))),r}function al(n,e){const t=e.query,i=Sn(n,t);return{hashFn:()=>(Hm(e)||O.EMPTY_NODE).hash(),onComplete:s=>{if(s==="ok")return i?og(n,t._path,i):rg(n,t._path);{const r=rf(s,t);return il(n,t,null,r)}}}}function Sn(n,e){const t=Ui(e);return n.queryToTagMap.get(t)}function Ui(n){return n._path.toString()+"$"+n._queryIdentifier}function mr(n,e){return n.tagToQueryMap.get(e)}function gr(n){const e=n.indexOf("$");return y(e!==-1&&e<n.length-1,"Bad queryKey."),{queryId:n.substr(e+1),path:new G(n.substr(0,e))}}function _r(n,e,t){const i=n.syncPointTree_.get(e);y(i,"Missing sync point for query tag that we're tracking");const s=Li(n.pendingWriteTree_,e);return pr(i,t,s,null)}function dg(n){return n.fold((e,t,i)=>{if(t&&lt(t))return[Fi(t)];{let s=[];return t&&(s=Zc(t)),de(i,(r,o)=>{s=s.concat(o)}),s}})}function fn(n){return n._queryParams.loadsAllData()&&!n._queryParams.isDefault()?new(tg())(n._repo,n._path):n}function ug(n,e){for(let t=0;t<e.length;++t){const i=e[t];if(!i._queryParams.loadsAllData()){const s=Ui(i),r=n.queryToTagMap.get(s);n.queryToTagMap.delete(s),n.tagToQueryMap.delete(r)}}}function hg(){return ng++}function pg(n,e,t){const i=e._path,s=Sn(n,e),r=al(n,t),o=n.listenProvider_.startListening(fn(e),s,r.hashFn,r.onComplete),a=n.syncPointTree_.subtree(i);if(s)y(!lt(a.value),"If we're adding a query, it shouldn't be shadowed");else{const c=a.fold((d,u,h)=>{if(!W(d)&&u&&lt(u))return[Fi(u).query];{let p=[];return u&&(p=p.concat(Zc(u).map(f=>f.query))),de(h,(f,m)=>{p=p.concat(m)}),p}});for(let d=0;d<c.length;++d){const u=c[d];n.listenProvider_.stopListening(fn(u),Sn(n,u))}}return o}/**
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
 */class vr{constructor(e){this.node_=e}getImmediateChild(e){const t=this.node_.getImmediateChild(e);return new vr(t)}node(){return this.node_}}class br{constructor(e,t){this.syncTree_=e,this.path_=t}getImmediateChild(e){const t=Z(this.path_,e);return new br(this.syncTree_,t)}node(){return fr(this.syncTree_,this.path_)}}const fg=function(n){return n=n||{},n.timestamp=n.timestamp||new Date().getTime(),n},Qo=function(n,e,t){if(!n||typeof n!="object")return n;if(y(".sv"in n,"Unexpected leaf node or priority contents"),typeof n[".sv"]=="string")return mg(n[".sv"],e,t);if(typeof n[".sv"]=="object")return gg(n[".sv"],e);y(!1,"Unexpected server value: "+JSON.stringify(n,null,2))},mg=function(n,e,t){switch(n){case"timestamp":return t.timestamp;default:y(!1,"Unexpected server value: "+n)}},gg=function(n,e,t){n.hasOwnProperty("increment")||y(!1,"Unexpected server value: "+JSON.stringify(n,null,2));const i=n.increment;typeof i!="number"&&y(!1,"Unexpected increment value: "+i);const s=e.node();if(y(s!==null&&typeof s<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!s.isLeafNode())return i;const o=s.getValue();return typeof o!="number"?i:o+i},cl=function(n,e,t,i){return yr(e,new br(t,n),i)},ll=function(n,e,t){return yr(n,new vr(e),t)};function yr(n,e,t){const i=n.getPriority().val(),s=Qo(i,e.getImmediateChild(".priority"),t);let r;if(n.isLeafNode()){const o=n,a=Qo(o.getValue(),e,t);return a!==o.getValue()||s!==o.getPriority().val()?new re(a,ie(s)):n}else{const o=n;return r=o,s!==o.getPriority().val()&&(r=r.updatePriority(new re(s))),o.forEachChild(ee,(a,c)=>{const d=yr(c,e.getImmediateChild(a),t);d!==c&&(r=r.updateImmediateChild(a,d))}),r}}/**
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
 */class Er{constructor(e="",t=null,i={children:{},childCount:0}){this.name=e,this.parent=t,this.node=i}}function wr(n,e){let t=e instanceof G?e:new G(e),i=n,s=B(t);for(;s!==null;){const r=Lt(i.node.children,s)||{children:{},childCount:0};i=new Er(s,i,r),t=J(t),s=B(t)}return i}function Xt(n){return n.node.value}function dl(n,e){n.node.value=e,Ss(n)}function ul(n){return n.node.childCount>0}function _g(n){return Xt(n)===void 0&&!ul(n)}function ji(n,e){de(n.node.children,(t,i)=>{e(new Er(t,n,i))})}function hl(n,e,t,i){t&&e(n),ji(n,s=>{hl(s,e,!0)})}function vg(n,e,t){let i=n.parent;for(;i!==null;){if(e(i))return!0;i=i.parent}return!1}function Ln(n){return new G(n.parent===null?n.name:Ln(n.parent)+"/"+n.name)}function Ss(n){n.parent!==null&&bg(n.parent,n.name,n)}function bg(n,e,t){const i=_g(t),s=Le(n.node.children,e);i&&s?(delete n.node.children[e],n.node.childCount--,Ss(n)):!i&&!s&&(n.node.children[e]=t.node,n.node.childCount++,Ss(n))}/**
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
 */const yg=/[\[\].#$\/\u0000-\u001F\u007F]/,Eg=/[\[\].#$\u0000-\u001F\u007F]/,is=10*1024*1024,Ir=function(n){return typeof n=="string"&&n.length!==0&&!yg.test(n)},pl=function(n){return typeof n=="string"&&n.length!==0&&!Eg.test(n)},wg=function(n){return n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),pl(n)},Ig=function(n){return n===null||typeof n=="string"||typeof n=="number"&&!Qs(n)||n&&typeof n=="object"&&Le(n,".sv")},Cg=function(n,e,t,i){Wi(Pi(n,"value"),e,t)},Wi=function(n,e,t){const i=t instanceof G?new jf(t,n):t;if(e===void 0)throw new Error(n+"contains undefined "+ft(i));if(typeof e=="function")throw new Error(n+"contains a function "+ft(i)+" with contents = "+e.toString());if(Qs(e))throw new Error(n+"contains "+e.toString()+" "+ft(i));if(typeof e=="string"&&e.length>is/3&&ki(e)>is)throw new Error(n+"contains a string greater than "+is+" utf8 bytes "+ft(i)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let s=!1,r=!1;if(de(e,(o,a)=>{if(o===".value")s=!0;else if(o!==".priority"&&o!==".sv"&&(r=!0,!Ir(o)))throw new Error(n+" contains an invalid key ("+o+") "+ft(i)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);Wf(i,o),Wi(n,a,i),Bf(i)}),s&&r)throw new Error(n+' contains ".value" child '+ft(i)+" in addition to actual children.")}},Sg=function(n,e){let t,i;for(t=0;t<e.length;t++){i=e[t];const r=yn(i);for(let o=0;o<r.length;o++)if(!(r[o]===".priority"&&o===r.length-1)){if(!Ir(r[o]))throw new Error(n+"contains an invalid key ("+r[o]+") in path "+i.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(Uf);let s=null;for(t=0;t<e.length;t++){if(i=e[t],s!==null&&Ie(s,i))throw new Error(n+"contains a path "+s.toString()+" that is ancestor of another path "+i.toString());s=i}},Tg=function(n,e,t,i){const s=Pi(n,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(s+" must be an object containing the children to replace.");const r=[];de(e,(o,a)=>{const c=new G(o);if(Wi(s,a,Z(t,c)),nr(c)===".priority"&&!Ig(a))throw new Error(s+"contains an invalid value for '"+c.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");r.push(c)}),Sg(s,r)},fl=function(n,e,t,i){if(!pl(t))throw new Error(Pi(n,e)+'was an invalid path = "'+t+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},Pg=function(n,e,t,i){t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),fl(n,e,t)},ml=function(n,e){if(B(e)===".info")throw new Error(n+" failed = Can't modify data under /.info/")},kg=function(n,e){const t=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!Ir(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||t.length!==0&&!wg(t))throw new Error(Pi(n,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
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
 */class Ag{constructor(){this.eventLists_=[],this.recursionDepth_=0}}function Cr(n,e){let t=null;for(let i=0;i<e.length;i++){const s=e[i],r=s.getPath();t!==null&&!Dc(r,t.path)&&(n.eventLists_.push(t),t=null),t===null&&(t={events:[],path:r}),t.events.push(s)}t&&n.eventLists_.push(t)}function Ce(n,e,t){Cr(n,t),Rg(n,i=>Ie(i,e)||Ie(e,i))}function Rg(n,e){n.recursionDepth_++;let t=!0;for(let i=0;i<n.eventLists_.length;i++){const s=n.eventLists_[i];if(s){const r=s.path;e(r)?(Ng(n.eventLists_[i]),n.eventLists_[i]=null):t=!1}}t&&(n.eventLists_=[]),n.recursionDepth_--}function Ng(n){for(let e=0;e<n.events.length;e++){const t=n.events[e];if(t!==null){n.events[e]=null;const i=t.getEventRunner();dn&&le("event: "+t.toString()),Jt(i)}}}/**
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
 */const Og="repo_interrupt",Dg=25;class xg{constructor(e,t,i,s){this.repoInfo_=e,this.forceRestClient_=t,this.authTokenProvider_=i,this.appCheckProvider_=s,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new Ag,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=mi(),this.transactionQueueTree_=new Er,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}}function Mg(n,e,t){if(n.stats_=er(n.repoInfo_),n.forceRestClient_||lf())n.server_=new fi(n.repoInfo_,(i,s,r,o)=>{Xo(n,i,s,r,o)},n.authTokenProvider_,n.appCheckProvider_),setTimeout(()=>Zo(n,!0),0);else{if(typeof t<"u"&&t!==null){if(typeof t!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{se(t)}catch(i){throw new Error("Invalid authOverride provided: "+i)}}n.persistentConnection_=new Ve(n.repoInfo_,e,(i,s,r,o)=>{Xo(n,i,s,r,o)},i=>{Zo(n,i)},i=>{Fg(n,i)},n.authTokenProvider_,n.appCheckProvider_,t),n.server_=n.persistentConnection_}n.authTokenProvider_.addTokenChangeListener(i=>{n.server_.refreshAuthToken(i)}),n.appCheckProvider_.addTokenChangeListener(i=>{n.server_.refreshAppCheckToken(i.token)}),n.statsReporter_=ff(n.repoInfo_,()=>new pm(n.stats_,n.server_)),n.infoData_=new cm,n.infoSyncTree_=new Jo({startListening:(i,s,r,o)=>{let a=[];const c=n.infoData_.getNode(i._path);return c.isEmpty()||(a=Mn(n.infoSyncTree_,i._path,c),setTimeout(()=>{o("ok")},0)),a},stopListening:()=>{}}),Sr(n,"connected",!1),n.serverSyncTree_=new Jo({startListening:(i,s,r,o)=>(n.server_.listen(i,r,s,(a,c)=>{const d=o(a,c);Ce(n.eventQueue_,i._path,d)}),[]),stopListening:(i,s)=>{n.server_.unlisten(i,s)}})}function Lg(n){const t=n.infoData_.getNode(new G(".info/serverTimeOffset")).val()||0;return new Date().getTime()+t}function Bi(n){return fg({timestamp:Lg(n)})}function Xo(n,e,t,i,s){n.dataUpdateCount++;const r=new G(e);t=n.interceptServerDataCallback_?n.interceptServerDataCallback_(e,t):t;let o=[];if(s)if(i){const c=ii(t,d=>ie(d));o=ag(n.serverSyncTree_,r,c,s)}else{const c=ie(t);o=sl(n.serverSyncTree_,r,c,s)}else if(i){const c=ii(t,d=>ie(d));o=sg(n.serverSyncTree_,r,c)}else{const c=ie(t);o=Mn(n.serverSyncTree_,r,c)}let a=r;o.length>0&&(a=$t(n,r)),Ce(n.eventQueue_,a,o)}function Zo(n,e){Sr(n,"connected",e),e===!1&&Bg(n)}function Fg(n,e){de(e,(t,i)=>{Sr(n,t,i)})}function Sr(n,e,t){const i=new G("/.info/"+e),s=ie(t);n.infoData_.updateSnapshot(i,s);const r=Mn(n.infoSyncTree_,i,s);Ce(n.eventQueue_,i,r)}function Tr(n){return n.nextWriteId_++}function Ug(n,e,t){const i=lg(n.serverSyncTree_,e);return i!=null?Promise.resolve(i):n.server_.get(e).then(s=>{const r=ie(s).withIndex(e._queryParams.getIndex());cg(n.serverSyncTree_,e,t,!0);let o;if(e._queryParams.loadsAllData())o=Mn(n.serverSyncTree_,e._path,r);else{const a=Sn(n.serverSyncTree_,e);o=sl(n.serverSyncTree_,e._path,r,a)}return Ce(n.eventQueue_,e._path,o),il(n.serverSyncTree_,e,t,null,!0),r},s=>(Fn(n,"get for query "+se(e)+" failed: "+s),Promise.reject(new Error(s))))}function jg(n,e,t,i,s){Fn(n,"set",{path:e.toString(),value:t,priority:i});const r=Bi(n),o=ie(t,i),a=fr(n.serverSyncTree_,e),c=ll(o,a,r),d=Tr(n),u=nl(n.serverSyncTree_,e,c,d,!0);Cr(n.eventQueue_,u),n.server_.put(e.toString(),o.val(!0),(p,f)=>{const m=p==="ok";m||fe("set at "+e+" failed: "+p);const E=Ze(n.serverSyncTree_,d,!m);Ce(n.eventQueue_,e,E),Ts(n,s,p,f)});const h=kr(n,e);$t(n,h),Ce(n.eventQueue_,h,[])}function Wg(n,e,t,i){Fn(n,"update",{path:e.toString(),value:t});let s=!0;const r=Bi(n),o={};if(de(t,(a,c)=>{s=!1,o[a]=cl(Z(e,a),ie(c),n.serverSyncTree_,r)}),s)le("update() called with empty data.  Don't do anything."),Ts(n,i,"ok",void 0);else{const a=Tr(n),c=ig(n.serverSyncTree_,e,o,a);Cr(n.eventQueue_,c),n.server_.merge(e.toString(),t,(d,u)=>{const h=d==="ok";h||fe("update at "+e+" failed: "+d);const p=Ze(n.serverSyncTree_,a,!h),f=p.length>0?$t(n,e):e;Ce(n.eventQueue_,f,p),Ts(n,i,d,u)}),de(t,d=>{const u=kr(n,Z(e,d));$t(n,u)}),Ce(n.eventQueue_,e,[])}}function Bg(n){Fn(n,"onDisconnectEvents");const e=Bi(n),t=mi();bs(n.onDisconnect_,H(),(s,r)=>{const o=cl(s,r,n.serverSyncTree_,e);Bc(t,s,o)});let i=[];bs(t,H(),(s,r)=>{i=i.concat(Mn(n.serverSyncTree_,s,r));const o=kr(n,s);$t(n,o)}),n.onDisconnect_=mi(),Ce(n.eventQueue_,H(),i)}function Vg(n){n.persistentConnection_&&n.persistentConnection_.interrupt(Og)}function Fn(n,...e){let t="";n.persistentConnection_&&(t=n.persistentConnection_.id+":"),le(t,...e)}function Ts(n,e,t,i){e&&Jt(()=>{if(t==="ok")e(null);else{const s=(t||"error").toUpperCase();let r=s;i&&(r+=": "+i);const o=new Error(r);o.code=s,e(o)}})}function gl(n,e,t){return fr(n.serverSyncTree_,e,t)||O.EMPTY_NODE}function Pr(n,e=n.transactionQueueTree_){if(e||Vi(n,e),Xt(e)){const t=vl(n,e);y(t.length>0,"Sending zero length transaction queue"),t.every(s=>s.status===0)&&$g(n,Ln(e),t)}else ul(e)&&ji(e,t=>{Pr(n,t)})}function $g(n,e,t){const i=t.map(d=>d.currentWriteId),s=gl(n,e,i);let r=s;const o=s.hash();for(let d=0;d<t.length;d++){const u=t[d];y(u.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),u.status=1,u.retryCount++;const h=pe(e,u.path);r=r.updateChild(h,u.currentOutputSnapshotRaw)}const a=r.val(!0),c=e;n.server_.put(c.toString(),a,d=>{Fn(n,"transaction put response",{path:c.toString(),status:d});let u=[];if(d==="ok"){const h=[];for(let p=0;p<t.length;p++)t[p].status=2,u=u.concat(Ze(n.serverSyncTree_,t[p].currentWriteId)),t[p].onComplete&&h.push(()=>t[p].onComplete(null,!0,t[p].currentOutputSnapshotResolved)),t[p].unwatcher();Vi(n,wr(n.transactionQueueTree_,e)),Pr(n,n.transactionQueueTree_),Ce(n.eventQueue_,e,u);for(let p=0;p<h.length;p++)Jt(h[p])}else{if(d==="datastale")for(let h=0;h<t.length;h++)t[h].status===3?t[h].status=4:t[h].status=0;else{fe("transaction at "+c.toString()+" failed: "+d);for(let h=0;h<t.length;h++)t[h].status=4,t[h].abortReason=d}$t(n,e)}},o)}function $t(n,e){const t=_l(n,e),i=Ln(t),s=vl(n,t);return Hg(n,s,i),i}function Hg(n,e,t){if(e.length===0)return;const i=[];let s=[];const o=e.filter(a=>a.status===0).map(a=>a.currentWriteId);for(let a=0;a<e.length;a++){const c=e[a],d=pe(t,c.path);let u=!1,h;if(y(d!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),c.status===4)u=!0,h=c.abortReason,s=s.concat(Ze(n.serverSyncTree_,c.currentWriteId,!0));else if(c.status===0)if(c.retryCount>=Dg)u=!0,h="maxretry",s=s.concat(Ze(n.serverSyncTree_,c.currentWriteId,!0));else{const p=gl(n,c.path,o);c.currentInputSnapshot=p;const f=e[a].update(p.val());if(f!==void 0){Wi("transaction failed: Data returned ",f,c.path);let m=ie(f);typeof f=="object"&&f!=null&&Le(f,".priority")||(m=m.updatePriority(p.getPriority()));const P=c.currentWriteId,F=Bi(n),$=ll(m,p,F);c.currentOutputSnapshotRaw=m,c.currentOutputSnapshotResolved=$,c.currentWriteId=Tr(n),o.splice(o.indexOf(P),1),s=s.concat(nl(n.serverSyncTree_,c.path,$,c.currentWriteId,c.applyLocally)),s=s.concat(Ze(n.serverSyncTree_,P,!0))}else u=!0,h="nodata",s=s.concat(Ze(n.serverSyncTree_,c.currentWriteId,!0))}Ce(n.eventQueue_,t,s),s=[],u&&(e[a].status=2,(function(p){setTimeout(p,Math.floor(0))})(e[a].unwatcher),e[a].onComplete&&(h==="nodata"?i.push(()=>e[a].onComplete(null,!1,e[a].currentInputSnapshot)):i.push(()=>e[a].onComplete(new Error(h),!1,null))))}Vi(n,n.transactionQueueTree_);for(let a=0;a<i.length;a++)Jt(i[a]);Pr(n,n.transactionQueueTree_)}function _l(n,e){let t,i=n.transactionQueueTree_;for(t=B(e);t!==null&&Xt(i)===void 0;)i=wr(i,t),e=J(e),t=B(e);return i}function vl(n,e){const t=[];return bl(n,e,t),t.sort((i,s)=>i.order-s.order),t}function bl(n,e,t){const i=Xt(e);if(i)for(let s=0;s<i.length;s++)t.push(i[s]);ji(e,s=>{bl(n,s,t)})}function Vi(n,e){const t=Xt(e);if(t){let i=0;for(let s=0;s<t.length;s++)t[s].status!==2&&(t[i]=t[s],i++);t.length=i,dl(e,t.length>0?t:void 0)}ji(e,i=>{Vi(n,i)})}function kr(n,e){const t=Ln(_l(n,e)),i=wr(n.transactionQueueTree_,e);return vg(i,s=>{ss(n,s)}),ss(n,i),hl(i,s=>{ss(n,s)}),t}function ss(n,e){const t=Xt(e);if(t){const i=[];let s=[],r=-1;for(let o=0;o<t.length;o++)t[o].status===3?(y(r===o-1,"All SENT_NEEDS_ABORT items should be at beginning of queue."),r=o):t[o].status===1?(y(r===o-1,"All SENT items should be at beginning of queue."),r=o,t[o].status=3,t[o].abortReason="set"):(y(t[o].status===0,"Unexpected transaction status in abort"),t[o].unwatcher(),s=s.concat(Ze(n.serverSyncTree_,t[o].currentWriteId,!0)),t[o].onComplete&&i.push(t[o].onComplete.bind(null,new Error("set"),!1,null)));r===-1?dl(e,void 0):t.length=r+1,Ce(n.eventQueue_,Ln(e),s);for(let o=0;o<i.length;o++)Jt(i[o])}}/**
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
 */function zg(n){let e="";const t=n.split("/");for(let i=0;i<t.length;i++)if(t[i].length>0){let s=t[i];try{s=decodeURIComponent(s.replace(/\+/g," "))}catch{}e+="/"+s}return e}function qg(n){const e={};n.charAt(0)==="?"&&(n=n.substring(1));for(const t of n.split("&")){if(t.length===0)continue;const i=t.split("=");i.length===2?e[decodeURIComponent(i[0])]=decodeURIComponent(i[1]):fe(`Invalid query segment '${t}' in query '${n}'`)}return e}const ea=function(n,e){const t=Gg(n),i=t.namespace;t.domain==="firebase.com"&&He(t.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!i||i==="undefined")&&t.domain!=="localhost"&&He("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),t.secure||Zp();const s=t.scheme==="ws"||t.scheme==="wss";return{repoInfo:new Ic(t.host,t.secure,i,s,e,"",i!==t.subdomain),path:new G(t.pathString)}},Gg=function(n){let e="",t="",i="",s="",r="",o=!0,a="https",c=443;if(typeof n=="string"){let d=n.indexOf("//");d>=0&&(a=n.substring(0,d-1),n=n.substring(d+2));let u=n.indexOf("/");u===-1&&(u=n.length);let h=n.indexOf("?");h===-1&&(h=n.length),e=n.substring(0,Math.min(u,h)),u<h&&(s=zg(n.substring(u,h)));const p=qg(n.substring(Math.min(n.length,h)));d=e.indexOf(":"),d>=0?(o=a==="https"||a==="wss",c=parseInt(e.substring(d+1),10)):d=e.length;const f=e.slice(0,d);if(f.toLowerCase()==="localhost")t="localhost";else if(f.split(".").length<=2)t=f;else{const m=e.indexOf(".");i=e.substring(0,m).toLowerCase(),t=e.substring(m+1),r=i}"ns"in p&&(r=p.ns)}return{host:e,port:c,domain:t,subdomain:i,secure:o,scheme:a,pathString:s,namespace:r}};/**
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
 */class Kg{constructor(e,t,i,s){this.eventType=e,this.eventRegistration=t,this.snapshot=i,this.prevName=s}getPath(){const e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+se(this.snapshot.exportVal())}}class Yg{constructor(e,t,i){this.eventRegistration=e,this.error=t,this.path=i}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}}/**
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
 */class Jg{constructor(e,t){this.snapshotCallback=e,this.cancelCallback=t}onValue(e,t){this.snapshotCallback.call(null,e,t)}onCancel(e){return y(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}}/**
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
 */class Ar{constructor(e,t,i,s){this._repo=e,this._path=t,this._queryParams=i,this._orderByCalled=s}get key(){return W(this._path)?null:nr(this._path)}get ref(){return new qe(this._repo,this._path)}get _queryIdentifier(){const e=Wo(this._queryParams),t=Xs(e);return t==="{}"?"default":t}get _queryObject(){return Wo(this._queryParams)}isEqual(e){if(e=ge(e),!(e instanceof Ar))return!1;const t=this._repo===e._repo,i=Dc(this._path,e._path),s=this._queryIdentifier===e._queryIdentifier;return t&&i&&s}toJSON(){return this.toString()}toString(){return this._repo.toString()+Ff(this._path)}}class qe extends Ar{constructor(e,t){super(e,t,new or,!1)}get parent(){const e=Oc(this._path);return e===null?null:new qe(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}}class Tn{constructor(e,t,i){this._node=e,this.ref=t,this._index=i}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){const t=new G(e),i=Ps(this.ref,e);return new Tn(this._node.getChild(t),i,ee)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(i,s)=>e(new Tn(s,Ps(this.ref,i),ee)))}hasChild(e){const t=new G(e);return!this._node.getChild(t).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}}function M(n,e){return n=ge(n),n._checkNotDeleted("ref"),e!==void 0?Ps(n._root,e):n._root}function Ps(n,e){return n=ge(n),B(n._path)===null?Pg("child","path",e):fl("child","path",e),new qe(n._repo,Z(n._path,e))}function Qg(n){return ml("remove",n._path),It(n,null)}function It(n,e){n=ge(n),ml("set",n._path),Cg("set",e,n._path);const t=new qt;return jg(n._repo,n._path,e,null,t.wrapCallback(()=>{})),t.promise}function ae(n,e){Tg("update",e,n._path);const t=new qt;return Wg(n._repo,n._path,e,t.wrapCallback(()=>{})),t.promise}function he(n){n=ge(n);const e=new Jg(()=>{}),t=new Rr(e);return Ug(n._repo,n,t).then(i=>new Tn(i,new qe(n._repo,n._path),n._queryParams.getIndex()))}class Rr{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,t){const i=t._queryParams.getIndex();return new Kg("value",this,new Tn(e.snapshotNode,new qe(t._repo,t._path),i))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,t){return this.callbackContext.hasCancelCallback?new Yg(this,e,t):null}matches(e){return e instanceof Rr?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}}Ym(qe);eg(qe);/**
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
 */const Xg="FIREBASE_DATABASE_EMULATOR_HOST",ks={};let Zg=!1;function e_(n,e,t,i){const s=e.lastIndexOf(":"),r=e.substring(0,s),o=kn(r);n.repoInfo_=new Ic(e,o,n.repoInfo_.namespace,n.repoInfo_.webSocketOnly,n.repoInfo_.nodeAdmin,n.repoInfo_.persistenceKey,n.repoInfo_.includeNamespaceInQueryParams,!0,t),i&&(n.authTokenProvider_=i)}function t_(n,e,t,i,s){let r=i||n.options.databaseURL;r===void 0&&(n.options.projectId||He("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),le("Using default host for project ",n.options.projectId),r=`${n.options.projectId}-default-rtdb.firebaseio.com`);let o=ea(r,s),a=o.repoInfo,c;typeof process<"u"&&wo&&(c=wo[Xg]),c?(r=`http://${c}?ns=${a.namespace}`,o=ea(r,s),a=o.repoInfo):o.repoInfo.secure;const d=new uf(n.name,n.options,e);kg("Invalid Firebase Database URL",o),W(o.path)||He("Database URL must point to the root of a Firebase Database (not including a child path).");const u=i_(a,n,d,new df(n,t));return new s_(u,n)}function n_(n,e){const t=ks[e];(!t||t[n.key]!==n)&&He(`Database ${e}(${n.repoInfo_}) has already been deleted.`),Vg(n),delete t[n.key]}function i_(n,e,t,i){let s=ks[e.name];s||(s={},ks[e.name]=s);let r=s[n.toURLString()];return r&&He("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),r=new xg(n,Zg,t,i),s[n.toURLString()]=r,r}class s_{constructor(e,t){this._repoInternal=e,this.app=t,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(Mg(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new qe(this._repo,H())),this._rootInternal}_delete(){return this._rootInternal!==null&&(n_(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&He("Cannot call "+e+" on a deleted database.")}}function r_(n=Ca(),e){const t=Ws(n,"database").getImmediate({identifier:e});if(!t._instanceStarted){const i=nd("database");i&&o_(t,...i)}return t}function o_(n,e,t,i={}){n=ge(n),n._checkNotDeleted("useEmulator");const s=`${e}:${t}`,r=n._repoInternal;if(n._instanceStarted){if(s===n._repoInternal.repoInfo_.host&&_t(i,r.repoInfo_.emulatorOptions))return;He("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let o;if(r.repoInfo_.nodeAdmin)i.mockUserToken&&He('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),o=new Zn(Zn.OWNER);else if(i.mockUserToken){const a=typeof i.mockUserToken=="string"?i.mockUserToken:id(i.mockUserToken,n.app.options.projectId);o=new Zn(a)}kn(e)&&ya(e),e_(r,s,i,o)}/**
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
 */function a_(n){Gp(Kt),Ft(new vt("database",(e,{instanceIdentifier:t})=>{const i=e.getProvider("app").getImmediate(),s=e.getProvider("auth-internal"),r=e.getProvider("app-check-internal");return t_(i,s,r,t)},"PUBLIC").setMultipleInstances(!0)),nt(Io,Co,n),nt(Io,Co,"esm2020")}/**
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
 */Ve.prototype.simpleListen=function(n,e){this.sendRequest("q",{p:n},e)};Ve.prototype.echo=function(n,e){this.sendRequest("echo",{d:n},e)};a_();const et="/punto-bici/admin/".replace(/\/$/,"");function yl(n){return!et||!n.startsWith("/")||n.startsWith("//")||n===et||n.startsWith(et+"/")?n:et+n}function c_(n){return et&&(n===et||n.startsWith(et+"/"))?n.slice(et.length)||"/":n}if(typeof location<"u"){const n=new URLSearchParams(location.search).get("__r");n&&n.startsWith("/")&&history.replaceState(null,"",n)}let ei=null;const l_="rtdb-media://";function d_(n){ei=n}function u_(n,e,t){if(t.startsWith(l_)){n.setAttribute("data-medio-"+e,t),n.removeAttribute(e),ei==null||ei(t).then(i=>{i&&n.getAttribute("data-medio-"+e)===t&&n.setAttribute(e,i)}).catch(()=>n.setAttribute("data-medio-error","1"));return}n.removeAttribute("data-medio-"+e),n.setAttribute(e,e==="href"||e==="src"?yl(t):t)}function l(n,e={},t=[]){const i=document.createElement(n);for(const[s,r]of Object.entries(e))r==null||r===!1||(s==="class"?i.className=String(r):s==="for"?i.setAttribute("for",String(r)):r===!0?i.setAttribute(s,""):(s==="href"||s==="src"||s==="poster")&&typeof r=="string"?u_(i,s,r):i.setAttribute(s,String(r)));for(const s of t)s==null||s===!1||i.append(s instanceof Node?s:document.createTextNode(s));return i}function ye(n){for(;n.firstChild;)n.removeChild(n.firstChild)}function h_(n){n.setAttribute("tabindex","-1"),n.focus()}function El(n,e){var o;const t=document.activeElement,i='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',s=()=>[...n.querySelectorAll(i)].filter(a=>!a.hasAttribute("disabled")&&a.tabIndex!==-1),r=a=>{if(a.key==="Escape"){a.preventDefault(),e();return}if(a.key!=="Tab")return;const c=s();if(!c.length)return;const d=c[0],u=c[c.length-1];a.shiftKey&&document.activeElement===d?(a.preventDefault(),u.focus()):!a.shiftKey&&document.activeElement===u&&(a.preventDefault(),d.focus())};return n.addEventListener("keydown",r),(o=s()[0])==null||o.focus(),()=>{n.removeEventListener("keydown",r),t==null||t.focus()}}const p_={menu:'<path d="M4 5h16" /> <path d="M4 12h16" /> <path d="M4 19h16" />',search:'<path d="m21 21-4.34-4.34" /> <circle cx="11" cy="11" r="8" />',user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /> <circle cx="12" cy="7" r="4" />',"shopping-cart":'<circle cx="8" cy="21" r="1" /> <circle cx="19" cy="21" r="1" /> <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />',"map-pin":'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" />',clock:'<path d="M12 6v6l4 2" /> <circle cx="12" cy="12" r="10" />',phone:'<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',"message-circle":'<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />',instagram:'<rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />',facebook:'<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" />',tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /> <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /> <path d="M15 18H9" /> <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /> <circle cx="17" cy="18" r="2" /> <circle cx="7" cy="18" r="2" />',shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />',"credit-card":'<rect width="20" height="14" x="2" y="5" rx="2" /> <line x1="2" x2="22" y1="10" y2="10" />',star:'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />',play:'<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />',"chevron-left":'<path d="m15 18-6-6 6-6" />',"chevron-right":'<path d="m9 18 6-6-6-6" />',"chevron-down":'<path d="m6 9 6 6 6-6" />',"chevron-up":'<path d="m18 15-6-6-6 6" />',x:'<path d="M18 6 6 18" /> <path d="m6 6 12 12" />',plus:'<path d="M5 12h14" /> <path d="M12 5v14" />',minus:'<path d="M5 12h14" />',"sliders-horizontal":'<path d="M10 5H3" /> <path d="M12 19H3" /> <path d="M14 3v4" /> <path d="M16 17v4" /> <path d="M21 12h-9" /> <path d="M21 19h-5" /> <path d="M21 5h-7" /> <path d="M8 10v4" /> <path d="M8 12H3" />',check:'<path d="M20 6 9 17l-5-5" />',"triangle-alert":'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />',info:'<circle cx="12" cy="12" r="10" /> <path d="M12 16v-4" /> <path d="M12 8h.01" />',house:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',"layout-grid":'<rect width="7" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="14" y="3" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" />',bike:'<circle cx="18.5" cy="17.5" r="3.5" /> <circle cx="5.5" cy="17.5" r="3.5" /> <circle cx="15" cy="5" r="1" /> <path d="M12 17.5V14l-3-3 4-3 2 3h2" />',"trash-2":'<path d="M10 11v6" /> <path d="M14 11v6" /> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /> <path d="M3 6h18" /> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',"arrow-left":'<path d="m12 19-7-7 7-7" /> <path d="M19 12H5" />',"loader-circle":'<path d="M21 12a9 9 0 1 1-6.219-8.56" />',package:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path d="M12 22V12" /> <polyline points="3.29 7 12 12 20.71 7" /> <path d="m7.5 4.27 9 5.15" />',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />',mail:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /> <rect x="2" y="4" width="20" height="16" rx="2" />',pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />',image:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /> <circle cx="9" cy="9" r="2" /> <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',"log-out":'<path d="m16 17 5-5-5-5" /> <path d="M21 12H9" /> <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />',"circle-check":'<circle cx="12" cy="12" r="10" /> <path d="m9 12 2 2 4-4" />',"undo-2":'<path d="M9 14 4 9l5-5" /> <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />',"circle-alert":'<circle cx="12" cy="12" r="10" /> <line x1="12" x2="12" y1="8" y2="12" /> <line x1="12" x2="12.01" y1="16" y2="16" />',store:'<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" /> <path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" /> <path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" />',printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /> <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /> <rect x="6" y="14" width="12" height="8" rx="1" />',eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /> <circle cx="12" cy="12" r="3" />',whatsapp:'<path d="M7 19.5 4.5 21l.7-3A8 8 0 1 1 7 19.5Z"/><path d="M9 10c.2 1.6 1.8 3 3.6 3.2"/>',tiktok:'<path d="M14 6v8.2a3.2 3.2 0 1 1-2.2-3"/><path d="M14 6c.6 2 2.2 3.2 4 3.4"/>'},f_="http://www.w3.org/2000/svg";function te(n,e=24){const t=document.createElementNS(f_,"svg");t.setAttribute("viewBox","0 0 24 24"),t.setAttribute("width",String(e)),t.setAttribute("height",String(e)),t.setAttribute("fill","none"),t.setAttribute("stroke","currentColor"),t.setAttribute("stroke-width","2"),t.setAttribute("stroke-linecap","round"),t.setAttribute("stroke-linejoin","round"),t.setAttribute("aria-hidden","true");const i=p_[n]||"";return t.innerHTML=i,t}function Un(n){return new Promise(e=>{const t=l("div",{class:"ad-modal",role:"dialog","aria-modal":"true"}),i=l("div",{class:"ad-dialogo"}),s=l("h2",{id:"ad-modal-titulo"},[n.titulo]),r=l("p",{id:"ad-modal-cuerpo"},[n.cuerpo]);t.setAttribute("aria-labelledby","ad-modal-titulo"),t.setAttribute("aria-describedby","ad-modal-cuerpo");const o=l("div",{class:"fila",style:"justify-content:flex-end"}),a=l("button",{class:"btn sec",type:"button"},["Cancelar"]),c=l("button",{class:n.peligro?"ad-btn ad-btn--peligro":"btn",type:"button"},[n.confirmar]),d=h=>{u(),t.remove(),e(h)};a.addEventListener("click",()=>d(!1)),c.addEventListener("click",()=>d(!0)),o.append(a,c),i.append(s,r,o),t.append(i),document.body.append(t);const u=El(i,()=>d(!1));a.focus()})}function ue(n,e){document.querySelectorAll(".ad-toast").forEach(i=>i.remove());const t=l("div",{class:"ad-toast",role:"status"},[n]);if(e){const i=l("button",{class:"ad-toast-accion",type:"button"},[e.texto]);i.addEventListener("click",()=>{t.remove(),e.alHacer()}),t.append(i)}document.body.append(t),window.setTimeout(()=>t.remove(),e?8e3:5e3)}function m_(n,e){const t=[];let i=n.get(e);const s=new Set;for(;i&&!s.has(i.id);)s.add(i.id),t.unshift(i),i=i.parentId?n.get(i.parentId):void 0;return t}function g_(n,e){const t=[];let i=e;const s=new Set;for(;i&&n[i]&&!s.has(i);)s.add(i),t.unshift(i),i=n[i].parentId;return t}function __(n){return n.reduce((e,t)=>Math.max(e,Number(t.orden)||0),0)+1}function v_(n){const e={};return n.forEach((t,i)=>{e[t.id]=i+1}),e}function b_(n,e,t){const i=Object.values(e).filter(r=>r.parentId===n&&!r.archivado).length,s=t.filter(r=>r.catId===n||(r.catPath??[]).includes(n)).length;return i||s?{ok:!1,productos:s,hijas:i}:{ok:!0}}function y_(n){return n.replaceAll("/","__")}function wl(n){const e=Object.values(n),t=new Map(e.map(s=>[s.id,s])),i={};for(const s of e){const r=m_(t,s.id);i[s.id]={...s,profundidad:r.length,ruta:r.map(o=>o.slug).join("/")}}return i}const E_={pendiente_pago:["cancelado"],pagado:["preparando","cancelado","reembolsado"],pagado_revisar_stock:["preparando","cancelado","reembolsado"],pagado_revisar_monto:["preparando","cancelado","reembolsado"],preparando:["listo","cancelado"],listo:["entregado","cancelado"],entregado:[],cancelado:[],reembolsado:[]},w_={pendiente_pago:"Pendiente de pago",pagado:"Para preparar",pagado_revisar_stock:"Revisar stock",pagado_revisar_monto:"Revisar monto",preparando:"Preparando",listo:"Listo",entregado:"Entregado",cancelado:"Cancelado",reembolsado:"Reembolsado"};function ta(n){return w_[n]||n}function I_(n){return n==="pagado"||n==="pagado_revisar_stock"||n==="pagado_revisar_monto"?"preparando":n==="preparando"?"listo":n==="listo"?"entregado":null}function C_(n){const e=E_[n]??[],t=I_(n),i=e.filter(s=>s!==t);return t?[t,...i]:i}function S_(n,e){return n&&(e==null||!Number.isInteger(e)||e<1||e>24)?"Poné la cantidad de cuotas (de 1 a 24) o apagá la opción.":null}function T_(n,e=Date.now()){return n.archivada||n.activa===!1||n.desde&&e<n.desde||n.hasta&&e>n.hasta||n.tipo==="porcentaje"&&!(n.valor>0&&n.valor<100)||n.tipo==="precio_fijo"&&!(n.valor>0)?!1:n.tipo==="porcentaje"||n.tipo==="precio_fijo"||n.tipo==="combo"}function P_(n,e){var r,o;const t=((r=n.alcance)==null?void 0:r.productos)??[],i=((o=n.alcance)==null?void 0:o.categorias)??[];if(t.includes(e.id))return!0;const s=e.catPath??[];return i.some(a=>a===e.catId||s.includes(a))}function k_(n,e){return e.tipo==="porcentaje"?Math.max(1,Math.round(n*(1-e.valor/100))):e.tipo==="precio_fijo"||e.tipo==="combo"&&e.valor>0&&e.valor<n?Math.round(e.valor):n}function Nr(n,e,t=Date.now()){const i=n.precio,s=e.filter(c=>T_(c,t)&&P_(c,n));let r=null,o=i;for(const c of s){const d=Math.min(i,k_(i,c));(d<o||d===o&&d<i&&(c.prioridad??0)>((r==null?void 0:r.prioridad)??0))&&(o=d,r=c)}o===i&&(r=s.filter(c=>c.tipo==="combo").sort((c,d)=>(d.prioridad??0)-(c.prioridad??0))[0]??null);const a=i>0&&o<i?Math.round((1-o/i)*100):0;return{lista:i,precio:o,promo:r,porcentaje:a}}function A_(n){var e;return n.promo&&n.precio<n.lista?"oferta":((e=n.promo)==null?void 0:e.tipo)==="combo"?"combo":null}function Ii(n){return n.normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ")}function R_(n){const e=Ii(n);return e?e.split(" "):[]}function N_(n){const e=[];for(const[t,i]of Object.entries(n??{})){const s=[Ii(t),...(i??[]).map(Ii)].filter(Boolean);s.length&&e.push([...new Set(s)])}return e}function O_(n,e){const t=new Set([n]);for(const i of e)i.includes(n)&&i.forEach(s=>t.add(s));return[...t]}function D_(n,e,t,i=[],s=Date.now()){const r=N_(t),o={};for(const a of n){if(a.visible===!1)continue;const c=e[a.catId],d=(a.catPath??[]).map(m=>{var E;return(E=e[m])==null?void 0:E.nombre}).filter(Boolean),u=[a.nombre,a.marca??"",a.codigo??"",...a.palabras??[],...d].join(" "),h=R_(u),p=new Set;for(const m of h)O_(m,r).forEach(E=>p.add(E));const f=Nr(a,i,s).precio;o[a.id]={id:a.id,slug:a.slug,nombre:a.nombre,nombreNorm:Ii(a.nombre),tokens:[...p],marca:a.marca??"",codigo:a.codigo??"",catPath:a.catPath??[],catNombre:(c==null?void 0:c.nombre)??d[d.length-1]??"",keys:[...p].join(" "),visible:!0,precio:f,stock:x_(a)}}return o}function x_(n){return n.variantes&&Object.keys(n.variantes).length?Object.values(n.variantes).reduce((e,t)=>e+(t.stock||0),0):n.stock||0}const Ci="rtdb-media://",Or="medios",Il=5*1024*1024,na=250*1024,M_=1080,L_=400,F_=1400,ia=512,U_=.82,j_=15e5,W_=72e5,Cl=/^[A-Za-z0-9_-]{6,64}$/;function dt(n){return typeof n=="string"&&n.startsWith(Ci)&&Cl.test(n.slice(Ci.length))}function Sl(n){return dt(n)?n.slice(Ci.length):null}function B_(n){if(!Cl.test(n))throw new Error("Identificador de archivo inválido");return Ci+n}function V_(n=Date.now(),e=Math.random){let t="";const i="abcdefghijklmnopqrstuvwxyz0123456789";for(let s=0;s<8;s++)t+=i[Math.floor(e()*i.length)%i.length];return"m"+n.toString(36)+t}function $i(n){return typeof n=="string"&&/^data:image\/[a-z0-9.+-]+(;[a-z0-9=.-]+)*;base64,/i.test(n)}function jn(n){return typeof n=="string"&&/^data:video\/[a-z0-9.+-]+(;[a-z0-9=.-]+)*;base64,/i.test(n)}function $_(n){return typeof n=="string"&&n.startsWith("https://")&&!n.includes("data:")||jn(n)||dt(n)}function H_(n){const e=n.indexOf(","),t=e>=0?n.slice(e+1):n,i=t.endsWith("==")?2:t.endsWith("=")?1:0;return Math.max(0,Math.floor(t.length*3/4)-i)}function z_(n,e,t){const i=Math.max(1,Math.round(n||1)),s=Math.max(1,Math.round(e||1)),r=Math.min(1,t/Math.max(i,s));return{ancho:Math.max(1,Math.round(i*r)),alto:Math.max(1,Math.round(s*r))}}function Tl(n){return(n.type||"").toLowerCase().includes("svg")||(n.name||"").toLowerCase().endsWith(".svg")}function q_(n){return Tl(n)?n.size<=na?"directo":"svg-pesado":n.size<=na?"directo":"achicar"}function Pl(n,e){const t=(n.type||"").toLowerCase(),i=(n.name||"").toLowerCase();return e==="video"?!t||t==="video/quicktime"||i.endsWith(".mov")||i.endsWith(".m4v")?"video/mp4":t:t.startsWith("image/")?t:i.endsWith(".svg")?"image/svg+xml":i.endsWith(".png")?"image/png":i.endsWith(".webp")?"image/webp":i.endsWith(".gif")?"image/gif":i.endsWith(".avif")?"image/avif":"image/jpeg"}function kl(n,e){const t=n.indexOf(";base64,");return!n.startsWith("data:")||t<0?n:"data:"+e+n.slice(t)}function Al(n){return(n?"«"+n+"»: e":"E")+"ste video pesa más de 5 MB. Recortalo un poco desde el celular o pegá un enlace de video."}function G_(){return"Este logo SVG pesa más de 250 KB. Probá exportarlo más liviano o subilo en PNG."}function K_(n,e,t,i=Date.now()){if(n==="imagen"&&!$i(e))throw new Error("No pudimos leer la imagen. Probá con otra foto.");if(n==="video"&&!jn(e))throw new Error("No pudimos leer el video. Probá con otro.");const s=n==="imagen"?j_:W_;if(e.length>s)throw new Error(n==="video"?Al(t):"La foto quedó muy pesada. Probá con otra.");const r=e.slice(5,e.indexOf(";")),o={tipo:n,mime:r,data:e,bytes:H_(e),creado:i};return t&&(o.nombre=t.slice(0,120)),o}function sa(n){const e=new Set,t=i=>Array.isArray(i)?i:i&&typeof i=="object"?Object.values(i):[];for(const i of[...t(n==null?void 0:n.fotos),...t(n==null?void 0:n.videos)])if(!(!i||typeof i!="object"))for(const s of["url","mini","poster"]){const r=i[s];dt(r)&&e.add(r)}return[...e]}function Y_(n,e){const t=new Set(e);return n.filter(i=>!t.has(i))}function J_(n,e=t=>t){const t=new Map;return i=>{if(!dt(i))return Promise.resolve(i);const s=Sl(i);let r=t.get(s);return r||(r=n(s).then(o=>{if(!o||!$i(o)&&!jn(o))throw new Error("Archivo no encontrado");return e(o)}),r.catch(()=>t.delete(s)),t.set(s,r)),r}}const Rl={mini:"f_auto,q_auto,c_limit,w_400",grande:"f_auto,q_auto,c_limit,w_900",zoom:"f_auto,q_auto,c_limit,w_1200",borrosa:"f_auto,q_auto,c_limit,w_32,e_blur:1000"};function Q_(n){return typeof n=="string"&&n.startsWith("https://res.cloudinary.com/")&&n.includes("/image/upload/")}function X_(n,e="mini"){const t="/image/upload/",i=n.indexOf(t);if(i<0)return n;const r=n.slice(i+t.length).split("/");for(;r.length>1&&(r[0].includes("_")||r[0].includes(",")||/^v\d+$/.test(r[0]))&&!/^v\d+$/.test(r[0]);)r.shift();return`${n.slice(0,i+t.length)}${Rl[e]}/${r.join("/")}`}function ot(n){const e=n.tamano??"mini";if(dt(n.url))return e==="borrosa"?"":e==="mini"&&dt(n.mini)?n.mini:n.url;if($i(n.url))return e==="borrosa"?"":n.url;if(Q_(n.url))return X_(n.url,e);if(n.publicId&&n.cloud){const t=n.publicId.replace(/^\//,"");return`https://res.cloudinary.com/${n.cloud}/image/upload/${Rl[e]}/${t}`}return n.url&&n.url.startsWith("https://")&&!n.url.includes("data:")?n.url:""}const Z_=/\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i;function Dr(n){return typeof n=="string"&&n.startsWith("https://res.cloudinary.com/")&&n.includes("/video/upload/")}function Nl(n){return typeof n!="string"||!n.startsWith("https://")||n.includes("data:")?!1:Dr(n)||Z_.test(n)}function ev(n){if(typeof n!="string")return!1;const e=n.trim();if(!e.startsWith("https://")||e.includes("data:")||/\s/.test(e))return!1;try{return!!new URL(e).hostname}catch{return!1}}function Ol(n){const e="/video/upload/",t=n.indexOf(e);if(t<0)return null;const i=n.slice(t+e.length).split("/");for(;i.length>1&&!/^v\d+$/.test(i[0])&&(i[0].includes("_")||i[0].includes(","));)i.shift();return{base:n.slice(0,t+e.length),resto:i.join("/")}}function tv(n,e=1280){if(dt(n.url)||jn(n.url))return n.url;if(Dr(n.url)){const t=Ol(n.url);if(t)return`${t.base}q_auto,c_limit,w_${e}/${t.resto}`}return n.publicId&&n.cloud?`https://res.cloudinary.com/${n.cloud}/video/upload/q_auto,c_limit,w_${e}/${n.publicId.replace(/^\//,"")}.mp4`:Nl(n.url)?n.url:""}function nv(n,e=900){if(n.poster&&(n.poster.startsWith("https://")||dt(n.poster)||$i(n.poster)))return n.poster;let t="",i="";if(Dr(n.url)){const r=Ol(n.url);if(!r)return"";t=r.base,i=r.resto}else if(n.publicId&&n.cloud)t=`https://res.cloudinary.com/${n.cloud}/video/upload/`,i=n.publicId.replace(/^\//,"");else return"";const s=i.replace(/\.[a-z0-9]{2,5}$/i,"");return`${t}so_0,f_jpg,q_auto,c_limit,w_${e}/${s}.jpg`}function L(n=""){return String(n).replace(/^\/+|\/+$/g,"")}function iv(n){if(!jn(n)||typeof Blob>"u"||typeof URL>"u"||!URL.createObjectURL)return n;try{const e=n.indexOf(","),t=n.slice(5,n.indexOf(";")),i=atob(n.slice(e+1)),s=new Uint8Array(i.length);for(let r=0;r<i.length;r++)s[r]=i.charCodeAt(r);return URL.createObjectURL(new Blob([s],{type:t}))}catch{return n}}function Dl(n){return new Promise((e,t)=>{const i=new FileReader;i.onload=()=>e(String(i.result)),i.onerror=()=>t(new Error("No pudimos leer el archivo. Probá de nuevo.")),i.readAsDataURL(n)})}function xl(n){return new Promise((e,t)=>{const i=URL.createObjectURL(n),s=new Image;s.decoding="async",s.onload=()=>{URL.revokeObjectURL(i),e(s)},s.onerror=()=>{URL.revokeObjectURL(i),t(new Error("No pudimos abrir esa imagen. Probá con otra foto (JPG, PNG o WebP)."))},s.src=i})}function Si(n,e,t,i,s){const{ancho:r,alto:o}=z_(n.naturalWidth||n.width,n.naturalHeight||n.height,e),a=document.createElement("canvas");a.width=r,a.height=o;const c=a.getContext("2d");if(!c)throw new Error("Este navegador no puede preparar la foto. Probá desde otro.");s&&(c.fillStyle="#fff",c.fillRect(0,0,r,o)),c.imageSmoothingQuality="high",c.drawImage(n,0,0,r,o);const d=a.toDataURL(t,i);return a.width=a.height=0,d}async function As(n,e,t,i){const s=V_();return await It(M(n,L(Or+"/"+s)),K_(e,t,i)),B_(s)}async function Ml(n,e,t){const i=await xl(e),s=Si(i,t.lado,"image/jpeg",U_,!0),r=await As(n,"imagen",s,e.name);if(t.conMini===!1)return{url:r};const o=await As(n,"imagen",Si(i,L_,"image/jpeg",.78,!0),e.name);return{url:r,mini:o}}async function sv(n){const e=q_(n);if(e==="svg-pesado")throw new Error(G_());if(e==="directo")return kl(await Dl(n),Tl(n)?"image/svg+xml":Pl(n,"image"));const t=await xl(n);let i=Si(t,ia,"image/png",1,!1);if(i.length>4e5){const s=Si(t,ia,"image/webp",.9,!1);s.startsWith("data:image/webp")&&s.length<i.length&&(i=s)}return i}async function rv(n,e){if(e.size>Il)throw new Error(Al(e.name));const t=kl(await Dl(e),Pl(e,"video"));return{url:await As(n,"video",t,e.name)}}function ov(n){return n.size>Il}async function av(n,e){await Promise.all(e.map(t=>{const i=Sl(t);return i?Qg(M(n,L(Or+"/"+i))).catch(()=>{}):void 0}))}function cv(n){return J_(async e=>{const i=(await he(M(n,L(Or+"/"+e+"/data")))).val();return typeof i=="string"?i:null},iv)}function Ll(n){return n?(Array.isArray(n)?n:Object.values(n)).filter(t=>t!=null&&typeof t=="object"):[]}function lv(n){return Ll(n).map((e,t)=>({f:e,i:t})).sort((e,t)=>(e.f.orden??e.i)-(t.f.orden??t.i)||e.i-t.i).map(({f:e},t)=>({...e,orden:t}))}function rs(n,e,t){const i=[...n];if(e<0||e>=i.length)return i;const s=Math.max(0,Math.min(i.length-1,t));if(s===e)return i;const[r]=i.splice(e,1);return i.splice(s,0,r),i}function ra(n,e){return n.filter((t,i)=>i!==e)}function dv(n){return Ll(n==null?void 0:n.videos).filter(e=>$_(e.url)).map((e,t)=>({v:e,i:t})).sort((e,t)=>(e.v.orden??e.i)-(t.v.orden??t.i)||e.i-t.i).map(({v:e},t)=>({...e,orden:t}))}function Fl(n){const e=(n.type||"").toLowerCase(),t=(n.name||"").toLowerCase();return e.startsWith("video/")||/\.(mp4|webm|mov|m4v)$/.test(t)?"video":e.startsWith("image/")||/\.(svg|png|jpe?g|webp|avif|gif|heic|heif|bmp|ico)$/.test(t)?"image":null}const qn=/^#[0-9A-Fa-f]{6}$/,uv=[{id:"punto-bici",nombre:"Punto Bici",colorPrincipal:"#D00A0A",colorFondo:"#FFFFFF",colorTexto:"#1A1A1A",colorOscuro:"#0D0D0D"},{id:"bosque",nombre:"Bosque",colorPrincipal:"#1F7A4D",colorFondo:"#F7F8F3",colorTexto:"#16241C",colorOscuro:"#12301F"},{id:"oceano",nombre:"Océano",colorPrincipal:"#1D5FA8",colorFondo:"#F5F8FC",colorTexto:"#13233A",colorOscuro:"#0E2240"},{id:"energia",nombre:"Energía",colorPrincipal:"#C2410C",colorFondo:"#FFF8F1",colorTexto:"#2A1A10",colorOscuro:"#231510"},{id:"violeta",nombre:"Violeta",colorPrincipal:"#6D28D9",colorFondo:"#FAF7FF",colorTexto:"#1E1530",colorOscuro:"#1B1033"},{id:"grafito",nombre:"Grafito",colorPrincipal:"#111827",colorFondo:"#F4F4F5",colorTexto:"#18181B",colorOscuro:"#27272A"}],Rs=[{id:"inter",nombre:"Moderna",pila:"Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif"},{id:"sistema",nombre:"Del celular",pila:"system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif"},{id:"redondeada",nombre:"Redondeada",pila:"ui-rounded,'SF Pro Rounded','Nunito','Varela Round','Arial Rounded MT Bold',system-ui,sans-serif"},{id:"editorial",nombre:"Editorial",pila:"ui-serif,Georgia,'Times New Roman',serif"},{id:"geometrica",nombre:"Geométrica",pila:"'Avenir Next',Avenir,'Century Gothic',Futura,Montserrat,system-ui,sans-serif"},{id:"deportiva",nombre:"Deportiva",pila:"'Barlow Semi Condensed','Arial Narrow',system-ui,sans-serif",soloTitulos:!0,cursiva:!0}],Ns={compacto:{nombre:"Compacto",escala:.92},normal:{nombre:"Normal",escala:1},grande:{nombre:"Grande",escala:1.12}},oa={colorPrincipal:"#D00A0A",colorFondo:"#FFFFFF",colorTexto:"#1A1A1A",colorOscuro:"#0D0D0D",fuente:"inter",fuenteTitulos:"deportiva",tamano:"normal"};function Os(n){return[0,1,2].map(e=>parseInt(n.slice(1+e*2,3+e*2),16))}function hv(n){return"#"+n.map(e=>Math.max(0,Math.min(255,Math.round(e))).toString(16).padStart(2,"0")).join("").toUpperCase()}function Gn(n,e,t){const i=Os(n),s=Os(e);return hv(i.map((r,o)=>r+(s[o]-r)*t))}function aa(n){const e=r=>{const o=r/255;return o<=.03928?o/12.92:((o+.055)/1.055)**2.4},[t,i,s]=Os(n);return .2126*e(t)+.7152*e(i)+.0722*e(s)}function Ds(n,e){const[t,i]=[aa(n),aa(e)].sort((s,r)=>r-s);return(t+.05)/(i+.05)}function pv(n){return Ds("#FFFFFF",n)>=Ds("#1A1A1A",n)?"#FFFFFF":"#1A1A1A"}function ca(n){return Rs.find(e=>e.id===n)}function fv(n){const e={};if(!n)return e;n.colorPrincipal&&qn.test(n.colorPrincipal)&&(e["--pb-rojo"]=n.colorPrincipal,e["--pb-rojo-hover"]=Gn(n.colorPrincipal,"#000000",.18),e["--pb-rojo-activo"]=Gn(n.colorPrincipal,"#000000",.3),e["--pb-rojo-tinte"]=Gn(n.colorPrincipal,"#FFFFFF",.9),e["--pb-sobre-rojo"]=pv(n.colorPrincipal)),n.colorFondo&&qn.test(n.colorFondo)&&(e["--pb-fondo"]=n.colorFondo),n.colorTexto&&qn.test(n.colorTexto)&&(e["--pb-tinta"]=n.colorTexto),n.colorOscuro&&qn.test(n.colorOscuro)&&(e["--pb-negro"]=n.colorOscuro,e["--pb-carbon"]=Gn(n.colorOscuro,"#FFFFFF",.08));const t=ca(n.fuente);t&&!t.soloTitulos&&(e["--fuente-texto"]=t.pila);const i=ca(n.fuenteTitulos);return i&&(e["--fuente-titulo"]=i.pila,e["--titulo-estilo"]=i.cursiva?"italic":"normal"),n.tamano&&Ns[n.tamano]&&(e["--pb-escala"]=String(Ns[n.tamano].escala)),e}function Ul(n){return n.normalize("NFD").replace(new RegExp("\\p{M}","gu"),"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)}const mv={apiKey:"AIzaSyA_USvfSXAqZf7hQhJCon0WulnrrINB7cI",authDomain:"the-pic-c437e.firebaseapp.com",databaseURL:"https://the-pic-c437e-default-rtdb.firebaseio.com",projectId:"the-pic-c437e",messagingSenderId:"750954597180",appId:"1:750954597180:web:d7b67c6b60f4d3bb17ec39"},jl=Ia(mv),Ht=qp(jl),x=r_(jl);d_(cv(x));const Ti=document.getElementById("app");let ne=null,rn=null,kt=null;Dh(Ht,async n=>{if(ne=n,!n)return la();if((await he(M(x,L(`admins/${n.uid}`)))).val()!==!0)return await Ks(Ht),la("sin-permiso",n.uid);Q()});function la(n="",e=""){ye(Ti);const t=l("form",{class:"card login"});t.append(l("p",{class:"ad-marca"},["PUNTO BICI"])),t.append(l("h1",{},["Ingresar al panel"]));const i=l("p",{role:"alert"});if(n==="sin-permiso"){i.textContent="Esta cuenta no tiene permiso para administrar la tienda.";const a=l("details");a.append(l("summary",{},["Detalle técnico"])),a.append(l("p",{},[`Falta admins/${e} = true.`])),t.append(i,a)}else n&&(i.textContent=n,t.append(i));const s=l("input",{name:"email",type:"email",autocomplete:"username",required:"true"}),r=l("input",{name:"pass",type:"password",autocomplete:"current-password",required:"true"});t.append(l("label",{class:"campo"},[l("span",{},["Email"]),s])),t.append(l("label",{class:"campo"},[l("span",{},["Contraseña"]),r])),t.append(l("button",{class:"btn",type:"submit"},["Ingresar"]));const o=l("button",{class:"btn sec",type:"button"},["Olvidé mi contraseña"]);o.addEventListener("click",async()=>{if(!s.value){i.textContent="Escribí tu email para mandarte el enlace.",i.parentElement||t.prepend(i);return}await Ah(Ht,s.value),i.removeAttribute("role"),i.textContent="Si el email está registrado, te mandamos un correo para cambiar la contraseña.",i.parentElement||t.prepend(i)}),t.append(o),t.append(l("p",{},["¿No tenés acceso? Pedilo a quien administra la tienda."])),t.addEventListener("submit",async a=>{a.preventDefault();try{await Rh(Ht,s.value,r.value)}catch{i.setAttribute("role","alert"),i.textContent="Email o contraseña incorrectos. Revisalos y probá de nuevo.",i.parentElement||t.prepend(i)}}),Ti.append(l("div",{class:"login-wrap"},[t]))}function Mt(n){return`${"".replace(/\/$/,"")}${n}`}function z(n,e,t="text",i=""){return l("label",{class:"campo"},[l("span",{},[n]),l("input",{name:e,type:t,value:i})])}async function Wl(){const[n,e,t,i,s,r,o,a,c,d,u,h,p]=await Promise.all([he(M(x,L("config"))),he(M(x,L("categorias"))),he(M(x,L("catalogo"))),he(M(x,L("promociones"))),he(M(x,L("banners"))),he(M(x,L("pedidos"))),he(M(x,L("turnos"))),he(M(x,L("avisos"))),he(M(x,L("arrepentimientos"))),he(M(x,L("metrics/visitas"))),he(M(x,L("metrics/dias"))),he(M(x,L("customers"))),he(M(x,L("redirecciones")))]);return{config:n.val()||{},categorias:e.val()||{},catalogo:t.val()||{},promociones:i.val()||{},banners:s.val()||{},pedidos:r.val()||{},turnos:o.val()||{},avisos:a.val()||{},arrepentimientos:c.val()||{},visitas:d.val()||{},dias:u.val()||{},customers:h.val()||{},redirecciones:p.val()||{}}}const xr=[["",[["/","Inicio","house"]]],["Ventas",[["/pedidos","Pedidos","package"],["/turnos","Turnos y avisos","wrench"]]],["Catálogo",[["/productos","Productos","bike"],["/categorias","Categorías","layout-grid"],["/promociones","Promociones","tag"]]],["Tienda",[["/diseno","Diseño y marca","sliders-horizontal"],["/portada","Portada y textos","image"],["/banners","Publicidad","star"],["/contenido","Datos del negocio","store"],["/mercadopago","Mercado Pago","credit-card"]]]],gv=Object.fromEntries(xr.flatMap(([,n])=>n.map(([e,t])=>[e,t])));function Mr(n){history.pushState({},"",yl(n)),Q()}function Be(n,e,t={}){const i=l("a",{href:n,...t},e);return i.addEventListener("click",s=>{s.preventDefault(),Mr(n)}),i}function Bl(){return"".replace(/\/$/,"")||"/"}function _v(){const n=l("div",{class:"ad-modal",role:"dialog","aria-modal":"true","aria-labelledby":"hoja-titulo"}),e=l("div",{class:"ad-dialogo ad-hoja"}),t=()=>{o(),n.remove()};e.append(l("h2",{id:"hoja-titulo"},["Todas las secciones"]));const i=l("div",{class:"hoja-grid"});for(const[,a]of xr)for(const[c,d,u]of a){const h=l("a",{href:c,class:"hoja-item"},[te(u,22),d]);h.addEventListener("click",p=>{p.preventDefault(),t(),Mr(c)}),i.append(h)}i.append(l("a",{href:Bl(),class:"hoja-item",target:"_blank",rel:"noopener"},[te("eye",22),"Ver tienda"]));const s=l("button",{class:"hoja-item",type:"button"},[te("log-out",22),"Salir"]);s.addEventListener("click",()=>{t(),Ks(Ht)}),i.append(s);const r=l("button",{class:"btn sec",type:"button",style:"width:100%;margin-top:12px"},["Cerrar"]);r.addEventListener("click",t),e.append(i,r),n.append(e),n.addEventListener("click",a=>{a.target===n&&t()}),document.body.append(n);const o=El(e,t);r.focus()}function vv(){if(document.querySelector(".ad-nav"))return;ye(Ti);const n=l("nav",{class:"ad-nav sobre-oscuro","aria-label":"Principal"});n.append(l("p",{class:"ad-marca"},["PUNTO BICI",l("small",{},["Panel"])]));for(const[o,a]of xr){o&&n.append(l("div",{class:"ad-rotulo"},[o.toUpperCase()]));for(const[c,d,u]of a)n.append(Be(c,[te(u,18),d]))}const e=l("button",{class:"ad-salir",type:"button"},["Salir"]);e.addEventListener("click",()=>Ks(Ht)),n.append(e);const t=l("header",{class:"ad-header"});t.append(l("strong",{},["Punto Bici"])),t.append(l("a",{href:Bl(),target:"_blank",rel:"noopener","aria-label":"Ver tienda (se abre en una pestaña nueva)"},[te("eye",18),"Ver tienda"]));const i=l("main",{id:"contenido",class:"ad-contenido"}),s=l("nav",{class:"ad-bottom","aria-label":"Secciones"});for(const[o,a,c]of[["/","Inicio","house"],["/productos","Productos","bike"],["/pedidos","Pedidos","package"],["/diseno","Diseño","sliders-horizontal"]])s.append(Be(o,[te(c,22),l("span",{},[a])]));const r=l("button",{type:"button","aria-haspopup":"dialog"},[te("menu",22),l("span",{},["Más"])]);r.addEventListener("click",_v),s.append(r),Ti.append(l("div",{class:"ad-app"},[n,l("div",{class:"ad-main"},[t,i])]),s)}function Ee(n,e){vv(),document.querySelectorAll(".ad-nav a, .ad-bottom a").forEach(o=>{const a=o.getAttribute("href")||"";(a==="/"?n==="/":n===a||n.startsWith(a+"/"))?o.setAttribute("aria-current","page"):o.removeAttribute("aria-current")});const t=document.getElementById("contenido");ye(t);const i="/"+(n.split("/").filter(Boolean)[0]||""),s=gv[i]||"Inicio";if(document.title=s+" · Panel Punto Bici",n!=="/"){const o=l("nav",{class:"ad-migas","aria-label":"Miguitas"});o.append(l("ol",{},[l("li",{},[Be("/",["Inicio"])]),l("li",{"aria-current":"page"},[s])])),t.append(o)}t.append(e),window.scrollTo(0,0);const r=t.querySelector("h1");r instanceof HTMLElement&&h_(r)}function Vl(){let n=c_(location.pathname);return n.endsWith("/index.html")&&(n=n.slice(0,-11)),n.length>1&&n.endsWith("/")&&(n=n.slice(0,-1)),n||"/"}async function Q(){const n=Vl();let e;try{e=await Wl()}catch{const t=l("div",{class:"card estado-vacio"});t.append(l("h1",{},["No pudimos cargar el panel"])),t.append(l("p",{},["Revisá la conexión a internet y probá de nuevo."]));const i=l("button",{class:"btn",type:"button"},["Reintentar"]);return i.addEventListener("click",()=>void Q()),t.append(i),Ee(n,t)}if(n.startsWith("/productos"))return Ee(n,await wv(e));if(n.startsWith("/categorias"))return Ee(n,Tv(e));if(n.startsWith("/promociones"))return Ee(n,Pv(e));if(n.startsWith("/banners"))return Ee(n,kv(e));if(n.startsWith("/contenido"))return Ee(n,Av(e));if(n.startsWith("/diseno"))return Ee(n,Rv(e));if(n.startsWith("/portada"))return Ee(n,Nv(e));if(n.startsWith("/mercadopago"))return Ee(n,yv());if(n.startsWith("/pedidos"))return Ee(n,Ov(e));if(n.startsWith("/turnos"))return Ee(n,Dv(e));Ee(n,bv(e))}window.addEventListener("popstate",()=>{ne&&Q()});function bv(n){const e=l("div",{class:"inicio"}),t=Object.values(n.visitas).reduce((v,w)=>v+Number(w||0),0),i=Object.values(n.pedidos),s=i.filter(v=>["pagado","preparando","listo","entregado","pagado_revisar_stock"].includes(v.estado)),r=s.reduce((v,w)=>v+(w.total||0),0),o=new Set(s.map(v=>{var w;return(w=v.cliente)==null?void 0:w.email}).filter(Boolean)),a=i.filter(v=>v.estado==="pagado"||v.estado==="pagado_revisar_stock").length,c=Object.values(n.turnos).filter(v=>!v.estado||v.estado==="nuevo").length,d=Object.values(n.catalogo).filter(v=>v.visible!==!1&&Number(v.stock)<=0).length;e.append(l("h1",{},["¿Qué querés hacer hoy?"])),e.append(l("p",{class:"ad-ayuda"},["Tocá una tarjeta y te guiamos paso a paso. Nada cambia en la tienda hasta que toques «Guardar»."]));const u=new URLSearchParams(location.search);if(u.get("mp")){const v=u.get("motivo")||"",w={state:"El permiso venció o ya se usó. Empezá de nuevo con «Conectar Mercado Pago».",token:"Mercado Pago no nos devolvió la autorización. Probá de nuevo.",guardar:"Mercado Pago autorizó la cuenta, pero no pudimos guardar la conexión. Probá de nuevo.",config:"Falta configurar la integración con Mercado Pago en el servidor."};u.get("mp")==="conectado"?ue("Mercado Pago quedó conectado. La tienda ya puede cobrar."):e.append(l("p",{class:"aviso",role:"alert"},[w[v]||"No se pudo conectar Mercado Pago. Probá de nuevo desde esta pantalla."])),history.replaceState({},"",location.pathname),e.append($l())}const h=[["/productos/nuevo","Subir un producto","Foto, nombre y precio en 3 pasos.","plus","destacada"],["/productos","Editar productos y stock",d?d+" sin stock":"Precios, stock y fotos.","bike"],["/diseno","Cambiar diseño y marca","Logo, colores y tipo de letra.","sliders-horizontal"],["/portada","Editar portada y textos","Lo primero que ve quien entra.","image"],["/pedidos","Ver pedidos",a?a+" para preparar":"Ventas y envíos.","package"],["/categorias","Categorías","El menú de la tienda.","layout-grid"],["/promociones","Promociones","Ofertas y combos.","tag"],["/turnos","Turnos de service",c?c+" nuevos":"Pedidos de service.","wrench"],["/mercadopago","Mercado Pago","Conectá la cuenta para cobrar.","credit-card"]],p=l("div",{class:"acciones"});for(const[v,w,D,S,g]of h)p.append(Be(v,[l("span",{class:"accion-ico","aria-hidden":"true"},[te(S,26)]),l("strong",{},[w]),l("small",{},[D])],{class:"accion"+(g?" accion--"+g:"")}));e.append(p),e.append(l("h2",{class:"ad-subtitulo"},["Cómo viene la tienda"]));const f=l("div",{class:"grid metricas"});for(const[v,w]of[[String(t),"Visitas"],[String(i.length),"Pedidos"],[String(o.size||Object.keys(n.customers).length),"Clientes"],["$"+r.toLocaleString("es-AR"),"Ingresos"]])f.append(l("article",{class:"card"},[l("div",{class:"num"},[v]),l("div",{},[w])]));e.append(f);const m=Object.entries(n.visitas).sort(([v],[w])=>v.localeCompare(w)).slice(-14),E=Math.max(1,...m.map(([,v])=>Number(v))),P=l("details",{class:"card"});P.append(l("summary",{},["Visitas por día"]));for(const[v,w]of m){const D=l("div",{class:"fila"});D.append(l("span",{style:"width:110px"},[v]));const S=l("div",{class:"bar",style:"flex:1"});S.append(l("i",{style:"width:"+Math.round(Number(w)/E*100)+"%"})),D.append(S,l("span",{},[String(w)])),P.append(D)}m.length||P.append(l("p",{},["Todavía no hay visitas registradas."])),e.append(P);const F=new Map;for(const v of s)for(const w of v.items??[])F.set(w.nombre,(F.get(w.nombre)||0)+w.cantidad);const $=[...F.entries()].sort((v,w)=>w[1]-v[1]).slice(0,5),C=l("details",{class:"card"});C.append(l("summary",{},["Productos más vendidos"])),$.length||C.append(l("p",{},["Cuando haya pagos aprobados, aparecen acá."]));for(const[v,w]of $)C.append(l("div",{},[v+" · "+w]));e.append(C);const A=l("button",{class:"btn sec",type:"button"},["Descargar copia de seguridad"]);return A.addEventListener("click",()=>{const v=new Blob([JSON.stringify({config:n.config,categorias:n.categorias,catalogo:n.catalogo,promociones:n.promociones,banners:n.banners},null,2)],{type:"application/json"}),w=document.createElement("a");w.href=URL.createObjectURL(v),w.download="punto-bici-backup.json",w.click()}),e.append(A),e}function yv(){const n=l("div");return n.append(l("h1",{},["Mercado Pago"])),n.append(l("p",{class:"ad-ayuda"},["Con la cuenta conectada, el botón «Pagar con Mercado Pago» del carrito cobra directo a tu cuenta."])),n.append($l()),n}function $l(){const n=l("div",{class:"card"});n.append(l("h2",{},["Mercado Pago"]));const e=new URLSearchParams(location.search);e.get("mp")==="conectado"&&n.append(l("p",{},["La cuenta quedó conectada."])),e.get("mp")==="error"&&n.append(l("p",{class:"aviso"},["No se pudo conectar. Probá de nuevo desde este panel."]));const t=l("p",{},["Consultando la conexión…"]);n.append(t);const i=l("div",{class:"fila"}),s=l("button",{class:"btn",type:"button"},["Conectar Mercado Pago"]),r=l("button",{class:"btn",type:"button"},["Reconectar"]),o=l("button",{class:"btn sec",type:"button"},["Desconectar"]);i.append(s,r,o),n.append(i);const a=l("p");n.append(a),s.hidden=!0,r.hidden=!0,o.hidden=!0;const c=h=>{if(a.textContent=h.alerta||"",h.reconectar){t.textContent="Mercado Pago pidió volver a autorizar la cuenta. Hasta que lo hagas, la tienda no puede cobrar.",s.hidden=!0,o.hidden=!0,r.hidden=!1;return}if(!h.conectado){t.textContent="Todavía no conectaste Mercado Pago. Sin esto, la tienda no puede cobrar.",s.hidden=!1,r.hidden=!0,o.hidden=!0;return}const p=h.vence?new Date(h.vence).toLocaleDateString("es-AR"):"",f=[h.nickname,h.email].filter(Boolean).join(" · ");t.textContent=`Conectado${h.userId?` · cuenta ${h.userId}`:""}${f?` · ${f}`:""}${p?` · vence ${p}`:""}`,s.hidden=!0,r.hidden=!0,o.hidden=!1},d=async()=>{const h=await(ne==null?void 0:ne.getIdToken()),p=await fetch(Mt("/api/mp-conexion"),{headers:{Authorization:`Bearer ${h}`}});if(!p.ok){t.textContent="No pudimos leer el estado de Mercado Pago.",s.hidden=!1;return}c(await p.json())},u=async h=>{h.disabled=!0;const p=await(ne==null?void 0:ne.getIdToken()),f=await fetch(Mt("/api/mp-oauth-start"),{method:"POST",headers:{Authorization:`Bearer ${p}`}}),m=await f.json().catch(()=>({}));if(!f.ok||!m.url){t.textContent="No se pudo iniciar la conexión.",h.disabled=!1;return}location.href=m.url};return s.addEventListener("click",()=>void u(s)),r.addEventListener("click",()=>void u(r)),o.addEventListener("click",async()=>{if(!await Un({titulo:"¿Desconectar Mercado Pago?",cuerpo:"La tienda va a dejar de cobrar: los clientes van a ver «Pagos no disponibles por el momento». Los carritos no se pierden y los pedidos ya pagados no cambian. Podés volver a conectar cuando quieras.",confirmar:"Desconectar",peligro:!0}))return;const p=await(ne==null?void 0:ne.getIdToken());if(!(await fetch(Mt("/api/mp-desconectar"),{method:"POST",headers:{Authorization:`Bearer ${p}`}})).ok){t.textContent="No se pudo desconectar.";return}await d()}),d(),n}function _e(n){return l("p",{class:"ad-ayuda"},[n])}function K(n){const e=l("label",{class:"campo"},[l("span",{},[n.label]),n.input]);return n.ayuda&&e.append(l("small",{class:"campo-ayuda"},[n.ayuda])),n.zona&&(e.dataset.zona=n.zona),e}function ce(n,e={}){const t=l("input",{type:"text",...e});return t.value=n,t}function Lr(n,e,t){let i=0;const s=l("ol",{class:"pasos"}),r=l("div",{class:"paso-panel"}),o=l("div",{class:"asis-nav"}),a=l("button",{class:"btn sec",type:"button"},["Atrás"]),c=l("button",{class:"btn",type:"button"},["Siguiente"]);o.append(a,c,t);const d=n.map((h,p)=>{const f=l("button",{type:"button"},[l("span",{class:"paso-num"},[String(p+1)]),l("span",{class:"paso-txt"},[h])]);return f.addEventListener("click",()=>u(p)),s.append(l("li",{},[f])),f}),u=h=>{i=Math.max(0,Math.min(n.length-1,h)),d.forEach((p,f)=>{f===i?p.setAttribute("aria-current","step"):p.removeAttribute("aria-current"),p.classList.toggle("hecho",f<i)}),ye(r),r.append(l("h2",{class:"paso-titulo"},["Paso "+(i+1)+" de "+n.length+" · "+n[i]])),e(i,r),a.hidden=i===0,c.hidden=i===n.length-1,t.classList.toggle("sec",i!==n.length-1)};return a.addEventListener("click",()=>u(i-1)),c.addEventListener("click",()=>{u(i+1),s.scrollIntoView({block:"nearest"})}),{ol:s,panel:r,nav:o,mostrar:u,actual:()=>i}}function Fr(n){const e=l("div",{class:"pv"});for(const[t,i]of Object.entries(fv(n)))e.style.setProperty(t,i);return e}function Hl(n,e,t){var c,d,u,h;const i=l("div",{class:"pv-logo"}),s=e==null?void 0:e.logoModo,r=t||(s==="texto"?"":ot({url:(c=s==="imagen"?e==null?void 0:e.logo:n.logo)==null?void 0:c.url,publicId:(d=s==="imagen"?e==null?void 0:e.logo:n.logo)==null?void 0:d.publicId,cloud:(u=n.cloudinary)==null?void 0:u.cloudName,tamano:"mini"}));if(r&&s!=="texto")return i.append(l("img",{src:r,alt:"Logo"})),i;const o={...n.logo??{},...(e==null?void 0:e.marca)??{}},a=l("strong",{},[o.linea1||((h=n.negocio)==null?void 0:h.nombre)||"Tu tienda"]);return o.acento&&a.append(l("span",{},[o.acento])),i.append(te("bike",22),l("div",{},[a,o.bajada?l("small",{},[o.bajada]):""])),i}const xs=n=>"$"+Math.round(n||0).toLocaleString("es-AR");function zl(n,e,t,i=3){const s=Nr(n,e),r=A_(s),o=l("article",{class:"pv-card"});o.append(t?l("img",{src:t,alt:""}):l("div",{class:"pv-sinfoto"},["Foto próximamente"])),r==="oferta"?o.append(l("span",{class:"pv-badge"},["-"+s.porcentaje+"%"])):(r==="combo"||n.combo)&&o.append(l("span",{class:"pv-badge"},["Combo"])),o.append(l("strong",{class:"pv-nombre"},[n.nombre||"Nombre del producto"])),n.dato&&o.append(l("small",{class:"pv-dato"},[n.dato]));const a=l("div",{class:"pv-precio"},[xs(s.precio)]);return s.precio<s.lista&&a.append(l("s",{},[xs(s.lista)])),o.append(a),n.stock>0&&n.stock<=i&&o.append(l("small",{class:"pv-ultimas"},["¡Últimas unidades!"])),n.stock<=0?o.append(l("small",{class:"pv-dato"},["Sin stock"]),l("span",{class:"pv-btn pv-btn--sec"},["Avisame cuando llegue"])):o.append(l("span",{class:"pv-btn"},["Agregar al carrito"])),o}function Ur(n,e=!1,t="image/*,.svg"){const i=l("div",{class:"selector-img"}),s=l("input",{type:"file",accept:t,class:"sr",...e?{multiple:"true"}:{}}),r=l("label",{class:"btn"},[te("image",18),e?"Subir fotos desde el celular o la compu":"Subir imagen",s]),o=l("small",{class:"campo-error",role:"alert"});s.addEventListener("change",()=>{const u=[...s.files??[]];if(s.value="",!!u.length){ye(o);for(const h of u){if(Fl(h)!=="image"){o.textContent="«"+h.name+"» no es una imagen. Usá PNG, JPG, WebP, SVG o AVIF.";continue}const p=new FileReader;p.onload=()=>n({archivo:h,previa:String(p.result)}),p.readAsDataURL(h)}}});const a=ce("",{inputmode:"url",placeholder:"https://…","aria-label":"Enlace de la imagen"}),c=l("button",{class:"btn sec",type:"button"},["Usar enlace"]);c.addEventListener("click",()=>{const u=a.value.trim();if(!ev(u)){o.textContent="Pegá un enlace que empiece con https://. Si la foto está en tu celular, usá «Subir».";return}ye(o),a.value="",n({url:u})});const d=l("details",{class:"pegar-url"},[l("summary",{},["O pegar un enlace"]),l("div",{class:"fila"},[a,c])]);return i.append(r,d,o),i}function Ev(n){const e=l("div",{class:"selector-img"}),t=l("input",{type:"file",accept:"video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v",class:"sr",multiple:"true"}),i=l("label",{class:"btn sec"},[te("play",18),"Subir videos cortos (hasta 5 MB)",t]),s=l("small",{class:"campo-error",role:"alert"});t.addEventListener("change",()=>{const c=[...t.files??[]];if(t.value="",!!c.length){ye(s);for(const d of c){if(Fl(d)!=="video"){s.textContent="«"+d.name+"» no es un video. Usá MP4, WebM o MOV.";continue}if(ov(d)){s.textContent="Este video pesa más de 5 MB. Recortalo un poco desde el celular o pegá un enlace de video.";continue}n({archivo:d,previa:URL.createObjectURL(d),titulo:d.name.replace(/\.[^.]+$/,"")})}}});const r=ce("",{inputmode:"url",placeholder:"https://… (.mp4, .webm o .mov)","aria-label":"Enlace del video"}),o=l("button",{class:"btn sec",type:"button"},["Usar enlace"]);o.addEventListener("click",()=>{const c=r.value.trim();if(!Nl(c)){s.textContent="Pegá un enlace de video que empiece con https:// y termine en .mp4, .webm o .mov.";return}ye(s),r.value="",n({url:c})});const a=l("details",{class:"pegar-url"},[l("summary",{},["O pegar un enlace de video"]),l("div",{class:"fila"},[r,o])]);return e.append(i,a,s),e}async function wv(n){var a,c,d;const e=Vl().split("/")[2];if(e)return Iv(n,e==="nuevo"?null:e);const t=l("div");t.append(l("div",{class:"ad-titular"},[l("h1",{},["Productos"]),Be("/productos/nuevo",[te("plus",18),"Subir producto"],{class:"btn"})])),t.append(_e("Cambiá el precio y tocá «Guardar», o sumá unidades con «+ Reponer». Para fotos y textos, tocá «Editar»."));const i=Object.values(n.catalogo).sort((u,h)=>(u.nombre||"").localeCompare(h.nombre||""));if(!i.length)return t.append(l("div",{class:"card estado-vacio"},[l("p",{},["Todavía no cargaste productos."]),Be("/productos/nuevo",["Subir el primero"],{class:"btn"})])),t;const s=ce("",{type:"search",placeholder:"Buscar por nombre…","aria-label":"Buscar producto"});t.append(l("div",{class:"campo buscador"},[s]));const r=l("div",{class:"pl-lista"}),o=((a=n.config.stock)==null?void 0:a.umbralBajo)??3;for(const u of i){const h=l("article",{class:"pl-item"});h.dataset.nombre=(u.nombre||"").toLowerCase();const p=(c=u.fotos)==null?void 0:c[0],f=p?ot({url:p.url,mini:p.mini,publicId:p.publicId,cloud:(d=n.config.cloudinary)==null?void 0:d.cloudName,tamano:"mini"}):"";h.append(f?l("img",{class:"pl-foto",src:f,alt:"",width:"64",height:"64",loading:"lazy"}):l("div",{class:"pl-foto pl-sinfoto"},[te("image",22)]));const m=l("div",{class:"pl-info"});m.append(Be("/productos/"+u.id,[u.nombre],{class:"pl-nombre"}));const E=l("div",{class:"fila pl-badges"});E.append(l("span",{class:"ad-badge "+(u.visible===!1?"ad-badge--neutro":"ad-badge--exito")},[u.visible===!1?"Archivado":"En la tienda"])),u.stock<=0?E.append(l("span",{class:"ad-badge ad-badge--error"},["Sin stock"])):u.stock<=o?E.append(l("span",{class:"ad-badge ad-badge--aviso"},["Quedan "+u.stock])):E.append(l("span",{class:"ad-badge ad-badge--neutro"},[u.stock+" en stock"])),m.append(E);const P=ce(String(u.precio),{inputmode:"numeric","aria-label":"Precio de "+u.nombre}),F=l("button",{class:"btn sec",type:"button"},["Guardar"]);F.addEventListener("click",async()=>{const w=Math.round(Number(P.value));if(!(w>0)){ue("Poné un precio mayor a 0.");return}const D=u.precio;await ae(M(x,L("catalogo/"+u.id)),{precio:w}),await we(),ue("Precio de «"+u.nombre+"» guardado.",{texto:"Deshacer",alHacer:async()=>{await ae(M(x,L("catalogo/"+u.id)),{precio:D}),await we(),Q()}})});const $=ce("1",{inputmode:"numeric","aria-label":"Unidades a sumar de "+u.nombre,class:"pl-cant"}),C=l("button",{class:"btn sec",type:"button"},["+ Reponer"]);C.addEventListener("click",async()=>{const w=Math.round(Number($.value));if(!Number.isInteger(w)||w<1||w>999){ue("Poné un número de 1 a 999.");return}const D=await(ne==null?void 0:ne.getIdToken());(await fetch(Mt("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+D},body:JSON.stringify({accion:"reponer",id:u.id,cantidad:w})})).ok?ue("Sumaste "+w+" unidades a «"+u.nombre+"»."):ue("No pudimos sumar el stock."),Q()});const A=l("button",{class:"btn sec",type:"button"},[u.visible===!1?"Volver a mostrar":"Archivar"]);A.addEventListener("click",async()=>{u.visible!==!1&&!await Un({titulo:"¿Archivar «"+u.nombre+"»?",cuerpo:"Deja de verse en la tienda y en la búsqueda. No se borra: lo podés volver a mostrar cuando quieras.",confirmar:"Archivar"})||(await ae(M(x,L("catalogo/"+u.id)),{visible:u.visible===!1,actualizado:Date.now()}),await we(),ue(u.visible===!1?"Volvió a la tienda.":"Producto archivado."),Q())});const v=l("div",{class:"pl-acciones"});v.append(l("div",{class:"pl-grupo"},[l("span",{},["Precio"]),P,F]),l("div",{class:"pl-grupo"},[l("span",{},["Stock"]),$,C]),l("div",{class:"pl-grupo"},[Be("/productos/"+u.id,[te("pencil",16),"Editar"],{class:"btn sec"}),A])),h.append(m,v),r.append(h)}return s.addEventListener("input",()=>{const u=s.value.trim().toLowerCase();r.querySelectorAll(".pl-item").forEach(h=>{h.hidden=!!u&&!(h.dataset.nombre||"").includes(u)})}),t.append(r),t}function Iv(n,e){var $;const t=e?n.catalogo[e]:null,i=l("div",{class:"asistente"});if(i.append(Be("/productos",[te("arrow-left",16),"Volver a productos"],{class:"ad-volver"})),e&&!t)return i.append(l("h1",{},["No encontramos ese producto"]),l("p",{},["Puede que lo hayan borrado. Volvé a la lista."])),i;const s=(t==null?void 0:t.id)||"pb"+Date.now().toString().slice(-8),r="of-"+s,o=n.promociones[r],a=Object.values(n.categorias).filter(C=>C.tipo!=="enlace"&&!C.archivado).sort((C,A)=>C.ruta.localeCompare(A.ruta)),c={nombre:(t==null?void 0:t.nombre)||"",catId:(t==null?void 0:t.catId)||(($=a[0])==null?void 0:$.id)||"",dato:(t==null?void 0:t.dato)||"",descripcionCorta:(t==null?void 0:t.descripcionCorta)||"",slug:(t==null?void 0:t.slug)||"",codigo:(t==null?void 0:t.codigo)||"",precio:(t==null?void 0:t.precio)??0,stock:(t==null?void 0:t.stock)??1,combo:!!(t!=null&&t.combo),visible:(t==null?void 0:t.visible)!==!1,destacado:!!(t!=null&&t.destacado),oferta:o&&o.activa&&!o.archivada&&o.tipo==="porcentaje"?o.valor:0,hasta:o!=null&&o.hasta?new Date(o.hasta-3*36e5).toISOString().slice(0,10):""};let d=lv(t==null?void 0:t.fotos).map(C=>({publicId:C.publicId,url:C.url,mini:C.mini,alt:C.alt})),u=dv(t).map(C=>({publicId:C.publicId,url:C.url,titulo:C.titulo,poster:C.poster}));const h=(C,A="mini")=>{var v;return C?C.previa||ot({url:C.url,mini:C.mini,publicId:C.publicId,cloud:(v=n.config.cloudinary)==null?void 0:v.cloudName,tamano:A}):""};i.append(l("h1",{},[t?"Editar «"+t.nombre+"»":"Subir un producto nuevo"]));const p=l("aside",{class:"asis-previa","aria-label":"Vista previa"}),f=()=>{var S;ye(p),p.append(l("p",{class:"pv-rotulo"},[te("eye",16),"Así lo ve el cliente en el catálogo"]));const C=Fr(n.config.diseno),A={...t??{},id:s,nombre:c.nombre,dato:c.dato,precio:c.precio,stock:c.stock,combo:c.combo,catId:c.catId,catPath:(t==null?void 0:t.catPath)??[c.catId]},v=Object.values(n.promociones).filter(g=>g.id!==r);c.oferta>0&&v.push({id:r,nombre:"Oferta",tipo:"porcentaje",valor:c.oferta,alcance:{productos:[s]},activa:!0});const w=l("div",{class:"pv-sec"});w.append(zl(A,v,h(d[0]),((S=n.config.stock)==null?void 0:S.umbralBajo)??3)),C.append(w),p.append(C),c.visible||p.append(l("p",{class:"aviso"},["Está archivado: no se ve en la tienda."]));const D=Nr(A,v);D.promo&&D.promo.id!==r&&p.append(l("p",{class:"ad-ayuda"},["También le aplica la promo «"+(D.promo.nombreVisible||D.promo.nombre)+"»."]))},m=l("p",{class:"campo-error",role:"alert"}),E=l("button",{class:"btn",type:"button"},[t?"Guardar cambios":"Publicar producto"]),P=Lr(["Fotos y videos","Nombre y categoría","Precio y stock"],(C,A)=>{if(C===0){A.append(_e("La primera foto es la portada: se ve en la grilla del catálogo y en la búsqueda. Todas (y los videos) aparecen en la galería de la ficha del producto."));const v=l("div",{class:"fotos-lista"});let w=-1;const D=(b,_,k,T=!1)=>{const R=l("button",{class:"btn sec",type:"button","aria-label":b,title:b},[te(_,16)]);return T&&R.setAttribute("disabled","true"),R.addEventListener("click",k),R},S=()=>{ye(v),d.length||v.append(l("p",{class:"estado-vacio"},["Todavía no hay fotos. Sin foto, en la tienda se ve «Foto próximamente»."])),d.forEach((b,_)=>{const k=l("div",{class:"foto-item",draggable:"true"});k.addEventListener("dragstart",()=>w=_),k.addEventListener("dragover",V=>V.preventDefault()),k.addEventListener("drop",V=>{V.preventDefault(),!(w<0||w===_)&&(d=rs(d,w,_),w=-1,S(),f())}),k.append(l("img",{src:h(b),alt:"Foto "+(_+1)})),k.append(l("span",{class:"ad-badge "+(_===0?"ad-badge--info":"foto-num")},[_===0?"Portada":String(_+1)]));const T=V=>()=>{d=rs(d,_,V),S(),f()},R=l("div",{class:"fila"});R.append(D("Mover a la izquierda","chevron-left",T(_-1),_===0),D("Mover a la derecha","chevron-right",T(_+1),_===d.length-1));const X=l("button",{class:"btn sec",type:"button"},["Quitar"]);if(X.addEventListener("click",()=>{d=ra(d,_),S(),f()}),R.append(X),k.append(R),_>0){const V=l("button",{class:"btn sec",type:"button"},["Poner de portada"]);V.addEventListener("click",T(0)),k.append(V)}v.append(k)})};S(),A.append(v,Ur(b=>{d.push(b),S(),f()},!0)),A.append(l("small",{class:"campo-ayuda"},["Podés elegir varias a la vez desde la galería. Ordenalas con las flechas o arrastrándolas. Se guardan cuando tocás «"+E.textContent+"»."])),A.append(l("h3",{class:"sub-videos"},["Videos (opcional)"]));const g=l("div",{class:"fotos-lista"}),I=()=>{ye(g),u.length||g.append(l("p",{class:"estado-vacio"},["Sin videos. Se ven en la galería de la ficha, después de las fotos."])),u.forEach((b,_)=>{var be,Oe;const k=l("div",{class:"foto-item"}),T=b.previa||tv({url:b.url,publicId:b.publicId,cloud:(be=n.config.cloudinary)==null?void 0:be.cloudName},480),R=b.previa?"":nv({url:b.url,publicId:b.publicId,cloud:(Oe=n.config.cloudinary)==null?void 0:Oe.cloudName,poster:b.poster},400);k.append(l("video",{src:T,...R?{poster:R}:{},muted:"true",playsinline:"true",preload:"metadata",controls:"true",class:"video-previa"})),k.append(l("small",{class:"video-nombre"},[b.titulo||"Video "+(_+1)]));const X=Wn=>()=>{u=rs(u,_,Wn),I()},V=l("div",{class:"fila"});V.append(D("Mover a la izquierda","chevron-left",X(_-1),_===0),D("Mover a la derecha","chevron-right",X(_+1),_===u.length-1));const U=l("button",{class:"btn sec",type:"button"},["Quitar"]);U.addEventListener("click",()=>{u=ra(u,_),I()}),V.append(U),k.append(V),g.append(k)})};I(),A.append(g,Ev(b=>{u.push(b),I()}))}if(C===1){const v=ce(c.nombre,{maxlength:"80",autocomplete:"off"});v.addEventListener("input",()=>{c.nombre=v.value,f()}),A.append(K({label:"Nombre",ayuda:"Se ve en la tarjeta, en la ficha y en la búsqueda. Ej: «Bicicleta MTB Rodado 29».",input:v}));const w=l("select");for(const b of a){const _=l("option",{value:b.id},[b.ruta.split("/").join(" › ")]);b.id===c.catId&&(_.selected=!0),w.append(_)}w.addEventListener("change",()=>{c.catId=w.value,f()}),A.append(K({label:"Categoría",ayuda:"La sección del menú donde aparece el producto.",input:w}));const D=ce(c.dato,{maxlength:"80"});D.addEventListener("input",()=>{c.dato=D.value,f()}),A.append(K({label:"Dato corto (opcional)",ayuda:"Una línea chica debajo del nombre en la tarjeta. Ej: «21 cambios · frenos a disco».",input:D}));const S=l("textarea",{maxlength:"400",rows:"3"});S.value=c.descripcionCorta,S.addEventListener("input",()=>{c.descripcionCorta=S.value}),A.append(K({label:"Descripción corta",ayuda:"Se lee en la ficha del producto, cuando el cliente lo abre.",input:S}));const g=ce(c.slug,{placeholder:"se arma sola desde el nombre"});g.addEventListener("input",()=>c.slug=g.value);const I=ce(c.codigo);I.addEventListener("input",()=>c.codigo=I.value),A.append(l("details",{class:"avanzado"},[l("summary",{},["Opciones avanzadas"]),K({label:"Dirección web (slug)",input:g}),K({label:"Código interno",input:I})]))}if(C===2){const v=ce(c.precio?String(c.precio):"",{inputmode:"numeric",placeholder:"Ej: 250000"});v.addEventListener("input",()=>{c.precio=Math.round(Number(v.value.replace(/\D/g,"")))||0,f()}),A.append(K({label:"Precio",ayuda:"El precio normal, sin descuento. Solo números.",input:v}));const w=ce(c.oferta?String(c.oferta):"",{inputmode:"numeric",placeholder:"0 = sin oferta"});w.addEventListener("input",()=>{c.oferta=Math.max(0,Math.min(90,Math.round(Number(w.value))||0)),f()});const D=l("input",{type:"date",value:c.hasta});D.addEventListener("input",()=>c.hasta=D.value),A.append(l("div",{class:"fila-campos"},[K({label:"Oferta: % de descuento",ayuda:"En la tarjeta se ve el precio tachado y la etiqueta «-X%».",input:w}),K({label:"Oferta hasta (opcional)",input:D})]));const S=l("input",{type:"checkbox"});S.checked=c.combo,S.addEventListener("change",()=>{c.combo=S.checked,f()}),A.append(l("label",{class:"interruptor"},[S,l("span",{},["Es un combo ",l("small",{},["(muestra la etiqueta «Combo»)"])])]));const g=ce(String(c.stock),{inputmode:"numeric"});g.addEventListener("input",()=>{c.stock=Math.max(0,Math.round(Number(g.value))||0),f()}),A.append(K({label:"Stock (unidades disponibles)",ayuda:"Con 0 se ve «Sin stock» y el botón «Avisame». Con pocas, «¡Últimas unidades!».",input:g}));const I=l("input",{type:"checkbox"});I.checked=c.visible,I.addEventListener("change",()=>{c.visible=I.checked,f()});const b=l("input",{type:"checkbox"});b.checked=c.destacado,b.addEventListener("change",()=>c.destacado=b.checked),A.append(l("label",{class:"interruptor"},[I,l("span",{},["Mostrar en la tienda"])]),l("label",{class:"interruptor"},[b,l("span",{},["Destacar en el inicio"])]))}A.append(m)},E);E.addEventListener("click",async()=>{const C=c.nombre.trim();if(C.length<2){P.mostrar(1),m.textContent="Falta el nombre del producto (mínimo 2 letras).";return}if(!(c.precio>0)){P.mostrar(2),m.textContent="Poné un precio mayor a 0.";return}E.disabled=!0,E.setAttribute("aria-busy","true");const A=E.textContent;E.textContent="Guardando…";try{const v=[];for(const b of d)if(b.archivo){E.textContent="Subiendo foto "+(v.length+1)+" de "+d.length+"…";const _=await Ml(x,b.archivo,{lado:M_});v.push({url:_.url,mini:_.mini,alt:C,orden:v.length}),Object.assign(b,{url:_.url,mini:_.mini,archivo:void 0,previa:void 0})}else v.push({publicId:b.publicId,url:b.url,mini:b.mini,alt:b.alt||C,orden:v.length});const w=[];for(const b of u)if(b.archivo){E.textContent="Subiendo video "+(w.length+1)+" de "+u.length+"…";const _=await rv(x,b.archivo);w.push({url:_.url,titulo:b.titulo||C,orden:w.length}),Object.assign(b,{url:_.url,archivo:void 0,previa:void 0})}else b.url&&w.push({url:b.url,publicId:b.publicId,poster:b.poster,titulo:b.titulo||C,orden:w.length});E.textContent="Guardando…";const D=[];let S=c.catId;const g=new Set;for(;S&&n.categorias[S]&&!g.has(S);)g.add(S),D.unshift(S),S=n.categorias[S].parentId;const I={...t??{id:s},id:s,nombre:C,slug:Ul(c.slug||C)||s,precio:c.precio,stock:c.stock,codigo:c.codigo,dato:c.dato,descripcionCorta:c.descripcionCorta,catId:c.catId,catPath:D,visible:c.visible,destacado:c.destacado,combo:c.combo,fotos:v,videos:w,actualizado:Date.now()};await It(M(x,L("catalogo/"+s)),JSON.parse(JSON.stringify(I))),c.oferta>0?await It(M(x,L("promociones/"+r)),{id:r,nombre:("Oferta "+C).slice(0,80),tipo:"porcentaje",valor:c.oferta,hasta:c.hasta?Date.parse(c.hasta+"T23:59:00-03:00"):null,alcance:{productos:[s]},activa:!0,prioridad:2,archivada:!1,actualizado:Date.now()}):o!=null&&o.activa&&await ae(M(x,L("promociones/"+r)),{activa:!1,actualizado:Date.now()}),await av(x,Y_(sa(t),sa(I))),await we(),ue(t?"Cambios guardados. Ya se ven en la tienda.":"Producto publicado. Ya está en la tienda."),Mr("/productos")}catch(v){m.textContent=v instanceof Error?v.message:"No pudimos guardar. Probá de nuevo.",E.disabled=!1,E.removeAttribute("aria-busy"),E.textContent=A}});const F=l("div",{class:"asis-cuerpo"});return F.append(l("div",{class:"card asis-panel"},[P.ol,P.panel,P.nav]),p),i.append(F),P.mostrar(0),f(),i}async function we(){const n=await Wl(),e=wl(n.categorias),t=Object.values(n.catalogo).map(s=>{const r=[];let o=s.catId;const a=new Set;for(;o&&e[o]&&!a.has(o);)a.add(o),r.unshift(o),o=e[o].parentId;return{...s,catPath:r}}),i=D_(t,e,n.config.sinonimos,Object.values(n.promociones));await It(M(x,L("indiceBusqueda")),i),await ae(M(x,L("config")),{version:Date.now()})}function Cv(n,e){const t=new Set([e]);let i=!0;for(;i;){i=!1;for(const s of Object.values(n))s.parentId&&t.has(s.parentId)&&!t.has(s.id)&&(t.add(s.id),i=!0)}return t}function Sv(n,e){let t=0;const i=(s,r)=>{r>t&&(t=r);for(const o of Object.values(n))o.parentId===s&&!o.archivado&&i(o.id,r+1)};return i(e,0),t}function Tv(n){const e=l("div");e.append(l("h1",{},["Categorías"])),e.append(l("p",{},["Máximo 3 niveles. Las vacías no se muestran en la tienda. No se archiva una rama con productos o hijos."]));const t=l("div"),i=(u,h)=>{const p=Object.values(n.categorias).filter(f=>(f.parentId||null)===u&&!f.archivado).sort((f,m)=>f.orden-m.orden);for(const f of p){const m=l("div",{class:"fila",style:`padding-left:${h*16}px`}),E=Object.values(n.catalogo).filter(v=>(v.catPath??[]).includes(f.id)||v.catId===f.id).length;m.append(l("strong",{},[f.nombreCorto||f.nombre])),m.append(l("span",{},[` /${f.ruta} · nivel ${f.profundidad} · ${f.tipo==="enlace"?"enlace":E+" productos"}`])),!E&&f.tipo!=="enlace"&&m.append(l("span",{class:"aviso"},["Sin productos (oculta en la tienda)"]));const P=l("button",{class:"btn sec",type:"button"},["Subir"]);P.addEventListener("click",()=>da(n,f,-1));const F=l("button",{class:"btn sec",type:"button"},["Bajar"]);F.addEventListener("click",()=>da(n,f,1));const $=l("button",{class:"btn sec",type:"button"},["Editar"]);$.addEventListener("click",()=>{rn=f.id,Q()});const C=l("button",{class:"btn sec",type:"button"},[f.visible===!1?"Mostrar":"Ocultar"]);C.addEventListener("click",async()=>{if(f.visible===!1){await ae(M(x,L(`categorias/${f.id}`)),{visible:!0,ocultarProductos:!1}),await we(),Q();return}const v=l("div",{class:"card",role:"group","aria-label":`Ocultar ${f.nombre}`});v.append(l("p",{},[`¿Cómo querés ocultar «${f.nombre}»?`])),v.append(l("p",{},["Solo ocultar del menú: la categoría deja de verse. Sus productos siguen en la tienda."])),v.append(l("p",{},["Ocultar también sus productos: dejan de verse en la tienda y en la búsqueda."]));const w=l("button",{class:"btn sec",type:"button"},["Solo ocultar del menú"]),D=l("button",{class:"btn sec",type:"button"},["Ocultar también sus productos"]);w.addEventListener("click",async()=>{await ae(M(x,L(`categorias/${f.id}`)),{visible:!1,ocultarProductos:!1}),await we(),Q()}),D.addEventListener("click",async()=>{await ae(M(x,L(`categorias/${f.id}`)),{visible:!1,ocultarProductos:!0}),await we(),Q()}),v.append(w,D),m.append(v)});const A=l("button",{class:"btn sec",type:"button"},["Archivar"]);A.addEventListener("click",async()=>{const v=b_(f.id,n.categorias,Object.values(n.catalogo));if(!v.ok){Un({titulo:`No se puede archivar «${f.nombre}»`,cuerpo:`Tiene ${v.productos} productos y ${v.hijas} subcategorías. Movelos antes de seguir.`,confirmar:"Entendido"});return}await ae(M(x,L(`categorias/${f.id}`)),{archivado:!0,visible:!1}),await we(),Q()}),m.append(P,F,$,C,A),t.append(m),h<2&&i(f.id,h+1)}};i(null,0),e.append(t);const s=rn?n.categorias[rn]:null,r=l("form",{class:"card"});r.append(l("h2",{},[s?`Editar ${s.nombre}`:"Nueva categoría"])),r.append(z("Nombre","nombre","text",(s==null?void 0:s.nombre)||"")),r.append(z("Slug (vacío = desde el nombre)","slug","text",(s==null?void 0:s.slug)||""));const o=l("select",{name:"parentId"}),a=l("option",{value:""},["Nivel superior"]);s!=null&&s.parentId||a.setAttribute("selected",""),o.append(a);const c=s?Sv(n.categorias,s.id):0,d=s?Cv(n.categorias,s.id):new Set;for(const u of Object.values(n.categorias).filter(h=>!h.archivado&&h.tipo!=="enlace")){if(d.has(u.id)||u.profundidad+1+c>3)continue;const h=l("option",{value:u.id},[u.ruta]);(s==null?void 0:s.parentId)===u.id&&h.setAttribute("selected",""),o.append(h)}if(r.append(l("label",{class:"campo"},[l("span",{},["Padre"]),o])),r.append(z("Ícono (nombre Lucide)","icono","text",(s==null?void 0:s.icono)||"bike")),r.append(l("button",{class:"btn",type:"submit"},[s?"Guardar cambios":"Guardar categoría"])),s){const u=l("button",{class:"btn sec",type:"button"},["Cancelar"]);u.addEventListener("click",()=>{rn=null,Q()}),r.append(u)}return r.addEventListener("submit",async u=>{u.preventDefault();const h=new FormData(r),p=String(h.get("nombre")||"").trim();if(p.length<2)return;const f=String(h.get("parentId")||"")||null,m=f?n.categorias[f]:null,E=m?m.profundidad+1:1;if(E+c>3){ue("El menú admite hasta 3 niveles. Para afinar (talle, rodado), usá un filtro.");return}const P=Ul(String(h.get("slug")||p)),F=(s==null?void 0:s.id)||P;if(!P||Object.values(n.categorias).some(g=>g.slug===P&&g.id!==F)){ue("Esa dirección ya la usa otra categoría. Probá con otra.");return}const $={...s??{},id:F,nombre:p,nombreCorto:s!=null&&s.nombreCorto&&s.nombreCorto!==s.nombre?s.nombreCorto:p,slug:P,parentId:f,ruta:m?`${m.ruta}/${P}`:P,orden:(s==null?void 0:s.orden)??__(Object.values(n.categorias).filter(g=>(g.parentId||null)===f&&!g.archivado)),visible:(s==null?void 0:s.visible)!==!1,tipo:(s==null?void 0:s.tipo)==="enlace"?"enlace":"arbol",href:(s==null?void 0:s.tipo)==="enlace"?s.href:void 0,icono:String(h.get("icono")||""),filtros:(s==null?void 0:s.filtros)??[],profundidad:E,archivado:!1},C=(s==null?void 0:s.tipo)==="enlace"?{...n.categorias,[F]:{...s,nombre:$.nombre,nombreCorto:$.nombreCorto,visible:$.visible}}:{...n.categorias,[F]:$},A=wl(C),v={};for(const[g,I]of Object.entries(A)){const b=n.categorias[g];(!b||b.ruta!==I.ruta||b.parentId!==I.parentId||b.nombre!==I.nombre||b.orden!==I.orden||b.profundidad!==I.profundidad||b.slug!==I.slug||b.visible!==I.visible||g===F)&&(v[g]=JSON.parse(JSON.stringify(I)))}Object.keys(v).length&&await ae(M(x,L("categorias")),v);const w={...n.redirecciones};let D=!1;for(const g of Object.values(n.categorias)){const I=A[g.id];I&&g.ruta&&I.ruta!==g.ruta&&(w[y_(g.ruta)]=`/categoria/${I.ruta}`,D=!0)}D&&await ae(M(x,L("redirecciones")),w);const S={};for(const g of Object.values(n.catalogo)){const I=g_(A,g.catId);JSON.stringify(I)!==JSON.stringify(g.catPath??[])&&(S[`${g.id}/catPath`]=I)}Object.keys(S).length&&await ae(M(x,L("catalogo")),S),rn=null,await we(),Q()}),e.append(r),e}async function da(n,e,t){const i=Object.values(n.categorias).filter(u=>(u.parentId||null)===(e.parentId||null)&&!u.archivado).sort((u,h)=>u.orden-h.orden),s=i.findIndex(u=>u.id===e.id),r=s+t;if(r<0||r>=i.length)return;i[s],i[r];const o=i.slice(),a=o[s];o[s]=o[r],o[r]=a;const c=v_(o),d={};for(const[u,h]of Object.entries(c))d[`${u}/orden`]=h;await ae(M(x,L("categorias")),d),Q()}function Pv(n){var u,h;const e=l("div");e.append(l("h1",{},["Promociones"])),e.append(l("p",{},["Si dos promociones aplican al mismo producto, en la tienda queda la que deja el precio más bajo. No se acumulan."]));const t=l("table");for(const p of Object.values(n.promociones).filter(f=>!f.archivada)){const f=l("tr"),m=l("button",{class:"btn sec",type:"button"},["Editar"]);m.addEventListener("click",()=>{kt=p.id,Q()});const E=l("button",{class:"btn sec",type:"button"},[p.activa?"Desactivar":"Activar"]);E.addEventListener("click",async()=>{await ae(M(x,L(`promociones/${p.id}`)),{activa:!p.activa,actualizado:Date.now()}),await we(),Q()});const P=l("button",{class:"btn sec",type:"button"},["Archivar"]);P.addEventListener("click",async()=>{await ae(M(x,L(`promociones/${p.id}`)),{archivada:!0,activa:!1,actualizado:Date.now()}),kt===p.id&&(kt=null),await we(),Q()}),f.append(l("td",{},[p.nombre]),l("td",{},[p.tipo]),l("td",{},[String(p.valor)]),l("td",{},[p.activa?"Activa":"Inactiva"]),l("td",{},[m,E,P])),t.append(f)}e.append(t);const i=kt?n.promociones[kt]:null,s=l("form",{class:"card"});s.append(l("h2",{},[i?`Editar ${i.nombre}`:"Nueva promoción"])),s.append(z("Nombre interno","nombre","text",(i==null?void 0:i.nombre)||"")),s.append(z("Nombre visible","nombreVisible","text",(i==null?void 0:i.nombreVisible)||""));const r=l("select",{name:"tipo"});for(const[p,f]of[["porcentaje","Porcentaje"],["precio_fijo","Precio fijo"],["combo","Combo"]]){const m=l("option",{value:p},[f]);((i==null?void 0:i.tipo)||"porcentaje")===p&&m.setAttribute("selected",""),r.append(m)}s.append(l("label",{class:"campo"},[l("span",{},["Tipo"]),r])),s.append(z("Valor (porcentaje o precio)","valor","number",i?String(i.valor):"10"));const o=i!=null&&i.hasta?new Date(i.hasta).toISOString().slice(0,10):"";s.append(z("Hasta (AAAA-MM-DD, vacío = sin fin)","hasta","text",o));const a=l("fieldset",{class:"card"});a.append(l("legend",{},["Categorías"]));for(const p of Object.values(n.categorias).filter(f=>!f.archivado&&f.tipo!=="enlace")){const f=l("input",{type:"checkbox",name:"categorias",value:p.id});f.checked=!!((u=i==null?void 0:i.alcance.categorias)!=null&&u.includes(p.id)),a.append(l("label",{},[f,` ${p.nombre}`]))}const c=l("fieldset",{class:"card"});c.append(l("legend",{},["Productos"]));for(const p of Object.values(n.catalogo)){const f=l("input",{type:"checkbox",name:"productos",value:p.id});f.checked=!!((h=i==null?void 0:i.alcance.productos)!=null&&h.includes(p.id)),c.append(l("label",{},[f,` ${p.nombre}`]))}s.append(a,c);const d=l("input",{type:"checkbox",name:"activa"});return d.checked=i?i.activa:!0,s.append(l("label",{},[d," Activa"])),s.append(l("button",{class:"btn",type:"submit"},[i?"Guardar cambios":"Guardar promoción"])),s.addEventListener("submit",async p=>{p.preventDefault();const f=new FormData(s),m=(i==null?void 0:i.id)||"promo"+Date.now().toString().slice(-6),E=String(f.get("hasta")||""),P={id:m,nombre:String(f.get("nombre")||"Promoción"),nombreVisible:String(f.get("nombreVisible")||""),tipo:String(f.get("tipo")),valor:Number(f.get("valor")||0),desde:(i==null?void 0:i.desde)??null,hasta:E?Date.parse(E+"T23:59:00-03:00"):null,alcance:{productos:f.getAll("productos").map(String),categorias:f.getAll("categorias").map(String)},activa:d.checked,prioridad:(i==null?void 0:i.prioridad)??1,archivada:!1,actualizado:Date.now()};await It(M(x,L(`promociones/${m}`)),P),kt=null,await we(),Q()}),e.append(s),e}function kv(n){const e=l("div");e.append(l("h1",{},["Publicidad"])),e.append(l("p",{},["Franjas, avisos del inicio o listados."]));for(const s of Object.values(n.banners))e.append(l("div",{class:"card"},[`${s.titulo||""} · ${s.ubicacion} · ${s.activa?"activa":"inactiva"}`,l("div",{},[s.texto||""])]));const t=l("form",{class:"card"});t.append(z("Título","titulo")),t.append(z("Texto","texto")),t.append(z("Link interno o https","href","text","/"));const i=l("select",{name:"ubicacion"});for(const s of["barra","home","listado","popup"])i.append(l("option",{value:s},[s]));return t.append(l("label",{class:"campo"},[l("span",{},["Ubicación"]),i])),t.append(l("button",{class:"btn",type:"submit"},["Publicar"])),t.addEventListener("submit",async s=>{s.preventDefault();const r=new FormData(t),o="b"+Date.now().toString().slice(-6);await It(M(x,L(`banners/${o}`)),{id:o,titulo:String(r.get("titulo")||""),texto:String(r.get("texto")||""),href:String(r.get("href")||""),ubicacion:String(r.get("ubicacion")||"home"),activa:!0,orden:10}),Q()}),e.append(t),e}function Av(n){var h,p,f,m,E,P,F,$,C,A,v,w,D,S,g,I,b,_,k,T,R,X;const e=l("div");e.append(l("h1",{},["Datos del negocio"])),e.append(_e("Datos legales, ubicación, horarios, reseñas, medios de pago, taller y cuotas. El logo, los colores y los textos están en «Diseño y marca»; la portada y los avisos, en «Portada y textos»."));const t=n.config.negocio,i=n.config.horarios,s=l("div",{class:"card"});s.append(l("h2",{},["Pendiente de confirmar"]));const r=l("ul");r.append(l("li",{},["Envíos: hoy la tienda muestra solo «Retiro en el local». Más adelante se pueden sumar zonas y tarifas de envío (config → envio → zonas); con zonas cargadas vuelve a aparecer la opción de envío en el checkout."])),r.append(l("li",{},["Medios de pago: efectivo y transferencia figuran en la tienda, pendientes de confirmación final. Mercado Pago se conecta desde «Mercado Pago»; mientras no esté conectado, el checkout ofrece reservar por WhatsApp."])),r.append(l("li",{},["Políticas: falta cargar razón social y CUIT (abajo). Cambios y devoluciones: 30 días."])),s.append(r),e.append(s);const o=l("form",{class:"card"});o.append(l("h2",{},["Negocio"])),o.append(z("Nombre","nombre","text",t.nombre)),o.append(z("Dirección","direccion","text",t.direccion)),o.append(z("WhatsApp (549…)","whatsapp","text",t.whatsapp||"")),o.append(z("Teléfono","telefono","text",t.telefono||"")),o.append(z("Email","email","text",t.email||"")),o.append(z("Instagram (link)","ig","text",((h=t.redes)==null?void 0:h.ig)||"")),o.append(z("Link de Google Maps","mapaUrl","text",t.mapaUrl||"")),o.append(z("Mapa embebido (URL con output=embed)","mapaEmbed","text",t.mapaEmbed||"")),o.append(z("CUIT (pendiente)","cuit","text",t.cuit||"")),o.append(z("Razón social (pendiente)","razonSocial","text",t.razonSocial||"")),o.append(l("h2",{},["Horarios por día"])),o.append(l("p",{},["Formato 09:30. Cada día tiene su horario."]));const a=[["lun","Lunes",((p=i.dias)==null?void 0:p.lun)??i.lun_vie],["mar","Martes",((f=i.dias)==null?void 0:f.mar)??i.lun_vie],["mie","Miércoles",((m=i.dias)==null?void 0:m.mie)??i.lun_vie],["jue","Jueves",((E=i.dias)==null?void 0:E.jue)??i.lun_vie],["vie","Viernes",((P=i.dias)==null?void 0:P.vie)??i.lun_vie],["sab","Sábado",((F=i.dias)==null?void 0:F.sab)??i.sab],["dom","Domingo",(($=i.dias)==null?void 0:$.dom)??i.dom]];for(const[V,U,be]of a)o.append(l("div",{class:"fila-campos"},[z(U+" abre",V+"A","text",be.abre),z(U+" cierra",V+"C","text",be.cierra)]));o.append(l("h2",{},["Reseñas de Google"])),o.append(z("Puntaje (ej: 5)","resPuntaje","text",((C=n.config.resenas)==null?void 0:C.puntaje)!=null?String(n.config.resenas.puntaje):"")),o.append(z("Cantidad de reseñas","resCantidad","number",((A=n.config.resenas)==null?void 0:A.cantidad)!=null?String(n.config.resenas.cantidad):"")),o.append(z("Link a las reseñas","resUrl","text",((v=n.config.resenas)==null?void 0:v.url)||"")),o.append(l("h2",{},["Medios de pago y taller"])),o.append(z("Medios de pago (separados por coma)","medios","text",(((w=n.config.pagos)==null?void 0:w.medios)??[]).join(", ")));const c=(S=(D=n.config.servicios)==null?void 0:D.paquetes)==null?void 0:S.find(V=>V.id==="completo");o.append(z("Precio del service completo (mano de obra)","precioService","number",c!=null&&c.precioDesde?String(c.precioDesde):"")),o.append(l("h2",{},["Cuotas en la ficha"])),o.append(l("p",{},["Si lo activás, el producto dice «Hasta N cuotas…» con Mercado Pago. No se calcula el monto de cada cuota. El pago sigue siendo online."]));const d=l("input",{type:"checkbox",name:"cuotasActivo"});d.checked=!!((I=(g=n.config.pagos)==null?void 0:g.cuotas)!=null&&I.activo),o.append(l("label",{class:"campo"},[d," Mostrar la línea de cuotas"])),o.append(z("Cantidad de cuotas","cuotasCantidad","number",(_=(b=n.config.pagos)==null?void 0:b.cuotas)!=null&&_.cantidad?String((T=(k=n.config.pagos)==null?void 0:k.cuotas)==null?void 0:T.cantidad):""));const u=l("input",{type:"checkbox",name:"cuotasSin"});return u.checked=!!((X=(R=n.config.pagos)==null?void 0:R.cuotas)!=null&&X.sinInteres),o.append(l("label",{class:"campo"},[u," Sin interés"])),o.append(l("button",{class:"btn",type:"submit"},["Guardar contenido"])),o.addEventListener("submit",async V=>{V.preventDefault();const U=new FormData(o),be=U.get("cuotasActivo")==="on",Oe=U.get("cuotasCantidad")===""||U.get("cuotasCantidad")==null?null:Math.round(Number(U.get("cuotasCantidad"))),Wn=S_(be,Oe);if(Wn){o.append(l("p",{role:"alert"},[Wn]));return}const jr=(Se,Bn)=>{const $r=String(U.get(Se)||"").trim();return/^\d{1,2}:\d{2}$/.test($r)?$r.padStart(5,"0"):Bn},Zt={};for(const[Se,,Bn]of a)Zt[Se]={abre:jr(Se+"A",Bn.abre),cierra:jr(Se+"C",Bn.cierra)};const Hi=Number(String(U.get("resPuntaje")||"").replace(",",".")),Wr=Math.round(Number(U.get("resCantidad")||0)),ql=String(U.get("medios")||"").split(",").map(Se=>Se.trim()).filter(Boolean),Br=Math.round(Number(U.get("precioService")||0)),Vr=n.config.servicios?{...n.config.servicios,paquetes:(n.config.servicios.paquetes??[]).map(Se=>Se.id==="completo"?{...Se,precioDesde:Br>0?Br:null}:Se)}:void 0;await ae(M(x,L("config")),{version:Date.now(),negocio:{...t,nombre:String(U.get("nombre")),direccion:String(U.get("direccion")),whatsapp:String(U.get("whatsapp")),telefono:String(U.get("telefono")),email:String(U.get("email")),cuit:String(U.get("cuit")),razonSocial:String(U.get("razonSocial")),legalesPendiente:!(String(U.get("cuit")).trim()&&String(U.get("razonSocial")).trim()),mapaUrl:String(U.get("mapaUrl")||""),mapaEmbed:String(U.get("mapaEmbed")||""),redes:{...t.redes??{},ig:String(U.get("ig")||"")}},horarios:{lun_vie:Zt.vie,sab:Zt.sab,dom:Zt.dom,dias:Zt},resenas:{...n.config.resenas??{},puntaje:Hi>0&&Hi<=5?Hi:null,cantidad:Wr>0?Wr:null,url:String(U.get("resUrl")||"")},...Vr?{servicios:Vr}:{},pagos:{...n.config.pagos??{},medios:ql,cuotas:{activo:be,cantidad:be?Oe:null,sinInteres:U.get("cuotasSin")==="on"}}}),Q()}),e.append(o),e}function Rv(n){var E,P,F,$,C,A,v,w,D;const e=n.config,t={...oa,logoModo:(E=e.logo)!=null&&E.url||(P=e.logo)!=null&&P.publicId?"imagen":"texto",...e.diseno??{}};t.marca={linea1:((F=e.logo)==null?void 0:F.linea1)||"",acento:(($=e.logo)==null?void 0:$.acento)||"",bajada:((C=e.logo)==null?void 0:C.bajada)||"",...((A=e.diseno)==null?void 0:A.marca)??{}},!t.logo&&((v=e.logo)!=null&&v.url||(w=e.logo)!=null&&w.publicId)&&(t.logo={url:e.logo.url,publicId:e.logo.publicId,alt:e.logo.alt});let i=null,s=((D=e.negocio)==null?void 0:D.nombre)||"";const r={...e.textos??{}},o=l("div",{class:"asistente"});o.append(l("h1",{},["Diseño y marca"])),o.append(_e("Elegí cómo se ve tu tienda. A la derecha (o abajo en el celular) ves el cambio al instante. Se publica cuando tocás «Guardar cambios»."));const a=l("aside",{class:"asis-previa","aria-label":"Vista previa"}),c=Object.values(n.catalogo).find(S=>{var g;return S.visible!==!1&&((g=S.fotos)==null?void 0:g.length)})||Object.values(n.catalogo)[0],d=()=>{var T,R,X,V,U,be;ye(a),a.append(l("p",{class:"pv-rotulo"},[te("eye",16),"Vista previa de la tienda"]));const S=Fr(t);(T=e.aviso)!=null&&T.activo&&e.aviso.texto&&S.append(l("div",{class:"pv-aviso"},[e.aviso.texto])),S.append(l("div",{class:"pv-head"},[Hl({...e,negocio:{...e.negocio,nombre:s}},t,i==null?void 0:i.previa),te("shopping-cart",20)]));const g=(R=e.hero)==null?void 0:R[0],I=l("div",{class:"pv-hero"}),b=g!=null&&g.imagen?ot({url:g.imagen.url,publicId:g.imagen.publicId,cloud:(X=e.cloudinary)==null?void 0:X.cloudName,tamano:"grande"}):"";b&&(I.style.backgroundImage='linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("'+b+'")'),I.append(l("h3",{},[(g==null?void 0:g.titulo)||"Título de la portada"])),g!=null&&g.subtitulo&&I.append(l("p",{},[g.subtitulo])),I.append(l("span",{class:"pv-btn"},[(g==null?void 0:g.boton)||"Ver productos"])),S.append(I);const _=l("div",{class:"pv-sec"});if(_.append(l("h4",{class:"pv-titulo"},[r.departamentos||"Departamentos"])),_.append(l("p",{class:"pv-texto"},["Así se lee el texto común de la tienda, con su tamaño y tipo de letra."])),c){const Oe=(V=c.fotos)==null?void 0:V[0];_.append(zl(c,Object.values(n.promociones),Oe?ot({url:Oe.url,mini:Oe.mini,publicId:Oe.publicId,cloud:(U=e.cloudinary)==null?void 0:U.cloudName,tamano:"mini"}):"",((be=e.stock)==null?void 0:be.umbralBajo)??3))}S.append(_),a.append(S),Ds(t.colorTexto||"#1A1A1A",t.colorFondo||"#FFFFFF")<4.5&&a.append(l("p",{class:"aviso"},["Ojo: el texto se lee poco sobre ese fondo. Probá un texto más oscuro o un fondo más claro."]))},u=l("button",{class:"btn",type:"button"},["Guardar cambios"]),h=l("p",{class:"campo-error",role:"alert"}),p=Lr(["Logo","Colores","Letra","Textos"],(S,g)=>{var I;if(S===0){g.append(_e("El logo va arriba a la izquierda en todas las páginas de la tienda."));const b=l("div",{class:"opciones",role:"radiogroup","aria-label":"Tipo de logo"});for(const[_,k]of[["texto","Usar texto"],["imagen","Usar una imagen"]]){const T=l("input",{type:"radio",name:"logoModo",value:_});T.checked=t.logoModo===_,T.addEventListener("change",()=>{t.logoModo=_,p.mostrar(0),d()}),b.append(l("label",{class:"opcion"},[T,l("span",{},[k])]))}if(g.append(b),t.logoModo==="imagen"){const _=(i==null?void 0:i.previa)||(t.logo?ot({url:t.logo.url,publicId:t.logo.publicId,cloud:(I=e.cloudinary)==null?void 0:I.cloudName,tamano:"mini"}):"");_&&g.append(l("div",{class:"logo-actual"},[l("img",{src:_,alt:"Logo actual"})])),g.append(Ur(k=>{k.url?(t.logo={url:k.url,alt:s},i=null):i=k,p.mostrar(0),d()})),g.append(l("small",{class:"campo-ayuda"},["Sirve cualquier formato de imagen (PNG, JPG, WebP, SVG, AVIF…). Se ajusta solo a la barra, sin deformarse ni cortarse. Ideal: horizontal y con fondo transparente."]))}else{const _=t.marca;for(const[k,T,R]of[["linea1","Nombre en el logo","Ej: «PUNTO»"],["acento","Palabra en color","Va pegada y en el color principal. Ej: «BICI»"],["bajada","Bajada chica (opcional)","Una línea fina abajo. Ej: «MAR DEL PLATA»"]]){const X=ce(_[k]||"",{maxlength:"30"});X.addEventListener("input",()=>{_[k]=X.value,d()}),g.append(K({label:T,ayuda:R,input:X}))}}}if(S===1){g.append(_e("Elegí una combinación lista con un toque, o ajustá cada color a mano."));const b=l("div",{class:"paletas"});for(const _ of uv){const k=l("button",{type:"button",class:"paleta","aria-pressed":String(t.paleta===_.id)},[l("span",{class:"paleta-muestras","aria-hidden":"true"},[_.colorOscuro,_.colorPrincipal,_.colorFondo].map(T=>l("i",{style:"background:"+T}))),_.nombre]);k.addEventListener("click",()=>{Object.assign(t,{paleta:_.id,colorPrincipal:_.colorPrincipal,colorFondo:_.colorFondo,colorTexto:_.colorTexto,colorOscuro:_.colorOscuro}),p.mostrar(1),d()}),b.append(k)}g.append(b);for(const[_,k,T]of[["colorPrincipal","Color principal","Botones «Agregar al carrito», ofertas y detalles."],["colorOscuro","Color de la barra de arriba","La cabecera con el logo y la barra de avisos."],["colorFondo","Color de fondo","El fondo de las páginas."],["colorTexto","Color del texto","Títulos y textos comunes."]]){const R=l("input",{type:"color",value:t[_]||"#000000"});R.addEventListener("input",()=>{t[_]=R.value.toUpperCase(),t.paleta="propia",d()}),g.append(K({label:k,ayuda:T,input:l("div",{class:"color-fila"},[R,l("code",{},[t[_]||""])])}))}}if(S===2){g.append(_e("Todas son fáciles de leer en el celular. Tocá una y mirá la vista previa."));const b=(k,T,R)=>{const X=l("fieldset",{class:"opciones"});X.append(l("legend",{},[k]));for(const V of R){const U=l("input",{type:"radio",name:T,value:V.id});U.checked=t[T]===V.id,U.addEventListener("change",()=>{t[T]=V.id,d()}),X.append(l("label",{class:"opcion"},[U,l("span",{style:"font-family:"+V.pila+(V.cursiva?";font-style:italic;font-weight:800":"")},[V.nombre])]))}return X};g.append(b("Letra de los textos","fuente",Rs.filter(k=>!k.soloTitulos))),g.append(b("Letra de los títulos","fuenteTitulos",Rs));const _=l("fieldset",{class:"opciones opciones--fila"});_.append(l("legend",{},["Tamaño del texto"]));for(const[k,T]of Object.entries(Ns)){const R=l("input",{type:"radio",name:"tamano",value:k});R.checked=t.tamano===k,R.addEventListener("change",()=>{t.tamano=k,d()}),_.append(l("label",{class:"opcion"},[R,l("span",{},[T.nombre])]))}g.append(_)}if(S===3){g.append(_e("El nombre de la tienda y los textos fijos que se ven en botones, títulos y avisos."));const b=ce(s,{maxlength:"80"});b.addEventListener("input",()=>{s=b.value,d()}),g.append(K({label:"Nombre de la tienda",ayuda:"Aparece en la pestaña del navegador, en el pie y cuando compartís el link.",input:b}));const _=ce("",{type:"search",placeholder:"Buscar un texto…","aria-label":"Buscar un texto"});g.append(l("div",{class:"campo buscador"},[_]));const k=l("div",{class:"textos-lista"});for(const T of Object.keys(r).sort()){const R=ce(r[T],{maxlength:"2000"});R.addEventListener("input",()=>{r[T]=R.value,T==="departamentos"&&d()});const X=K({label:T.replace(/([A-Z])/g," $1").replace(/^./,V=>V.toUpperCase()),input:R});X.dataset.buscar=(T+" "+r[T]).toLowerCase(),k.append(X)}_.addEventListener("input",()=>{const T=_.value.trim().toLowerCase();k.querySelectorAll(".campo").forEach(R=>R.hidden=!!T&&!(R.dataset.buscar||"").includes(T))}),g.append(k)}g.append(h)},u),f=l("button",{class:"btn sec",type:"button"},["Volver al diseño original"]);f.addEventListener("click",async()=>{await Un({titulo:"¿Volver al diseño original?",cuerpo:"Vuelven los colores rojo y negro, la letra y el tamaño de siempre. El logo y los textos no cambian.",confirmar:"Volver al original"})&&(Object.assign(t,oa,{paleta:"punto-bici"}),p.mostrar(p.actual()),d())}),u.addEventListener("click",async()=>{if(!s.trim()){p.mostrar(3),h.textContent="La tienda necesita un nombre.";return}u.disabled=!0,u.setAttribute("aria-busy","true"),u.textContent="Guardando…";try{t.logoModo==="imagen"&&(i!=null&&i.archivo)&&(u.textContent="Subiendo logo…",t.logo={url:await sv(i.archivo),alt:s},i=null);const S=JSON.parse(JSON.stringify({...t,actualizado:Date.now()}));await ae(M(x,L("config")),{diseno:S,textos:r,"negocio/nombre":s.trim(),version:Date.now()}),ue("Diseño guardado. Ya se ve en la tienda."),Q()}catch(S){h.textContent=S instanceof Error?S.message:"No pudimos guardar. Probá de nuevo.",u.disabled=!1,u.removeAttribute("aria-busy"),u.textContent="Guardar cambios"}}),p.nav.append(f);const m=l("div",{class:"asis-cuerpo"});return m.append(l("div",{class:"card asis-panel"},[p.ol,p.panel,p.nav]),a),o.append(m),p.mostrar(0),d(),o}function Nv(n){var P,F,$,C,A,v,w,D,S;const e=n.config,t={id:"h1",titulo:"",activo:!0,...((P=e.hero)==null?void 0:P[0])??{}},i=(e.atajos??[]).slice(0,3).map(g=>({...g}));for(;i.length<3;)i.push({id:"a"+(i.length+1),titulo:"",href:"/productos"});const s={avisoActivo:((F=e.aviso)==null?void 0:F.activo)!==!1&&!!(($=e.aviso)!=null&&$.texto),avisoTexto:((C=e.aviso)==null?void 0:C.texto)||"",notaEnvio:((A=e.envio)==null?void 0:A.nota)||"",gratisDesde:(v=e.envio)!=null&&v.gratisDesde?String(e.envio.gratisDesde):"",whatsapp:((w=e.negocio)==null?void 0:w.whatsapp)||"",telefono:((D=e.negocio)==null?void 0:D.telefono)||"",direccion:((S=e.negocio)==null?void 0:S.direccion)||""};let r=null;const o=l("div",{class:"asistente"});o.append(l("h1",{},["Portada, avisos y textos"])),o.append(_e("Lo primero que ve quien entra a la tienda. Cuando tocás un campo, en la vista previa se marca qué parte cambia."));const a=l("aside",{class:"asis-previa","aria-label":"Vista previa"});let c="";const d=()=>{var T;ye(a),a.append(l("p",{class:"pv-rotulo"},[te("eye",16),"Así queda la página de inicio"]));const g=Fr(e.diseno),I=(R,X,V,U="")=>l("div",{class:"pv-zona "+U+(c===R?" on":""),"data-nombre":X},V);g.append(I("barra","Barra de avisos",[s.avisoActivo&&s.avisoTexto?s.avisoTexto:"(barra de avisos apagada)"],"pv-aviso"+(s.avisoActivo?"":" pv-apagado"))),g.append(l("div",{class:"pv-head"},[Hl(e,e.diseno),te("shopping-cart",20)]));const b=I("hero","Portada",[],"pv-hero"),_=(r==null?void 0:r.previa)||(t.imagen?ot({url:t.imagen.url,publicId:t.imagen.publicId,cloud:(T=e.cloudinary)==null?void 0:T.cloudName,tamano:"grande"}):"");_&&(b.style.backgroundImage='linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("'+_+'")'),b.append(l("h3",{},[t.titulo||"Título de la portada"])),t.subtitulo&&b.append(l("p",{},[t.subtitulo])),t.boton&&b.append(l("span",{class:"pv-btn"},[t.boton])),g.append(b),g.append(I("atajos","Atajos",i.filter(R=>R.titulo).map(R=>l("div",{class:"pv-atajo"},[l("strong",{},[R.titulo]),R.texto?l("small",{},[R.texto]):""])),"pv-atajos")),g.append(I("envios","Envíos",[l("strong",{},["Envíos"]),l("small",{},[s.notaEnvio||"Sin nota de envíos"]),s.gratisDesde?l("small",{},["Gratis desde "+xs(Number(s.gratisDesde))]):""],"pv-sec pv-info")),g.append(I("contacto","Contacto",[l("strong",{},["Contacto"]),l("small",{},[s.direccion||"Dirección"]),l("small",{},[s.whatsapp?"WhatsApp "+s.whatsapp:"Sin WhatsApp"]),s.telefono?l("small",{},["Tel. "+s.telefono]):""],"pv-sec pv-info pv-pie")),a.append(g);const k=g.querySelector(".pv-zona.on");k&&matchMedia("(min-width:1024px)").matches&&k.scrollIntoView({block:"nearest"})},u=(g,I)=>(g.addEventListener("focusin",()=>{c=I,d()}),g),h=(g,I,b={})=>{const _=ce(g,b);return _.addEventListener("input",()=>{I(_.value),d()}),_},p=l("button",{class:"btn",type:"button"},["Guardar cambios"]),f=l("p",{class:"campo-error",role:"alert"}),m=Lr(["Barra de avisos","Portada","Atajos","Envíos","Contacto"],(g,I)=>{var b;if(g===0){I.append(_e("La franja finita arriba de todo. Sirve para avisos cortos: «Envíos gratis en MdP», «Cerrado el feriado»."));const _=l("input",{type:"checkbox"});_.checked=s.avisoActivo,_.addEventListener("change",()=>{s.avisoActivo=_.checked,c="barra",d()}),I.append(u(l("label",{class:"interruptor"},[_,l("span",{},["Mostrar la barra de avisos"])]),"barra")),I.append(u(K({label:"Texto del aviso",input:h(s.avisoTexto,k=>s.avisoTexto=k,{maxlength:"140"})}),"barra"))}if(g===1){I.append(_e("El cartel grande de la página de inicio: imagen, título, frase y botón."));const _=(r==null?void 0:r.previa)||(t.imagen?ot({url:t.imagen.url,mini:t.imagen.mini,publicId:t.imagen.publicId,cloud:(b=e.cloudinary)==null?void 0:b.cloudName,tamano:"mini"}):""),k=u(l("div",{class:"campo",tabindex:"-1"},[l("span",{},["Imagen de portada"])]),"hero");_&&k.append(l("div",{class:"logo-actual"},[l("img",{src:_,alt:""})])),k.append(Ur(T=>{T.url?(t.imagen={url:T.url,alt:t.titulo},r=null):r=T,c="hero",m.mostrar(1),d()})),k.append(l("small",{class:"campo-ayuda"},["Mejor una foto horizontal. Le ponemos un velo oscuro para que el texto se lea."])),I.append(k),I.append(u(K({label:"Título",ayuda:"Corto y en mayúsculas queda mejor. Ej: «TODO PARA TU BICI».",input:h(t.titulo,T=>t.titulo=T,{maxlength:"60"})}),"hero")),I.append(u(K({label:"Frase de abajo",input:h(t.subtitulo||"",T=>t.subtitulo=T,{maxlength:"140"})}),"hero")),I.append(l("div",{class:"fila-campos"},[u(K({label:"Texto del botón",input:h(t.boton||"",T=>t.boton=T,{maxlength:"30"})}),"hero"),u(K({label:"A dónde lleva",ayuda:"Ej: /productos, /ofertas o /servicios",input:h(t.botonHref||"/productos",T=>t.botonHref=T)}),"hero")]))}g===2&&(I.append(_e("Tres accesos rápidos debajo de la portada. Ej: «Service» → /servicios.")),i.forEach((_,k)=>{const T=l("fieldset",{class:"grupo"},[l("legend",{},["Atajo "+(k+1)])]);T.append(u(K({label:"Título",input:h(_.titulo,R=>_.titulo=R,{maxlength:"40"})}),"atajos")),T.append(u(K({label:"Texto chico",input:h(_.texto||"",R=>_.texto=R,{maxlength:"80"})}),"atajos")),T.append(u(K({label:"A dónde lleva",input:h(_.href,R=>_.href=R)}),"atajos")),I.append(T)})),g===3&&(I.append(_e("Se lee en el carrito y en la ficha de cada producto, donde dice cómo llega la compra.")),I.append(u(K({label:"Nota de envíos",input:h(s.notaEnvio,_=>s.notaEnvio=_,{maxlength:"200"})}),"envios")),I.append(u(K({label:"Envío gratis desde ($, opcional)",input:h(s.gratisDesde,_=>s.gratisDesde=_.replace(/\D/g,""),{inputmode:"numeric"})}),"envios"))),g===4&&(I.append(_e("Va en el pie de la tienda y en el botón verde de WhatsApp.")),I.append(u(K({label:"WhatsApp",ayuda:"Con código de país, sin espacios. Ej: 5492231234567",input:h(s.whatsapp,_=>s.whatsapp=_,{inputmode:"tel",maxlength:"20"})}),"contacto")),I.append(u(K({label:"Teléfono",input:h(s.telefono,_=>s.telefono=_,{inputmode:"tel"})}),"contacto")),I.append(u(K({label:"Dirección del local",input:h(s.direccion,_=>s.direccion=_)}),"contacto"))),I.append(f)},p);p.addEventListener("click",async()=>{p.disabled=!0,p.setAttribute("aria-busy","true"),p.textContent="Guardando…";try{if(r!=null&&r.archivo){p.textContent="Subiendo foto…";const b=await Ml(x,r.archivo,{lado:F_});t.imagen={url:b.url,mini:b.mini,alt:t.titulo},r=null}const g=[...e.hero??[]];g[0]=t;const I=[...i.filter(b=>b.titulo.trim()),...(e.atajos??[]).slice(3)];await ae(M(x,L("config")),JSON.parse(JSON.stringify({aviso:{activo:s.avisoActivo,texto:s.avisoTexto},hero:g,atajos:I,"envio/nota":s.notaEnvio,"envio/gratisDesde":s.gratisDesde?Number(s.gratisDesde):null,"negocio/whatsapp":s.whatsapp.replace(/\D/g,""),"negocio/telefono":s.telefono,"negocio/direccion":s.direccion,version:Date.now()}))),ue("Portada guardada. Ya se ve en la tienda."),Q()}catch(g){f.textContent=g instanceof Error?g.message:"No pudimos guardar. Probá de nuevo.",p.disabled=!1,p.removeAttribute("aria-busy"),p.textContent="Guardar cambios"}});const E=l("div",{class:"asis-cuerpo"});return E.append(l("div",{class:"card asis-panel"},[m.ol,m.panel,m.nav]),a),o.append(E),m.mostrar(0),d(),o}function Ov(n){var r;const e=l("div");e.append(l("h1",{},["Pedidos"]));const t=l("table",{class:"tabla-tarjetas"});t.append(l("caption",{class:"sr"},["Pedidos"]));const i=l("thead");i.append(l("tr",{},[l("th",{scope:"col"},["N°"]),l("th",{scope:"col"},["Fecha"]),l("th",{scope:"col"},["Cliente"]),l("th",{scope:"col"},["Estado"]),l("th",{scope:"col"},["Total"]),l("th",{scope:"col"},["Acción"])])),t.append(i);const s=l("tbody");for(const o of Object.values(n.pedidos).sort((a,c)=>(c.creado||0)-(a.creado||0))){const a=l("tr"),c=l("div",{class:"fila"});for(const h of C_(o.estado)){const p=l("button",{class:h==="cancelado"||h==="reembolsado"?"btn sec":"btn",type:"button"},[ta(h)]);p.addEventListener("click",async()=>{if((h==="cancelado"||h==="reembolsado")&&!await Un({titulo:h==="cancelado"?`¿Cancelar el pedido ${o.id}?`:`¿Marcar ${o.id} como reembolsado?`,cuerpo:h==="cancelado"?"El pedido pasa a “Cancelado”. Si ya se había descontado el stock, se devuelve solo. Esto no devuelve la plata: hacelo desde tu cuenta de Mercado Pago.":"Solo marca el pedido y devuelve el stock. No mueve plata: primero devolvé el pago desde Mercado Pago.",confirmar:h==="cancelado"?"Cancelar pedido":"Marcar reembolsado",peligro:!0}))return;const f=await(ne==null?void 0:ne.getIdToken()),m=await fetch(Mt("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${f}`},body:JSON.stringify({accion:"pedido",id:o.id,estado:h})});m.status===409?ue("El pedido ya cambió de estado. Actualizamos la lista."):m.ok&&h==="preparando"&&ue(`Pedido ${o.id}: ahora está en preparación.`),Q()}),c.append(p)}const d=o.creado?new Date(o.creado).toLocaleString("es-AR",{timeZone:"America/Argentina/Buenos_Aires",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"",u=new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(o.total||0);a.append(l("th",{scope:"row","data-etiqueta":"N°"},[o.id]),l("td",{"data-etiqueta":"Fecha"},[d]),l("td",{"data-etiqueta":"Cliente"},[((r=o.cliente)==null?void 0:r.nombre)||""]),l("td",{"data-etiqueta":"Estado"},[l("span",{class:"ad-badge ad-badge--"+(["entregado","listo"].includes(o.estado)?"exito":["cancelado","reembolsado","rechazado"].includes(o.estado)?"neutro":o.estado==="pendiente"?"aviso":"info")},[ta(o.estado)])]),l("td",{"data-etiqueta":"Total"},[u]),l("td",{"data-etiqueta":"Acción"},[c])),s.append(a)}return t.append(s),Object.keys(n.pedidos).length||e.append(l("p",{},["No hay pedidos todavía."])),e.append(t),e}function Dv(n){const e=l("div");e.append(l("h1",{},["Turnos de service"]));const t={nuevo:"contactado",contactado:"hecho"},i={nuevo:"Marcar contactado",contactado:"Marcar hecho"};Object.keys(n.turnos).length||e.append(l("p",{},["No hay turnos nuevos. Cuando alguien pida uno desde la tienda, aparece acá."]));for(const s of Object.values(n.turnos)){const r=l("div",{class:"card"});r.append(l("p",{},[`${s.id} · ${s.nombre||""} · ${s.servicio||""} · ${s.estado||"nuevo"}`]));const o=t[s.estado||"nuevo"];if(o){const a=l("button",{class:"btn",type:"button"},[i[s.estado||"nuevo"]]);a.addEventListener("click",async()=>{const c=await(ne==null?void 0:ne.getIdToken());(await fetch(Mt("/api/admin-accion"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${c}`},body:JSON.stringify({accion:"turno",id:s.id,estado:o})})).ok?ue(`Turno ${s.id}: marcado como ${o}.`):ue("No pudimos actualizar el turno."),Q()}),r.append(a)}e.append(r)}e.append(l("h2",{},["Avisos de stock"])),Object.keys(n.avisos).length||e.append(l("p",{},["Nadie pidió que le avisemos todavía."]));for(const s of Object.values(n.avisos))e.append(l("div",{},[`${s.productoId} · ${s.contacto}`]));e.append(l("h2",{},["Arrepentimientos"])),e.append(l("p",{class:"aviso"},["Por ahora el estado se gestiona fuera del panel."])),Object.keys(n.arrepentimientos).length||e.append(l("p",{},["No hay arrepentimientos. Si un cliente usa el botón de arrepentimiento, lo ves acá."]));for(const s of Object.values(n.arrepentimientos))e.append(l("div",{},[`${s.codigo} · ${s.pedido} · ${s.email}`]));return e}
