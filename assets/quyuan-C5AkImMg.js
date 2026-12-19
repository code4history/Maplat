const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/gaussian-renderer-Do76kjPl-DkmJxQGK-Dp4cGPme.js","assets/index-BT_xbCdK.js","assets/index-DXui_9mw.css"])))=>i.map(i=>d[i]);
import{_ as Ol}from"./index-BT_xbCdK.js";class Ia extends HTMLElement{_shadowRoot;_connected=!1;constructor(){super(),this._shadowRoot=this.attachShadow({mode:"open"})}connectedCallback(){this._connected?this.render():(this._connected=!0,this.render(),this.firstUpdated())}disconnectedCallback(){this._connected=!1}attributeChangedCallback(e,t,r){t!==r&&this.render()}firstUpdated(){}html(e,...t){return e.reduce((r,n,s)=>r+n+(t[s]||""),"")}css(e,...t){return`<style>${e.reduce((r,n,s)=>r+n+(t[s]||""),"")}</style>`}updateShadowRoot(e){this._shadowRoot.innerHTML=e}query(e){return this._shadowRoot.querySelector(e)}queryAll(e){return this._shadowRoot.querySelectorAll(e)}dispatch(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}}const Dl=["image","panorama","youtube","video","3dmodel","gaussian"];function Ul(i){const e=i.getAttribute("image-type")??"",t={url:i.getAttribute("image-url")??"",type:Dl.includes(e)?e:"image",thumbnailUrl:i.getAttribute("thumbnail-url")??"",caption:i.getAttribute("caption")??"",fitToContainer:i.hasAttribute("fit-to-container"),debugMode:i.hasAttribute("debug-mode")},r=i.getAttribute("material-url");r!==null&&(t.materialUrl=r);const n=i.getAttribute("camera-position");n!==null&&(t.cameraPosition=n);const s=i.getAttribute("camera-target");return s!==null&&(t.cameraTarget=s),i.hasAttribute("show-texture")&&(t.showTexture=i.getAttribute("show-texture")==="true"),t}function Fl(i){return{...i,url:i.url??"",type:Dl.includes(i.type)?i.type:"image",thumbnailUrl:i.thumbnailUrl??"",caption:i.caption??"",fitToContainer:i.fitToContainer??!1,debugMode:i.debugMode??!1}}function Bi(i,e,t){return e<=0?0:t?(i%e+e)%e:Math.min(Math.max(i,0),e-1)}function kl(i,e,t,r){return Bi(i+e,t,r)}function $r(i,e,t){if(e<=0)return[];const r=[];for(let n=0;n<e;n++){let s=n-i;t&&e>1&&(s=(s%e+e)%e,s>e/2&&(s-=e)),r.push(s)}return r}const Bl=8,sh=4,ah=480;function zs(i){return i>0&&i<ah?sh:Bl}function zl(i,e,t,r=Bl){let n="none";return!t&&i>r?n="counter":!t&&i>1&&(n="dots"),{showBar:i>1||e!=="",caption:e,indicator:n}}function Vl(i,e,t,r,n,s){const a=i.getRootNode().activeElement,o=a instanceof HTMLElement&&a.classList.contains("cc-bar-dot")&&i.contains(a)?Number(a.dataset.index):-1;if(i.replaceChildren(),!e.showBar)return;const c=document.createElement("div");c.className=s==="viewer"?"cc-bar cc-bar--viewer":"cc-bar cc-bar--slider";const l=document.createElement("div");l.className="cc-bar-caption",l.textContent=e.caption,s==="slider"&&e.caption&&(l.title=e.caption);const h=document.createElement("div");if(h.className="cc-bar-indicator",e.indicator==="counter"){const m=document.createElement("span");m.className="cc-bar-counter",m.tabIndex=-1,m.textContent=`${t+1} / ${r}`,h.appendChild(m)}else if(e.indicator==="dots")for(let m=0;m<r;m++){const p=document.createElement("button");p.type="button",p.className="cc-bar-dot",p.dataset.index=String(m),p.setAttribute("aria-label",`Slide ${m+1}`),m===t&&p.setAttribute("aria-current","true"),p.addEventListener("click",()=>n(m)),h.appendChild(p)}c.append(l,h),i.appendChild(c),o>=0&&h.querySelector(`.cc-bar-dot[data-index="${o}"]`)?.focus({preventScroll:!0})}const Hl=`
.cc-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
}
.cc-bar-caption {
  flex: 1 1 auto;
  min-width: 0;
}
.cc-bar--slider .cc-bar-caption {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cc-bar--viewer .cc-bar-caption {
  white-space: normal;
  overflow-wrap: anywhere;
}
.cc-bar-indicator {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 0;
}
.cc-bar-counter {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
/* 当たり判定は 24px 四方（WCAG 2.5.8）。見た目の点は ::before の 8px */
.cc-bar-dot {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  /* button の既定の文字色（黒）ではなく、帯の文字色を受け継ぐ。スライダーは自前で主題色を指定する */
  color: inherit;
  background: transparent;
  cursor: pointer;
}
.cc-bar-dot::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.35;
}
.cc-bar-dot[aria-current='true']::before {
  opacity: 1;
}
.cc-bar-dot:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
`,tt={dragThresholdPx:8,swipeCommitRatio:.2,swipeVelocityPxPerMs:.35,slideTransitionMs:250,slideAutoplayMs:5e3,dampingFactor:.9,dampingReferenceHz:60,rotateSpeed:1,panSpeed:1,wheelZoomStep:.0015,imageMinZoom:.25,imageMaxZoom:8,panoramaMaxPitchDeg:85,panoramaMinFovDeg:30,panoramaMaxFovDeg:100,doubleTapMs:300,doubleTapSlopPx:24,barHideDelayMs:3e3},ho={ja:"1 本指／左ドラッグ：回転／移動　2 本指／右ドラッグ：平行移動　ホイール／ピンチ：拡大縮小　ダブルクリック／ダブルタップ：初期表示に戻す",en:"One finger / left drag: rotate / move  Two fingers / right drag: pan  Wheel / pinch: zoom  Double-click / double-tap: reset view"},uo={ja:{pointerImage:["ドラッグ（1 本指・2 本指・左右のボタン）：移動","ホイール／ピンチ：拡大縮小","ダブルクリック／ダブルタップ：画面に合わせる"],pointer3d:["1 本指／左ドラッグ：回転","2 本指／右ドラッグ：平行移動","ホイール／ピンチ：近づく・離れる","ダブルクリック／ダブルタップ：初期の視点に戻す"],pointerPanorama:["ドラッグ：見回す","ホイール／ピンチ：視野を広げる・狭める","ダブルクリック／ダブルタップ：初期の向きに戻す"],keys:["← →：前・次","Esc：閉じる","?：この説明"],zoomKeys:["+ −：拡大・縮小"],resetKeysImage:["0：画面に合わせる"],resetKeys3d:["0：初期の視点に戻す"],resetKeysPanorama:["0：初期の向きに戻す"],rotateKeys:["L R：左・右へ回転"]},en:{pointerImage:["Drag (one or two fingers, left or right button): move","Wheel / pinch: zoom","Double-click / double-tap: fit to screen"],pointer3d:["One finger / left drag: rotate","Two fingers / right drag: pan","Wheel / pinch: move closer or farther","Double-click / double-tap: reset camera"],pointerPanorama:["Drag: look around","Wheel / pinch: change the field of view","Double-click / double-tap: reset direction"],keys:["← →: previous / next","Esc: close","?: this help"],zoomKeys:["+ −: zoom in / out"],resetKeysImage:["0: fit to screen"],resetKeys3d:["0: reset camera"],resetKeysPanorama:["0: reset direction"],rotateKeys:["L R: rotate left / right"]}},Na="186",oh=0,po=1,lh=2,Rn=1,ch=2,Cr=3,Ci=0,Pt=1,fi=2,gi=0,Or=1,fo=2,mo=3,go=4,hh=5,hr=100,uh=101,dh=102,ph=103,fh=104,mh=200,gh=201,vh=202,_h=203,Gl=204,Wl=205,yh=206,xh=207,bh=208,Sh=209,Mh=210,wh=211,Eh=212,Th=213,Ah=214,Vs=0,Hs=1,Gs=2,zr=3,Ws=4,js=5,Xs=6,Ks=7,Oa=0,Rh=1,Lh=2,ni=0,jl=1,Xl=2,Kl=3,ql=4,Yl=5,Zl=6,$l=7,Jl=300,Gi=301,mr=302,ns=303,ss=304,qn=306,Fn=1e3,mi=1001,qs=1002,wt=1003,Ch=1004,Jr=1005,At=1006,as=1007,zi=1008,g_=1008,Ut=1009,Ql=1010,ec=1011,Vr=1012,Da=1013,si=1014,ii=1015,ai=1016,Ua=1017,Fa=1018,Hr=1020,tc=35902,ic=35899,rc=1021,nc=1022,Yt=1023,yi=1026,Vi=1027,sc=1028,ka=1029,Wi=1030,Ba=1031,za=1033,Ln=33776,Cn=33777,Pn=33778,In=33779,Ys=35840,Zs=35841,$s=35842,Js=35843,Qs=36196,ea=37492,ta=37496,ia=37488,ra=37489,kn=37490,na=37491,sa=37808,aa=37809,oa=37810,la=37811,ca=37812,ha=37813,ua=37814,da=37815,pa=37816,fa=37817,ma=37818,ga=37819,va=37820,_a=37821,ya=36492,xa=36494,ba=36495,Sa=36283,Ma=36284,Bn=36285,wa=36286,Ph=3200,zn=0,Ih=1,Li="",St="srgb",Vn="srgb-linear",Hn="linear",rt="srgb",os=7680,Nh=519,Oh=512,Dh=513,Uh=514,Va=515,Fh=516,kh=517,Ha=518,Bh=519,zh=35044,vo="300 es",ri=2e3,Gr=2001;function Vh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Wr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Hh(){const i=Wr("canvas");return i.style.display="block",i}const _o={};function yo(...i){const e="THREE."+i.shift();console.log(e,...i)}function ac(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function He(...i){i=ac(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function et(...i){i=ac(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function pr(...i){const e=i.join(" ");e in _o||(_o[e]=!0,He(...i))}function Gh(i,e,t){return new Promise(function(r,n){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:n();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:r()}}setTimeout(s,t)})}const Wh={[Vs]:Hs,[Gs]:Xs,[Ws]:Ks,[zr]:js,[Hs]:Vs,[Xs]:Gs,[Ks]:Ws,[js]:zr};class ji{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const r=this._listeners;r[e]===void 0&&(r[e]=[]),r[e].indexOf(t)===-1&&r[e].push(t)}hasEventListener(e,t){const r=this._listeners;return r===void 0?!1:r[e]!==void 0&&r[e].indexOf(t)!==-1}removeEventListener(e,t){const r=this._listeners;if(r===void 0)return;const n=r[e];if(n!==void 0){const s=n.indexOf(t);s!==-1&&n.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const r=t[e.type];if(r!==void 0){e.target=this;const n=r.slice(0);for(let s=0,a=n.length;s<a;s++)n[s].call(this,e);e.target=null}}}const Et=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let xo=1234567;const Dr=Math.PI/180,jr=180/Math.PI;function vr(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(Et[i&255]+Et[i>>8&255]+Et[i>>16&255]+Et[i>>24&255]+"-"+Et[e&255]+Et[e>>8&255]+"-"+Et[e>>16&15|64]+Et[e>>24&255]+"-"+Et[t&63|128]+Et[t>>8&255]+"-"+Et[t>>16&255]+Et[t>>24&255]+Et[r&255]+Et[r>>8&255]+Et[r>>16&255]+Et[r>>24&255]).toLowerCase()}function Ze(i,e,t){return Math.max(e,Math.min(t,i))}function Ga(i,e){return(i%e+e)%e}function jh(i,e,t,r,n){return r+(i-e)*(n-r)/(t-e)}function Xh(i,e,t){return i!==e?(t-i)/(e-i):0}function Ur(i,e,t){return(1-t)*i+t*e}function Kh(i,e,t,r){return Ur(i,e,1-Math.exp(-t*r))}function qh(i,e=1){return e-Math.abs(Ga(i,e*2)-e)}function Yh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Zh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function $h(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Jh(i,e){return i+Math.random()*(e-i)}function Qh(i){return i*(.5-Math.random())}function eu(i){i!==void 0&&(xo=i);let e=xo+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function tu(i){return i*Dr}function iu(i){return i*jr}function ru(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function nu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function su(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function au(i,e,t,r,n){const s=Math.cos,a=Math.sin,o=s(t/2),c=a(t/2),l=s((e+r)/2),h=a((e+r)/2),m=s((e-r)/2),p=a((e-r)/2),v=s((r-e)/2),y=a((r-e)/2);switch(n){case"XYX":i.set(o*h,c*m,c*p,o*l);break;case"YZY":i.set(c*p,o*h,c*m,o*l);break;case"ZXZ":i.set(c*m,c*p,o*h,o*l);break;case"XZX":i.set(o*h,c*y,c*v,o*l);break;case"YXY":i.set(c*v,o*h,c*y,o*l);break;case"ZYZ":i.set(c*y,c*v,o*h,o*l);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function ur(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Lt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}const Kt={DEG2RAD:Dr,RAD2DEG:jr,generateUUID:vr,clamp:Ze,euclideanModulo:Ga,mapLinear:jh,inverseLerp:Xh,lerp:Ur,damp:Kh,pingpong:qh,smoothstep:Yh,smootherstep:Zh,randInt:$h,randFloat:Jh,randFloatSpread:Qh,seededRandom:eu,degToRad:tu,radToDeg:iu,isPowerOfTwo:ru,ceilPowerOfTwo:nu,floorPowerOfTwo:su,setQuaternionFromProperEuler:au,normalize:Lt,denormalize:ur},oc=class{constructor(i=0,e=0){this.x=i,this.y=e}get width(){return this.x}set width(i){this.x=i}get height(){return this.y}set height(i){this.y=i}set(i,e){return this.x=i,this.y=e,this}setScalar(i){return this.x=i,this.y=i,this}setX(i){return this.x=i,this}setY(i){return this.y=i,this}setComponent(i,e){switch(i){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+i)}return this}getComponent(i){switch(i){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+i)}}clone(){return new this.constructor(this.x,this.y)}copy(i){return this.x=i.x,this.y=i.y,this}add(i){return this.x+=i.x,this.y+=i.y,this}addScalar(i){return this.x+=i,this.y+=i,this}addVectors(i,e){return this.x=i.x+e.x,this.y=i.y+e.y,this}addScaledVector(i,e){return this.x+=i.x*e,this.y+=i.y*e,this}sub(i){return this.x-=i.x,this.y-=i.y,this}subScalar(i){return this.x-=i,this.y-=i,this}subVectors(i,e){return this.x=i.x-e.x,this.y=i.y-e.y,this}multiply(i){return this.x*=i.x,this.y*=i.y,this}multiplyScalar(i){return this.x*=i,this.y*=i,this}divide(i){return this.x/=i.x,this.y/=i.y,this}divideScalar(i){return this.multiplyScalar(1/i)}applyMatrix3(i){const e=this.x,t=this.y,r=i.elements;return this.x=r[0]*e+r[3]*t+r[6],this.y=r[1]*e+r[4]*t+r[7],this}min(i){return this.x=Math.min(this.x,i.x),this.y=Math.min(this.y,i.y),this}max(i){return this.x=Math.max(this.x,i.x),this.y=Math.max(this.y,i.y),this}clamp(i,e){return this.x=Ze(this.x,i.x,e.x),this.y=Ze(this.y,i.y,e.y),this}clampScalar(i,e){return this.x=Ze(this.x,i,e),this.y=Ze(this.y,i,e),this}clampLength(i,e){const t=this.length();return this.divideScalar(t||1).multiplyScalar(Ze(t,i,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(i){return this.x*i.x+this.y*i.y}cross(i){return this.x*i.y-this.y*i.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(i){const e=Math.sqrt(this.lengthSq()*i.lengthSq());if(e===0)return Math.PI/2;const t=this.dot(i)/e;return Math.acos(Ze(t,-1,1))}distanceTo(i){return Math.sqrt(this.distanceToSquared(i))}distanceToSquared(i){const e=this.x-i.x,t=this.y-i.y;return e*e+t*t}manhattanDistanceTo(i){return Math.abs(this.x-i.x)+Math.abs(this.y-i.y)}setLength(i){return this.normalize().multiplyScalar(i)}lerp(i,e){return this.x+=(i.x-this.x)*e,this.y+=(i.y-this.y)*e,this}lerpVectors(i,e,t){return this.x=i.x+(e.x-i.x)*t,this.y=i.y+(e.y-i.y)*t,this}equals(i){return i.x===this.x&&i.y===this.y}fromArray(i,e=0){return this.x=i[e],this.y=i[e+1],this}toArray(i=[],e=0){return i[e]=this.x,i[e+1]=this.y,i}fromBufferAttribute(i,e){return this.x=i.getX(e),this.y=i.getY(e),this}rotateAround(i,e){const t=Math.cos(e),r=Math.sin(e),n=this.x-i.x,s=this.y-i.y;return this.x=n*t-s*r+i.x,this.y=n*r+s*t+i.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};oc.prototype.isVector2=!0;let Je=oc;class _r{constructor(e=0,t=0,r=0,n=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=r,this._w=n}static slerpFlat(e,t,r,n,s,a,o){let c=r[n+0],l=r[n+1],h=r[n+2],m=r[n+3],p=s[a+0],v=s[a+1],y=s[a+2],f=s[a+3];if(m!==f||c!==p||l!==v||h!==y){let u=c*p+l*v+h*y+m*f;u<0&&(p=-p,v=-v,y=-y,f=-f,u=-u);let d=1-o;if(u<.9995){const S=Math.acos(u),A=Math.sin(S);d=Math.sin(d*S)/A,o=Math.sin(o*S)/A,c=c*d+p*o,l=l*d+v*o,h=h*d+y*o,m=m*d+f*o}else{c=c*d+p*o,l=l*d+v*o,h=h*d+y*o,m=m*d+f*o;const S=1/Math.sqrt(c*c+l*l+h*h+m*m);c*=S,l*=S,h*=S,m*=S}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=m}static multiplyQuaternionsFlat(e,t,r,n,s,a){const o=r[n],c=r[n+1],l=r[n+2],h=r[n+3],m=s[a],p=s[a+1],v=s[a+2],y=s[a+3];return e[t]=o*y+h*m+c*v-l*p,e[t+1]=c*y+h*p+l*m-o*v,e[t+2]=l*y+h*v+o*p-c*m,e[t+3]=h*y-o*m-c*p-l*v,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,r,n){return this._x=e,this._y=t,this._z=r,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const r=e._x,n=e._y,s=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(r/2),h=o(n/2),m=o(s/2),p=c(r/2),v=c(n/2),y=c(s/2);switch(a){case"XYZ":this._x=p*h*m+l*v*y,this._y=l*v*m-p*h*y,this._z=l*h*y+p*v*m,this._w=l*h*m-p*v*y;break;case"YXZ":this._x=p*h*m+l*v*y,this._y=l*v*m-p*h*y,this._z=l*h*y-p*v*m,this._w=l*h*m+p*v*y;break;case"ZXY":this._x=p*h*m-l*v*y,this._y=l*v*m+p*h*y,this._z=l*h*y+p*v*m,this._w=l*h*m-p*v*y;break;case"ZYX":this._x=p*h*m-l*v*y,this._y=l*v*m+p*h*y,this._z=l*h*y-p*v*m,this._w=l*h*m+p*v*y;break;case"YZX":this._x=p*h*m+l*v*y,this._y=l*v*m+p*h*y,this._z=l*h*y-p*v*m,this._w=l*h*m-p*v*y;break;case"XZY":this._x=p*h*m-l*v*y,this._y=l*v*m-p*h*y,this._z=l*h*y+p*v*m,this._w=l*h*m+p*v*y;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const r=t/2,n=Math.sin(r);return this._x=e.x*n,this._y=e.y*n,this._z=e.z*n,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,r=t[0],n=t[4],s=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],m=t[10],p=r+o+m;if(p>0){const v=.5/Math.sqrt(p+1);this._w=.25/v,this._x=(h-c)*v,this._y=(s-l)*v,this._z=(a-n)*v}else if(r>o&&r>m){const v=2*Math.sqrt(1+r-o-m);this._w=(h-c)/v,this._x=.25*v,this._y=(n+a)/v,this._z=(s+l)/v}else if(o>m){const v=2*Math.sqrt(1+o-r-m);this._w=(s-l)/v,this._x=(n+a)/v,this._y=.25*v,this._z=(c+h)/v}else{const v=2*Math.sqrt(1+m-r-o);this._w=(a-n)/v,this._x=(s+l)/v,this._y=(c+h)/v,this._z=.25*v}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let r=e.dot(t)+1;return r<1e-8?(r=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=r):(this._x=0,this._y=-e.z,this._z=e.y,this._w=r)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=r),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ze(this.dot(e),-1,1)))}rotateTowards(e,t){const r=this.angleTo(e);if(r===0)return this;const n=Math.min(1,t/r);return this.slerp(e,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const r=e._x,n=e._y,s=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=r*h+a*o+n*l-s*c,this._y=n*h+a*c+s*o-r*l,this._z=s*h+a*l+r*c-n*o,this._w=a*h-r*o-n*c-s*l,this._onChangeCallback(),this}slerp(e,t){let r=e._x,n=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(r=-r,n=-n,s=-s,a=-a,o=-o);let c=1-t;if(o<.9995){const l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+r*t,this._y=this._y*c+n*t,this._z=this._z*c+s*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+r*t,this._y=this._y*c+n*t,this._z=this._z*c+s*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,r){return this.copy(e).slerp(t,r)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),r=Math.random(),n=Math.sqrt(1-r),s=Math.sqrt(r);return this.set(n*Math.sin(e),n*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const lc=class{constructor(i=0,e=0,t=0){this.x=i,this.y=e,this.z=t}set(i,e,t){return t===void 0&&(t=this.z),this.x=i,this.y=e,this.z=t,this}setScalar(i){return this.x=i,this.y=i,this.z=i,this}setX(i){return this.x=i,this}setY(i){return this.y=i,this}setZ(i){return this.z=i,this}setComponent(i,e){switch(i){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+i)}return this}getComponent(i){switch(i){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+i)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(i){return this.x=i.x,this.y=i.y,this.z=i.z,this}add(i){return this.x+=i.x,this.y+=i.y,this.z+=i.z,this}addScalar(i){return this.x+=i,this.y+=i,this.z+=i,this}addVectors(i,e){return this.x=i.x+e.x,this.y=i.y+e.y,this.z=i.z+e.z,this}addScaledVector(i,e){return this.x+=i.x*e,this.y+=i.y*e,this.z+=i.z*e,this}sub(i){return this.x-=i.x,this.y-=i.y,this.z-=i.z,this}subScalar(i){return this.x-=i,this.y-=i,this.z-=i,this}subVectors(i,e){return this.x=i.x-e.x,this.y=i.y-e.y,this.z=i.z-e.z,this}multiply(i){return this.x*=i.x,this.y*=i.y,this.z*=i.z,this}multiplyScalar(i){return this.x*=i,this.y*=i,this.z*=i,this}multiplyVectors(i,e){return this.x=i.x*e.x,this.y=i.y*e.y,this.z=i.z*e.z,this}applyEuler(i){return this.applyQuaternion(bo.setFromEuler(i))}applyAxisAngle(i,e){return this.applyQuaternion(bo.setFromAxisAngle(i,e))}applyMatrix3(i){const e=this.x,t=this.y,r=this.z,n=i.elements;return this.x=n[0]*e+n[3]*t+n[6]*r,this.y=n[1]*e+n[4]*t+n[7]*r,this.z=n[2]*e+n[5]*t+n[8]*r,this}applyNormalMatrix(i){return this.applyMatrix3(i).normalize()}applyMatrix4(i){const e=this.x,t=this.y,r=this.z,n=i.elements,s=1/(n[3]*e+n[7]*t+n[11]*r+n[15]);return this.x=(n[0]*e+n[4]*t+n[8]*r+n[12])*s,this.y=(n[1]*e+n[5]*t+n[9]*r+n[13])*s,this.z=(n[2]*e+n[6]*t+n[10]*r+n[14])*s,this}applyQuaternion(i){const e=this.x,t=this.y,r=this.z,n=i.x,s=i.y,a=i.z,o=i.w,c=2*(s*r-a*t),l=2*(a*e-n*r),h=2*(n*t-s*e);return this.x=e+o*c+s*h-a*l,this.y=t+o*l+a*c-n*h,this.z=r+o*h+n*l-s*c,this}project(i){return this.applyMatrix4(i.matrixWorldInverse).applyMatrix4(i.projectionMatrix)}unproject(i){return this.applyMatrix4(i.projectionMatrixInverse).applyMatrix4(i.matrixWorld)}transformDirection(i){const e=this.x,t=this.y,r=this.z,n=i.elements;return this.x=n[0]*e+n[4]*t+n[8]*r,this.y=n[1]*e+n[5]*t+n[9]*r,this.z=n[2]*e+n[6]*t+n[10]*r,this.normalize()}divide(i){return this.x/=i.x,this.y/=i.y,this.z/=i.z,this}divideScalar(i){return this.multiplyScalar(1/i)}min(i){return this.x=Math.min(this.x,i.x),this.y=Math.min(this.y,i.y),this.z=Math.min(this.z,i.z),this}max(i){return this.x=Math.max(this.x,i.x),this.y=Math.max(this.y,i.y),this.z=Math.max(this.z,i.z),this}clamp(i,e){return this.x=Ze(this.x,i.x,e.x),this.y=Ze(this.y,i.y,e.y),this.z=Ze(this.z,i.z,e.z),this}clampScalar(i,e){return this.x=Ze(this.x,i,e),this.y=Ze(this.y,i,e),this.z=Ze(this.z,i,e),this}clampLength(i,e){const t=this.length();return this.divideScalar(t||1).multiplyScalar(Ze(t,i,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(i){return this.x*i.x+this.y*i.y+this.z*i.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(i){return this.normalize().multiplyScalar(i)}lerp(i,e){return this.x+=(i.x-this.x)*e,this.y+=(i.y-this.y)*e,this.z+=(i.z-this.z)*e,this}lerpVectors(i,e,t){return this.x=i.x+(e.x-i.x)*t,this.y=i.y+(e.y-i.y)*t,this.z=i.z+(e.z-i.z)*t,this}cross(i){return this.crossVectors(this,i)}crossVectors(i,e){const t=i.x,r=i.y,n=i.z,s=e.x,a=e.y,o=e.z;return this.x=r*o-n*a,this.y=n*s-t*o,this.z=t*a-r*s,this}projectOnVector(i){const e=i.lengthSq();if(e===0)return this.set(0,0,0);const t=i.dot(this)/e;return this.copy(i).multiplyScalar(t)}projectOnPlane(i){return ls.copy(this).projectOnVector(i),this.sub(ls)}reflect(i){return this.sub(ls.copy(i).multiplyScalar(2*this.dot(i)))}angleTo(i){const e=Math.sqrt(this.lengthSq()*i.lengthSq());if(e===0)return Math.PI/2;const t=this.dot(i)/e;return Math.acos(Ze(t,-1,1))}distanceTo(i){return Math.sqrt(this.distanceToSquared(i))}distanceToSquared(i){const e=this.x-i.x,t=this.y-i.y,r=this.z-i.z;return e*e+t*t+r*r}manhattanDistanceTo(i){return Math.abs(this.x-i.x)+Math.abs(this.y-i.y)+Math.abs(this.z-i.z)}setFromSpherical(i){return this.setFromSphericalCoords(i.radius,i.phi,i.theta)}setFromSphericalCoords(i,e,t){const r=Math.sin(e)*i;return this.x=r*Math.sin(t),this.y=Math.cos(e)*i,this.z=r*Math.cos(t),this}setFromCylindrical(i){return this.setFromCylindricalCoords(i.radius,i.theta,i.y)}setFromCylindricalCoords(i,e,t){return this.x=i*Math.sin(e),this.y=t,this.z=i*Math.cos(e),this}setFromMatrixPosition(i){const e=i.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(i){const e=this.setFromMatrixColumn(i,0).length(),t=this.setFromMatrixColumn(i,1).length(),r=this.setFromMatrixColumn(i,2).length();return this.x=e,this.y=t,this.z=r,this}setFromMatrixColumn(i,e){return this.fromArray(i.elements,e*4)}setFromMatrix3Column(i,e){return this.fromArray(i.elements,e*3)}setFromEuler(i){return this.x=i._x,this.y=i._y,this.z=i._z,this}setFromColor(i){return this.x=i.r,this.y=i.g,this.z=i.b,this}equals(i){return i.x===this.x&&i.y===this.y&&i.z===this.z}fromArray(i,e=0){return this.x=i[e],this.y=i[e+1],this.z=i[e+2],this}toArray(i=[],e=0){return i[e]=this.x,i[e+1]=this.y,i[e+2]=this.z,i}fromBufferAttribute(i,e){return this.x=i.getX(e),this.y=i.getY(e),this.z=i.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const i=Math.random()*Math.PI*2,e=Math.random()*2-1,t=Math.sqrt(1-e*e);return this.x=t*Math.cos(i),this.y=e,this.z=t*Math.sin(i),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};lc.prototype.isVector3=!0;let X=lc;const ls=new X,bo=new _r,cc=class{constructor(i,e,t,r,n,s,a,o,c){this.elements=[1,0,0,0,1,0,0,0,1],i!==void 0&&this.set(i,e,t,r,n,s,a,o,c)}set(i,e,t,r,n,s,a,o,c){const l=this.elements;return l[0]=i,l[1]=r,l[2]=a,l[3]=e,l[4]=n,l[5]=o,l[6]=t,l[7]=s,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(i){const e=this.elements,t=i.elements;return e[0]=t[0],e[1]=t[1],e[2]=t[2],e[3]=t[3],e[4]=t[4],e[5]=t[5],e[6]=t[6],e[7]=t[7],e[8]=t[8],this}extractBasis(i,e,t){return i.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),t.setFromMatrix3Column(this,2),this}setFromMatrix4(i){const e=i.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(i){return this.multiplyMatrices(this,i)}premultiply(i){return this.multiplyMatrices(i,this)}multiplyMatrices(i,e){const t=i.elements,r=e.elements,n=this.elements,s=t[0],a=t[3],o=t[6],c=t[1],l=t[4],h=t[7],m=t[2],p=t[5],v=t[8],y=r[0],f=r[3],u=r[6],d=r[1],S=r[4],A=r[7],b=r[2],g=r[5],x=r[8];return n[0]=s*y+a*d+o*b,n[3]=s*f+a*S+o*g,n[6]=s*u+a*A+o*x,n[1]=c*y+l*d+h*b,n[4]=c*f+l*S+h*g,n[7]=c*u+l*A+h*x,n[2]=m*y+p*d+v*b,n[5]=m*f+p*S+v*g,n[8]=m*u+p*A+v*x,this}multiplyScalar(i){const e=this.elements;return e[0]*=i,e[3]*=i,e[6]*=i,e[1]*=i,e[4]*=i,e[7]*=i,e[2]*=i,e[5]*=i,e[8]*=i,this}determinant(){const i=this.elements,e=i[0],t=i[1],r=i[2],n=i[3],s=i[4],a=i[5],o=i[6],c=i[7],l=i[8];return e*s*l-e*a*c-t*n*l+t*a*o+r*n*c-r*s*o}invert(){const i=this.elements,e=i[0],t=i[1],r=i[2],n=i[3],s=i[4],a=i[5],o=i[6],c=i[7],l=i[8],h=l*s-a*c,m=a*o-l*n,p=c*n-s*o,v=e*h+t*m+r*p;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);const y=1/v;return i[0]=h*y,i[1]=(r*c-l*t)*y,i[2]=(a*t-r*s)*y,i[3]=m*y,i[4]=(l*e-r*o)*y,i[5]=(r*n-a*e)*y,i[6]=p*y,i[7]=(t*o-c*e)*y,i[8]=(s*e-t*n)*y,this}transpose(){let i;const e=this.elements;return i=e[1],e[1]=e[3],e[3]=i,i=e[2],e[2]=e[6],e[6]=i,i=e[5],e[5]=e[7],e[7]=i,this}getNormalMatrix(i){return this.setFromMatrix4(i).invert().transpose()}transposeIntoArray(i){const e=this.elements;return i[0]=e[0],i[1]=e[3],i[2]=e[6],i[3]=e[1],i[4]=e[4],i[5]=e[7],i[6]=e[2],i[7]=e[5],i[8]=e[8],this}setUvTransform(i,e,t,r,n,s,a){const o=Math.cos(n),c=Math.sin(n);return this.set(t*o,t*c,-t*(o*s+c*a)+s+i,-r*c,r*o,-r*(-c*s+o*a)+a+e,0,0,1),this}scale(i,e){return pr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(cs.makeScale(i,e)),this}rotate(i){return pr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(cs.makeRotation(-i)),this}translate(i,e){return pr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(cs.makeTranslation(i,e)),this}makeTranslation(i,e){return i.isVector2?this.set(1,0,i.x,0,1,i.y,0,0,1):this.set(1,0,i,0,1,e,0,0,1),this}makeRotation(i){const e=Math.cos(i),t=Math.sin(i);return this.set(e,-t,0,t,e,0,0,0,1),this}makeScale(i,e){return this.set(i,0,0,0,e,0,0,0,1),this}equals(i){const e=this.elements,t=i.elements;for(let r=0;r<9;r++)if(e[r]!==t[r])return!1;return!0}fromArray(i,e=0){for(let t=0;t<9;t++)this.elements[t]=i[t+e];return this}toArray(i=[],e=0){const t=this.elements;return i[e]=t[0],i[e+1]=t[1],i[e+2]=t[2],i[e+3]=t[3],i[e+4]=t[4],i[e+5]=t[5],i[e+6]=t[6],i[e+7]=t[7],i[e+8]=t[8],i}clone(){return new this.constructor().fromArray(this.elements)}};cc.prototype.isMatrix3=!0;let Ke=cc;const cs=new Ke,So=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mo=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ou(){const i={enabled:!0,workingColorSpace:Vn,spaces:{},convert:function(n,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===rt&&(n.r=vi(n.r),n.g=vi(n.g),n.b=vi(n.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[s].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===rt&&(n.r=fr(n.r),n.g=fr(n.g),n.b=fr(n.b))),n},workingToColorSpace:function(n,s){return this.convert(n,this.workingColorSpace,s)},colorSpaceToWorking:function(n,s){return this.convert(n,s,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Li?Hn:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,s=this.workingColorSpace){return n.fromArray(this.spaces[s].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,s,a){return n.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(n,s){return pr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(n,s)},toWorkingColorSpace:function(n,s){return pr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(n,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],r=[.3127,.329];return i.define({[Vn]:{primaries:e,whitePoint:r,transfer:Hn,toXYZ:So,fromXYZ:Mo,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:St},outputColorSpaceConfig:{drawingBufferColorSpace:St}},[St]:{primaries:e,whitePoint:r,transfer:rt,toXYZ:So,fromXYZ:Mo,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:St}}}),i}const Ye=ou();function vi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function fr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Yi;class lu{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let r;if(e instanceof HTMLCanvasElement)r=e;else{Yi===void 0&&(Yi=Wr("canvas")),Yi.width=e.width,Yi.height=e.height;const n=Yi.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),r=Yi}return r.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Wr("canvas");t.width=e.width,t.height=e.height;const r=t.getContext("2d");r.drawImage(e,0,0,e.width,e.height);const n=r.getImageData(0,0,e.width,e.height),s=n.data;for(let a=0;a<s.length;a++)s[a]=vi(s[a]/255)*255;return r.putImageData(n,0,0),t}else if(e.data){const t=e.data.slice(0);for(let r=0;r<t.length;r++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[r]=Math.floor(vi(t[r]/255)*255):t[r]=vi(t[r]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let cu=0;class Wa{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=vr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const r={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?s.push(hs(n[a].image)):s.push(hs(n[a]))}else s=hs(n);r.url=s}return t||(e.images[this.uuid]=r),r}}function hs(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?lu.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}let hu=0;const us=new X;class ft extends ji{constructor(e=ft.DEFAULT_IMAGE,t=ft.DEFAULT_MAPPING,r=mi,n=mi,s=At,a=zi,o=Yt,c=Ut,l=ft.DEFAULT_ANISOTROPY,h=Li){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hu++}),this.uuid=vr(),this.name="",this.source=new Wa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=r,this.wrapT=n,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(us).x}get height(){return this.source.getSize(us).y}get depth(){return this.source.getSize(us).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const r=e[t];if(r===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const n=this[t];if(n===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}n&&r&&n.isVector2&&r.isVector2||n&&r&&n.isVector3&&r.isVector3||n&&r&&n.isMatrix3&&r.isMatrix3?n.copy(r):this[t]=r}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const r={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(r.userData=this.userData),t||(e.textures[this.uuid]=r),r}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Jl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Fn:e.x=e.x-Math.floor(e.x);break;case mi:e.x=e.x<0?0:1;break;case qs:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Fn:e.y=e.y-Math.floor(e.y);break;case mi:e.y=e.y<0?0:1;break;case qs:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}ft.DEFAULT_IMAGE=null;ft.DEFAULT_MAPPING=Jl;ft.DEFAULT_ANISOTROPY=1;const hc=class{constructor(i=0,e=0,t=0,r=1){this.x=i,this.y=e,this.z=t,this.w=r}get width(){return this.z}set width(i){this.z=i}get height(){return this.w}set height(i){this.w=i}set(i,e,t,r){return this.x=i,this.y=e,this.z=t,this.w=r,this}setScalar(i){return this.x=i,this.y=i,this.z=i,this.w=i,this}setX(i){return this.x=i,this}setY(i){return this.y=i,this}setZ(i){return this.z=i,this}setW(i){return this.w=i,this}setComponent(i,e){switch(i){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+i)}return this}getComponent(i){switch(i){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+i)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(i){return this.x=i.x,this.y=i.y,this.z=i.z,this.w=i.w!==void 0?i.w:1,this}add(i){return this.x+=i.x,this.y+=i.y,this.z+=i.z,this.w+=i.w,this}addScalar(i){return this.x+=i,this.y+=i,this.z+=i,this.w+=i,this}addVectors(i,e){return this.x=i.x+e.x,this.y=i.y+e.y,this.z=i.z+e.z,this.w=i.w+e.w,this}addScaledVector(i,e){return this.x+=i.x*e,this.y+=i.y*e,this.z+=i.z*e,this.w+=i.w*e,this}sub(i){return this.x-=i.x,this.y-=i.y,this.z-=i.z,this.w-=i.w,this}subScalar(i){return this.x-=i,this.y-=i,this.z-=i,this.w-=i,this}subVectors(i,e){return this.x=i.x-e.x,this.y=i.y-e.y,this.z=i.z-e.z,this.w=i.w-e.w,this}multiply(i){return this.x*=i.x,this.y*=i.y,this.z*=i.z,this.w*=i.w,this}multiplyScalar(i){return this.x*=i,this.y*=i,this.z*=i,this.w*=i,this}applyMatrix4(i){const e=this.x,t=this.y,r=this.z,n=this.w,s=i.elements;return this.x=s[0]*e+s[4]*t+s[8]*r+s[12]*n,this.y=s[1]*e+s[5]*t+s[9]*r+s[13]*n,this.z=s[2]*e+s[6]*t+s[10]*r+s[14]*n,this.w=s[3]*e+s[7]*t+s[11]*r+s[15]*n,this}divide(i){return this.x/=i.x,this.y/=i.y,this.z/=i.z,this.w/=i.w,this}divideScalar(i){return this.multiplyScalar(1/i)}setAxisAngleFromQuaternion(i){this.w=2*Math.acos(i.w);const e=Math.sqrt(1-i.w*i.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=i.x/e,this.y=i.y/e,this.z=i.z/e),this}setAxisAngleFromRotationMatrix(i){let e,t,r,n;const s=i.elements,a=s[0],o=s[4],c=s[8],l=s[1],h=s[5],m=s[9],p=s[2],v=s[6],y=s[10];if(Math.abs(o-l)<.01&&Math.abs(c-p)<.01&&Math.abs(m-v)<.01){if(Math.abs(o+l)<.1&&Math.abs(c+p)<.1&&Math.abs(m+v)<.1&&Math.abs(a+h+y-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const u=(a+1)/2,d=(h+1)/2,S=(y+1)/2,A=(o+l)/4,b=(c+p)/4,g=(m+v)/4;return u>d&&u>S?u<.01?(t=0,r=.707106781,n=.707106781):(t=Math.sqrt(u),r=A/t,n=b/t):d>S?d<.01?(t=.707106781,r=0,n=.707106781):(r=Math.sqrt(d),t=A/r,n=g/r):S<.01?(t=.707106781,r=.707106781,n=0):(n=Math.sqrt(S),t=b/n,r=g/n),this.set(t,r,n,e),this}let f=Math.sqrt((v-m)*(v-m)+(c-p)*(c-p)+(l-o)*(l-o));return Math.abs(f)<.001&&(f=1),this.x=(v-m)/f,this.y=(c-p)/f,this.z=(l-o)/f,this.w=Math.acos((a+h+y-1)/2),this}setFromMatrixPosition(i){const e=i.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(i){return this.x=Math.min(this.x,i.x),this.y=Math.min(this.y,i.y),this.z=Math.min(this.z,i.z),this.w=Math.min(this.w,i.w),this}max(i){return this.x=Math.max(this.x,i.x),this.y=Math.max(this.y,i.y),this.z=Math.max(this.z,i.z),this.w=Math.max(this.w,i.w),this}clamp(i,e){return this.x=Ze(this.x,i.x,e.x),this.y=Ze(this.y,i.y,e.y),this.z=Ze(this.z,i.z,e.z),this.w=Ze(this.w,i.w,e.w),this}clampScalar(i,e){return this.x=Ze(this.x,i,e),this.y=Ze(this.y,i,e),this.z=Ze(this.z,i,e),this.w=Ze(this.w,i,e),this}clampLength(i,e){const t=this.length();return this.divideScalar(t||1).multiplyScalar(Ze(t,i,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(i){return this.x*i.x+this.y*i.y+this.z*i.z+this.w*i.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(i){return this.normalize().multiplyScalar(i)}lerp(i,e){return this.x+=(i.x-this.x)*e,this.y+=(i.y-this.y)*e,this.z+=(i.z-this.z)*e,this.w+=(i.w-this.w)*e,this}lerpVectors(i,e,t){return this.x=i.x+(e.x-i.x)*t,this.y=i.y+(e.y-i.y)*t,this.z=i.z+(e.z-i.z)*t,this.w=i.w+(e.w-i.w)*t,this}equals(i){return i.x===this.x&&i.y===this.y&&i.z===this.z&&i.w===this.w}fromArray(i,e=0){return this.x=i[e],this.y=i[e+1],this.z=i[e+2],this.w=i[e+3],this}toArray(i=[],e=0){return i[e]=this.x,i[e+1]=this.y,i[e+2]=this.z,i[e+3]=this.w,i}fromBufferAttribute(i,e){return this.x=i.getX(e),this.y=i.getY(e),this.z=i.getZ(e),this.w=i.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};hc.prototype.isVector4=!0;let pt=hc;class uu extends ji{constructor(e=1,t=1,r={}){super(),r=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:At,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},r),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=r.depth,this.scissor=new pt(0,0,e,t),this.scissorTest=!1,this.viewport=new pt(0,0,e,t),this.textures=[];const n={width:e,height:t,depth:r.depth},s=new ft(n),a=r.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(r),this.depthBuffer=r.depthBuffer,this.stencilBuffer=r.stencilBuffer,this.resolveColorBuffer=r.resolveColorBuffer,this.resolveDepthBuffer=r.resolveDepthBuffer,this.resolveStencilBuffer=r.resolveStencilBuffer,this.storeMultisampledColorBuffer=r.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=r.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=r.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=r.depthTexture,this.samples=r.samples,this.multiview=r.multiview,this.useArrayDepthTexture=r.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:At,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let r=0;r<this.textures.length;r++)this.textures[r].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,r=1){if(this.width!==e||this.height!==t||this.depth!==r){this.width=e,this.height=t,this.depth=r;for(let n=0,s=this.textures.length;n<s;n++)this.textures[n].image.width=e,this.textures[n].image.height=t,this.textures[n].image.depth=r,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,r=e.textures.length;t<r;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const n=Object.assign({},e.textures[t].image);this.textures[t].source=new Wa(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ht extends uu{constructor(e=1,t=1,r={}){super(e,t,r),this.isWebGLRenderTarget=!0}}class ja extends ft{constructor(e=null,t=1,r=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:r,depth:n},this.magFilter=wt,this.minFilter=wt,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class v_ extends Ht{constructor(e=1,t=1,r=1,n={}){super(e,t,n),this.isWebGLArrayRenderTarget=!0,this.depth=r,this.texture=new ja(null,e,t,r),this._setTextureOptions(n),this.texture.isRenderTargetTexture=!0}}class du extends ft{constructor(e=null,t=1,r=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:r,depth:n},this.magFilter=wt,this.minFilter=wt,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const uc=class dc{constructor(e,t,r,n,s,a,o,c,l,h,m,p,v,y,f,u){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,r,n,s,a,o,c,l,h,m,p,v,y,f,u)}set(e,t,r,n,s,a,o,c,l,h,m,p,v,y,f,u){const d=this.elements;return d[0]=e,d[4]=t,d[8]=r,d[12]=n,d[1]=s,d[5]=a,d[9]=o,d[13]=c,d[2]=l,d[6]=h,d[10]=m,d[14]=p,d[3]=v,d[7]=y,d[11]=f,d[15]=u,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new dc().fromArray(this.elements)}copy(e){const t=this.elements,r=e.elements;return t[0]=r[0],t[1]=r[1],t[2]=r[2],t[3]=r[3],t[4]=r[4],t[5]=r[5],t[6]=r[6],t[7]=r[7],t[8]=r[8],t[9]=r[9],t[10]=r[10],t[11]=r[11],t[12]=r[12],t[13]=r[13],t[14]=r[14],t[15]=r[15],this}copyPosition(e){const t=this.elements,r=e.elements;return t[12]=r[12],t[13]=r[13],t[14]=r[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,r){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),r.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),r.setFromMatrixColumn(this,2),this)}makeBasis(e,t,r){return this.set(e.x,t.x,r.x,0,e.y,t.y,r.y,0,e.z,t.z,r.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,r=e.elements,n=1/Zi.setFromMatrixColumn(e,0).length(),s=1/Zi.setFromMatrixColumn(e,1).length(),a=1/Zi.setFromMatrixColumn(e,2).length();return t[0]=r[0]*n,t[1]=r[1]*n,t[2]=r[2]*n,t[3]=0,t[4]=r[4]*s,t[5]=r[5]*s,t[6]=r[6]*s,t[7]=0,t[8]=r[8]*a,t[9]=r[9]*a,t[10]=r[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,r=e.x,n=e.y,s=e.z,a=Math.cos(r),o=Math.sin(r),c=Math.cos(n),l=Math.sin(n),h=Math.cos(s),m=Math.sin(s);if(e.order==="XYZ"){const p=a*h,v=a*m,y=o*h,f=o*m;t[0]=c*h,t[4]=-c*m,t[8]=l,t[1]=v+y*l,t[5]=p-f*l,t[9]=-o*c,t[2]=f-p*l,t[6]=y+v*l,t[10]=a*c}else if(e.order==="YXZ"){const p=c*h,v=c*m,y=l*h,f=l*m;t[0]=p+f*o,t[4]=y*o-v,t[8]=a*l,t[1]=a*m,t[5]=a*h,t[9]=-o,t[2]=v*o-y,t[6]=f+p*o,t[10]=a*c}else if(e.order==="ZXY"){const p=c*h,v=c*m,y=l*h,f=l*m;t[0]=p-f*o,t[4]=-a*m,t[8]=y+v*o,t[1]=v+y*o,t[5]=a*h,t[9]=f-p*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){const p=a*h,v=a*m,y=o*h,f=o*m;t[0]=c*h,t[4]=y*l-v,t[8]=p*l+f,t[1]=c*m,t[5]=f*l+p,t[9]=v*l-y,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){const p=a*c,v=a*l,y=o*c,f=o*l;t[0]=c*h,t[4]=f-p*m,t[8]=y*m+v,t[1]=m,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=v*m+y,t[10]=p-f*m}else if(e.order==="XZY"){const p=a*c,v=a*l,y=o*c,f=o*l;t[0]=c*h,t[4]=-m,t[8]=l*h,t[1]=p*m+f,t[5]=a*h,t[9]=v*m-y,t[2]=y*m-v,t[6]=o*h,t[10]=f*m+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(pu,e,fu)}lookAt(e,t,r){const n=this.elements;return Ot.subVectors(e,t),Ot.lengthSq()===0&&(Ot.z=1),Ot.normalize(),Mi.crossVectors(r,Ot),Mi.lengthSq()===0&&(Math.abs(r.z)===1?Ot.x+=1e-4:Ot.z+=1e-4,Ot.normalize(),Mi.crossVectors(r,Ot)),Mi.normalize(),Qr.crossVectors(Ot,Mi),n[0]=Mi.x,n[4]=Qr.x,n[8]=Ot.x,n[1]=Mi.y,n[5]=Qr.y,n[9]=Ot.y,n[2]=Mi.z,n[6]=Qr.z,n[10]=Ot.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const r=e.elements,n=t.elements,s=this.elements,a=r[0],o=r[4],c=r[8],l=r[12],h=r[1],m=r[5],p=r[9],v=r[13],y=r[2],f=r[6],u=r[10],d=r[14],S=r[3],A=r[7],b=r[11],g=r[15],x=n[0],w=n[4],_=n[8],M=n[12],T=n[1],R=n[5],C=n[9],D=n[13],N=n[2],U=n[6],k=n[10],P=n[14],F=n[3],I=n[7],z=n[11],W=n[15];return s[0]=a*x+o*T+c*N+l*F,s[4]=a*w+o*R+c*U+l*I,s[8]=a*_+o*C+c*k+l*z,s[12]=a*M+o*D+c*P+l*W,s[1]=h*x+m*T+p*N+v*F,s[5]=h*w+m*R+p*U+v*I,s[9]=h*_+m*C+p*k+v*z,s[13]=h*M+m*D+p*P+v*W,s[2]=y*x+f*T+u*N+d*F,s[6]=y*w+f*R+u*U+d*I,s[10]=y*_+f*C+u*k+d*z,s[14]=y*M+f*D+u*P+d*W,s[3]=S*x+A*T+b*N+g*F,s[7]=S*w+A*R+b*U+g*I,s[11]=S*_+A*C+b*k+g*z,s[15]=S*M+A*D+b*P+g*W,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],r=e[4],n=e[8],s=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],m=e[6],p=e[10],v=e[14],y=e[3],f=e[7],u=e[11],d=e[15],S=c*v-l*p,A=o*v-l*m,b=o*p-c*m,g=a*v-l*h,x=a*p-c*h,w=a*m-o*h;return t*(f*S-u*A+d*b)-r*(y*S-u*g+d*x)+n*(y*A-f*g+d*w)-s*(y*b-f*x+u*w)}determinantAffine(){const e=this.elements,t=e[0],r=e[4],n=e[8],s=e[1],a=e[5],o=e[9],c=e[2],l=e[6],h=e[10];return t*(a*h-o*l)-r*(s*h-o*c)+n*(s*l-a*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,r){const n=this.elements;return e.isVector3?(n[12]=e.x,n[13]=e.y,n[14]=e.z):(n[12]=e,n[13]=t,n[14]=r),this}invert(){const e=this.elements,t=e[0],r=e[1],n=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],m=e[9],p=e[10],v=e[11],y=e[12],f=e[13],u=e[14],d=e[15],S=t*o-r*a,A=t*c-n*a,b=t*l-s*a,g=r*c-n*o,x=r*l-s*o,w=n*l-s*c,_=h*f-m*y,M=h*u-p*y,T=h*d-v*y,R=m*u-p*f,C=m*d-v*f,D=p*d-v*u,N=S*D-A*C+b*R+g*T-x*M+w*_;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/N;return e[0]=(o*D-c*C+l*R)*U,e[1]=(n*C-r*D-s*R)*U,e[2]=(f*w-u*x+d*g)*U,e[3]=(p*x-m*w-v*g)*U,e[4]=(c*T-a*D-l*M)*U,e[5]=(t*D-n*T+s*M)*U,e[6]=(u*b-y*w-d*A)*U,e[7]=(h*w-p*b+v*A)*U,e[8]=(a*C-o*T+l*_)*U,e[9]=(r*T-t*C-s*_)*U,e[10]=(y*x-f*b+d*S)*U,e[11]=(m*b-h*x-v*S)*U,e[12]=(o*M-a*R-c*_)*U,e[13]=(t*R-r*M+n*_)*U,e[14]=(f*A-y*g-u*S)*U,e[15]=(h*g-m*A+p*S)*U,this}scale(e){const t=this.elements,r=e.x,n=e.y,s=e.z;return t[0]*=r,t[4]*=n,t[8]*=s,t[1]*=r,t[5]*=n,t[9]*=s,t[2]*=r,t[6]*=n,t[10]*=s,t[3]*=r,t[7]*=n,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],n=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,r,n))}makeTranslation(e,t,r){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,r,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),r=Math.sin(e);return this.set(1,0,0,0,0,t,-r,0,0,r,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),r=Math.sin(e);return this.set(t,0,r,0,0,1,0,0,-r,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),r=Math.sin(e);return this.set(t,-r,0,0,r,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const r=Math.cos(t),n=Math.sin(t),s=1-r,a=e.x,o=e.y,c=e.z,l=s*a,h=s*o;return this.set(l*a+r,l*o-n*c,l*c+n*o,0,l*o+n*c,h*o+r,h*c-n*a,0,l*c-n*o,h*c+n*a,s*c*c+r,0,0,0,0,1),this}makeScale(e,t,r){return this.set(e,0,0,0,0,t,0,0,0,0,r,0,0,0,0,1),this}makeShear(e,t,r,n,s,a){return this.set(1,r,s,0,e,1,a,0,t,n,1,0,0,0,0,1),this}compose(e,t,r){const n=this.elements,s=t._x,a=t._y,o=t._z,c=t._w,l=s+s,h=a+a,m=o+o,p=s*l,v=s*h,y=s*m,f=a*h,u=a*m,d=o*m,S=c*l,A=c*h,b=c*m,g=r.x,x=r.y,w=r.z;return n[0]=(1-(f+d))*g,n[1]=(v+b)*g,n[2]=(y-A)*g,n[3]=0,n[4]=(v-b)*x,n[5]=(1-(p+d))*x,n[6]=(u+S)*x,n[7]=0,n[8]=(y+A)*w,n[9]=(u-S)*w,n[10]=(1-(p+f))*w,n[11]=0,n[12]=e.x,n[13]=e.y,n[14]=e.z,n[15]=1,this}decompose(e,t,r){const n=this.elements;e.x=n[12],e.y=n[13],e.z=n[14];const s=this.determinantAffine();if(s===0)return r.set(1,1,1),t.identity(),this;let a=Zi.set(n[0],n[1],n[2]).length();const o=Zi.set(n[4],n[5],n[6]).length(),c=Zi.set(n[8],n[9],n[10]).length();s<0&&(a=-a),Wt.copy(this);const l=1/a,h=1/o,m=1/c;return Wt.elements[0]*=l,Wt.elements[1]*=l,Wt.elements[2]*=l,Wt.elements[4]*=h,Wt.elements[5]*=h,Wt.elements[6]*=h,Wt.elements[8]*=m,Wt.elements[9]*=m,Wt.elements[10]*=m,t.setFromRotationMatrix(Wt),r.x=a,r.y=o,r.z=c,this}makePerspective(e,t,r,n,s,a,o=ri,c=!1){const l=this.elements,h=2*s/(t-e),m=2*s/(r-n),p=(t+e)/(t-e),v=(r+n)/(r-n);let y,f;if(c)y=s/(a-s),f=a*s/(a-s);else if(o===ri)y=-(a+s)/(a-s),f=-2*a*s/(a-s);else if(o===Gr)y=-a/(a-s),f=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=m,l[9]=v,l[13]=0,l[2]=0,l[6]=0,l[10]=y,l[14]=f,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,r,n,s,a,o=ri,c=!1){const l=this.elements,h=2/(t-e),m=2/(r-n),p=-(t+e)/(t-e),v=-(r+n)/(r-n);let y,f;if(c)y=1/(a-s),f=a/(a-s);else if(o===ri)y=-2/(a-s),f=-(a+s)/(a-s);else if(o===Gr)y=-1/(a-s),f=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=p,l[1]=0,l[5]=m,l[9]=0,l[13]=v,l[2]=0,l[6]=0,l[10]=y,l[14]=f,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,r=e.elements;for(let n=0;n<16;n++)if(t[n]!==r[n])return!1;return!0}fromArray(e,t=0){for(let r=0;r<16;r++)this.elements[r]=e[r+t];return this}toArray(e=[],t=0){const r=this.elements;return e[t]=r[0],e[t+1]=r[1],e[t+2]=r[2],e[t+3]=r[3],e[t+4]=r[4],e[t+5]=r[5],e[t+6]=r[6],e[t+7]=r[7],e[t+8]=r[8],e[t+9]=r[9],e[t+10]=r[10],e[t+11]=r[11],e[t+12]=r[12],e[t+13]=r[13],e[t+14]=r[14],e[t+15]=r[15],e}};uc.prototype.isMatrix4=!0;let ht=uc;const Zi=new X,Wt=new ht,pu=new X(0,0,0),fu=new X(1,1,1),Mi=new X,Qr=new X,Ot=new X,wo=new ht,Eo=new _r;class xi{constructor(e=0,t=0,r=0,n=xi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=r,this._order=n}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,r,n=this._order){return this._x=e,this._y=t,this._z=r,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,r=!0){const n=e.elements,s=n[0],a=n[4],o=n[8],c=n[1],l=n[5],h=n[9],m=n[2],p=n[6],v=n[10];switch(t){case"XYZ":this._y=Math.asin(Ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,v),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(p,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ze(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,v),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-m,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ze(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-m,v),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Ze(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(p,v),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ze(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-m,s)):(this._x=0,this._y=Math.atan2(o,v));break;case"XZY":this._z=Math.asin(-Ze(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,v),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,r===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,r){return wo.makeRotationFromQuaternion(e),this.setFromRotationMatrix(wo,t,r)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Eo.setFromEuler(this),this.setFromQuaternion(Eo,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}xi.DEFAULT_ORDER="XYZ";class pc{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let mu=0;const To=new X,$i=new _r,li=new ht,en=new X,Mr=new X,gu=new X,vu=new _r,Ao=new X(1,0,0),Ro=new X(0,1,0),Lo=new X(0,0,1),Co={type:"added"},_u={type:"removed"},Ji={type:"childadded",child:null},ds={type:"childremoved",child:null};class Mt extends ji{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=vr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Mt.DEFAULT_UP.clone();const e=new X,t=new xi,r=new _r,n=new X(1,1,1);function s(){r.setFromEuler(t,!1)}function a(){t.setFromQuaternion(r,void 0,!1)}t._onChange(s),r._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new ht},normalMatrix:{value:new Ke}}),this.matrix=new ht,this.matrixWorld=new ht,this.matrixAutoUpdate=Mt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return $i.setFromAxisAngle(e,t),this.quaternion.multiply($i),this}rotateOnWorldAxis(e,t){return $i.setFromAxisAngle(e,t),this.quaternion.premultiply($i),this}rotateX(e){return this.rotateOnAxis(Ao,e)}rotateY(e){return this.rotateOnAxis(Ro,e)}rotateZ(e){return this.rotateOnAxis(Lo,e)}translateOnAxis(e,t){return To.copy(e).applyQuaternion(this.quaternion),this.position.add(To.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ao,e)}translateY(e){return this.translateOnAxis(Ro,e)}translateZ(e){return this.translateOnAxis(Lo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(li.copy(this.matrixWorld).invert())}lookAt(e,t,r){e.isVector3?en.copy(e):en.set(e,t,r);const n=this.parent;this.updateWorldMatrix(!0,!1),Mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?li.lookAt(Mr,en,this.up):li.lookAt(en,Mr,this.up),this.quaternion.setFromRotationMatrix(li),n&&(li.extractRotation(n.matrixWorld),$i.setFromRotationMatrix(li),this.quaternion.premultiply($i.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(et("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Co),Ji.child=e,this.dispatchEvent(Ji),Ji.child=null):et("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.remove(arguments[r]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(_u),ds.child=e,this.dispatchEvent(ds),ds.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),li.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),li.multiply(e.parent.matrixWorld)),e.applyMatrix4(li),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Co),Ji.child=e,this.dispatchEvent(Ji),Ji.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let r=0,n=this.children.length;r<n;r++){const s=this.children[r].getObjectByProperty(e,t);if(s!==void 0)return s}}getObjectsByProperty(e,t,r=[]){this[e]===t&&r.push(this);const n=this.children;for(let s=0,a=n.length;s<a;s++)n[s].getObjectsByProperty(e,t,r);return r}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,e,gu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,vu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);const t=this.children;for(let r=0,n=t.length;r<n;r++)t[r].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let r=0,n=t.length;r<n;r++)t[r].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,r=e.y,n=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*r-s[8]*n,s[13]+=r-s[1]*t-s[5]*r-s[9]*n,s[14]+=n-s[2]*t-s[6]*r-s[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let r=0,n=t.length;r<n;r++)t[r].updateMatrixWorld(e)}updateWorldMatrix(e,t,r=!1){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||r)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,r=!0),t===!0){const s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,r)}}toJSON(e){const t=e===void 0||typeof e=="string",r={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},r.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(e),n.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const m=c[l];s(e.shapes,m)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));n.material=o}else n.material=s(e.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];n.animations.push(s(e.animations,c))}}if(t){const o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),m=a(e.shapes),p=a(e.skeletons),v=a(e.animations),y=a(e.nodes);o.length>0&&(r.geometries=o),c.length>0&&(r.materials=c),l.length>0&&(r.textures=l),h.length>0&&(r.images=h),m.length>0&&(r.shapes=m),p.length>0&&(r.skeletons=p),v.length>0&&(r.animations=v),y.length>0&&(r.nodes=y)}return r.object=n,r;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let r=0;r<e.children.length;r++){const n=e.children[r];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Mt.DEFAULT_UP=new X(0,1,0);Mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Pr extends Mt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const yu={type:"move"};class ps{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Pr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Pr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Pr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const r of e.hand.values())this._getHandJoint(t,r)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,r){let n=null,s=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const f of e.hand.values()){const u=t.getJointPose(f,r),d=this._getHandJoint(l,f);u!==null&&(d.matrix.fromArray(u.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=u.radius),d.visible=u!==null}const h=l.joints["index-finger-tip"],m=l.joints["thumb-tip"],p=h.position.distanceTo(m.position),v=.02,y=.005;l.inputState.pinching&&p>v+y?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&p<=v-y&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,r),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(n=t.getPose(e.targetRaySpace,r),n===null&&s!==null&&(n=s),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(yu)))}return o!==null&&(o.visible=n!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const r=new Pr;r.matrixAutoUpdate=!1,r.visible=!1,e.joints[t.jointName]=r,e.add(r)}return e.joints[t.jointName]}}const fc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},wi={h:0,s:0,l:0},tn={h:0,s:0,l:0};function fs(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class We{constructor(e,t,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,r)}set(e,t,r){if(t===void 0&&r===void 0){const n=e;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(e,t,r);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=St){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ye.colorSpaceToWorking(this,t),this}setRGB(e,t,r,n=Ye.workingColorSpace){return this.r=e,this.g=t,this.b=r,Ye.colorSpaceToWorking(this,n),this}setHSL(e,t,r,n=Ye.workingColorSpace){if(e=Ga(e,1),t=Ze(t,0,1),r=Ze(r,0,1),t===0)this.r=this.g=this.b=r;else{const s=r<=.5?r*(1+t):r+t-r*t,a=2*r-s;this.r=fs(a,s,e+1/3),this.g=fs(a,s,e),this.b=fs(a,s,e-1/3)}return Ye.colorSpaceToWorking(this,n),this}setStyle(e,t=St){function r(s){s!==void 0&&parseFloat(s)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return r(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return r(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return r(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=n[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=St){const r=fc[e.toLowerCase()];return r!==void 0?this.setHex(r,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=vi(e.r),this.g=vi(e.g),this.b=vi(e.b),this}copyLinearToSRGB(e){return this.r=fr(e.r),this.g=fr(e.g),this.b=fr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=St){return Ye.workingToColorSpace(Tt.copy(this),e),Math.round(Ze(Tt.r*255,0,255))*65536+Math.round(Ze(Tt.g*255,0,255))*256+Math.round(Ze(Tt.b*255,0,255))}getHexString(e=St){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ye.workingColorSpace){Ye.workingToColorSpace(Tt.copy(this),t);const r=Tt.r,n=Tt.g,s=Tt.b,a=Math.max(r,n,s),o=Math.min(r,n,s);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const m=a-o;switch(l=h<=.5?m/(a+o):m/(2-a-o),a){case r:c=(n-s)/m+(n<s?6:0);break;case n:c=(s-r)/m+2;break;case s:c=(r-n)/m+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Ye.workingColorSpace){return Ye.workingToColorSpace(Tt.copy(this),t),e.r=Tt.r,e.g=Tt.g,e.b=Tt.b,e}getStyle(e=St){Ye.workingToColorSpace(Tt.copy(this),e);const t=Tt.r,r=Tt.g,n=Tt.b;return e!==St?`color(${e} ${t.toFixed(3)} ${r.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(r*255)},${Math.round(n*255)})`}offsetHSL(e,t,r){return this.getHSL(wi),this.setHSL(wi.h+e,wi.s+t,wi.l+r)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,r){return this.r=e.r+(t.r-e.r)*r,this.g=e.g+(t.g-e.g)*r,this.b=e.b+(t.b-e.b)*r,this}lerpHSL(e,t){this.getHSL(wi),e.getHSL(tn);const r=Ur(wi.h,tn.h,t),n=Ur(wi.s,tn.s,t),s=Ur(wi.l,tn.l,t);return this.setHSL(r,n,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,r=this.g,n=this.b,s=e.elements;return this.r=s[0]*t+s[3]*r+s[6]*n,this.g=s[1]*t+s[4]*r+s[7]*n,this.b=s[2]*t+s[5]*r+s[8]*n,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Tt=new We;We.NAMES=fc;class mc extends Mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new xi,this.environmentIntensity=1,this.environmentRotation=new xi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const jt=new X,ci=new X,ms=new X,hi=new X,Qi=new X,er=new X,Po=new X,gs=new X,vs=new X,_s=new X,ys=new pt,xs=new pt,bs=new pt;class qt{constructor(e=new X,t=new X,r=new X){this.a=e,this.b=t,this.c=r}static getNormal(e,t,r,n){n.subVectors(r,t),jt.subVectors(e,t),n.cross(jt);const s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(e,t,r,n,s){jt.subVectors(n,t),ci.subVectors(r,t),ms.subVectors(e,t);const a=jt.dot(jt),o=jt.dot(ci),c=jt.dot(ms),l=ci.dot(ci),h=ci.dot(ms),m=a*l-o*o;if(m===0)return s.set(0,0,0),null;const p=1/m,v=(l*c-o*h)*p,y=(a*h-o*c)*p;return s.set(1-v-y,y,v)}static containsPoint(e,t,r,n){return this.getBarycoord(e,t,r,n,hi)===null?!1:hi.x>=0&&hi.y>=0&&hi.x+hi.y<=1}static getInterpolation(e,t,r,n,s,a,o,c){return this.getBarycoord(e,t,r,n,hi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,hi.x),c.addScaledVector(a,hi.y),c.addScaledVector(o,hi.z),c)}static getInterpolatedAttribute(e,t,r,n,s,a){return ys.setScalar(0),xs.setScalar(0),bs.setScalar(0),ys.fromBufferAttribute(e,t),xs.fromBufferAttribute(e,r),bs.fromBufferAttribute(e,n),a.setScalar(0),a.addScaledVector(ys,s.x),a.addScaledVector(xs,s.y),a.addScaledVector(bs,s.z),a}static isFrontFacing(e,t,r,n){return jt.subVectors(r,t),ci.subVectors(e,t),jt.cross(ci).dot(n)<0}set(e,t,r){return this.a.copy(e),this.b.copy(t),this.c.copy(r),this}setFromPointsAndIndices(e,t,r,n){return this.a.copy(e[t]),this.b.copy(e[r]),this.c.copy(e[n]),this}setFromAttributeAndIndices(e,t,r,n){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,r),this.c.fromBufferAttribute(e,n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return jt.subVectors(this.c,this.b),ci.subVectors(this.a,this.b),jt.cross(ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return qt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return qt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,r,n,s){return qt.getInterpolation(e,this.a,this.b,this.c,t,r,n,s)}containsPoint(e){return qt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return qt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const r=this.a,n=this.b,s=this.c;let a,o;Qi.subVectors(n,r),er.subVectors(s,r),gs.subVectors(e,r);const c=Qi.dot(gs),l=er.dot(gs);if(c<=0&&l<=0)return t.copy(r);vs.subVectors(e,n);const h=Qi.dot(vs),m=er.dot(vs);if(h>=0&&m<=h)return t.copy(n);const p=c*m-h*l;if(p<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(r).addScaledVector(Qi,a);_s.subVectors(e,s);const v=Qi.dot(_s),y=er.dot(_s);if(y>=0&&v<=y)return t.copy(s);const f=v*l-c*y;if(f<=0&&l>=0&&y<=0)return o=l/(l-y),t.copy(r).addScaledVector(er,o);const u=h*y-v*m;if(u<=0&&m-h>=0&&v-y>=0)return Po.subVectors(s,n),o=(m-h)/(m-h+(v-y)),t.copy(n).addScaledVector(Po,o);const d=1/(u+f+p);return a=f*d,o=p*d,t.copy(r).addScaledVector(Qi,a).addScaledVector(er,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Xi{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,r=e.length;t<r;t+=3)this.expandByPoint(Xt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,r=e.count;t<r;t++)this.expandByPoint(Xt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,r=e.length;t<r;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const r=Xt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(r),this.max.copy(e).add(r),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const r=e.geometry;if(r!==void 0){const s=r.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Xt):Xt.fromBufferAttribute(s,a),Xt.applyMatrix4(e.matrixWorld),this.expandByPoint(Xt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),rn.copy(e.boundingBox)):(r.boundingBox===null&&r.computeBoundingBox(),rn.copy(r.boundingBox)),rn.applyMatrix4(e.matrixWorld),this.union(rn)}const n=e.children;for(let s=0,a=n.length;s<a;s++)this.expandByObject(n[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Xt),Xt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,r;return e.normal.x>0?(t=e.normal.x*this.min.x,r=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,r=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,r+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,r+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,r+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,r+=e.normal.z*this.min.z),t<=-e.constant&&r>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(wr),nn.subVectors(this.max,wr),tr.subVectors(e.a,wr),ir.subVectors(e.b,wr),rr.subVectors(e.c,wr),Ei.subVectors(ir,tr),Ti.subVectors(rr,ir),Ni.subVectors(tr,rr);let t=[0,-Ei.z,Ei.y,0,-Ti.z,Ti.y,0,-Ni.z,Ni.y,Ei.z,0,-Ei.x,Ti.z,0,-Ti.x,Ni.z,0,-Ni.x,-Ei.y,Ei.x,0,-Ti.y,Ti.x,0,-Ni.y,Ni.x,0];return!Ss(t,tr,ir,rr,nn)||(t=[1,0,0,0,1,0,0,0,1],!Ss(t,tr,ir,rr,nn))?!1:(sn.crossVectors(Ei,Ti),t=[sn.x,sn.y,sn.z],Ss(t,tr,ir,rr,nn))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Xt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Xt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ui[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ui[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ui[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ui[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ui[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ui[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ui[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ui[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ui),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const ui=[new X,new X,new X,new X,new X,new X,new X,new X],Xt=new X,rn=new Xi,tr=new X,ir=new X,rr=new X,Ei=new X,Ti=new X,Ni=new X,wr=new X,nn=new X,sn=new X,Oi=new X;function Ss(i,e,t,r,n){for(let s=0,a=i.length-3;s<=a;s+=3){Oi.fromArray(i,s);const o=n.x*Math.abs(Oi.x)+n.y*Math.abs(Oi.y)+n.z*Math.abs(Oi.z),c=e.dot(Oi),l=t.dot(Oi),h=r.dot(Oi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const gt=new X,an=new Je;let xu=0;class _i extends ji{constructor(e,t,r=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:xu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=r,this.usage=zh,this.updateRanges=[],this.gpuType=ii,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,r){e*=this.itemSize,r*=t.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[e+n]=t.array[r+n];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,r=this.count;t<r;t++)an.fromBufferAttribute(this,t),an.applyMatrix3(e),this.setXY(t,an.x,an.y);else if(this.itemSize===3)for(let t=0,r=this.count;t<r;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix3(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyMatrix4(e){for(let t=0,r=this.count;t<r;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix4(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyNormalMatrix(e){for(let t=0,r=this.count;t<r;t++)gt.fromBufferAttribute(this,t),gt.applyNormalMatrix(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}transformDirection(e){for(let t=0,r=this.count;t<r;t++)gt.fromBufferAttribute(this,t),gt.transformDirection(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let r=this.array[e*this.itemSize+t];return this.normalized&&(r=ur(r,this.array)),r}setComponent(e,t,r){return this.normalized&&(r=Lt(r,this.array)),this.array[e*this.itemSize+t]=r,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ur(t,this.array)),t}setX(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ur(t,this.array)),t}setY(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ur(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ur(t,this.array)),t}setW(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,r){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),r=Lt(r,this.array)),this.array[e+0]=t,this.array[e+1]=r,this}setXYZ(e,t,r,n){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),r=Lt(r,this.array),n=Lt(n,this.array)),this.array[e+0]=t,this.array[e+1]=r,this.array[e+2]=n,this}setXYZW(e,t,r,n,s){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),r=Lt(r,this.array),n=Lt(n,this.array),s=Lt(s,this.array)),this.array[e+0]=t,this.array[e+1]=r,this.array[e+2]=n,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}}class gc extends _i{constructor(e,t,r){super(new Uint16Array(e),t,r)}}class vc extends _i{constructor(e,t,r){super(new Uint32Array(e),t,r)}}class vt extends _i{constructor(e,t,r){super(new Float32Array(e),t,r)}}const bu=new Xi,Er=new X,Ms=new X;class Kr{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const r=this.center;t!==void 0?r.copy(t):bu.setFromPoints(e).getCenter(r);let n=0;for(let s=0,a=e.length;s<a;s++)n=Math.max(n,r.distanceToSquared(e[s]));return this.radius=Math.sqrt(n),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const r=this.center.distanceToSquared(e);return t.copy(e),r>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Er.subVectors(e,this.center);const t=Er.lengthSq();if(t>this.radius*this.radius){const r=Math.sqrt(t),n=(r-this.radius)*.5;this.center.addScaledVector(Er,n/r),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ms.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Er.copy(e.center).add(Ms)),this.expandByPoint(Er.copy(e.center).sub(Ms))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Su=0;const Bt=new ht,ws=new Mt,nr=new X,Dt=new Xi,Tr=new Xi,bt=new X;class It extends ji{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=vr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Vh(e)?vc:gc)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,r=0){this.groups.push({start:e,count:t,materialIndex:r})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const r=this.attributes.normal;if(r!==void 0){const s=new Ke().getNormalMatrix(e);r.applyNormalMatrix(s),r.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Bt.makeRotationFromQuaternion(e),this.applyMatrix4(Bt),this}rotateX(e){return Bt.makeRotationX(e),this.applyMatrix4(Bt),this}rotateY(e){return Bt.makeRotationY(e),this.applyMatrix4(Bt),this}rotateZ(e){return Bt.makeRotationZ(e),this.applyMatrix4(Bt),this}translate(e,t,r){return Bt.makeTranslation(e,t,r),this.applyMatrix4(Bt),this}scale(e,t,r){return Bt.makeScale(e,t,r),this.applyMatrix4(Bt),this}lookAt(e){return ws.lookAt(e),ws.updateMatrix(),this.applyMatrix4(ws.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(nr).negate(),this.translate(nr.x,nr.y,nr.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const r=[];for(let n=0,s=e.length;n<s;n++){const a=e[n];r.push(a.x,a.y,a.z||0)}this.setAttribute("position",new vt(r,3))}else{const r=Math.min(e.length,t.count);for(let n=0;n<r;n++){const s=e[n];t.setXYZ(n,s.x,s.y,s.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){et("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let r=0,n=t.length;r<n;r++){const s=t[r];Dt.setFromBufferAttribute(s),this.morphTargetsRelative?(bt.addVectors(this.boundingBox.min,Dt.min),this.boundingBox.expandByPoint(bt),bt.addVectors(this.boundingBox.max,Dt.max),this.boundingBox.expandByPoint(bt)):(this.boundingBox.expandByPoint(Dt.min),this.boundingBox.expandByPoint(Dt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&et('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Kr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){et("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(e){const r=this.boundingSphere.center;if(Dt.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];Tr.setFromBufferAttribute(o),this.morphTargetsRelative?(bt.addVectors(Dt.min,Tr.min),Dt.expandByPoint(bt),bt.addVectors(Dt.max,Tr.max),Dt.expandByPoint(bt)):(Dt.expandByPoint(Tr.min),Dt.expandByPoint(Tr.max))}Dt.getCenter(r);let n=0;for(let s=0,a=e.count;s<a;s++)bt.fromBufferAttribute(e,s),n=Math.max(n,r.distanceToSquared(bt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)bt.fromBufferAttribute(o,l),c&&(nr.fromBufferAttribute(e,l),bt.add(nr)),n=Math.max(n,r.distanceToSquared(bt))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&et('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){et("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const r=t.position,n=t.normal,s=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==r.count)&&(a=new _i(new Float32Array(4*r.count),4),this.setAttribute("tangent",a));const o=[],c=[];for(let _=0;_<r.count;_++)o[_]=new X,c[_]=new X;const l=new X,h=new X,m=new X,p=new Je,v=new Je,y=new Je,f=new X,u=new X;function d(_,M,T){l.fromBufferAttribute(r,_),h.fromBufferAttribute(r,M),m.fromBufferAttribute(r,T),p.fromBufferAttribute(s,_),v.fromBufferAttribute(s,M),y.fromBufferAttribute(s,T),h.sub(l),m.sub(l),v.sub(p),y.sub(p);const R=1/(v.x*y.y-y.x*v.y);isFinite(R)&&(f.copy(h).multiplyScalar(y.y).addScaledVector(m,-v.y).multiplyScalar(R),u.copy(m).multiplyScalar(v.x).addScaledVector(h,-y.x).multiplyScalar(R),o[_].add(f),o[M].add(f),o[T].add(f),c[_].add(u),c[M].add(u),c[T].add(u))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let _=0,M=S.length;_<M;++_){const T=S[_],R=T.start,C=T.count;for(let D=R,N=R+C;D<N;D+=3)d(e.getX(D+0),e.getX(D+1),e.getX(D+2))}const A=new X,b=new X,g=new X,x=new X;function w(_){g.fromBufferAttribute(n,_),x.copy(g);const M=o[_];A.copy(M),A.sub(g.multiplyScalar(g.dot(M))).normalize(),b.crossVectors(x,M);const T=b.dot(c[_])<0?-1:1;a.setXYZW(_,A.x,A.y,A.z,T)}for(let _=0,M=S.length;_<M;++_){const T=S[_],R=T.start,C=T.count;for(let D=R,N=R+C;D<N;D+=3)w(e.getX(D+0)),w(e.getX(D+1)),w(e.getX(D+2))}this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let r=this.getAttribute("normal");if(r===void 0||r.count!==t.count)r=new _i(new Float32Array(t.count*3),3),this.setAttribute("normal",r);else for(let p=0,v=r.count;p<v;p++)r.setXYZ(p,0,0,0);const n=new X,s=new X,a=new X,o=new X,c=new X,l=new X,h=new X,m=new X;if(e)for(let p=0,v=e.count;p<v;p+=3){const y=e.getX(p+0),f=e.getX(p+1),u=e.getX(p+2);n.fromBufferAttribute(t,y),s.fromBufferAttribute(t,f),a.fromBufferAttribute(t,u),h.subVectors(a,s),m.subVectors(n,s),h.cross(m),o.fromBufferAttribute(r,y),c.fromBufferAttribute(r,f),l.fromBufferAttribute(r,u),o.add(h),c.add(h),l.add(h),r.setXYZ(y,o.x,o.y,o.z),r.setXYZ(f,c.x,c.y,c.z),r.setXYZ(u,l.x,l.y,l.z)}else for(let p=0,v=t.count;p<v;p+=3)n.fromBufferAttribute(t,p+0),s.fromBufferAttribute(t,p+1),a.fromBufferAttribute(t,p+2),h.subVectors(a,s),m.subVectors(n,s),h.cross(m),r.setXYZ(p+0,h.x,h.y,h.z),r.setXYZ(p+1,h.x,h.y,h.z),r.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),r.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,r=e.count;t<r;t++)bt.fromBufferAttribute(e,t),bt.normalize(),e.setXYZ(t,bt.x,bt.y,bt.z)}toNonIndexed(){function e(o,c){const l=o.array,h=o.itemSize,m=o.normalized,p=new l.constructor(c.length*h);let v=0,y=0;for(let f=0,u=c.length;f<u;f++){o.isInterleavedBufferAttribute?v=c[f]*o.data.stride+o.offset:v=c[f]*h;for(let d=0;d<h;d++)p[y++]=l[v++]}return new _i(p,h,m)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new It,r=this.index.array,n=this.attributes;for(const o in n){const c=n[o],l=e(c,r);t.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const c=[],l=s[o];for(let h=0,m=l.length;h<m;h++){const p=l[h],v=e(p,r);c.push(v)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const r=this.attributes;for(const c in r){const l=r[c];e.data.attributes[c]=l.toJSON(e.data)}const n={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let m=0,p=l.length;m<p;m++){const v=l[m];h.push(v.toJSON(e.data))}h.length>0&&(n[c]=h,s=!0)}s&&(e.data.morphAttributes=n,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const r=e.index;r!==null&&this.setIndex(r.clone());const n=e.attributes;for(const l in n){const h=n[l];this.setAttribute(l,h.clone(t))}const s=e.morphAttributes;for(const l in s){const h=[],m=s[l];for(let p=0,v=m.length;p<v;p++)h.push(m[p].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,h=a.length;l<h;l++){const m=a[l];this.addGroup(m.start,m.count,m.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Es=new X,Mu=new X,wu=new Ke;class Ri{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,r,n){return this.normal.set(e,t,r),this.constant=n,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,r){const n=Es.subVectors(r,t).cross(Mu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(n,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,r=!0){const n=e.delta(Es),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return r===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),r=this.distanceToPoint(e.end);return t<0&&r>0||r<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const r=t||wu.getNormalMatrix(e),n=this.coplanarPoint(Es).applyMatrix4(e),s=this.normal.applyMatrix3(r).normalize();return this.constant=-n.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Eu=0;class oi extends ji{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Eu++}),this.uuid=vr(),this.name="",this.type="Material",this.blending=Or,this.side=Ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Gl,this.blendDst=Wl,this.blendEquation=hr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new We(0,0,0),this.blendAlpha=0,this.depthFunc=zr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Nh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=os,this.stencilZFail=os,this.stencilZPass=os,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const r=e[t];if(r===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}const n=this[t];if(n===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(r):n&&n.isVector2&&r&&r.isVector2||n&&n.isEuler&&r&&r.isEuler||n&&n.isVector3&&r&&r.isVector3?n.copy(r):this[t]=r}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const r={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,r.blending=this.blending,r.side=this.side,r.shadowSide=this.shadowSide,r.vertexColors=this.vertexColors,r.opacity=this.opacity,r.transparent=this.transparent,r.blendSrc=this.blendSrc,r.blendDst=this.blendDst,r.blendEquation=this.blendEquation,r.blendSrcAlpha=this.blendSrcAlpha,r.blendDstAlpha=this.blendDstAlpha,r.blendEquationAlpha=this.blendEquationAlpha,r.blendColor=this.blendColor.getHex(),r.blendAlpha=this.blendAlpha,r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.clipIntersection=this.clipIntersection,r.clipShadows=this.clipShadows,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,r.stencilWrite=this.stencilWrite,r.polygonOffset=this.polygonOffset,r.polygonOffsetFactor=this.polygonOffsetFactor,r.polygonOffsetUnits=this.polygonOffsetUnits,r.dithering=this.dithering,r.alphaTest=this.alphaTest,r.alphaHash=this.alphaHash,r.alphaToCoverage=this.alphaToCoverage,r.premultipliedAlpha=this.premultipliedAlpha,r.forceSinglePass=this.forceSinglePass,r.allowOverride=this.allowOverride,r.visible=this.visible,r.toneMapped=this.toneMapped,r.name=this.name,this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(r.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(r.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(r.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(r.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(r.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(e).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(e).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(e).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(e).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(e).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapRotation!==void 0&&(r.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(r.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(r.rotation=this.rotation),this.depthPacking!==void 0&&(r.depthPacking=this.depthPacking),this.linewidth!==void 0&&(r.linewidth=this.linewidth),this.linecap!==void 0&&(r.linecap=this.linecap),this.linejoin!==void 0&&(r.linejoin=this.linejoin),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.wireframe!==void 0&&(r.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(r.flatShading=this.flatShading),this.fog!==void 0&&(r.fog=this.fog),Object.keys(this.userData).length>0&&(r.userData=this.userData);function n(s){const a=[];for(const o in s){const c=s[o];delete c.metadata,a.push(c)}return a}if(t){const s=n(e.textures),a=n(e.images);s.length>0&&(r.textures=s),a.length>0&&(r.images=a)}return r}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new We().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(r=>new Ri().fromJSON(r))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let r=e.normalScale;Array.isArray(r)===!1&&(r=[r,r]),this.normalScale=new Je().fromArray(r)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Je().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let r=null;if(t!==null){const n=t.length;r=new Array(n);for(let s=0;s!==n;++s)r[s]=t[s].clone()}return this.clippingPlanes=r,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const di=new X,Ts=new X,on=new X,ln=new X;class Xa{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,di)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const r=t.dot(this.direction);return r<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=di.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(di.copy(this.origin).addScaledVector(this.direction,t),di.distanceToSquared(e))}distanceSqToSegment(e,t,r,n){Ts.copy(e).add(t).multiplyScalar(.5),on.copy(t).sub(e).normalize(),ln.copy(this.origin).sub(Ts);const s=e.distanceTo(t)*.5,a=-this.direction.dot(on),o=ln.dot(this.direction),c=-ln.dot(on),l=ln.lengthSq(),h=Math.abs(1-a*a);let m,p,v,y;if(h>0)if(m=a*c-o,p=a*o-c,y=s*h,m>=0)if(p>=-y)if(p<=y){const f=1/h;m*=f,p*=f,v=m*(m+a*p+2*o)+p*(a*m+p+2*c)+l}else p=s,m=Math.max(0,-(a*p+o)),v=-m*m+p*(p+2*c)+l;else p=-s,m=Math.max(0,-(a*p+o)),v=-m*m+p*(p+2*c)+l;else p<=-y?(m=Math.max(0,-(-a*s+o)),p=m>0?-s:Math.min(Math.max(-s,-c),s),v=-m*m+p*(p+2*c)+l):p<=y?(m=0,p=Math.min(Math.max(-s,-c),s),v=p*(p+2*c)+l):(m=Math.max(0,-(a*s+o)),p=m>0?s:Math.min(Math.max(-s,-c),s),v=-m*m+p*(p+2*c)+l);else p=a>0?-s:s,m=Math.max(0,-(a*p+o)),v=-m*m+p*(p+2*c)+l;return r&&r.copy(this.origin).addScaledVector(this.direction,m),n&&n.copy(Ts).addScaledVector(on,p),v}intersectSphere(e,t){if(e.radius<0)return null;di.subVectors(e.center,this.origin);const r=di.dot(this.direction),n=di.dot(di)-r*r,s=e.radius*e.radius;if(n>s)return null;const a=Math.sqrt(s-n),o=r-a,c=r+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const r=-(this.origin.dot(e.normal)+e.constant)/t;return r>=0?r:null}intersectPlane(e,t){const r=this.distanceToPlane(e);return r===null?null:this.at(r,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let r,n,s,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,m=1/this.direction.z,p=this.origin;return l>=0?(r=(e.min.x-p.x)*l,n=(e.max.x-p.x)*l):(r=(e.max.x-p.x)*l,n=(e.min.x-p.x)*l),h>=0?(s=(e.min.y-p.y)*h,a=(e.max.y-p.y)*h):(s=(e.max.y-p.y)*h,a=(e.min.y-p.y)*h),r>a||s>n||((s>r||isNaN(r))&&(r=s),(a<n||isNaN(n))&&(n=a),m>=0?(o=(e.min.z-p.z)*m,c=(e.max.z-p.z)*m):(o=(e.max.z-p.z)*m,c=(e.min.z-p.z)*m),r>c||o>n)||((o>r||r!==r)&&(r=o),(c<n||n!==n)&&(n=c),n<0)?null:this.at(r>=0?r:n,t)}intersectsBox(e){return this.intersectBox(e,di)!==null}intersectTriangle(e,t,r,n,s){const a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,m=e.x-a.x,p=e.y-a.y,v=e.z-a.z,y=t.x-a.x,f=t.y-a.y,u=t.z-a.z,d=r.x-a.x,S=r.y-a.y,A=r.z-a.z,b=Math.abs(c),g=Math.abs(l),x=Math.abs(h);let w,_,M,T,R,C,D,N,U,k,P,F;if(b>=g&&b>=x?(M=c,C=m,U=y,F=d,c>=0?(w=l,_=h,T=p,R=v,D=f,N=u,k=S,P=A):(w=h,_=l,T=v,R=p,D=u,N=f,k=A,P=S)):g>=x?(M=l,C=p,U=f,F=S,l>=0?(w=h,_=c,T=v,R=m,D=u,N=y,k=A,P=d):(w=c,_=h,T=m,R=v,D=y,N=u,k=d,P=A)):(M=h,C=v,U=u,F=A,h>=0?(w=c,_=l,T=m,R=p,D=y,N=f,k=d,P=S):(w=l,_=c,T=p,R=m,D=f,N=y,k=S,P=d)),M===0)return null;const I=w/M,z=_/M,W=1/M,ae=T-I*C,he=R-z*C,Le=D-I*U,Me=N-z*U,ze=k-I*F,Q=P-z*F,Z=ze*Me-Q*Le,ne=ae*Q-he*ze,oe=Le*he-Me*ae;if(n){if(Z<0||ne<0||oe<0)return null}else if((Z<0||ne<0||oe<0)&&(Z>0||ne>0||oe>0))return null;const re=Z+ne+oe;if(re===0)return null;const xe=W*(Z*C+ne*U+oe*F);return(re>0?xe<0:xe>0)?null:this.at(xe/re,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ka extends oi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new We(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.combine=Oa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Io=new ht,Di=new Xa,cn=new Kr,No=new X,hn=new X,un=new X,dn=new X,As=new X,pn=new X,Oo=new X,fn=new X;class Ft extends Mt{constructor(e=new It,t=new Ka){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){const r=e[t[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,s=r.length;n<s;n++){const a=r[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=n}}}}getVertexPosition(e,t){const r=this.geometry,n=r.attributes.position,s=r.morphAttributes.position,a=r.morphTargetsRelative;t.fromBufferAttribute(n,e);const o=this.morphTargetInfluences;if(s&&o){pn.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=o[c],m=s[c];h!==0&&(As.fromBufferAttribute(m,e),a?pn.addScaledVector(As,h):pn.addScaledVector(As.sub(t),h))}t.add(pn)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const r=this.geometry,n=this.material,s=this.matrixWorld;n!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),cn.copy(r.boundingSphere),cn.applyMatrix4(s),Di.copy(e.ray).recast(e.near),!(cn.containsPoint(Di.origin)===!1&&(Di.intersectSphere(cn,No)===null||Di.origin.distanceToSquared(No)>(e.far-e.near)**2))&&(Io.copy(s).invert(),Di.copy(e.ray).applyMatrix4(Io),!(r.boundingBox!==null&&Di.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(e,t,Di)))}_computeIntersections(e,t,r){let n;const s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,m=s.attributes.normal,p=s.groups,v=s.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,f=p.length;y<f;y++){const u=p[y],d=a[u.materialIndex],S=Math.max(u.start,v.start),A=Math.min(o.count,Math.min(u.start+u.count,v.start+v.count));for(let b=S,g=A;b<g;b+=3){const x=o.getX(b),w=o.getX(b+1),_=o.getX(b+2);n=mn(this,d,e,r,l,h,m,x,w,_),n&&(n.faceIndex=Math.floor(b/3),n.face.materialIndex=u.materialIndex,t.push(n))}}else{const y=Math.max(0,v.start),f=Math.min(o.count,v.start+v.count);for(let u=y,d=f;u<d;u+=3){const S=o.getX(u),A=o.getX(u+1),b=o.getX(u+2);n=mn(this,a,e,r,l,h,m,S,A,b),n&&(n.faceIndex=Math.floor(u/3),t.push(n))}}else if(c!==void 0)if(Array.isArray(a))for(let y=0,f=p.length;y<f;y++){const u=p[y],d=a[u.materialIndex],S=Math.max(u.start,v.start),A=Math.min(c.count,Math.min(u.start+u.count,v.start+v.count));for(let b=S,g=A;b<g;b+=3){const x=b,w=b+1,_=b+2;n=mn(this,d,e,r,l,h,m,x,w,_),n&&(n.faceIndex=Math.floor(b/3),n.face.materialIndex=u.materialIndex,t.push(n))}}else{const y=Math.max(0,v.start),f=Math.min(c.count,v.start+v.count);for(let u=y,d=f;u<d;u+=3){const S=u,A=u+1,b=u+2;n=mn(this,a,e,r,l,h,m,S,A,b),n&&(n.faceIndex=Math.floor(u/3),t.push(n))}}}}function Tu(i,e,t,r,n,s,a,o){let c;if(e.side===Pt?c=r.intersectTriangle(a,s,n,!0,o):c=r.intersectTriangle(n,s,a,e.side===Ci,o),c===null)return null;fn.copy(o),fn.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(fn);return l<t.near||l>t.far?null:{distance:l,point:fn.clone(),object:i}}function mn(i,e,t,r,n,s,a,o,c,l){i.getVertexPosition(o,hn),i.getVertexPosition(c,un),i.getVertexPosition(l,dn);const h=Tu(i,e,t,r,hn,un,dn,Oo);if(h){const m=new X;qt.getBarycoord(Oo,hn,un,dn,m),n&&(h.uv=qt.getInterpolatedAttribute(n,o,c,l,m,new Je)),s&&(h.uv1=qt.getInterpolatedAttribute(s,o,c,l,m,new Je)),a&&(h.normal=qt.getInterpolatedAttribute(a,o,c,l,m,new X),h.normal.dot(r.direction)>0&&h.normal.multiplyScalar(-1));const p={a:o,b:c,c:l,normal:new X,materialIndex:0};qt.getNormal(hn,un,dn,p.normal),h.face=p,h.barycoord=m}return h}class Au extends ft{constructor(e=null,t=1,r=1,n,s,a,o,c,l=wt,h=wt,m,p){super(null,a,o,c,l,h,n,s,m,p),this.isDataTexture=!0,this.image={data:e,width:t,height:r},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Ui=new Kr,Ru=new Je(.5,.5),gn=new X;class qa{constructor(e=new Ri,t=new Ri,r=new Ri,n=new Ri,s=new Ri,a=new Ri){this.planes=[e,t,r,n,s,a]}set(e,t,r,n,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(r),o[3].copy(n),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let r=0;r<6;r++)t[r].copy(e.planes[r]);return this}setFromProjectionMatrix(e,t=ri,r=!1){const n=this.planes,s=e.elements,a=s[0],o=s[1],c=s[2],l=s[3],h=s[4],m=s[5],p=s[6],v=s[7],y=s[8],f=s[9],u=s[10],d=s[11],S=s[12],A=s[13],b=s[14],g=s[15];if(n[0].setComponents(l-a,v-h,d-y,g-S).normalize(),n[1].setComponents(l+a,v+h,d+y,g+S).normalize(),n[2].setComponents(l+o,v+m,d+f,g+A).normalize(),n[3].setComponents(l-o,v-m,d-f,g-A).normalize(),r)n[4].setComponents(c,p,u,b).normalize(),n[5].setComponents(l-c,v-p,d-u,g-b).normalize();else if(n[4].setComponents(l-c,v-p,d-u,g-b).normalize(),t===ri)n[5].setComponents(l+c,v+p,d+u,g+b).normalize();else if(t===Gr)n[5].setComponents(c,p,u,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ui.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ui.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ui)}intersectsSprite(e){Ui.center.set(0,0,0);const t=Ru.distanceTo(e.center);return Ui.radius=.7071067811865476+t,Ui.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ui)}intersectsSphere(e){const t=this.planes,r=e.center,n=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(r)<n)return!1;return!0}intersectsBox(e){const t=this.planes;for(let r=0;r<6;r++){const n=t[r];if(gn.x=n.normal.x>0?e.max.x:e.min.x,gn.y=n.normal.y>0?e.max.y:e.min.y,gn.z=n.normal.z>0?e.max.z:e.min.z,n.distanceToPoint(gn)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let r=0;r<6;r++)if(t[r].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Nn extends oi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new We(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Gn=new X,Wn=new X,Do=new ht,Ar=new Xa,vn=new Kr,Rs=new X,Uo=new X;class Lu extends Mt{constructor(e=new It,t=new Nn){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,r=[0];for(let n=1,s=t.count;n<s;n++)Gn.fromBufferAttribute(t,n-1),Wn.fromBufferAttribute(t,n),r[n]=r[n-1],r[n]+=Gn.distanceTo(Wn);e.setAttribute("lineDistance",new vt(r,1))}else He("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const r=this.geometry,n=this.matrixWorld,s=e.params.Line.threshold,a=r.drawRange;if(r.boundingSphere===null&&r.computeBoundingSphere(),vn.copy(r.boundingSphere),vn.applyMatrix4(n),vn.radius+=s,e.ray.intersectsSphere(vn)===!1)return;Do.copy(n).invert(),Ar.copy(e.ray).applyMatrix4(Do);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=r.index,m=r.attributes.position;if(h!==null){const p=Math.max(0,a.start),v=Math.min(h.count,a.start+a.count);for(let y=p,f=v-1;y<f;y+=l){const u=h.getX(y),d=h.getX(y+1),S=_n(this,e,Ar,c,u,d,y);S&&t.push(S)}if(this.isLineLoop){const y=h.getX(v-1),f=h.getX(p),u=_n(this,e,Ar,c,y,f,v-1);u&&t.push(u)}}else{const p=Math.max(0,a.start),v=Math.min(m.count,a.start+a.count);for(let y=p,f=v-1;y<f;y+=l){const u=_n(this,e,Ar,c,y,y+1,y);u&&t.push(u)}if(this.isLineLoop){const y=_n(this,e,Ar,c,v-1,p,v-1);y&&t.push(y)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){const r=e[t[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,s=r.length;n<s;n++){const a=r[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=n}}}}}function _n(i,e,t,r,n,s,a){const o=i.geometry.attributes.position;if(Gn.fromBufferAttribute(o,n),Wn.fromBufferAttribute(o,s),t.distanceSqToSegment(Gn,Wn,Rs,Uo)>r)return;Rs.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Rs);if(!(c<e.near||c>e.far))return{distance:c,point:Uo.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}const Fo=new X,ko=new X;class Bo extends Lu{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,r=[];for(let n=0,s=t.count;n<s;n+=2)Fo.fromBufferAttribute(t,n),ko.fromBufferAttribute(t,n+1),r[n]=n===0?0:r[n-1],r[n+1]=r[n]+Fo.distanceTo(ko);e.setAttribute("lineDistance",new vt(r,1))}else He("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Ir extends oi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new We(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const zo=new ht,Ea=new Xa,yn=new Kr,xn=new X;class Ls extends Mt{constructor(e=new It,t=new Ir){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const r=this.geometry,n=this.matrixWorld,s=e.params.Points.threshold,a=r.drawRange;if(r.boundingSphere===null&&r.computeBoundingSphere(),yn.copy(r.boundingSphere),yn.applyMatrix4(n),yn.radius+=s,e.ray.intersectsSphere(yn)===!1)return;zo.copy(n).invert(),Ea.copy(e.ray).applyMatrix4(zo);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=r.index,h=r.attributes.position;if(l!==null){const m=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let v=m,y=p;v<y;v++){const f=l.getX(v);xn.fromBufferAttribute(h,f),Vo(xn,f,c,n,e,t,this)}}else{const m=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let v=m,y=p;v<y;v++)xn.fromBufferAttribute(h,v),Vo(xn,v,c,n,e,t,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){const r=e[t[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,s=r.length;n<s;n++){const a=r[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=n}}}}}function Vo(i,e,t,r,n,s,a){const o=Ea.distanceSqToPoint(i);if(o<t){const c=new X;Ea.closestPointToPoint(i,c),c.applyMatrix4(r);const l=n.ray.origin.distanceTo(c);if(l<n.near||l>n.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class _c extends ft{constructor(e=[],t=Gi,r,n,s,a,o,c,l,h){super(e,t,r,n,s,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Xr extends ft{constructor(e,t,r=si,n,s,a,o=wt,c=wt,l,h=yi,m=1){if(h!==yi&&h!==Vi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const p={width:e,height:t,depth:m};super(p,n,s,a,o,c,h,r,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Wa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Cu extends Xr{constructor(e,t=si,r=Gi,n,s,a=wt,o=wt,c,l=yi){const h={width:e,height:e,depth:1},m=[h,h,h,h,h,h];super(e,e,t,r,n,s,a,o,c,l),this.image=m,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class yc extends ft{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class qr extends It{constructor(e=1,t=1,r=1,n=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:r,widthSegments:n,heightSegments:s,depthSegments:a};const o=this;n=Math.floor(n),s=Math.floor(s),a=Math.floor(a);const c=[],l=[],h=[],m=[];let p=0,v=0;y("z","y","x",-1,-1,r,t,e,a,s,0),y("z","y","x",1,-1,r,t,-e,a,s,1),y("x","z","y",1,1,e,r,t,n,a,2),y("x","z","y",1,-1,e,r,-t,n,a,3),y("x","y","z",1,-1,e,t,r,n,s,4),y("x","y","z",-1,-1,e,t,-r,n,s,5),this.setIndex(c),this.setAttribute("position",new vt(l,3)),this.setAttribute("normal",new vt(h,3)),this.setAttribute("uv",new vt(m,2));function y(f,u,d,S,A,b,g,x,w,_,M){const T=b/w,R=g/_,C=b/2,D=g/2,N=x/2,U=w+1,k=_+1;let P=0,F=0;const I=new X;for(let z=0;z<k;z++){const W=z*R-D;for(let ae=0;ae<U;ae++){const he=ae*T-C;I[f]=he*S,I[u]=W*A,I[d]=N,l.push(I.x,I.y,I.z),I[f]=0,I[u]=0,I[d]=x>0?1:-1,h.push(I.x,I.y,I.z),m.push(ae/w),m.push(1-z/_),P+=1}}for(let z=0;z<_;z++)for(let W=0;W<w;W++){const ae=p+W+U*z,he=p+W+U*(z+1),Le=p+(W+1)+U*(z+1),Me=p+(W+1)+U*z;c.push(ae,he,Me),c.push(he,Le,Me),F+=6}o.addGroup(v,F,M),v+=F,p+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new qr(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Yn extends It{constructor(e=1,t=1,r=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:r,heightSegments:n};const s=e/2,a=t/2,o=Math.floor(r),c=Math.floor(n),l=o+1,h=c+1,m=e/o,p=t/c,v=[],y=[],f=[],u=[];for(let d=0;d<h;d++){const S=d*p-a;for(let A=0;A<l;A++){const b=A*m-s;y.push(b,-S,0),f.push(0,0,1),u.push(A/o),u.push(1-d/c)}}for(let d=0;d<c;d++)for(let S=0;S<o;S++){const A=S+l*d,b=S+l*(d+1),g=S+1+l*(d+1),x=S+1+l*d;v.push(A,b,x),v.push(b,g,x)}this.setIndex(v),this.setAttribute("position",new vt(y,3)),this.setAttribute("normal",new vt(f,3)),this.setAttribute("uv",new vt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Yn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Ya extends It{constructor(e=1,t=32,r=16,n=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:r,phiStart:n,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),r=Math.max(2,Math.floor(r));const c=Math.min(a+o,Math.PI);let l=0;const h=[],m=new X,p=new X,v=[],y=[],f=[],u=[];for(let d=0;d<=r;d++){const S=[],A=d/r,b=a+A*o,g=e*Math.cos(b),x=Math.sqrt(e*e-g*g);let w=0;d===0&&a===0?w=.5/t:d===r&&c===Math.PI&&(w=-.5/t);for(let _=0;_<=t;_++){const M=_/t,T=n+M*s;m.x=-x*Math.cos(T),m.y=g,m.z=x*Math.sin(T),y.push(m.x,m.y,m.z),p.copy(m).normalize(),f.push(p.x,p.y,p.z),u.push(M+w,1-A),S.push(l++)}h.push(S)}for(let d=0;d<r;d++)for(let S=0;S<t;S++){const A=h[d][S+1],b=h[d][S],g=h[d+1][S],x=h[d+1][S+1];(d!==0||a>0)&&v.push(A,b,x),(d!==r-1||c<Math.PI)&&v.push(b,g,x)}this.setIndex(v),this.setAttribute("position",new vt(y,3)),this.setAttribute("normal",new vt(f,3)),this.setAttribute("uv",new vt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ya(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function gr(i){const e={};for(const t in i){e[t]={};for(const r in i[t]){const n=i[t][r];if(Ho(n))n.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][r]=null):e[t][r]=n.clone();else if(Array.isArray(n))if(Ho(n[0])){const s=[];for(let a=0,o=n.length;a<o;a++)s[a]=n[a].clone();e[t][r]=s}else e[t][r]=n.slice();else e[t][r]=n}}return e}function Ct(i){const e={};for(let t=0;t<i.length;t++){const r=gr(i[t]);for(const n in r)e[n]=r[n]}return e}function Ho(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Pu(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function xc(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ye.workingColorSpace}const Iu={clone:gr,merge:Ct};var Nu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ou=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Zt extends oi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Nu,this.fragmentShader=Ou,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=gr(e.uniforms),this.uniformsGroups=Pu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const n in this.uniforms){const s=this.uniforms[n].value;s&&s.isTexture?t.uniforms[n]={type:"t",value:s.toJSON(e).uuid}:s&&s.isColor?t.uniforms[n]={type:"c",value:s.getHex()}:s&&s.isVector2?t.uniforms[n]={type:"v2",value:s.toArray()}:s&&s.isVector3?t.uniforms[n]={type:"v3",value:s.toArray()}:s&&s.isVector4?t.uniforms[n]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?t.uniforms[n]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?t.uniforms[n]={type:"m4",value:s.toArray()}:t.uniforms[n]={value:s}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const r={};for(const n in this.extensions)this.extensions[n]===!0&&(r[n]=!0);return Object.keys(r).length>0&&(t.extensions=r),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const r in e.uniforms){const n=e.uniforms[r];switch(this.uniforms[r]={},n.type){case"t":this.uniforms[r].value=t[n.value]||null;break;case"c":this.uniforms[r].value=new We().setHex(n.value);break;case"v2":this.uniforms[r].value=new Je().fromArray(n.value);break;case"v3":this.uniforms[r].value=new X().fromArray(n.value);break;case"v4":this.uniforms[r].value=new pt().fromArray(n.value);break;case"m3":this.uniforms[r].value=new Ke().fromArray(n.value);break;case"m4":this.uniforms[r].value=new ht().fromArray(n.value);break;default:this.uniforms[r].value=n.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const r in e.extensions)this.extensions[r]=e.extensions[r];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Du extends Zt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class __ extends oi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new We(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new We(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zn,this.normalScale=new Je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Za extends oi{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new We(16777215),this.specular=new We(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new We(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zn,this.normalScale=new Je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.combine=Oa,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Uu extends oi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ph,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Fu extends oi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Fr={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Go(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Go(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Go(i){try{const e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}class bc{constructor(e,t,r){const n=this;let s=!1,a=0,o=0,c;const l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=r,this._abortController=null,this.itemStart=function(h){o++,s===!1&&n.onStart!==void 0&&n.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(s=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,m){return l.push(h,m),this},this.removeHandler=function(h){const m=l.indexOf(h);return m!==-1&&l.splice(m,2),this},this.getHandler=function(h){for(let m=0,p=l.length;m<p;m+=2){const v=l[m],y=l[m+1];if(v.global&&(v.lastIndex=0),v.test(h))return y}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const Sc=new bc;class yr{constructor(e){this.manager=e!==void 0?e:Sc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){const r=this;return new Promise(function(n,s){r.load(e,n,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}yr.DEFAULT_MATERIAL_NAME="__DEFAULT";const pi={};class ku extends Error{constructor(e,t){super(e),this.response=t}}class Mc extends yr{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,r,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=Fr.get(`file:${e}`);if(s!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0);return}if(pi[e]!==void 0){pi[e].push({onLoad:t,onProgress:r,onError:n});return}pi[e]=[],pi[e].push({onLoad:t,onProgress:r,onError:n});const a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&He("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;const h=pi[e],m=l.body.getReader(),p=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),v=p?parseInt(p):0,y=v!==0;let f=0;const u=new ReadableStream({start(d){S();function S(){m.read().then(({done:A,value:b})=>{if(A)d.close();else{f+=b.byteLength;const g=new ProgressEvent("progress",{lengthComputable:y,loaded:f,total:v});for(let x=0,w=h.length;x<w;x++){const _=h[x];_.onProgress&&_.onProgress(g)}d.enqueue(b),S()}},A=>{d.error(A)})}}});return new Response(u)}else throw new ku(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o==="")return l.text();{const h=/charset="?([^;"\s]*)"?/i.exec(o),m=h&&h[1]?h[1].toLowerCase():void 0,p=new TextDecoder(m);return l.arrayBuffer().then(v=>p.decode(v))}}}).then(l=>{Fr.add(`file:${e}`,l);const h=pi[e];delete pi[e];for(let m=0,p=h.length;m<p;m++){const v=h[m];v.onLoad&&v.onLoad(l)}}).catch(l=>{const h=pi[e];if(h===void 0)throw this.manager.itemError(e),l;delete pi[e];for(let m=0,p=h.length;m<p;m++){const v=h[m];v.onError&&v.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const sr=new WeakMap;class Bu extends yr{constructor(e){super(e)}load(e,t,r,n){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=this,a=Fr.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0);else{let m=sr.get(a);m===void 0&&(m=[],sr.set(a,m)),m.push({onLoad:t,onError:n})}return a}const o=Wr("img");function c(){h(),t&&t(this);const m=sr.get(this)||[];for(let p=0;p<m.length;p++){const v=m[p];v.onLoad&&v.onLoad(this)}sr.delete(this),s.manager.itemEnd(e)}function l(m){h(),n&&n(m),Fr.remove(`image:${e}`);const p=sr.get(this)||[];for(let v=0;v<p.length;v++){const y=p[v];y.onError&&y.onError(m)}sr.delete(this),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Fr.add(`image:${e}`,o),s.manager.itemStart(e),o.src=e,o}}class zu extends yr{constructor(e){super(e)}load(e,t,r,n){const s=new ft,a=new Bu(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},r,n),s}}class wc extends Mt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new We(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}const Cs=new ht,Wo=new X,jo=new X;class Vu{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Je(512,512),this.mapType=Ut,this.map=null,this.mapPass=null,this.matrix=new ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new qa,this._frameExtents=new Je(1,1),this._viewportCount=1,this._viewports=[new pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;Wo.setFromMatrixPosition(e.matrixWorld),t.position.copy(Wo),jo.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(jo),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,r,n){Cs.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),r.setFromProjectionMatrix(Cs,e.coordinateSystem,e.reversedDepth);const s=this._frameExtents,a=n?n.z/s.x:1,o=n?n.w/s.y:1,c=n?n.x/s.x:0,l=n?n.y/s.y:0;e.coordinateSystem===Gr||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),t.multiply(Cs)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const bn=new X,Sn=new _r,Qt=new X;class Ec extends Mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ht,this.projectionMatrix=new ht,this.projectionMatrixInverse=new ht,this.coordinateSystem=ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(bn,Sn,Qt),Qt.x===1&&Qt.y===1&&Qt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(bn,Sn,Qt.set(1,1,1)).invert()}updateWorldMatrix(e,t,r=!1){super.updateWorldMatrix(e,t,r),this.matrixWorld.decompose(bn,Sn,Qt),Qt.x===1&&Qt.y===1&&Qt.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(bn,Sn,Qt.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Ai=new X,Xo=new Je,Ko=new Je;class Vt extends Ec{constructor(e=50,t=1,r=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=r,this.far=n,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=jr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Dr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return jr*2*Math.atan(Math.tan(Dr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,r){Ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ai.x,Ai.y).multiplyScalar(-e/Ai.z),Ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),r.set(Ai.x,Ai.y).multiplyScalar(-e/Ai.z)}getViewSize(e,t){return this.getViewBounds(e,Xo,Ko),t.subVectors(Ko,Xo)}setViewOffset(e,t,r,n,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=r,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Dr*.5*this.fov)/this.zoom,r=2*t,n=this.aspect*r,s=-.5*n;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*n/c,t-=a.offsetY*r/l,n*=a.width/c,r*=a.height/l}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,t,t-r,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class $a extends Ec{constructor(e=-1,t=1,r=1,n=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=r,this.bottom=n,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,r,n,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=r,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),r=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let s=r-e,a=r+e,o=n+t,c=n-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Hu extends Vu{constructor(){super(new $a(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Gu extends wc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.shadow=new Hu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}class Wu extends wc{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class ju{static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}class y_ extends It{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){const e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}}const ar=-90,or=1;class Xu extends Mt{constructor(e,t,r){super(),this.type="CubeCamera",this.renderTarget=r,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new Vt(ar,or,e,t);n.layers=this.layers,this.add(n);const s=new Vt(ar,or,e,t);s.layers=this.layers,this.add(s);const a=new Vt(ar,or,e,t);a.layers=this.layers,this.add(a);const o=new Vt(ar,or,e,t);o.layers=this.layers,this.add(o);const c=new Vt(ar,or,e,t);c.layers=this.layers,this.add(c);const l=new Vt(ar,or,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[r,n,s,a,o,c]=t;for(const l of t)this.remove(l);if(e===ri)r.up.set(0,1,0),r.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Gr)r.up.set(0,-1,0),r.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:r,activeMipmapLevel:n}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,c,l,h]=this.children,m=e.getRenderTarget(),p=e.getActiveCubeFace(),v=e.getActiveMipmapLevel(),y=e.xr.enabled;e.xr.enabled=!1;const f=r.texture.generateMipmaps;r.texture.generateMipmaps=!1;let u=!1;e.isWebGLRenderer===!0?u=e.state.buffers.depth.getReversed():u=e.reversedDepthBuffer,e.setRenderTarget(r,0,n),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(r,1,n),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(r,2,n),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(r,3,n),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(r,4,n),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),r.texture.generateMipmaps=f,e.setRenderTarget(r,5,n),u&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(m,p,v),e.xr.enabled=y,r.texture.needsPMREMUpdate=!0}}class Ku extends Vt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}class x_{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=qu.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}}function qu(){this._document.hidden===!1&&this.reset()}class Yu{constructor(e=1,t=0,r=0){this.radius=e,this.phi=t,this.theta=r}set(e,t,r){return this.radius=e,this.phi=t,this.theta=r,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Ze(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,r){return this.radius=Math.sqrt(e*e+t*t+r*r),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,r),this.phi=Math.acos(Ze(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const Tc=class{constructor(i,e,t,r){this.elements=[1,0,0,1],i!==void 0&&this.set(i,e,t,r)}identity(){return this.set(1,0,0,1),this}fromArray(i,e=0){for(let t=0;t<4;t++)this.elements[t]=i[t+e];return this}set(i,e,t,r){const n=this.elements;return n[0]=i,n[2]=e,n[1]=t,n[3]=r,this}};Tc.prototype.isMatrix2=!0;let b_=Tc;function qo(i,e,t,r){const n=Zu(r);switch(t){case rc:return i*e;case sc:return i*e/n.components*n.byteLength;case ka:return i*e/n.components*n.byteLength;case Wi:return i*e*2/n.components*n.byteLength;case Ba:return i*e*2/n.components*n.byteLength;case nc:return i*e*3/n.components*n.byteLength;case Yt:return i*e*4/n.components*n.byteLength;case za:return i*e*4/n.components*n.byteLength;case Ln:case Cn:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Pn:case In:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Zs:case Js:return Math.max(i,16)*Math.max(e,8)/4;case Ys:case $s:return Math.max(i,8)*Math.max(e,8)/2;case Qs:case ea:case ia:case ra:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ta:case kn:case na:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case sa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case aa:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case oa:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case la:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ca:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ha:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case ua:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case da:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case pa:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case fa:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ma:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ga:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case va:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case _a:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ya:case xa:case ba:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Sa:case Ma:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Bn:case wa:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Zu(i){switch(i){case Ut:case Ql:return{byteLength:1,components:1};case Vr:case ec:case ai:return{byteLength:2,components:1};case Ua:case Fa:return{byteLength:2,components:4};case si:case Da:case ii:return{byteLength:4,components:1};case tc:case ic:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Na}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Na);function Ac(){let i=null,e=!1,t=null,r=null;function n(s,a){r=i.requestAnimationFrame(n),t(s,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(r=i.requestAnimationFrame(n),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(r),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function $u(i){const e=new WeakMap;function t(o,c){const l=o.array,h=o.usage,m=l.byteLength,p=i.createBuffer();i.bindBuffer(c,p),i.bufferData(c,l,h),o.onUploadCallback();let v;if(l instanceof Float32Array)v=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)v=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?v=i.HALF_FLOAT:v=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)v=i.SHORT;else if(l instanceof Uint32Array)v=i.UNSIGNED_INT;else if(l instanceof Int32Array)v=i.INT;else if(l instanceof Int8Array)v=i.BYTE;else if(l instanceof Uint8Array)v=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)v=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:p,type:v,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:m}}function r(o,c,l){const h=c.array,m=c.updateRanges;if(i.bindBuffer(l,o),m.length===0)i.bufferSubData(l,0,h);else{m.sort((v,y)=>v.start-y.start);let p=0;for(let v=1;v<m.length;v++){const y=m[p],f=m[v];f.start<=y.start+y.count+1?y.count=Math.max(y.count,f.start+f.count-y.start):(++p,m[p]=f)}m.length=p+1;for(let v=0,y=m.length;v<y;v++){const f=m[v];i.bufferSubData(l,f.start*h.BYTES_PER_ELEMENT,h,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(l.buffer,o,c),l.version=o.version}}return{get:n,remove:s,update:a}}var Ju=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Qu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ed=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,td=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,id=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,rd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,nd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,sd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ad=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,od=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ld=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,hd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ud=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,dd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,pd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,fd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,md=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,gd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_d=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,yd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,xd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,bd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Sd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Md=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,wd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ed=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Td=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ad=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Rd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ld=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Pd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Id=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Nd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Od=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Dd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ud=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Fd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,kd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Bd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Wd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,jd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Kd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Yd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Zd=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,$d=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Jd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Qd=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ep=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,tp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,np=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,sp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ap=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,op=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,lp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,up=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,dp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,pp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,mp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,vp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,_p=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,bp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Sp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Mp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ep=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Tp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ap=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Rp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Lp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Cp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Pp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ip=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Np=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Op=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Dp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Up=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Fp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,kp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,zp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Vp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Hp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Wp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Xp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Kp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,qp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Yp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Zp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$p=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Jp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ef=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,tf=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,nf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,af=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,of=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,lf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,cf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,hf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,df=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,pf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ff=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,_f=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yf=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,xf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,bf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mf=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,wf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ef=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Af=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Rf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Pf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,If=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,qe={alphahash_fragment:Ju,alphahash_pars_fragment:Qu,alphamap_fragment:ed,alphamap_pars_fragment:td,alphatest_fragment:id,alphatest_pars_fragment:rd,aomap_fragment:nd,aomap_pars_fragment:sd,batching_pars_vertex:ad,batching_vertex:od,begin_vertex:ld,beginnormal_vertex:cd,bsdfs:hd,iridescence_fragment:ud,bumpmap_pars_fragment:dd,clipping_planes_fragment:pd,clipping_planes_pars_fragment:fd,clipping_planes_pars_vertex:md,clipping_planes_vertex:gd,color_fragment:vd,color_pars_fragment:_d,color_pars_vertex:yd,color_vertex:xd,common:bd,cube_uv_reflection_fragment:Sd,defaultnormal_vertex:Md,displacementmap_pars_vertex:wd,displacementmap_vertex:Ed,emissivemap_fragment:Td,emissivemap_pars_fragment:Ad,colorspace_fragment:Rd,colorspace_pars_fragment:Ld,envmap_fragment:Cd,envmap_common_pars_fragment:Pd,envmap_pars_fragment:Id,envmap_pars_vertex:Nd,envmap_physical_pars_fragment:Wd,envmap_vertex:Od,fog_vertex:Dd,fog_pars_vertex:Ud,fog_fragment:Fd,fog_pars_fragment:kd,gradientmap_pars_fragment:Bd,lightmap_pars_fragment:zd,lights_lambert_fragment:Vd,lights_lambert_pars_fragment:Hd,lights_pars_begin:Gd,lights_toon_fragment:jd,lights_toon_pars_fragment:Xd,lights_phong_fragment:Kd,lights_phong_pars_fragment:qd,lights_physical_fragment:Yd,lights_physical_pars_fragment:Zd,lights_fragment_begin:$d,lights_fragment_maps:Jd,lights_fragment_end:Qd,lightprobes_pars_fragment:ep,logdepthbuf_fragment:tp,logdepthbuf_pars_fragment:ip,logdepthbuf_pars_vertex:rp,logdepthbuf_vertex:np,map_fragment:sp,map_pars_fragment:ap,map_particle_fragment:op,map_particle_pars_fragment:lp,metalnessmap_fragment:cp,metalnessmap_pars_fragment:hp,morphinstance_vertex:up,morphcolor_vertex:dp,morphnormal_vertex:pp,morphtarget_pars_vertex:fp,morphtarget_vertex:mp,normal_fragment_begin:gp,normal_fragment_maps:vp,normal_pars_fragment:_p,normal_pars_vertex:yp,normal_vertex:xp,normalmap_pars_fragment:bp,clearcoat_normal_fragment_begin:Sp,clearcoat_normal_fragment_maps:Mp,clearcoat_pars_fragment:wp,iridescence_pars_fragment:Ep,opaque_fragment:Tp,packing:Ap,premultiplied_alpha_fragment:Rp,project_vertex:Lp,dithering_fragment:Cp,dithering_pars_fragment:Pp,roughnessmap_fragment:Ip,roughnessmap_pars_fragment:Np,shadowmap_pars_fragment:Op,shadowmap_pars_vertex:Dp,shadowmap_vertex:Up,shadowmask_pars_fragment:Fp,skinbase_vertex:kp,skinning_pars_vertex:Bp,skinning_vertex:zp,skinnormal_vertex:Vp,specularmap_fragment:Hp,specularmap_pars_fragment:Gp,tonemapping_fragment:Wp,tonemapping_pars_fragment:jp,transmission_fragment:Xp,transmission_pars_fragment:Kp,uv_pars_fragment:qp,uv_pars_vertex:Yp,uv_vertex:Zp,worldpos_vertex:$p,background_vert:Jp,background_frag:Qp,backgroundCube_vert:ef,backgroundCube_frag:tf,cube_vert:rf,cube_frag:nf,depth_vert:sf,depth_frag:af,distance_vert:of,distance_frag:lf,equirect_vert:cf,equirect_frag:hf,linedashed_vert:uf,linedashed_frag:df,meshbasic_vert:pf,meshbasic_frag:ff,meshlambert_vert:mf,meshlambert_frag:gf,meshmatcap_vert:vf,meshmatcap_frag:_f,meshnormal_vert:yf,meshnormal_frag:xf,meshphong_vert:bf,meshphong_frag:Sf,meshphysical_vert:Mf,meshphysical_frag:wf,meshtoon_vert:Ef,meshtoon_frag:Tf,points_vert:Af,points_frag:Rf,shadow_vert:Lf,shadow_frag:Cf,sprite_vert:Pf,sprite_frag:If},Se={common:{diffuse:{value:new We(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new We(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new X},probesMax:{value:new X},probesResolution:{value:new X}},points:{diffuse:{value:new We(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new We(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},ti={basic:{uniforms:Ct([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.fog]),vertexShader:qe.meshbasic_vert,fragmentShader:qe.meshbasic_frag},lambert:{uniforms:Ct([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,Se.lights,{emissive:{value:new We(0)},envMapIntensity:{value:1}}]),vertexShader:qe.meshlambert_vert,fragmentShader:qe.meshlambert_frag},phong:{uniforms:Ct([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,Se.lights,{emissive:{value:new We(0)},specular:{value:new We(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:qe.meshphong_vert,fragmentShader:qe.meshphong_frag},standard:{uniforms:Ct([Se.common,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.roughnessmap,Se.metalnessmap,Se.fog,Se.lights,{emissive:{value:new We(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag},toon:{uniforms:Ct([Se.common,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.gradientmap,Se.fog,Se.lights,{emissive:{value:new We(0)}}]),vertexShader:qe.meshtoon_vert,fragmentShader:qe.meshtoon_frag},matcap:{uniforms:Ct([Se.common,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,{matcap:{value:null}}]),vertexShader:qe.meshmatcap_vert,fragmentShader:qe.meshmatcap_frag},points:{uniforms:Ct([Se.points,Se.fog]),vertexShader:qe.points_vert,fragmentShader:qe.points_frag},dashed:{uniforms:Ct([Se.common,Se.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qe.linedashed_vert,fragmentShader:qe.linedashed_frag},depth:{uniforms:Ct([Se.common,Se.displacementmap]),vertexShader:qe.depth_vert,fragmentShader:qe.depth_frag},normal:{uniforms:Ct([Se.common,Se.bumpmap,Se.normalmap,Se.displacementmap,{opacity:{value:1}}]),vertexShader:qe.meshnormal_vert,fragmentShader:qe.meshnormal_frag},sprite:{uniforms:Ct([Se.sprite,Se.fog]),vertexShader:qe.sprite_vert,fragmentShader:qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qe.background_vert,fragmentShader:qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:qe.backgroundCube_vert,fragmentShader:qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qe.cube_vert,fragmentShader:qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qe.equirect_vert,fragmentShader:qe.equirect_frag},distance:{uniforms:Ct([Se.common,Se.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qe.distance_vert,fragmentShader:qe.distance_frag},shadow:{uniforms:Ct([Se.lights,Se.fog,{color:{value:new We(0)},opacity:{value:1}}]),vertexShader:qe.shadow_vert,fragmentShader:qe.shadow_frag}};ti.physical={uniforms:Ct([ti.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new We(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new We(0)},specularColor:{value:new We(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:qe.meshphysical_vert,fragmentShader:qe.meshphysical_frag};const Mn={r:0,b:0,g:0},Nf=new ht,Rc=new Ke;Rc.set(-1,0,0,0,1,0,0,0,1);function Of(i,e,t,r,n,s){const a=new We(0);let o=n===!0?0:1,c,l,h=null,m=0,p=null;function v(S){let A=S.isScene===!0?S.background:null;if(A&&A.isTexture){const b=S.backgroundBlurriness>0;A=e.get(A,b)}return A}function y(S){let A=!1;const b=v(S);b===null?u(a,o):b&&b.isColor&&(u(b,1),A=!0);const g=i.xr.getEnvironmentBlendMode();g==="additive"?t.buffers.color.setClear(0,0,0,1,s):g==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(i.autoClear||A)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function f(S,A){const b=v(A);b&&(b.isCubeTexture||b.mapping===qn)?(l===void 0&&(l=new Ft(new qr(1,1,1),new Zt({name:"BackgroundCubeMaterial",uniforms:gr(ti.backgroundCube.uniforms),vertexShader:ti.backgroundCube.vertexShader,fragmentShader:ti.backgroundCube.fragmentShader,side:Pt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(g,x,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=b,l.material.uniforms.backgroundBlurriness.value=A.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Nf.makeRotationFromEuler(A.backgroundRotation)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Rc),l.material.toneMapped=Ye.getTransfer(b.colorSpace)!==rt,(h!==b||m!==b.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,h=b,m=b.version,p=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new Ft(new Yn(2,2),new Zt({name:"BackgroundMaterial",uniforms:gr(ti.background.uniforms),vertexShader:ti.background.vertexShader,fragmentShader:ti.background.fragmentShader,side:Ci,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,c.material.toneMapped=Ye.getTransfer(b.colorSpace)!==rt,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(h!==b||m!==b.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,h=b,m=b.version,p=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function u(S,A){S.getRGB(Mn,xc(i)),t.buffers.color.setClear(Mn.r,Mn.g,Mn.b,A,s)}function d(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(S,A=1){a.set(S),o=A,u(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,u(a,o)},render:y,addToRenderList:f,dispose:d}}function Df(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),r={},n=p(null);let s=n,a=!1;function o(R,C,D,N,U){let k=!1;const P=m(R,N,D,C);s!==P&&(s=P,l(s.object)),k=v(R,N,D,U),k&&y(R,N,D,U),U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,b(R,C,D,N),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function c(){return i.createVertexArray()}function l(R){return i.bindVertexArray(R)}function h(R){return i.deleteVertexArray(R)}function m(R,C,D,N){const U=N.wireframe===!0;let k=r[C.id];k===void 0&&(k={},r[C.id]=k);const P=R.isInstancedMesh===!0?R.id:0;let F=k[P];F===void 0&&(F={},k[P]=F);let I=F[D.id];I===void 0&&(I={},F[D.id]=I);let z=I[U];return z===void 0&&(z=p(c()),I[U]=z),z}function p(R){const C=[],D=[],N=[];for(let U=0;U<t;U++)C[U]=0,D[U]=0,N[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:D,attributeDivisors:N,object:R,attributes:{},index:null}}function v(R,C,D,N){const U=s.attributes,k=C.attributes;let P=0;const F=D.getAttributes();for(const I in F)if(F[I].location>=0){const z=U[I];let W=k[I];if(W===void 0&&(I==="instanceMatrix"&&R.instanceMatrix&&(W=R.instanceMatrix),I==="instanceColor"&&R.instanceColor&&(W=R.instanceColor)),z===void 0||z.attribute!==W||W&&z.data!==W.data)return!0;P++}return s.attributesNum!==P||s.index!==N}function y(R,C,D,N){const U={},k=C.attributes;let P=0;const F=D.getAttributes();for(const I in F)if(F[I].location>=0){let z=k[I];z===void 0&&(I==="instanceMatrix"&&R.instanceMatrix&&(z=R.instanceMatrix),I==="instanceColor"&&R.instanceColor&&(z=R.instanceColor));const W={};W.attribute=z,z&&z.data&&(W.data=z.data),U[I]=W,P++}s.attributes=U,s.attributesNum=P,s.index=N}function f(){const R=s.newAttributes;for(let C=0,D=R.length;C<D;C++)R[C]=0}function u(R){d(R,0)}function d(R,C){const D=s.newAttributes,N=s.enabledAttributes,U=s.attributeDivisors;D[R]=1,N[R]===0&&(i.enableVertexAttribArray(R),N[R]=1),U[R]!==C&&(i.vertexAttribDivisor(R,C),U[R]=C)}function S(){const R=s.newAttributes,C=s.enabledAttributes;for(let D=0,N=C.length;D<N;D++)C[D]!==R[D]&&(i.disableVertexAttribArray(D),C[D]=0)}function A(R,C,D,N,U,k,P){P===!0?i.vertexAttribIPointer(R,C,D,U,k):i.vertexAttribPointer(R,C,D,N,U,k)}function b(R,C,D,N){f();const U=N.attributes,k=D.getAttributes(),P=C.defaultAttributeValues;for(const F in k){const I=k[F];if(I.location>=0){let z=U[F];if(z===void 0&&(F==="instanceMatrix"&&R.instanceMatrix&&(z=R.instanceMatrix),F==="instanceColor"&&R.instanceColor&&(z=R.instanceColor)),z!==void 0){const W=z.normalized,ae=z.itemSize,he=e.get(z);if(he===void 0)continue;const Le=he.buffer,Me=he.type,ze=he.bytesPerElement,Q=Me===i.INT||Me===i.UNSIGNED_INT||z.gpuType===Da;if(z.isInterleavedBufferAttribute){const Z=z.data,ne=Z.stride,oe=z.offset;if(Z.isInstancedInterleavedBuffer){for(let re=0;re<I.locationSize;re++)d(I.location+re,Z.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let re=0;re<I.locationSize;re++)u(I.location+re);i.bindBuffer(i.ARRAY_BUFFER,Le);for(let re=0;re<I.locationSize;re++)A(I.location+re,ae/I.locationSize,Me,W,ne*ze,(oe+ae/I.locationSize*re)*ze,Q)}else{if(z.isInstancedBufferAttribute){for(let Z=0;Z<I.locationSize;Z++)d(I.location+Z,z.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=z.meshPerAttribute*z.count)}else for(let Z=0;Z<I.locationSize;Z++)u(I.location+Z);i.bindBuffer(i.ARRAY_BUFFER,Le);for(let Z=0;Z<I.locationSize;Z++)A(I.location+Z,ae/I.locationSize,Me,W,ae*ze,ae/I.locationSize*Z*ze,Q)}}else if(P!==void 0){const W=P[F];if(W!==void 0)switch(W.length){case 2:i.vertexAttrib2fv(I.location,W);break;case 3:i.vertexAttrib3fv(I.location,W);break;case 4:i.vertexAttrib4fv(I.location,W);break;default:i.vertexAttrib1fv(I.location,W)}}}}S()}function g(){M();for(const R in r){const C=r[R];for(const D in C){const N=C[D];for(const U in N){const k=N[U];for(const P in k)h(k[P].object),delete k[P];delete N[U]}}delete r[R]}}function x(R){if(r[R.id]===void 0)return;const C=r[R.id];for(const D in C){const N=C[D];for(const U in N){const k=N[U];for(const P in k)h(k[P].object),delete k[P];delete N[U]}}delete r[R.id]}function w(R){for(const C in r){const D=r[C];for(const N in D){const U=D[N];if(U[R.id]===void 0)continue;const k=U[R.id];for(const P in k)h(k[P].object),delete k[P];delete U[R.id]}}}function _(R){for(const C in r){const D=r[C],N=R.isInstancedMesh===!0?R.id:0,U=D[N];if(U!==void 0){for(const k in U){const P=U[k];for(const F in P)h(P[F].object),delete P[F];delete U[k]}delete D[N],Object.keys(D).length===0&&delete r[C]}}}function M(){T(),a=!0,s!==n&&(s=n,l(s.object))}function T(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:M,resetDefaultState:T,dispose:g,releaseStatesOfGeometry:x,releaseStatesOfObject:_,releaseStatesOfProgram:w,initAttributes:f,enableAttribute:u,disableUnusedAttributes:S}}function Uf(i,e,t){let r;function n(c){r=c}function s(c,l){i.drawArrays(r,c,l),t.update(l,r,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(r,c,l,h),t.update(l,r,h))}function o(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(r,c,0,l,0,h);let m=0;for(let p=0;p<h;p++)m+=l[p];t.update(m,r,1)}this.setMode=n,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function Ff(i,e,t,r){let n;function s(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){const w=e.get("EXT_texture_filter_anisotropic");n=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(w){return!(w!==Yt&&r.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){const _=w===ai&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(w!==Ut&&w!==ii&&!_&&r.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const h=c(l);h!==l&&(He("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const m=t.logarithmicDepthBuffer===!0,p=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&p===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const v=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_TEXTURE_SIZE),u=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),g=i.getParameter(i.MAX_SAMPLES),x=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:m,reversedDepthBuffer:p,maxTextures:v,maxVertexTextures:y,maxTextureSize:f,maxCubemapSize:u,maxAttributes:d,maxVertexUniforms:S,maxVaryings:A,maxFragmentUniforms:b,maxSamples:g,samples:x}}function kf(i){const e=this;let t=null,r=0,n=!1,s=!1;const a=new Ri,o=new Ke,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(m,p){const v=m.length!==0||p||r!==0||n;return n=p,r=m.length,v},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(m,p){t=h(m,p,0)},this.setState=function(m,p,v){const y=m.clippingPlanes,f=m.clipIntersection,u=m.clipShadows,d=i.get(m);if(!n||y===null||y.length===0||s&&!u)s?h(null):l();else{const S=s?0:r,A=S*4;let b=d.clippingState||null;c.value=b,b=h(y,p,A,v);for(let g=0;g!==A;++g)b[g]=t[g];d.clippingState=b,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=r>0),e.numPlanes=r,e.numIntersection=0}function h(m,p,v,y){const f=m!==null?m.length:0;let u=null;if(f!==0){if(u=c.value,y!==!0||u===null){const d=v+f*4,S=p.matrixWorldInverse;o.getNormalMatrix(S),(u===null||u.length<d)&&(u=new Float32Array(d));for(let A=0,b=v;A!==f;++A,b+=4)a.copy(m[A]).applyMatrix4(S,o),a.normal.toArray(u,b),u[b+3]=a.constant}c.value=u,c.needsUpdate=!0}return e.numPlanes=f,e.numIntersection=0,u}}const dr=4,Bf=6,zf=20,Vf=256,Rr=new $a,Yo=new We;let Ps=null,Is=0,Ns=0,Os=!1;const Hf=new X,Fi=new X;class Zo{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,r=.1,n=100,s={}){const{size:a=256,position:o=Hf}=s;Ps=this._renderer.getRenderTarget(),Is=this._renderer.getActiveCubeFace(),Ns=this._renderer.getActiveMipmapLevel(),Os=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,r,n,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Qo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ps,Is,Ns),this._renderer.xr.enabled=Os,e.scissorTest=!1,lr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Gi||e.mapping===mr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ps=this._renderer.getRenderTarget(),Is=this._renderer.getActiveCubeFace(),Ns=this._renderer.getActiveMipmapLevel(),Os=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const r=t||this._allocateTargets();return this._textureToCubeUV(e,r),this._applyPMREM(r),this._cleanup(r),r}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,r={magFilter:At,minFilter:At,generateMipmaps:!1,type:ai,format:Yt,colorSpace:Vn,depthBuffer:!1},n=$o(e,t,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=$o(e,t,r);const{_lodMax:s}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Gf(s)),this._blurMaterial=jf(s,e,t),this._ggxMaterial=Wf(s,e,t)}return n}_compileMaterial(e){const t=new Ft(new It,e);this._renderer.compile(t,Rr)}_sceneToCubeUV(e,t,r,n,s){const a=new Vt(90,1,t,r),o=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],l=this._renderer,h=l.autoClear,m=l.toneMapping;l.getClearColor(Yo),l.toneMapping=ni,l.autoClear=!1,l.state.buffers.depth.getReversed()&&(l.setRenderTarget(n),l.clearDepth(),l.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Ft(new qr,new Ka({name:"PMREM.Background",side:Pt,depthWrite:!1,depthTest:!1})));const p=this._backgroundBox,v=p.material;let y=!1;const f=e.background;f?f.isColor&&(v.color.copy(f),e.background=null,y=!0):(v.color.copy(Yo),y=!0);for(let u=0;u<6;u++){const d=u%3;d===0?(a.up.set(0,o[u],0),a.position.set(s.x,s.y,s.z),a.lookAt(s.x+c[u],s.y,s.z)):d===1?(a.up.set(0,0,o[u]),a.position.set(s.x,s.y,s.z),a.lookAt(s.x,s.y+c[u],s.z)):(a.up.set(0,o[u],0),a.position.set(s.x,s.y,s.z),a.lookAt(s.x,s.y,s.z+c[u]));const S=this._cubeSize;lr(n,d*S,u>2?S:0,S,S),l.setRenderTarget(n),y&&l.render(p,a),l.render(e,a)}l.toneMapping=m,l.autoClear=h,e.background=f}_textureToCubeUV(e,t){const r=this._renderer,n=e.mapping===Gi||e.mapping===mr;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=Qo()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Jo());const s=n?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=s;const o=s.uniforms;o.envMap.value=e;const c=this._cubeSize;lr(t,0,0,3*c,2*c),r.setRenderTarget(t),r.render(a,Rr)}_applyPMREM(e){const t=this._renderer,r=t.autoClear;t.autoClear=!1;const n=this._lodMeshes.length;for(let s=1;s<n;s++)this._applyGGXFilter(e,s-1,s);t.autoClear=r}_applyGGXFilter(e,t,r){const n=this._renderer,s=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[r];o.material=a;const c=a.uniforms,l=r/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),m=Math.sqrt(l*l-h*h),p=l*1.25,v=m*p,{_lodMax:y}=this,f=this._sizeLods[r],u=3*f*(r>y-dr?r-y+dr:0),d=4*(this._cubeSize-f);c.envMap.value=e.texture,c.roughness.value=v,c.mipInt.value=y-t,lr(s,u,d,3*f,2*f),n.setRenderTarget(s),n.render(o,Rr),c.envMap.value=s.texture,c.roughness.value=0,c.mipInt.value=y-r,lr(e,u,d,3*f,2*f),n.setRenderTarget(e),n.render(o,Rr)}_blur(e,t,r,n){const s=this._pingPongRenderTarget,a=Math.min(n,Math.PI)/Math.SQRT2;this._blurPass(e,s,t,r,a),this._blurPass(s,e,r,r,a)}_blurPass(e,t,r,n,s){const a=this._renderer,o=this._blurMaterial,c=this._lodMeshes[n];c.material=o;const l=o.uniforms;l.envMap.value=e.texture,l.sigma.value=s,l.mipInt.value=this._lodMax-r;const h=this._sizeLods[n],m=3*h*(n>this._lodMax-dr?n-this._lodMax+dr:0),p=4*(this._cubeSize-h);lr(t,m,p,3*h,2*h),a.setRenderTarget(t),a.render(c,Rr)}}function Gf(i){const e=[],t=[];let r=i;const n=i-dr+1+Bf;for(let s=0;s<n;s++){const a=Math.pow(2,r);e.push(a);const o=1/(a-2),c=-o,l=1+o,h=[c,c,l,c,l,l,c,c,l,l,c,l],m=6,p=6,v=3,y=new Float32Array(v*p*m),f=new Float32Array(v*p*m);for(let d=0;d<m;d++){const S=d%3*2/3-1,A=d>2?0:-1,b=[S,A,0,S+2/3,A,0,S+2/3,A+1,0,S,A,0,S+2/3,A+1,0,S,A+1,0];y.set(b,v*p*d);for(let g=0;g<p;g++){const x=h[g*2]*2-1,w=h[g*2+1]*2-1;d===0?Fi.set(1,w,x):d===1?Fi.set(-x,1,-w):d===2?Fi.set(-x,w,1):d===3?Fi.set(-1,w,-x):d===4?Fi.set(-x,-1,w):Fi.set(x,w,-1),Fi.toArray(f,(d*p+g)*v)}}const u=new It;u.setAttribute("position",new _i(y,v)),u.setAttribute("outputDirection",new _i(f,v)),t.push(new Ft(u,null)),r>dr&&r--}return{lodMeshes:t,sizeLods:e}}function $o(i,e,t){const r=new Ht(i,e,t);return r.texture.mapping=qn,r.texture.name="PMREM.cubeUv",r.scissorTest=!0,r}function lr(i,e,t,r,n){i.viewport.set(e,t,r,n),i.scissor.set(e,t,r,n)}function Wf(i,e,t){return new Zt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Vf,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Zn(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function jf(i,e,t){return new Zt({name:"SphericalGaussianBlur",defines:{SAMPLES:zf,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Zn(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function Jo(){return new Zt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Zn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function Qo(){return new Zt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Zn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function Zn(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}class Lc extends Ht{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const r={width:e,height:e,depth:1},n=[r,r,r,r,r,r];this.texture=new _c(n),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const r={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new qr(5,5,5),s=new Zt({name:"CubemapFromEquirect",uniforms:gr(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:Pt,blending:gi});s.uniforms.tEquirect.value=t;const a=new Ft(n,s),o=t.minFilter;return t.minFilter===zi&&(t.minFilter=At),new Xu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,r=!0,n=!0){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,r,n);e.setRenderTarget(s)}}function Xf(i){let e=new WeakMap,t=new WeakMap,r=null;function n(p,v=!1){return p==null?null:v?a(p):s(p)}function s(p){if(p&&p.isTexture){const v=p.mapping;if(v===ns||v===ss)if(e.has(p)){const y=e.get(p).texture;return o(y,p.mapping)}else{const y=p.image;if(y&&y.height>0){const f=new Lc(y.height);return f.fromEquirectangularTexture(i,p),e.set(p,f),p.addEventListener("dispose",l),o(f.texture,p.mapping)}else return null}}return p}function a(p){if(p&&p.isTexture){const v=p.mapping,y=v===ns||v===ss,f=v===Gi||v===mr;if(y||f){let u=t.get(p);const d=u!==void 0?u.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==d)return r===null&&(r=new Zo(i)),u=y?r.fromEquirectangular(p,u):r.fromCubemap(p,u),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),u.texture;if(u!==void 0)return u.texture;{const S=p.image;return y&&S&&S.height>0||f&&S&&c(S)?(r===null&&(r=new Zo(i)),u=y?r.fromEquirectangular(p):r.fromCubemap(p),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),p.addEventListener("dispose",h),u.texture):null}}}return p}function o(p,v){return v===ns?p.mapping=Gi:v===ss&&(p.mapping=mr),p}function c(p){let v=0;const y=6;for(let f=0;f<y;f++)p[f]!==void 0&&v++;return v===y}function l(p){const v=p.target;v.removeEventListener("dispose",l);const y=e.get(v);y!==void 0&&(e.delete(v),y.dispose())}function h(p){const v=p.target;v.removeEventListener("dispose",h);const y=t.get(v);y!==void 0&&(t.delete(v),y.dispose())}function m(){e=new WeakMap,t=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:n,dispose:m}}function Kf(i){const e={};function t(r){if(e[r]!==void 0)return e[r];const n=i.getExtension(r);return e[r]=n,n}return{has:function(r){return t(r)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(r){const n=t(r);return n===null&&pr("WebGLRenderer: "+r+" extension not supported."),n}}}function qf(i,e,t,r){const n={},s=new WeakMap;function a(m){const p=m.target;p.index!==null&&e.remove(p.index);for(const y in p.attributes)e.remove(p.attributes[y]);p.removeEventListener("dispose",a),delete n[p.id];const v=s.get(p);v&&(e.remove(v),s.delete(p)),r.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function o(m,p){return n[p.id]===!0||(p.addEventListener("dispose",a),n[p.id]=!0,t.memory.geometries++),p}function c(m){const p=m.attributes;for(const v in p)e.update(p[v],i.ARRAY_BUFFER)}function l(m){const p=[],v=m.index,y=m.attributes.position;let f=0;if(y===void 0)return;if(v!==null){const S=v.array;f=v.version;for(let A=0,b=S.length;A<b;A+=3){const g=S[A+0],x=S[A+1],w=S[A+2];p.push(g,x,x,w,w,g)}}else{const S=y.array;f=y.version;for(let A=0,b=S.length/3-1;A<b;A+=3){const g=A+0,x=A+1,w=A+2;p.push(g,x,x,w,w,g)}}const u=new(y.count>=65535?vc:gc)(p,1);u.version=f;const d=s.get(m);d&&e.remove(d),s.set(m,u)}function h(m){const p=s.get(m);if(p){const v=m.index;v!==null&&p.version<v.version&&l(m)}else l(m);return s.get(m)}return{get:o,update:c,getWireframeAttribute:h}}function Yf(i,e,t){let r;function n(m){r=m}let s,a;function o(m){s=m.type,a=m.bytesPerElement}function c(m,p){i.drawElements(r,p,s,m*a),t.update(p,r,1)}function l(m,p,v){v!==0&&(i.drawElementsInstanced(r,p,s,m*a,v),t.update(p,r,v))}function h(m,p,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(r,p,0,s,m,0,v);let y=0;for(let f=0;f<v;f++)y+=p[f];t.update(y,r,1)}this.setMode=n,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Zf(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function r(s,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(s/3);break;case i.LINES:t.lines+=o*(s/2);break;case i.LINE_STRIP:t.lines+=o*(s-1);break;case i.LINE_LOOP:t.lines+=o*s;break;case i.POINTS:t.points+=o*s;break;default:et("WebGLInfo: Unknown draw mode:",a);break}}function n(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:n,update:r}}function $f(i,e,t){const r=new WeakMap,n=new pt;function s(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,m=h!==void 0?h.length:0;let p=r.get(o);if(p===void 0||p.count!==m){let v=function(){_.dispose(),r.delete(o),o.removeEventListener("dispose",v)};p!==void 0&&p.texture.dispose();const y=o.morphAttributes.position!==void 0,f=o.morphAttributes.normal!==void 0,u=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],S=o.morphAttributes.normal||[],A=o.morphAttributes.color||[];let b=0;y===!0&&(b=1),f===!0&&(b=2),u===!0&&(b=3);let g=o.attributes.position.count*b,x=1;g>e.maxTextureSize&&(x=Math.ceil(g/e.maxTextureSize),g=e.maxTextureSize);const w=new Float32Array(g*x*4*m),_=new ja(w,g,x,m);_.type=ii,_.needsUpdate=!0;const M=b*4;for(let T=0;T<m;T++){const R=d[T],C=S[T],D=A[T],N=g*x*4*T;for(let U=0;U<R.count;U++){const k=U*M;y===!0&&(n.fromBufferAttribute(R,U),w[N+k+0]=n.x,w[N+k+1]=n.y,w[N+k+2]=n.z,w[N+k+3]=0),f===!0&&(n.fromBufferAttribute(C,U),w[N+k+4]=n.x,w[N+k+5]=n.y,w[N+k+6]=n.z,w[N+k+7]=0),u===!0&&(n.fromBufferAttribute(D,U),w[N+k+8]=n.x,w[N+k+9]=n.y,w[N+k+10]=n.z,w[N+k+11]=D.itemSize===4?n.w:1)}}p={count:m,texture:_,size:new Je(g,x)},r.set(o,p),o.addEventListener("dispose",v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let v=0;for(let f=0;f<l.length;f++)v+=l[f];const y=o.morphTargetsRelative?1:1-v;c.getUniforms().setValue(i,"morphTargetBaseInfluence",y),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",p.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:s}}function Jf(i,e,t,r,n){let s=new WeakMap;function a(l){const h=n.render.frame,m=l.geometry,p=e.get(l,m);if(s.get(p)!==h&&(e.update(p),s.set(p,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),s.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,h))),l.isSkinnedMesh){const v=l.skeleton;s.get(v)!==h&&(v.update(),s.set(v,h))}return p}function o(){s=new WeakMap}function c(l){const h=l.target;h.removeEventListener("dispose",c),r.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const Qf={[jl]:"LINEAR_TONE_MAPPING",[Xl]:"REINHARD_TONE_MAPPING",[Kl]:"CINEON_TONE_MAPPING",[ql]:"ACES_FILMIC_TONE_MAPPING",[Zl]:"AGX_TONE_MAPPING",[$l]:"NEUTRAL_TONE_MAPPING",[Yl]:"CUSTOM_TONE_MAPPING"};function em(i,e,t,r,n,s){const a=new Ht(e,t,{type:i,depthBuffer:n,stencilBuffer:s,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,c=null;const l=new It;l.setAttribute("position",new vt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new vt([0,2,0,0,2,0],2));const h=new Du({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),m=new Ft(l,h),p=new $a(-1,1,1,-1,0,1);let v=null,y=null,f=!1,u,d=null,S=[],A=!1;this.setSize=function(b,g){a.setSize(b,g),o!==null&&o.setSize(b,g),c!==null&&c.setSize(b,g);for(let x=0;x<S.length;x++){const w=S[x];w.setSize&&w.setSize(b,g)}},this.setEffects=function(b){S=b,A=S.length>0&&S[0].isRenderPass===!0;const g=a.width,x=a.height;S.length>0&&o===null&&(o=new Ht(g,x,{type:ai,depthBuffer:!1,stencilBuffer:!1}),c=new Ht(g,x,{type:ai,depthBuffer:!1,stencilBuffer:!1}));for(let w=0;w<S.length;w++){const _=S[w];_.setSize&&_.setSize(g,x)}},this.begin=function(b,g){if(f||b.toneMapping===ni&&S.length===0)return!1;if(d=g,g!==null){const x=g.width,w=g.height;(a.width!==x||a.height!==w)&&this.setSize(x,w)}return A===!1&&b.setRenderTarget(a),u=b.toneMapping,b.toneMapping=ni,!0},this.hasRenderPass=function(){return A},this.end=function(b,g){b.toneMapping=u,f=!0;let x=a,w=o;for(let _=0;_<S.length;_++){const M=S[_];M.enabled!==!1&&(M.render(b,w,x,g),M.needsSwap!==!1&&(x=w,w=w===o?c:o))}if(v!==b.outputColorSpace||y!==b.toneMapping){v=b.outputColorSpace,y=b.toneMapping,h.defines={},Ye.getTransfer(v)===rt&&(h.defines.SRGB_TRANSFER="");const _=Qf[y];_&&(h.defines[_]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=x.texture,b.setRenderTarget(d),b.render(m,p),d=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l.dispose(),h.dispose()}}const Cc=new ft,Ta=new Xr(1,1),Pc=new ja,Ic=new du,Nc=new _c,el=[],tl=[],il=new Float32Array(16),rl=new Float32Array(9),nl=new Float32Array(4);function xr(i,e,t){const r=i[0];if(r<=0||r>0)return i;const n=e*t;let s=el[n];if(s===void 0&&(s=new Float32Array(n),el[n]=s),e!==0){r.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(s,o)}return s}function yt(i,e){if(i.length!==e.length)return!1;for(let t=0,r=i.length;t<r;t++)if(i[t]!==e[t])return!1;return!0}function xt(i,e){for(let t=0,r=e.length;t<r;t++)i[t]=e[t]}function $n(i,e){let t=tl[e];t===void 0&&(t=new Int32Array(e),tl[e]=t);for(let r=0;r!==e;++r)t[r]=i.allocateTextureUnit();return t}function tm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function im(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2fv(this.addr,e),xt(t,e)}}function rm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(yt(t,e))return;i.uniform3fv(this.addr,e),xt(t,e)}}function nm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4fv(this.addr,e),xt(t,e)}}function sm(i,e){const t=this.cache,r=e.elements;if(r===void 0){if(yt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),xt(t,e)}else{if(yt(t,r))return;nl.set(r),i.uniformMatrix2fv(this.addr,!1,nl),xt(t,r)}}function am(i,e){const t=this.cache,r=e.elements;if(r===void 0){if(yt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),xt(t,e)}else{if(yt(t,r))return;rl.set(r),i.uniformMatrix3fv(this.addr,!1,rl),xt(t,r)}}function om(i,e){const t=this.cache,r=e.elements;if(r===void 0){if(yt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),xt(t,e)}else{if(yt(t,r))return;il.set(r),i.uniformMatrix4fv(this.addr,!1,il),xt(t,r)}}function lm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function cm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2iv(this.addr,e),xt(t,e)}}function hm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3iv(this.addr,e),xt(t,e)}}function um(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4iv(this.addr,e),xt(t,e)}}function dm(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function pm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2uiv(this.addr,e),xt(t,e)}}function fm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3uiv(this.addr,e),xt(t,e)}}function mm(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4uiv(this.addr,e),xt(t,e)}}function gm(i,e,t){const r=this.cache,n=t.allocateTextureUnit();r[0]!==n&&(i.uniform1i(this.addr,n),r[0]=n);let s;this.type===i.SAMPLER_2D_SHADOW?(Ta.compareFunction=t.isReversedDepthBuffer()?Ha:Va,s=Ta):s=Cc,t.setTexture2D(e||s,n)}function vm(i,e,t){const r=this.cache,n=t.allocateTextureUnit();r[0]!==n&&(i.uniform1i(this.addr,n),r[0]=n),t.setTexture3D(e||Ic,n)}function _m(i,e,t){const r=this.cache,n=t.allocateTextureUnit();r[0]!==n&&(i.uniform1i(this.addr,n),r[0]=n),t.setTextureCube(e||Nc,n)}function ym(i,e,t){const r=this.cache,n=t.allocateTextureUnit();r[0]!==n&&(i.uniform1i(this.addr,n),r[0]=n),t.setTexture2DArray(e||Pc,n)}function xm(i){switch(i){case 5126:return tm;case 35664:return im;case 35665:return rm;case 35666:return nm;case 35674:return sm;case 35675:return am;case 35676:return om;case 5124:case 35670:return lm;case 35667:case 35671:return cm;case 35668:case 35672:return hm;case 35669:case 35673:return um;case 5125:return dm;case 36294:return pm;case 36295:return fm;case 36296:return mm;case 35678:case 36198:case 36298:case 36306:case 35682:return gm;case 35679:case 36299:case 36307:return vm;case 35680:case 36300:case 36308:case 36293:return _m;case 36289:case 36303:case 36311:case 36292:return ym}}function bm(i,e){i.uniform1fv(this.addr,e)}function Sm(i,e){const t=xr(e,this.size,2);i.uniform2fv(this.addr,t)}function Mm(i,e){const t=xr(e,this.size,3);i.uniform3fv(this.addr,t)}function wm(i,e){const t=xr(e,this.size,4);i.uniform4fv(this.addr,t)}function Em(i,e){const t=xr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Tm(i,e){const t=xr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Am(i,e){const t=xr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Rm(i,e){i.uniform1iv(this.addr,e)}function Lm(i,e){i.uniform2iv(this.addr,e)}function Cm(i,e){i.uniform3iv(this.addr,e)}function Pm(i,e){i.uniform4iv(this.addr,e)}function Im(i,e){i.uniform1uiv(this.addr,e)}function Nm(i,e){i.uniform2uiv(this.addr,e)}function Om(i,e){i.uniform3uiv(this.addr,e)}function Dm(i,e){i.uniform4uiv(this.addr,e)}function Um(i,e,t){const r=this.cache,n=e.length,s=$n(t,n);yt(r,s)||(i.uniform1iv(this.addr,s),xt(r,s));let a;this.type===i.SAMPLER_2D_SHADOW?a=Ta:a=Cc;for(let o=0;o!==n;++o)t.setTexture2D(e[o]||a,s[o])}function Fm(i,e,t){const r=this.cache,n=e.length,s=$n(t,n);yt(r,s)||(i.uniform1iv(this.addr,s),xt(r,s));for(let a=0;a!==n;++a)t.setTexture3D(e[a]||Ic,s[a])}function km(i,e,t){const r=this.cache,n=e.length,s=$n(t,n);yt(r,s)||(i.uniform1iv(this.addr,s),xt(r,s));for(let a=0;a!==n;++a)t.setTextureCube(e[a]||Nc,s[a])}function Bm(i,e,t){const r=this.cache,n=e.length,s=$n(t,n);yt(r,s)||(i.uniform1iv(this.addr,s),xt(r,s));for(let a=0;a!==n;++a)t.setTexture2DArray(e[a]||Pc,s[a])}function zm(i){switch(i){case 5126:return bm;case 35664:return Sm;case 35665:return Mm;case 35666:return wm;case 35674:return Em;case 35675:return Tm;case 35676:return Am;case 5124:case 35670:return Rm;case 35667:case 35671:return Lm;case 35668:case 35672:return Cm;case 35669:case 35673:return Pm;case 5125:return Im;case 36294:return Nm;case 36295:return Om;case 36296:return Dm;case 35678:case 36198:case 36298:case 36306:case 35682:return Um;case 35679:case 36299:case 36307:return Fm;case 35680:case 36300:case 36308:case 36293:return km;case 36289:case 36303:case 36311:case 36292:return Bm}}class Vm{constructor(e,t,r){this.id=e,this.addr=r,this.cache=[],this.type=t.type,this.setValue=xm(t.type)}}class Hm{constructor(e,t,r){this.id=e,this.addr=r,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=zm(t.type)}}class Gm{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,r){const n=this.seq;for(let s=0,a=n.length;s!==a;++s){const o=n[s];o.setValue(e,t[o.id],r)}}}const Ds=/(\w+)(\])?(\[|\.)?/g;function sl(i,e){i.seq.push(e),i.map[e.id]=e}function Wm(i,e,t){const r=i.name,n=r.length;for(Ds.lastIndex=0;;){const s=Ds.exec(r),a=Ds.lastIndex;let o=s[1];const c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===n){sl(t,l===void 0?new Vm(o,i,e):new Hm(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new Gm(o),sl(t,h)),t=h}}}class On{constructor(e,t){this.seq=[],this.map={};const r=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<r;++a){const o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Wm(o,c,this)}const n=[],s=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?n.push(a):s.push(a);n.length>0&&(this.seq=n.concat(s))}setValue(e,t,r,n){const s=this.map[t];s!==void 0&&s.setValue(e,r,n)}setOptional(e,t,r){const n=t[r];n!==void 0&&this.setValue(e,r,n)}static upload(e,t,r,n){for(let s=0,a=t.length;s!==a;++s){const o=t[s],c=r[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,n)}}static seqWithValue(e,t){const r=[];for(let n=0,s=e.length;n!==s;++n){const a=e[n];a.id in t&&r.push(a)}return r}}function al(i,e,t){const r=i.createShader(e);return i.shaderSource(r,t),i.compileShader(r),r}const jm=37297;let Xm=0;function Km(i,e){const t=i.split(`
`),r=[],n=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=n;a<s;a++){const o=a+1;r.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return r.join(`
`)}const ol=new Ke;function qm(i){Ye._getMatrix(ol,Ye.workingColorSpace,i);const e=`mat3( ${ol.elements.map(t=>t.toFixed(4))} )`;switch(Ye.getTransfer(i)){case Hn:return[e,"LinearTransferOETF"];case rt:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function ll(i,e,t){const r=i.getShaderParameter(e,i.COMPILE_STATUS),n=(i.getShaderInfoLog(e)||"").trim();if(r&&n==="")return"";const s=/ERROR: 0:(\d+)/.exec(n);if(s){const a=parseInt(s[1]);return t.toUpperCase()+`

`+n+`

`+Km(i.getShaderSource(e),a)}else return n}function Ym(i,e){const t=qm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}const Zm={[jl]:"Linear",[Xl]:"Reinhard",[Kl]:"Cineon",[ql]:"ACESFilmic",[Zl]:"AgX",[$l]:"Neutral",[Yl]:"Custom"};function $m(i,e){const t=Zm[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const wn=new X;function Jm(){Ye.getLuminanceCoefficients(wn);const i=wn.x.toFixed(4),e=wn.y.toFixed(4),t=wn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Qm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Nr).join(`
`)}function eg(i){const e=[];for(const t in i){const r=i[t];r!==!1&&e.push("#define "+t+" "+r)}return e.join(`
`)}function tg(i,e){const t={},r=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let n=0;n<r;n++){const s=i.getActiveAttrib(e,n),a=s.name;let o=1;s.type===i.FLOAT_MAT2&&(o=2),s.type===i.FLOAT_MAT3&&(o=3),s.type===i.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Nr(i){return i!==""}function cl(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function hl(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const ig=/^[ \t]*#include +<([\w\d./]+)>/gm;function Aa(i){return i.replace(ig,ng)}const rg=new Map;function ng(i,e){let t=qe[e];if(t===void 0){const r=rg.get(e);if(r!==void 0)t=qe[r],He('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,r);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return Aa(t)}const sg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ul(i){return i.replace(sg,ag)}function ag(i,e,t,r){let n="";for(let s=parseInt(e);s<parseInt(t);s++)n+=r.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function dl(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const og={[Rn]:"SHADOWMAP_TYPE_PCF",[Cr]:"SHADOWMAP_TYPE_VSM"};function lg(i){return og[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const cg={[Gi]:"ENVMAP_TYPE_CUBE",[mr]:"ENVMAP_TYPE_CUBE",[qn]:"ENVMAP_TYPE_CUBE_UV"};function hg(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":cg[i.envMapMode]||"ENVMAP_TYPE_CUBE"}const ug={[mr]:"ENVMAP_MODE_REFRACTION"};function dg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":ug[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const pg={[Oa]:"ENVMAP_BLENDING_MULTIPLY",[Rh]:"ENVMAP_BLENDING_MIX",[Lh]:"ENVMAP_BLENDING_ADD"};function fg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":pg[i.combine]||"ENVMAP_BLENDING_NONE"}function mg(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,r=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:r,maxMip:t}}function gg(i,e,t,r){const n=i.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const c=lg(t),l=hg(t),h=dg(t),m=fg(t),p=mg(t),v=Qm(t),y=eg(s),f=n.createProgram();let u,d,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Nr).join(`
`),u.length>0&&(u+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Nr).join(`
`),d.length>0&&(d+=`
`)):(u=[dl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Nr).join(`
`),d=[dl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+m:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ni?"#define TONE_MAPPING":"",t.toneMapping!==ni?qe.tonemapping_pars_fragment:"",t.toneMapping!==ni?$m("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",qe.colorspace_pars_fragment,Ym("linearToOutputTexel",t.outputColorSpace),Jm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Nr).join(`
`)),a=Aa(a),a=cl(a,t),a=hl(a,t),o=Aa(o),o=cl(o,t),o=hl(o,t),a=ul(a),o=ul(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,u=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+u,d=["#define varying in",t.glslVersion===vo?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===vo?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const A=S+u+a,b=S+d+o,g=al(n,n.VERTEX_SHADER,A),x=al(n,n.FRAGMENT_SHADER,b);n.attachShader(f,g),n.attachShader(f,x),t.index0AttributeName!==void 0?n.bindAttribLocation(f,0,t.index0AttributeName):t.hasPositionAttribute===!0&&n.bindAttribLocation(f,0,"position"),n.linkProgram(f);function w(R){if(i.debug.checkShaderErrors){const C=n.getProgramInfoLog(f)||"",D=n.getShaderInfoLog(g)||"",N=n.getShaderInfoLog(x)||"",U=C.trim(),k=D.trim(),P=N.trim();let F=!0,I=!0;if(n.getProgramParameter(f,n.LINK_STATUS)===!1)if(F=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(n,f,g,x);else{const z=ll(n,g,"vertex"),W=ll(n,x,"fragment");et("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(f,n.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+U+`
`+z+`
`+W)}else U!==""?He("WebGLProgram: Program Info Log:",U):(k===""||P==="")&&(I=!1);I&&(R.diagnostics={runnable:F,programLog:U,vertexShader:{log:k,prefix:u},fragmentShader:{log:P,prefix:d}})}n.deleteShader(g),n.deleteShader(x),_=new On(n,f),M=tg(n,f)}let _;this.getUniforms=function(){return _===void 0&&w(this),_};let M;this.getAttributes=function(){return M===void 0&&w(this),M};let T=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=n.getProgramParameter(f,jm)),T},this.destroy=function(){r.releaseStatesOfProgram(this),n.deleteProgram(f),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Xm++,this.cacheKey=e,this.usedTimes=1,this.program=f,this.vertexShader=g,this.fragmentShader=x,this}let vg=0;class _g{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,r){const n=this._getShaderCacheForMaterial(e);return n.has(t)===!1&&(n.add(t),t.usedTimes++),n.has(r)===!1&&(n.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const r of t)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let r=t.get(e);return r===void 0&&(r=new Set,t.set(e,r)),r}_getShaderStage(e){const t=this.shaderCache;let r=t.get(e);return r===void 0&&(r=new yg(e),t.set(e,r)),r}}class yg{constructor(e){this.id=vg++,this.code=e,this.usedTimes=0}}function xg(i){return i===Wi||i===kn||i===Bn}function bg(i,e,t,r,n,s){const a=new pc,o=new _g,c=new Set,l=[],h=new Map,m=r.logarithmicDepthBuffer;let p=r.precision;const v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(_){return c.add(_),_===0?"uv":`uv${_}`}function f(_,M,T,R,C,D){const N=R.fog,U=C.geometry,k=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,P=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,F=e.get(_.envMap||k,P),I=F&&F.mapping===qn?F.image.height:null,z=v[_.type];_.precision!==null&&(p=r.getMaxPrecision(_.precision),p!==_.precision&&He("WebGLProgram.getParameters:",_.precision,"not supported, using",p,"instead."));const W=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ae=W!==void 0?W.length:0;let he=0;U.morphAttributes.position!==void 0&&(he=1),U.morphAttributes.normal!==void 0&&(he=2),U.morphAttributes.color!==void 0&&(he=3);let Le,Me,ze,Q;if(z){const _t=ti[z];Le=_t.vertexShader,Me=_t.fragmentShader}else{Le=_.vertexShader,Me=_.fragmentShader;const _t=o.getVertexShaderStage(_),it=o.getFragmentShaderStage(_);o.update(_,_t,it),ze=_t.id,Q=it.id}const Z=i.getRenderTarget(),ne=i.state.buffers.depth.getReversed(),oe=C.isInstancedMesh===!0,re=C.isBatchedMesh===!0,xe=!!_.map,je=!!_.matcap,Xe=!!F,Ne=!!_.aoMap,ct=!!_.lightMap,H=!!_.bumpMap&&_.wireframe===!1,ie=!!_.normalMap,ue=!!_.displacementMap,ye=!!_.emissiveMap,Oe=!!_.metalnessMap,Ee=!!_.roughnessMap,B=_.anisotropy>0,ke=_.clearcoat>0,Ge=_.dispersion>0,O=_.retroreflectivity>0,E=_.iridescence>0,K=_.sheen>0,$=_.transmission>0,te=B&&!!_.anisotropyMap,ve=ke&&!!_.clearcoatMap,be=ke&&!!_.clearcoatNormalMap,j=ke&&!!_.clearcoatRoughnessMap,me=E&&!!_.iridescenceMap,pe=E&&!!_.iridescenceThicknessMap,Pe=K&&!!_.sheenColorMap,J=K&&!!_.sheenRoughnessMap,de=!!_.specularMap,fe=!!_.specularColorMap,_e=!!_.specularIntensityMap,Ce=$&&!!_.transmissionMap,V=$&&!!_.thicknessMap,se=!!_.gradientMap,ce=!!_.alphaMap,Te=_.alphaTest>0,Ae=!!_.alphaHash,le=!!_.extensions;let Be=ni;_.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(Be=i.toneMapping);const Re={shaderID:z,shaderType:_.type,shaderName:_.name,vertexShader:Le,fragmentShader:Me,defines:_.defines,customVertexShaderID:ze,customFragmentShaderID:Q,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:p,batching:re,batchingColor:re&&C._colorsTexture!==null,instancing:oe,instancingColor:oe&&C.instanceColor!==null,instancingMorph:oe&&C.morphTexture!==null,outputColorSpace:Z===null?i.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:Ye.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:xe,matcap:je,envMap:Xe,envMapMode:Xe&&F.mapping,envMapCubeUVHeight:I,aoMap:Ne,lightMap:ct,bumpMap:H,normalMap:ie,displacementMap:ue,emissiveMap:ye,normalMapObjectSpace:ie&&_.normalMapType===Ih,normalMapTangentSpace:ie&&_.normalMapType===zn,packedNormalMap:ie&&_.normalMapType===zn&&xg(_.normalMap.format),metalnessMap:Oe,roughnessMap:Ee,anisotropy:B,anisotropyMap:te,clearcoat:ke,clearcoatMap:ve,clearcoatNormalMap:be,clearcoatRoughnessMap:j,dispersion:Ge,retroreflection:O,iridescence:E,iridescenceMap:me,iridescenceThicknessMap:pe,sheen:K,sheenColorMap:Pe,sheenRoughnessMap:J,specularMap:de,specularColorMap:fe,specularIntensityMap:_e,transmission:$,transmissionMap:Ce,thicknessMap:V,gradientMap:se,opaque:_.transparent===!1&&_.blending===Or&&_.alphaToCoverage===!1,alphaMap:ce,alphaTest:Te,alphaHash:Ae,combine:_.combine,mapUv:xe&&y(_.map.channel),aoMapUv:Ne&&y(_.aoMap.channel),lightMapUv:ct&&y(_.lightMap.channel),bumpMapUv:H&&y(_.bumpMap.channel),normalMapUv:ie&&y(_.normalMap.channel),displacementMapUv:ue&&y(_.displacementMap.channel),emissiveMapUv:ye&&y(_.emissiveMap.channel),metalnessMapUv:Oe&&y(_.metalnessMap.channel),roughnessMapUv:Ee&&y(_.roughnessMap.channel),anisotropyMapUv:te&&y(_.anisotropyMap.channel),clearcoatMapUv:ve&&y(_.clearcoatMap.channel),clearcoatNormalMapUv:be&&y(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&y(_.clearcoatRoughnessMap.channel),iridescenceMapUv:me&&y(_.iridescenceMap.channel),iridescenceThicknessMapUv:pe&&y(_.iridescenceThicknessMap.channel),sheenColorMapUv:Pe&&y(_.sheenColorMap.channel),sheenRoughnessMapUv:J&&y(_.sheenRoughnessMap.channel),specularMapUv:de&&y(_.specularMap.channel),specularColorMapUv:fe&&y(_.specularColorMap.channel),specularIntensityMapUv:_e&&y(_.specularIntensityMap.channel),transmissionMapUv:Ce&&y(_.transmissionMap.channel),thicknessMapUv:V&&y(_.thicknessMap.channel),alphaMapUv:ce&&y(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ie||B),vertexNormals:!!U.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!U.attributes.uv&&(xe||ce),fog:!!N,useFog:_.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||U.attributes.normal===void 0&&ie===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:m,reversedDepthBuffer:ne,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ae,morphTextureStride:he,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:D.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&T.length>0,shadowMapType:i.shadowMap.type,toneMapping:Be,decodeVideoTexture:xe&&_.map.isVideoTexture===!0&&Ye.getTransfer(_.map.colorSpace)===rt,decodeVideoTextureEmissive:ye&&_.emissiveMap.isVideoTexture===!0&&Ye.getTransfer(_.emissiveMap.colorSpace)===rt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===fi,flipSided:_.side===Pt,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:le&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(le&&_.extensions.multiDraw===!0||re)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Re.vertexUv1s=c.has(1),Re.vertexUv2s=c.has(2),Re.vertexUv3s=c.has(3),c.clear(),Re}function u(_){const M=[];if(_.shaderID?M.push(_.shaderID):(M.push(_.customVertexShaderID),M.push(_.customFragmentShaderID)),_.defines!==void 0)for(const T in _.defines)M.push(T),M.push(_.defines[T]);return _.isRawShaderMaterial===!1&&(d(M,_),S(M,_),M.push(i.outputColorSpace)),M.push(_.customProgramCacheKey),M.join()}function d(_,M){_.push(M.precision),_.push(M.outputColorSpace),_.push(M.envMapMode),_.push(M.envMapCubeUVHeight),_.push(M.mapUv),_.push(M.alphaMapUv),_.push(M.lightMapUv),_.push(M.aoMapUv),_.push(M.bumpMapUv),_.push(M.normalMapUv),_.push(M.displacementMapUv),_.push(M.emissiveMapUv),_.push(M.metalnessMapUv),_.push(M.roughnessMapUv),_.push(M.anisotropyMapUv),_.push(M.clearcoatMapUv),_.push(M.clearcoatNormalMapUv),_.push(M.clearcoatRoughnessMapUv),_.push(M.iridescenceMapUv),_.push(M.iridescenceThicknessMapUv),_.push(M.sheenColorMapUv),_.push(M.sheenRoughnessMapUv),_.push(M.specularMapUv),_.push(M.specularColorMapUv),_.push(M.specularIntensityMapUv),_.push(M.transmissionMapUv),_.push(M.thicknessMapUv),_.push(M.combine),_.push(M.fogExp2),_.push(M.sizeAttenuation),_.push(M.morphTargetsCount),_.push(M.morphAttributeCount),_.push(M.numSunLights),_.push(M.numDirLights),_.push(M.numPointLights),_.push(M.numSpotLights),_.push(M.numSpotLightMaps),_.push(M.numHemiLights),_.push(M.numRectAreaLights),_.push(M.numSunLightShadows),_.push(M.numDirLightShadows),_.push(M.numPointLightShadows),_.push(M.numSpotLightShadows),_.push(M.numSpotLightShadowsWithMaps),_.push(M.numLightProbes),_.push(M.shadowMapType),_.push(M.toneMapping),_.push(M.numClippingPlanes),_.push(M.numClipIntersection),_.push(M.depthPacking)}function S(_,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function A(_){const M=v[_.type];let T;if(M){const R=ti[M];T=Iu.clone(R.uniforms)}else T=_.uniforms;return T}function b(_,M){let T=h.get(M);return T!==void 0?++T.usedTimes:(T=new gg(i,M,_,n),l.push(T),h.set(M,T)),T}function g(_){if(--_.usedTimes===0){const M=l.indexOf(_);l[M]=l[l.length-1],l.pop(),h.delete(_.cacheKey),_.destroy()}}function x(_){o.remove(_)}function w(){o.dispose()}return{getParameters:f,getProgramCacheKey:u,getUniforms:A,acquireProgram:b,releaseProgram:g,releaseShaderCache:x,programs:l,dispose:w}}function Sg(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function r(a){i.delete(a)}function n(a,o,c){i.get(a)[o]=c}function s(){i=new WeakMap}return{has:e,get:t,remove:r,update:n,dispose:s}}function Mg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function pl(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function fl(){const i=[];let e=0;const t=[],r=[],n=[];function s(){e=0,t.length=0,r.length=0,n.length=0}function a(p){let v=0;return p.isInstancedMesh&&(v+=2),p.isSkinnedMesh&&(v+=1),v}function o(p,v,y,f,u,d){let S=i[e];return S===void 0?(S={id:p.id,object:p,geometry:v,material:y,materialVariant:a(p),groupOrder:f,renderOrder:p.renderOrder,z:u,group:d},i[e]=S):(S.id=p.id,S.object=p,S.geometry=v,S.material=y,S.materialVariant=a(p),S.groupOrder=f,S.renderOrder=p.renderOrder,S.z=u,S.group=d),e++,S}function c(p,v,y,f,u,d,S){S.reversedDepth===!0&&(u=-u);const A=o(p,v,y,f,u,d);y.transmission>0?r.push(A):y.transparent===!0?n.push(A):t.push(A)}function l(p,v,y,f,u,d){const S=o(p,v,y,f,u,d);y.transmission>0?r.unshift(S):y.transparent===!0?n.unshift(S):t.unshift(S)}function h(p,v){t.length>1&&t.sort(p||Mg),r.length>1&&r.sort(v||pl),n.length>1&&n.sort(v||pl)}function m(){for(let p=e,v=i.length;p<v;p++){const y=i[p];if(y.id===null)break;y.id=null,y.object=null,y.geometry=null,y.material=null,y.group=null}}return{opaque:t,transmissive:r,transparent:n,init:s,push:c,unshift:l,finish:m,sort:h}}function wg(){let i=new WeakMap;function e(r,n){const s=i.get(r);let a;return s===void 0?(a=new fl,i.set(r,[a])):n>=s.length?(a=new fl,s.push(a)):a=s[n],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Eg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new X,color:new We};break;case"SpotLight":t={position:new X,direction:new X,color:new We,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new X,color:new We,distance:0,decay:0};break;case"HemisphereLight":t={direction:new X,skyColor:new We,groundColor:new We};break;case"RectAreaLight":t={color:new We,position:new X,halfWidth:new X,halfHeight:new X};break}return i[e.id]=t,t}}}function Tg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Ag=0;function Rg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Lg(i){const e=new Eg,t=Tg(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)r.probe.push(new X);const n=new X,s=new ht,a=new ht;function o(l){let h=0,m=0,p=0;for(let C=0;C<9;C++)r.probe[C].set(0,0,0);let v=0,y=0,f=0,u=0,d=0,S=0,A=0,b=0,g=0,x=0,w=0,_=0,M=0,T=0;l.sort(Rg);for(let C=0,D=l.length;C<D;C++){const N=l[C],U=N.color,k=N.intensity,P=N.distance;let F=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Wi?F=N.shadow.map.texture:F=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=U.r*k,m+=U.g*k,p+=U.b*k;else if(N.isLightProbe){for(let I=0;I<9;I++)r.probe[I].addScaledVector(N.sh.coefficients[I],k);T++}else if(N.isSunLight){const I=e.get(N);if(I.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){const z=N.shadow,W=t.get(N);W.shadowIntensity=z.intensity,W.shadowBias=z.bias,W.shadowNormalBias=z.normalBias,W.shadowRadius=z.radius,W.shadowMapSize.copy(z.mapSize).multiply(z.getFrameExtents()),r.sunShadow[y]=W,r.sunShadowMap[y]=F;const ae=z.getViewportCount();for(let he=0;he<ae;he++)r.sunShadowMatrix[f+he]=z.getMatrix(he),r.sunShadowCascade[f+he]=z._cascadeData[he];f+=ae,y++}r.sun[v]=I,v++}else if(N.isDirectionalLight){const I=e.get(N);if(I.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){const z=N.shadow,W=t.get(N);W.shadowIntensity=z.intensity,W.shadowBias=z.bias,W.shadowNormalBias=z.normalBias,W.shadowRadius=z.radius,W.shadowMapSize=z.mapSize,r.directionalShadow[u]=W,r.directionalShadowMap[u]=F,r.directionalShadowMatrix[u]=N.shadow.matrix,g++}r.directional[u]=I,u++}else if(N.isSpotLight){const I=e.get(N);I.position.setFromMatrixPosition(N.matrixWorld),I.color.copy(U).multiplyScalar(k),I.distance=P,I.coneCos=Math.cos(N.angle),I.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),I.decay=N.decay,r.spot[S]=I;const z=N.shadow;if(N.map&&(r.spotLightMap[_]=N.map,_++,z.updateMatrices(N),N.castShadow&&M++),r.spotLightMatrix[S]=z.matrix,N.castShadow){const W=t.get(N);W.shadowIntensity=z.intensity,W.shadowBias=z.bias,W.shadowNormalBias=z.normalBias,W.shadowRadius=z.radius,W.shadowMapSize=z.mapSize,r.spotShadow[S]=W,r.spotShadowMap[S]=F,w++}S++}else if(N.isRectAreaLight){const I=e.get(N);I.color.copy(U).multiplyScalar(k),I.halfWidth.set(N.width*.5,0,0),I.halfHeight.set(0,N.height*.5,0),r.rectArea[A]=I,A++}else if(N.isPointLight){const I=e.get(N);if(I.color.copy(N.color).multiplyScalar(N.intensity),I.distance=N.distance,I.decay=N.decay,N.castShadow){const z=N.shadow,W=t.get(N);W.shadowIntensity=z.intensity,W.shadowBias=z.bias,W.shadowNormalBias=z.normalBias,W.shadowRadius=z.radius,W.shadowMapSize=z.mapSize,W.shadowCameraNear=z.camera.near,W.shadowCameraFar=z.camera.far,r.pointShadow[d]=W,r.pointShadowMap[d]=F,r.pointShadowMatrix[d]=N.shadow.matrix,x++}r.point[d]=I,d++}else if(N.isHemisphereLight){const I=e.get(N);I.skyColor.copy(N.color).multiplyScalar(k),I.groundColor.copy(N.groundColor).multiplyScalar(k),r.hemi[b]=I,b++}}A>0&&(i.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=Se.LTC_FLOAT_1,r.rectAreaLTC2=Se.LTC_FLOAT_2):(r.rectAreaLTC1=Se.LTC_HALF_1,r.rectAreaLTC2=Se.LTC_HALF_2)),r.ambient[0]=h,r.ambient[1]=m,r.ambient[2]=p;const R=r.hash;(R.sunLength!==v||R.directionalLength!==u||R.pointLength!==d||R.spotLength!==S||R.rectAreaLength!==A||R.hemiLength!==b||R.numSunShadows!==y||R.numDirectionalShadows!==g||R.numPointShadows!==x||R.numSpotShadows!==w||R.numSpotMaps!==_||R.numLightProbes!==T)&&(r.sun.length=v,r.directional.length=u,r.spot.length=S,r.rectArea.length=A,r.point.length=d,r.hemi.length=b,r.sunShadow.length=y,r.sunShadowMap.length=y,r.sunShadowMatrix.length=f,r.sunShadowCascade.length=f,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=x,r.pointShadowMap.length=x,r.pointShadowMatrix.length=x,r.spotShadow.length=w,r.spotShadowMap.length=w,r.spotLightMatrix.length=w+_-M,r.spotLightMap.length=_,r.numSpotLightShadowsWithMaps=M,r.numLightProbes=T,R.sunLength=v,R.directionalLength=u,R.pointLength=d,R.spotLength=S,R.rectAreaLength=A,R.hemiLength=b,R.numSunShadows=y,R.numDirectionalShadows=g,R.numPointShadows=x,R.numSpotShadows=w,R.numSpotMaps=_,R.numLightProbes=T,r.version=Ag++)}function c(l,h){let m=0,p=0,v=0,y=0,f=0,u=0;const d=h.matrixWorldInverse;for(let S=0,A=l.length;S<A;S++){const b=l[S];if(b.isSunLight){const g=r.sun[m];g.direction.setFromMatrixPosition(b.matrixWorld),g.direction.transformDirection(d),m++}else if(b.isDirectionalLight){const g=r.directional[p];g.direction.setFromMatrixPosition(b.matrixWorld),n.setFromMatrixPosition(b.target.matrixWorld),g.direction.sub(n),g.direction.transformDirection(d),p++}else if(b.isSpotLight){const g=r.spot[y];g.position.setFromMatrixPosition(b.matrixWorld),g.position.applyMatrix4(d),g.direction.setFromMatrixPosition(b.matrixWorld),n.setFromMatrixPosition(b.target.matrixWorld),g.direction.sub(n),g.direction.transformDirection(d),y++}else if(b.isRectAreaLight){const g=r.rectArea[f];g.position.setFromMatrixPosition(b.matrixWorld),g.position.applyMatrix4(d),a.identity(),s.copy(b.matrixWorld),s.premultiply(d),a.extractRotation(s),g.halfWidth.set(b.width*.5,0,0),g.halfHeight.set(0,b.height*.5,0),g.halfWidth.applyMatrix4(a),g.halfHeight.applyMatrix4(a),f++}else if(b.isPointLight){const g=r.point[v];g.position.setFromMatrixPosition(b.matrixWorld),g.position.applyMatrix4(d),v++}else if(b.isHemisphereLight){const g=r.hemi[u];g.direction.setFromMatrixPosition(b.matrixWorld),g.direction.transformDirection(d),u++}}}return{setup:o,setupView:c,state:r}}function ml(i){const e=new Lg(i),t=[],r=[],n=[];function s(p){m.camera=p,t.length=0,r.length=0,n.length=0}function a(p){t.push(p)}function o(p){r.push(p)}function c(p){n.push(p)}function l(){e.setup(t)}function h(p){e.setupView(t,p)}const m={lightsArray:t,shadowsArray:r,lightProbeGridArray:n,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:m,setupLights:l,setupLightsView:h,pushLight:a,pushShadow:o,pushLightProbeGrid:c}}function Cg(i){let e=new WeakMap;function t(n,s=0){const a=e.get(n);let o;return a===void 0?(o=new ml(i),e.set(n,[o])):s>=a.length?(o=new ml(i),a.push(o)):o=a[s],o}function r(){e=new WeakMap}return{get:t,dispose:r}}const Pg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ig=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ng=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],Og=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],gl=new ht,Lr=new X,Us=new X;function Dg(i,e,t){let r=new qa;const n=new Je,s=new Je,a=new pt,o=new Uu,c=new Fu,l={},h=t.maxTextureSize,m={[Ci]:Pt,[Pt]:Ci,[fi]:fi},p=new Zt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:Pg,fragmentShader:Ig}),v=p.clone();v.defines.HORIZONTAL_PASS=1;const y=new It;y.setAttribute("position",new _i(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const f=new Ft(y,p),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Rn;let d=this.type;this.render=function(x,w,_){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||x.length===0)return;this.type===ch&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Rn);const M=i.getRenderTarget(),T=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),C=i.state;C.setBlending(gi),C.buffers.depth.getReversed()===!0?C.buffers.color.setClear(0,0,0,0):C.buffers.color.setClear(1,1,1,1),C.buffers.depth.setTest(!0),C.setScissorTest(!1);const D=d!==this.type;D&&w.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(U=>U.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,U=x.length;N<U;N++){const k=x[N],P=k.shadow;if(P===void 0){He("WebGLShadowMap:",k,"has no shadow.");continue}if(P.autoUpdate===!1&&P.needsUpdate===!1)continue;n.copy(P.mapSize);const F=P.getFrameExtents();n.multiply(F),s.copy(P.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(s.x=Math.floor(h/F.x),n.x=s.x*F.x,P.mapSize.x=s.x),n.y>h&&(s.y=Math.floor(h/F.y),n.y=s.y*F.y,P.mapSize.y=s.y));const I=i.state.buffers.depth.getReversed();if(P.camera._reversedDepth=I,P.map===null||D===!0){if(P.map!==null&&(P.map.depthTexture!==null&&(P.map.depthTexture.dispose(),P.map.depthTexture=null),P.map.dispose()),this.type===Cr){if(k.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}P.map=new Ht(n.x,n.y,{format:Wi,type:ai,minFilter:At,magFilter:At,generateMipmaps:!1}),P.map.texture.name=k.name+".shadowMap",P.map.depthTexture=new Xr(n.x,n.y,ii),P.map.depthTexture.name=k.name+".shadowMapDepth",P.map.depthTexture.format=yi,P.map.depthTexture.compareFunction=null,P.map.depthTexture.minFilter=wt,P.map.depthTexture.magFilter=wt}else k.isPointLight?(P.map=new Lc(n.x),P.map.depthTexture=new Cu(n.x,si)):(P.map=new Ht(n.x,n.y),P.map.depthTexture=new Xr(n.x,n.y,si)),P.map.depthTexture.name=k.name+".shadowMap",P.map.depthTexture.format=yi,this.type===Rn?(P.map.depthTexture.compareFunction=I?Ha:Va,P.map.depthTexture.minFilter=At,P.map.depthTexture.magFilter=At):(P.map.depthTexture.compareFunction=null,P.map.depthTexture.minFilter=wt,P.map.depthTexture.magFilter=wt);P.camera.updateProjectionMatrix()}P.map.isWebGLCubeRenderTarget!==!0&&(P.map.width!==n.x||P.map.height!==n.y)&&P.map.setSize(n.x,n.y);const z=P.map.isWebGLCubeRenderTarget?6:P.getViewportCount();k.isPointLight!==!0&&P.updateMatrices(k,_);for(let W=0;W<z;W++){const ae=P.getCamera(W);if(k.isPointLight){const he=P.camera,Le=P.matrix,Me=k.distance||he.far;Me!==he.far&&(he.far=Me,he.updateProjectionMatrix()),Lr.setFromMatrixPosition(k.matrixWorld),he.position.copy(Lr),Us.copy(he.position),Us.add(Ng[W]),he.up.copy(Og[W]),he.lookAt(Us),he.updateMatrixWorld(),Le.makeTranslation(-Lr.x,-Lr.y,-Lr.z),gl.multiplyMatrices(he.projectionMatrix,he.matrixWorldInverse),P._frustum.setFromProjectionMatrix(gl,he.coordinateSystem,he.reversedDepth)}if(P.map.isWebGLCubeRenderTarget)i.setRenderTarget(P.map,W),i.clear();else{W===0&&(i.setRenderTarget(P.map),i.clear());const he=P.getViewport(W);a.set(s.x*he.x,s.y*he.y,s.x*he.z,s.y*he.w),C.viewport(a)}r=P.getFrustum(W),b(w,_,ae,k,this.type)}P.isPointLightShadow!==!0&&this.type===Cr&&S(P,_),P.needsUpdate=!1}d=this.type,u.needsUpdate=!1,i.setRenderTarget(M,T,R)};function S(x,w){const _=e.update(f);p.defines.VSM_SAMPLES!==x.blurSamples&&(p.defines.VSM_SAMPLES=x.blurSamples,v.defines.VSM_SAMPLES=x.blurSamples,p.needsUpdate=!0,v.needsUpdate=!0),x.mapPass===null?x.mapPass=new Ht(n.x,n.y,{format:Wi,type:ai}):(x.mapPass.width!==x.map.width||x.mapPass.height!==x.map.height)&&x.mapPass.setSize(x.map.width,x.map.height),p.uniforms.shadow_pass.value=x.map.depthTexture,p.uniforms.resolution.value.set(x.map.width,x.map.height),p.uniforms.radius.value=x.radius,i.setRenderTarget(x.mapPass),i.clear(),i.renderBufferDirect(w,null,_,p,f,null),v.uniforms.shadow_pass.value=x.mapPass.texture,v.uniforms.resolution.value.set(x.map.width,x.map.height),v.uniforms.radius.value=x.radius,i.setRenderTarget(x.map),i.clear(),i.renderBufferDirect(w,null,_,v,f,null)}function A(x,w,_,M){let T=null;const R=_.isPointLight===!0?x.customDistanceMaterial:x.customDepthMaterial;if(R!==void 0)T=R;else if(T=_.isPointLight===!0?c:o,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){const C=T.uuid,D=w.uuid;let N=l[C];N===void 0&&(N={},l[C]=N);let U=N[D];U===void 0&&(U=T.clone(),N[D]=U,w.addEventListener("dispose",g)),T=U}if(T.visible=w.visible,T.wireframe=w.wireframe,M===Cr?T.side=w.shadowSide!==null?w.shadowSide:w.side:T.side=w.shadowSide!==null?w.shadowSide:m[w.side],T.alphaMap=w.alphaMap,T.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,T.map=w.map,T.clipShadows=w.clipShadows,T.clippingPlanes=w.clippingPlanes,T.clipIntersection=w.clipIntersection,T.displacementMap=w.displacementMap,T.displacementScale=w.displacementScale,T.displacementBias=w.displacementBias,T.wireframeLinewidth=w.wireframeLinewidth,T.linewidth=w.linewidth,_.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const C=i.properties.get(T);C.light=_}return T}function b(x,w,_,M,T){if(x.visible===!1)return;if(x.layers.test(w.layers)&&(x.isMesh||x.isLine||x.isPoints)&&(x.castShadow||x.receiveShadow&&T===Cr)&&(!x.frustumCulled||x.intersectsFrustum(r))){x.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,x.matrixWorld);const C=e.update(x),D=x.material;if(Array.isArray(D)){const N=C.groups;for(let U=0,k=N.length;U<k;U++){const P=N[U],F=D[P.materialIndex];if(F&&F.visible){const I=A(x,F,M,T);x.onBeforeShadow(i,x,w,_,C,I,P),i.renderBufferDirect(_,null,C,I,x,P),x.onAfterShadow(i,x,w,_,C,I,P)}}}else if(D.visible){const N=A(x,D,M,T);x.onBeforeShadow(i,x,w,_,C,N,null),i.renderBufferDirect(_,null,C,N,x,null),x.onAfterShadow(i,x,w,_,C,N,null)}}const R=x.children;for(let C=0,D=R.length;C<D;C++)b(R[C],w,_,M,T)}function g(x){x.target.removeEventListener("dispose",g);for(const w in l){const _=l[w],M=x.target.uuid;M in _&&(_[M].dispose(),delete _[M])}}}function Ug(i,e){function t(){let V=!1;const se=new pt;let ce=null;const Te=new pt(0,0,0,0);return{setMask:function(Ae){ce!==Ae&&!V&&(i.colorMask(Ae,Ae,Ae,Ae),ce=Ae)},setLocked:function(Ae){V=Ae},setClear:function(Ae,le,Be,Re,_t){_t===!0&&(Ae*=Re,le*=Re,Be*=Re),se.set(Ae,le,Be,Re),Te.equals(se)===!1&&(i.clearColor(Ae,le,Be,Re),Te.copy(se))},reset:function(){V=!1,ce=null,Te.set(-1,0,0,0)}}}function r(){let V=!1,se=!1,ce=null,Te=null,Ae=null;return{setReversed:function(le){if(se!==le){const Be=e.get("EXT_clip_control");le?Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.ZERO_TO_ONE_EXT):Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.NEGATIVE_ONE_TO_ONE_EXT),se=le;const Re=Ae;Ae=null,this.setClear(Re)}},getReversed:function(){return se},setTest:function(le){le?Z(i.DEPTH_TEST):ne(i.DEPTH_TEST)},setMask:function(le){ce!==le&&!V&&(i.depthMask(le),ce=le)},setFunc:function(le){if(se&&(le=Wh[le]),Te!==le){switch(le){case Vs:i.depthFunc(i.NEVER);break;case Hs:i.depthFunc(i.ALWAYS);break;case Gs:i.depthFunc(i.LESS);break;case zr:i.depthFunc(i.LEQUAL);break;case Ws:i.depthFunc(i.EQUAL);break;case js:i.depthFunc(i.GEQUAL);break;case Xs:i.depthFunc(i.GREATER);break;case Ks:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Te=le}},setLocked:function(le){V=le},setClear:function(le){Ae!==le&&(Ae=le,se&&(le=1-le),i.clearDepth(le))},reset:function(){V=!1,ce=null,Te=null,Ae=null,se=!1}}}function n(){let V=!1,se=null,ce=null,Te=null,Ae=null,le=null,Be=null,Re=null,_t=null;return{setTest:function(it){V||(it?Z(i.STENCIL_TEST):ne(i.STENCIL_TEST))},setMask:function(it){se!==it&&!V&&(i.stencilMask(it),se=it)},setFunc:function(it,Gt,$t){(ce!==it||Te!==Gt||Ae!==$t)&&(i.stencilFunc(it,Gt,$t),ce=it,Te=Gt,Ae=$t)},setOp:function(it,Gt,$t){(le!==it||Be!==Gt||Re!==$t)&&(i.stencilOp(it,Gt,$t),le=it,Be=Gt,Re=$t)},setLocked:function(it){V=it},setClear:function(it){_t!==it&&(i.clearStencil(it),_t=it)},reset:function(){V=!1,se=null,ce=null,Te=null,Ae=null,le=null,Be=null,Re=null,_t=null}}}const s=new t,a=new r,o=new n,c=new WeakMap,l=new WeakMap;let h={},m={},p={},v=new WeakMap,y=[],f=null,u=!1,d=null,S=null,A=null,b=null,g=null,x=null,w=null,_=new We(0,0,0),M=0,T=!1,R=null,C=null,D=null,N=null,U=null;const k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let P=!1,F=0;const I=i.getParameter(i.VERSION);I.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(I)[1]),P=F>=1):I.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(I)[1]),P=F>=2);let z=null,W={};const ae=i.getParameter(i.SCISSOR_BOX),he=i.getParameter(i.VIEWPORT),Le=new pt().fromArray(ae),Me=new pt().fromArray(he);function ze(V,se,ce,Te){const Ae=new Uint8Array(4),le=i.createTexture();i.bindTexture(V,le),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Be=0;Be<ce;Be++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(se,0,i.RGBA,1,1,Te,0,i.RGBA,i.UNSIGNED_BYTE,Ae):i.texImage2D(se+Be,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ae);return le}const Q={};Q[i.TEXTURE_2D]=ze(i.TEXTURE_2D,i.TEXTURE_2D,1),Q[i.TEXTURE_CUBE_MAP]=ze(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Q[i.TEXTURE_2D_ARRAY]=ze(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Q[i.TEXTURE_3D]=ze(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Z(i.DEPTH_TEST),a.setFunc(zr),H(!1),ie(po),Z(i.CULL_FACE),Ne(gi);function Z(V){h[V]!==!0&&(i.enable(V),h[V]=!0)}function ne(V){h[V]!==!1&&(i.disable(V),h[V]=!1)}function oe(V,se){return p[V]!==se?(i.bindFramebuffer(V,se),p[V]=se,V===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=se),V===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=se),!0):!1}function re(V,se){let ce=y,Te=!1;if(V){ce=v.get(se),ce===void 0&&(ce=[],v.set(se,ce));const Ae=V.textures;if(ce.length!==Ae.length||ce[0]!==i.COLOR_ATTACHMENT0){for(let le=0,Be=Ae.length;le<Be;le++)ce[le]=i.COLOR_ATTACHMENT0+le;ce.length=Ae.length,Te=!0}}else ce[0]!==i.BACK&&(ce[0]=i.BACK,Te=!0);Te&&i.drawBuffers(ce)}function xe(V){return f!==V?(i.useProgram(V),f=V,!0):!1}const je={[hr]:i.FUNC_ADD,[uh]:i.FUNC_SUBTRACT,[dh]:i.FUNC_REVERSE_SUBTRACT};je[ph]=i.MIN,je[fh]=i.MAX;const Xe={[mh]:i.ZERO,[gh]:i.ONE,[vh]:i.SRC_COLOR,[Gl]:i.SRC_ALPHA,[Mh]:i.SRC_ALPHA_SATURATE,[bh]:i.DST_COLOR,[yh]:i.DST_ALPHA,[_h]:i.ONE_MINUS_SRC_COLOR,[Wl]:i.ONE_MINUS_SRC_ALPHA,[Sh]:i.ONE_MINUS_DST_COLOR,[xh]:i.ONE_MINUS_DST_ALPHA,[wh]:i.CONSTANT_COLOR,[Eh]:i.ONE_MINUS_CONSTANT_COLOR,[Th]:i.CONSTANT_ALPHA,[Ah]:i.ONE_MINUS_CONSTANT_ALPHA};function Ne(V,se,ce,Te,Ae,le,Be,Re,_t,it){if(V===gi){u===!0&&(ne(i.BLEND),u=!1);return}if(u===!1&&(Z(i.BLEND),u=!0),V!==hh){if(V!==d||it!==T){if((S!==hr||g!==hr)&&(i.blendEquation(i.FUNC_ADD),S=hr,g=hr),it)switch(V){case Or:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case fo:i.blendFunc(i.ONE,i.ONE);break;case mo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case go:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:et("WebGLState: Invalid blending: ",V);break}else switch(V){case Or:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case fo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case mo:et("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case go:et("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:et("WebGLState: Invalid blending: ",V);break}A=null,b=null,x=null,w=null,_.set(0,0,0),M=0,d=V,T=it}return}Ae=Ae||se,le=le||ce,Be=Be||Te,(se!==S||Ae!==g)&&(i.blendEquationSeparate(je[se],je[Ae]),S=se,g=Ae),(ce!==A||Te!==b||le!==x||Be!==w)&&(i.blendFuncSeparate(Xe[ce],Xe[Te],Xe[le],Xe[Be]),A=ce,b=Te,x=le,w=Be),(Re.equals(_)===!1||_t!==M)&&(i.blendColor(Re.r,Re.g,Re.b,_t),_.copy(Re),M=_t),d=V,T=!1}function ct(V,se){V.side===fi?ne(i.CULL_FACE):Z(i.CULL_FACE);let ce=V.side===Pt;se&&(ce=!ce),H(ce),V.blending===Or&&V.transparent===!1?Ne(gi):Ne(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),s.setMask(V.colorWrite);const Te=V.stencilWrite;o.setTest(Te),Te&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),ye(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?Z(i.SAMPLE_ALPHA_TO_COVERAGE):ne(i.SAMPLE_ALPHA_TO_COVERAGE)}function H(V){R!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),R=V)}function ie(V){V!==oh?(Z(i.CULL_FACE),V!==C&&(V===po?i.cullFace(i.BACK):V===lh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ne(i.CULL_FACE),C=V}function ue(V){V!==D&&(P&&i.lineWidth(V),D=V)}function ye(V,se,ce){V?(Z(i.POLYGON_OFFSET_FILL),(N!==se||U!==ce)&&(N=se,U=ce,a.getReversed()&&(se=-se),i.polygonOffset(se,ce))):ne(i.POLYGON_OFFSET_FILL)}function Oe(V){V?Z(i.SCISSOR_TEST):ne(i.SCISSOR_TEST)}function Ee(V){V===void 0&&(V=i.TEXTURE0+k-1),z!==V&&(i.activeTexture(V),z=V)}function B(V,se,ce){ce===void 0&&(z===null?ce=i.TEXTURE0+k-1:ce=z);let Te=W[ce];Te===void 0&&(Te={type:void 0,texture:void 0},W[ce]=Te),(Te.type!==V||Te.texture!==se)&&(z!==ce&&(i.activeTexture(ce),z=ce),i.bindTexture(V,se||Q[V]),Te.type=V,Te.texture=se)}function ke(){const V=W[z];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function Ge(){try{i.compressedTexImage2D(...arguments)}catch(V){et("WebGLState:",V)}}function O(){try{i.compressedTexImage3D(...arguments)}catch(V){et("WebGLState:",V)}}function E(){try{i.texSubImage2D(...arguments)}catch(V){et("WebGLState:",V)}}function K(){try{i.texSubImage3D(...arguments)}catch(V){et("WebGLState:",V)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(V){et("WebGLState:",V)}}function te(){try{i.compressedTexSubImage3D(...arguments)}catch(V){et("WebGLState:",V)}}function ve(){try{i.texStorage2D(...arguments)}catch(V){et("WebGLState:",V)}}function be(){try{i.texStorage3D(...arguments)}catch(V){et("WebGLState:",V)}}function j(){try{i.texImage2D(...arguments)}catch(V){et("WebGLState:",V)}}function me(){try{i.texImage3D(...arguments)}catch(V){et("WebGLState:",V)}}function pe(V){return m[V]!==void 0?m[V]:i.getParameter(V)}function Pe(V,se){m[V]!==se&&(i.pixelStorei(V,se),m[V]=se)}function J(V){Le.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),Le.copy(V))}function de(V){Me.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),Me.copy(V))}function fe(V,se){let ce=l.get(se);ce===void 0&&(ce=new WeakMap,l.set(se,ce));let Te=ce.get(V);Te===void 0&&(Te=i.getUniformBlockIndex(se,V.name),ce.set(V,Te))}function _e(V,se){const ce=l.get(se).get(V);c.get(se)!==ce&&(i.uniformBlockBinding(se,ce,V.__bindingPointIndex),c.set(se,ce))}function Ce(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},m={},z=null,W={},p={},v=new WeakMap,y=[],f=null,u=!1,d=null,S=null,A=null,b=null,g=null,x=null,w=null,_=new We(0,0,0),M=0,T=!1,R=null,C=null,D=null,N=null,U=null,Le.set(0,0,i.canvas.width,i.canvas.height),Me.set(0,0,i.canvas.width,i.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:Z,disable:ne,bindFramebuffer:oe,drawBuffers:re,useProgram:xe,setBlending:Ne,setMaterial:ct,setFlipSided:H,setCullFace:ie,setLineWidth:ue,setPolygonOffset:ye,setScissorTest:Oe,activeTexture:Ee,bindTexture:B,unbindTexture:ke,compressedTexImage2D:Ge,compressedTexImage3D:O,texImage2D:j,texImage3D:me,pixelStorei:Pe,getParameter:pe,updateUBOMapping:fe,uniformBlockBinding:_e,texStorage2D:ve,texStorage3D:be,texSubImage2D:E,texSubImage3D:K,compressedTexSubImage2D:$,compressedTexSubImage3D:te,scissor:J,viewport:de,reset:Ce}}function Fg(i,e,t,r,n,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Je,h=new WeakMap,m=new Set;let p;const v=new WeakMap;let y=!1;try{y=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(O,E){return y?new OffscreenCanvas(O,E):Wr("canvas")}function u(O,E,K){let $=1;const te=Ge(O);if((te.width>K||te.height>K)&&($=K/Math.max(te.width,te.height)),$<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const ve=Math.floor($*te.width),be=Math.floor($*te.height);p===void 0&&(p=f(ve,be));const j=E?f(ve,be):p;return j.width=ve,j.height=be,j.getContext("2d").drawImage(O,0,0,ve,be),He("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+ve+"x"+be+")."),j}else return"data"in O&&He("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),O;return O}function d(O){return O.generateMipmaps}function S(O){i.generateMipmap(O)}function A(O){return O.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?i.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(O,E,K,$,te,ve=!1){if(O!==null){if(i[O]!==void 0)return i[O];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let be;$&&(be=e.get("EXT_texture_norm16"),be||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=E;if(E===i.RED&&(K===i.FLOAT&&(j=i.R32F),K===i.HALF_FLOAT&&(j=i.R16F),K===i.UNSIGNED_BYTE&&(j=i.R8),K===i.UNSIGNED_SHORT&&be&&(j=be.R16_EXT),K===i.SHORT&&be&&(j=be.R16_SNORM_EXT)),E===i.RED_INTEGER&&(K===i.UNSIGNED_BYTE&&(j=i.R8UI),K===i.UNSIGNED_SHORT&&(j=i.R16UI),K===i.UNSIGNED_INT&&(j=i.R32UI),K===i.BYTE&&(j=i.R8I),K===i.SHORT&&(j=i.R16I),K===i.INT&&(j=i.R32I)),E===i.RG&&(K===i.FLOAT&&(j=i.RG32F),K===i.HALF_FLOAT&&(j=i.RG16F),K===i.UNSIGNED_BYTE&&(j=i.RG8),K===i.UNSIGNED_SHORT&&be&&(j=be.RG16_EXT),K===i.SHORT&&be&&(j=be.RG16_SNORM_EXT)),E===i.RG_INTEGER&&(K===i.UNSIGNED_BYTE&&(j=i.RG8UI),K===i.UNSIGNED_SHORT&&(j=i.RG16UI),K===i.UNSIGNED_INT&&(j=i.RG32UI),K===i.BYTE&&(j=i.RG8I),K===i.SHORT&&(j=i.RG16I),K===i.INT&&(j=i.RG32I)),E===i.RGB_INTEGER&&(K===i.UNSIGNED_BYTE&&(j=i.RGB8UI),K===i.UNSIGNED_SHORT&&(j=i.RGB16UI),K===i.UNSIGNED_INT&&(j=i.RGB32UI),K===i.BYTE&&(j=i.RGB8I),K===i.SHORT&&(j=i.RGB16I),K===i.INT&&(j=i.RGB32I)),E===i.RGBA_INTEGER&&(K===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),K===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),K===i.UNSIGNED_INT&&(j=i.RGBA32UI),K===i.BYTE&&(j=i.RGBA8I),K===i.SHORT&&(j=i.RGBA16I),K===i.INT&&(j=i.RGBA32I)),E===i.RGB&&(K===i.UNSIGNED_SHORT&&be&&(j=be.RGB16_EXT),K===i.SHORT&&be&&(j=be.RGB16_SNORM_EXT),K===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),K===i.UNSIGNED_INT_10F_11F_11F_REV&&(j=i.R11F_G11F_B10F)),E===i.RGBA){const me=ve?Hn:Ye.getTransfer(te);K===i.FLOAT&&(j=i.RGBA32F),K===i.HALF_FLOAT&&(j=i.RGBA16F),K===i.UNSIGNED_BYTE&&(j=me===rt?i.SRGB8_ALPHA8:i.RGBA8),K===i.UNSIGNED_SHORT&&be&&(j=be.RGBA16_EXT),K===i.SHORT&&be&&(j=be.RGBA16_SNORM_EXT),K===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),K===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function g(O,E){let K;return O?E===null||E===si||E===Hr?K=i.DEPTH24_STENCIL8:E===ii?K=i.DEPTH32F_STENCIL8:E===Vr&&(K=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===si||E===Hr?K=i.DEPTH_COMPONENT24:E===ii?K=i.DEPTH_COMPONENT32F:E===Vr&&(K=i.DEPTH_COMPONENT16),K}function x(O,E){return d(O)===!0||O.isFramebufferTexture&&O.minFilter!==wt&&O.minFilter!==At?Math.log2(Math.max(E.width,E.height))+1:O.mipmaps!==void 0&&O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?E.mipmaps.length:1}function w(O){const E=O.target;E.removeEventListener("dispose",w),M(E),E.isVideoTexture&&h.delete(E),E.isHTMLTexture&&m.delete(E)}function _(O){const E=O.target;E.removeEventListener("dispose",_),R(E)}function M(O){const E=r.get(O);if(E.__webglInit===void 0)return;const K=O.source,$=v.get(K);if($){const te=$[E.__cacheKey];te.usedTimes--,te.usedTimes===0&&T(O),Object.keys($).length===0&&v.delete(K)}r.remove(O)}function T(O){const E=r.get(O);i.deleteTexture(E.__webglTexture);const K=O.source,$=v.get(K);delete $[E.__cacheKey],a.memory.textures--}function R(O){const E=r.get(O);if(O.depthTexture&&(O.depthTexture.dispose(),r.remove(O.depthTexture)),O.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(E.__webglFramebuffer[$]))for(let te=0;te<E.__webglFramebuffer[$].length;te++)i.deleteFramebuffer(E.__webglFramebuffer[$][te]);else i.deleteFramebuffer(E.__webglFramebuffer[$]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[$])}else{if(Array.isArray(E.__webglFramebuffer))for(let $=0;$<E.__webglFramebuffer.length;$++)i.deleteFramebuffer(E.__webglFramebuffer[$]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let $=0;$<E.__webglColorRenderbuffer.length;$++)E.__webglColorRenderbuffer[$]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[$]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const K=O.textures;for(let $=0,te=K.length;$<te;$++){const ve=r.get(K[$]);ve.__webglTexture&&(i.deleteTexture(ve.__webglTexture),a.memory.textures--),r.remove(K[$])}r.remove(O)}let C=0;function D(){C=0}function N(){return C}function U(O){C=O}function k(){const O=C;return O>=n.maxTextures&&He("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+n.maxTextures),C+=1,O}function P(O){const E=[];return E.push(O.wrapS),E.push(O.wrapT),E.push(O.wrapR||0),E.push(O.magFilter),E.push(O.minFilter),E.push(O.anisotropy),E.push(O.internalFormat),E.push(O.format),E.push(O.type),E.push(O.generateMipmaps),E.push(O.premultiplyAlpha),E.push(O.flipY),E.push(O.unpackAlignment),E.push(O.colorSpace),E.join()}function F(O,E){const K=r.get(O);if(O.isVideoTexture&&B(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&K.__version!==O.version){const $=O.image;if($===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{ne(K,O,E);return}}else O.isExternalTexture&&(K.__webglTexture=O.sourceTexture?O.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,K.__webglTexture,i.TEXTURE0+E)}function I(O,E){const K=r.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&K.__version!==O.version){ne(K,O,E);return}else O.isExternalTexture&&(K.__webglTexture=O.sourceTexture?O.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,K.__webglTexture,i.TEXTURE0+E)}function z(O,E){const K=r.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&K.__version!==O.version){ne(K,O,E);return}t.bindTexture(i.TEXTURE_3D,K.__webglTexture,i.TEXTURE0+E)}function W(O,E){const K=r.get(O);if(O.isCubeDepthTexture!==!0&&O.version>0&&K.__version!==O.version){oe(K,O,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture,i.TEXTURE0+E)}const ae={[Fn]:i.REPEAT,[mi]:i.CLAMP_TO_EDGE,[qs]:i.MIRRORED_REPEAT},he={[wt]:i.NEAREST,[Ch]:i.NEAREST_MIPMAP_NEAREST,[Jr]:i.NEAREST_MIPMAP_LINEAR,[At]:i.LINEAR,[as]:i.LINEAR_MIPMAP_NEAREST,[zi]:i.LINEAR_MIPMAP_LINEAR},Le={[Oh]:i.NEVER,[Bh]:i.ALWAYS,[Dh]:i.LESS,[Va]:i.LEQUAL,[Uh]:i.EQUAL,[Ha]:i.GEQUAL,[Fh]:i.GREATER,[kh]:i.NOTEQUAL};function Me(O,E){if(E.type===ii&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===At||E.magFilter===as||E.magFilter===Jr||E.magFilter===zi||E.minFilter===At||E.minFilter===as||E.minFilter===Jr||E.minFilter===zi)&&He("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(O,i.TEXTURE_WRAP_S,ae[E.wrapS]),i.texParameteri(O,i.TEXTURE_WRAP_T,ae[E.wrapT]),(O===i.TEXTURE_3D||O===i.TEXTURE_2D_ARRAY)&&i.texParameteri(O,i.TEXTURE_WRAP_R,ae[E.wrapR]),i.texParameteri(O,i.TEXTURE_MAG_FILTER,he[E.magFilter]),i.texParameteri(O,i.TEXTURE_MIN_FILTER,he[E.minFilter]),E.compareFunction&&(i.texParameteri(O,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(O,i.TEXTURE_COMPARE_FUNC,Le[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===wt||E.minFilter!==Jr&&E.minFilter!==zi||E.type===ii&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||r.get(E).__currentAnisotropy){const K=e.get("EXT_texture_filter_anisotropic");i.texParameterf(O,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,n.getMaxAnisotropy())),r.get(E).__currentAnisotropy=E.anisotropy}}}function ze(O,E){let K=!1;O.__webglInit===void 0&&(O.__webglInit=!0,E.addEventListener("dispose",w));const $=E.source;let te=v.get($);te===void 0&&(te={},v.set($,te));const ve=P(E);if(ve!==O.__cacheKey){te[ve]===void 0&&(te[ve]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,K=!0),te[ve].usedTimes++;const be=te[O.__cacheKey];be!==void 0&&(te[O.__cacheKey].usedTimes--,be.usedTimes===0&&T(E)),O.__cacheKey=ve,O.__webglTexture=te[ve].texture}return K}function Q(O,E,K){return Math.floor(Math.floor(O/K)/E)}function Z(O,E,K,$){const te=O.updateRanges;if(te.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,K,$,E.data);else{te.sort((pe,Pe)=>pe.start-Pe.start);let ve=0;for(let pe=1;pe<te.length;pe++){const Pe=te[ve],J=te[pe],de=Pe.start+Pe.count,fe=Q(J.start,E.width,4),_e=Q(Pe.start,E.width,4);J.start<=de+1&&fe===_e&&Q(J.start+J.count-1,E.width,4)===fe?Pe.count=Math.max(Pe.count,J.start+J.count-Pe.start):(++ve,te[ve]=J)}te.length=ve+1;const be=t.getParameter(i.UNPACK_ROW_LENGTH),j=t.getParameter(i.UNPACK_SKIP_PIXELS),me=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let pe=0,Pe=te.length;pe<Pe;pe++){const J=te[pe],de=Math.floor(J.start/4),fe=Math.ceil(J.count/4),_e=de%E.width,Ce=Math.floor(de/E.width),V=fe;t.pixelStorei(i.UNPACK_SKIP_PIXELS,_e),t.pixelStorei(i.UNPACK_SKIP_ROWS,Ce),t.texSubImage2D(i.TEXTURE_2D,0,_e,Ce,V,1,K,$,E.data)}O.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,be),t.pixelStorei(i.UNPACK_SKIP_PIXELS,j),t.pixelStorei(i.UNPACK_SKIP_ROWS,me)}}function ne(O,E,K){let $=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&($=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&($=i.TEXTURE_3D);const te=ze(O,E),ve=E.source;t.bindTexture($,O.__webglTexture,i.TEXTURE0+K);const be=r.get(ve);if(ve.version!==be.__version||te===!0){if(t.activeTexture(i.TEXTURE0+K),!(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)){const se=Ye.getPrimaries(Ye.workingColorSpace),ce=E.colorSpace===Li?null:Ye.getPrimaries(E.colorSpace),Te=E.colorSpace===Li||se===ce?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te)}t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let j=u(E.image,!1,n.maxTextureSize);j=ke(E,j);const me=s.convert(E.format,E.colorSpace),pe=s.convert(E.type);let Pe=b(E.internalFormat,me,pe,E.normalized,E.colorSpace,E.isVideoTexture);Me($,E);let J;const de=E.mipmaps,fe=E.isVideoTexture!==!0,_e=be.__version===void 0||te===!0,Ce=ve.dataReady,V=x(E,j);if(E.isDepthTexture)Pe=g(E.format===Vi,E.type),_e&&(fe?t.texStorage2D(i.TEXTURE_2D,1,Pe,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,Pe,j.width,j.height,0,me,pe,null));else if(E.isDataTexture)if(de.length>0){fe&&_e&&t.texStorage2D(i.TEXTURE_2D,V,Pe,de[0].width,de[0].height);for(let se=0,ce=de.length;se<ce;se++)J=de[se],fe?Ce&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,me,pe,J.data):t.texImage2D(i.TEXTURE_2D,se,Pe,J.width,J.height,0,me,pe,J.data);E.generateMipmaps=!1}else fe?(_e&&t.texStorage2D(i.TEXTURE_2D,V,Pe,j.width,j.height),Ce&&Z(E,j,me,pe)):t.texImage2D(i.TEXTURE_2D,0,Pe,j.width,j.height,0,me,pe,j.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){fe&&_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,V,Pe,de[0].width,de[0].height,j.depth);for(let se=0,ce=de.length;se<ce;se++)if(J=de[se],E.format!==Yt)if(me!==null)if(fe){if(Ce)if(E.layerUpdates.size>0){const Te=qo(J.width,J.height,E.format,E.type);for(const Ae of E.layerUpdates){const le=J.data.subarray(Ae*Te/J.data.BYTES_PER_ELEMENT,(Ae+1)*Te/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,Ae,J.width,J.height,1,me,le)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,J.width,J.height,j.depth,me,J.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,se,Pe,J.width,J.height,j.depth,0,J.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else fe?Ce&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,J.width,J.height,j.depth,me,pe,J.data):t.texImage3D(i.TEXTURE_2D_ARRAY,se,Pe,J.width,J.height,j.depth,0,me,pe,J.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{fe&&_e&&t.texStorage2D(i.TEXTURE_2D,V,Pe,de[0].width,de[0].height);for(let se=0,ce=de.length;se<ce;se++)J=de[se],E.format!==Yt?me!==null?fe?Ce&&t.compressedTexSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,me,J.data):t.compressedTexImage2D(i.TEXTURE_2D,se,Pe,J.width,J.height,0,J.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):fe?Ce&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,me,pe,J.data):t.texImage2D(i.TEXTURE_2D,se,Pe,J.width,J.height,0,me,pe,J.data)}else if(E.isDataArrayTexture)if(fe){if(_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,V,Pe,j.width,j.height,j.depth),Ce)if(E.layerUpdates.size>0){const se=qo(j.width,j.height,E.format,E.type);for(const ce of E.layerUpdates){const Te=j.data.subarray(ce*se/j.data.BYTES_PER_ELEMENT,(ce+1)*se/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ce,j.width,j.height,1,me,pe,Te)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,me,pe,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Pe,j.width,j.height,j.depth,0,me,pe,j.data);else if(E.isData3DTexture)fe?(_e&&t.texStorage3D(i.TEXTURE_3D,V,Pe,j.width,j.height,j.depth),Ce&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,me,pe,j.data)):t.texImage3D(i.TEXTURE_3D,0,Pe,j.width,j.height,j.depth,0,me,pe,j.data);else if(E.isFramebufferTexture){if(_e)if(fe)t.texStorage2D(i.TEXTURE_2D,V,Pe,j.width,j.height);else{let se=j.width,ce=j.height;for(let Te=0;Te<V;Te++)t.texImage2D(i.TEXTURE_2D,Te,Pe,se,ce,0,me,pe,null),se>>=1,ce>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in i){const se=i.canvas;if(se.hasAttribute("layoutsubtree")||se.setAttribute("layoutsubtree","true"),j.parentNode!==se){se.appendChild(j),m.add(E),se.onpaint=ce=>{const Te=ce.changedElements;for(const Ae of m)Te.includes(Ae.image)&&(Ae.needsUpdate=!0)},se.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,j);else{const ce=i.RGBA,Te=i.RGBA,Ae=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ce,Te,Ae,j)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(de.length>0){if(fe&&_e){const se=Ge(de[0]);t.texStorage2D(i.TEXTURE_2D,V,Pe,se.width,se.height)}for(let se=0,ce=de.length;se<ce;se++)J=de[se],fe?Ce&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,me,pe,J):t.texImage2D(i.TEXTURE_2D,se,Pe,me,pe,J);E.generateMipmaps=!1}else if(fe){if(_e){const se=Ge(j);t.texStorage2D(i.TEXTURE_2D,V,Pe,se.width,se.height)}Ce&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,me,pe,j)}else t.texImage2D(i.TEXTURE_2D,0,Pe,me,pe,j);d(E)&&S($),be.__version=ve.version,E.onUpdate&&E.onUpdate(E)}O.__version=E.version}function oe(O,E,K){if(E.image.length!==6)return;const $=ze(O,E),te=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+K);const ve=r.get(te);if(te.version!==ve.__version||$===!0){t.activeTexture(i.TEXTURE0+K);const be=Ye.getPrimaries(Ye.workingColorSpace),j=E.colorSpace===Li?null:Ye.getPrimaries(E.colorSpace),me=E.colorSpace===Li||be===j?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);const pe=E.isCompressedTexture||E.image[0].isCompressedTexture,Pe=E.image[0]&&E.image[0].isDataTexture,J=[];for(let le=0;le<6;le++)!pe&&!Pe?J[le]=u(E.image[le],!0,n.maxCubemapSize):J[le]=Pe?E.image[le].image:E.image[le],J[le]=ke(E,J[le]);const de=J[0],fe=s.convert(E.format,E.colorSpace),_e=s.convert(E.type),Ce=b(E.internalFormat,fe,_e,E.normalized,E.colorSpace),V=E.isVideoTexture!==!0,se=ve.__version===void 0||$===!0,ce=te.dataReady;let Te=x(E,de);Me(i.TEXTURE_CUBE_MAP,E);let Ae;if(pe){V&&se&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Te,Ce,de.width,de.height);for(let le=0;le<6;le++){Ae=J[le].mipmaps;for(let Be=0;Be<Ae.length;Be++){const Re=Ae[Be];E.format!==Yt?fe!==null?V?ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be,0,0,Re.width,Re.height,fe,Re.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be,Ce,Re.width,Re.height,0,Re.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):V?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be,0,0,Re.width,Re.height,fe,_e,Re.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be,Ce,Re.width,Re.height,0,fe,_e,Re.data)}}}else{if(Ae=E.mipmaps,V&&se){Ae.length>0&&Te++;const le=Ge(J[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Te,Ce,le.width,le.height)}for(let le=0;le<6;le++)if(Pe){V?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,J[le].width,J[le].height,fe,_e,J[le].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,Ce,J[le].width,J[le].height,0,fe,_e,J[le].data);for(let Be=0;Be<Ae.length;Be++){const Re=Ae[Be].image[le].image;V?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be+1,0,0,Re.width,Re.height,fe,_e,Re.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be+1,Ce,Re.width,Re.height,0,fe,_e,Re.data)}}else{V?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,fe,_e,J[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,Ce,fe,_e,J[le]);for(let Be=0;Be<Ae.length;Be++){const Re=Ae[Be];V?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be+1,0,0,fe,_e,Re.image[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Be+1,Ce,fe,_e,Re.image[le])}}}d(E)&&S(i.TEXTURE_CUBE_MAP),ve.__version=te.version,E.onUpdate&&E.onUpdate(E)}O.__version=E.version}function re(O,E,K,$,te,ve){const be=s.convert(K.format,K.colorSpace),j=s.convert(K.type),me=b(K.internalFormat,be,j,K.normalized,K.colorSpace),pe=r.get(E),Pe=r.get(K);if(Pe.__renderTarget=E,!pe.__hasExternalTextures){const J=Math.max(1,E.width>>ve),de=Math.max(1,E.height>>ve);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,ve,me,J,de,E.depth,0,be,j,null):t.texImage2D(te,ve,me,J,de,0,be,j,null)}t.bindFramebuffer(i.FRAMEBUFFER,O),Ee(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,$,te,Pe.__webglTexture,0,Oe(E)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,$,te,Pe.__webglTexture,ve),t.bindFramebuffer(i.FRAMEBUFFER,null)}function xe(O,E,K){if(i.bindRenderbuffer(i.RENDERBUFFER,O),E.depthBuffer){const $=E.depthTexture,te=$&&$.isDepthTexture?$.type:null,ve=g(E.stencilBuffer,te),be=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Ee(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Oe(E),ve,E.width,E.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,Oe(E),ve,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,ve,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,be,i.RENDERBUFFER,O)}else{const $=E.textures;for(let te=0;te<$.length;te++){const ve=$[te],be=s.convert(ve.format,ve.colorSpace),j=s.convert(ve.type),me=b(ve.internalFormat,be,j,ve.normalized,ve.colorSpace);Ee(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Oe(E),me,E.width,E.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,Oe(E),me,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,me,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function je(O,E,K){const $=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,O),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const te=r.get(E.depthTexture);if(te.__renderTarget=E,(!te.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),$){if(te.__webglInit===void 0&&(te.__webglInit=!0,E.depthTexture.addEventListener("dispose",w)),te.__webglTexture===void 0){te.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),Me(i.TEXTURE_CUBE_MAP,E.depthTexture);const pe=s.convert(E.depthTexture.format),Pe=s.convert(E.depthTexture.type);let J;E.depthTexture.format===yi?J=i.DEPTH_COMPONENT24:E.depthTexture.format===Vi&&(J=i.DEPTH24_STENCIL8);for(let de=0;de<6;de++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,J,E.width,E.height,0,pe,Pe,null)}}else F(E.depthTexture,0);const ve=te.__webglTexture,be=Oe(E),j=$?i.TEXTURE_CUBE_MAP_POSITIVE_X+K:i.TEXTURE_2D,me=E.depthTexture.format===Vi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===yi)Ee(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,ve,0,be):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,ve,0);else if(E.depthTexture.format===Vi)Ee(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,ve,0,be):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,ve,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Xe(O){const E=r.get(O),K=O.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==O.depthTexture){const $=O.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),$){const te=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,$.removeEventListener("dispose",te)};$.addEventListener("dispose",te),E.__depthDisposeCallback=te}E.__boundDepthTexture=$}if(O.depthTexture&&!E.__autoAllocateDepthBuffer)if(K)for(let $=0;$<6;$++)je(E.__webglFramebuffer[$],O,$);else{const $=O.texture.mipmaps;$&&$.length>0?je(E.__webglFramebuffer[0],O,0):je(E.__webglFramebuffer,O,0)}else if(K){E.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[$]),E.__webglDepthbuffer[$]===void 0)E.__webglDepthbuffer[$]=i.createRenderbuffer(),xe(E.__webglDepthbuffer[$],O,!1);else{const te=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=E.__webglDepthbuffer[$];i.bindRenderbuffer(i.RENDERBUFFER,ve),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ve)}}else{const $=O.texture.mipmaps;if($&&$.length>0?t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),xe(E.__webglDepthbuffer,O,!1);else{const te=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ve),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ve)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ne(O,E,K){const $=r.get(O);E!==void 0&&re($.__webglFramebuffer,O,O.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),K!==void 0&&Xe(O)}function ct(O){const E=O.texture,K=r.get(O),$=r.get(E);O.addEventListener("dispose",_);const te=O.textures,ve=O.isWebGLCubeRenderTarget===!0,be=te.length>1;if(be||($.__webglTexture===void 0&&($.__webglTexture=i.createTexture()),$.__version=E.version,a.memory.textures++),ve){K.__webglFramebuffer=[];for(let j=0;j<6;j++)if(E.mipmaps&&E.mipmaps.length>0){K.__webglFramebuffer[j]=[];for(let me=0;me<E.mipmaps.length;me++)K.__webglFramebuffer[j][me]=i.createFramebuffer()}else K.__webglFramebuffer[j]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){K.__webglFramebuffer=[];for(let j=0;j<E.mipmaps.length;j++)K.__webglFramebuffer[j]=i.createFramebuffer()}else K.__webglFramebuffer=i.createFramebuffer();if(be)for(let j=0,me=te.length;j<me;j++){const pe=r.get(te[j]);pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture(),a.memory.textures++)}if(O.samples>0&&Ee(O)===!1){K.__webglMultisampledFramebuffer=i.createFramebuffer(),K.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let j=0;j<te.length;j++){const me=te[j];K.__webglColorRenderbuffer[j]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,K.__webglColorRenderbuffer[j]);const pe=s.convert(me.format,me.colorSpace),Pe=s.convert(me.type),J=b(me.internalFormat,pe,Pe,me.normalized,me.colorSpace,O.isXRRenderTarget===!0),de=Oe(O);i.renderbufferStorageMultisample(i.RENDERBUFFER,de,J,O.width,O.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+j,i.RENDERBUFFER,K.__webglColorRenderbuffer[j])}i.bindRenderbuffer(i.RENDERBUFFER,null),O.depthBuffer&&(K.__webglDepthRenderbuffer=i.createRenderbuffer(),xe(K.__webglDepthRenderbuffer,O,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ve){t.bindTexture(i.TEXTURE_CUBE_MAP,$.__webglTexture),Me(i.TEXTURE_CUBE_MAP,E);for(let j=0;j<6;j++)if(E.mipmaps&&E.mipmaps.length>0)for(let me=0;me<E.mipmaps.length;me++)re(K.__webglFramebuffer[j][me],O,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,me);else re(K.__webglFramebuffer[j],O,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);d(E)&&S(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(be){for(let j=0,me=te.length;j<me;j++){const pe=te[j],Pe=r.get(pe);let J=i.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(J=O.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(J,Pe.__webglTexture),Me(J,pe),re(K.__webglFramebuffer,O,pe,i.COLOR_ATTACHMENT0+j,J,0),d(pe)&&S(J)}t.unbindTexture()}else{let j=i.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(j=O.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(j,$.__webglTexture),Me(j,E),E.mipmaps&&E.mipmaps.length>0)for(let me=0;me<E.mipmaps.length;me++)re(K.__webglFramebuffer[me],O,E,i.COLOR_ATTACHMENT0,j,me);else re(K.__webglFramebuffer,O,E,i.COLOR_ATTACHMENT0,j,0);d(E)&&S(j),t.unbindTexture()}O.depthBuffer&&Xe(O)}function H(O){const E=O.textures;for(let K=0,$=E.length;K<$;K++){const te=E[K];if(d(te)){const ve=A(O),be=r.get(te).__webglTexture;t.bindTexture(ve,be),S(ve),t.unbindTexture()}}}const ie=[],ue=[];function ye(O){if(O.samples>0){if(Ee(O)===!1){const E=O.textures,K=O.width,$=O.height;let te=i.COLOR_BUFFER_BIT;const ve=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=r.get(O),j=E.length>1;if(j)for(let pe=0;pe<E.length;pe++)t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,be.__webglMultisampledFramebuffer);const me=O.texture.mipmaps;me&&me.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let pe=0;pe<E.length;pe++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),j){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,be.__webglColorRenderbuffer[pe]);const Pe=r.get(E[pe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Pe,0)}i.blitFramebuffer(0,0,K,$,0,0,K,$,te,i.NEAREST),c===!0&&(ie.length=0,ue.length=0,ie.push(i.COLOR_ATTACHMENT0+pe),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&(ie.push(ve),ue.push(ve),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,ue)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ie))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),j)for(let pe=0;pe<E.length;pe++){t.bindFramebuffer(i.FRAMEBUFFER,be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,be.__webglColorRenderbuffer[pe]);const Pe=r.get(E[pe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,Pe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,be.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&c){const E=O.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function Oe(O){return Math.min(n.maxSamples,O.samples)}function Ee(O){const E=r.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function B(O){const E=a.render.frame;h.get(O)!==E&&(h.set(O,E),O.update())}function ke(O,E){const K=O.colorSpace,$=O.format,te=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||K!==Vn&&K!==Li&&(Ye.getTransfer(K)===rt?($!==Yt||te!==Ut)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):et("WebGLTextures: Unsupported texture color space:",K)),E}function Ge(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(l.width=O.naturalWidth||O.width,l.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(l.width=O.displayWidth,l.height=O.displayHeight):(l.width=O.width,l.height=O.height),l}this.allocateTextureUnit=k,this.resetTextureUnits=D,this.getTextureUnits=N,this.setTextureUnits=U,this.setTexture2D=F,this.setTexture2DArray=I,this.setTexture3D=z,this.setTextureCube=W,this.rebindTextures=Ne,this.setupRenderTarget=ct,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=ye,this.setupDepthRenderbuffer=Xe,this.setupFrameBufferTexture=re,this.useMultisampledRTT=Ee,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function kg(i,e){function t(r,n=Li){let s;const a=Ye.getTransfer(n);if(r===Ut)return i.UNSIGNED_BYTE;if(r===Ua)return i.UNSIGNED_SHORT_4_4_4_4;if(r===Fa)return i.UNSIGNED_SHORT_5_5_5_1;if(r===tc)return i.UNSIGNED_INT_5_9_9_9_REV;if(r===ic)return i.UNSIGNED_INT_10F_11F_11F_REV;if(r===Ql)return i.BYTE;if(r===ec)return i.SHORT;if(r===Vr)return i.UNSIGNED_SHORT;if(r===Da)return i.INT;if(r===si)return i.UNSIGNED_INT;if(r===ii)return i.FLOAT;if(r===ai)return i.HALF_FLOAT;if(r===rc)return i.ALPHA;if(r===nc)return i.RGB;if(r===Yt)return i.RGBA;if(r===yi)return i.DEPTH_COMPONENT;if(r===Vi)return i.DEPTH_STENCIL;if(r===sc)return i.RED;if(r===ka)return i.RED_INTEGER;if(r===Wi)return i.RG;if(r===Ba)return i.RG_INTEGER;if(r===za)return i.RGBA_INTEGER;if(r===Ln||r===Cn||r===Pn||r===In)if(a===rt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(r===Ln)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Cn)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Pn)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===In)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(r===Ln)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Cn)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Pn)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===In)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Ys||r===Zs||r===$s||r===Js)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(r===Ys)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Zs)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===$s)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Js)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Qs||r===ea||r===ta||r===ia||r===ra||r===kn||r===na)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(r===Qs||r===ea)return a===rt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(r===ta)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(r===ia)return s.COMPRESSED_R11_EAC;if(r===ra)return s.COMPRESSED_SIGNED_R11_EAC;if(r===kn)return s.COMPRESSED_RG11_EAC;if(r===na)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(r===sa||r===aa||r===oa||r===la||r===ca||r===ha||r===ua||r===da||r===pa||r===fa||r===ma||r===ga||r===va||r===_a)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(r===sa)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===aa)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===oa)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===la)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===ca)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===ha)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===ua)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===da)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===pa)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===fa)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===ma)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===ga)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===va)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===_a)return a===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===ya||r===xa||r===ba)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(r===ya)return a===rt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===xa)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===ba)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Sa||r===Ma||r===Bn||r===wa)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(r===Sa)return s.COMPRESSED_RED_RGTC1_EXT;if(r===Ma)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Bn)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===wa)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Hr?i.UNSIGNED_INT_24_8:i[r]!==void 0?i[r]:null}return{convert:t}}const Bg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,zg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Vg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const r=new yc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,r=new Zt({vertexShader:Bg,fragmentShader:zg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ft(new Yn(20,20),r)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Hg extends ji{constructor(e,t){super();const r=this;let n=null,s=1,a=null,o="local-floor",c=1,l=null,h=null,m=null,p=null,v=null,y=null;const f=typeof XRWebGLBinding<"u",u=new Vg,d={},S=t.getContextAttributes();let A=null,b=null;const g=[],x=[],w=new Je;let _=null,M=null;const T=new Vt;T.viewport=new pt;const R=new Vt;R.viewport=new pt;const C=[T,R],D=new Ku;let N=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let Z=g[Q];return Z===void 0&&(Z=new ps,g[Q]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(Q){let Z=g[Q];return Z===void 0&&(Z=new ps,g[Q]=Z),Z.getGripSpace()},this.getHand=function(Q){let Z=g[Q];return Z===void 0&&(Z=new ps,g[Q]=Z),Z.getHandSpace()};function k(Q){const Z=x.indexOf(Q.inputSource);if(Z===-1)return;const ne=g[Z];ne!==void 0&&(ne.update(Q.inputSource,Q.frame,l||a),ne.dispatchEvent({type:Q.type,data:Q.inputSource}))}function P(){n.removeEventListener("select",k),n.removeEventListener("selectstart",k),n.removeEventListener("selectend",k),n.removeEventListener("squeeze",k),n.removeEventListener("squeezestart",k),n.removeEventListener("squeezeend",k),n.removeEventListener("end",P),n.removeEventListener("inputsourceschange",F);for(let Q=0;Q<g.length;Q++){const Z=x[Q];Z!==null&&(x[Q]=null,g[Q].disconnect(Z))}N=null,U=null,u.reset();for(const Q in d)delete d[Q];if(e.setRenderTarget(A),v=null,p=null,m=null,n=null,b=null,ze.stop(),r.isPresenting=!1,e.setPixelRatio(_),e.setSize(w.width,w.height,!1),M!==null){const Q=M.camera;Q.fov=M.fov,Q.zoom=M.zoom,Q.updateProjectionMatrix(),M=null}r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){s=Q,r.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,r.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Q){l=Q},this.getBaseLayer=function(){return p!==null?p:v},this.getBinding=function(){return m===null&&f&&(m=new XRWebGLBinding(n,t)),m},this.getFrame=function(){return y},this.getSession=function(){return n},this.setSession=async function(Q){if(n=Q,n!==null){if(A=e.getRenderTarget(),n.addEventListener("select",k),n.addEventListener("selectstart",k),n.addEventListener("selectend",k),n.addEventListener("squeeze",k),n.addEventListener("squeezestart",k),n.addEventListener("squeezeend",k),n.addEventListener("end",P),n.addEventListener("inputsourceschange",F),S.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(w),f&&"createProjectionLayer"in XRWebGLBinding.prototype){let Z=null,ne=null,oe=null;S.depth&&(oe=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Z=S.stencil?Vi:yi,ne=S.stencil?Hr:si);const re={colorFormat:t.RGBA8,depthFormat:oe,scaleFactor:s};m=this.getBinding(),p=m.createProjectionLayer(re),n.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),b=new Ht(p.textureWidth,p.textureHeight,{format:Yt,type:Ut,depthTexture:new Xr(p.textureWidth,p.textureHeight,ne,void 0,void 0,void 0,void 0,void 0,void 0,Z),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{const Z={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:s};v=new XRWebGLLayer(n,t,Z),n.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),b=new Ht(v.framebufferWidth,v.framebufferHeight,{format:Yt,type:Ut,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await n.requestReferenceSpace(o),ze.setContext(n),ze.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return u.getDepthTexture()};function F(Q){for(let Z=0;Z<Q.removed.length;Z++){const ne=Q.removed[Z],oe=x.indexOf(ne);oe>=0&&(x[oe]=null,g[oe].disconnect(ne))}for(let Z=0;Z<Q.added.length;Z++){const ne=Q.added[Z];let oe=x.indexOf(ne);if(oe===-1){for(let xe=0;xe<g.length;xe++)if(xe>=x.length){x.push(ne),oe=xe;break}else if(x[xe]===null){x[xe]=ne,oe=xe;break}if(oe===-1)break}const re=g[oe];re&&re.connect(ne)}}const I=new X,z=new X;function W(Q,Z,ne){I.setFromMatrixPosition(Z.matrixWorld),z.setFromMatrixPosition(ne.matrixWorld);const oe=I.distanceTo(z),re=Z.projectionMatrix.elements,xe=ne.projectionMatrix.elements,je=re[14]/(re[10]-1),Xe=re[14]/(re[10]+1),Ne=(re[9]+1)/re[5],ct=(re[9]-1)/re[5],H=(re[8]-1)/re[0],ie=(xe[8]+1)/xe[0],ue=je*H,ye=je*ie,Oe=oe/(-H+ie),Ee=Oe*-H;if(Z.matrixWorld.decompose(Q.position,Q.quaternion,Q.scale),Q.translateX(Ee),Q.translateZ(Oe),Q.matrixWorld.compose(Q.position,Q.quaternion,Q.scale),Q.matrixWorldInverse.copy(Q.matrixWorld).invert(),re[10]===-1)Q.projectionMatrix.copy(Z.projectionMatrix),Q.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{const B=je+Oe,ke=Xe+Oe,Ge=ue-Ee,O=ye+(oe-Ee),E=Ne*Xe/ke*B,K=ct*Xe/ke*B;Q.projectionMatrix.makePerspective(Ge,O,E,K,B,ke),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert()}}function ae(Q,Z){Z===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(Z.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(n===null)return;let Z=Q.near,ne=Q.far;u.texture!==null&&(u.depthNear>0&&(Z=u.depthNear),u.depthFar>0&&(ne=u.depthFar)),D.near=R.near=T.near=Z,D.far=R.far=T.far=ne,(N!==D.near||U!==D.far)&&(n.updateRenderState({depthNear:D.near,depthFar:D.far}),N=D.near,U=D.far),D.layers.mask=Q.layers.mask|6,T.layers.mask=D.layers.mask&-5,R.layers.mask=D.layers.mask&-3;const oe=Q.parent,re=D.cameras;ae(D,oe);for(let xe=0;xe<re.length;xe++)ae(re[xe],oe);re.length===2?W(D,T,R):D.projectionMatrix.copy(T.projectionMatrix),M===null&&Q.isPerspectiveCamera&&(M={camera:Q,fov:Q.fov,zoom:Q.zoom}),he(Q,D,oe)};function he(Q,Z,ne){ne===null?Q.matrix.copy(Z.matrixWorld):(Q.matrix.copy(ne.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(Z.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(Z.projectionMatrix),Q.projectionMatrixInverse.copy(Z.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=jr*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(p===null&&v===null))return c},this.setFoveation=function(Q){c=Q,p!==null&&(p.fixedFoveation=Q),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=Q)},this.hasDepthSensing=function(){return u.texture!==null},this.getDepthSensingMesh=function(){return u.getMesh(D)},this.getCameraTexture=function(Q){return d[Q]};let Le=null;function Me(Q,Z){if(h=Z.getViewerPose(l||a),y=Z,h!==null){const ne=h.views;v!==null&&(e.setRenderTargetFramebuffer(b,v.framebuffer),e.setRenderTarget(b));let oe=!1;ne.length!==D.cameras.length&&(D.cameras.length=0,oe=!0);for(let xe=0;xe<ne.length;xe++){const je=ne[xe];let Xe=null;if(v!==null)Xe=v.getViewport(je);else{const ct=m.getViewSubImage(p,je);Xe=ct.viewport,xe===0&&(e.setRenderTargetTextures(b,ct.colorTexture,ct.depthStencilTexture),e.setRenderTarget(b))}let Ne=C[xe];Ne===void 0&&(Ne=new Vt,Ne.layers.enable(xe),Ne.viewport=new pt,C[xe]=Ne),Ne.matrix.fromArray(je.transform.matrix),Ne.matrix.decompose(Ne.position,Ne.quaternion,Ne.scale),Ne.projectionMatrix.fromArray(je.projectionMatrix),Ne.projectionMatrixInverse.copy(Ne.projectionMatrix).invert(),Ne.viewport.set(Xe.x,Xe.y,Xe.width,Xe.height),xe===0&&(D.matrix.copy(Ne.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),oe===!0&&D.cameras.push(Ne)}const re=n.enabledFeatures;if(re&&re.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&f){m=r.getBinding();const xe=m.getDepthInformation(ne[0]);xe&&xe.isValid&&xe.texture&&u.init(xe,n.renderState)}if(re&&re.includes("camera-access")&&f){e.state.unbindTexture(),m=r.getBinding();for(let xe=0;xe<ne.length;xe++){const je=ne[xe].camera;if(je){let Xe=d[je];Xe||(Xe=new yc,d[je]=Xe);const Ne=m.getCameraImage(je);Xe.sourceTexture=Ne}}}}for(let ne=0;ne<g.length;ne++){const oe=x[ne],re=g[ne];oe!==null&&re!==void 0&&re.update(oe,Z,l||a)}Le&&Le(Q,Z),Z.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:Z}),y=null}const ze=new Ac;ze.setAnimationLoop(Me),this.setAnimationLoop=function(Q){Le=Q},this.dispose=function(){}}}const Gg=new ht,Oc=new Ke;Oc.set(-1,0,0,0,1,0,0,0,1);function Wg(i,e){function t(u,d){u.matrixAutoUpdate===!0&&u.updateMatrix(),d.value.copy(u.matrix)}function r(u,d){d.color.getRGB(u.fogColor.value,xc(i)),d.isFog?(u.fogNear.value=d.near,u.fogFar.value=d.far):d.isFogExp2&&(u.fogDensity.value=d.density)}function n(u,d,S,A,b){d.isNodeMaterial?d.uniformsNeedUpdate=!1:d.isMeshBasicMaterial?s(u,d):d.isMeshLambertMaterial?(s(u,d),d.envMap&&(u.envMapIntensity.value=d.envMapIntensity)):d.isMeshToonMaterial?(s(u,d),m(u,d)):d.isMeshPhongMaterial?(s(u,d),h(u,d),d.envMap&&(u.envMapIntensity.value=d.envMapIntensity)):d.isMeshStandardMaterial?(s(u,d),p(u,d),d.isMeshPhysicalMaterial&&v(u,d,b)):d.isMeshMatcapMaterial?(s(u,d),y(u,d)):d.isMeshDepthMaterial?s(u,d):d.isMeshDistanceMaterial?(s(u,d),f(u,d)):d.isMeshNormalMaterial?s(u,d):d.isLineBasicMaterial?(a(u,d),d.isLineDashedMaterial&&o(u,d)):d.isPointsMaterial?c(u,d,S,A):d.isSpriteMaterial?l(u,d):d.isShadowMaterial?(u.color.value.copy(d.color),u.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(u,d){u.opacity.value=d.opacity,d.color&&u.diffuse.value.copy(d.color),d.emissive&&u.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(u.map.value=d.map,t(d.map,u.mapTransform)),d.alphaMap&&(u.alphaMap.value=d.alphaMap,t(d.alphaMap,u.alphaMapTransform)),d.bumpMap&&(u.bumpMap.value=d.bumpMap,t(d.bumpMap,u.bumpMapTransform),u.bumpScale.value=d.bumpScale,d.side===Pt&&(u.bumpScale.value*=-1)),d.normalMap&&(u.normalMap.value=d.normalMap,t(d.normalMap,u.normalMapTransform),u.normalScale.value.copy(d.normalScale),d.side===Pt&&u.normalScale.value.negate()),d.displacementMap&&(u.displacementMap.value=d.displacementMap,t(d.displacementMap,u.displacementMapTransform),u.displacementScale.value=d.displacementScale,u.displacementBias.value=d.displacementBias),d.emissiveMap&&(u.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,u.emissiveMapTransform)),d.specularMap&&(u.specularMap.value=d.specularMap,t(d.specularMap,u.specularMapTransform)),d.alphaTest>0&&(u.alphaTest.value=d.alphaTest);const S=e.get(d),A=S.envMap,b=S.envMapRotation;A&&(u.envMap.value=A,u.envMapRotation.value.setFromMatrix4(Gg.makeRotationFromEuler(b)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&u.envMapRotation.value.premultiply(Oc),u.reflectivity.value=d.reflectivity,u.ior.value=d.ior,u.refractionRatio.value=d.refractionRatio),d.lightMap&&(u.lightMap.value=d.lightMap,u.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,u.lightMapTransform)),d.aoMap&&(u.aoMap.value=d.aoMap,u.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,u.aoMapTransform))}function a(u,d){u.diffuse.value.copy(d.color),u.opacity.value=d.opacity,d.map&&(u.map.value=d.map,t(d.map,u.mapTransform))}function o(u,d){u.dashSize.value=d.dashSize,u.totalSize.value=d.dashSize+d.gapSize,u.scale.value=d.scale}function c(u,d,S,A){u.diffuse.value.copy(d.color),u.opacity.value=d.opacity,u.size.value=d.size*S,u.scale.value=A*.5,d.map&&(u.map.value=d.map,t(d.map,u.uvTransform)),d.alphaMap&&(u.alphaMap.value=d.alphaMap,t(d.alphaMap,u.alphaMapTransform)),d.alphaTest>0&&(u.alphaTest.value=d.alphaTest)}function l(u,d){u.diffuse.value.copy(d.color),u.opacity.value=d.opacity,u.rotation.value=d.rotation,d.map&&(u.map.value=d.map,t(d.map,u.mapTransform)),d.alphaMap&&(u.alphaMap.value=d.alphaMap,t(d.alphaMap,u.alphaMapTransform)),d.alphaTest>0&&(u.alphaTest.value=d.alphaTest)}function h(u,d){u.specular.value.copy(d.specular),u.shininess.value=Math.max(d.shininess,1e-4)}function m(u,d){d.gradientMap&&(u.gradientMap.value=d.gradientMap)}function p(u,d){u.metalness.value=d.metalness,d.metalnessMap&&(u.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,u.metalnessMapTransform)),u.roughness.value=d.roughness,d.roughnessMap&&(u.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,u.roughnessMapTransform)),d.envMap&&(u.envMapIntensity.value=d.envMapIntensity)}function v(u,d,S){u.ior.value=d.ior,d.sheen>0&&(u.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),u.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(u.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,u.sheenColorMapTransform)),d.sheenRoughnessMap&&(u.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,u.sheenRoughnessMapTransform))),d.clearcoat>0&&(u.clearcoat.value=d.clearcoat,u.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(u.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,u.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(u.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Pt&&u.clearcoatNormalScale.value.negate())),d.dispersion>0&&(u.dispersion.value=d.dispersion),d.retroreflectivity>0&&(u.retroreflectivity.value=d.retroreflectivity),d.iridescence>0&&(u.iridescence.value=d.iridescence,u.iridescenceIOR.value=d.iridescenceIOR,u.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],u.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(u.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,u.iridescenceMapTransform)),d.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),d.transmission>0&&(u.transmission.value=d.transmission,u.transmissionSamplerMap.value=S.texture,u.transmissionSamplerSize.value.set(S.width,S.height),d.transmissionMap&&(u.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,u.transmissionMapTransform)),u.thickness.value=d.thickness,d.thicknessMap&&(u.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=d.attenuationDistance,u.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(u.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(u.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=d.specularIntensity,u.specularColor.value.copy(d.specularColor),d.specularColorMap&&(u.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,u.specularColorMapTransform)),d.specularIntensityMap&&(u.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,u.specularIntensityMapTransform))}function y(u,d){d.matcap&&(u.matcap.value=d.matcap)}function f(u,d){const S=e.get(d).light;u.referencePosition.value.setFromMatrixPosition(S.matrixWorld),u.nearDistance.value=S.shadow.camera.near,u.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:n}}function jg(i,e,t,r){let n={},s={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(b,g){const x=g.program;r.uniformBlockBinding(b,x)}function l(b,g){let x=n[b.id];x===void 0&&(u(b),x=h(b),n[b.id]=x,b.addEventListener("dispose",S));const w=g.program;r.updateUBOMapping(b,w);const _=e.render.frame;s[b.id]!==_&&(p(b),s[b.id]=_)}function h(b){const g=m();b.__bindingPointIndex=g;const x=i.createBuffer(),w=b.__size,_=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,w,_),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,g,x),x}function m(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return et("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(b){const g=n[b.id],x=b.uniforms,w=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,g);for(let _=0,M=x.length;_<M;_++){const T=x[_];if(Array.isArray(T))for(let R=0,C=T.length;R<C;R++)v(T[R],_,R,w);else v(T,_,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function v(b,g,x,w){if(f(b,g,x,w)===!0){const _=b.__offset,M=b.value;if(Array.isArray(M)){let T=0;for(let R=0;R<M.length;R++){const C=M[R],D=d(C);y(C,b.__data,T),typeof C!="number"&&typeof C!="boolean"&&!C.isMatrix3&&!ArrayBuffer.isView(C)&&(T+=D.storage/Float32Array.BYTES_PER_ELEMENT)}}else y(M,b.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,_,b.__data)}}function y(b,g,x){typeof b=="number"||typeof b=="boolean"?g[0]=b:b.isMatrix3?(g[0]=b.elements[0],g[1]=b.elements[1],g[2]=b.elements[2],g[3]=0,g[4]=b.elements[3],g[5]=b.elements[4],g[6]=b.elements[5],g[7]=0,g[8]=b.elements[6],g[9]=b.elements[7],g[10]=b.elements[8],g[11]=0):ArrayBuffer.isView(b)?g.set(new b.constructor(b.buffer,b.byteOffset,g.length)):b.toArray(g,x)}function f(b,g,x,w){const _=b.value,M=g+"_"+x;if(w[M]===void 0)return typeof _=="number"||typeof _=="boolean"?w[M]=_:ArrayBuffer.isView(_)?w[M]=_.slice():w[M]=_.clone(),!0;{const T=w[M];if(typeof _=="number"||typeof _=="boolean"){if(T!==_)return w[M]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(T.equals(_)===!1)return T.copy(_),!0}}return!1}function u(b){const g=b.uniforms;let x=0;const w=16;for(let M=0,T=g.length;M<T;M++){const R=Array.isArray(g[M])?g[M]:[g[M]];for(let C=0,D=R.length;C<D;C++){const N=R[C],U=Array.isArray(N.value)?N.value:[N.value];for(let k=0,P=U.length;k<P;k++){const F=U[k],I=d(F),z=x%w,W=z%I.boundary,ae=z+W;x+=W,ae!==0&&w-ae<I.storage&&(x+=w-ae),N.__data=new Float32Array(I.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=x,x+=I.storage}}}const _=x%w;return _>0&&(x+=w-_),b.__size=x,b.__cache={},this}function d(b){const g={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(g.boundary=4,g.storage=4):b.isVector2?(g.boundary=8,g.storage=8):b.isVector3||b.isColor?(g.boundary=16,g.storage=12):b.isVector4?(g.boundary=16,g.storage=16):b.isMatrix3?(g.boundary=48,g.storage=48):b.isMatrix4?(g.boundary=64,g.storage=64):b.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(g.boundary=16,g.storage=b.byteLength):He("WebGLRenderer: Unsupported uniform value type.",b),g}function S(b){const g=b.target;g.removeEventListener("dispose",S);const x=a.indexOf(g.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(n[g.id]),delete n[g.id],delete s[g.id]}function A(){for(const b in n)i.deleteBuffer(n[b]);a=[],n={},s={}}return{bind:c,update:l,dispose:A}}const Xg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let ei=null;function Kg(){return ei===null&&(ei=new Au(Xg,16,16,Wi,ai),ei.name="DFG_LUT",ei.minFilter=At,ei.magFilter=At,ei.wrapS=mi,ei.wrapT=mi,ei.generateMipmaps=!1,ei.needsUpdate=!0),ei}class qg{constructor(e={}){const{canvas:t=Hh(),context:r=null,depth:n=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:p=!1,outputBufferType:v=Ut}=e;this.isWebGLRenderer=!0;let y;if(r!==null){if(typeof WebGLRenderingContext<"u"&&r instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");y=r.getContextAttributes().alpha}else y=a;const f=v,u=new Set([za,Ba,ka]),d=new Set([Ut,si,Vr,Hr,Ua,Fa]),S=new Uint32Array(4),A=new Int32Array(4),b=new X;let g=null,x=null;const w=[],_=[];let M=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let R=!1,C=null,D=null,N=null,U=null;this._outputColorSpace=St;let k=0,P=0,F=null,I=-1,z=null;const W=new pt,ae=new pt;let he=null;const Le=new We(0);let Me=0,ze=t.width,Q=t.height,Z=1,ne=null,oe=null;const re=new pt(0,0,ze,Q),xe=new pt(0,0,ze,Q);let je=!1;const Xe=new qa;let Ne=!1,ct=!1;const H=new ht,ie=new X,ue=new pt,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Oe=!1;function Ee(){return F===null?Z:1}let B=r;function ke(L,G){return t.getContext(L,G)}let Ge,O,E,K,$,te,ve,be,j,me,pe,Pe,J,de,fe,_e,Ce,V,se,ce,Te,Ae,le;try{const L={alpha:!0,depth:n,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:m};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Na}`),t.addEventListener("webglcontextlost",_t,!1),t.addEventListener("webglcontextrestored",it,!1),t.addEventListener("webglcontextcreationerror",Gt,!1),B===null){const G="webgl2";if(B=ke(G,L),B===null)throw ke(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Be()}catch(L){throw t.removeEventListener("webglcontextlost",_t,!1),t.removeEventListener("webglcontextrestored",it,!1),t.removeEventListener("webglcontextcreationerror",Gt,!1),et("WebGLRenderer: "+L.message),L}function Be(){Ge=new Kf(B),Ge.init(),Te=new kg(B,Ge),O=new Ff(B,Ge,e,Te),E=new Ug(B,Ge),O.reversedDepthBuffer&&p&&E.buffers.depth.setReversed(!0),D=B.createFramebuffer(),N=B.createFramebuffer(),U=B.createFramebuffer(),K=new Zf(B),$=new Sg,te=new Fg(B,Ge,E,$,O,Te,K),ve=new Xf(T),be=new $u(B),Ae=new Df(B,be),j=new qf(B,be,K,Ae),me=new Jf(B,j,be,Ae,K),V=new $f(B,O,te),fe=new kf($),pe=new bg(T,ve,Ge,O,Ae,fe),Pe=new Wg(T,$),J=new wg,de=new Cg(Ge),Ce=new Of(T,ve,E,me,y,c),_e=new Dg(T,me,O),le=new jg(B,K,O,E),se=new Uf(B,Ge,K),ce=new Yf(B,Ge,K),K.programs=pe.programs,T.capabilities=O,T.extensions=Ge,T.properties=$,T.renderLists=J,T.shadowMap=_e,T.state=E,T.info=K}f!==Ut&&(M=new em(f,t.width,t.height,o,n,s));const Re=new Hg(T,B);this.xr=Re,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const L=Ge.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){const L=Ge.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return Z},this.setPixelRatio=function(L){L!==void 0&&(Z=L,this.setSize(ze,Q,!1))},this.getSize=function(L){return L.set(ze,Q)},this.setSize=function(L,G,ee=!0){if(Re.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}ze=L,Q=G,t.width=Math.floor(L*Z),t.height=Math.floor(G*Z),ee===!0&&(t.style.width=L+"px",t.style.height=G+"px"),M!==null&&M.setSize(t.width,t.height),this.setViewport(0,0,L,G)},this.getDrawingBufferSize=function(L){return L.set(ze*Z,Q*Z).floor()},this.setDrawingBufferSize=function(L,G,ee){ze=L,Q=G,Z=ee,t.width=Math.floor(L*ee),t.height=Math.floor(G*ee),this.setViewport(0,0,L,G)},this.setEffects=function(L){if(f===Ut){et("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(L){for(let G=0;G<L.length;G++)if(L[G].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}M.setEffects(L||[])},this.getCurrentViewport=function(L){return L.copy(W)},this.getViewport=function(L){return L.copy(re)},this.setViewport=function(L,G,ee,Y){L.isVector4?re.set(L.x,L.y,L.z,L.w):re.set(L,G,ee,Y),E.viewport(W.copy(re).multiplyScalar(Z).round())},this.getScissor=function(L){return L.copy(xe)},this.setScissor=function(L,G,ee,Y){L.isVector4?xe.set(L.x,L.y,L.z,L.w):xe.set(L,G,ee,Y),E.scissor(ae.copy(xe).multiplyScalar(Z).round())},this.getScissorTest=function(){return je},this.setScissorTest=function(L){E.setScissorTest(je=L)},this.setOpaqueSort=function(L){ne=L},this.setTransparentSort=function(L){oe=L},this.getClearColor=function(L){return L.copy(Ce.getClearColor())},this.setClearColor=function(){Ce.setClearColor(...arguments)},this.getClearAlpha=function(){return Ce.getClearAlpha()},this.setClearAlpha=function(){Ce.setClearAlpha(...arguments)},this.clear=function(L=!0,G=!0,ee=!0){let Y=0;if(L){let q=!1;if(F!==null){const ge=F.texture.format;q=u.has(ge)}if(q){const ge=F.texture.type,we=d.has(ge),Ie=Ce.getClearColor(),De=Ce.getClearAlpha(),Ve=Ie.r,$e=Ie.g,Qe=Ie.b;we?(S[0]=Ve,S[1]=$e,S[2]=Qe,S[3]=De,B.clearBufferuiv(B.COLOR,0,S)):(A[0]=Ve,A[1]=$e,A[2]=Qe,A[3]=De,B.clearBufferiv(B.COLOR,0,A))}else Y|=B.COLOR_BUFFER_BIT}G&&(Y|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ee&&(Y|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&B.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(L){L.setRenderer(this),C=L},this.dispose=function(){t.removeEventListener("webglcontextlost",_t,!1),t.removeEventListener("webglcontextrestored",it,!1),t.removeEventListener("webglcontextcreationerror",Gt,!1),Ce.dispose(),J.dispose(),de.dispose(),$.dispose(),ve.dispose(),me.dispose(),Ae.dispose(),le.dispose(),pe.dispose(),Re.dispose(),Re.removeEventListener("sessionstart",to),Re.removeEventListener("sessionend",io),Pi.stop()};function _t(L){L.preventDefault(),yo("WebGLRenderer: Context Lost."),R=!0}function it(){yo("WebGLRenderer: Context Restored."),R=!1;const L=K.autoReset,G=_e.enabled,ee=_e.autoUpdate,Y=_e.needsUpdate,q=_e.type;Be(),K.autoReset=L,_e.enabled=G,_e.autoUpdate=ee,_e.needsUpdate=Y,_e.type=q}function Gt(L){et("WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function $t(L){const G=L.target;G.removeEventListener("dispose",$t),Jc(G)}function Jc(L){Qc(L),$.remove(L)}function Qc(L){const G=$.get(L).programs;G!==void 0&&(G.forEach(function(ee){pe.releaseProgram(ee)}),L.isShaderMaterial&&pe.releaseShaderCache(L))}this.renderBufferDirect=function(L,G,ee,Y,q,ge){G===null&&(G=ye);const we=q.isMesh&&q.matrixWorld.determinantAffine()<0,Ie=ih(L,G,ee,Y,q);E.setMaterial(Y,we);let De=ee.index,Ve=1;if(Y.wireframe===!0){if(De=j.getWireframeAttribute(ee),De===void 0)return;Ve=2}const $e=ee.drawRange,Qe=ee.attributes.position;let Fe=$e.start*Ve,nt=($e.start+$e.count)*Ve;ge!==null&&(Fe=Math.max(Fe,ge.start*Ve),nt=Math.min(nt,(ge.start+ge.count)*Ve)),De!==null?(Fe=Math.max(Fe,0),nt=Math.min(nt,De.count)):Qe!=null&&(Fe=Math.max(Fe,0),nt=Math.min(nt,Qe.count));const mt=nt-Fe;if(mt<0||mt===1/0)return;Ae.setup(q,Y,Ie,ee,De);let ot,lt=se;if(De!==null&&(ot=be.get(De),lt=ce,lt.setIndex(ot)),q.isMesh)Y.wireframe===!0?(E.setLineWidth(Y.wireframeLinewidth*Ee()),lt.setMode(B.LINES)):lt.setMode(B.TRIANGLES);else if(q.isLine){let ut=Y.linewidth;ut===void 0&&(ut=1),E.setLineWidth(ut*Ee()),q.isLineSegments?lt.setMode(B.LINES):q.isLineLoop?lt.setMode(B.LINE_LOOP):lt.setMode(B.LINE_STRIP)}else q.isPoints?lt.setMode(B.POINTS):q.isSprite&&lt.setMode(B.TRIANGLES);if(q.isBatchedMesh)if(Ge.get("WEBGL_multi_draw"))lt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const ut=q._multiDrawStarts,Ue=q._multiDrawCounts,Rt=q._multiDrawCount,Ii=De?be.get(De).bytesPerElement:1,kt=$.get(Y).currentProgram.getUniforms();for(let Jt=0;Jt<Rt;Jt++)kt.setValue(B,"_gl_DrawID",Jt),lt.render(ut[Jt]/Ii,Ue[Jt])}else if(q.isInstancedMesh)lt.renderInstances(Fe,mt,q.count);else if(ee.isInstancedBufferGeometry){const ut=ee._maxInstanceCount!==void 0?ee._maxInstanceCount:1/0,Ue=Math.min(ee.instanceCount,ut);lt.renderInstances(Fe,mt,Ue)}else lt.render(Fe,mt)};function eo(L,G,ee,Y){C!==null&&L.isNodeMaterial&&C.setObject(Y,L),Ne===!0&&fe.setState(L,ee,!1),L.transparent===!0&&L.side===fi&&L.forceSinglePass===!1?(L.side=Pt,L.needsUpdate=!0,Zr(L,G,Y),L.side=Ci,L.needsUpdate=!0,Zr(L,G,Y),L.side=fi):Zr(L,G,Y)}this.compile=function(L,G,ee=null){ee===null&&(ee=L),C!==null&&C.renderStart(L,G,ee),x=de.get(ee),x.init(G),_.push(x),ee.traverseVisible(function(q){q.isLight&&q.layers.test(G.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),L!==ee&&L.traverseVisible(function(q){q.isLight&&q.layers.test(G.layers)&&(x.pushLight(q),q.castShadow&&x.pushShadow(q))}),x.setupLights(),C!==null&&C.updateLights(x.state.lightsArray),ct=this.localClippingEnabled,Ne=fe.init(this.clippingPlanes,ct),Ne===!0&&fe.setGlobalState(this.clippingPlanes,G),C!==null&&_e.render(x.state.shadowsArray,ee,G);const Y=new Set;return L.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const ge=q.material;if(ge)if(Array.isArray(ge))for(let we=0;we<ge.length;we++){const Ie=ge[we];eo(Ie,ee,G,q),Y.add(Ie)}else eo(ge,ee,G,q),Y.add(ge)}),x=_.pop(),C!==null&&C.renderEnd(),Y},this.compileAsync=function(L,G,ee=null){const Y=this.compile(L,G,ee);return new Promise(q=>{function ge(){if(Y.forEach(function(we){const Ie=$.get(we).currentProgram;(Ie===void 0||Ie.isReady())&&Y.delete(we)}),Y.size===0){q(L);return}setTimeout(ge,10)}Ge.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let is=null;function eh(L){is&&is(L)}function to(){Pi.stop()}function io(){Pi.start()}const Pi=new Ac;Pi.setAnimationLoop(eh),typeof self<"u"&&Pi.setContext(self),this.setAnimationLoop=function(L){is=L,Re.setAnimationLoop(L),L===null?Pi.stop():Pi.start()},Re.addEventListener("sessionstart",to),Re.addEventListener("sessionend",io),this.render=function(L,G){if(G!==void 0&&G.isCamera!==!0){et("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;C!==null&&C.renderStart(L,G);const ee=Re.enabled===!0&&Re.isPresenting===!0,Y=M!==null&&(F===null||ee)&&M.begin(T,F);if(L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),Re.enabled===!0&&Re.isPresenting===!0&&(M===null||M.isCompositing()===!1)&&(Re.cameraAutoUpdate===!0&&Re.updateCamera(G),G=Re.getCamera()),L.isScene===!0&&L.onBeforeRender(T,L,G,F),x=de.get(L,_.length),x.init(G),x.state.textureUnits=te.getTextureUnits(),_.push(x),H.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),Xe.setFromProjectionMatrix(H,ri,G.reversedDepth),ct=this.localClippingEnabled,Ne=fe.init(this.clippingPlanes,ct),g=J.get(L,w.length),g.init(),w.push(g),Re.enabled===!0&&Re.isPresenting===!0){const ge=T.xr.getDepthSensingMesh();ge!==null&&rs(ge,G,-1/0,T.sortObjects)}rs(L,G,0,T.sortObjects),g.finish(),C!==null&&C.updateLights(x.state.lightsArray),T.sortObjects===!0&&g.sort(ne,oe),Oe=Re.enabled===!1||Re.isPresenting===!1||Re.hasDepthSensing()===!1,Oe&&Ce.addToRenderList(g,L),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Ne===!0&&fe.beginShadows();const q=x.state.shadowsArray;if(_e.render(q,L,G),Ne===!0&&fe.endShadows(),(Y&&M.hasRenderPass())===!1){const ge=g.opaque,we=g.transmissive;if(x.setupLights(),G.isArrayCamera){const Ie=G.cameras;if(we.length>0)for(let De=0,Ve=Ie.length;De<Ve;De++){const $e=Ie[De];no(ge,we,L,$e)}Oe&&Ce.render(L);for(let De=0,Ve=Ie.length;De<Ve;De++){const $e=Ie[De];ro(g,L,$e,$e.viewport)}}else we.length>0&&no(ge,we,L,G),Oe&&Ce.render(L),ro(g,L,G)}F!==null&&P===0&&(te.updateMultisampleRenderTarget(F),te.updateRenderTargetMipmap(F)),Y&&M.end(T),L.isScene===!0&&L.onAfterRender(T,L,G),Ae.resetDefaultState(),I=-1,z=null,_.pop(),_.length>0?(x=_[_.length-1],te.setTextureUnits(x.state.textureUnits),Ne===!0&&fe.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,w.pop(),w.length>0?g=w[w.length-1]:g=null,C!==null&&C.renderEnd()};function rs(L,G,ee,Y){if(L.visible===!1)return;if(L.layers.test(G.layers)){if(L.isGroup)ee=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(G);else if(L.isLightProbeGrid)x.pushLightProbeGrid(L);else if(L.isLight)x.pushLight(L),L.castShadow&&x.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||L.intersectsFrustum(Xe)){Y&&ue.setFromMatrixPosition(L.matrixWorld).applyMatrix4(H);const ge=me.update(L),we=L.material;we.visible&&g.push(L,ge,we,ee,ue.z,null,G)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||L.intersectsFrustum(Xe))){const ge=me.update(L),we=L.material;if(Y&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),ue.copy(L.boundingSphere.center)):(ge.boundingSphere===null&&ge.computeBoundingSphere(),ue.copy(ge.boundingSphere.center)),ue.applyMatrix4(L.matrixWorld).applyMatrix4(H)),Array.isArray(we)){const Ie=ge.groups;for(let De=0,Ve=Ie.length;De<Ve;De++){const $e=Ie[De],Qe=we[$e.materialIndex];Qe&&Qe.visible&&g.push(L,ge,Qe,ee,ue.z,$e,G)}}else we.visible&&g.push(L,ge,we,ee,ue.z,null,G)}}const q=L.children;for(let ge=0,we=q.length;ge<we;ge++)rs(q[ge],G,ee,Y)}function ro(L,G,ee,Y){const{opaque:q,transmissive:ge,transparent:we}=L;x.setupLightsView(ee),Ne===!0&&fe.setGlobalState(T.clippingPlanes,ee),Y&&E.viewport(W.copy(Y)),q.length>0&&Yr(q,G,ee),ge.length>0&&Yr(ge,G,ee),we.length>0&&Yr(we,G,ee),E.buffers.depth.setTest(!0),E.buffers.depth.setMask(!0),E.buffers.color.setMask(!0),E.setPolygonOffset(!1)}function no(L,G,ee,Y){if((ee.isScene===!0?ee.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[Y.id]===void 0){const Qe=Ge.has("EXT_color_buffer_half_float")||Ge.has("EXT_color_buffer_float");x.state.transmissionRenderTarget[Y.id]=new Ht(1,1,{generateMipmaps:!0,type:Qe?ai:Ut,minFilter:zi,samples:Math.max(4,O.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ye.workingColorSpace})}const q=x.state.transmissionRenderTarget[Y.id],ge=Y.viewport||W;q.setSize(ge.z*T.transmissionResolutionScale,ge.w*T.transmissionResolutionScale);const we=T.getRenderTarget(),Ie=T.getActiveCubeFace(),De=T.getActiveMipmapLevel();T.setRenderTarget(q),T.getClearColor(Le),Me=T.getClearAlpha(),Me<1&&T.setClearColor(16777215,.5),T.clear(),Oe&&Ce.render(ee);const Ve=T.toneMapping;T.toneMapping=ni;const $e=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),x.setupLightsView(Y),Ne===!0&&fe.setGlobalState(T.clippingPlanes,Y),Yr(L,ee,Y),te.updateMultisampleRenderTarget(q),te.updateRenderTargetMipmap(q),Ge.has("WEBGL_multisampled_render_to_texture")===!1){let Qe=!1;for(let Fe=0,nt=G.length;Fe<nt;Fe++){const mt=G[Fe],{object:ot,geometry:lt,material:ut,group:Ue}=mt;if(ut.side===fi&&ot.layers.test(Y.layers)){const Rt=ut.side;ut.side=Pt,ut.needsUpdate=!0,so(ot,ee,Y,lt,ut,Ue),ut.side=Rt,ut.needsUpdate=!0,Qe=!0}}Qe===!0&&(te.updateMultisampleRenderTarget(q),te.updateRenderTargetMipmap(q))}T.setRenderTarget(we,Ie,De),T.setClearColor(Le,Me),$e!==void 0&&(Y.viewport=$e),T.toneMapping=Ve}function Yr(L,G,ee){const Y=G.isScene===!0?G.overrideMaterial:null;for(let q=0,ge=L.length;q<ge;q++){const we=L[q],{object:Ie,geometry:De,group:Ve}=we;let $e=we.material;$e.allowOverride===!0&&Y!==null&&($e=Y),Ie.layers.test(ee.layers)&&so(Ie,G,ee,De,$e,Ve)}}function so(L,G,ee,Y,q,ge){C!==null&&q.isNodeMaterial&&C.setObject(L,q),L.onBeforeRender(T,G,ee,Y,q,ge),L.modelViewMatrix.multiplyMatrices(ee.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),q.onBeforeRender(T,G,ee,Y,L,ge),q.transparent===!0&&q.side===fi&&q.forceSinglePass===!1?(q.side=Pt,q.needsUpdate=!0,T.renderBufferDirect(ee,G,Y,q,L,ge),q.side=Ci,q.needsUpdate=!0,T.renderBufferDirect(ee,G,Y,q,L,ge),q.side=fi):T.renderBufferDirect(ee,G,Y,q,L,ge),L.onAfterRender(T,G,ee,Y,q,ge)}function Zr(L,G,ee){G.isScene!==!0&&(G=ye);const Y=$.get(L),q=x.state.lights,ge=x.state.shadowsArray,we=q.state.version,Ie=pe.getParameters(L,q.state,ge,G,ee,x.state.lightProbeGridArray),De=pe.getProgramCacheKey(Ie);let Ve=Y.programs;Y.environment=L.isMeshStandardMaterial||L.isMeshLambertMaterial||L.isMeshPhongMaterial?G.environment:null,Y.fog=G.fog;const $e=L.isMeshStandardMaterial||L.isMeshLambertMaterial&&!L.envMap||L.isMeshPhongMaterial&&!L.envMap;Y.envMap=ve.get(L.envMap||Y.environment,$e),Y.envMapRotation=Y.environment!==null&&L.envMap===null?G.environmentRotation:L.envMapRotation,Ve===void 0&&(L.addEventListener("dispose",$t),Ve=new Map,Y.programs=Ve);let Qe=Ve.get(De);if(Qe!==void 0){if(Y.currentProgram===Qe&&Y.lightsStateVersion===we)return oo(L,Ie),Qe}else Ie.uniforms=pe.getUniforms(L),C!==null&&L.isNodeMaterial&&C.build(L,ee,Ie),L.onBeforeCompile(Ie,T),Qe=pe.acquireProgram(Ie,De),Ve.set(De,Qe),Y.uniforms=Ie.uniforms;const Fe=Y.uniforms;return(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(Fe.clippingPlanes=fe.uniform),oo(L,Ie),Y.needsLights=nh(L),Y.lightsStateVersion=we,Y.needsLights&&(Fe.ambientLightColor.value=q.state.ambient,Fe.lightProbe.value=q.state.probe,Fe.sunLights.value=q.state.sun,Fe.sunLightShadows.value=q.state.sunShadow,Fe.directionalLights.value=q.state.directional,Fe.directionalLightShadows.value=q.state.directionalShadow,Fe.spotLights.value=q.state.spot,Fe.spotLightShadows.value=q.state.spotShadow,Fe.rectAreaLights.value=q.state.rectArea,Fe.ltc_1.value=q.state.rectAreaLTC1,Fe.ltc_2.value=q.state.rectAreaLTC2,Fe.pointLights.value=q.state.point,Fe.pointLightShadows.value=q.state.pointShadow,Fe.hemisphereLights.value=q.state.hemi,Fe.sunShadowMatrix.value=q.state.sunShadowMatrix,Fe.sunShadowCascade.value=q.state.sunShadowCascade,Fe.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Fe.spotLightMatrix.value=q.state.spotLightMatrix,Fe.spotLightMap.value=q.state.spotLightMap,Fe.pointShadowMatrix.value=q.state.pointShadowMatrix),Y.lightProbeGrid=x.state.lightProbeGridArray.length>0,Y.currentProgram=Qe,Y.uniformsList=null,Qe}function ao(L){if(L.uniformsList===null){const G=L.currentProgram.getUniforms();L.uniformsList=On.seqWithValue(G.seq,L.uniforms)}return L.uniformsList}function oo(L,G){const ee=$.get(L);ee.outputColorSpace=G.outputColorSpace,ee.batching=G.batching,ee.batchingColor=G.batchingColor,ee.instancing=G.instancing,ee.instancingColor=G.instancingColor,ee.instancingMorph=G.instancingMorph,ee.skinning=G.skinning,ee.morphTargets=G.morphTargets,ee.morphNormals=G.morphNormals,ee.morphColors=G.morphColors,ee.morphTargetsCount=G.morphTargetsCount,ee.numClippingPlanes=G.numClippingPlanes,ee.numIntersection=G.numClipIntersection,ee.vertexAlphas=G.vertexAlphas,ee.vertexTangents=G.vertexTangents,ee.toneMapping=G.toneMapping}function th(L,G){if(L.length===0)return null;if(L.length===1)return L[0].texture!==null?L[0]:null;b.setFromMatrixPosition(G.matrixWorld);for(let ee=0,Y=L.length;ee<Y;ee++){const q=L[ee];if(q.texture!==null&&q.boundingBox.containsPoint(b))return q}return null}function ih(L,G,ee,Y,q){G.isScene!==!0&&(G=ye),te.resetTextureUnits();const ge=G.fog,we=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?G.environment:null,Ie=F===null?T.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:Ye.workingColorSpace,De=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,Ve=ve.get(Y.envMap||we,De),$e=Y.vertexColors===!0&&!!ee.attributes.color&&ee.attributes.color.itemSize===4,Qe=!!ee.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Fe=!!ee.morphAttributes.position,nt=!!ee.morphAttributes.normal,mt=!!ee.morphAttributes.color;let ot=ni;Y.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(ot=T.toneMapping);const lt=ee.morphAttributes.position||ee.morphAttributes.normal||ee.morphAttributes.color,ut=lt!==void 0?lt.length:0,Ue=$.get(Y),Rt=x.state.lights;if(Ne===!0&&(ct===!0||L!==z)){const at=L===z&&Y.id===I;fe.setState(Y,L,at)}let Ii=!1;Y.version===Ue.__version?(Ue.needsLights&&Ue.lightsStateVersion!==Rt.state.version||Ue.outputColorSpace!==Ie||q.isBatchedMesh&&Ue.batching===!1||!q.isBatchedMesh&&Ue.batching===!0||q.isBatchedMesh&&Ue.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Ue.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Ue.instancing===!1||!q.isInstancedMesh&&Ue.instancing===!0||q.isSkinnedMesh&&Ue.skinning===!1||!q.isSkinnedMesh&&Ue.skinning===!0||q.isInstancedMesh&&Ue.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Ue.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Ue.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Ue.instancingMorph===!1&&q.morphTexture!==null||Ue.envMap!==Ve||Y.fog===!0&&Ue.fog!==ge||Ue.numClippingPlanes!==void 0&&(Ue.numClippingPlanes!==fe.numPlanes||Ue.numIntersection!==fe.numIntersection)||Ue.vertexAlphas!==$e||Ue.vertexTangents!==Qe||Ue.morphTargets!==Fe||Ue.morphNormals!==nt||Ue.morphColors!==mt||Ue.toneMapping!==ot||Ue.morphTargetsCount!==ut||!!Ue.lightProbeGrid!=x.state.lightProbeGridArray.length>0)&&(Ii=!0):(Ii=!0,Ue.__version=Y.version);let kt=Ue.currentProgram;Ii===!0&&(kt=Zr(Y,G,q),C&&Y.isNodeMaterial&&C.onUpdateProgram(Y,kt,Ue));let Jt=!1,bi=!1,Ki=!1;const st=kt.getUniforms(),dt=Ue.uniforms;if(E.useProgram(kt.program)&&(Jt=!0,bi=!0,Ki=!0),Y.id!==I&&(I=Y.id,bi=!0),Ue.needsLights){const at=th(x.state.lightProbeGridArray,q);Ue.lightProbeGrid!==at&&(Ue.lightProbeGrid=at,bi=!0)}if(Jt||z!==L){E.buffers.depth.getReversed()&&L.reversedDepth!==!0&&(L._reversedDepth=!0,L.updateProjectionMatrix()),st.setValue(B,"projectionMatrix",L.projectionMatrix),st.setValue(B,"viewMatrix",L.matrixWorldInverse);const at=st.map.cameraPosition;at!==void 0&&at.setValue(B,ie.setFromMatrixPosition(L.matrixWorld)),O.logarithmicDepthBuffer&&st.setValue(B,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&st.setValue(B,"isOrthographic",L.isOrthographicCamera===!0),z!==L&&(z=L,bi=!0,Ki=!0)}if(Ue.needsLights&&(Rt.state.sunShadowMap.length>0&&st.setValue(B,"sunShadowMap",Rt.state.sunShadowMap,te),Rt.state.directionalShadowMap.length>0&&st.setValue(B,"directionalShadowMap",Rt.state.directionalShadowMap,te),Rt.state.spotShadowMap.length>0&&st.setValue(B,"spotShadowMap",Rt.state.spotShadowMap,te),Rt.state.pointShadowMap.length>0&&st.setValue(B,"pointShadowMap",Rt.state.pointShadowMap,te)),q.isSkinnedMesh){st.setOptional(B,q,"bindMatrix"),st.setOptional(B,q,"bindMatrixInverse");const at=q.skeleton;at&&(at.boneTexture===null&&at.computeBoneTexture(),st.setValue(B,"boneTexture",at.boneTexture,te))}q.isBatchedMesh&&(st.setOptional(B,q,"batchingTexture"),st.setValue(B,"batchingTexture",q._matricesTexture,te),st.setOptional(B,q,"batchingIdTexture"),st.setValue(B,"batchingIdTexture",q._indirectTexture,te),st.setOptional(B,q,"batchingColorTexture"),q._colorsTexture!==null&&st.setValue(B,"batchingColorTexture",q._colorsTexture,te));const Si=ee.morphAttributes;if((Si.position!==void 0||Si.normal!==void 0||Si.color!==void 0)&&V.update(q,ee,kt),(bi||Ue.receiveShadow!==q.receiveShadow)&&(Ue.receiveShadow=q.receiveShadow,st.setValue(B,"receiveShadow",q.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&G.environment!==null&&(dt.envMapIntensity.value=G.environmentIntensity),dt.dfgLUT!==void 0&&(dt.dfgLUT.value=Kg()),bi){if(st.setValue(B,"toneMappingExposure",T.toneMappingExposure),Ue.needsLights&&rh(dt,Ki),ge&&Y.fog===!0&&Pe.refreshFogUniforms(dt,ge),Pe.refreshMaterialUniforms(dt,Y,Z,Q,x.state.transmissionRenderTarget[L.id]),Ue.needsLights&&Ue.lightProbeGrid){const at=Ue.lightProbeGrid;dt.probesSH.value=at.texture,dt.probesMin.value.copy(at.boundingBox.min),dt.probesMax.value.copy(at.boundingBox.max),dt.probesResolution.value.copy(at.resolution)}On.upload(B,ao(Ue),dt,te)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(On.upload(B,ao(Ue),dt,te),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&st.setValue(B,"center",q.center),st.setValue(B,"modelViewMatrix",q.modelViewMatrix),st.setValue(B,"normalMatrix",q.normalMatrix),st.setValue(B,"modelMatrix",q.matrixWorld),Y.uniformsGroups!==void 0){const at=Y.uniformsGroups;for(let Sr=0,qi=at.length;Sr<qi;Sr++){const co=at[Sr];le.update(co,kt),le.bind(co,kt)}}return kt}function rh(L,G){L.ambientLightColor.needsUpdate=G,L.lightProbe.needsUpdate=G,L.sunLights.needsUpdate=G,L.sunLightShadows.needsUpdate=G,L.directionalLights.needsUpdate=G,L.directionalLightShadows.needsUpdate=G,L.pointLights.needsUpdate=G,L.pointLightShadows.needsUpdate=G,L.spotLights.needsUpdate=G,L.spotLightShadows.needsUpdate=G,L.rectAreaLights.needsUpdate=G,L.hemisphereLights.needsUpdate=G}function nh(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(L,G,ee){const Y=$.get(L);Y.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),$.get(L.texture).__webglTexture=G,$.get(L.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:ee,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,G){const ee=$.get(L);ee.__webglFramebuffer=G,ee.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(L,G=0,ee=0){F=L,k=G,P=ee;let Y=null,q=!1,ge=!1;if(L){const we=$.get(L);if(we.__useDefaultFramebuffer!==void 0){E.bindFramebuffer(B.FRAMEBUFFER,we.__webglFramebuffer),W.copy(L.viewport),ae.copy(L.scissor),he=L.scissorTest,E.viewport(W),E.scissor(ae),E.setScissorTest(he),I=-1;return}else if(we.__webglFramebuffer===void 0)te.setupRenderTarget(L);else if(we.__hasExternalTextures)te.rebindTextures(L,$.get(L.texture).__webglTexture,$.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){const Ve=L.depthTexture;if(we.__boundDepthTexture!==Ve){if(Ve!==null&&$.has(Ve)&&(L.width!==Ve.image.width||L.height!==Ve.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");te.setupDepthRenderbuffer(L)}}const Ie=L.texture;(Ie.isData3DTexture||Ie.isDataArrayTexture||Ie.isCompressedArrayTexture)&&(ge=!0);const De=$.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(De[G])?Y=De[G][ee]:Y=De[G],q=!0):L.samples>0&&te.useMultisampledRTT(L)===!1?Y=$.get(L).__webglMultisampledFramebuffer:Array.isArray(De)?Y=De[ee]:Y=De,W.copy(L.viewport),ae.copy(L.scissor),he=L.scissorTest}else W.copy(re).multiplyScalar(Z).floor(),ae.copy(xe).multiplyScalar(Z).floor(),he=je;if(ee!==0&&(Y=D),E.bindFramebuffer(B.FRAMEBUFFER,Y)&&E.drawBuffers(L,Y),E.viewport(W),E.scissor(ae),E.setScissorTest(he),q){const we=$.get(L.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+G,we.__webglTexture,ee)}else if(ge){const we=G;for(let Ie=0;Ie<L.textures.length;Ie++){const De=$.get(L.textures[Ie]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Ie,De.__webglTexture,ee,we)}}else if(L!==null&&ee!==0){const we=$.get(L.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,we.__webglTexture,ee)}I=-1};function lo(L){const G=$.get(L);return(G.__readFormat!==L.format||G.__readType!==L.type)&&(G.__readFormat=L.format,G.__readType=L.type,G.__formatReadable=O.textureFormatReadable(L.format),G.__typeReadable=O.textureTypeReadable(L.type)),G}this.readRenderTargetPixels=function(L,G,ee,Y,q,ge,we,Ie=0){if(!(L&&L.isWebGLRenderTarget)){et("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=$.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&we!==void 0&&(De=De[we]),De){E.bindFramebuffer(B.FRAMEBUFFER,De);try{const Ve=L.textures[Ie],$e=Ve.format,Qe=Ve.type;L.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Ie);const Fe=lo(Ve);if(Fe.__formatReadable===!1){et("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Fe.__typeReadable===!1){et("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=L.width-Y&&ee>=0&&ee<=L.height-q&&B.readPixels(G,ee,Y,q,Te.convert($e),Te.convert(Qe),ge)}finally{const Ve=F!==null?$.get(F).__webglFramebuffer:null;E.bindFramebuffer(B.FRAMEBUFFER,Ve)}}},this.readRenderTargetPixelsAsync=async function(L,G,ee,Y,q,ge,we,Ie=0){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let De=$.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&we!==void 0&&(De=De[we]),De)if(G>=0&&G<=L.width-Y&&ee>=0&&ee<=L.height-q){E.bindFramebuffer(B.FRAMEBUFFER,De);const Ve=L.textures[Ie],$e=Ve.format,Qe=Ve.type;L.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Ie);const Fe=lo(Ve);if(Fe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Fe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const nt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,nt),B.bufferData(B.PIXEL_PACK_BUFFER,ge.byteLength,B.STREAM_READ),B.readPixels(G,ee,Y,q,Te.convert($e),Te.convert(Qe),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);const mt=F!==null?$.get(F).__webglFramebuffer:null;E.bindFramebuffer(B.FRAMEBUFFER,mt);const ot=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Gh(B,ot,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,nt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,ge),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(nt),B.deleteSync(ot),ge}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(L,G=null,ee=0){const Y=Math.pow(2,-ee),q=Math.floor(L.image.width*Y),ge=Math.floor(L.image.height*Y),we=G!==null?G.x:0,Ie=G!==null?G.y:0;te.setTexture2D(L,0),B.copyTexSubImage2D(B.TEXTURE_2D,ee,0,0,we,Ie,q,ge),E.unbindTexture()},this.copyTextureToTexture=function(L,G,ee=null,Y=null,q=0,ge=0){let we,Ie,De,Ve,$e,Qe,Fe,nt,mt;const ot=L.isCompressedTexture?L.mipmaps[ge]:L.image;if(ee!==null)we=ee.max.x-ee.min.x,Ie=ee.max.y-ee.min.y,De=ee.isBox3?ee.max.z-ee.min.z:1,Ve=ee.min.x,$e=ee.min.y,Qe=ee.isBox3?ee.min.z:0;else{const dt=Math.pow(2,-q);we=Math.floor(ot.width*dt),Ie=Math.floor(ot.height*dt),L.isDataArrayTexture?De=ot.depth:L.isData3DTexture?De=Math.floor(ot.depth*dt):De=1,Ve=0,$e=0,Qe=0}Y!==null?(Fe=Y.x,nt=Y.y,mt=Y.z):(Fe=0,nt=0,mt=0);const lt=Te.convert(G.format),ut=Te.convert(G.type);let Ue;G.isData3DTexture?(te.setTexture3D(G,0),Ue=B.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(te.setTexture2DArray(G,0),Ue=B.TEXTURE_2D_ARRAY):(te.setTexture2D(G,0),Ue=B.TEXTURE_2D),E.activeTexture(B.TEXTURE0),E.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,G.flipY),E.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),E.pixelStorei(B.UNPACK_ALIGNMENT,G.unpackAlignment);const Rt=E.getParameter(B.UNPACK_ROW_LENGTH),Ii=E.getParameter(B.UNPACK_IMAGE_HEIGHT),kt=E.getParameter(B.UNPACK_SKIP_PIXELS),Jt=E.getParameter(B.UNPACK_SKIP_ROWS),bi=E.getParameter(B.UNPACK_SKIP_IMAGES);E.pixelStorei(B.UNPACK_ROW_LENGTH,ot.width),E.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ot.height),E.pixelStorei(B.UNPACK_SKIP_PIXELS,Ve),E.pixelStorei(B.UNPACK_SKIP_ROWS,$e),E.pixelStorei(B.UNPACK_SKIP_IMAGES,Qe);const Ki=L.isDataArrayTexture||L.isData3DTexture,st=G.isDataArrayTexture||G.isData3DTexture;if(L.isDepthTexture){const dt=$.get(L),Si=$.get(G),at=$.get(dt.__renderTarget),Sr=$.get(Si.__renderTarget);E.bindFramebuffer(B.READ_FRAMEBUFFER,at.__webglFramebuffer),E.bindFramebuffer(B.DRAW_FRAMEBUFFER,Sr.__webglFramebuffer);for(let qi=0;qi<De;qi++)Ki&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,$.get(L).__webglTexture,q,Qe+qi),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,$.get(G).__webglTexture,ge,mt+qi)),B.blitFramebuffer(Ve,$e,we,Ie,Fe,nt,we,Ie,B.DEPTH_BUFFER_BIT,B.NEAREST);E.bindFramebuffer(B.READ_FRAMEBUFFER,null),E.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(q!==0||L.isRenderTargetTexture||$.has(L)){const dt=$.get(L),Si=$.get(G);E.bindFramebuffer(B.READ_FRAMEBUFFER,N),E.bindFramebuffer(B.DRAW_FRAMEBUFFER,U);for(let at=0;at<De;at++)Ki?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,dt.__webglTexture,q,Qe+at):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,dt.__webglTexture,q),st?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Si.__webglTexture,ge,mt+at):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Si.__webglTexture,ge),q!==0?B.blitFramebuffer(Ve,$e,we,Ie,Fe,nt,we,Ie,B.COLOR_BUFFER_BIT,B.NEAREST):st?B.copyTexSubImage3D(Ue,ge,Fe,nt,mt+at,Ve,$e,we,Ie):B.copyTexSubImage2D(Ue,ge,Fe,nt,Ve,$e,we,Ie);E.bindFramebuffer(B.READ_FRAMEBUFFER,null),E.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else st?L.isDataTexture||L.isData3DTexture?B.texSubImage3D(Ue,ge,Fe,nt,mt,we,Ie,De,lt,ut,ot.data):G.isCompressedArrayTexture?B.compressedTexSubImage3D(Ue,ge,Fe,nt,mt,we,Ie,De,lt,ot.data):B.texSubImage3D(Ue,ge,Fe,nt,mt,we,Ie,De,lt,ut,ot):L.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,ge,Fe,nt,we,Ie,lt,ut,ot.data):L.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,ge,Fe,nt,ot.width,ot.height,lt,ot.data):B.texSubImage2D(B.TEXTURE_2D,ge,Fe,nt,we,Ie,lt,ut,ot);E.pixelStorei(B.UNPACK_ROW_LENGTH,Rt),E.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ii),E.pixelStorei(B.UNPACK_SKIP_PIXELS,kt),E.pixelStorei(B.UNPACK_SKIP_ROWS,Jt),E.pixelStorei(B.UNPACK_SKIP_IMAGES,bi),ge===0&&G.generateMipmaps&&B.generateMipmap(Ue),E.unbindTexture()},this.initRenderTarget=function(L){$.get(L).__webglFramebuffer===void 0&&te.setupRenderTarget(L)},this.initTexture=function(L){L.isCubeTexture?te.setTextureCube(L,0):L.isData3DTexture?te.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?te.setTexture2DArray(L,0):te.setTexture2D(L,0),E.unbindTexture()},this.resetState=function(){k=0,P=0,F=null,E.reset(),Ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ye._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ye._getUnpackColorSpace()}}class Yg extends yr{constructor(e){super(e)}load(e,t,r,n){const s=this,a=this.path===""?ju.extractUrlBase(e):this.path,o=new Mc(this.manager);o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(e,function(c){try{t(s.parse(c,a))}catch(l){n?n(l):console.error(l),s.manager.itemError(e)}},r,n)}setMaterialOptions(e){return this.materialOptions=e,this}parse(e,t){const r=e.split(`
`);let n={};const s=/\s+/,a={};for(let c=0;c<r.length;c++){let l=r[c];if(l=l.trim(),l.length===0||l.charAt(0)==="#")continue;const h=l.indexOf(" ");let m=h>=0?l.substring(0,h):l;m=m.toLowerCase();let p=h>=0?l.substring(h+1):"";if(p=p.trim(),m==="newmtl")n={name:p},a[p]=n;else if(m==="ka"||m==="kd"||m==="ks"||m==="ke"){const v=p.split(s,3);n[m]=[parseFloat(v[0]),parseFloat(v[1]),parseFloat(v[2])]}else n[m]=p}const o=new Zg(this.resourcePath||t,this.materialOptions);return o.setCrossOrigin(this.crossOrigin),o.setManager(this.manager),o.setMaterials(a),o}}class Zg{constructor(e="",t={}){this.baseUrl=e,this.options=t,this.materialsInfo={},this.materials={},this.materialsArray=[],this.nameLookup={},this.crossOrigin="anonymous",this.side=this.options.side!==void 0?this.options.side:Ci,this.wrap=this.options.wrap!==void 0?this.options.wrap:Fn}setCrossOrigin(e){return this.crossOrigin=e,this}setManager(e){this.manager=e}setMaterials(e){this.materialsInfo=this.convert(e),this.materials={},this.materialsArray=[],this.nameLookup={}}convert(e){if(!this.options)return e;const t={};for(const r in e){const n=e[r],s={};t[r]=s;for(const a in n){let o=!0,c=n[a];const l=a.toLowerCase();switch(l){case"kd":case"ka":case"ks":this.options&&this.options.normalizeRGB&&(c=[c[0]/255,c[1]/255,c[2]/255]),this.options&&this.options.ignoreZeroRGBs&&c[0]===0&&c[1]===0&&c[2]===0&&(o=!1);break}o&&(s[l]=c)}}return t}preload(){for(const e in this.materialsInfo)this.create(e)}getIndex(e){return this.nameLookup[e]}getAsArray(){let e=0;for(const t in this.materialsInfo)this.materialsArray[e]=this.create(t),this.nameLookup[t]=e,e++;return this.materialsArray}create(e){return this.materials[e]===void 0&&this.createMaterial_(e),this.materials[e]}createMaterial_(e){const t=this,r=this.materialsInfo[e],n={name:e,side:this.side};function s(o,c){return typeof c!="string"||c===""?"":/^https?:\/\//i.test(c)?c:o+c}function a(o,c){if(n[o])return;const l=t.getTextureParams(c,n),h=t.loadTexture(s(t.baseUrl,l.url));h.repeat.copy(l.scale),h.offset.copy(l.offset),h.wrapS=t.wrap,h.wrapT=t.wrap,(o==="map"||o==="emissiveMap")&&(h.colorSpace=St),n[o]=h}for(const o in r){const c=r[o];let l;if(c!=="")switch(o.toLowerCase()){case"kd":n.color=Ye.colorSpaceToWorking(new We().fromArray(c),St);break;case"ks":n.specular=Ye.colorSpaceToWorking(new We().fromArray(c),St);break;case"ke":n.emissive=Ye.colorSpaceToWorking(new We().fromArray(c),St);break;case"map_kd":a("map",c);break;case"map_ks":a("specularMap",c);break;case"map_ke":a("emissiveMap",c);break;case"norm":a("normalMap",c);break;case"map_bump":case"bump":a("bumpMap",c);break;case"disp":a("displacementMap",c);break;case"map_d":a("alphaMap",c),n.transparent=!0;break;case"ns":n.shininess=parseFloat(c);break;case"d":l=parseFloat(c),l<1&&(n.opacity=l,n.transparent=!0);break;case"tr":l=parseFloat(c),this.options&&this.options.invertTrProperty&&(l=1-l),l>0&&(n.opacity=1-l,n.transparent=!0);break}}return this.materials[e]=new Za(n),this.materials[e]}getTextureParams(e,t){const r={scale:new Je(1,1),offset:new Je(0,0)},n=e.split(/\s+/);let s;return s=n.indexOf("-bm"),s>=0&&(t.bumpScale=parseFloat(n[s+1]),n.splice(s,2)),s=n.indexOf("-mm"),s>=0&&(t.displacementBias=parseFloat(n[s+1]),t.displacementScale=parseFloat(n[s+2]),n.splice(s,3)),s=n.indexOf("-s"),s>=0&&(r.scale.set(parseFloat(n[s+1]),parseFloat(n[s+2])),n.splice(s,4)),s=n.indexOf("-o"),s>=0&&(r.offset.set(parseFloat(n[s+1]),parseFloat(n[s+2])),n.splice(s,4)),r.url=n.join(" ").trim(),r}loadTexture(e,t,r,n,s){const a=this.manager!==void 0?this.manager:Sc;let o=a.getHandler(e);o===null&&(o=new zu(a)),o.setCrossOrigin&&o.setCrossOrigin(this.crossOrigin);const c=o.load(e,r,n,s);return t!==void 0&&(c.mapping=t),c}}const $g=/^[og]\s*(.+)?/,Jg=/^mtllib /,Qg=/^usemtl /,ev=/^usemap /,vl=/\s+/,_l=new X,Fs=new X,yl=new X,xl=new X,zt=new X,En=new We;function tv(){const i={objects:[],object:{},vertices:[],normals:[],colors:[],uvs:[],materials:{},materialLibraries:[],startObject:function(e,t){if(this.object&&this.object.fromDeclaration===!1){this.object.name=e,this.object.fromDeclaration=t!==!1;return}const r=this.object&&typeof this.object.currentMaterial=="function"?this.object.currentMaterial():void 0;if(this.object&&typeof this.object._finalize=="function"&&this.object._finalize(!0),this.object={name:e||"",fromDeclaration:t!==!1,geometry:{vertices:[],normals:[],colors:[],uvs:[],hasUVIndices:!1},materials:[],smooth:!0,startMaterial:function(n,s){const a=this._finalize(!1);a&&(a.inherited||a.groupCount<=0)&&this.materials.splice(a.index,1);const o={index:this.materials.length,name:n||"",mtllib:Array.isArray(s)&&s.length>0?s[s.length-1]:"",smooth:a!==void 0?a.smooth:this.smooth,groupStart:a!==void 0?a.groupEnd:0,groupEnd:-1,groupCount:-1,inherited:!1,clone:function(c){const l={index:typeof c=="number"?c:this.index,name:this.name,mtllib:this.mtllib,smooth:this.smooth,groupStart:0,groupEnd:-1,groupCount:-1,inherited:!1};return l.clone=this.clone.bind(l),l}};return this.materials.push(o),o},currentMaterial:function(){if(this.materials.length>0)return this.materials[this.materials.length-1]},_finalize:function(n){const s=this.currentMaterial();if(s&&s.groupEnd===-1&&(s.groupEnd=this.geometry.vertices.length/3,s.groupCount=s.groupEnd-s.groupStart,s.inherited=!1),n&&this.materials.length>1)for(let a=this.materials.length-1;a>=0;a--)this.materials[a].groupCount<=0&&this.materials.splice(a,1);return n&&this.materials.length===0&&this.materials.push({name:"",smooth:this.smooth}),s}},r&&r.name&&typeof r.clone=="function"){const n=r.clone(0);n.inherited=!0,this.object.materials.push(n)}this.objects.push(this.object)},finalize:function(){this.object&&typeof this.object._finalize=="function"&&this.object._finalize(!0)},parseVertexIndex:function(e,t){const r=parseInt(e,10);return(r>=0?r-1:r+t/3)*3},parseNormalIndex:function(e,t){const r=parseInt(e,10);return(r>=0?r-1:r+t/3)*3},parseUVIndex:function(e,t){const r=parseInt(e,10);return(r>=0?r-1:r+t/2)*2},addVertex:function(e,t,r){const n=this.vertices,s=this.object.geometry.vertices;s.push(n[e+0],n[e+1],n[e+2]),s.push(n[t+0],n[t+1],n[t+2]),s.push(n[r+0],n[r+1],n[r+2])},addVertexPoint:function(e){const t=this.vertices;this.object.geometry.vertices.push(t[e+0],t[e+1],t[e+2])},addVertexLine:function(e){const t=this.vertices;this.object.geometry.vertices.push(t[e+0],t[e+1],t[e+2])},addNormal:function(e,t,r){const n=this.normals,s=this.object.geometry.normals;s.push(n[e+0],n[e+1],n[e+2]),s.push(n[t+0],n[t+1],n[t+2]),s.push(n[r+0],n[r+1],n[r+2])},addFaceNormal:function(e,t,r){const n=this.vertices,s=this.object.geometry.normals;_l.fromArray(n,e),Fs.fromArray(n,t),yl.fromArray(n,r),zt.subVectors(yl,Fs),xl.subVectors(_l,Fs),zt.cross(xl),zt.normalize(),s.push(zt.x,zt.y,zt.z),s.push(zt.x,zt.y,zt.z),s.push(zt.x,zt.y,zt.z)},addColor:function(e,t,r){const n=this.colors,s=this.object.geometry.colors;n[e]!==void 0&&s.push(n[e+0],n[e+1],n[e+2]),n[t]!==void 0&&s.push(n[t+0],n[t+1],n[t+2]),n[r]!==void 0&&s.push(n[r+0],n[r+1],n[r+2])},addUV:function(e,t,r){const n=this.uvs,s=this.object.geometry.uvs;s.push(n[e+0],n[e+1]),s.push(n[t+0],n[t+1]),s.push(n[r+0],n[r+1])},addDefaultUV:function(){const e=this.object.geometry.uvs;e.push(0,0),e.push(0,0),e.push(0,0)},addUVLine:function(e){const t=this.uvs;this.object.geometry.uvs.push(t[e+0],t[e+1])},addFace:function(e,t,r,n,s,a,o,c,l){const h=this.vertices.length;let m=this.parseVertexIndex(e,h),p=this.parseVertexIndex(t,h),v=this.parseVertexIndex(r,h);if(this.addVertex(m,p,v),this.addColor(m,p,v),o!==void 0&&o!==""){const y=this.normals.length;m=this.parseNormalIndex(o,y),p=this.parseNormalIndex(c,y),v=this.parseNormalIndex(l,y),this.addNormal(m,p,v)}else this.addFaceNormal(m,p,v);if(n!==void 0&&n!==""){const y=this.uvs.length;m=this.parseUVIndex(n,y),p=this.parseUVIndex(s,y),v=this.parseUVIndex(a,y),this.addUV(m,p,v),this.object.geometry.hasUVIndices=!0}else this.addDefaultUV()},addPointGeometry:function(e){this.object.geometry.type="Points";const t=this.vertices.length;for(let r=0,n=e.length;r<n;r++){const s=this.parseVertexIndex(e[r],t);this.addVertexPoint(s),this.addColor(s)}},addLineGeometry:function(e,t){this.object.geometry.type="Line";const r=this.vertices.length,n=this.uvs.length;for(let s=0,a=e.length;s<a;s++)this.addVertexLine(this.parseVertexIndex(e[s],r));for(let s=0,a=t.length;s<a;s++)this.addUVLine(this.parseUVIndex(t[s],n))}};return i.startObject("",!1),i}class iv extends yr{constructor(e){super(e),this.materials=null}load(e,t,r,n){const s=this,a=new Mc(this.manager);a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(o){try{t(s.parse(o))}catch(c){n?n(c):console.error(c),s.manager.itemError(e)}},r,n)}setMaterials(e){return this.materials=e,this}parse(e){const t=new tv;e.indexOf(`\r
`)!==-1&&(e=e.replace(/\r\n/g,`
`)),e.indexOf(`\\
`)!==-1&&(e=e.replace(/\\\n/g,""));const r=e.split(`
`);let n=[];for(let a=0,o=r.length;a<o;a++){const c=r[a].trimStart();if(c.length===0)continue;const l=c.charAt(0);if(l!=="#")if(l==="v"){const h=c.split(vl);switch(h[0]){case"v":t.vertices.push(parseFloat(h[1]),parseFloat(h[2]),parseFloat(h[3])),h.length>=7?(En.setRGB(parseFloat(h[4]),parseFloat(h[5]),parseFloat(h[6]),St),t.colors.push(En.r,En.g,En.b)):t.colors.push(void 0,void 0,void 0);break;case"vn":t.normals.push(parseFloat(h[1]),parseFloat(h[2]),parseFloat(h[3]));break;case"vt":t.uvs.push(parseFloat(h[1]),parseFloat(h[2]));break}}else if(l==="f"){const h=c.slice(1).trim().split(vl),m=[];for(let v=0,y=h.length;v<y;v++){const f=h[v];if(f.length>0){const u=f.split("/");m.push(u)}}const p=m[0];for(let v=1,y=m.length-1;v<y;v++){const f=m[v],u=m[v+1];t.addFace(p[0],f[0],u[0],p[1],f[1],u[1],p[2],f[2],u[2])}}else if(l==="l"){const h=c.substring(1).trim().split(" ");let m=[];const p=[];if(c.indexOf("/")===-1)m=h;else for(let v=0,y=h.length;v<y;v++){const f=h[v].split("/");f[0]!==""&&m.push(f[0]),f[1]!==""&&p.push(f[1])}t.addLineGeometry(m,p)}else if(l==="p"){const h=c.slice(1).trim().split(" ");t.addPointGeometry(h)}else if((n=$g.exec(c))!==null){const h=(" "+n[0].slice(1).trim()).slice(1);t.startObject(h)}else if(Qg.test(c))t.object.startMaterial(c.substring(7).trim(),t.materialLibraries);else if(Jg.test(c))t.materialLibraries.push(c.substring(7).trim());else if(ev.test(c))console.warn('THREE.OBJLoader: Rendering identifier "usemap" not supported. Textures must be defined in MTL files.');else if(l==="s"){if(n=c.split(" "),n.length>1){const m=n[1].trim().toLowerCase();t.object.smooth=m!=="0"&&m!=="off"}else t.object.smooth=!0;const h=t.object.currentMaterial();h&&(h.smooth=t.object.smooth)}else{if(c==="\0")continue;console.warn('THREE.OBJLoader: Unexpected line: "'+c+'"')}}t.finalize();const s=new Pr;if(s.materialLibraries=[].concat(t.materialLibraries),!(t.objects.length===1&&t.objects[0].geometry.vertices.length===0))for(let a=0,o=t.objects.length;a<o;a++){const c=t.objects[a],l=c.geometry,h=c.materials,m=l.type==="Line",p=l.type==="Points";let v=!1;if(l.vertices.length===0)continue;const y=new It;y.setAttribute("position",new vt(l.vertices,3)),l.normals.length>0&&y.setAttribute("normal",new vt(l.normals,3)),l.colors.length>0&&(v=!0,y.setAttribute("color",new vt(l.colors,3))),l.hasUVIndices===!0&&y.setAttribute("uv",new vt(l.uvs,2));const f=[];for(let d=0,S=h.length;d<S;d++){const A=h[d],b=A.name+"_"+A.smooth+"_"+v;let g=t.materials[b];if(this.materials!==null){if(g=this.materials.create(A.name),m&&g&&!(g instanceof Nn)){const x=new Nn;oi.prototype.copy.call(x,g),x.color.copy(g.color),g=x}else if(p&&g&&!(g instanceof Ir)){const x=new Ir({size:10,sizeAttenuation:!1});oi.prototype.copy.call(x,g),x.color.copy(g.color),x.map=g.map,g=x}}g===void 0&&(m?g=new Nn:p?g=new Ir({size:1,sizeAttenuation:!1}):g=new Za,g.name=A.name,g.flatShading=!A.smooth,g.vertexColors=v,t.materials[b]=g),f.push(g)}let u;if(f.length>1){for(let d=0,S=h.length;d<S;d++){const A=h[d];y.addGroup(A.groupStart,A.groupCount,d)}m?u=new Bo(y,f):p?u=new Ls(y,f):u=new Ft(y,f)}else m?u=new Bo(y,f[0]):p?u=new Ls(y,f[0]):u=new Ft(y,f[0]);u.name=c.name,s.add(u)}else if(t.vertices.length>0){const a=new Ir({size:1,sizeAttenuation:!1}),o=new It;o.setAttribute("position",new vt(t.vertices,3)),t.colors.length>0&&t.colors[0]!==void 0&&(o.setAttribute("color",new vt(t.colors,3)),a.vertexColors=!0);const c=new Ls(o,a);s.add(c)}return s}}class Jn{constructor(e,t,r={}){this.target=e,this.options=r,this.listeners.add(t),r.observeOnly||(this.previousTouchAction=e.style.touchAction,e.style.touchAction="none"),e.addEventListener("pointerdown",this.onPointerDown),e.addEventListener("pointermove",this.onPointerMove),e.addEventListener("pointerup",this.onPointerUp),e.addEventListener("pointercancel",this.onPointerCancel),e.addEventListener("lostpointercapture",this.onLostPointerCapture),r.observeOnly||(e.addEventListener("wheel",this.onWheel,{passive:!1}),e.addEventListener("contextmenu",this.onContextMenu))}target;options;listeners=new Set;pointers=new Map;primaryId;primaryStart;primaryLast;primaryKind="rotate";primaryStarted=!1;gestureStarted=!1;multiPointer=!1;pinchStartDistance=0;pinchStartCenter;pinchLastDistance=0;pinchLastCenter;pinchStarted=!1;pinchFrameId;lastTap=Number.NEGATIVE_INFINITY;lastTapPosition;previousTouchAction;wheelTimer;get viewportHeight(){return this.target.getBoundingClientRect().height}subscribe(e){return this.listeners.add(e),()=>{this.listeners.delete(e)}}onGesture(e){for(const t of this.listeners)t(e)}dispose(){this.previousTouchAction!==void 0&&(this.target.style.touchAction=this.previousTouchAction,this.previousTouchAction=void 0),this.target.removeEventListener("pointerdown",this.onPointerDown),this.target.removeEventListener("pointermove",this.onPointerMove),this.target.removeEventListener("pointerup",this.onPointerUp),this.target.removeEventListener("pointercancel",this.onPointerCancel),this.target.removeEventListener("lostpointercapture",this.onLostPointerCapture),this.target.removeEventListener("wheel",this.onWheel),this.target.removeEventListener("contextmenu",this.onContextMenu),this.wheelTimer!==void 0&&clearTimeout(this.wheelTimer),this.wheelTimer=void 0,this.cancelPinchFrame(),this.pointers.clear(),this.resetPointerState(),this.listeners.clear()}onPointerDown=e=>{if(e.pointerType==="mouse"&&e.button!==0&&e.button!==2)return;const t=this.position(e);if(this.pointers.set(e.pointerId,{...t,pointerType:e.pointerType,button:e.button}),!this.options.observeOnly&&typeof this.target.setPointerCapture=="function"&&this.target.setPointerCapture(e.pointerId),this.pointers.size===1){this.primaryId=e.pointerId,this.primaryStart=t,this.primaryLast=t,this.primaryKind=e.button===2?"pan":"rotate",this.primaryStarted=!1,this.gestureStarted=!1,this.multiPointer=!1;return}this.multiPointer=!0,this.pointers.size===2&&(this.syncPinchAnchor(),this.pinchStarted=!1)};onPointerMove=e=>{if(!this.pointers.has(e.pointerId))return;const t=this.position(e),r=this.pointers.get(e.pointerId);if(this.pointers.set(e.pointerId,{...r,...t}),this.pointers.size>=2){this.schedulePinchFrame();return}if(e.pointerId!==this.primaryId||!this.primaryStart||!this.primaryLast)return;const n=t.x-this.primaryStart.x,s=t.y-this.primaryStart.y;if(!this.primaryStarted&&Math.hypot(n,s)<tt.dragThresholdPx){this.primaryLast=t;return}this.primaryStarted?this.onGesture({kind:this.primaryKind,dx:t.x-this.primaryLast.x,dy:t.y-this.primaryLast.y}):(this.primaryStarted=!0,this.emitStartOnce(),this.onGesture({kind:this.primaryKind,dx:n,dy:s})),this.primaryLast=t};onPointerUp=e=>{this.finishPointer(e,!1)};onPointerCancel=e=>{this.finishPointer(e,!0)};onLostPointerCapture=e=>{this.finishPointer(e,!0)};finishPointer(e,t){const r=this.pointers.get(e.pointerId);if(r)if(this.flushPinchFrame(),this.pointers.delete(e.pointerId),this.pointers.size===0)!t&&!this.multiPointer&&!this.primaryStarted&&r.button!==2&&this.handleTap(r),this.resetPointerState();else if(this.pointers.size===1){const[n,s]=[...this.pointers.entries()][0];this.primaryId=n,this.primaryStart=s,this.primaryLast=s,this.primaryStarted=this.primaryStarted||this.pinchStarted,this.multiPointer=!0,this.pinchStarted=!1}else this.pointers.size===2&&this.syncPinchAnchor()}onWheel=e=>{e.preventDefault(),this.wheelTimer===void 0?this.onGesture({kind:"start"}):clearTimeout(this.wheelTimer),this.wheelTimer=setTimeout(()=>{this.wheelTimer=void 0},tt.doubleTapMs);const t=this.target.getBoundingClientRect();this.onGesture({kind:"zoom",factor:Math.exp(-e.deltaY*tt.wheelZoomStep),cx:e.clientX-t.left,cy:e.clientY-t.top})};onContextMenu=e=>{e.preventDefault()};schedulePinchFrame(){this.pinchFrameId===void 0&&(this.pinchFrameId=requestAnimationFrame(()=>{this.pinchFrameId=void 0,this.moveMultiplePointers()}))}flushPinchFrame(){this.pinchFrameId!==void 0&&(this.cancelPinchFrame(),this.moveMultiplePointers())}cancelPinchFrame(){this.pinchFrameId!==void 0&&(cancelAnimationFrame(this.pinchFrameId),this.pinchFrameId=void 0)}syncPinchAnchor(){const[e,t]=[...this.pointers.values()];this.pinchLastCenter=this.center(e,t),this.pinchLastDistance=this.distance(e,t),this.pinchStartCenter=this.pinchLastCenter,this.pinchStartDistance=this.pinchLastDistance}emitStartOnce(){this.gestureStarted||(this.gestureStarted=!0,this.onGesture({kind:"start"}))}moveMultiplePointers(){if(this.pointers.size<2)return;const[e,t]=[...this.pointers.values()].slice(0,2),r=this.center(e,t),n=this.distance(e,t),s=this.pinchStarted?this.pinchLastCenter:this.pinchStartCenter,a=this.pinchStarted?this.pinchLastDistance:this.pinchStartDistance,o=s?{dx:r.x-s.x,dy:r.y-s.y}:{dx:0,dy:0},c=Math.abs(n-a);!this.pinchStarted&&Math.hypot(o.dx,o.dy)<tt.dragThresholdPx&&c<tt.dragThresholdPx||(this.pinchStarted||(this.pinchStarted=!0,this.emitStartOnce()),(o.dx!==0||o.dy!==0)&&this.onGesture({kind:"pan",dx:o.dx,dy:o.dy}),a>0&&Math.abs(n-a)>1e-9*a&&this.onGesture({kind:"zoom",factor:n/a,cx:r.x,cy:r.y}),this.pinchLastCenter=r,this.pinchLastDistance=n)}handleTap(e){const t=Date.now(),r=this.lastTapPosition;r!==void 0&&t-this.lastTap<=tt.doubleTapMs&&r.pointerType===e.pointerType&&Math.hypot(e.x-r.x,e.y-r.y)<=tt.doubleTapSlopPx?(this.lastTap=Number.NEGATIVE_INFINITY,this.lastTapPosition=void 0,this.onGesture({kind:"reset"})):(this.lastTap=t,this.lastTapPosition=e,this.onGesture({kind:"tap"}))}resetPointerState(){this.cancelPinchFrame(),this.primaryId=void 0,this.primaryStart=void 0,this.primaryLast=void 0,this.primaryStarted=!1,this.gestureStarted=!1,this.multiPointer=!1,this.pinchLastCenter=void 0,this.pinchLastDistance=0,this.pinchStartCenter=void 0,this.pinchStartDistance=0,this.pinchStarted=!1}position(e){const t=this.target.getBoundingClientRect();return{x:e.clientX-t.left,y:e.clientY-t.top,pointerType:e.pointerType,button:e.button}}center(e,t){return{x:(e.x+t.x)/2,y:(e.y+t.y)/2,pointerType:"touch",button:0}}distance(e,t){return Math.hypot(t.x-e.x,t.y-e.y)}}function Dc(i,e,t,r="image"){t.throwIfAborted();const n=i.createElement("img");return n.crossOrigin="anonymous",new Promise((s,a)=>{const o=()=>{t.removeEventListener("abort",c),n.onload=null,n.onerror=null},c=()=>{o(),n.removeAttribute("src"),a(t.reason)};n.onload=()=>{o(),s(n)},n.onerror=()=>{o(),a(new Error(`Failed to load ${r}: ${e}`))},t.addEventListener("abort",c,{once:!0}),n.setAttribute("src",e)})}const bl=64*1024*1024,jn=new WeakMap;function rv(i,e){jn.set(i,e)}function nv(i,e){const t=i&&jn.get(i);t&&jn.set(e,t)}function sv(i){jn.get(i)?.()}class Xn extends Error{constructor(){super("Thumbnail source exceeds 64 MiB")}}async function br(i,e){if(e.throwIfAborted(),!i)throw new Error("No thumbnail source URL provided");const t=await fetch(i,{signal:e});if(!t.ok||Number(t.headers.get("Content-Length"))>bl)throw t.body?.cancel().catch(()=>{}),t.ok?new Xn:new Error(`Failed to load thumbnail source (HTTP ${t.status})`);const r=[],n=t.body?.getReader();if(n){let s=0;const a=()=>{n.cancel().catch(()=>{})};e.addEventListener("abort",a,{once:!0});try{for(e.throwIfAborted();;){const{value:o,done:c}=await n.read();if(e.throwIfAborted(),c)break;if(sv(e),s+=o.byteLength,s>bl)throw new Xn;r.push(o)}}catch(o){throw a(),o}finally{e.removeEventListener("abort",a),n.releaseLock()}}return e.throwIfAborted(),new Blob(r,{type:t.headers.get("Content-Type")??""})}async function Uc(i,e,t){const r=await br(e,t),n=URL.createObjectURL(r);try{return await Dc(i,n,t)}finally{URL.revokeObjectURL(n)}}function Sl(i){const e=i?.split(",").map(s=>s.trim());if(!e||e.length!==3||e.some(s=>s===""))return;const[t,r,n]=e.map(Number);if([t,r,n].every(Number.isFinite))return new X(t,r,n)}class av{constructor(e,t){this.camera=e,this.gestures=t,this.homePosition=e.position.clone(),this.unsubscribe=t.subscribe(r=>this.onGesture(r))}camera;gestures;focus=new X;homePosition;homeTarget=new X;rotation=new Je;pan=new X;offset=new X;spherical=new Yu;unsubscribe;get target(){return this.focus}setHome(e,t){this.homePosition.copy(e),this.homeTarget.copy(t),this.reset()}reset(){this.rotation.set(0,0),this.pan.set(0,0,0),this.target.copy(this.homeTarget),this.camera.position.copy(this.homePosition),this.camera.lookAt(this.target),this.camera.updateMatrixWorld()}update(e){if(e<=0||this.rotation.lengthSq()+this.pan.lengthSq()===0)return;const t=tt.dampingFactor**(e*tt.dampingReferenceHz),r=1-t;this.offset.subVectors(this.camera.position,this.target),this.rotation.lengthSq()>0&&this.offset.lengthSq()>0&&(this.spherical.setFromVector3(this.offset),this.spherical.theta+=this.rotation.x*r,this.spherical.phi+=this.rotation.y*r,this.spherical.makeSafe(),this.offset.setFromSpherical(this.spherical)),this.target.addScaledVector(this.pan,r),this.camera.position.copy(this.target).add(this.offset),this.camera.lookAt(this.target),this.rotation.multiplyScalar(t),this.pan.multiplyScalar(t),this.rotation.lengthSq()<Number.EPSILON**2&&this.rotation.set(0,0),this.pan.lengthSq()<Number.EPSILON**2&&this.pan.set(0,0,0)}dispose(){this.unsubscribe(),this.rotation.set(0,0),this.pan.set(0,0,0)}onGesture(e){if(e.kind==="reset")this.reset();else if(e.kind==="zoom")this.zoom(e.factor);else if(e.kind==="rotate"||e.kind==="pan"){const t=this.gestures.viewportHeight;if(t<=0)return;if(e.kind==="rotate"){const r=2*Math.PI*tt.rotateSpeed/t;this.rotation.x-=e.dx*r,this.rotation.y-=e.dy*r}else this.queuePan(e.dx,e.dy,t)}}zoom(e){if(!Number.isFinite(e)||e<=0||e===1)return;this.offset.subVectors(this.camera.position,this.target);const t=this.offset.length();if(t===0)return;const r=Kt.clamp(t/e,this.camera.near,this.camera.far);this.camera.position.copy(this.target).addScaledVector(this.offset,r/t)}queuePan(e,t,r){const n=this.camera.position.distanceTo(this.target),s=Kt.degToRad(this.camera.getEffectiveFOV()/2),a=2*n*Math.tan(s)*tt.panSpeed/r,o=new X(-e,t,0).applyQuaternion(this.camera.quaternion);this.pan.addScaledVector(o,a)}}function Fc(i,e){const t=new Set,r=new Set(e),n=new Set;i?.traverse(a=>{if(a.geometry&&t.add(a.geometry),Array.isArray(a.material))for(const o of a.material)r.add(o);else a.material&&r.add(a.material)});const s=a=>{a instanceof ft&&n.add(a)};i instanceof mc&&(s(i.background),s(i.environment));for(const a of r){for(const o of Object.values(a))s(o);if(a instanceof Zt)for(const{value:o}of Object.values(a.uniforms))Array.isArray(o)?o.forEach(s):s(o);a.dispose()}for(const a of n)a.dispose();for(const a of t)a.dispose()}class Ja{constructor(e,t=r=>new qg({canvas:r,antialias:!0})){this.host=e,this.view=e.ownerDocument.defaultView??window;const r=e.ownerDocument.createElement("canvas");this.renderer=t(r),this.scene.background=new We(0),r.style.display="block",r.style.width="100%",r.style.height="100%",e.append(r),this.resize(),this.resizeObserver=new ResizeObserver(this.resize),this.resizeObserver.observe(e),this.frameId=this.view.requestAnimationFrame(this.drawFrame)}host;scene=new mc;camera=new Vt(75,1,.1,1e3);renderer;view;resizeObserver;frameCallbacks=new Set;resizeCallbacks=new Set;retainedMaterials=new Set;frameId=0;previousTime;width=0;height=0;pixelRatio=0;disposed=!1;get size(){return{width:this.width,height:this.height}}onFrame(e){this.frameCallbacks.add(e)}onResize(e){return this.resizeCallbacks.add(e),()=>{this.resizeCallbacks.delete(e)}}retainMaterial(e){this.retainedMaterials.add(e)}async capture(e){if(this.disposed)throw new Error("The 3D stage was disposed");const t=Math.floor(e);if(!Number.isFinite(t)||t<1)throw new RangeError("Invalid capture size");this.resize(),this.renderer.render(this.scene,this.camera);const r=this.renderer.domElement,n=Math.min(1,t/Math.max(r.width,r.height)),s=this.host.ownerDocument.createElement("canvas");s.width=Math.max(1,Math.round(r.width*n)),s.height=Math.max(1,Math.round(r.height*n));const a=s.getContext("2d");if(!a)throw new Error("Could not create a capture canvas");return a.drawImage(r,0,0,s.width,s.height),new Promise((o,c)=>{s.toBlob(l=>{l?o(l):c(new Error("Could not capture the 3D stage"))})})}dispose(){if(!this.disposed){this.disposed=!0,this.view.cancelAnimationFrame(this.frameId),this.resizeObserver.disconnect(),this.frameCallbacks.clear(),this.resizeCallbacks.clear();try{Fc(this.scene,this.retainedMaterials)}finally{this.retainedMaterials.clear(),this.scene.clear(),this.scene.background=null,this.scene.environment=null;try{this.renderer.dispose()}finally{try{this.renderer.forceContextLoss()}finally{this.renderer.domElement.remove()}}}}}resize=()=>{if(this.disposed)return;const{width:e,height:t}=this.host.getBoundingClientRect(),r=this.view.devicePixelRatio||1;if(e<=0||t<=0||e===this.width&&t===this.height&&r===this.pixelRatio)return;const n=e!==this.width||t!==this.height;if(r!==this.pixelRatio&&this.renderer.setPixelRatio(r),this.width=e,this.height=t,this.pixelRatio=r,this.camera.aspect=e/t,n)for(const s of this.resizeCallbacks)s(e,t);this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t,!1)};drawFrame=e=>{if(this.disposed)return;this.frameId=this.view.requestAnimationFrame(this.drawFrame),this.view.devicePixelRatio!==this.pixelRatio&&this.resize();const t=this.previousTime===void 0?0:(e-this.previousTime)/1e3;this.previousTime=e;for(const r of this.frameCallbacks)r(t);this.disposed||this.renderer.render(this.scene,this.camera)}}const Ra=new X(3,3,3);function ov(i,e){const t=new Xi().setFromObject(e),r=t.getCenter(new X);if(t.isEmpty())return{position:Ra.clone(),target:r};const n=Ra.clone().normalize(),s=new ht().lookAt(n,new X,i.up),a=new X().setFromMatrixColumn(s,0),o=new X().setFromMatrixColumn(s,1),c=Math.tan(Kt.degToRad(i.getEffectiveFOV()/2)),l=c*i.aspect,{min:h,max:m}=t,p=new X;let v=i.near;for(const y of[h.x,m.x])for(const f of[h.y,m.y])for(const u of[h.z,m.z]){p.set(y,f,u).sub(r);const d=Math.max(i.near,Math.abs(p.dot(a))/l,Math.abs(p.dot(o))/c);v=Math.max(v,p.dot(n)+d*1.05)}return{position:r.clone().addScaledVector(n,v),target:r}}async function lv(i,e){const t=await fetch(i,{signal:e});if(!t.ok)throw new Error(`Failed to load ${i} (HTTP ${t.status})`);return t.text()}async function cv(i,e,t,r){try{const n=await r(i),s=new URL(i,e),a=s.protocol==="data:"||s.protocol==="blob:"?"":new URL(".",s).href;return new Yg(new bc).parse(n,a)}catch(n){if(t.throwIfAborted(),n instanceof Xn)throw n;return}}function hv(i,e){const t=[],r=new Set,n=i.loadTexture.bind(i);return i.loadTexture=(s,a)=>{if(e){const h=new ft;return a!==void 0&&(h.mapping=a),e.showTexture&&t.push(Uc(e.document,s,e.signal).then(m=>{h.image=m,h.needsUpdate=!0},()=>{r.add(h)})),h}let o;const c=new Promise(h=>{o=h});let l;try{l=n(s,a,()=>o(!0),void 0,()=>o(!1))}catch{l=new ft,o(!1)}return t.push(c.then(h=>{h||r.add(l)})),l},{pending:t,failed:r}}function uv(i,e){return new Promise(t=>{const r=()=>{e.removeEventListener("abort",r),t()};e.addEventListener("abort",r,{once:!0}),Promise.all(i).then(r)})}function dv(i){const e=new Xi().setFromObject(i),{x:t,y:r,z:n}=e.getSize(new X),s=Math.max(t,r,n);s>0&&i.scale.multiplyScalar(3/s),i.position.addScaledVector(e.getCenter(new X),-i.scale.x)}async function kc(i,e,t,r=!1){if(t.throwIfAborted(),!e.url)throw new Error("No model URL provided");const{materialUrl:n}=e,{ownerDocument:s,baseURI:a}=i.renderer.domElement,o=async y=>r?(await br(y,t)).text():lv(y,t),[c,l]=await Promise.all([o(e.url),n?cv(n,a,t,o):void 0]);t.throwIfAborted();const h=new iv,m=l&&hv(l,r?{document:s,signal:t,showTexture:e.showTexture!==!1}:void 0);l&&h.setMaterials(l);const p=new Set;let v;try{try{v=h.parse(c)}finally{if(l)for(const M of Object.values(l.materials))p.add(M)}dv(v);const y=Sl(e.cameraPosition),f=Sl(e.cameraTarget),u=!y&&!f&&e.fitToContainer?ov(i.camera,v):{position:y??Ra.clone(),target:f??new X},d=new Map;v.traverse(M=>{if(!(M instanceof Ft))return;const T=M.material;d.set(M,T);for(const R of Array.isArray(T)?T:[T])p.add(R)});const S=new Za({color:13421772});p.add(S);const A=!!(n&&!l);let b=!m?.pending.length,g=e.showTexture!==!1;const x=M=>Object.values(M).some(T=>T instanceof ft&&m?.failed.has(T))?S:M,w=M=>{g=M;for(const[T,R]of d)!M||A||!b?T.material=S:m?.failed.size?T.material=Array.isArray(R)?R.map(x):x(R):T.material=R};if(w(g),t.throwIfAborted(),m&&!b){const M=uv(m.pending,t).then(()=>{t.aborted||(b=!0,g&&w(!0))});g&&await M,t.throwIfAborted()}const _=new Gu(16777215,1);_.position.set(1,1,1),i.camera.position.copy(u.position),i.camera.lookAt(u.target),i.camera.updateMatrixWorld(),i.scene.add(new Wu(4210752,2),_,v);for(const M of p)i.retainMaterial(M);return{home:u,setTexture:w,textureLoadFailed:A||!!m?.failed.size}}catch(y){throw Fc(v,p),y}}class pv{stage;rig;textureButton;cleanup;loadState="Idle";async mount(e,t,r){this.unmount(),r.signal.throwIfAborted();const n=new AbortController,{signal:s}=n;let a,o,c;const l=()=>{this.cleanup===l&&(this.cleanup=void 0,r.signal.removeEventListener("abort",l),n.abort(r.signal.reason),c?.dispose(),o?.dispose(),this.textureButton?.remove(),this.textureButton=void 0,this.rig=void 0,this.stage=void 0,this.loadState="Idle",a?.dispose())};this.cleanup=l,r.signal.addEventListener("abort",l,{once:!0});try{this.loadState="Loading",a=this.stage=new Ja(e),r.requestDebugRefresh();const{home:h,setTexture:m}=await kc(a,t,s);s.throwIfAborted(),o=new Jn(e,u=>{u.kind==="start"&&r.reportInteraction()});const p=new av(a.camera,o);c=this.rig=p,p.setHome(h.position,h.target),a.onFrame(u=>p.update(u));const v=e.ownerDocument.createElement("button");v.type="button";let y=t.showTexture!==!1;const f=()=>{v.textContent=y?"Texture: ON":"Texture: OFF",v.setAttribute("aria-pressed",String(y))};f(),v.addEventListener("click",()=>{y=!y,m(y),f(),r.reportInteraction()},{signal:s}),this.textureButton=v,this.loadState="Ready",r.requestDebugRefresh()}catch(h){throw this.cleanup===l&&(l(),this.loadState="Error",r.requestDebugRefresh()),h}}unmount(){this.cleanup?.()}resetView(){this.rig?.reset()}debugEntries(){const e=[];return this.stage&&e.push({label:"Camera Position",value:this.stage.camera.position.toArray().join(",")},{label:"Camera Target",value:this.rig?.target.toArray().join(",")??"0,0,0"},{label:"Field of View",value:String(this.stage.camera.fov)}),[...e,{label:"Load State",value:this.loadState}]}mediaControls(){return this.textureButton?[this.textureButton]:[]}}const Dn={yawDeg:-90,pitchDeg:0,fovDeg:80},Tn=Kt.degToRad(tt.panoramaMaxPitchDeg);function Bc(i){i.position.set(0,0,0),i.rotation.set(Kt.degToRad(Dn.pitchDeg),-Kt.degToRad(Dn.yawDeg),0,"YXZ"),i.fov=Dn.fovDeg,i.updateProjectionMatrix(),i.updateMatrixWorld()}class fv{constructor(e,t){this.camera=e,this.gestures=t,this.reset(),this.unsubscribe=t.subscribe(r=>this.onGesture(r))}camera;gestures;rotation=new Je;unsubscribe;get yawDeg(){return-Kt.radToDeg(this.camera.rotation.y)}get pitchDeg(){return Kt.radToDeg(this.camera.rotation.x)}get fovDeg(){return this.camera.fov}reset(){this.rotation.set(0,0),Bc(this.camera)}update(e){if(e<=0||this.rotation.lengthSq()===0)return;const t=tt.dampingFactor**(e*tt.dampingReferenceHz),r=1-t,{x:n,y:s}=this.camera.rotation;this.camera.rotation.set(Kt.clamp(n+this.rotation.y*r,-Tn,Tn),s+this.rotation.x*r,0),this.rotation.multiplyScalar(t),this.rotation.lengthSq()<Number.EPSILON**2&&this.rotation.set(0,0)}dispose(){this.unsubscribe(),this.rotation.set(0,0)}onGesture(e){if(e.kind==="reset")this.reset();else if(e.kind==="zoom"){const{factor:t}=e;if(!Number.isFinite(t)||t<=0||t===1)return;this.camera.fov=Kt.clamp(this.fovDeg/t,tt.panoramaMinFovDeg,tt.panoramaMaxFovDeg),this.camera.updateProjectionMatrix()}else if(e.kind==="rotate"){const t=this.gestures.viewportHeight;if(t<=0)return;const r=2*Math.PI*tt.rotateSpeed/t;this.rotation.x+=e.dx*r;const n=this.camera.rotation.x,s=n+this.rotation.y+e.dy*r;this.rotation.y=Kt.clamp(s,-Tn,Tn)-n}}}async function zc(i,e,t,r){if(t.throwIfAborted(),!e.url)throw new Error("No panorama URL provided");const n=r??await Dc(i.renderer.domElement.ownerDocument,e.url,t,"panorama");t.throwIfAborted();const s=new ft(n);s.colorSpace=St,s.needsUpdate=!0;const a=new Ft(new Ya(500,64,32),new Ka({map:s,side:Pt,toneMapped:!1}));a.scale.x=-1,Bc(i.camera),i.scene.add(a)}class mv{rig;cleanup;loadState="Idle";async mount(e,t,r){this.unmount(),r.signal.throwIfAborted();const n=new AbortController,{signal:s}=n;let a,o,c;const l=()=>{this.cleanup===l&&(this.cleanup=void 0,r.signal.removeEventListener("abort",l),n.abort(r.signal.reason),c?.dispose(),o?.dispose(),this.rig=void 0,this.loadState="Idle",a?.dispose())};this.cleanup=l,r.signal.addEventListener("abort",l,{once:!0});try{this.loadState="Loading",a=new Ja(e),r.requestDebugRefresh(),await zc(a,t,s),s.throwIfAborted(),o=new Jn(e,m=>{m.kind==="start"&&r.reportInteraction()});const h=new fv(a.camera,o);c=this.rig=h,a.onFrame(m=>h.update(m)),this.loadState="Ready",r.requestDebugRefresh()}catch(h){throw this.cleanup===l&&(l(),this.loadState="Error",r.requestDebugRefresh()),h}}unmount(){this.cleanup?.()}resetView(){this.rig?.reset()}debugEntries(){const e=[];if(this.rig||this.loadState==="Loading"){const{yawDeg:t,pitchDeg:r,fovDeg:n}=this.rig??Dn;e.push({label:"Camera Orientation",value:[t,r].join(",")},{label:"Field of View",value:String(n)})}return[...e,{label:"Load State",value:this.loadState}]}}const gv=new Set(["youtube.com","www.youtube.com","m.youtube.com"]),vv=new Set(["youtube-nocookie.com","www.youtube-nocookie.com"]),_v="youtu.be",yv=/^[A-Za-z0-9_-]+$/;function Vc(i){let e;try{e=new URL(i)}catch{return null}if(e.protocol!=="http:"&&e.protocol!=="https:")return null;const t=e.hostname,r=e.pathname.split("/").filter(a=>a!=="");let n=null,s=!1;return t===_v?n=r[0]??null:gv.has(t)?e.pathname==="/watch"?n=e.searchParams.get("v"):["embed","shorts","live"].includes(r[0])&&(n=r[1]??null):vv.has(t)&&r[0]==="embed"&&(n=r[1]??null,s=!0),n===null||!yv.test(n)?null:{id:n,nocookie:s}}function xv(i){const e=Vc(i);return e?e.nocookie?`https://www.youtube-nocookie.com/embed/${e.id}`:`https://www.youtube.com/embed/${e.id}`:null}function Ml(i,e){if(!i)return i;try{return new URL(i,e).href}catch{return i}}function Qn(i,e=document.baseURI){return{...i,url:Ml(i.url,e),materialUrl:i.materialUrl===void 0?void 0:Ml(i.materialUrl,e)}}function ks(i){return Qn(Ul(i),i.ownerDocument.baseURI)}const bv=4,kr=256,Sv=720;function Mv(i){const e=Math.floor(i??kr);if(!Number.isFinite(e)||e<1)throw new RangeError("Invalid thumbnail size");return e}function Qa(i,e,t){if(i<=0||e<=0)throw new Error("The media has no drawable dimensions");const r=Math.min(1,t/Math.max(i,e));return{width:Math.max(1,Math.round(i*r)),height:Math.max(1,Math.round(e*r))}}async function Hc(i){return i.convertToBlob({type:"image/webp",quality:.85})}function Gc(i,e){if(typeof OffscreenCanvas>"u")throw new Error("OffscreenCanvas is unavailable");return new OffscreenCanvas(i,e)}async function wv(i,e,t){if(typeof createImageBitmap!="function"||typeof OffscreenCanvas>"u")throw new Error("Image thumbnail APIs are unavailable");const r=await createImageBitmap(await br(i.url,t));try{t.throwIfAborted();const{width:n,height:s}=Qa(r.width,r.height,e),a=Gc(n,s),o=a.getContext("2d");if(!o)throw new Error("Could not create a thumbnail canvas");return o.drawImage(r,0,0,n,s),Hc(a)}finally{r.close()}}function wl(i,e,t){return new Promise((r,n)=>{const s=()=>{i.removeEventListener(e,a),i.removeEventListener("error",o),t.removeEventListener("abort",c)},a=()=>{s(),r()},o=()=>{s(),n(new Error("Failed to load video"))},c=()=>{s(),n(t.reason)};i.addEventListener(e,a,{once:!0}),i.addEventListener("error",o,{once:!0}),t.addEventListener("abort",c,{once:!0})})}async function Ev(i,e,t){const r=await br(i.url,t);t.throwIfAborted();const n=document.createElement("video");n.crossOrigin="anonymous",n.preload="auto",n.muted=!0;const s=URL.createObjectURL(r);try{const a=wl(n,"loadeddata",t);n.setAttribute("src",s),n.load(),await a,t.throwIfAborted();const o=Number.isFinite(n.duration)?Math.max(0,n.duration-.001):.5,c=Math.min(.5,o);if(c>0){const v=wl(n,"seeked",t);n.currentTime=c,await v,t.throwIfAborted()}const{width:l,height:h}=Qa(n.videoWidth,n.videoHeight,e),m=Gc(l,h),p=m.getContext("2d");if(!p)throw new Error("Could not create a thumbnail canvas");return p.drawImage(n,0,0,l,h),Hc(m)}finally{n.pause(),n.removeAttribute("src"),n.load(),URL.revokeObjectURL(s)}}function Wc(i){const e=Vc(i);return e?`https://i.ytimg.com/vi/${e.id}/hqdefault.jpg`:null}async function Tv(i,e){const t=Wc(i.url);if(!t)throw new Error("No YouTube video ID provided");return br(t,e)}async function Av(i,e,t){const r=i.type==="panorama"?await Uc(document,i.url,t):void 0,n=r?r.naturalWidth/r.naturalHeight:1;if(!Number.isFinite(n)||n<=0)throw new Error("Invalid panorama dimensions");t.throwIfAborted();const{width:s,height:a}=Qa(e*n,e,e),o=document.createElement("div");o.style.position="fixed",o.style.left="-100000px",o.style.top="0",o.style.width=`${s}px`,o.style.height=`${a}px`,o.style.visibility="hidden",o.style.pointerEvents="none",o.setAttribute("aria-hidden","true"),document.body.append(o);let c;const l=()=>{try{c?.dispose()}finally{c=void 0,o.remove()}};t.addEventListener("abort",l,{once:!0});try{const h=new Ja(o);if(c=h,i.type==="panorama")await zc(h,i,t,r);else if(i.type==="3dmodel"){const p=await kc(h,i,t,!0);if(i.showTexture!==!1&&p.textureLoadFailed)throw new Error("Failed to load a required model texture")}else{const{prepareGaussianScene:p}=await Ol(async()=>{const{prepareGaussianScene:v}=await import("./gaussian-renderer-Do76kjPl-DkmJxQGK-Dp4cGPme.js");return{prepareGaussianScene:v}},__vite__mapDeps([0,1,2]));t.throwIfAborted(),await p(h,i,t,Sv,br)}t.throwIfAborted();const m=await h.capture(e);return t.throwIfAborted(),m}finally{t.removeEventListener("abort",l),l()}}async function Rv(i,e={}){const t=Mv(e.maxSize),r=Qn(Fl(i)),n=new AbortController,{signal:s}=n;nv(e.signal,s);const a=()=>n.abort(e.signal?.reason);e.signal?.throwIfAborted(),e.signal?.addEventListener("abort",a,{once:!0});try{switch(r.type){case"image":return await wv(r,t,s);case"video":return await Ev(r,t,s);case"youtube":return await Tv(r,s);case"panorama":case"3dmodel":case"gaussian":return await Av(r,t,s)}throw new Error("Unsupported media type")}finally{e.signal?.removeEventListener("abort",a),n.abort()}}const Lv="chuci-thumbnails",cr="thumbnails",Cv=50*1024*1024;function Hi(i,e,t){const{url:r,materialUrl:n}=Qn(i,t);return JSON.stringify([r,i.type,i.cameraPosition,i.cameraTarget,n,i.showTexture,i.fitToContainer,e,bv])}class Kn{constructor(e,t){this.db=e,this.limitBytes=t}db;limitBytes;static async open(e=Cv){return new Promise(t=>{let r=!1;const n=()=>{r||(r=!0,t(new Kn(void 0,e)))};try{if(typeof indexedDB>"u"){n();return}const s=indexedDB.open(Lv,1);s.onupgradeneeded=()=>{const a=s.result;a.objectStoreNames.contains(cr)||a.createObjectStore(cr,{keyPath:"key"})},s.onerror=n,s.onblocked=n,s.onsuccess=()=>{if(r){s.result.close();return}r=!0,t(new Kn(s.result,e))}}catch{n()}})}get(e){return this.db?new Promise((t,r)=>{const n=this.db.transaction(cr,"readwrite"),s=n.objectStore(cr),a=s.get(e);let o;a.onsuccess=()=>{const c=a.result;c&&(o=c.blob,c.lastUsed=Date.now(),s.put(c))},n.oncomplete=()=>t(o),n.onerror=()=>r(n.error),n.onabort=()=>r(n.error)}):Promise.resolve(void 0)}put(e,t){return this.db?new Promise((r,n)=>{const s=this.db.transaction(cr,"readwrite"),a=s.objectStore(cr);a.put({key:e,blob:t,size:t.size,lastUsed:Date.now()});const o=a.getAll();o.onsuccess=()=>{const c=o.result.sort((h,m)=>h.lastUsed-m.lastUsed);let l=c.reduce((h,m)=>h+m.size,0);for(const h of c){if(l<=this.limitBytes)break;a.delete(h.key),l-=h.size}},s.oncomplete=()=>r(),s.onerror=()=>n(s.error),s.onabort=()=>n(s.error)}):Promise.resolve()}}const Pv={image:'<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M8 9h.01"/>',panorama:'<ellipse cx="12" cy="12" rx="9" ry="5"/><path d="M12 7c3 3 3 7 0 10M12 7c-3 3-3 7 0 10M3 12h18"/>',youtube:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M10 9l5 3-5 3z"/>',video:'<rect x="3" y="5" width="14" height="14" rx="2"/><path d="M17 10l4-2v8l-4-2M8 9l5 3-5 3z"/>',"3dmodel":'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',gaussian:'<circle cx="8" cy="9" r="3"/><circle cx="15" cy="8" r="2.5"/><circle cx="13" cy="15" r="4"/><circle cx="6" cy="16" r="2"/>'};function Iv(i){const e=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="3" fill="#e5e7eb"/><g fill="none" stroke="#6b7280" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${Pv[i]}</g></svg>`;return`data:image/svg+xml;charset=utf-8,${encodeURIComponent(e)}`}const Nv=50,El=3e4,Ov=18e4;class Dv{generate;cache;maxSize;memoryCacheEntries;tasks=[];byKey=new Map;blobs=new Map;failures=new Map;draining=!1;constructor(e={}){this.generate=e.generate??Rv,this.cache=Promise.resolve(e.cache??Kn.open()).catch(()=>{}),this.maxSize=e.maxSize??kr,this.memoryCacheEntries=Math.max(0,Math.floor(e.memoryCacheEntries??Nv))}request(e,t,r){if(r?.aborted)return Promise.resolve(null);const n=Qn(e),s=Hi(n,this.maxSize),a=this.failures.get(s);if(a!==void 0)return Promise.resolve(a);const o=this.byKey.get(s),c=o??{item:n,key:s,priority:t,controller:new AbortController,waiters:new Set};c.priority=Math.min(c.priority,t),o||(this.byKey.set(s,c),this.tasks.push(c));const l=new Promise(h=>{const m=v=>{r?.removeEventListener("abort",p),c.waiters.delete(m),h(v)},p=()=>{if(m(null),c.waiters.size!==0)return;this.byKey.delete(s);const v=this.tasks.indexOf(c);v!==-1&&this.tasks.splice(v,1),c.controller.abort()};c.waiters.add(m),r?.addEventListener("abort",p,{once:!0})});return this.startDrain(),l}readMemoryBlob(e){const t=this.blobs.get(e);return t&&(this.blobs.delete(e),this.blobs.set(e,t)),t}storeMemoryBlob(e,t){for(this.blobs.delete(e),this.blobs.set(e,t);this.blobs.size>this.memoryCacheEntries;){const r=this.blobs.keys().next().value;if(r===void 0)break;this.blobs.delete(r)}}getMemoryUrl(e){const t=this.readMemoryBlob(Hi(e,this.maxSize));if(!t)return null;try{return URL.createObjectURL(t)}catch{return null}}async getCachedUrl(e,t){const r=Hi(e,this.maxSize);try{const n=await this.cache;if(t.aborted)return null;const s=await n?.get(r);return!s||t.aborted?null:(this.storeMemoryBlob(r,s),URL.createObjectURL(s))}catch{return null}}updatePriority(e,t){const r=this.byKey.get(Hi(e,this.maxSize));r&&this.tasks.includes(r)&&(r.priority=t)}startDrain(){this.draining||(this.draining=!0,queueMicrotask(()=>{this.drain()}))}async drain(){for(;this.tasks.length>0;){this.tasks.sort((t,r)=>t.priority-r.priority);const e=this.tasks.shift();await this.run(e)}this.draining=!1}async run(e){const{signal:t}=e.controller,r=()=>e.controller.abort(),n=setTimeout(r,Ov);let s=setTimeout(r,El),a=!1;rv(t,()=>{a||(clearTimeout(s),s=setTimeout(r,El))});let o;const c=new Promise((m,p)=>{o=()=>p(t.reason),t.addEventListener("abort",o,{once:!0})});let l,h=null;try{l=await Promise.race([this.load(e,t),c]),t.throwIfAborted(),this.storeMemoryBlob(e.key,l)}catch(m){l=void 0,m instanceof Xn||(h=this.failureFallback(e.item)),t.aborted||this.failures.set(e.key,h)}finally{a=!0,clearTimeout(n),clearTimeout(s),t.removeEventListener("abort",o),this.byKey.get(e.key)===e&&this.byKey.delete(e.key)}for(const m of e.waiters)try{m(l?URL.createObjectURL(l):h)}catch{m(null)}}async load(e,t){const r=await this.cache;t.throwIfAborted();let n;try{n=await r?.get(e.key)}catch{}if(t.throwIfAborted(),n??=this.readMemoryBlob(e.key),n)return n;n=await this.generate(e.item,{maxSize:this.maxSize,signal:t}),t.throwIfAborted();try{await r?.put(e.key,n)}catch{}return n}failureFallback(e){return e.type==="youtube"?Wc(e.url):null}}const Uv=new Dv;function Fv(){return typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches}function kv(i){try{return i.matches(":focus-visible")}catch{return!0}}class Nt extends Ia{static activeViewerOwner;static handledViewerCloseEvents=new WeakSet;currentIndex=0;timer;observer;drag;dragFrame;panelPositions=new WeakMap;transitionEnd;width=0;pointerHandlers;slidesObserver;observedSlides=[];viewerOpen=!1;viewerIndex=0;thumbnailQueue=Uv;thumbnailSources=new Map;pendingThumbnails=new Map;thumbnailTargets=new WeakMap;autoplayStoppedByUser=!1;pendingTapIndex;hovered=!1;focused=!1;static get observedAttributes(){return["has-thumb","autoplay","auto-thumbnail"]}get autoThumbnail(){return this.getAttribute("auto-thumbnail")!=="false"}get hasThumb(){return this.hasAttribute("has-thumb")}get autoplay(){return this.hasAttribute("autoplay")}get items(){return this.slides.map(Ul)}get slides(){return Array.from(this.querySelectorAll("cc-swiper-slide"))}get index(){return Bi(this.currentIndex,this.items.length,this.loop)}get loop(){return this.items.length>=2}viewerTagName(){return"cc-viewer"}setThumbnailSource(e,t,r,n){if(r&&n){for(const o of this.queryAll(".viewer, .gallery-thumb")){const c=this.thumbnailTargets.get(o);c?.slide===r&&c.key===n&&o.setAttribute("src",t)}return}const s=this.query(`[data-thumb-index="${e}"]`);s&&s.setAttribute("src",t);const a=this.query(`.viewer[data-index="${e}"]`);a&&a.setAttribute("src",t)}render(){if(!this.isConnected)return;this.cleanup(),this.hasAttribute("tabindex")||(this.tabIndex=0),this.hasAttribute("role")||this.setAttribute("role","region"),this.hasAttribute("aria-roledescription")||this.setAttribute("aria-roledescription","carousel"),!this.hasAttribute("aria-label")&&!this.hasAttribute("aria-labelledby")&&this.setAttribute("aria-label","Media carousel");const e=this.css`
      :host { display:block; width:100%; height:100%; --navigation-color:var(--cc-slider-navigation-color,#007aff); }
      #layout { display:flex; flex-direction:column; width:100%; height:100%; background:var(--cc-slider-background,#000); overflow:hidden; }
      #viewport { position:relative; flex:1 1 auto; min-height:0; overflow:hidden; touch-action:pan-y; }
      .cc-slide { position:absolute; inset:0; width:100%; height:100%; background:var(--cc-slider-background,#000); display:flex; align-items:center; justify-content:center; }
      .cc-slide img { width:100%; height:100%; object-fit:contain; user-select:none; -webkit-user-drag:none; cursor:pointer; }
      .nav { position:absolute; z-index:2; top:50%; transform:translateY(-50%); width:44px;height:44px;border:0;padding:0;background:transparent;color:var(--navigation-color);cursor:pointer;font-size:0; }
      .nav::after { content:'';display:block;width:100%;height:100%;background-color:var(--navigation-color);mask-size:contain;mask-repeat:no-repeat;mask-position:center; }
      #previous { left:4px; } #previous::after { mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'%3E%3Cpath d='M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z'/%3E%3C/svg%3E"); }
      #next { right:4px; } #next::after { mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'%3E%3Cpath d='M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z'/%3E%3C/svg%3E"); }
      #caption { flex:0 0 auto; min-height:0; box-sizing:border-box; padding:5px; color:white; background:#000; font-size:.6rem; font-weight:700; }
      ${Hl}
      .cc-bar--slider { min-height:1.5rem; }
      .cc-bar-dot { color:white; }
      .cc-bar-dot[aria-current="true"] { color:var(--cc-slider-theme-color,#007aff); }
      #gallery { flex:0 0 90px; display:flex; gap:10px; overflow-x:auto; padding:5px; box-sizing:border-box; }
      #gallery[hidden], #caption[hidden] { display:none; }
      .gallery-thumb { flex:0 0 min(22%,100px);height:100%;object-fit:cover;opacity:.35;cursor:pointer; }
      .gallery-thumb[aria-current="true"] { opacity:1; }
      .gallery-thumb:focus-visible, .cc-slide img:focus-visible { outline:3px solid var(--navigation-color); outline-offset:-3px; opacity:1; }
      :host(:focus-visible) { outline:3px solid var(--navigation-color); outline-offset:-3px; }
      .autoplay-toggle { position:absolute; z-index:2; left:4px; bottom:4px; width:44px; height:44px; border:0; border-radius:50%; padding:0; background:rgba(0,0,0,.5); color:white; font:16px/1 sans-serif; cursor:pointer; }
      .autoplay-toggle[hidden] { display:none; }
      .nav:focus-visible, .autoplay-toggle:focus-visible { outline:3px solid var(--navigation-color); outline-offset:-3px; }
      .sr-only { position:absolute; width:1px; height:1px; margin:-1px; padding:0; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0; }
    `;this.updateShadowRoot(`${e}<div id="layout"><div id="viewport"><div id="track"></div><button id="previous" class="nav" type="button" aria-label="Previous"></button><button id="next" class="nav" type="button" aria-label="Next"></button><button id="autoplay-toggle" class="autoplay-toggle" type="button" hidden></button></div><div id="status" class="sr-only" aria-live="polite" aria-atomic="true"></div><div id="caption"></div><div id="gallery" hidden></div></div>`),this.buildSlides(),this.bindEvents(),this.observeSlides(),this.observeSize(),this.viewerOpen||this.startAutoplay(),this.updateLayout()}cleanup(){this.cancelDragFrame(),this.drag=void 0,this.cancelTransitionEnd(),this.pointerHandlers?.abort(),this.pointerHandlers=void 0,this.observer?.disconnect(),this.observer=void 0,this.timer!==void 0&&clearInterval(this.timer),this.timer=void 0,this.slidesObserver?.disconnect(),this.slidesObserver=void 0}disconnectedCallback(){for(const{controller:e}of this.pendingThumbnails.values())e.abort();this.pendingThumbnails.clear(),this.releaseThumbnailSources(),this.cleanup(),Nt.activeViewerOwner===this&&(Nt.activeViewerOwner=void 0,this.viewerOpen=!1),super.disconnectedCallback()}buildSlides(){const e=this.query("#track"),t=this.query("#gallery");!e||!t||(this.resetThumbnailSources(),e.replaceChildren(),t.replaceChildren(),this.slides.forEach((r,n)=>{const s=ks(r),a=Hi(s,kr),o={slide:r,key:a};(this.thumbnailSources.get(r)?.key!==a||s.thumbnailUrl)&&this.thumbnailSources.delete(r);const c=s.thumbnailUrl||!this.autoThumbnail?null:this.thumbnailQueue.getMemoryUrl(s);c&&this.thumbnailSources.set(r,{key:a,src:c});const l=s.thumbnailUrl||this.thumbnailSources.get(r)?.src||Iv(s.type),h=document.createElement("div");h.className="cc-slide",h.dataset.index=String(n);const m=document.createElement("img");if(m.className="viewer",m.setAttribute("src",l),m.setAttribute("data-image-url",r.getAttribute("image-url")??""),m.setAttribute("data-image-type",s.type),m.setAttribute("data-index",String(n)),m.setAttribute("alt",s.caption),m.setAttribute("role","button"),m.setAttribute("aria-label",`Open in viewer: ${s.caption||`slide ${n+1}`}`),m.tabIndex=-1,this.thumbnailTargets.set(m,o),h.append(m),e.append(h),this.hasThumb){const p=document.createElement("img");p.className="gallery-thumb",p.dataset.thumbIndex=String(n),p.setAttribute("src",l),p.setAttribute("alt",s.caption),p.setAttribute("role","button"),p.setAttribute("aria-label",`Show slide ${n+1}${s.caption?`: ${s.caption}`:""}`),p.tabIndex=0,this.thumbnailTargets.set(p,o),p.addEventListener("click",()=>this.goTo(n)),t.append(p)}}),t.hidden=!this.hasThumb,this.requestThumbnails(!0))}resetThumbnailSources(){const e=new Set(this.slides);for(const[t,{src:r}]of this.thumbnailSources)(r.startsWith("blob:")||!e.has(t))&&(this.revokeThumbnailUrl(r),this.thumbnailSources.delete(t))}releaseThumbnailSources(){for(const{src:e}of this.thumbnailSources.values())this.revokeThumbnailUrl(e);this.thumbnailSources.clear()}revokeThumbnailUrl(e){e?.startsWith("blob:")&&typeof URL.revokeObjectURL=="function"&&URL.revokeObjectURL(e)}requestThumbnails(e=!1){if(!this.isConnected||!this.autoThumbnail)return;const t=this.slides,r=t.length,n=this.index,s=new Map;if(r){const l=this.loop;for(const h of[0,1,-1]){const m=Bi(n+h,r,l);s.has(m)||s.set(m,s.size)}}const a=Array.from(s,([l,h])=>({slide:t[l],priority:h}));e&&t.forEach((l,h)=>{s.has(h)||a.push({slide:l,priority:1/0})});const o=new Map(this.pendingThumbnails);if(!e)for(const[l,h]of o)h.generate||o.delete(l);const c=new Map;for(const{slide:l,priority:h}of a){const m=ks(l),p=Hi(m,kr);if(m.thumbnailUrl||this.thumbnailSources.get(l)?.key===p)continue;const v=Number.isFinite(h);v&&!c.has(p)&&c.set(p,{item:m,priority:h});const y=this.pendingThumbnails.get(l);if(o.delete(l),y?.key===p&&y.generate===v)continue;const f={key:p,controller:new AbortController,generate:v};this.pendingThumbnails.set(l,f),y?.controller.abort();const u=f.controller.signal;(v?this.thumbnailQueue.request(m,h,u):this.thumbnailQueue.getCachedUrl(m,u)).then(d=>{if(this.pendingThumbnails.get(l)!==f){this.revokeThumbnailUrl(d);return}if(this.pendingThumbnails.delete(l),!d)return;const S=this.slides.indexOf(l),A=S>=0?ks(l):void 0;if(!this.isConnected||!A||A.thumbnailUrl||Hi(A,kr)!==p){this.revokeThumbnailUrl(d);return}const b=this.thumbnailSources.get(l)?.src;b!==d&&this.revokeThumbnailUrl(b??null),this.thumbnailSources.set(l,{key:p,src:d}),this.setThumbnailSource(S,d,l,p)})}for(const[l,h]of o)this.pendingThumbnails.get(l)===h&&this.pendingThumbnails.delete(l),h.controller.abort();for(const{item:l,priority:h}of c.values())this.thumbnailQueue.updatePriority(l,h)}bindEvents(){const e=this.query("#layout"),t=this.query("#viewport"),r=this.query("#previous"),n=this.query("#next"),s=this.query("#autoplay-toggle");if(!t||!e)return;const a=new AbortController;this.pointerHandlers=a;const o={signal:a.signal},c=l=>l.stopPropagation();for(const l of["pointerdown","pointermove","pointerup","pointercancel"])e.addEventListener(l,c,o);t.addEventListener("wheel",c,o),t.addEventListener("click",this.onViewportClick,o),t.addEventListener("pointerdown",l=>this.onPointerDown(l),o),t.addEventListener("pointermove",l=>this.onPointerMove(l),o),t.addEventListener("pointerup",l=>this.onPointerUp(l),o),t.addEventListener("pointercancel",()=>{this.pendingTapIndex=void 0,this.drag=void 0,this.moveTo(this.index,!0)},o),r?.addEventListener("click",()=>this.step(-1),o),n?.addEventListener("click",()=>this.step(1),o),s?.addEventListener("click",()=>{this.autoplayStoppedByUser=!this.autoplayStoppedByUser,this.startAutoplay()},o),this.addEventListener("keydown",this.onKeyDown,o),this.addEventListener("pointerenter",l=>{l.pointerType==="mouse"&&(this.hovered=!0,this.startAutoplay())},o),this.addEventListener("pointerleave",()=>{this.hovered=!1,this.startAutoplay()},o),this.addEventListener("focusin",l=>{const h=l.composedPath()[0];!(h instanceof Element)||!kv(h)||(this.focused=!0,this.startAutoplay())},o),this.addEventListener("focusout",l=>{const h=l.relatedTarget;h&&(h===this||this.contains(h)||this.shadowRoot?.contains(h))||(this.focused=!1,this.startAutoplay())},o),document.addEventListener("cc-viewer-index-change",this.onViewerIndexChange,o),document.addEventListener("cc-viewer-close",this.onViewerClose,o)}onKeyDown=e=>{if(e.key==="Enter"||e.key===" "){if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.composedPath()[0];t instanceof HTMLElement&&t.classList.contains("gallery-thumb")?(e.preventDefault(),this.goTo(Number(t.dataset.thumbIndex))):(t===this||t instanceof HTMLElement&&t.classList.contains("viewer"))&&(e.preventDefault(),this.openViewer(this.index));return}e.key==="ArrowRight"?(e.preventDefault(),this.step(1)):e.key==="ArrowLeft"&&(e.preventDefault(),this.step(-1))};onViewerIndexChange=e=>{Nt.activeViewerOwner===this&&(this.viewerIndex=e.detail.index,this.goTo(this.viewerIndex,{animate:!1}))};onViewerClose=e=>{Nt.activeViewerOwner!==this||Nt.handledViewerCloseEvents.has(e)||(Nt.handledViewerCloseEvents.add(e),Nt.activeViewerOwner=void 0,this.viewerOpen=!1,this.index!==this.viewerIndex&&this.goTo(this.viewerIndex,{animate:!1}),this.resumeAutoplay())};onPointerDown(e){if(this.pendingTapIndex=void 0,e.target.closest("button")||e.button!==0&&e.pointerType!=="touch")return;this.cancelDragFrame(),this.cancelTransitionEnd();const t=this.query("#viewport");try{t?.setPointerCapture(e.pointerId)}catch{}this.drag={pointerId:e.pointerId,x:e.clientX,y:e.clientY,displayPx:0,startedAt:performance.now(),moved:!1,index:Number(e.target.closest("[data-index]")?.getAttribute("data-index")??this.index)}}onPointerMove(e){const t=this.drag;if(!t||e.pointerId!==t.pointerId)return;const r=e.clientX-t.x;this.beyondTapSlop(r,e.clientY-t.y)&&(t.moved=!0),t.displayPx=this.displayDragPx(r),this.dragFrame===void 0&&(this.dragFrame=requestAnimationFrame(()=>{this.dragFrame=void 0,this.drawDrag(t)}))}cancelDragFrame(){this.dragFrame!==void 0&&(cancelAnimationFrame(this.dragFrame),this.dragFrame=void 0)}onPointerUp(e){const t=this.drag;if(!t||e.pointerId!==t.pointerId)return;const r=e.clientX-t.x,n=t.moved||this.beyondTapSlop(r,e.clientY-t.y);if(this.cancelDragFrame(),this.drag=void 0,!n)this.moveTo(this.index,!0),this.pendingTapIndex=t.index;else{const s=Math.max(1,performance.now()-t.startedAt),a=Math.abs(r)/s>tt.swipeVelocityPxPerMs;r!==0&&(Math.abs(r)>=this.width*tt.swipeCommitRatio||a)?this.step(r<0?1:-1):this.moveTo(this.index,!0)}}beyondTapSlop(e,t){return Math.abs(e)>tt.dragThresholdPx||Math.abs(t)>tt.dragThresholdPx}onViewportClick=e=>{const t=this.pendingTapIndex;this.pendingTapIndex=void 0;const r=e.composedPath()[0];r instanceof Element&&r.closest("button")||t!==void 0&&this.openViewer(t)};displayDragPx(e){return!this.loop&&(this.index===0&&e>0||this.index===this.items.length-1&&e<0)?e:Math.max(-this.width,Math.min(this.width,e))}observeSlides(){typeof MutationObserver>"u"||(this.observedSlides=this.slides,this.slidesObserver=new MutationObserver(()=>{const e=this.slides;e.length===this.observedSlides.length&&e.every((t,r)=>t===this.observedSlides[r])||(this.observedSlides=e,this.drag=void 0,this.currentIndex=Bi(this.currentIndex,this.items.length,this.loop),this.buildSlides(),this.updateLayout(),this.viewerOpen||this.startAutoplay())}),this.slidesObserver.observe(this,{childList:!0,subtree:!0}))}observeSize(){const e=this.query("#viewport");if(!e||typeof ResizeObserver>"u")return;this.observer=new ResizeObserver(r=>{const n=r[0]?.contentRect.width??e.getBoundingClientRect().width;n>0&&n!==this.width&&(this.width=n,this.drag&&(this.drag.positions=void 0),this.updateLayout())}),this.observer.observe(e);const t=e.getBoundingClientRect().width;t>0&&(this.width=t)}updateLayout(){this.cancelDragFrame(),this.cancelTransitionEnd();const e=this.queryAll(".cc-slide"),t=$r(this.index,e.length,this.loop);this.width>0&&e.forEach((r,n)=>{r.style.transition="none",this.setPanelPosition(r,t[n])}),this.updateChrome()}readPanelPositions(e,t){return e.map((r,n)=>{const s=getComputedStyle(r).transform;return typeof DOMMatrixReadOnly=="function"&&s&&s!=="none"?new DOMMatrixReadOnly(s).m41:this.panelPositions.get(r)??t[n]*this.width})}dragStartPositions(e,t){const{width:r,loop:n}=this,s=this.readPanelPositions(e,$r(t,e.length,n)),a=s.filter(o=>Math.abs(o)<r-.01);if(a.length===0)return s;for(const o of[-1,1]){let c=o===-1?Math.min(...a):Math.max(...a);const l=s.map((h,m)=>({x:h,i:m})).filter(({x:h})=>o*h>=r-.01).sort((h,m)=>o*(h.x-m.x));for(const{i:h}of l)c=o*Math.max(r,o*c+r),s[h]=c}return s}drawDrag(e){const{width:t}=this;if(t<=0)return;const r=this.index,n=Array.from(this.queryAll(".cc-slide")),s=e.positions??=this.dragStartPositions(n,r),a=s[r]??0,o=this.loop?Math.max(-t-a,Math.min(t-a,e.displayPx)):e.displayPx,c=n.length*t;n.forEach((l,h)=>{let m=s[h]/t;const p=m*t+o;this.loop&&p>t&&p-c>=-t?m-=n.length:this.loop&&p<-t&&p+c<=t&&(m+=n.length),l.style.transition="none",this.setPanelPosition(l,m,o)})}setPanelPosition(e,t,r=0){e.style.transform=`translateX(calc(${t*100}% + ${r}px))`,this.panelPositions.set(e,t*this.width+r)}updateChrome(){const e=this.slides.length;this.queryAll(".nav").forEach(s=>{s.hidden=e<2});const t=this.query("#caption");if(t){const s=zl(this.items.length,this.items[this.index]?.caption??"",this.hasThumb,zs(this.width));Vl(t,s,this.index,this.items.length,a=>this.goTo(a),"slider"),t.hidden=!s.showBar}this.queryAll(".gallery-thumb").forEach((s,a)=>{a===this.index?s.setAttribute("aria-current","true"):s.removeAttribute("aria-current")});const r=this.index;this.queryAll(".cc-slide").forEach((s,a)=>{const o=a===r;o?s.removeAttribute("aria-hidden"):s.setAttribute("aria-hidden","true");const c=s.querySelector(".viewer");c&&(c.tabIndex=o?0:-1)});const n=this.query("#status");if(n){const s=this.items[r]?.caption??"",a=e?`Slide ${r+1} of ${e}${s?`: ${s}`:""}`:"";n.textContent!==a&&(n.textContent=a)}this.updateAutoplayControl()}updateAutoplayControl(){const e=this.query("#autoplay-toggle");if(e){e.hidden=!this.autoplay||this.items.length<2;const t=this.autoplayStoppedByUser;e.textContent=t?"▶":"❚❚",e.setAttribute("aria-label",t?"Start autoplay":"Stop autoplay")}this.query("#status")?.setAttribute("aria-live",this.timer===void 0?"polite":"off")}cancelTransitionEnd(){this.transitionEnd?.abort(),this.transitionEnd=void 0}moveTo(e,t,r){this.cancelDragFrame(),this.drag=void 0,this.cancelTransitionEnd();const n=this.index,s=Array.from(this.queryAll(".cc-slide")),{width:a}=this,o=$r(n,s.length,this.loop),c=t&&a>0?this.readPanelPositions(s,o):[];if(this.currentIndex=e,!c.length||!s[e]){this.updateLayout();return}const l=$r(e,s.length,this.loop),h=f=>Math.abs(f)<a-.01;if(n!==e&&!h(c[e])){let f=r??Math.sign(o[e]);const u=c.filter(h),d=c.find((b,g)=>g!==n&&h(b)),S=c[n];h(S)&&d!==void 0&&(f=Math.sign(S-d)||f);const A=u.length>0?Math.max(...u.map(b=>f*b)):0;c[e]=f*Math.max(a,a+A)}const m=c[e],p=c.map((f,u)=>{if(u===e||!h(f))return l[u];const d=(f-m)/a;return Math.sign(d||l[u])*Math.max(1,Math.round(Math.abs(d)))}),v=this.query("#viewport");let y;if(s.forEach((f,u)=>{f.style.transition="none",this.panelPositions.get(f)!==c[u]&&this.setPanelPosition(f,0,c[u])}),v?.getBoundingClientRect(),s.forEach((f,u)=>{const d=p[u]*a;(h(c[u])||h(d))&&(f.style.transition=`transform ${tt.slideTransitionMs}ms ease`,Math.abs(c[u]-d)>.01&&(y=f)),this.setPanelPosition(f,p[u])}),y){const f=new AbortController;this.transitionEnd=f,y.addEventListener("transitionend",u=>{u.propertyName==="transform"&&this.updateLayout()},{signal:f.signal})}this.updateChrome()}step(e){this.selectSlide(kl(this.index,e,this.items.length,this.loop),!0,e)}selectSlide(e,t,r){this.moveTo(e,t,r),this.requestThumbnails(),this.dispatch("cc-swiper-index-change",{index:this.index})}goTo(e,t={}){this.selectSlide(Bi(e,this.items.length,this.loop),t.animate??!0)}pauseAutoplay(){this.timer!==void 0&&clearInterval(this.timer),this.timer=void 0,this.query("#status")?.setAttribute("aria-live","polite")}resumeAutoplay(){this.startAutoplay()}startAutoplay(){this.pauseAutoplay(),this.isConnected&&!this.viewerOpen&&this.autoplay&&this.items.length>1&&!this.autoplayStoppedByUser&&!this.hovered&&!this.focused&&!Fv()&&(this.timer=setInterval(()=>{this.drag||this.step(1)},tt.slideAutoplayMs)),this.updateAutoplayControl()}async openViewer(e){if(!this.isConnected||this.slides.length===0)return;const t=Nt.activeViewerOwner;t&&t!==this&&(t.viewerOpen=!1,t.resumeAutoplay()),Nt.activeViewerOwner=this,this.viewerOpen=!0,this.pauseAutoplay();const r=this.viewerTagName();let n=document.querySelector(r);if(n||(n=document.createElement(r),document.body.append(n)),await customElements.whenDefined(r),!this.isConnected||Nt.activeViewerOwner!==this)return;const s=this.items;if(s.length===0){Nt.activeViewerOwner=void 0,this.viewerOpen=!1,this.resumeAutoplay();return}const a=Bi(Number.isFinite(e)?Math.trunc(e):0,s.length,this.loop);this.viewerIndex=a,n.open(s,a,{loop:this.loop})}}customElements.get("cc-swiper")||customElements.define("cc-swiper",Nt);class jc extends Ia{static get observedAttributes(){return["thumbnail-url","image-url","image-type","caption"]}get thumbnailUrl(){return this.getAttribute("thumbnail-url")||""}get imageUrl(){return this.getAttribute("image-url")||""}get imageType(){return this.getAttribute("image-type")||""}get caption(){return this.getAttribute("caption")||""}render(){const e=this.css`
      :host {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100%;
        width: 100%;
        background-size: cover !important;
        background-repeat: no-repeat !important;
        background-position: center !important;
      }
    `;this.updateShadowRoot(e)}}customElements.get("cc-swiper-slide")||customElements.define("cc-swiper-slide",jc);class Bv{constructor(e,t=(s,a)=>setTimeout(s,a),r=s=>clearTimeout(s),n=()=>!1){this.onChange=e,this.setTimer=t,this.clearTimer=r,this.isHeld=n}onChange;setTimer;clearTimer;isHeld;visible=!1;timer;shown(){this.showAndSchedule()}interacted(){if(this.isHeld()){this.showAndSchedule();return}this.clearScheduledHide(),this.setVisible(!1)}poked(){this.showAndSchedule()}dispose(){this.clearScheduledHide()}showAndSchedule(){this.setVisible(!0),this.clearScheduledHide(),this.timer=this.setTimer(()=>{if(this.timer=void 0,this.isHeld()){this.showAndSchedule();return}this.setVisible(!1)},tt.barHideDelayMs)}clearScheduledHide(){this.timer!==void 0&&(this.clearTimer(this.timer),this.timer=void 0)}setVisible(e){this.visible!==e&&(this.visible=e,this.onChange(e))}}function Xc(i,e,t){return i/t<=e?{width:i,height:i/t}:{width:e*t,height:e}}function Kc(i,e,t,r){const n=()=>{const a=i.getBoundingClientRect(),o=r?Math.min(a.width,r.width):a.width,c=r?Math.min(a.height,r.height):a.height,l=Xc(o,c,t);e.style.width=`${l.width}px`,e.style.height=`${l.height}px`};n();const s=new ResizeObserver(n);return s.observe(i),()=>s.disconnect()}function Tl(i,e,t,r,n){const s=Math.min(n.max,Math.max(n.min,i.scale*e)),a=s/i.scale;return{scale:s,x:t-(t-i.x)*a,y:r-(r-i.y)*a}}const Al=1.25,Rl="fit";function zv(i){const e="http://www.w3.org/2000/svg",t=i.createElementNS(e,"svg");t.setAttribute("viewBox","0 0 24 24"),t.setAttribute("width","22"),t.setAttribute("height","22"),t.setAttribute("aria-hidden","true");for(const[r,n]of[["M2.5 4.5h19v15h-19z","1.5"],["M9.5 9h5v6h-5z","1.5"],["M4 12h4M6.5 10.5 8 12l-1.5 1.5M20 12h-4M17.5 10.5 16 12l1.5 1.5","1.5"]]){const s=i.createElementNS(e,"path");s.setAttribute("d",r),s.setAttribute("fill","none"),s.setAttribute("stroke","currentColor"),s.setAttribute("stroke-width",n),s.setAttribute("stroke-linejoin","round"),t.append(s)}return t}class Vv{dispose;view={scale:1,x:0,y:0};rotation=0;image;refit;controls=[];mount(e,t,r){if(r.signal.aborted)return Promise.reject(r.signal.reason);if(!t.url)return Promise.reject(new Error("No image URL provided"));const n=e.ownerDocument.createElement("img");return n.alt="",n.draggable=!1,n.style.display="block",n.style.maxWidth="none",n.style.maxHeight="none",n.style.userSelect="none",n.style.touchAction="none",n.style.transformOrigin="center center",n.style.willChange="transform",n.style.cursor="grab",this.image=n,this.view={scale:1,x:0,y:0},this.rotation=0,this.controls=this.createControls(e.ownerDocument),new Promise((s,a)=>{const o=new AbortController,c={signal:o.signal};let l=!1,h=!1,m;const p=A=>{h||(h=!0,a(A))},v=()=>{if(!n.naturalWidth||!n.naturalHeight)return;const A=e.getBoundingClientRect(),b=Math.abs(this.rotation/90)%2===1,g=n.naturalWidth/n.naturalHeight,x=Xc(A.width,A.height,b?1/g:g),w=b?x.height:x.width,_=b?x.width:x.height;n.style.width=`${w}px`,n.style.height=`${_}px`,n.style.position="absolute",n.style.left=`calc(50% - ${w/2}px)`,n.style.top=`calc(50% - ${_/2}px)`,this.resetView()};this.refit=v;const y=()=>{if(!n.naturalWidth||!n.naturalHeight){f();return}l=!0,h=!0,v(),m=new ResizeObserver(v),m.observe(e),s()},f=()=>{const A=new Error(`Failed to load image: ${t.url}`);if(l){r.reportError(A);return}p(A)},u=A=>{if(A.kind==="start")r.reportInteraction();else if(A.kind==="rotate"||A.kind==="pan")this.view={...this.view,x:this.view.x+A.dx*tt.panSpeed,y:this.view.y+A.dy*tt.panSpeed},this.renderView();else if(A.kind==="zoom"){const b=e.getBoundingClientRect();this.view=Tl(this.view,A.factor,A.cx-b.width/2,A.cy-b.height/2,{min:tt.imageMinZoom,max:tt.imageMaxZoom}),this.renderView()}else A.kind==="reset"&&this.resetView()},d=new Jn(e,u),S=()=>{this.dispose===S&&(this.dispose=void 0),o.abort(),d.dispose(),m?.disconnect(),n.removeAttribute("src"),n.remove(),this.image=void 0,this.refit=void 0,this.controls=[],p(new DOMException("Image load aborted","AbortError"))};this.dispose=S,n.addEventListener("load",y,{...c,once:!0}),n.addEventListener("error",f,c),r.signal.addEventListener("abort",S,{...c,once:!0}),e.append(n),n.setAttribute("src",t.url)})}unmount(){this.dispose?.()}resetView(){this.view={scale:1,x:0,y:0},this.renderView()}zoomBy(e){this.image&&(this.view=Tl(this.view,e,0,0,{min:tt.imageMinZoom,max:tt.imageMaxZoom}),this.renderView())}rotateBy(e){const t=this.image;if(!t)return;if(this.view.scale===1&&this.view.x===0&&this.view.y===0){this.rotation=((this.rotation+e)%360+360)%360,this.refit?this.refit():this.renderView();return}const r=()=>t.naturalWidth?parseFloat(t.style.width)/t.naturalWidth:1,n=r();this.rotation=((this.rotation+e)%360+360)%360;const{scale:s,x:a,y:o}=this.view;this.refit?.();const c=r(),l=Math.min(tt.imageMaxZoom,Math.max(tt.imageMinZoom,n>0&&c>0?s*n/c:s)),h=n>0?l*c/(s*n):1,m=e*Math.PI/180,p=Math.round(Math.cos(m)),v=Math.round(Math.sin(m));this.view={scale:l,x:(a*p-o*v)*h+0,y:(a*v+o*p)*h+0},this.renderView()}mediaControls(){return this.controls}createControls(e){return[{className:"zoom-in",label:"Zoom in",text:"+",keys:"+",shortcut:"+",run:()=>this.zoomBy(Al)},{className:"zoom-out",label:"Zoom out",text:"−",keys:"-",shortcut:"-",run:()=>this.zoomBy(1/Al)},{className:"zoom-reset",label:"Fit to screen",text:Rl,keys:"0",shortcut:"0",run:()=>this.resetView()},{className:"rotate-left",label:"Rotate left",text:"↺",keys:"L",shortcut:"l",run:()=>this.rotateBy(-90)},{className:"rotate-right",label:"Rotate right",text:"↻",keys:"R",shortcut:"r",run:()=>this.rotateBy(90)}].map(({className:t,label:r,text:n,keys:s,shortcut:a,run:o})=>{const c=e.createElement("button");return c.type="button",c.className=`image-control image-${t}`,n===Rl?c.append(zv(e)):c.textContent=n,c.setAttribute("aria-label",r),c.setAttribute("aria-keyshortcuts",a),c.title=`${r} (${s})`,c.addEventListener("click",o),c})}renderView(){this.image&&(this.image.style.transform=`translate3d(${this.view.x}px, ${this.view.y}px, 0) rotate(${this.rotation}deg) scale(${this.view.scale})`)}}class Hv{reservesBottomBar=!0;dispose;mount(e,t,r){if(r.signal.aborted)return Promise.reject(r.signal.reason);if(!t.url)return Promise.reject(new Error("No video URL provided"));const n=e.ownerDocument.createElement("video");return n.controls=!0,n.setAttribute("controlslist","nodownload"),n.preload="auto",n.style.objectFit="contain",n.textContent="Your browser does not support the video tag.",new Promise((s,a)=>{const o=new AbortController,c={signal:o.signal};let l,h=!1;const m=()=>{!n.videoWidth||!n.videoHeight||(l=Kc(e,n,n.videoWidth/n.videoHeight,t.fitToContainer?void 0:{width:n.videoWidth,height:n.videoHeight}))},p=()=>{h=!0,s()},v=()=>{const f=new Error(`Failed to load video: ${t.url}`);if(h){r.reportError(f);return}n.removeEventListener("loadeddata",p),a(f)},y=()=>{this.dispose=void 0,o.abort(),l?.(),a(new DOMException("Video load aborted","AbortError")),n.paused||n.pause(),n.removeAttribute("src"),n.networkState!==n.NETWORK_EMPTY&&n.load(),n.remove()};this.dispose=y,n.addEventListener("loadedmetadata",m,{...c,once:!0}),n.addEventListener("loadeddata",p,{...c,once:!0}),n.addEventListener("error",v,c),n.addEventListener("play",r.reportInteraction,c),r.signal.addEventListener("abort",y,{...c,once:!0}),n.setAttribute("src",t.url),e.append(n)})}unmount(){this.dispose?.()}}const Gv=16/9;class Wv{reservesBottomBar=!0;dispose;mount(e,t,r){if(r.signal.aborted)return Promise.reject(r.signal.reason);const n=e.ownerDocument.createElement("iframe");n.title="YouTube video",n.setAttribute("allowfullscreen",""),n.setAttribute("allow","accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"),n.setAttribute("referrerpolicy","strict-origin-when-cross-origin"),n.style.border="0";const s=xv(t.url);return s===null?(n.hidden=!0,this.dispose=()=>{n.remove(),this.dispose=void 0},e.append(n),Promise.reject(new Error("Invalid YouTube URL"))):new Promise((a,o)=>{const c=new AbortController,l={signal:c.signal},h=Kc(e,n,Gv),m=()=>{n.removeEventListener("error",p),a()},p=()=>{n.removeEventListener("load",m),o(new Error("Failed to load YouTube iframe"))},v=()=>{n.getRootNode().activeElement===n&&r.reportInteraction()},y=()=>{this.dispose=void 0,c.abort(),h(),o(new DOMException("YouTube load aborted","AbortError")),n.remove()};this.dispose=y,n.addEventListener("load",m,{...l,once:!0}),n.addEventListener("error",p,{...l,once:!0}),e.ownerDocument.defaultView?.addEventListener("blur",v,l),r.signal.addEventListener("abort",y,{...l,once:!0}),n.setAttribute("src",s),e.append(n)})}unmount(){this.dispose?.()}}class jv{constructor(e){this.type=e}type;async mount(){throw new Error(`Unsupported media type: ${this.type}`)}unmount(){}}async function Xv(i){switch(i){case"image":return new Vv;case"panorama":return new mv;case"video":return new Hv;case"youtube":return new Wv;case"3dmodel":return new pv;case"gaussian":{const{GaussianRenderer:e}=await Ol(async()=>{const{GaussianRenderer:t}=await import("./gaussian-renderer-Do76kjPl-DkmJxQGK-Dp4cGPme.js");return{GaussianRenderer:t}},__vite__mapDeps([0,1,2]));return new e}default:return new jv(i)}}const Kv=250,Ll=1.25,qv='button, [href], iframe, video[controls], input, select, textarea, [tabindex]:not([tabindex="-1"])';function Yv(i){let e=i.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e}const ki={count:0,html:"",body:""};class es extends Ia{items=[];currentIndex=0;loop=!1;activeMount;barVisibility;gestures;debugTimer;previousFocus;scrollLocked=!1;helpReturnFocus;pendingControlFocus;captionThreshold=0;get index(){return this.currentIndex}open(e,t=0,r){if(!Array.isArray(e))throw new TypeError('cc-viewer.open(items, index, opts) expects an array of media items. The 1.x form open(url, type, attributes) was removed in 2.0; see "Migrating to 2.0" in the @c4h/chuci API documentation.');if(e.length===0){this.close();return}this.render();const n=this.query(".backdrop"),s=!this.activeMount;if(s){const a=Yv(this.ownerDocument);a instanceof HTMLElement&&(this.previousFocus=a),this.gestures=new Jn(this.query(".content"),o=>{o.kind==="tap"&&this.barVisibility?.poked()},{observeOnly:!0}),this.ownerDocument.defaultView?.addEventListener("keydown",this.onKeyDown,!0),this.ownerDocument.addEventListener("focusin",this.onFocusIn,!0),this.ownerDocument.defaultView?.addEventListener("resize",this.onResize),this.lockScroll(),n.hidden=!1}this.items=e.map(Fl),this.loop=r?.loop??!1,this.showItem(Bi(Number.isFinite(t)?Math.trunc(t):0,e.length,this.loop)),s&&this.query(".nav-close").focus()}close(){if(!this.activeMount)return;this.gestures?.dispose(),this.gestures=void 0,this.ownerDocument.defaultView?.removeEventListener("keydown",this.onKeyDown,!0),this.ownerDocument.removeEventListener("focusin",this.onFocusIn,!0),this.ownerDocument.defaultView?.removeEventListener("resize",this.onResize),this.clearRenderer(),this.items=[],this.query(".backdrop").hidden=!0,this.query(".caption").replaceChildren(),this.setHelpOpen(!1),this.unlockScroll();const e=this.previousFocus;this.previousFocus=void 0,e?.isConnected&&e.focus(),this.dispatch("cc-viewer-close")}lockScroll(){if(this.scrollLocked)return;this.scrollLocked=!0;const{documentElement:e,body:t}=this.ownerDocument;ki.count++===0&&(ki.html=e.style.overflow,ki.body=t?.style.overflow??""),e.style.overflow="hidden",t&&(t.style.overflow="hidden")}unlockScroll(){if(!this.scrollLocked||(this.scrollLocked=!1,--ki.count>0))return;ki.count=0;const{documentElement:e,body:t}=this.ownerDocument;e.style.overflow=ki.html,t&&(t.style.overflow=ki.body)}barHeld=()=>{const e=this.shadowRoot?.activeElement;if(e instanceof HTMLElement&&e.closest(".caption"))try{if(e.matches(":focus-visible"))return!0}catch{return!0}return this.query(".help-panel")?.hidden===!1};tabbables(){return Array.from(this.queryAll(qv)).filter(e=>!e.closest("[hidden]")&&!e.disabled)}trapTab(e){const t=this.tabbables(),r=this.shadowRoot?.activeElement,n=r?t.indexOf(r):-1,s=t.length-1;let a;if(t.length===0)a=void 0;else if(e.shiftKey&&n<=0)a=t[s];else if(!e.shiftKey&&(n===-1||n===s))a=t[0];else return;e.preventDefault(),a?.focus()}onFocusIn=e=>{const t=e.target;if(t===this){this.barVisibility?.poked();return}!t||this.contains(t)||t instanceof es||this.query(".nav-close")?.focus()};setHelpOpen(e){const t=this.query(".nav-help"),r=this.query(".help-panel");if(!(!t||!r)){if(e&&r.hidden){const n=this.shadowRoot?.activeElement;this.helpReturnFocus=n instanceof HTMLElement?n:void 0}t.setAttribute("aria-expanded",String(e)),r.hidden=!e,e?this.renderHelp():r.replaceChildren()}}closeHelpRestoringFocus(){const e=this.helpReturnFocus;this.helpReturnFocus=void 0,this.setHelpOpen(!1),e?.isConnected&&!e.closest("[hidden]")?e.focus():this.query(".nav-help")?.focus()}onResize=()=>{if(!this.activeMount)return;const e=this.ownerDocument.defaultView?.innerWidth??0;zs(e)!==this.captionThreshold&&this.renderCaption()};renderCaption(){const e=this.items[this.currentIndex];if(!e)return;const t=this.items.length,r=this.ownerDocument.defaultView?.innerWidth??0;this.captionThreshold=zs(r);const n=this.query(".caption"),s=this.shadowRoot?.activeElement,a=s instanceof HTMLElement&&n.contains(s);Vl(n,zl(t,e.caption,!1,this.captionThreshold),this.currentIndex,t,c=>this.goTo(c),"viewer");const o=this.shadowRoot?.activeElement;a&&!(o instanceof HTMLElement&&n.contains(o))&&(n.querySelector(".cc-bar-counter")??this.query(".content"))?.focus({preventScroll:!0})}renderHelp(){const e=this.query(".help-panel");if(!e||e.hidden)return;const t=(this.ownerDocument.defaultView?.navigator.language??"").startsWith("ja")?uo.ja:uo.en,r=this.items[this.currentIndex],n=this.activeMount?.renderer,s=r?.type==="image"?t.resetKeysImage:r?.type==="panorama"?t.resetKeysPanorama:t.resetKeys3d,a=[...r?.type==="image"?t.pointerImage:r?.type==="panorama"?t.pointerPanorama:r?.type==="3dmodel"||r?.type==="gaussian"?t.pointer3d:[],...t.keys,...n?.zoomBy?t.zoomKeys:[],...n?.resetView?s:[],...n?.rotateBy?t.rotateKeys:[]],o=this.ownerDocument.createElement("ul");for(const c of a){const l=this.ownerDocument.createElement("li");l.textContent=c,o.append(l)}e.replaceChildren(o)}disconnectedCallback(){this.close(),super.disconnectedCallback()}firstUpdated(){this.dispatch("load")}render(){if(this.query(".backdrop"))return;this.updateShadowRoot(`
      <style>
        .backdrop {
          position: fixed;
          inset: 0;
          background: #000;
          color: #fff;
          z-index: var(--cc-viewer-z-index, 1000);
        }
        .viewport {
          position: absolute;
          inset: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
            env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
          isolation: isolate;
        }
        .content, .renderer-host {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }
        .content { z-index: 0; }
        .renderer-host {
          display: grid;
          place-items: center;
        }
        .caption, .nav-button, .top-area {
          position: absolute;
          z-index: 2;
        }
        .caption {
          bottom: 0;
          left: 0;
          right: 0;
          padding: 8px 12px;
          max-height: 30vh;
          overflow: auto;
          background: rgba(0, 0, 0, .75);
        }
        .reserve-bottom-bar {
          display: grid;
          grid-template-rows: minmax(0, 1fr) auto;
        }
        .reserve-bottom-bar .content {
          position: relative;
          inset: auto;
          grid-row: 1;
        }
        .reserve-bottom-bar .caption {
          position: static;
          grid-row: 2;
        }
        /* 帯を確保するときは、前後ボタンを帯を除いた描画領域の中央に置く（再生ボタンと重ねない） */
        .reserve-bottom-bar .nav-prev,
        .reserve-bottom-bar .nav-next {
          grid-row: 1 / 2;
          grid-column: 1 / 2;
        }
        .nav-button {
          display: grid;
          place-items: center;
          min-width: 44px;
          min-height: 44px;
          padding: 0 8px;
          border: 1px solid rgba(255, 255, 255, .45);
          border-radius: 4px;
          color: inherit;
          background: rgba(0, 0, 0, .75);
          font: 26px/1 sans-serif;
          cursor: pointer;
        }
        .bar-hidden .nav-button { opacity: .6; }
        .nav-button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; opacity: 1; }
        .content:focus { outline: none; }
        /* 上の帯：右寄せのボタン列（狭い幅では折り返す）と、その下に説明・デバッグ欄を積む */
        .top-area {
          top: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
          pointer-events: none;
          /* 開いた説明が前後ボタンの下に潜らないよう、上の帯を前面に置く */
          z-index: 3;
        }
        .toolbar, .media-controls {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 8px;
        }
        .toolbar > *, .help-panel { pointer-events: auto; }
        .toolbar .nav-button { position: static; }
        .nav-prev, .nav-next { top: 50%; transform: translateY(-50%); }
        .nav-prev { left: 12px; }
        .nav-next { right: 12px; }
        .media-controls > .nav-button { font: 20px/1 sans-serif; }
        /* 説明は「?」の真下に右寄せで出す。左右の 52px（前後ボタンの列）には入れず、前後ボタンを塞がない */
        .help-panel {
          align-self: flex-end;
          margin: 0 52px;
          max-width: calc(100% - 104px);
        }
        .debug-panel { align-self: flex-start; }
        .toolbar-end { display: flex; flex-wrap: nowrap; gap: 8px; }
        .help-panel ul { margin: 0; padding-left: 1.2em; }
        .help-panel {
          box-sizing: border-box;
          padding: 8px 12px;
          background: rgba(0, 0, 0, .85);
          border: 1px solid rgba(255, 255, 255, .45);
          border-radius: 4px;
          font: 14px/1.5 sans-serif;
        }
        .debug-panel {
          max-width: 100%;
          box-sizing: border-box;
          padding: 8px;
          background: rgba(0, 0, 0, .75);
          font: 12px/1.4 monospace;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          pointer-events: none;
        }
        .spinner, .viewer-error {
          position: absolute;
          top: 50%;
          left: 50%;
          z-index: 1;
          translate: -50% -50%;
          pointer-events: none;
        }
        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(255, 255, 255, .35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: cc-viewer-spin .8s linear infinite;
        }
        .viewer-error {
          max-width: 80%;
          padding: 8px 12px;
          background: rgba(0, 0, 0, .85);
          text-align: center;
          overflow-wrap: anywhere;
        }
        @keyframes cc-viewer-spin { to { transform: rotate(1turn); } }
        @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
        ${Hl}
        [hidden] { display: none; }
      </style>
      <div class="backdrop" role="dialog" aria-modal="true" aria-label="Media viewer" hidden>
        <div class="viewport">
          <div class="content" tabindex="-1"></div>
          <div class="spinner" role="status" aria-label="Loading" hidden></div>
          <div class="viewer-error" role="alert" hidden></div>
          <div class="top-area">
            <div class="toolbar">
              <div class="media-controls"></div>
              <div class="toolbar-end">
                <button class="nav-button nav-help" type="button" aria-label="Controls help" title="Controls help (?)" aria-keyshortcuts="?" aria-expanded="false" aria-controls="cc-viewer-help">?</button>
                <button class="nav-button nav-close" type="button" aria-label="Close" title="Close (Esc)" aria-keyshortcuts="Escape">×</button>
              </div>
            </div>
            <div class="help-panel" id="cc-viewer-help" role="note" hidden></div>
            <div class="debug-panel" hidden></div>
          </div>
          <button class="nav-button nav-prev" type="button" aria-label="Previous" title="Previous (←)" aria-keyshortcuts="ArrowLeft" hidden>‹</button>
          <button class="nav-button nav-next" type="button" aria-label="Next" title="Next (→)" aria-keyshortcuts="ArrowRight" hidden>›</button>
          <div class="caption" hidden></div>
        </div>
      </div>
    `),this.query(".nav-prev").addEventListener("click",()=>this.step(-1)),this.query(".nav-next").addEventListener("click",()=>this.step(1)),this.query(".nav-close").addEventListener("click",()=>this.close());const e=this.query(".content");e.addEventListener("pointerdown",()=>{const t=this.shadowRoot?.activeElement;(!t||!e.contains(t))&&e.focus({preventScroll:!0})}),this.query(".nav-help").addEventListener("click",()=>this.setHelpOpen(this.query(".help-panel").hidden===!0)),this.query(".backdrop").addEventListener("pointermove",t=>{t.pointerType==="mouse"&&t.buttons===0&&this.barVisibility?.poked()})}onKeyDown=e=>{if(this.barVisibility?.poked(),e.key==="Tab"){this.trapTab(e);return}if(e.ctrlKey||e.metaKey||e.altKey)return;const t=this.activeMount?.renderer;switch(e.key){case"ArrowLeft":this.step(-1);break;case"ArrowRight":this.step(1);break;case"Escape":this.query(".help-panel").hidden===!1?this.closeHelpRestoringFocus():this.close();break;case"?":this.setHelpOpen(this.query(".help-panel").hidden===!0);break;case"+":case"=":if(!t?.zoomBy)return;t.zoomBy(Ll);break;case"-":case"_":if(!t?.zoomBy)return;t.zoomBy(1/Ll);break;case"0":if(!t?.resetView)return;t.resetView();break;case"r":case"R":case"l":case"L":if(!t?.rotateBy)return;t.rotateBy(e.key.toLowerCase()==="r"?90:-90);break;default:return}e.preventDefault(),e.stopPropagation()};step(e){this.goTo(kl(this.index,e,this.items.length,this.loop))}goTo(e){!this.activeMount||e===this.index||(this.showItem(e),this.dispatch("cc-viewer-index-change",{index:e}))}rescueFocus(e){const t=this.shadowRoot?.activeElement;t instanceof HTMLElement&&e.contains(t)&&this.query(".content")?.focus({preventScroll:!0})}restoreControlFocus(e){const t=this.pendingControlFocus;this.pendingControlFocus=void 0,!(!t||this.shadowRoot?.activeElement!==this.query(".content"))&&e.find(r=>r.className===t)?.focus({preventScroll:!0})}setBarVisible=e=>{const t=this.query(".caption");e||this.rescueFocus(t),t.hidden=!e||!t.firstElementChild,this.query(".backdrop").classList.toggle("bar-hidden",!e)};showItem(e){const t=this.query(".media-controls"),r=this.shadowRoot?.activeElement;this.pendingControlFocus=r instanceof HTMLElement&&t.contains(r)?r.className:void 0,this.rescueFocus(t),this.clearRenderer(),this.currentIndex=e;const n=this.items[e],s=this.items.length;this.renderCaption(),this.setBarVisible(!0),this.query(".nav-prev").hidden=s<=1||!this.loop&&e===0,this.query(".nav-next").hidden=s<=1||!this.loop&&e===s-1;const a=this.ownerDocument.createElement("div");a.className="renderer-host",this.query(".content").append(a);const o={host:a,controller:new AbortController};this.activeMount=o,this.query(".spinner").hidden=!1,n.debugMode&&(this.refreshDebug(o),this.debugTimer=setInterval(()=>this.refreshDebug(o),Kv)),this.mountRenderer(o,n),this.renderHelp()}async mountRenderer(e,t){try{const r=await Xv(t.type);if(this.activeMount!==e){r.unmount();return}if(e.renderer=r,this.renderHelp(),r.reservesBottomBar?this.query(".viewport").classList.add("reserve-bottom-bar"):(this.barVisibility=new Bv(this.setBarVisible,void 0,void 0,this.barHeld),this.barVisibility.shown()),await r.mount(e.host,t,{signal:e.controller.signal,reportInteraction:()=>{this.activeMount===e&&this.barVisibility?.interacted()},reportError:s=>this.reportRendererError(e,s),requestDebugRefresh:()=>{t.debugMode&&this.activeMount===e&&this.refreshDebug(e)}}),this.activeMount!==e)return;const n=r.mediaControls?.()??[];for(const s of n)s.classList.add("nav-button");this.query(".media-controls").replaceChildren(...n),this.restoreControlFocus(n),this.renderHelp(),t.debugMode&&this.refreshDebug(e)}catch(r){this.reportRendererError(e,r)}finally{this.activeMount===e&&(this.query(".spinner").hidden=!0)}}reportRendererError(e,t){if(this.activeMount!==e)return;const r=this.query(".viewer-error");r.textContent=t instanceof Error?t.message:String(t),r.hidden=!1}refreshDebug(e){const t=this.query(".debug-panel"),r=e.renderer?.debugEntries?.()??[],n=(this.ownerDocument.defaultView?.navigator.language??"").startsWith("ja")?ho.ja:ho.en,s=r.map(({label:a,value:o})=>`${a}: ${o}`);t.replaceChildren(...[...s,n].map(a=>{const o=this.ownerDocument.createElement("div");return o.textContent=a,o})),t.hidden=!1}clearRenderer(){const e=this.activeMount;this.activeMount=void 0,this.barVisibility?.dispose(),this.barVisibility=void 0,this.query(".viewport").classList.remove("reserve-bottom-bar"),e&&(e.controller.abort(),e.renderer?.unmount(),e.host.remove()),clearInterval(this.debugTimer),this.debugTimer=void 0;const t=this.query(".debug-panel");t.hidden=!0,t.replaceChildren(),this.query(".media-controls").replaceChildren(),this.query(".spinner").hidden=!0;const r=this.query(".viewer-error");r.hidden=!0,r.textContent=""}}customElements.get("cc-viewer")||customElements.define("cc-viewer",es);class qc extends Nt{get slides(){return Array.from(this.querySelectorAll("qy-swiper-slide"))}viewerTagName(){return"qy-viewer"}}class Yc extends jc{}customElements.get("qy-swiper")||customElements.define("qy-swiper",qc);customElements.get("qy-swiper-slide")||customElements.define("qy-swiper-slide",Yc);class Zv extends HTMLElement{_shadowRoot;_connected=!1;constructor(){super(),this._shadowRoot=this.attachShadow({mode:"open"})}connectedCallback(){this._connected?this.render():(this._connected=!0,this.render(),this.firstUpdated())}disconnectedCallback(){this._connected=!1}attributeChangedCallback(e,t,r){t!==r&&this.render()}firstUpdated(){}html(e,...t){return e.reduce((r,n,s)=>r+n+(t[s]||""),"")}css(e,...t){return`<style>${e.reduce((r,n,s)=>r+n+(t[s]||""),"")}</style>`}updateShadowRoot(e){this._shadowRoot.innerHTML=e}query(e){return this._shadowRoot.querySelector(e)}queryAll(e){return this._shadowRoot.querySelectorAll(e)}dispatch(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}}class $v extends es{}customElements.get("qy-viewer-inner")||customElements.define("qy-viewer-inner",$v);class Zc extends Zv{_currentSlideIndex=0;_currentType="";ccViewer;items=[];static get observedAttributes(){return["currentslideindex","currenttype"]}get currentSlideIndex(){return this._currentSlideIndex}set currentSlideIndex(e){const t=e??0;this._currentSlideIndex!==t&&(this._currentSlideIndex=t,this.setAttribute("currentslideindex",String(t)))}get currentType(){return this._currentType}set currentType(e){const t=e??"";this._currentType!==t&&(this._currentType=t,t?this.setAttribute("currenttype",t):this.removeAttribute("currenttype"))}attributeChangedCallback(e,t,r){t!==r&&(e==="currentslideindex"?this._currentSlideIndex=r?Number(r):0:e==="currenttype"&&(this._currentType=r||"")),super.attributeChangedCallback(e,t,r)}async open(e,t,r){this.render();const n=this.ccViewer;this.items=Array.isArray(e)?e.slice():[],n.style.display="block",n.open(e,t,r),this.currentSlideIndex=n.index,this.currentType=this.items[n.index]?.type??""}close(){this.currentType="",this.ccViewer?.close()}firstUpdated(){this.dispatchEvent(new CustomEvent("load"))}render(){this.ccViewer||(this.updateShadowRoot(this.html`
      <style>
        :host {
          --qy-viewer-z-index: 1000;
        }

        qy-viewer-inner {
          --cc-viewer-z-index: var(--qy-viewer-z-index);
        }
      </style>
      <qy-viewer-inner></qy-viewer-inner>
    `),this.ccViewer=this.query("qy-viewer-inner"),this.ccViewer.addEventListener("cc-viewer-index-change",e=>{const{index:t}=e.detail;this.currentSlideIndex=t,this.currentType=this.items[t]?.type??""}),this.ccViewer.addEventListener("cc-viewer-close",()=>{this.items=[],this.currentType=""}))}}customElements.define("qy-viewer",Zc);function Jv(i){return i&&i.__esModule&&Object.prototype.hasOwnProperty.call(i,"default")?i.default:i}var La={exports:{}},Qv=La.exports,Cl;function e_(){return Cl||(Cl=1,(function(i,e){(function(t,r){i.exports=r()})(typeof self<"u"?self:Qv,function(){return(function(t){var r={};function n(s){if(r[s])return r[s].exports;var a=r[s]={i:s,l:!1,exports:{}};return t[s].call(a.exports,a,a.exports,n),a.l=!0,a.exports}return n.m=t,n.c=r,n.d=function(s,a,o){n.o(s,a)||Object.defineProperty(s,a,{configurable:!1,enumerable:!0,get:o})},n.n=function(s){var a=s&&s.__esModule?(function(){return s.default}):(function(){return s});return n.d(a,"a",a),a},n.o=function(s,a){return Object.prototype.hasOwnProperty.call(s,a)},n.p="",n(n.s=11)})([(function(t,l,n){var s=Array.prototype,a=Object.prototype,o={"&":"&amp;",'"':"&quot;","'":"&#39;","<":"&lt;",">":"&gt;","\\":"&#92;"},c=/[&"'<>\\]/g,l=t.exports={};function h(I,z){return a.hasOwnProperty.call(I,z)}l.hasOwnProp=h;function m(I){return o[I]}function p(I,z,W){if(W.Update||(W=new l.TemplateError(W)),W.Update(I),!z){var ae=W;W=new Error(ae.message),W.name=ae.name}return W}l._prettifyError=p;function v(I,z,W){var ae,he;I instanceof Error&&(he=I,I=he.name+": "+he.message),Object.setPrototypeOf?(ae=new Error(I),Object.setPrototypeOf(ae,v.prototype)):(ae=this,Object.defineProperty(ae,"message",{enumerable:!1,writable:!0,value:I})),Object.defineProperty(ae,"name",{value:"Template render error"}),Error.captureStackTrace&&Error.captureStackTrace(ae,this.constructor);var Le;if(he){var Me=Object.getOwnPropertyDescriptor(he,"stack");Le=Me&&(Me.get||function(){return Me.value}),Le||(Le=function(){return he.stack})}else{var ze=new Error(I).stack;Le=function(){return ze}}return Object.defineProperty(ae,"stack",{get:function(){return Le.call(ae)}}),Object.defineProperty(ae,"cause",{value:he}),ae.lineno=z,ae.colno=W,ae.firstUpdate=!0,ae.Update=function(Q){var Z="("+(Q||"unknown path")+")";return this.firstUpdate&&(this.lineno&&this.colno?Z+=" [Line "+this.lineno+", Column "+this.colno+"]":this.lineno&&(Z+=" [Line "+this.lineno+"]")),Z+=`
 `,this.firstUpdate&&(Z+=" "),this.message=Z+(this.message||""),this.firstUpdate=!1,this},ae}Object.setPrototypeOf?Object.setPrototypeOf(v.prototype,Error.prototype):v.prototype=Object.create(Error.prototype,{constructor:{value:v}}),l.TemplateError=v;function y(I){return I.replace(c,m)}l.escape=y;function f(I){return a.toString.call(I)==="[object Function]"}l.isFunction=f;function u(I){return a.toString.call(I)==="[object Array]"}l.isArray=u;function d(I){return a.toString.call(I)==="[object String]"}l.isString=d;function S(I){return a.toString.call(I)==="[object Object]"}l.isObject=S;function A(I){return I?typeof I=="string"?I.split("."):[I]:[]}function b(I){var z=A(I);return function(W){for(var ae=W,he=0;he<z.length;he++){var Le=z[he];if(h(ae,Le))ae=ae[Le];else return}return ae}}l.getAttrGetter=b;function g(I,z,W){for(var ae={},he=f(z)?z:b(z),Le=0;Le<I.length;Le++){var Me=I[Le],ze=he(Me,Le);if(ze===void 0&&W===!0)throw new TypeError('groupby: attribute "'+z+'" resolved to undefined');(ae[ze]||(ae[ze]=[])).push(Me)}return ae}l.groupBy=g;function x(I){return Array.prototype.slice.call(I)}l.toArray=x;function w(I){var z=[];if(!I)return z;for(var W=I.length,ae=x(arguments).slice(1),he=-1;++he<W;)D(ae,I[he])===-1&&z.push(I[he]);return z}l.without=w;function _(I,z){for(var W="",ae=0;ae<z;ae++)W+=I;return W}l.repeat=_;function M(I,z,W){if(I!=null){if(s.forEach&&I.forEach===s.forEach)I.forEach(z,W);else if(I.length===+I.length)for(var ae=0,he=I.length;ae<he;ae++)z.call(W,I[ae],ae,I)}}l.each=M;function T(I,z){var W=[];if(I==null)return W;if(s.map&&I.map===s.map)return I.map(z);for(var ae=0;ae<I.length;ae++)W[W.length]=z(I[ae],ae);return I.length===+I.length&&(W.length=I.length),W}l.map=T;function R(I,z,W){var ae=-1;function he(){ae++,ae<I.length?z(I[ae],ae,he,W):W()}he()}l.asyncIter=R;function C(I,z,W){var ae=N(I||{}),he=ae.length,Le=-1;function Me(){Le++;var ze=ae[Le];Le<he?z(ze,I[ze],Le,he,Me):W()}Me()}l.asyncFor=C;function D(I,z,W){return Array.prototype.indexOf.call(I||[],z,W)}l.indexOf=D;function N(I){var z=[];for(var W in I)h(I,W)&&z.push(W);return z}l.keys=N;function U(I){return N(I).map(function(z){return[z,I[z]]})}l._entries=U;function k(I){return N(I).map(function(z){return I[z]})}l._values=k;function P(I,z){return I=I||{},N(z).forEach(function(W){I[W]=z[W]}),I}l._assign=l.extend=P;function F(I,z){if(u(z)||d(z))return z.indexOf(I)!==-1;if(S(z))return I in z;throw new Error('Cannot use "in" operator to search for "'+I+'" in unexpected types.')}l.inOperator=F}),(function(t,r,n){function s(d,S){for(var A=0;A<S.length;A++){var b=S[A];b.enumerable=b.enumerable||!1,b.configurable=!0,"value"in b&&(b.writable=!0),Object.defineProperty(d,o(b.key),b)}}function a(d,S,A){return S&&s(d.prototype,S),Object.defineProperty(d,"prototype",{writable:!1}),d}function o(d){var S=c(d,"string");return typeof S=="symbol"?S:String(S)}function c(d,S){if(typeof d!="object"||d===null)return d;var A=d[Symbol.toPrimitive];if(A!==void 0){var b=A.call(d,S);if(typeof b!="object")return b;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(d)}function l(d,S){d.prototype=Object.create(S.prototype),d.prototype.constructor=d,h(d,S)}function h(d,S){return h=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(A,b){return A.__proto__=b,A},h(d,S)}var m=n(16),p=n(0);function v(d,S){return typeof d!="function"||typeof S!="function"?S:function(){var A=this.parent;this.parent=d;var b=S.apply(this,arguments);return this.parent=A,b}}function y(d,S,A){A=A||{},p.keys(A).forEach(function(g){A[g]=v(d.prototype[g],A[g])});var b=(function(g){l(x,g);function x(){return g.apply(this,arguments)||this}return a(x,[{key:"typename",get:function(){return S}}]),x})(d);return p._assign(b.prototype,A),b}var f=(function(){function d(){this.init.apply(this,arguments)}var S=d.prototype;return S.init=function(){},d.extend=function(A,b){return typeof A=="object"&&(b=A,A="anonymous"),y(this,A,b)},a(d,[{key:"typename",get:function(){return this.constructor.name}}]),d})(),u=(function(d){l(S,d);function S(){var b,g;return g=d.call(this)||this,(b=g).init.apply(b,arguments),g}var A=S.prototype;return A.init=function(){},S.extend=function(b,g){return typeof b=="object"&&(g=b,b="anonymous"),y(this,b,g)},a(S,[{key:"typename",get:function(){return this.constructor.name}}]),S})(m);t.exports={Obj:f,EmitterObj:u}}),(function(t,r,n){var s=n(0),a=Array.from,o=typeof Symbol=="function"&&Symbol.iterator&&typeof a=="function",c=(function(){function T(C,D){this.variables=Object.create(null),this.parent=C,this.topLevel=!1,this.isolateWrites=D}var R=T.prototype;return R.set=function(C,D,N){var U=C.split("."),k=this.variables,P=this;if(N&&(P=this.resolve(U[0],!0))){P.set(C,D);return}for(var F=0;F<U.length-1;F++){var I=U[F];k[I]||(k[I]={}),k=k[I]}k[U[U.length-1]]=D},R.get=function(C){var D=this.variables[C];return D!==void 0?D:null},R.lookup=function(C){var D=this.parent,N=this.variables[C];return N!==void 0?N:D&&D.lookup(C)},R.resolve=function(C,D){var N=D&&this.isolateWrites?void 0:this.parent,U=this.variables[C];return U!==void 0?this:N&&N.resolve(C)},R.push=function(C){return new T(this,C)},R.pop=function(){return this.parent},T})();function l(T,R,C){return function(){for(var D=arguments.length,N=new Array(D),U=0;U<D;U++)N[U]=arguments[U];var k=v(N),P,F=p(N);if(k>T.length)P=N.slice(0,T.length),N.slice(P.length,k).forEach(function(W,ae){ae<R.length&&(F[R[ae]]=W)}),P.push(F);else if(k<T.length){P=N.slice(0,k);for(var I=k;I<T.length;I++){var z=T[I];P.push(F[z]),delete F[z]}P.push(F)}else P=N;return C.apply(this,P)}}function h(T){return T.__keywords=!0,T}function m(T){return T&&Object.prototype.hasOwnProperty.call(T,"__keywords")}function p(T){var R=T.length;if(R){var C=T[R-1];if(m(C))return C}return{}}function v(T){var R=T.length;if(R===0)return 0;var C=T[R-1];return m(C)?R-1:R}function y(T){if(typeof T!="string")return T;this.val=T,this.length=T.length}y.prototype=Object.create(String.prototype,{length:{writable:!0,configurable:!0,value:0}}),y.prototype.valueOf=function(){return this.val},y.prototype.toString=function(){return this.val};function f(T,R){return T instanceof y?new y(R):R.toString()}function u(T){var R=typeof T;return R==="string"?new y(T):R!=="function"?T:function(C){var D=T.apply(this,arguments);return typeof D=="string"?new y(D):D}}function d(T,R){return T=T??"",R&&!(T instanceof y)&&(T=s.escape(T.toString())),T}function S(T,R,C){if(T==null)throw new s.TemplateError("attempted to output null or undefined value",R+1,C+1);return T}function A(T,R){if(T!=null)return typeof T[R]=="function"?function(){for(var C=arguments.length,D=new Array(C),N=0;N<C;N++)D[N]=arguments[N];return T[R].apply(T,D)}:T[R]}function b(T,R,C,D){if(T){if(typeof T!="function")throw new Error("Unable to call `"+R+"`, which is not a function")}else throw new Error("Unable to call `"+R+"`, which is undefined or falsey");return T.apply(C,D)}function g(T,R,C){var D=R.lookup(C);return D!==void 0?D:T.lookup(C)}function x(T,R,C){return T.lineno?T:new s.TemplateError(T,R,C)}function w(T,R,C,D){if(s.isArray(T)){var N=T.length;s.asyncIter(T,function(U,k,P){switch(R){case 1:C(U,k,N,P);break;case 2:C(U[0],U[1],k,N,P);break;case 3:C(U[0],U[1],U[2],k,N,P);break;default:U.push(k,N,P),C.apply(this,U)}},D)}else s.asyncFor(T,function(U,k,P,F,I){C(U,k,P,F,I)},D)}function _(T,R,C,D){var N=0,U,k;function P(he,Le){N++,k[he]=Le,N===U&&D(null,k.join(""))}if(s.isArray(T))if(U=T.length,k=new Array(U),U===0)D(null,"");else for(var F=0;F<T.length;F++){var I=T[F];switch(R){case 1:C(I,F,U,P);break;case 2:C(I[0],I[1],F,U,P);break;case 3:C(I[0],I[1],I[2],F,U,P);break;default:I.push(F,U,P),C.apply(this,I)}}else{var z=s.keys(T||{});if(U=z.length,k=new Array(U),U===0)D(null,"");else for(var W=0;W<z.length;W++){var ae=z[W];C(ae,T[ae],W,U,P)}}}function M(T){return typeof T!="object"||T===null||s.isArray(T)?T:o&&Symbol.iterator in T?a(T):T}t.exports={Frame:c,makeMacro:l,makeKeywordArgs:h,numArgs:v,suppressValue:d,ensureDefined:S,memberLookup:A,contextOrFrameLookup:g,callWrap:b,handleError:x,isArray:s.isArray,keys:s.keys,SafeString:y,copySafeness:f,markSafe:u,asyncEach:w,asyncAll:_,inOperator:s.inOperator,fromIterator:M}}),(function(t,r,n){function s(J,de){for(var fe=0;fe<de.length;fe++){var _e=de[fe];_e.enumerable=_e.enumerable||!1,_e.configurable=!0,"value"in _e&&(_e.writable=!0),Object.defineProperty(J,o(_e.key),_e)}}function a(J,de,fe){return de&&s(J.prototype,de),Object.defineProperty(J,"prototype",{writable:!1}),J}function o(J){var de=c(J,"string");return typeof de=="symbol"?de:String(de)}function c(J,de){if(typeof J!="object"||J===null)return J;var fe=J[Symbol.toPrimitive];if(fe!==void 0){var _e=fe.call(J,de);if(typeof _e!="object")return _e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(J)}function l(J,de){J.prototype=Object.create(de.prototype),J.prototype.constructor=J,h(J,de)}function h(J,de){return h=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(fe,_e){return fe.__proto__=_e,fe},h(J,de)}var m=n(1),p=m.Obj;function v(J,de,fe){J instanceof de&&fe.push(J),J instanceof y&&J.findAll(de,fe)}var y=(function(J){l(de,J);function de(){return J.apply(this,arguments)||this}var fe=de.prototype;return fe.init=function(_e,Ce){for(var V=arguments,se=this,ce=arguments.length,Te=new Array(ce>2?ce-2:0),Ae=2;Ae<ce;Ae++)Te[Ae-2]=arguments[Ae];this.lineno=_e,this.colno=Ce,this.fields.forEach(function(le,Be){var Re=V[Be+2];Re===void 0&&(Re=null),se[le]=Re})},fe.findAll=function(_e,Ce){var V=this;return Ce=Ce||[],this instanceof u?this.children.forEach(function(se){return v(se,_e,Ce)}):this.fields.forEach(function(se){return v(V[se],_e,Ce)}),Ce},fe.iterFields=function(_e){var Ce=this;this.fields.forEach(function(V){_e(Ce[V],V)})},de})(p),f=(function(J){l(de,J);function de(){return J.apply(this,arguments)||this}return a(de,[{key:"typename",get:function(){return"Value"}},{key:"fields",get:function(){return["value"]}}]),de})(y),u=(function(J){l(de,J);function de(){return J.apply(this,arguments)||this}var fe=de.prototype;return fe.init=function(_e,Ce,V){J.prototype.init.call(this,_e,Ce,V||[])},fe.addChild=function(_e){this.children.push(_e)},a(de,[{key:"typename",get:function(){return"NodeList"}},{key:"fields",get:function(){return["children"]}}]),de})(y),d=u.extend("Root"),S=f.extend("Literal"),A=f.extend("Symbol"),b=u.extend("Group"),g=u.extend("Array"),x=y.extend("Pair",{fields:["key","value"]}),w=u.extend("Dict"),_=y.extend("LookupVal",{fields:["target","val"]}),M=y.extend("If",{fields:["cond","body","else_"]}),T=M.extend("IfAsync"),R=y.extend("InlineIf",{fields:["cond","body","else_"]}),C=y.extend("For",{fields:["arr","name","body","else_"]}),D=C.extend("AsyncEach"),N=C.extend("AsyncAll"),U=y.extend("Macro",{fields:["name","args","body"]}),k=U.extend("Caller"),P=y.extend("Import",{fields:["template","target","withContext"]}),F=(function(J){l(de,J);function de(){return J.apply(this,arguments)||this}var fe=de.prototype;return fe.init=function(_e,Ce,V,se,ce){J.prototype.init.call(this,_e,Ce,V,se||new u,ce)},a(de,[{key:"typename",get:function(){return"FromImport"}},{key:"fields",get:function(){return["template","names","withContext"]}}]),de})(y),I=y.extend("FunCall",{fields:["name","args"]}),z=I.extend("Filter"),W=z.extend("FilterAsync",{fields:["name","args","symbol"]}),ae=w.extend("KeywordArgs"),he=y.extend("Block",{fields:["name","body"]}),Le=y.extend("Super",{fields:["blockName","symbol"]}),Me=y.extend("TemplateRef",{fields:["template"]}),ze=Me.extend("Extends"),Q=y.extend("Include",{fields:["template","ignoreMissing"]}),Z=y.extend("Set",{fields:["targets","value"]}),ne=y.extend("Switch",{fields:["expr","cases","default"]}),oe=y.extend("Case",{fields:["cond","body"]}),re=u.extend("Output"),xe=y.extend("Capture",{fields:["body"]}),je=S.extend("TemplateData"),Xe=y.extend("UnaryOp",{fields:["target"]}),Ne=y.extend("BinOp",{fields:["left","right"]}),ct=Ne.extend("In"),H=Ne.extend("Is"),ie=Ne.extend("Or"),ue=Ne.extend("And"),ye=Xe.extend("Not"),Oe=Ne.extend("Add"),Ee=Ne.extend("Concat"),B=Ne.extend("Sub"),ke=Ne.extend("Mul"),Ge=Ne.extend("Div"),O=Ne.extend("FloorDiv"),E=Ne.extend("Mod"),K=Ne.extend("Pow"),$=Xe.extend("Neg"),te=Xe.extend("Pos"),ve=y.extend("Compare",{fields:["expr","ops"]}),be=y.extend("CompareOperand",{fields:["expr","type"]}),j=y.extend("CallExtension",{init:function(J,de,fe,_e){this.parent(),this.extName=J.__name||J,this.prop=de,this.args=fe||new u,this.contentArgs=_e||[],this.autoescape=J.autoescape},fields:["extName","prop","args","contentArgs"]}),me=j.extend("CallExtensionAsync");function pe(J,de,fe){var _e=J.split(`
`);_e.forEach(function(Ce,V){Ce&&(fe&&V>0||!fe)&&process.stdout.write(" ".repeat(de));var se=V===_e.length-1?"":`
`;process.stdout.write(""+Ce+se)})}function Pe(J,de){if(de=de||0,pe(J.typename+": ",de),J instanceof u)pe(`
`),J.children.forEach(function(Ce){Pe(Ce,de+2)});else if(J instanceof j)pe(J.extName+"."+J.prop+`
`),J.args&&Pe(J.args,de+2),J.contentArgs&&J.contentArgs.forEach(function(Ce){Pe(Ce,de+2)});else{var fe=[],_e=null;J.iterFields(function(Ce,V){Ce instanceof y?fe.push([V,Ce]):(_e=_e||{},_e[V]=Ce)}),_e?pe(JSON.stringify(_e,null,2)+`
`,null,!0):pe(`
`),fe.forEach(function(Ce){var V=Ce[0],se=Ce[1];pe("["+V+"] =>",de+2),Pe(se,de+4)})}}t.exports={Node:y,Root:d,NodeList:u,Value:f,Literal:S,Symbol:A,Group:b,Array:g,Pair:x,Dict:w,Output:re,Capture:xe,TemplateData:je,If:M,IfAsync:T,InlineIf:R,For:C,AsyncEach:D,AsyncAll:N,Macro:U,Caller:k,Import:P,FromImport:F,FunCall:I,Filter:z,FilterAsync:W,KeywordArgs:ae,Block:he,Super:Le,Extends:ze,Include:Q,Set:Z,Switch:ne,Case:oe,LookupVal:_,BinOp:Ne,In:ct,Is:H,Or:ie,And:ue,Not:ye,Add:Oe,Concat:Ee,Sub:B,Mul:ke,Div:Ge,FloorDiv:O,Mod:E,Pow:K,Neg:$,Pos:te,Compare:ve,CompareOperand:be,CallExtension:j,CallExtensionAsync:me,printNodes:Pe}}),(function(t,r){}),(function(t,r,n){function s(S,A){S.prototype=Object.create(A.prototype),S.prototype.constructor=S,a(S,A)}function a(S,A){return a=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(b,g){return b.__proto__=g,b},a(S,A)}var o=n(8),c=n(17),l=n(3),h=n(0),m=h.TemplateError,p=n(2),v=p.Frame,y=n(1),f=y.Obj,u={"==":"==","===":"===","!=":"!=","!==":"!==","<":"<",">":">","<=":"<=",">=":">="},d=(function(S){s(A,S);function A(){return S.apply(this,arguments)||this}var b=A.prototype;return b.init=function(g,x){this.templateName=g,this.codebuf=[],this.lastId=0,this.buffer=null,this.bufferStack=[],this._scopeClosers="",this.inBlock=!1,this.throwOnUndefined=x},b.fail=function(g,x,w){throw x!==void 0&&(x+=1),w!==void 0&&(w+=1),new m(g,x,w)},b._pushBuffer=function(){var g=this._tmpid();return this.bufferStack.push(this.buffer),this.buffer=g,this._emit("var "+this.buffer+' = "";'),g},b._popBuffer=function(){this.buffer=this.bufferStack.pop()},b._emit=function(g){this.codebuf.push(g)},b._emitLine=function(g){this._emit(g+`
`)},b._emitLines=function(){for(var g=this,x=arguments.length,w=new Array(x),_=0;_<x;_++)w[_]=arguments[_];w.forEach(function(M){return g._emitLine(M)})},b._emitFuncBegin=function(g,x){this.buffer="output",this._scopeClosers="",this._emitLine("function "+x+"(env, context, frame, runtime, cb) {"),this._emitLine("var lineno = "+g.lineno+";"),this._emitLine("var colno = "+g.colno+";"),this._emitLine("var "+this.buffer+' = "";'),this._emitLine("try {")},b._emitFuncEnd=function(g){g||this._emitLine("cb(null, "+this.buffer+");"),this._closeScopeLevels(),this._emitLine("} catch (e) {"),this._emitLine("  cb(runtime.handleError(e, lineno, colno));"),this._emitLine("}"),this._emitLine("}"),this.buffer=null},b._addScopeLevel=function(){this._scopeClosers+="})"},b._closeScopeLevels=function(){this._emitLine(this._scopeClosers+";"),this._scopeClosers=""},b._withScopedSyntax=function(g){var x=this._scopeClosers;this._scopeClosers="",g.call(this),this._closeScopeLevels(),this._scopeClosers=x},b._makeCallback=function(g){var x=this._tmpid();return"function("+x+(g?","+g:"")+`) {
if(`+x+") { cb("+x+"); return; }"},b._tmpid=function(){return this.lastId++,"t_"+this.lastId},b._templateName=function(){return this.templateName==null?"undefined":JSON.stringify(this.templateName)},b._compileChildren=function(g,x){var w=this;g.children.forEach(function(_){w.compile(_,x)})},b._compileAggregate=function(g,x,w,_){var M=this;w&&this._emit(w),g.children.forEach(function(T,R){R>0&&M._emit(","),M.compile(T,x)}),_&&this._emit(_)},b._compileExpression=function(g,x){this.assertType(g,l.Literal,l.Symbol,l.Group,l.Array,l.Dict,l.FunCall,l.Caller,l.Filter,l.LookupVal,l.Compare,l.InlineIf,l.In,l.Is,l.And,l.Or,l.Not,l.Add,l.Concat,l.Sub,l.Mul,l.Div,l.FloorDiv,l.Mod,l.Pow,l.Neg,l.Pos,l.Compare,l.NodeList),this.compile(g,x)},b.assertType=function(g){for(var x=arguments.length,w=new Array(x>1?x-1:0),_=1;_<x;_++)w[_-1]=arguments[_];w.some(function(M){return g instanceof M})||this.fail("assertType: invalid type: "+g.typename,g.lineno,g.colno)},b.compileCallExtension=function(g,x,w){var _=this,M=g.args,T=g.contentArgs,R=typeof g.autoescape=="boolean"?g.autoescape:!0;if(w||this._emit(this.buffer+" += runtime.suppressValue("),this._emit('env.getExtension("'+g.extName+'")["'+g.prop+'"]('),this._emit("context"),(M||T)&&this._emit(","),M&&(M instanceof l.NodeList||this.fail("compileCallExtension: arguments must be a NodeList, use `parser.parseSignature`"),M.children.forEach(function(D,N){_._compileExpression(D,x),(N!==M.children.length-1||T.length)&&_._emit(",")})),T.length&&T.forEach(function(D,N){if(N>0&&_._emit(","),D){_._emitLine("function(cb) {"),_._emitLine("if(!cb) { cb = function(err) { if(err) { throw err; }}}");var U=_._pushBuffer();_._withScopedSyntax(function(){_.compile(D,x),_._emitLine("cb(null, "+U+");")}),_._popBuffer(),_._emitLine("return "+U+";"),_._emitLine("}")}else _._emit("null")}),w){var C=this._tmpid();this._emitLine(", "+this._makeCallback(C)),this._emitLine(this.buffer+" += runtime.suppressValue("+C+", "+R+" && env.opts.autoescape);"),this._addScopeLevel()}else this._emit(")"),this._emit(", "+R+` && env.opts.autoescape);
`)},b.compileCallExtensionAsync=function(g,x){this.compileCallExtension(g,x,!0)},b.compileNodeList=function(g,x){this._compileChildren(g,x)},b.compileLiteral=function(g){if(typeof g.value=="string"){var x=g.value.replace(/\\/g,"\\\\");x=x.replace(/"/g,'\\"'),x=x.replace(/\n/g,"\\n"),x=x.replace(/\r/g,"\\r"),x=x.replace(/\t/g,"\\t"),x=x.replace(/\u2028/g,"\\u2028"),this._emit('"'+x+'"')}else g.value===null?this._emit("null"):this._emit(g.value.toString())},b.compileSymbol=function(g,x){var w=g.value,_=x.lookup(w);_?this._emit(_):this._emit('runtime.contextOrFrameLookup(context, frame, "'+w+'")')},b.compileGroup=function(g,x){this._compileAggregate(g,x,"(",")")},b.compileArray=function(g,x){this._compileAggregate(g,x,"[","]")},b.compileDict=function(g,x){this._compileAggregate(g,x,"{","}")},b.compilePair=function(g,x){var w=g.key,_=g.value;w instanceof l.Symbol?w=new l.Literal(w.lineno,w.colno,w.value):w instanceof l.Literal&&typeof w.value=="string"||this.fail("compilePair: Dict keys must be strings or names",w.lineno,w.colno),this.compile(w,x),this._emit(": "),this._compileExpression(_,x)},b.compileInlineIf=function(g,x){this._emit("("),this.compile(g.cond,x),this._emit("?"),this.compile(g.body,x),this._emit(":"),g.else_!==null?this.compile(g.else_,x):this._emit('""'),this._emit(")")},b.compileIn=function(g,x){this._emit("runtime.inOperator("),this.compile(g.left,x),this._emit(","),this.compile(g.right,x),this._emit(")")},b.compileIs=function(g,x){var w=g.right.name?g.right.name.value:g.right.value;this._emit('env.getTest("'+w+'").call(context, '),this.compile(g.left,x),g.right.args&&(this._emit(","),this.compile(g.right.args,x)),this._emit(") === true")},b._binOpEmitter=function(g,x,w){this.compile(g.left,x),this._emit(w),this.compile(g.right,x)},b.compileOr=function(g,x){return this._binOpEmitter(g,x," || ")},b.compileAnd=function(g,x){return this._binOpEmitter(g,x," && ")},b.compileAdd=function(g,x){return this._binOpEmitter(g,x," + ")},b.compileConcat=function(g,x){return this._binOpEmitter(g,x,' + "" + ')},b.compileSub=function(g,x){return this._binOpEmitter(g,x," - ")},b.compileMul=function(g,x){return this._binOpEmitter(g,x," * ")},b.compileDiv=function(g,x){return this._binOpEmitter(g,x," / ")},b.compileMod=function(g,x){return this._binOpEmitter(g,x," % ")},b.compileNot=function(g,x){this._emit("!"),this.compile(g.target,x)},b.compileFloorDiv=function(g,x){this._emit("Math.floor("),this.compile(g.left,x),this._emit(" / "),this.compile(g.right,x),this._emit(")")},b.compilePow=function(g,x){this._emit("Math.pow("),this.compile(g.left,x),this._emit(", "),this.compile(g.right,x),this._emit(")")},b.compileNeg=function(g,x){this._emit("-"),this.compile(g.target,x)},b.compilePos=function(g,x){this._emit("+"),this.compile(g.target,x)},b.compileCompare=function(g,x){var w=this;this.compile(g.expr,x),g.ops.forEach(function(_){w._emit(" "+u[_.type]+" "),w.compile(_.expr,x)})},b.compileLookupVal=function(g,x){this._emit("runtime.memberLookup(("),this._compileExpression(g.target,x),this._emit("),"),this._compileExpression(g.val,x),this._emit(")")},b._getNodeName=function(g){switch(g.typename){case"Symbol":return g.value;case"FunCall":return"the return value of ("+this._getNodeName(g.name)+")";case"LookupVal":return this._getNodeName(g.target)+'["'+this._getNodeName(g.val)+'"]';case"Literal":return g.value.toString();default:return"--expression--"}},b.compileFunCall=function(g,x){this._emit("(lineno = "+g.lineno+", colno = "+g.colno+", "),this._emit("runtime.callWrap("),this._compileExpression(g.name,x),this._emit(', "'+this._getNodeName(g.name).replace(/"/g,'\\"')+'", context, '),this._compileAggregate(g.args,x,"[","])"),this._emit(")")},b.compileFilter=function(g,x){var w=g.name;this.assertType(w,l.Symbol),this._emit('env.getFilter("'+w.value+'").call(context, '),this._compileAggregate(g.args,x),this._emit(")")},b.compileFilterAsync=function(g,x){var w=g.name,_=g.symbol.value;this.assertType(w,l.Symbol),x.set(_,_),this._emit('env.getFilter("'+w.value+'").call(context, '),this._compileAggregate(g.args,x),this._emitLine(", "+this._makeCallback(_)),this._addScopeLevel()},b.compileKeywordArgs=function(g,x){this._emit("runtime.makeKeywordArgs("),this.compileDict(g,x),this._emit(")")},b.compileSet=function(g,x){var w=this,_=[];g.targets.forEach(function(M){var T=M.value,R=x.lookup(T);R==null&&(R=w._tmpid(),w._emitLine("var "+R+";")),_.push(R)}),g.value?(this._emit(_.join(" = ")+" = "),this._compileExpression(g.value,x),this._emitLine(";")):(this._emit(_.join(" = ")+" = "),this.compile(g.body,x),this._emitLine(";")),g.targets.forEach(function(M,T){var R=_[T],C=M.value;w._emitLine('frame.set("'+C+'", '+R+", true);"),w._emitLine("if(frame.topLevel) {"),w._emitLine('context.setVariable("'+C+'", '+R+");"),w._emitLine("}"),C.charAt(0)!=="_"&&(w._emitLine("if(frame.topLevel) {"),w._emitLine('context.addExport("'+C+'", '+R+");"),w._emitLine("}"))})},b.compileSwitch=function(g,x){var w=this;this._emit("switch ("),this.compile(g.expr,x),this._emit(") {"),g.cases.forEach(function(_,M){w._emit("case "),w.compile(_.cond,x),w._emit(": "),w.compile(_.body,x),_.body.children.length&&w._emitLine("break;")}),g.default&&(this._emit("default:"),this.compile(g.default,x)),this._emit("}")},b.compileIf=function(g,x,w){var _=this;this._emit("if("),this._compileExpression(g.cond,x),this._emitLine(") {"),this._withScopedSyntax(function(){_.compile(g.body,x),w&&_._emit("cb()")}),g.else_?(this._emitLine(`}
else {`),this._withScopedSyntax(function(){_.compile(g.else_,x),w&&_._emit("cb()")})):w&&(this._emitLine(`}
else {`),this._emit("cb()")),this._emitLine("}")},b.compileIfAsync=function(g,x){this._emit("(function(cb) {"),this.compileIf(g,x,!0),this._emit("})("+this._makeCallback()),this._addScopeLevel()},b._emitLoopBindings=function(g,x,w,_){var M=this,T=[{name:"index",val:w+" + 1"},{name:"index0",val:w},{name:"revindex",val:_+" - "+w},{name:"revindex0",val:_+" - "+w+" - 1"},{name:"first",val:w+" === 0"},{name:"last",val:w+" === "+_+" - 1"},{name:"length",val:_}];T.forEach(function(R){M._emitLine('frame.set("loop.'+R.name+'", '+R.val+");")})},b.compileFor=function(g,x){var w=this,_=this._tmpid(),M=this._tmpid(),T=this._tmpid();if(x=x.push(),this._emitLine("frame = frame.push();"),this._emit("var "+T+" = "),this._compileExpression(g.arr,x),this._emitLine(";"),this._emit("if("+T+") {"),this._emitLine(T+" = runtime.fromIterator("+T+");"),g.name instanceof l.Array){this._emitLine("var "+_+";"),this._emitLine("if(runtime.isArray("+T+")) {"),this._emitLine("var "+M+" = "+T+".length;"),this._emitLine("for("+_+"=0; "+_+" < "+T+".length; "+_+"++) {"),g.name.children.forEach(function(P,F){var I=w._tmpid();w._emitLine("var "+I+" = "+T+"["+_+"]["+F+"];"),w._emitLine('frame.set("'+P+'", '+T+"["+_+"]["+F+"]);"),x.set(g.name.children[F].value,I)}),this._emitLoopBindings(g,T,_,M),this._withScopedSyntax(function(){w.compile(g.body,x)}),this._emitLine("}"),this._emitLine("} else {");var R=g.name.children,C=R[0],D=R[1],N=this._tmpid(),U=this._tmpid();x.set(C.value,N),x.set(D.value,U),this._emitLine(_+" = -1;"),this._emitLine("var "+M+" = runtime.keys("+T+").length;"),this._emitLine("for(var "+N+" in "+T+") {"),this._emitLine(_+"++;"),this._emitLine("var "+U+" = "+T+"["+N+"];"),this._emitLine('frame.set("'+C.value+'", '+N+");"),this._emitLine('frame.set("'+D.value+'", '+U+");"),this._emitLoopBindings(g,T,_,M),this._withScopedSyntax(function(){w.compile(g.body,x)}),this._emitLine("}"),this._emitLine("}")}else{var k=this._tmpid();x.set(g.name.value,k),this._emitLine("var "+M+" = "+T+".length;"),this._emitLine("for(var "+_+"=0; "+_+" < "+T+".length; "+_+"++) {"),this._emitLine("var "+k+" = "+T+"["+_+"];"),this._emitLine('frame.set("'+g.name.value+'", '+k+");"),this._emitLoopBindings(g,T,_,M),this._withScopedSyntax(function(){w.compile(g.body,x)}),this._emitLine("}")}this._emitLine("}"),g.else_&&(this._emitLine("if (!"+M+") {"),this.compile(g.else_,x),this._emitLine("}")),this._emitLine("frame = frame.pop();")},b._compileAsyncLoop=function(g,x,w){var _=this,M=this._tmpid(),T=this._tmpid(),R=this._tmpid(),C=w?"asyncAll":"asyncEach";if(x=x.push(),this._emitLine("frame = frame.push();"),this._emit("var "+R+" = runtime.fromIterator("),this._compileExpression(g.arr,x),this._emitLine(");"),g.name instanceof l.Array){var D=g.name.children.length;this._emit("runtime."+C+"("+R+", "+D+", function("),g.name.children.forEach(function(k){_._emit(k.value+",")}),this._emit(M+","+T+",next) {"),g.name.children.forEach(function(k){var P=k.value;x.set(P,P),_._emitLine('frame.set("'+P+'", '+P+");")})}else{var N=g.name.value;this._emitLine("runtime."+C+"("+R+", 1, function("+N+", "+M+", "+T+",next) {"),this._emitLine('frame.set("'+N+'", '+N+");"),x.set(N,N)}this._emitLoopBindings(g,R,M,T),this._withScopedSyntax(function(){var k;w&&(k=_._pushBuffer()),_.compile(g.body,x),_._emitLine("next("+M+(k?","+k:"")+");"),w&&_._popBuffer()});var U=this._tmpid();this._emitLine("}, "+this._makeCallback(U)),this._addScopeLevel(),w&&this._emitLine(this.buffer+" += "+U+";"),g.else_&&(this._emitLine("if (!"+R+".length) {"),this.compile(g.else_,x),this._emitLine("}")),this._emitLine("frame = frame.pop();")},b.compileAsyncEach=function(g,x){this._compileAsyncLoop(g,x)},b.compileAsyncAll=function(g,x){this._compileAsyncLoop(g,x,!0)},b._compileMacro=function(g,x){var w=this,_=[],M=null,T="macro_"+this._tmpid(),R=x!==void 0;g.args.children.forEach(function(P,F){F===g.args.children.length-1&&P instanceof l.Dict?M=P:(w.assertType(P,l.Symbol),_.push(P))});var C=[].concat(_.map(function(P){return"l_"+P.value}),["kwargs"]),D=_.map(function(P){return'"'+P.value+'"'}),N=(M&&M.children||[]).map(function(P){return'"'+P.key.value+'"'}),U;R?U=x.push(!0):U=new v,this._emitLines("var "+T+" = runtime.makeMacro(","["+D.join(", ")+"], ","["+N.join(", ")+"], ","function ("+C.join(", ")+") {","var callerFrame = frame;","frame = "+(R?"frame.push(true);":"new runtime.Frame();"),"kwargs = kwargs || {};",'if (Object.prototype.hasOwnProperty.call(kwargs, "caller")) {','frame.set("caller", kwargs.caller); }'),_.forEach(function(P){w._emitLine('frame.set("'+P.value+'", l_'+P.value+");"),U.set(P.value,"l_"+P.value)}),M&&M.children.forEach(function(P){var F=P.key.value;w._emit('frame.set("'+F+'", '),w._emit('Object.prototype.hasOwnProperty.call(kwargs, "'+F+'")'),w._emit(' ? kwargs["'+F+'"] : '),w._compileExpression(P.value,U),w._emit(");")});var k=this._pushBuffer();return this._withScopedSyntax(function(){w.compile(g.body,U)}),this._emitLine("frame = "+(R?"frame.pop();":"callerFrame;")),this._emitLine("return new runtime.SafeString("+k+");"),this._emitLine("});"),this._popBuffer(),T},b.compileMacro=function(g,x){var w=this._compileMacro(g),_=g.name.value;x.set(_,w),x.parent?this._emitLine('frame.set("'+_+'", '+w+");"):(g.name.value.charAt(0)!=="_"&&this._emitLine('context.addExport("'+_+'");'),this._emitLine('context.setVariable("'+_+'", '+w+");"))},b.compileCaller=function(g,x){this._emit("(function (){");var w=this._compileMacro(g,x);this._emit("return "+w+";})()")},b._compileGetTemplate=function(g,x,w,_){var M=this._tmpid(),T=this._templateName(),R=this._makeCallback(M),C=w?"true":"false",D=_?"true":"false";return this._emit("env.getTemplate("),this._compileExpression(g.template,x),this._emitLine(", "+C+", "+T+", "+D+", "+R),M},b.compileImport=function(g,x){var w=g.target.value,_=this._compileGetTemplate(g,x,!1,!1);this._addScopeLevel(),this._emitLine(_+".getExported("+(g.withContext?"context.getVariables(), frame, ":"")+this._makeCallback(_)),this._addScopeLevel(),x.set(w,_),x.parent?this._emitLine('frame.set("'+w+'", '+_+");"):this._emitLine('context.setVariable("'+w+'", '+_+");")},b.compileFromImport=function(g,x){var w=this,_=this._compileGetTemplate(g,x,!1,!1);this._addScopeLevel(),this._emitLine(_+".getExported("+(g.withContext?"context.getVariables(), frame, ":"")+this._makeCallback(_)),this._addScopeLevel(),g.names.children.forEach(function(M){var T,R,C=w._tmpid();M instanceof l.Pair?(T=M.key.value,R=M.value.value):(T=M.value,R=T),w._emitLine("if(Object.prototype.hasOwnProperty.call("+_+', "'+T+'")) {'),w._emitLine("var "+C+" = "+_+"."+T+";"),w._emitLine("} else {"),w._emitLine(`cb(new Error("cannot import '`+T+`'")); return;`),w._emitLine("}"),x.set(R,C),x.parent?w._emitLine('frame.set("'+R+'", '+C+");"):w._emitLine('context.setVariable("'+R+'", '+C+");")})},b.compileBlock=function(g){var x=this._tmpid();this.inBlock||this._emit('(parentTemplate ? function(e, c, f, r, cb) { cb(""); } : '),this._emit('context.getBlock("'+g.name.value+'")'),this.inBlock||this._emit(")"),this._emitLine("(env, context, frame, runtime, "+this._makeCallback(x)),this._emitLine(this.buffer+" += "+x+";"),this._addScopeLevel()},b.compileSuper=function(g,x){var w=g.blockName.value,_=g.symbol.value,M=this._makeCallback(_);this._emitLine('context.getSuper(env, "'+w+'", b_'+w+", frame, runtime, "+M),this._emitLine(_+" = runtime.markSafe("+_+");"),this._addScopeLevel(),x.set(_,_)},b.compileExtends=function(g,x){var w=this._tmpid(),_=this._compileGetTemplate(g,x,!0,!1);this._emitLine("parentTemplate = "+_),this._emitLine("for(var "+w+" in parentTemplate.blocks) {"),this._emitLine("context.addBlock("+w+", parentTemplate.blocks["+w+"]);"),this._emitLine("}"),this._addScopeLevel()},b.compileInclude=function(g,x){this._emitLine("var tasks = [];"),this._emitLine("tasks.push("),this._emitLine("function(callback) {");var w=this._compileGetTemplate(g,x,!1,g.ignoreMissing);this._emitLine("callback(null,"+w+");});"),this._emitLine("});");var _=this._tmpid();this._emitLine("tasks.push("),this._emitLine("function(template, callback){"),this._emitLine("template.render(context.getVariables(), frame, "+this._makeCallback(_)),this._emitLine("callback(null,"+_+");});"),this._emitLine("});"),this._emitLine("tasks.push("),this._emitLine("function(result, callback){"),this._emitLine(this.buffer+" += result;"),this._emitLine("callback(null);"),this._emitLine("});"),this._emitLine("env.waterfall(tasks, function(){"),this._addScopeLevel()},b.compileTemplateData=function(g,x){this.compileLiteral(g,x)},b.compileCapture=function(g,x){var w=this,_=this.buffer;this.buffer="output",this._emitLine("(function() {"),this._emitLine('var output = "";'),this._withScopedSyntax(function(){w.compile(g.body,x)}),this._emitLine("return output;"),this._emitLine("})()"),this.buffer=_},b.compileOutput=function(g,x){var w=this,_=g.children;_.forEach(function(M){M instanceof l.TemplateData?M.value&&(w._emit(w.buffer+" += "),w.compileLiteral(M,x),w._emitLine(";")):(w._emit(w.buffer+" += runtime.suppressValue("),w.throwOnUndefined&&w._emit("runtime.ensureDefined("),w.compile(M,x),w.throwOnUndefined&&w._emit(","+g.lineno+","+g.colno+")"),w._emit(`, env.opts.autoescape);
`))})},b.compileRoot=function(g,x){var w=this;x&&this.fail("compileRoot: root node can't have frame"),x=new v,this._emitFuncBegin(g,"root"),this._emitLine("var parentTemplate = null;"),this._compileChildren(g,x),this._emitLine("if(parentTemplate) {"),this._emitLine("parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);"),this._emitLine("} else {"),this._emitLine("cb(null, "+this.buffer+");"),this._emitLine("}"),this._emitFuncEnd(!0),this.inBlock=!0;var _=[],M=g.findAll(l.Block);M.forEach(function(T,R){var C=T.name.value;if(_.indexOf(C)!==-1)throw new Error('Block "'+C+'" defined more than once.');_.push(C),w._emitFuncBegin(T,"b_"+C);var D=new v;w._emitLine("var frame = frame.push(true);"),w.compile(T.body,D),w._emitFuncEnd()}),this._emitLine("return {"),M.forEach(function(T,R){var C="b_"+T.name.value;w._emitLine(C+": "+C+",")}),this._emitLine(`root: root
};`)},b.compile=function(g,x){var w=this["compile"+g.typename];w?w.call(this,g,x):this.fail("compile: Cannot compile node: "+g.typename,g.lineno,g.colno)},b.getCode=function(){return this.codebuf.join("")},A})(f);t.exports={compile:function(S,A,b,g,x){x===void 0&&(x={});var w=new d(g,x.throwOnUndefined),_=(b||[]).map(function(T){return T.preprocess}).filter(function(T){return!!T}),M=_.reduce(function(T,R){return R(T)},S);return w.compile(c.transform(o.parse(M,b,x),A,g)),w.getCode()},Compiler:d}}),(function(t,r,n){function s(h,m){h.prototype=Object.create(m.prototype),h.prototype.constructor=h,a(h,m)}function a(h,m){return a=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(p,v){return p.__proto__=v,p},a(h,m)}var o=n(4),c=n(1),l=c.EmitterObj;t.exports=(function(h){s(m,h);function m(){return h.apply(this,arguments)||this}var p=m.prototype;return p.resolve=function(v,y){return o.resolve(o.dirname(v),y)},p.isRelative=function(v){return v.indexOf("./")===0||v.indexOf("../")===0},m})(l)}),(function(t,r,n){function s(N,U){N.prototype=Object.create(U.prototype),N.prototype.constructor=N,a(N,U)}function a(N,U){return a=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(k,P){return k.__proto__=P,k},a(N,U)}var o=n(12),c=n(15),l=n(0),h=n(5),m=n(18),p=n(10),v=p.FileSystemLoader,y=p.WebLoader,f=p.PrecompiledLoader,u=n(20),d=n(21),S=n(1),A=S.Obj,b=S.EmitterObj,g=n(2),x=g.handleError,w=g.Frame,_=n(22);function M(N,U,k){o(function(){N(U,k)})}var T={type:"code",obj:{root:function(N,U,k,P,F){try{F(null,"")}catch(I){F(x(I,null,null))}}}},R=(function(N){s(U,N);function U(){return N.apply(this,arguments)||this}var k=U.prototype;return k.init=function(P,F){var I=this;F=this.opts=F||{},this.opts.dev=!!F.dev,this.opts.autoescape=F.autoescape!=null?F.autoescape:!0,this.opts.throwOnUndefined=!!F.throwOnUndefined,this.opts.trimBlocks=!!F.trimBlocks,this.opts.lstripBlocks=!!F.lstripBlocks,this.loaders=[],P?this.loaders=l.isArray(P)?P:[P]:v?this.loaders=[new v("views")]:y&&(this.loaders=[new y("/views")]),typeof window<"u"&&window.nunjucksPrecompiled&&this.loaders.unshift(new f(window.nunjucksPrecompiled)),this._initLoaders(),this.globals=d(),this.filters={},this.tests={},this.asyncFilters=[],this.extensions={},this.extensionsList=[],l._entries(m).forEach(function(z){var W=z[0],ae=z[1];return I.addFilter(W,ae)}),l._entries(u).forEach(function(z){var W=z[0],ae=z[1];return I.addTest(W,ae)})},k._initLoaders=function(){var P=this;this.loaders.forEach(function(F){F.cache={},typeof F.on=="function"&&(F.on("update",function(I,z){F.cache[I]=null,P.emit("update",I,z,F)}),F.on("load",function(I,z){P.emit("load",I,z,F)}))})},k.invalidateCache=function(){this.loaders.forEach(function(P){P.cache={}})},k.addExtension=function(P,F){return F.__name=P,this.extensions[P]=F,this.extensionsList.push(F),this},k.removeExtension=function(P){var F=this.getExtension(P);F&&(this.extensionsList=l.without(this.extensionsList,F),delete this.extensions[P])},k.getExtension=function(P){return this.extensions[P]},k.hasExtension=function(P){return!!this.extensions[P]},k.addGlobal=function(P,F){return this.globals[P]=F,this},k.getGlobal=function(P){if(typeof this.globals[P]>"u")throw new Error("global not found: "+P);return this.globals[P]},k.addFilter=function(P,F,I){var z=F;return I&&this.asyncFilters.push(P),this.filters[P]=z,this},k.getFilter=function(P){if(!this.filters[P])throw new Error("filter not found: "+P);return this.filters[P]},k.addTest=function(P,F){return this.tests[P]=F,this},k.getTest=function(P){if(!this.tests[P])throw new Error("test not found: "+P);return this.tests[P]},k.resolveTemplate=function(P,F,I){var z=P.isRelative&&F?P.isRelative(I):!1;return z&&P.resolve?P.resolve(F,I):I},k.getTemplate=function(P,F,I,z,W){var ae=this,he=this,Le=null;if(P&&P.raw&&(P=P.raw),l.isFunction(I)&&(W=I,I=null,F=F||!1),l.isFunction(F)&&(W=F,F=!1),P instanceof D)Le=P;else{if(typeof P!="string")throw new Error("template names must be a string: "+P);for(var Me=0;Me<this.loaders.length;Me++){var ze=this.loaders[Me];if(Le=ze.cache[this.resolveTemplate(ze,I,P)],Le)break}}if(Le)if(F&&Le.compile(),W){W(null,Le);return}else return Le;var Q,Z=function(ne,oe){if(!oe&&!ne&&!z&&(ne=new Error("template not found: "+P)),ne)if(W){W(ne);return}else throw ne;var re;oe?(re=new D(oe.src,ae,oe.path,F),oe.noCache||(oe.loader.cache[P]=re)):re=new D(T,ae,"",F),W?W(null,re):Q=re};return l.asyncIter(this.loaders,function(ne,oe,re,xe){function je(Xe,Ne){Xe?xe(Xe):Ne?(Ne.loader=ne,xe(null,Ne)):re()}P=he.resolveTemplate(ne,I,P),ne.async?ne.getSource(P,je):je(null,ne.getSource(P))},Z),Q},k.express=function(P){return _(this,P)},k.render=function(P,F,I){l.isFunction(F)&&(I=F,F=null);var z=null;return this.getTemplate(P,function(W,ae){if(W&&I)M(I,W);else{if(W)throw W;z=ae.render(F,I)}}),z},k.renderString=function(P,F,I,z){l.isFunction(I)&&(z=I,I={}),I=I||{};var W=new D(P,this,I.path);return W.render(F,z)},k.waterfall=function(P,F,I){return c(P,F,I)},U})(b),C=(function(N){s(U,N);function U(){return N.apply(this,arguments)||this}var k=U.prototype;return k.init=function(P,F,I){var z=this;this.env=I||new R,this.ctx=l.extend({},P),this.blocks={},this.exported=[],l.keys(F).forEach(function(W){z.addBlock(W,F[W])})},k.lookup=function(P){return P in this.env.globals&&!(P in this.ctx)?this.env.globals[P]:this.ctx[P]},k.setVariable=function(P,F){this.ctx[P]=F},k.getVariables=function(){return this.ctx},k.addBlock=function(P,F){return this.blocks[P]=this.blocks[P]||[],this.blocks[P].push(F),this},k.getBlock=function(P){if(!this.blocks[P])throw new Error('unknown block "'+P+'"');return this.blocks[P][0]},k.getSuper=function(P,F,I,z,W,ae){var he=l.indexOf(this.blocks[F]||[],I),Le=this.blocks[F][he+1],Me=this;if(he===-1||!Le)throw new Error('no super block available for "'+F+'"');Le(P,Me,z,W,ae)},k.addExport=function(P){this.exported.push(P)},k.getExported=function(){var P=this,F={};return this.exported.forEach(function(I){F[I]=P.ctx[I]}),F},U})(A),D=(function(N){s(U,N);function U(){return N.apply(this,arguments)||this}var k=U.prototype;return k.init=function(P,F,I,z){if(this.env=F||new R,l.isObject(P))switch(P.type){case"code":this.tmplProps=P.obj;break;case"string":this.tmplStr=P.obj;break;default:throw new Error("Unexpected template object type "+P.type+"; expected 'code', or 'string'")}else if(l.isString(P))this.tmplStr=P;else throw new Error("src must be a string or an object describing the source");if(this.path=I,z)try{this._compile()}catch(W){throw l._prettifyError(this.path,this.env.opts.dev,W)}else this.compiled=!1},k.render=function(P,F,I){var z=this;typeof P=="function"?(I=P,P={}):typeof F=="function"&&(I=F,F=null);var W=!F;try{this.compile()}catch(Q){var ae=l._prettifyError(this.path,this.env.opts.dev,Q);if(I)return M(I,ae);throw ae}var he=new C(P||{},this.blocks,this.env),Le=F?F.push(!0):new w;Le.topLevel=!0;var Me=null,ze=!1;return this.rootRenderFunc(this.env,he,Le,g,function(Q,Z){if(!(ze&&I&&typeof Z<"u"))if(Q&&(Q=l._prettifyError(z.path,z.env.opts.dev,Q),ze=!0),I)W?M(I,Q,Z):I(Q,Z);else{if(Q)throw Q;Me=Z}}),Me},k.getExported=function(P,F,I){typeof P=="function"&&(I=P,P={}),typeof F=="function"&&(I=F,F=null);try{this.compile()}catch(ae){if(I)return I(ae);throw ae}var z=F?F.push():new w;z.topLevel=!0;var W=new C(P||{},this.blocks,this.env);this.rootRenderFunc(this.env,W,z,g,function(ae){ae?I(ae,null):I(null,W.getExported())})},k.compile=function(){this.compiled||this._compile()},k._compile=function(){var P;if(this.tmplProps)P=this.tmplProps;else{var F=h.compile(this.tmplStr,this.env.asyncFilters,this.env.extensionsList,this.path,this.env.opts),I=new Function(F);P=I()}this.blocks=this._getBlocks(P),this.rootRenderFunc=P.root,this.compiled=!0},k._getBlocks=function(P){var F={};return l.keys(P).forEach(function(I){I.slice(0,2)==="b_"&&(F[I.slice(2)]=P[I])}),F},U})(A);t.exports={Environment:R,Template:D}}),(function(t,r,n){function s(p,v){p.prototype=Object.create(v.prototype),p.prototype.constructor=p,a(p,v)}function a(p,v){return a=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(y,f){return y.__proto__=f,y},a(p,v)}var o=n(9),c=n(3),l=n(1).Obj,h=n(0),m=(function(p){s(v,p);function v(){return p.apply(this,arguments)||this}var y=v.prototype;return y.init=function(f){this.tokens=f,this.peeked=null,this.breakOnBlocks=null,this.dropLeadingWhitespace=!1,this.extensions=[]},y.nextToken=function(f){var u;if(this.peeked)if(!f&&this.peeked.type===o.TOKEN_WHITESPACE)this.peeked=null;else return u=this.peeked,this.peeked=null,u;if(u=this.tokens.nextToken(),!f)for(;u&&u.type===o.TOKEN_WHITESPACE;)u=this.tokens.nextToken();return u},y.peekToken=function(){return this.peeked=this.peeked||this.nextToken(),this.peeked},y.pushToken=function(f){if(this.peeked)throw new Error("pushToken: can only push one token on between reads");this.peeked=f},y.error=function(f,u,d){if(u===void 0||d===void 0){var S=this.peekToken()||{};u=S.lineno,d=S.colno}return u!==void 0&&(u+=1),d!==void 0&&(d+=1),new h.TemplateError(f,u,d)},y.fail=function(f,u,d){throw this.error(f,u,d)},y.skip=function(f){var u=this.nextToken();return!u||u.type!==f?(this.pushToken(u),!1):!0},y.expect=function(f){var u=this.nextToken();return u.type!==f&&this.fail("expected "+f+", got "+u.type,u.lineno,u.colno),u},y.skipValue=function(f,u){var d=this.nextToken();return!d||d.type!==f||d.value!==u?(this.pushToken(d),!1):!0},y.skipSymbol=function(f){return this.skipValue(o.TOKEN_SYMBOL,f)},y.advanceAfterBlockEnd=function(f){var u;return f||(u=this.peekToken(),u||this.fail("unexpected end of file"),u.type!==o.TOKEN_SYMBOL&&this.fail("advanceAfterBlockEnd: expected symbol token or explicit name to be passed"),f=this.nextToken().value),u=this.nextToken(),u&&u.type===o.TOKEN_BLOCK_END?u.value.charAt(0)==="-"&&(this.dropLeadingWhitespace=!0):this.fail("expected block end in "+f+" statement"),u},y.advanceAfterVariableEnd=function(){var f=this.nextToken();f&&f.type===o.TOKEN_VARIABLE_END?this.dropLeadingWhitespace=f.value.charAt(f.value.length-this.tokens.tags.VARIABLE_END.length-1)==="-":(this.pushToken(f),this.fail("expected variable end"))},y.parseFor=function(){var f=this.peekToken(),u,d;this.skipSymbol("for")?(u=new c.For(f.lineno,f.colno),d="endfor"):this.skipSymbol("asyncEach")?(u=new c.AsyncEach(f.lineno,f.colno),d="endeach"):this.skipSymbol("asyncAll")?(u=new c.AsyncAll(f.lineno,f.colno),d="endall"):this.fail("parseFor: expected for{Async}",f.lineno,f.colno),u.name=this.parsePrimary(),u.name instanceof c.Symbol||this.fail("parseFor: variable name expected for loop");var S=this.peekToken().type;if(S===o.TOKEN_COMMA){var A=u.name;for(u.name=new c.Array(A.lineno,A.colno),u.name.addChild(A);this.skip(o.TOKEN_COMMA);){var b=this.parsePrimary();u.name.addChild(b)}}return this.skipSymbol("in")||this.fail('parseFor: expected "in" keyword for loop',f.lineno,f.colno),u.arr=this.parseExpression(),this.advanceAfterBlockEnd(f.value),u.body=this.parseUntilBlocks(d,"else"),this.skipSymbol("else")&&(this.advanceAfterBlockEnd("else"),u.else_=this.parseUntilBlocks(d)),this.advanceAfterBlockEnd(),u},y.parseMacro=function(){var f=this.peekToken();this.skipSymbol("macro")||this.fail("expected macro");var u=this.parsePrimary(!0),d=this.parseSignature(),S=new c.Macro(f.lineno,f.colno,u,d);return this.advanceAfterBlockEnd(f.value),S.body=this.parseUntilBlocks("endmacro"),this.advanceAfterBlockEnd(),S},y.parseCall=function(){var f=this.peekToken();this.skipSymbol("call")||this.fail("expected call");var u=this.parseSignature(!0)||new c.NodeList,d=this.parsePrimary();this.advanceAfterBlockEnd(f.value);var S=this.parseUntilBlocks("endcall");this.advanceAfterBlockEnd();var A=new c.Symbol(f.lineno,f.colno,"caller"),b=new c.Caller(f.lineno,f.colno,A,u,S),g=d.args.children;g[g.length-1]instanceof c.KeywordArgs||g.push(new c.KeywordArgs);var x=g[g.length-1];return x.addChild(new c.Pair(f.lineno,f.colno,A,b)),new c.Output(f.lineno,f.colno,[d])},y.parseWithContext=function(){var f=this.peekToken(),u=null;return this.skipSymbol("with")?u=!0:this.skipSymbol("without")&&(u=!1),u!==null&&(this.skipSymbol("context")||this.fail("parseFrom: expected context after with/without",f.lineno,f.colno)),u},y.parseImport=function(){var f=this.peekToken();this.skipSymbol("import")||this.fail("parseImport: expected import",f.lineno,f.colno);var u=this.parseExpression();this.skipSymbol("as")||this.fail('parseImport: expected "as" keyword',f.lineno,f.colno);var d=this.parseExpression(),S=this.parseWithContext(),A=new c.Import(f.lineno,f.colno,u,d,S);return this.advanceAfterBlockEnd(f.value),A},y.parseFrom=function(){var f=this.peekToken();this.skipSymbol("from")||this.fail("parseFrom: expected from");var u=this.parseExpression();this.skipSymbol("import")||this.fail("parseFrom: expected import",f.lineno,f.colno);for(var d=new c.NodeList,S;;){var A=this.peekToken();if(A.type===o.TOKEN_BLOCK_END){d.children.length||this.fail("parseFrom: Expected at least one import name",f.lineno,f.colno),A.value.charAt(0)==="-"&&(this.dropLeadingWhitespace=!0),this.nextToken();break}d.children.length>0&&!this.skip(o.TOKEN_COMMA)&&this.fail("parseFrom: expected comma",f.lineno,f.colno);var b=this.parsePrimary();if(b.value.charAt(0)==="_"&&this.fail("parseFrom: names starting with an underscore cannot be imported",b.lineno,b.colno),this.skipSymbol("as")){var g=this.parsePrimary();d.addChild(new c.Pair(b.lineno,b.colno,b,g))}else d.addChild(b);S=this.parseWithContext()}return new c.FromImport(f.lineno,f.colno,u,d,S)},y.parseBlock=function(){var f=this.peekToken();this.skipSymbol("block")||this.fail("parseBlock: expected block",f.lineno,f.colno);var u=new c.Block(f.lineno,f.colno);u.name=this.parsePrimary(),u.name instanceof c.Symbol||this.fail("parseBlock: variable name expected",f.lineno,f.colno),this.advanceAfterBlockEnd(f.value),u.body=this.parseUntilBlocks("endblock"),this.skipSymbol("endblock"),this.skipSymbol(u.name.value);var d=this.peekToken();return d||this.fail("parseBlock: expected endblock, got end of file"),this.advanceAfterBlockEnd(d.value),u},y.parseExtends=function(){var f="extends",u=this.peekToken();this.skipSymbol(f)||this.fail("parseTemplateRef: expected "+f);var d=new c.Extends(u.lineno,u.colno);return d.template=this.parseExpression(),this.advanceAfterBlockEnd(u.value),d},y.parseInclude=function(){var f="include",u=this.peekToken();this.skipSymbol(f)||this.fail("parseInclude: expected "+f);var d=new c.Include(u.lineno,u.colno);return d.template=this.parseExpression(),this.skipSymbol("ignore")&&this.skipSymbol("missing")&&(d.ignoreMissing=!0),this.advanceAfterBlockEnd(u.value),d},y.parseIf=function(){var f=this.peekToken(),u;this.skipSymbol("if")||this.skipSymbol("elif")||this.skipSymbol("elseif")?u=new c.If(f.lineno,f.colno):this.skipSymbol("ifAsync")?u=new c.IfAsync(f.lineno,f.colno):this.fail("parseIf: expected if, elif, or elseif",f.lineno,f.colno),u.cond=this.parseExpression(),this.advanceAfterBlockEnd(f.value),u.body=this.parseUntilBlocks("elif","elseif","else","endif");var d=this.peekToken();switch(d&&d.value){case"elseif":case"elif":u.else_=this.parseIf();break;case"else":this.advanceAfterBlockEnd(),u.else_=this.parseUntilBlocks("endif"),this.advanceAfterBlockEnd();break;case"endif":u.else_=null,this.advanceAfterBlockEnd();break;default:this.fail("parseIf: expected elif, else, or endif, got end of file")}return u},y.parseSet=function(){var f=this.peekToken();this.skipSymbol("set")||this.fail("parseSet: expected set",f.lineno,f.colno);for(var u=new c.Set(f.lineno,f.colno,[]),d;(d=this.parsePrimary())&&(u.targets.push(d),!!this.skip(o.TOKEN_COMMA)););return this.skipValue(o.TOKEN_OPERATOR,"=")?(u.value=this.parseExpression(),this.advanceAfterBlockEnd(f.value)):this.skip(o.TOKEN_BLOCK_END)?(u.body=new c.Capture(f.lineno,f.colno,this.parseUntilBlocks("endset")),u.value=null,this.advanceAfterBlockEnd()):this.fail("parseSet: expected = or block end in set tag",f.lineno,f.colno),u},y.parseSwitch=function(){var f="switch",u="endswitch",d="case",S="default",A=this.peekToken();!this.skipSymbol(f)&&!this.skipSymbol(d)&&!this.skipSymbol(S)&&this.fail('parseSwitch: expected "switch," "case" or "default"',A.lineno,A.colno);var b=this.parseExpression();this.advanceAfterBlockEnd(f),this.parseUntilBlocks(d,S,u);var g=this.peekToken(),x=[],w;do{this.skipSymbol(d);var _=this.parseExpression();this.advanceAfterBlockEnd(f);var M=this.parseUntilBlocks(d,S,u);x.push(new c.Case(g.line,g.col,_,M)),g=this.peekToken()}while(g&&g.value===d);switch(g.value){case S:this.advanceAfterBlockEnd(),w=this.parseUntilBlocks(u),this.advanceAfterBlockEnd();break;case u:this.advanceAfterBlockEnd();break;default:this.fail('parseSwitch: expected "case," "default" or "endswitch," got EOF.')}return new c.Switch(A.lineno,A.colno,b,x,w)},y.parseStatement=function(){var f=this.peekToken(),u;if(f.type!==o.TOKEN_SYMBOL&&this.fail("tag name expected",f.lineno,f.colno),this.breakOnBlocks&&h.indexOf(this.breakOnBlocks,f.value)!==-1)return null;switch(f.value){case"raw":return this.parseRaw();case"verbatim":return this.parseRaw("verbatim");case"if":case"ifAsync":return this.parseIf();case"for":case"asyncEach":case"asyncAll":return this.parseFor();case"block":return this.parseBlock();case"extends":return this.parseExtends();case"include":return this.parseInclude();case"set":return this.parseSet();case"macro":return this.parseMacro();case"call":return this.parseCall();case"import":return this.parseImport();case"from":return this.parseFrom();case"filter":return this.parseFilterStatement();case"switch":return this.parseSwitch();default:if(this.extensions.length)for(var d=0;d<this.extensions.length;d++){var S=this.extensions[d];if(h.indexOf(S.tags||[],f.value)!==-1)return S.parse(this,c,o)}this.fail("unknown block tag: "+f.value,f.lineno,f.colno)}return u},y.parseRaw=function(f){f=f||"raw";for(var u="end"+f,d=new RegExp("([\\s\\S]*?){%\\s*("+f+"|"+u+")\\s*(?=%})%}"),S=1,A="",b=null,g=this.advanceAfterBlockEnd();(b=this.tokens._extractRegex(d))&&S>0;){var x=b[0],w=b[1],_=b[2];_===f?S+=1:_===u&&(S-=1),S===0?(A+=w,this.tokens.backN(x.length-w.length)):A+=x}return new c.Output(g.lineno,g.colno,[new c.TemplateData(g.lineno,g.colno,A)])},y.parsePostfix=function(f){for(var u,d=this.peekToken();d;){if(d.type===o.TOKEN_LEFT_PAREN)f=new c.FunCall(d.lineno,d.colno,f,this.parseSignature());else if(d.type===o.TOKEN_LEFT_BRACKET)u=this.parseAggregate(),u.children.length>1&&this.fail("invalid index"),f=new c.LookupVal(d.lineno,d.colno,f,u.children[0]);else if(d.type===o.TOKEN_OPERATOR&&d.value==="."){this.nextToken();var S=this.nextToken();S.type!==o.TOKEN_SYMBOL&&this.fail("expected name as lookup value, got "+S.value,S.lineno,S.colno),u=new c.Literal(S.lineno,S.colno,S.value),f=new c.LookupVal(d.lineno,d.colno,f,u)}else break;d=this.peekToken()}return f},y.parseExpression=function(){var f=this.parseInlineIf();return f},y.parseInlineIf=function(){var f=this.parseOr();if(this.skipSymbol("if")){var u=this.parseOr(),d=f;f=new c.InlineIf(f.lineno,f.colno),f.body=d,f.cond=u,this.skipSymbol("else")?f.else_=this.parseOr():f.else_=null}return f},y.parseOr=function(){for(var f=this.parseAnd();this.skipSymbol("or");){var u=this.parseAnd();f=new c.Or(f.lineno,f.colno,f,u)}return f},y.parseAnd=function(){for(var f=this.parseNot();this.skipSymbol("and");){var u=this.parseNot();f=new c.And(f.lineno,f.colno,f,u)}return f},y.parseNot=function(){var f=this.peekToken();return this.skipSymbol("not")?new c.Not(f.lineno,f.colno,this.parseNot()):this.parseIn()},y.parseIn=function(){for(var f=this.parseIs();;){var u=this.nextToken();if(!u)break;var d=u.type===o.TOKEN_SYMBOL&&u.value==="not";if(d||this.pushToken(u),this.skipSymbol("in")){var S=this.parseIs();f=new c.In(f.lineno,f.colno,f,S),d&&(f=new c.Not(f.lineno,f.colno,f))}else{d&&this.pushToken(u);break}}return f},y.parseIs=function(){var f=this.parseCompare();if(this.skipSymbol("is")){var u=this.skipSymbol("not"),d=this.parseCompare();f=new c.Is(f.lineno,f.colno,f,d),u&&(f=new c.Not(f.lineno,f.colno,f))}return f},y.parseCompare=function(){for(var f=["==","===","!=","!==","<",">","<=",">="],u=this.parseConcat(),d=[];;){var S=this.nextToken();if(S)if(f.indexOf(S.value)!==-1)d.push(new c.CompareOperand(S.lineno,S.colno,this.parseConcat(),S.value));else{this.pushToken(S);break}else break}return d.length?new c.Compare(d[0].lineno,d[0].colno,u,d):u},y.parseConcat=function(){for(var f=this.parseAdd();this.skipValue(o.TOKEN_TILDE,"~");){var u=this.parseAdd();f=new c.Concat(f.lineno,f.colno,f,u)}return f},y.parseAdd=function(){for(var f=this.parseSub();this.skipValue(o.TOKEN_OPERATOR,"+");){var u=this.parseSub();f=new c.Add(f.lineno,f.colno,f,u)}return f},y.parseSub=function(){for(var f=this.parseMul();this.skipValue(o.TOKEN_OPERATOR,"-");){var u=this.parseMul();f=new c.Sub(f.lineno,f.colno,f,u)}return f},y.parseMul=function(){for(var f=this.parseDiv();this.skipValue(o.TOKEN_OPERATOR,"*");){var u=this.parseDiv();f=new c.Mul(f.lineno,f.colno,f,u)}return f},y.parseDiv=function(){for(var f=this.parseFloorDiv();this.skipValue(o.TOKEN_OPERATOR,"/");){var u=this.parseFloorDiv();f=new c.Div(f.lineno,f.colno,f,u)}return f},y.parseFloorDiv=function(){for(var f=this.parseMod();this.skipValue(o.TOKEN_OPERATOR,"//");){var u=this.parseMod();f=new c.FloorDiv(f.lineno,f.colno,f,u)}return f},y.parseMod=function(){for(var f=this.parsePow();this.skipValue(o.TOKEN_OPERATOR,"%");){var u=this.parsePow();f=new c.Mod(f.lineno,f.colno,f,u)}return f},y.parsePow=function(){for(var f=this.parseUnary();this.skipValue(o.TOKEN_OPERATOR,"**");){var u=this.parseUnary();f=new c.Pow(f.lineno,f.colno,f,u)}return f},y.parseUnary=function(f){var u=this.peekToken(),d;return this.skipValue(o.TOKEN_OPERATOR,"-")?d=new c.Neg(u.lineno,u.colno,this.parseUnary(!0)):this.skipValue(o.TOKEN_OPERATOR,"+")?d=new c.Pos(u.lineno,u.colno,this.parseUnary(!0)):d=this.parsePrimary(),f||(d=this.parseFilter(d)),d},y.parsePrimary=function(f){var u=this.nextToken(),d,S=null;if(u?u.type===o.TOKEN_STRING?d=u.value:u.type===o.TOKEN_INT?d=parseInt(u.value,10):u.type===o.TOKEN_FLOAT?d=parseFloat(u.value):u.type===o.TOKEN_BOOLEAN?u.value==="true"?d=!0:u.value==="false"?d=!1:this.fail("invalid boolean: "+u.value,u.lineno,u.colno):u.type===o.TOKEN_NONE?d=null:u.type===o.TOKEN_REGEX&&(d=new RegExp(u.value.body,u.value.flags)):this.fail("expected expression, got end of file"),d!==void 0?S=new c.Literal(u.lineno,u.colno,d):u.type===o.TOKEN_SYMBOL?S=new c.Symbol(u.lineno,u.colno,u.value):(this.pushToken(u),S=this.parseAggregate()),f||(S=this.parsePostfix(S)),S)return S;throw this.error("unexpected token: "+u.value,u.lineno,u.colno)},y.parseFilterName=function(){for(var f=this.expect(o.TOKEN_SYMBOL),u=f.value;this.skipValue(o.TOKEN_OPERATOR,".");)u+="."+this.expect(o.TOKEN_SYMBOL).value;return new c.Symbol(f.lineno,f.colno,u)},y.parseFilterArgs=function(f){if(this.peekToken().type===o.TOKEN_LEFT_PAREN){var u=this.parsePostfix(f);return u.args.children}return[]},y.parseFilter=function(f){for(;this.skip(o.TOKEN_PIPE);){var u=this.parseFilterName();f=new c.Filter(u.lineno,u.colno,u,new c.NodeList(u.lineno,u.colno,[f].concat(this.parseFilterArgs(f))))}return f},y.parseFilterStatement=function(){var f=this.peekToken();this.skipSymbol("filter")||this.fail("parseFilterStatement: expected filter");var u=this.parseFilterName(),d=this.parseFilterArgs(u);this.advanceAfterBlockEnd(f.value);var S=new c.Capture(u.lineno,u.colno,this.parseUntilBlocks("endfilter"));this.advanceAfterBlockEnd();var A=new c.Filter(u.lineno,u.colno,u,new c.NodeList(u.lineno,u.colno,[S].concat(d)));return new c.Output(u.lineno,u.colno,[A])},y.parseAggregate=function(){var f=this.nextToken(),u;switch(f.type){case o.TOKEN_LEFT_PAREN:u=new c.Group(f.lineno,f.colno);break;case o.TOKEN_LEFT_BRACKET:u=new c.Array(f.lineno,f.colno);break;case o.TOKEN_LEFT_CURLY:u=new c.Dict(f.lineno,f.colno);break;default:return null}for(;;){var d=this.peekToken().type;if(d===o.TOKEN_RIGHT_PAREN||d===o.TOKEN_RIGHT_BRACKET||d===o.TOKEN_RIGHT_CURLY){this.nextToken();break}if(u.children.length>0&&(this.skip(o.TOKEN_COMMA)||this.fail("parseAggregate: expected comma after expression",f.lineno,f.colno)),u instanceof c.Dict){var S=this.parsePrimary();this.skip(o.TOKEN_COLON)||this.fail("parseAggregate: expected colon after dict key",f.lineno,f.colno);var A=this.parseExpression();u.addChild(new c.Pair(S.lineno,S.colno,S,A))}else{var b=this.parseExpression();u.addChild(b)}}return u},y.parseSignature=function(f,u){var d=this.peekToken();if(!u&&d.type!==o.TOKEN_LEFT_PAREN){if(f)return null;this.fail("expected arguments",d.lineno,d.colno)}d.type===o.TOKEN_LEFT_PAREN&&(d=this.nextToken());for(var S=new c.NodeList(d.lineno,d.colno),A=new c.KeywordArgs(d.lineno,d.colno),b=!1;;){if(d=this.peekToken(),!u&&d.type===o.TOKEN_RIGHT_PAREN){this.nextToken();break}else if(u&&d.type===o.TOKEN_BLOCK_END)break;if(b&&!this.skip(o.TOKEN_COMMA))this.fail("parseSignature: expected comma after expression",d.lineno,d.colno);else{var g=this.parseExpression();this.skipValue(o.TOKEN_OPERATOR,"=")?A.addChild(new c.Pair(g.lineno,g.colno,g,this.parseExpression())):S.addChild(g)}b=!0}return A.children.length&&S.addChild(A),S},y.parseUntilBlocks=function(){for(var f=this.breakOnBlocks,u=arguments.length,d=new Array(u),S=0;S<u;S++)d[S]=arguments[S];this.breakOnBlocks=d;var A=this.parse();return this.breakOnBlocks=f,A},y.parseNodes=function(){for(var f,u=[];f=this.nextToken();)if(f.type===o.TOKEN_DATA){var d=f.value,S=this.peekToken(),A=S&&S.value;this.dropLeadingWhitespace&&(d=d.replace(/^\s*/,""),this.dropLeadingWhitespace=!1),S&&(S.type===o.TOKEN_BLOCK_START&&A.charAt(A.length-1)==="-"||S.type===o.TOKEN_VARIABLE_START&&A.charAt(this.tokens.tags.VARIABLE_START.length)==="-"||S.type===o.TOKEN_COMMENT&&A.charAt(this.tokens.tags.COMMENT_START.length)==="-")&&(d=d.replace(/\s*$/,"")),u.push(new c.Output(f.lineno,f.colno,[new c.TemplateData(f.lineno,f.colno,d)]))}else if(f.type===o.TOKEN_BLOCK_START){this.dropLeadingWhitespace=!1;var b=this.parseStatement();if(!b)break;u.push(b)}else if(f.type===o.TOKEN_VARIABLE_START){var g=this.parseExpression();this.dropLeadingWhitespace=!1,this.advanceAfterVariableEnd(),u.push(new c.Output(f.lineno,f.colno,[g]))}else f.type===o.TOKEN_COMMENT?this.dropLeadingWhitespace=f.value.charAt(f.value.length-this.tokens.tags.COMMENT_END.length-1)==="-":this.fail("Unexpected token at top-level: "+f.type,f.lineno,f.colno);return u},y.parse=function(){return new c.NodeList(0,0,this.parseNodes())},y.parseAsRoot=function(){return new c.Root(0,0,this.parseNodes())},v})(l);t.exports={parse:function(p,v,y){var f=new m(o.lex(p,y));return v!==void 0&&(f.extensions=v),f.parseAsRoot()},Parser:m}}),(function(t,r,n){var s=n(0),a=` 
	\r `,o="()[]{}%*-+~/#,:|.<>=!",c="0123456789",l="{%",h="%}",m="{{",p="}}",v="{#",y="#}",f="string",u="whitespace",d="data",S="block-start",A="block-end",b="variable-start",g="variable-end",x="comment",w="left-paren",_="right-paren",M="left-bracket",T="right-bracket",R="left-curly",C="right-curly",D="operator",N="comma",U="colon",k="tilde",P="pipe",F="int",I="float",z="boolean",W="none",ae="symbol",he="special",Le="regex";function Me(Q,Z,ne,oe){return{type:Q,value:Z,lineno:ne,colno:oe}}var ze=(function(){function Q(ne,oe){this.str=ne,this.index=0,this.len=ne.length,this.lineno=0,this.colno=0,this.in_code=!1,oe=oe||{};var re=oe.tags||{};this.tags={BLOCK_START:re.blockStart||l,BLOCK_END:re.blockEnd||h,VARIABLE_START:re.variableStart||m,VARIABLE_END:re.variableEnd||p,COMMENT_START:re.commentStart||v,COMMENT_END:re.commentEnd||y},this.trimBlocks=!!oe.trimBlocks,this.lstripBlocks=!!oe.lstripBlocks}var Z=Q.prototype;return Z.nextToken=function(){var ne=this.lineno,oe=this.colno,re;if(this.in_code){var xe=this.current();if(this.isFinished())return null;if(xe==='"'||xe==="'")return Me(f,this._parseString(xe),ne,oe);if(re=this._extract(a))return Me(u,re,ne,oe);if((re=this._extractString(this.tags.BLOCK_END))||(re=this._extractString("-"+this.tags.BLOCK_END)))return this.in_code=!1,this.trimBlocks&&(xe=this.current(),xe===`
`?this.forward():xe==="\r"&&(this.forward(),xe=this.current(),xe===`
`?this.forward():this.back())),Me(A,re,ne,oe);if((re=this._extractString(this.tags.VARIABLE_END))||(re=this._extractString("-"+this.tags.VARIABLE_END)))return this.in_code=!1,Me(g,re,ne,oe);if(xe==="r"&&this.str.charAt(this.index+1)==="/"){this.forwardN(2);for(var je="";!this.isFinished();)if(this.current()==="/"&&this.previous()!=="\\"){this.forward();break}else je+=this.current(),this.forward();for(var Xe=["g","i","m","y"],Ne="";!this.isFinished();){var ct=Xe.indexOf(this.current())!==-1;if(ct)Ne+=this.current(),this.forward();else break}return Me(Le,{body:je,flags:Ne},ne,oe)}else if(o.indexOf(xe)!==-1){this.forward();var H=["==","===","!=","!==","<=",">=","//","**"],ie=xe+this.current(),ue;switch(s.indexOf(H,ie)!==-1&&(this.forward(),xe=ie,s.indexOf(H,ie+this.current())!==-1&&(xe=ie+this.current(),this.forward())),xe){case"(":ue=w;break;case")":ue=_;break;case"[":ue=M;break;case"]":ue=T;break;case"{":ue=R;break;case"}":ue=C;break;case",":ue=N;break;case":":ue=U;break;case"~":ue=k;break;case"|":ue=P;break;default:ue=D}return Me(ue,xe,ne,oe)}else if(re=this._extractUntil(a+o),re.match(/^[-+]?[0-9]+$/))if(this.current()==="."){this.forward();var ye=this._extract(c);return Me(I,re+"."+ye,ne,oe)}else return Me(F,re,ne,oe);else{if(re.match(/^(true|false)$/))return Me(z,re,ne,oe);if(re==="none"||re==="null")return Me(W,re,ne,oe);if(re)return Me(ae,re,ne,oe);throw new Error("Unexpected value while parsing: "+re)}}else{var Oe=this.tags.BLOCK_START.charAt(0)+this.tags.VARIABLE_START.charAt(0)+this.tags.COMMENT_START.charAt(0)+this.tags.COMMENT_END.charAt(0);if(this.isFinished())return null;if((re=this._extractString(this.tags.BLOCK_START+"-"))||(re=this._extractString(this.tags.BLOCK_START)))return this.in_code=!0,Me(S,re,ne,oe);if((re=this._extractString(this.tags.VARIABLE_START+"-"))||(re=this._extractString(this.tags.VARIABLE_START)))return this.in_code=!0,Me(b,re,ne,oe);re="";var Ee,B=!1;for(this._matches(this.tags.COMMENT_START)&&(B=!0,re=this._extractString(this.tags.COMMENT_START));(Ee=this._extractUntil(Oe))!==null;)if(re+=Ee,(this._matches(this.tags.BLOCK_START)||this._matches(this.tags.VARIABLE_START)||this._matches(this.tags.COMMENT_START))&&!B){if(this.lstripBlocks&&this._matches(this.tags.BLOCK_START)&&this.colno>0&&this.colno<=re.length){var ke=re.slice(-this.colno);if(/^\s+$/.test(ke)&&(re=re.slice(0,-this.colno),!re.length))return this.nextToken()}break}else if(this._matches(this.tags.COMMENT_END)){if(!B)throw new Error("unexpected end of comment");re+=this._extractString(this.tags.COMMENT_END);break}else re+=this.current(),this.forward();if(Ee===null&&B)throw new Error("expected end of comment, got end of file");return Me(B?x:d,re,ne,oe)}},Z._parseString=function(ne){this.forward();for(var oe="";!this.isFinished()&&this.current()!==ne;){var re=this.current();if(re==="\\"){switch(this.forward(),this.current()){case"n":oe+=`
`;break;case"t":oe+="	";break;case"r":oe+="\r";break;default:oe+=this.current()}this.forward()}else oe+=re,this.forward()}return this.forward(),oe},Z._matches=function(ne){if(this.index+ne.length>this.len)return null;var oe=this.str.slice(this.index,this.index+ne.length);return oe===ne},Z._extractString=function(ne){return this._matches(ne)?(this.forwardN(ne.length),ne):null},Z._extractUntil=function(ne){return this._extractMatching(!0,ne||"")},Z._extract=function(ne){return this._extractMatching(!1,ne)},Z._extractMatching=function(ne,oe){if(this.isFinished())return null;var re=oe.indexOf(this.current());if(ne&&re===-1||!ne&&re!==-1){var xe=this.current();this.forward();for(var je=oe.indexOf(this.current());(ne&&je===-1||!ne&&je!==-1)&&!this.isFinished();)xe+=this.current(),this.forward(),je=oe.indexOf(this.current());return xe}return""},Z._extractRegex=function(ne){var oe=this.currentStr().match(ne);return oe?(this.forwardN(oe[0].length),oe):null},Z.isFinished=function(){return this.index>=this.len},Z.forwardN=function(ne){for(var oe=0;oe<ne;oe++)this.forward()},Z.forward=function(){this.index++,this.previous()===`
`?(this.lineno++,this.colno=0):this.colno++},Z.backN=function(ne){for(var oe=0;oe<ne;oe++)this.back()},Z.back=function(){if(this.index--,this.current()===`
`){this.lineno--;var ne=this.src.lastIndexOf(`
`,this.index-1);ne===-1?this.colno=this.index:this.colno=this.index-ne}else this.colno--},Z.current=function(){return this.isFinished()?"":this.str.charAt(this.index)},Z.currentStr=function(){return this.isFinished()?"":this.str.substr(this.index)},Z.previous=function(){return this.str.charAt(this.index-1)},Q})();t.exports={lex:function(Q,Z){return new ze(Q,Z)},TOKEN_STRING:f,TOKEN_WHITESPACE:u,TOKEN_DATA:d,TOKEN_BLOCK_START:S,TOKEN_BLOCK_END:A,TOKEN_VARIABLE_START:b,TOKEN_VARIABLE_END:g,TOKEN_COMMENT:x,TOKEN_LEFT_PAREN:w,TOKEN_RIGHT_PAREN:_,TOKEN_LEFT_BRACKET:M,TOKEN_RIGHT_BRACKET:T,TOKEN_LEFT_CURLY:R,TOKEN_RIGHT_CURLY:C,TOKEN_OPERATOR:D,TOKEN_COMMA:N,TOKEN_COLON:U,TOKEN_TILDE:k,TOKEN_PIPE:P,TOKEN_INT:F,TOKEN_FLOAT:I,TOKEN_BOOLEAN:z,TOKEN_NONE:W,TOKEN_SYMBOL:ae,TOKEN_SPECIAL:he,TOKEN_REGEX:Le}}),(function(t,r,n){function s(m,p){m.prototype=Object.create(p.prototype),m.prototype.constructor=m,a(m,p)}function a(m,p){return a=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(v,y){return v.__proto__=y,v},a(m,p)}var o=n(6),c=n(19),l=c.PrecompiledLoader,h=(function(m){s(p,m);function p(y,f){var u;return u=m.call(this)||this,u.baseURL=y||".",f=f||{},u.useCache=!!f.useCache,u.async=!!f.async,u}var v=p.prototype;return v.resolve=function(y,f){throw new Error("relative templates not support in the browser yet")},v.getSource=function(y,f){var u=this,d=this.useCache,S;return this.fetch(this.baseURL+"/"+y,function(A,b){if(A)if(f)f(A.content);else if(A.status===404)S=null;else throw A.content;else S={src:b,path:y,noCache:!d},u.emit("load",y,S),f&&f(null,S)}),S},v.fetch=function(y,f){if(typeof window>"u")throw new Error("WebLoader can only by used in a browser");var u=new XMLHttpRequest,d=!0;u.onreadystatechange=function(){u.readyState===4&&d&&(d=!1,u.status===0||u.status===200?f(null,u.responseText):f({status:u.status,content:u.responseText}))},y+=(y.indexOf("?")===-1?"?":"&")+"s="+new Date().getTime(),u.open("GET",y,this.async),u.send()},p})(o);t.exports={WebLoader:h,PrecompiledLoader:l}}),(function(t,r,n){var s=n(0),a=n(7),o=a.Environment,c=a.Template,l=n(6),h=n(10),m=n(23),p=n(5),v=n(8),y=n(9),f=n(2),u=n(3),d=n(25),S;function A(b,g){g=g||{},s.isObject(b)&&(g=b,b=null);var x;return h.FileSystemLoader?x=new h.FileSystemLoader(b,{watch:g.watch,noCache:g.noCache}):h.WebLoader&&(x=new h.WebLoader(b,{useCache:g.web&&g.web.useCache,async:g.web&&g.web.async})),S=new o(x,g),g&&g.express&&S.express(g.express),S}t.exports={Environment:o,Template:c,Loader:l,FileSystemLoader:h.FileSystemLoader,NodeResolveLoader:h.NodeResolveLoader,PrecompiledLoader:h.PrecompiledLoader,WebLoader:h.WebLoader,compiler:p,parser:v,lexer:y,runtime:f,lib:s,nodes:u,installJinjaCompat:d,configure:A,reset:function(){S=void 0},compile:function(b,g,x,w){return S||A(),new c(b,g,x,w)},render:function(b,g,x){return S||A(),S.render(b,g,x)},renderString:function(b,g,x){return S||A(),S.renderString(b,g,x)},precompile:m?m.precompile:void 0,precompileString:m?m.precompileString:void 0}}),(function(t,r,n){var s=n(13),a=[],o=[],c=s.makeRequestCallFromTimer(l);function l(){if(o.length)throw o.shift()}t.exports=h;function h(p){var v;a.length?v=a.pop():v=new m,v.task=p,s(v)}function m(){this.task=null}m.prototype.call=function(){try{this.task.call()}catch(p){h.onerror?h.onerror(p):(o.push(p),c())}finally{this.task=null,a[a.length]=this}}}),(function(t,r,n){(function(s){t.exports=a;function a(u){o.length||c(),o[o.length]=u}var o=[],c,l=0,h=1024;function m(){for(;l<o.length;){var u=l;if(l=l+1,o[u].call(),l>h){for(var d=0,S=o.length-l;d<S;d++)o[d]=o[d+l];o.length-=l,l=0}}o.length=0,l=0}var p=typeof s<"u"?s:self,v=p.MutationObserver||p.WebKitMutationObserver;typeof v=="function"?c=y(m):c=f(m),a.requestFlush=c;function y(u){var d=1,S=new v(u),A=document.createTextNode("");return S.observe(A,{characterData:!0}),function(){d=-d,A.data=d}}function f(u){return function(){var d=setTimeout(A,0),S=setInterval(A,50);function A(){clearTimeout(d),clearInterval(S),u()}}}a.makeRequestCallFromTimer=f}).call(r,n(14))}),(function(t,r){var n;n=(function(){return this})();try{n=n||Function("return this")()||(0,eval)("this")}catch{typeof window=="object"&&(n=window)}t.exports=n}),(function(t,r,n){var s,a;(function(o){var c=function(){var v=Array.prototype.slice.call(arguments);typeof v[0]=="function"&&v[0].apply(null,v.splice(1))},l=function(v){typeof setImmediate=="function"?setImmediate(v):typeof process<"u"&&process.nextTick?process.nextTick(v):setTimeout(v,0)},h=function(v){var y=function(f){var u=function(){return v.length&&v[f].apply(null,arguments),u.next()};return u.next=function(){return f<v.length-1?y(f+1):null},u};return y(0)},m=Array.isArray||function(v){return Object.prototype.toString.call(v)==="[object Array]"},p=function(v,y,f){var u=f?l:c;if(y=y||function(){},!m(v)){var d=new Error("First argument to waterfall must be an array of functions");return y(d)}if(!v.length)return y();var S=function(A){return function(b){if(b)y.apply(null,arguments),y=function(){};else{var g=Array.prototype.slice.call(arguments,1),x=A.next();x?g.push(S(x)):g.push(y),u(function(){A.apply(null,g)})}}};S(h(v))()};s=[],a=(function(){return p}).apply(r,s),a!==void 0&&(t.exports=a)})()}),(function(t,r,n){var s=typeof Reflect=="object"?Reflect:null,a=s&&typeof s.apply=="function"?s.apply:function(M,T,R){return Function.prototype.apply.call(M,T,R)},o;s&&typeof s.ownKeys=="function"?o=s.ownKeys:Object.getOwnPropertySymbols?o=function(M){return Object.getOwnPropertyNames(M).concat(Object.getOwnPropertySymbols(M))}:o=function(M){return Object.getOwnPropertyNames(M)};function c(M){console&&console.warn&&console.warn(M)}var l=Number.isNaN||function(M){return M!==M};function h(){h.init.call(this)}t.exports=h,t.exports.once=x,h.EventEmitter=h,h.prototype._events=void 0,h.prototype._eventsCount=0,h.prototype._maxListeners=void 0;var m=10;function p(M){if(typeof M!="function")throw new TypeError('The "listener" argument must be of type Function. Received type '+typeof M)}Object.defineProperty(h,"defaultMaxListeners",{enumerable:!0,get:function(){return m},set:function(M){if(typeof M!="number"||M<0||l(M))throw new RangeError('The value of "defaultMaxListeners" is out of range. It must be a non-negative number. Received '+M+".");m=M}}),h.init=function(){(this._events===void 0||this._events===Object.getPrototypeOf(this)._events)&&(this._events=Object.create(null),this._eventsCount=0),this._maxListeners=this._maxListeners||void 0},h.prototype.setMaxListeners=function(M){if(typeof M!="number"||M<0||l(M))throw new RangeError('The value of "n" is out of range. It must be a non-negative number. Received '+M+".");return this._maxListeners=M,this};function v(M){return M._maxListeners===void 0?h.defaultMaxListeners:M._maxListeners}h.prototype.getMaxListeners=function(){return v(this)},h.prototype.emit=function(M){for(var T=[],R=1;R<arguments.length;R++)T.push(arguments[R]);var C=M==="error",D=this._events;if(D!==void 0)C=C&&D.error===void 0;else if(!C)return!1;if(C){var N;if(T.length>0&&(N=T[0]),N instanceof Error)throw N;var U=new Error("Unhandled error."+(N?" ("+N.message+")":""));throw U.context=N,U}var k=D[M];if(k===void 0)return!1;if(typeof k=="function")a(k,this,T);else for(var P=k.length,F=A(k,P),R=0;R<P;++R)a(F[R],this,T);return!0};function y(M,T,R,C){var D,N,U;if(p(R),N=M._events,N===void 0?(N=M._events=Object.create(null),M._eventsCount=0):(N.newListener!==void 0&&(M.emit("newListener",T,R.listener?R.listener:R),N=M._events),U=N[T]),U===void 0)U=N[T]=R,++M._eventsCount;else if(typeof U=="function"?U=N[T]=C?[R,U]:[U,R]:C?U.unshift(R):U.push(R),D=v(M),D>0&&U.length>D&&!U.warned){U.warned=!0;var k=new Error("Possible EventEmitter memory leak detected. "+U.length+" "+String(T)+" listeners added. Use emitter.setMaxListeners() to increase limit");k.name="MaxListenersExceededWarning",k.emitter=M,k.type=T,k.count=U.length,c(k)}return M}h.prototype.addListener=function(M,T){return y(this,M,T,!1)},h.prototype.on=h.prototype.addListener,h.prototype.prependListener=function(M,T){return y(this,M,T,!0)};function f(){if(!this.fired)return this.target.removeListener(this.type,this.wrapFn),this.fired=!0,arguments.length===0?this.listener.call(this.target):this.listener.apply(this.target,arguments)}function u(M,T,R){var C={fired:!1,wrapFn:void 0,target:M,type:T,listener:R},D=f.bind(C);return D.listener=R,C.wrapFn=D,D}h.prototype.once=function(M,T){return p(T),this.on(M,u(this,M,T)),this},h.prototype.prependOnceListener=function(M,T){return p(T),this.prependListener(M,u(this,M,T)),this},h.prototype.removeListener=function(M,T){var R,C,D,N,U;if(p(T),C=this._events,C===void 0)return this;if(R=C[M],R===void 0)return this;if(R===T||R.listener===T)--this._eventsCount===0?this._events=Object.create(null):(delete C[M],C.removeListener&&this.emit("removeListener",M,R.listener||T));else if(typeof R!="function"){for(D=-1,N=R.length-1;N>=0;N--)if(R[N]===T||R[N].listener===T){U=R[N].listener,D=N;break}if(D<0)return this;D===0?R.shift():b(R,D),R.length===1&&(C[M]=R[0]),C.removeListener!==void 0&&this.emit("removeListener",M,U||T)}return this},h.prototype.off=h.prototype.removeListener,h.prototype.removeAllListeners=function(M){var T,R,C;if(R=this._events,R===void 0)return this;if(R.removeListener===void 0)return arguments.length===0?(this._events=Object.create(null),this._eventsCount=0):R[M]!==void 0&&(--this._eventsCount===0?this._events=Object.create(null):delete R[M]),this;if(arguments.length===0){var D=Object.keys(R),N;for(C=0;C<D.length;++C)N=D[C],N!=="removeListener"&&this.removeAllListeners(N);return this.removeAllListeners("removeListener"),this._events=Object.create(null),this._eventsCount=0,this}if(T=R[M],typeof T=="function")this.removeListener(M,T);else if(T!==void 0)for(C=T.length-1;C>=0;C--)this.removeListener(M,T[C]);return this};function d(M,T,R){var C=M._events;if(C===void 0)return[];var D=C[T];return D===void 0?[]:typeof D=="function"?R?[D.listener||D]:[D]:R?g(D):A(D,D.length)}h.prototype.listeners=function(M){return d(this,M,!0)},h.prototype.rawListeners=function(M){return d(this,M,!1)},h.listenerCount=function(M,T){return typeof M.listenerCount=="function"?M.listenerCount(T):S.call(M,T)},h.prototype.listenerCount=S;function S(M){var T=this._events;if(T!==void 0){var R=T[M];if(typeof R=="function")return 1;if(R!==void 0)return R.length}return 0}h.prototype.eventNames=function(){return this._eventsCount>0?o(this._events):[]};function A(M,T){for(var R=new Array(T),C=0;C<T;++C)R[C]=M[C];return R}function b(M,T){for(;T+1<M.length;T++)M[T]=M[T+1];M.pop()}function g(M){for(var T=new Array(M.length),R=0;R<T.length;++R)T[R]=M[R].listener||M[R];return T}function x(M,T){return new Promise(function(R,C){function D(U){M.removeListener(T,N),C(U)}function N(){typeof M.removeListener=="function"&&M.removeListener("error",D),R([].slice.call(arguments))}_(M,T,N,{once:!0}),T!=="error"&&w(M,D,{once:!0})})}function w(M,T,R){typeof M.on=="function"&&_(M,"error",T,R)}function _(M,T,R,C){if(typeof M.on=="function")C.once?M.once(T,R):M.on(T,R);else if(typeof M.addEventListener=="function")M.addEventListener(T,function D(N){C.once&&M.removeEventListener(T,D),R(N)});else throw new TypeError('The "emitter" argument must be of type EventEmitter. Received type '+typeof M)}}),(function(t,r,n){var s=n(3),a=n(0),o=0;function c(){return"hole_"+o++}function l(S,A){for(var b=null,g=0;g<S.length;g++){var x=A(S[g]);x!==S[g]&&(b||(b=S.slice()),b[g]=x)}return b||S}function h(S,A,b){if(!(S instanceof s.Node))return S;if(!b){var g=A(S);if(g&&g!==S)return g}if(S instanceof s.NodeList){var x=l(S.children,function(R){return h(R,A,b)});x!==S.children&&(S=new s[S.typename](S.lineno,S.colno,x))}else if(S instanceof s.CallExtension){var w=h(S.args,A,b),_=l(S.contentArgs,function(R){return h(R,A,b)});(w!==S.args||_!==S.contentArgs)&&(S=new s[S.typename](S.extName,S.prop,w,_))}else{var M=S.fields.map(function(R){return S[R]}),T=l(M,function(R){return h(R,A,b)});T!==M&&(S=new s[S.typename](S.lineno,S.colno),T.forEach(function(R,C){S[S.fields[C]]=R}))}return b&&A(S)||S}function m(S,A){return h(S,A,!0)}function p(S,A,b){var g=[],x=m(b?S[b]:S,function(w){var _;return w instanceof s.Block?w:((w instanceof s.Filter&&a.indexOf(A,w.name.value)!==-1||w instanceof s.CallExtensionAsync)&&(_=new s.Symbol(w.lineno,w.colno,c()),g.push(new s.FilterAsync(w.lineno,w.colno,w.name,w.args,_))),_)});return b?S[b]=x:S=x,g.length?(g.push(S),new s.NodeList(S.lineno,S.colno,g)):S}function v(S,A){return m(S,function(b){return b instanceof s.Output?p(b,A):b instanceof s.Set?p(b,A,"value"):b instanceof s.For?p(b,A,"arr"):b instanceof s.If?p(b,A,"cond"):b instanceof s.CallExtension?p(b,A,"args"):void 0})}function y(S){return h(S,function(A){if(A instanceof s.Block){var b=!1,g=c();A.body=h(A.body,function(x){if(x instanceof s.FunCall&&x.name.value==="super")return b=!0,new s.Symbol(x.lineno,x.colno,g)}),b&&A.body.children.unshift(new s.Super(0,0,A.name,new s.Symbol(0,0,g)))}})}function f(S){return m(S,function(A){if(!(!(A instanceof s.If)&&!(A instanceof s.For))){var b=!1;if(h(A,function(g){if(g instanceof s.FilterAsync||g instanceof s.IfAsync||g instanceof s.AsyncEach||g instanceof s.AsyncAll||g instanceof s.CallExtensionAsync)return b=!0,g}),b){if(A instanceof s.If)return new s.IfAsync(A.lineno,A.colno,A.cond,A.body,A.else_);if(A instanceof s.For&&!(A instanceof s.AsyncAll))return new s.AsyncEach(A.lineno,A.colno,A.arr,A.name,A.body,A.else_)}}})}function u(S,A){return f(y(v(S,A)))}function d(S,A){return u(S,A||[])}t.exports={transform:d}}),(function(t,o,n){var s=n(0),a=n(2),o=t.exports={};function c(H,ie){return H==null||H===!1?ie:H}o.abs=Math.abs;function l(H){return H!==H}function h(H,ie,ue){var ye,Oe=[],Ee=[];for(ye=0;ye<H.length;ye++)ye%ie===0&&Ee.length&&(Oe.push(Ee),Ee=[]),Ee.push(H[ye]);if(Ee.length){if(ue)for(ye=Ee.length;ye<ie;ye++)Ee.push(ue);Oe.push(Ee)}return Oe}o.batch=h;function m(H){H=c(H,"");var ie=H.toLowerCase();return a.copySafeness(H,ie.charAt(0).toUpperCase()+ie.slice(1))}o.capitalize=m;function p(H,ie){if(H=c(H,""),ie=ie||80,H.length>=ie)return H;var ue=ie-H.length,ye=s.repeat(" ",ue/2-ue%2),Oe=s.repeat(" ",ue/2);return a.copySafeness(H,ye+H+Oe)}o.center=p;function v(H,ie,ue){return ue?H||ie:H!==void 0?H:ie}o.default=v;function y(H,ie,ue){if(!s.isObject(H))throw new s.TemplateError("dictsort filter: val must be an object");var ye=[];for(var Oe in H)ye.push([Oe,H[Oe]]);var Ee;if(ue===void 0||ue==="key")Ee=0;else if(ue==="value")Ee=1;else throw new s.TemplateError("dictsort filter: You can only sort by either key or value");return ye.sort(function(B,ke){var Ge=B[Ee],O=ke[Ee];return ie||(s.isString(Ge)&&(Ge=Ge.toUpperCase()),s.isString(O)&&(O=O.toUpperCase())),Ge>O?1:Ge===O?0:-1}),ye}o.dictsort=y;function f(H,ie){return JSON.stringify(H,null,ie)}o.dump=f;function u(H){return H instanceof a.SafeString?H:(H=H??"",a.markSafe(s.escape(H.toString())))}o.escape=u;function d(H){return H instanceof a.SafeString?H:(H=H??"",a.markSafe(H.toString()))}o.safe=d;function S(H){return H[0]}o.first=S;function A(H){return H=H??"",a.markSafe(s.escape(H.toString()))}o.forceescape=A;function b(H,ie){return s.groupBy(H,ie,this.env.opts.throwOnUndefined)}o.groupby=b;function g(H,ie,ue){if(H=c(H,""),H==="")return"";ie=ie||4;var ye=H.split(`
`),Oe=s.repeat(" ",ie),Ee=ye.map(function(B,ke){return ke===0&&!ue?B:""+Oe+B}).join(`
`);return a.copySafeness(H,Ee)}o.indent=g;function x(H,ie,ue){return ie=ie||"",ue&&(H=s.map(H,function(ye){return ye[ue]})),H.join(ie)}o.join=x;function w(H){return H[H.length-1]}o.last=w;function _(H){var ie=c(H,"");return ie!==void 0?typeof Map=="function"&&ie instanceof Map||typeof Set=="function"&&ie instanceof Set?ie.size:s.isObject(ie)&&!(ie instanceof a.SafeString)?s.keys(ie).length:ie.length:0}o.length=_;function M(H){if(s.isString(H))return H.split("");if(s.isObject(H))return s._entries(H||{}).map(function(ie){var ue=ie[0],ye=ie[1];return{key:ue,value:ye}});if(s.isArray(H))return H;throw new s.TemplateError("list filter: type not iterable")}o.list=M;function T(H){return H=c(H,""),H.toLowerCase()}o.lower=T;function R(H){return H==null?"":a.copySafeness(H,H.replace(/\r\n|\n/g,`<br />
`))}o.nl2br=R;function C(H){return H[Math.floor(Math.random()*H.length)]}o.random=C;function D(H){function ie(ue,ye,Oe){ye===void 0&&(ye="truthy");var Ee=this,B=Ee.env.getTest(ye);return s.toArray(ue).filter(function(ke){return B.call(Ee,ke,Oe)===H})}return ie}o.reject=D(!1);function N(H,ie){return H.filter(function(ue){return!ue[ie]})}o.rejectattr=N,o.select=D(!0);function U(H,ie){return H.filter(function(ue){return!!ue[ie]})}o.selectattr=U;function k(H,ie,ue,ye){var Oe=H;if(ie instanceof RegExp)return H.replace(ie,ue);typeof ye>"u"&&(ye=-1);var Ee="";if(typeof ie=="number")ie=""+ie;else if(typeof ie!="string")return H;if(typeof H=="number"&&(H=""+H),typeof H!="string"&&!(H instanceof a.SafeString))return H;if(ie==="")return Ee=ue+H.split("").join(ue)+ue,a.copySafeness(H,Ee);var B=H.indexOf(ie);if(ye===0||B===-1)return H;for(var ke=0,Ge=0;B>-1&&(ye===-1||Ge<ye);)Ee+=H.substring(ke,B)+ue,ke=B+ie.length,Ge++,B=H.indexOf(ie,ke);return ke<H.length&&(Ee+=H.substring(ke)),a.copySafeness(Oe,Ee)}o.replace=k;function P(H){var ie;return s.isString(H)?ie=M(H):ie=s.map(H,function(ue){return ue}),ie.reverse(),s.isString(H)?a.copySafeness(H,ie.join("")):ie}o.reverse=P;function F(H,ie,ue){ie=ie||0;var ye=Math.pow(10,ie),Oe;return ue==="ceil"?Oe=Math.ceil:ue==="floor"?Oe=Math.floor:Oe=Math.round,Oe(H*ye)/ye}o.round=F;function I(H,ie,ue){for(var ye=Math.floor(H.length/ie),Oe=H.length%ie,Ee=[],B=0,ke=0;ke<ie;ke++){var Ge=B+ke*ye;ke<Oe&&B++;var O=B+(ke+1)*ye,E=H.slice(Ge,O);ue&&ke>=Oe&&E.push(ue),Ee.push(E)}return Ee}o.slice=I;function z(H,ie,ue){return ue===void 0&&(ue=0),ie&&(H=s.map(H,function(ye){return ye[ie]})),ue+H.reduce(function(ye,Oe){return ye+Oe},0)}o.sum=z,o.sort=a.makeMacro(["value","reverse","case_sensitive","attribute"],[],function(H,ie,ue,ye){var Oe=this,Ee=s.map(H,function(ke){return ke}),B=s.getAttrGetter(ye);return Ee.sort(function(ke,Ge){var O=ye?B(ke):ke,E=ye?B(Ge):Ge;if(Oe.env.opts.throwOnUndefined&&ye&&(O===void 0||E===void 0))throw new TypeError('sort: attribute "'+ye+'" resolved to undefined');return!ue&&s.isString(O)&&s.isString(E)&&(O=O.toLowerCase(),E=E.toLowerCase()),O<E?ie?1:-1:O>E?ie?-1:1:0}),Ee});function W(H){return a.copySafeness(H,H)}o.string=W;function ae(H,ie){H=c(H,"");var ue=/<\/?([a-z][a-z0-9]*)\b[^>]*>|<!--[\s\S]*?-->/gi,ye=Le(H.replace(ue,"")),Oe="";return ie?Oe=ye.replace(/^ +| +$/gm,"").replace(/ +/g," ").replace(/(\r\n)/g,`
`).replace(/\n\n\n+/g,`

`):Oe=ye.replace(/\s+/gi," "),a.copySafeness(H,Oe)}o.striptags=ae;function he(H){H=c(H,"");var ie=H.split(" ").map(function(ue){return m(ue)});return a.copySafeness(H,ie.join(" "))}o.title=he;function Le(H){return a.copySafeness(H,H.replace(/^\s*|\s*$/g,""))}o.trim=Le;function Me(H,ie,ue,ye){var Oe=H;if(H=c(H,""),ie=ie||255,H.length<=ie)return H;if(ue)H=H.substring(0,ie);else{var Ee=H.lastIndexOf(" ",ie);Ee===-1&&(Ee=ie),H=H.substring(0,Ee)}return H+=ye??"...",a.copySafeness(Oe,H)}o.truncate=Me;function ze(H){return H=c(H,""),H.toUpperCase()}o.upper=ze;function Q(H){var ie=encodeURIComponent;if(s.isString(H))return ie(H);var ue=s.isArray(H)?H:s._entries(H);return ue.map(function(ye){var Oe=ye[0],Ee=ye[1];return ie(Oe)+"="+ie(Ee)}).join("&")}o.urlencode=Q;var Z=/^(?:\(|<|&lt;)?(.*?)(?:\.|,|\)|\n|&gt;)?$/,ne=/^[\w.!#$%&'*+\-\/=?\^`{|}~]+@[a-z\d\-]+(\.[a-z\d\-]+)+$/i,oe=/^https?:\/\/.*$/,re=/^www\./,xe=/\.(?:org|net|com)(?:\:|\/|$)/;function je(H,ie,ue){l(ie)&&(ie=1/0);var ye=ue===!0?' rel="nofollow"':"",Oe=H.split(/(\s+)/).filter(function(Ee){return Ee&&Ee.length}).map(function(Ee){var B=Ee.match(Z),ke=B?B[1]:Ee,Ge=ke.substr(0,ie);return oe.test(ke)?'<a href="'+ke+'"'+ye+">"+Ge+"</a>":re.test(ke)?'<a href="http://'+ke+'"'+ye+">"+Ge+"</a>":ne.test(ke)?'<a href="mailto:'+ke+'">'+ke+"</a>":xe.test(ke)?'<a href="http://'+ke+'"'+ye+">"+Ge+"</a>":Ee});return Oe.join("")}o.urlize=je;function Xe(H){H=c(H,"");var ie=H?H.match(/\w+/g):null;return ie?ie.length:null}o.wordcount=Xe;function Ne(H,ie){var ue=parseFloat(H);return l(ue)?ie:ue}o.float=Ne;var ct=a.makeMacro(["value","default","base"],[],function(H,ie,ue){ue===void 0&&(ue=10);var ye=parseInt(H,ue);return l(ye)?ie:ye});o.int=ct,o.d=o.default,o.e=o.escape}),(function(t,r,n){function s(l,h){l.prototype=Object.create(h.prototype),l.prototype.constructor=l,a(l,h)}function a(l,h){return a=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(m,p){return m.__proto__=p,m},a(l,h)}var o=n(6),c=(function(l){s(h,l);function h(p){var v;return v=l.call(this)||this,v.precompiled=p||{},v}var m=h.prototype;return m.getSource=function(p){return this.precompiled[p]?{src:{type:"code",obj:this.precompiled[p]},path:p}:null},h})(o);t.exports={PrecompiledLoader:c}}),(function(t,r,n){var s=n(2).SafeString;function a(C){return typeof C=="function"}r.callable=a;function o(C){return C!==void 0}r.defined=o;function c(C,D){return C%D===0}r.divisibleby=c;function l(C){return C instanceof s}r.escaped=l;function h(C,D){return C===D}r.equalto=h,r.eq=r.equalto,r.sameas=r.equalto;function m(C){return C%2===0}r.even=m;function p(C){return!C}r.falsy=p;function v(C,D){return C>=D}r.ge=v;function y(C,D){return C>D}r.greaterthan=y,r.gt=r.greaterthan;function f(C,D){return C<=D}r.le=f;function u(C,D){return C<D}r.lessthan=u,r.lt=r.lessthan;function d(C){return C.toLowerCase()===C}r.lower=d;function S(C,D){return C!==D}r.ne=S;function A(C){return C===null}r.null=A;function b(C){return typeof C=="number"}r.number=b;function g(C){return C%2===1}r.odd=g;function x(C){return typeof C=="string"}r.string=x;function w(C){return!!C}r.truthy=w;function _(C){return C===void 0}r.undefined=_;function M(C){return C.toUpperCase()===C}r.upper=M;function T(C){return typeof Symbol<"u"?!!C[Symbol.iterator]:Array.isArray(C)||typeof C=="string"}r.iterable=T;function R(C){var D=C!=null&&typeof C=="object"&&!Array.isArray(C);return Set?D&&!(C instanceof Set):D}r.mapping=R}),(function(t,r,n){function s(c){var l=-1;return{current:null,reset:function(){l=-1,this.current=null},next:function(){return l++,l>=c.length&&(l=0),this.current=c[l],this.current}}}function a(c){c=c||",";var l=!0;return function(){var h=l?"":c;return l=!1,h}}function o(){return{range:function(c,l,h){typeof l>"u"?(l=c,c=0,h=1):h||(h=1);var m=[];if(h>0)for(var p=c;p<l;p+=h)m.push(p);else for(var v=c;v>l;v+=h)m.push(v);return m},cycler:function(){return s(Array.prototype.slice.call(arguments))},joiner:function(c){return a(c)}}}t.exports=o}),(function(t,r,n){var s=n(4);t.exports=function(a,o){function c(l,h){if(this.name=l,this.path=l,this.defaultEngine=h.defaultEngine,this.ext=s.extname(l),!this.ext&&!this.defaultEngine)throw new Error("No default engine was specified and no extension was provided.");this.ext||(this.name+=this.ext=(this.defaultEngine[0]!=="."?".":"")+this.defaultEngine)}return c.prototype.render=function(l,h){a.render(this.name,l,h)},o.set("view",c),o.set("nunjucksEnv",a),a}}),(function(t,r,n){var s=n(4),a=n(4),o=n(0),c=o._prettifyError,l=n(5),h=n(7),m=h.Environment,p=n(24);function v(d,S){return Array.isArray(S)?S.some(function(A){return d.match(A)}):!1}function y(d,S){S=S||{},S.isString=!0;var A=S.env||new m([]),b=S.wrapper||p;if(!S.name)throw new Error('the "name" option is required when compiling a string');return b([u(d,S.name,A)],S)}function f(d,S){S=S||{};var A=S.env||new m([]),b=S.wrapper||p;if(S.isString)return y(d,S);var g=s.existsSync(d)&&s.statSync(d),x=[],w=[];function _(R){s.readdirSync(R).forEach(function(C){var D=a.join(R,C),N=D.substr(a.join(d,"/").length),U=s.statSync(D);U&&U.isDirectory()?(N+="/",v(N,S.exclude)||_(D)):v(N,S.include)&&w.push(D)})}if(g.isFile())x.push(u(s.readFileSync(d,"utf-8"),S.name||d,A));else if(g.isDirectory()){_(d);for(var M=0;M<w.length;M++){var T=w[M].replace(a.join(d,"/"),"");try{x.push(u(s.readFileSync(w[M],"utf-8"),T,A))}catch(R){if(S.force)console.error(R);else throw R}}}return b(x,S)}function u(d,S,A){A=A||new m([]);var b=A.asyncFilters,g=A.extensionsList,x;S=S.replace(/\\/g,"/");try{x=l.compile(d,b,g,S,A.opts)}catch(w){throw c(S,!1,w)}return{name:S,template:x}}t.exports={precompile:f,precompileString:y}}),(function(t,r,n){function s(a,o){var c="";o=o||{};for(var l=0;l<a.length;l++){var h=JSON.stringify(a[l].name),m=a[l].template;c+="(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})["+h+`] = (function() {
`+m+`
})();
`,o.asFunction&&(c+="return function(ctx, cb) { return nunjucks.render("+h+`, ctx, cb); }
`),c+=`})();
`}return c}t.exports=s}),(function(t,r,n){function s(){var a=this.runtime,o=this.lib,c=this.compiler.Compiler,l=this.parser.Parser,h=this.nodes,m=this.lexer,p=a.contextOrFrameLookup,v=a.memberLookup,y,f;c&&(y=c.prototype.assertType),l&&(f=l.prototype.parseAggregate);function u(){a.contextOrFrameLookup=p,a.memberLookup=v,c&&(c.prototype.assertType=y),l&&(l.prototype.parseAggregate=f)}a.contextOrFrameLookup=function(w,_,M){var T=p.apply(this,arguments);if(T!==void 0)return T;switch(M){case"True":return!0;case"False":return!1;case"None":return null;default:return}};function d(w){return{index:w.index,lineno:w.lineno,colno:w.colno}}if(h&&c&&l){var S=h.Node.extend("Slice",{fields:["start","stop","step"],init:function(w,_,M,T,R){M=M||new h.Literal(w,_,null),T=T||new h.Literal(w,_,null),R=R||new h.Literal(w,_,1),this.parent(w,_,M,T,R)}});c.prototype.assertType=function(w){w instanceof S||y.apply(this,arguments)},c.prototype.compileSlice=function(w,_){this._emit("("),this._compileExpression(w.start,_),this._emit("),("),this._compileExpression(w.stop,_),this._emit("),("),this._compileExpression(w.step,_),this._emit(")")},l.prototype.parseAggregate=function(){var w=this,_=d(this.tokens);_.colno--,_.index--;try{return f.apply(this)}catch(k){var M=d(this.tokens),T=function(){return o._assign(w.tokens,M),k};o._assign(this.tokens,_),this.peeked=!1;var R=this.peekToken();if(R.type!==m.TOKEN_LEFT_BRACKET)throw T();this.nextToken();for(var C=new S(R.lineno,R.colno),D=!1,N=0;N<=C.fields.length&&!this.skip(m.TOKEN_RIGHT_BRACKET);N++){if(N===C.fields.length)if(D)this.fail("parseSlice: too many slice components",R.lineno,R.colno);else break;if(this.skip(m.TOKEN_COLON))D=!0;else{var U=C.fields[N];C[U]=this.parseExpression(),D=this.skip(m.TOKEN_COLON)||D}}if(!D)throw T();return new h.Array(R.lineno,R.colno,[C])}}}function A(w,_,M,T){w=w||[],_===null&&(_=T<0?w.length-1:0),M===null?M=T<0?-1:w.length:M<0&&(M+=w.length),_<0&&(_+=w.length);for(var R=[],C=_;!(C<0||C>w.length||T>0&&C>=M||T<0&&C<=M);C+=T)R.push(a.memberLookup(w,C));return R}function b(w,_){return Object.prototype.hasOwnProperty.call(w,_)}var g={pop:function(w){if(w===void 0)return this.pop();if(w>=this.length||w<0)throw new Error("KeyError");return this.splice(w,1)},append:function(w){return this.push(w)},remove:function(w){for(var _=0;_<this.length;_++)if(this[_]===w)return this.splice(_,1);throw new Error("ValueError")},count:function(w){for(var _=0,M=0;M<this.length;M++)this[M]===w&&_++;return _},index:function(w){var _;if((_=this.indexOf(w))===-1)throw new Error("ValueError");return _},find:function(w){return this.indexOf(w)},insert:function(w,_){return this.splice(w,0,_)}},x={items:function(){return o._entries(this)},values:function(){return o._values(this)},keys:function(){return o.keys(this)},get:function(w,_){var M=this[w];return M===void 0&&(M=_),M},has_key:function(w){return b(this,w)},pop:function(w,_){var M=this[w];if(M===void 0&&_!==void 0)M=_;else{if(M===void 0)throw new Error("KeyError");delete this[w]}return M},popitem:function(){var w=o.keys(this);if(!w.length)throw new Error("KeyError");var _=w[0],M=this[_];return delete this[_],[_,M]},setdefault:function(w,_){return _===void 0&&(_=null),w in this||(this[w]=_),this[w]},update:function(w){return o._assign(this,w),null}};return x.iteritems=x.items,x.itervalues=x.values,x.iterkeys=x.keys,a.memberLookup=function(w,_,M){return arguments.length===4?A.apply(this,arguments):(w=w||{},o.isArray(w)&&b(g,_)?g[_].bind(w):o.isObject(w)&&b(x,_)?x[_].bind(w):v.apply(this,arguments))},u}t.exports=s})])})})(La)),La.exports}var t_=e_();const ts=Jv(t_),Ca=new Set(["constructor","__proto__","prototype","__defineGetter__","__defineSetter__","__lookupGetter__","__lookupSetter__","call","apply","bind"]),An=new Set([Function,Object.getPrototypeOf(async function(){}).constructor,Object.getPrototypeOf(function*(){}).constructor,Object.getPrototypeOf(async function*(){}).constructor,Object,Reflect]),Br=(i,e)=>Object.prototype.hasOwnProperty.call(i,e),i_=i=>typeof i=="symbol"?i:String(i),r_=/^(?:[\w$]|[^\p{ASCII}\p{C}\p{Z}])+$/u,n_=/[\\\r\n\u2028\u2029]/,$c=i=>{throw new Error("The name "+JSON.stringify(i)+" is not allowed in templates")},Pl=i=>{r_.test(String(i))||$c(i)},Un=i=>{i?.typename==="FunCall"?Un(i.name):i?.typename==="LookupVal"?(Un(i.target),Un(i.val)):i?.typename==="Literal"&&typeof i.value=="string"&&n_.test(i.value)&&$c(i.value)},s_=i=>{switch(i.typename){case"Set":return i.targets??[];case"Macro":case"Caller":return[i.name];default:return[]}},a_=i=>{switch(i.typename){case"For":case"AsyncEach":case"AsyncAll":return i.name?.typename==="Array"?i.name.children??[]:[];case"Macro":case"Caller":{const e=i.args?.children[i.args.children.length-1];return e?.typename==="Dict"||e?.typename==="KeywordArgs"?(e.children??[]).map(t=>t.key):[]}default:return[]}},Il=i=>{if(i?.typename!=="Symbol")throw new Error("Only plain names can be assigned in templates")},o_=new Set(["Include","Import","FromImport","Extends"]),l_=i=>{if(o_.has(i.typename))throw new Error("Loading another template is not allowed in templates");if(i.typename==="Symbol")Pl(i.value);else if(i.typename==="Is"){const e=i.right?.name??i.right;e?.value!==void 0&&Pl(e.value)}else i.typename==="FunCall"&&Un(i.name);for(const e of s_(i))if(Il(e),Ca.has(String(e?.value)))throw new Error("Assigning to `"+String(e?.value)+"` is not allowed in templates");a_(i).forEach(Il)},c_=i=>typeof i=="object"&&i!==null&&"typename"in i,Pa=(i,e)=>{Array.isArray(i)?i.forEach(t=>Pa(t,e)):c_(i)&&(e(i),Object.values(i).forEach(t=>Pa(t,e)))},h_=i=>{if(typeof i!="string")throw new Error("Templates must be strings");const e=ts;let t;try{t=e.parser.parse(i)}catch{return}Pa(t,l_)},u_=()=>ts.runtime,d_=()=>{const i=new ts.Environment([]);i.loaders=[];const e=i;return e.getFilter=function(t){if(!Br(this.filters,t)||!this.filters[t])throw new Error("filter not found: "+t);return this.filters[t]},e.getTest=function(t){if(!Br(this.tests,t)||!this.tests[t])throw new Error("test not found: "+t);return this.tests[t]},e.getGlobal=function(t){if(!Br(this.globals,t)||typeof this.globals[t]>"u")throw new Error("global not found: "+t);return this.globals[t]},i};let Bs=!1;function p_(i){const e=u_();if(Bs||!e)return i();const t=e.memberLookup,r=e.contextOrFrameLookup,n=e.callWrap;e.memberLookup=(s,a)=>{if(s==null||An.has(s))return;const o=i_(a);if(!(typeof o=="string"&&Ca.has(o))&&!An.has(s[o]))return t(s,o)},e.contextOrFrameLookup=(s,a,o)=>{const c=String(o);if(Ca.has(c))return;let l=a.lookup(c);if(l===void 0){const{ctx:h,env:m}=s;Br(h,c)?l=h[c]:Br(m.globals,c)&&(l=m.globals[c])}if(!An.has(l))return l},e.callWrap=(s,a,o,c)=>{if(An.has(s))throw new Error("Unable to call `"+String(a)+"`, which is not allowed in templates");return n(s,a,o,c)},Bs=!0;try{return i()}finally{e.memberLookup=t,e.contextOrFrameLookup=r,e.callWrap=n,Bs=!1}}function f_(i){const e={};for(const[r,n]of Object.entries(i.templates))h_(n),e[r]=ts.compile(n,d_());const t=r=>{r.result={};for(const n of Object.keys(i.templates))r.result[n]=e[n].render(r.properties||{})};return p_(()=>{"features"in i.geojson?i.geojson.features.forEach(t):t(i.geojson)}),i.geojson}const Nl={templateExtractor:f_},S_=Object.freeze(Object.defineProperty({__proto__:null,Quyuan:Nl,QySwiper:qc,QySwiperSlide:Yc,QyViewer:Zc,default:Nl},Symbol.toStringTag,{value:"Module"}));export{$a as $,Lc as A,Ba as B,Du as C,Mt as D,wt as E,Ft as F,Ht as G,qe as H,yr as I,Ja as J,Kt as K,Mc as L,Ec as M,Na as N,Ut as O,It as P,Jn as Q,vt as R,Sl as S,b_ as T,S_ as U,Vt as V,We as X,Yt as Y,Zt as Z,_r as _,X as a,Je as b,x_ as c,St as d,Ke as e,fi as f,pt as g,Ye as h,Au as i,Vn as j,At as k,Xu as l,Zo as m,Xi as n,_i as o,g_ as p,v_ as q,ja as r,si as s,av as t,ht as u,vo as v,ft as w,y_ as x,__ as y,za as z};
