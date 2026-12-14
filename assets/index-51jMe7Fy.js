(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ec="174",yd=0,Nc=1,Sd=2,mu=1,wd=2,Vn=3,fi=0,Ve=1,De=2,ci=0,ms=1,Ga=2,Oc=3,zc=4,Ed=5,Ci=100,bd=101,Td=102,Ad=103,Cd=104,Rd=200,Pd=201,Ld=202,Dd=203,Va=204,Wa=205,Id=206,Fd=207,Ud=208,Nd=209,Od=210,zd=211,Bd=212,kd=213,Hd=214,Xa=0,qa=1,$a=2,_s=3,Ya=4,Za=5,ja=6,Ja=7,nc=0,Gd=1,Vd=2,hi=0,Wd=1,Xd=2,qd=3,gu=4,$d=5,Yd=6,Zd=7,xu=300,Ms=301,ys=302,Ka=303,Qa=304,Uo=306,Mo=1e3,In=1001,tl=1002,rn=1003,jd=1004,br=1005,An=1006,jo=1007,li=1008,Zn=1009,vu=1010,_u=1011,or=1012,ic=1013,Bi=1014,Fn=1015,Mr=1016,sc=1017,rc=1018,Ss=1020,Mu=35902,yu=1021,Su=1022,Cn=1023,wu=1024,Eu=1025,gs=1026,ws=1027,oc=1028,ac=1029,bu=1030,lc=1031,cc=1033,ho=33776,uo=33777,fo=33778,po=33779,el=35840,nl=35841,il=35842,sl=35843,rl=36196,ol=37492,al=37496,ll=37808,cl=37809,hl=37810,ul=37811,dl=37812,fl=37813,pl=37814,ml=37815,gl=37816,xl=37817,vl=37818,_l=37819,Ml=37820,yl=37821,mo=36492,Sl=36494,wl=36495,Tu=36283,El=36284,bl=36285,Tl=36286,Jd=3200,Kd=3201,hc=0,Qd=1,oi="",Ge="srgb",Es="srgb-linear",yo="linear",de="srgb",Zi=7680,tf=7681,ef=517,Bc=519,nf=512,sf=513,rf=514,Au=515,of=516,af=517,lf=518,cf=519,kc=35044,Hc="300 es",Xn=2e3,So=2001;class Rs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Jo=Math.PI/180,Al=180/Math.PI;function Ps(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[i&255]+Oe[i>>8&255]+Oe[i>>16&255]+Oe[i>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function te(i,t,e){return Math.max(t,Math.min(e,i))}function hf(i,t){return(i%t+t)%t}function Ko(i,t,e){return(1-e)*i+e*t}function zs(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function $e(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class yt{constructor(t=0,e=0){yt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class jt{constructor(t,e,n,s,r,o,a,l,c){jt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],x=s[0],m=s[3],p=s[6],y=s[1],M=s[4],v=s[7],L=s[2],A=s[5],b=s[8];return r[0]=o*x+a*y+l*L,r[3]=o*m+a*M+l*A,r[6]=o*p+a*v+l*b,r[1]=c*x+h*y+u*L,r[4]=c*m+h*M+u*A,r[7]=c*p+h*v+u*b,r[2]=d*x+f*y+g*L,r[5]=d*m+f*M+g*A,r[8]=d*p+f*v+g*b,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,g=e*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/g;return t[0]=u*x,t[1]=(s*c-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=d*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-a*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Qo.makeScale(t,e)),this}rotate(t){return this.premultiply(Qo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Qo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Qo=new jt;function Cu(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function wo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function uf(){const i=wo("canvas");return i.style.display="block",i}const Gc={};function Ti(i){i in Gc||(Gc[i]=!0,console.warn(i))}function df(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function ff(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function pf(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Vc=new jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wc=new jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function mf(){const i={enabled:!0,workingColorSpace:Es,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===de&&(s.r=Yn(s.r),s.g=Yn(s.g),s.b=Yn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===de&&(s.r=xs(s.r),s.g=xs(s.g),s.b=xs(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===oi?yo:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Es]:{primaries:t,whitePoint:n,transfer:yo,toXYZ:Vc,fromXYZ:Wc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ge},outputColorSpaceConfig:{drawingBufferColorSpace:Ge}},[Ge]:{primaries:t,whitePoint:n,transfer:de,toXYZ:Vc,fromXYZ:Wc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ge}}}),i}const oe=mf();function Yn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function xs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ji;class gf{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ji===void 0&&(ji=wo("canvas")),ji.width=t.width,ji.height=t.height;const n=ji.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=ji}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=wo("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Yn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Yn(e[n]/255)*255):e[n]=Yn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let xf=0;class uc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:xf++}),this.uuid=Ps(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(ta(s[o].image)):r.push(ta(s[o]))}else r=ta(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function ta(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?gf.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let vf=0;class Ue extends Rs{constructor(t=Ue.DEFAULT_IMAGE,e=Ue.DEFAULT_MAPPING,n=In,s=In,r=An,o=li,a=Cn,l=Zn,c=Ue.DEFAULT_ANISOTROPY,h=oi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vf++}),this.uuid=Ps(),this.name="",this.source=new uc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new yt(0,0),this.repeat=new yt(1,1),this.center=new yt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==xu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Mo:t.x=t.x-Math.floor(t.x);break;case In:t.x=t.x<0?0:1;break;case tl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Mo:t.y=t.y-Math.floor(t.y);break;case In:t.y=t.y<0?0:1;break;case tl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ue.DEFAULT_IMAGE=null;Ue.DEFAULT_MAPPING=xu;Ue.DEFAULT_ANISOTROPY=1;class Me{constructor(t=0,e=0,n=0,s=1){Me.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const M=(c+1)/2,v=(f+1)/2,L=(p+1)/2,A=(h+d)/4,b=(u+x)/4,R=(g+m)/4;return M>v&&M>L?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=A/n,r=b/n):v>L?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=A/s,r=R/s):L<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(L),n=b/r,s=R/r),this.set(n,s,r,e),this}let y=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(u-x)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this.w=te(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this.w=te(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class _f extends Rs{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Me(0,0,t,e),this.scissorTest=!1,this.viewport=new Me(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ue(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new uc(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ki extends _f{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Ru extends Ue{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=In,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Mf extends Ue{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=In,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Xi{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const d=r[o+0],f=r[o+1],g=r[o+2],x=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=x;return}if(u!==x||l!==d||c!==f||h!==g){let m=1-a;const p=l*d+c*f+h*g+u*x,y=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){const L=Math.sqrt(M),A=Math.atan2(L,p*y);m=Math.sin(m*A)/L,a=Math.sin(a*A)/L}const v=a*y;if(l=l*m+d*v,c=c*m+f*v,h=h*m+g*v,u=u*m+x*v,m===1-a){const L=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=L,c*=L,h*=L,u*=L}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],g=r[o+3];return t[e]=a*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-a*f,t[e+2]=c*g+h*f+a*d-l*u,t[e+3]=h*g-a*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(te(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const f=1-e;return this._w=f*o+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class F{constructor(t=0,e=0,n=0){F.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Xc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Xc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ea.copy(this).projectOnVector(t),this.sub(ea)}reflect(t){return this.sub(ea.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ea=new F,Xc=new Xi;class qi{constructor(t=new F(1/0,1/0,1/0),e=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(yn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(yn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=yn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,yn):yn.fromBufferAttribute(r,o),yn.applyMatrix4(t.matrixWorld),this.expandByPoint(yn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Tr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Tr.copy(n.boundingBox)),Tr.applyMatrix4(t.matrixWorld),this.union(Tr)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,yn),yn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Bs),Ar.subVectors(this.max,Bs),Ji.subVectors(t.a,Bs),Ki.subVectors(t.b,Bs),Qi.subVectors(t.c,Bs),Qn.subVectors(Ki,Ji),ti.subVectors(Qi,Ki),_i.subVectors(Ji,Qi);let e=[0,-Qn.z,Qn.y,0,-ti.z,ti.y,0,-_i.z,_i.y,Qn.z,0,-Qn.x,ti.z,0,-ti.x,_i.z,0,-_i.x,-Qn.y,Qn.x,0,-ti.y,ti.x,0,-_i.y,_i.x,0];return!na(e,Ji,Ki,Qi,Ar)||(e=[1,0,0,0,1,0,0,0,1],!na(e,Ji,Ki,Qi,Ar))?!1:(Cr.crossVectors(Qn,ti),e=[Cr.x,Cr.y,Cr.z],na(e,Ji,Ki,Qi,Ar))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,yn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(yn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(On[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),On[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),On[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),On[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),On[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),On[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),On[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),On[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(On),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const On=[new F,new F,new F,new F,new F,new F,new F,new F],yn=new F,Tr=new qi,Ji=new F,Ki=new F,Qi=new F,Qn=new F,ti=new F,_i=new F,Bs=new F,Ar=new F,Cr=new F,Mi=new F;function na(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Mi.fromArray(i,r);const a=s.x*Math.abs(Mi.x)+s.y*Math.abs(Mi.y)+s.z*Math.abs(Mi.z),l=t.dot(Mi),c=e.dot(Mi),h=n.dot(Mi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const yf=new qi,ks=new F,ia=new F;class Ls{constructor(t=new F,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):yf.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ks.subVectors(t,this.center);const e=ks.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ks,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ia.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ks.copy(t.center).add(ia)),this.expandByPoint(ks.copy(t.center).sub(ia))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const zn=new F,sa=new F,Rr=new F,ei=new F,ra=new F,Pr=new F,oa=new F;class dc{constructor(t=new F,e=new F(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,zn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=zn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(zn.copy(this.origin).addScaledVector(this.direction,e),zn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){sa.copy(t).add(e).multiplyScalar(.5),Rr.copy(e).sub(t).normalize(),ei.copy(this.origin).sub(sa);const r=t.distanceTo(e)*.5,o=-this.direction.dot(Rr),a=ei.dot(this.direction),l=-ei.dot(Rr),c=ei.lengthSq(),h=Math.abs(1-o*o);let u,d,f,g;if(h>0)if(u=o*l-a,d=o*a-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const x=1/h;u*=x,d*=x,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(sa).addScaledVector(Rr,d),f}intersectSphere(t,e){zn.subVectors(t.center,this.origin);const n=zn.dot(this.direction),s=zn.dot(zn)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,zn)!==null}intersectTriangle(t,e,n,s,r){ra.subVectors(e,t),Pr.subVectors(n,t),oa.crossVectors(ra,Pr);let o=this.direction.dot(oa),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ei.subVectors(this.origin,t);const l=a*this.direction.dot(Pr.crossVectors(ei,Pr));if(l<0)return null;const c=a*this.direction.dot(ra.cross(ei));if(c<0||l+c>o)return null;const h=-a*ei.dot(oa);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ue{constructor(t,e,n,s,r,o,a,l,c,h,u,d,f,g,x,m){ue.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,d,f,g,x,m)}set(t,e,n,s,r,o,a,l,c,h,u,d,f,g,x,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ue().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/ts.setFromMatrixColumn(t,0).length(),r=1/ts.setFromMatrixColumn(t,1).length(),o=1/ts.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=o*h,f=o*u,g=a*h,x=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-x*c,e[9]=-a*l,e[2]=x-d*c,e[6]=g+f*c,e[10]=o*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d+x*a,e[4]=g*a-f,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-g,e[6]=x+d*a,e[10]=o*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d-x*a,e[4]=-o*u,e[8]=g+f*a,e[1]=f+g*a,e[5]=o*h,e[9]=x-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const d=o*h,f=o*u,g=a*h,x=a*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const d=o*l,f=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=x-d*u,e[8]=g*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-x*u}else if(t.order==="XZY"){const d=o*l,f=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=o*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=a*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Sf,t,wf)}lookAt(t,e,n){const s=this.elements;return tn.subVectors(t,e),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),ni.crossVectors(n,tn),ni.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),ni.crossVectors(n,tn)),ni.normalize(),Lr.crossVectors(tn,ni),s[0]=ni.x,s[4]=Lr.x,s[8]=tn.x,s[1]=ni.y,s[5]=Lr.y,s[9]=tn.y,s[2]=ni.z,s[6]=Lr.z,s[10]=tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],x=n[6],m=n[10],p=n[14],y=n[3],M=n[7],v=n[11],L=n[15],A=s[0],b=s[4],R=s[8],w=s[12],_=s[1],P=s[5],z=s[9],U=s[13],X=s[2],q=s[6],V=s[10],it=s[14],K=s[3],gt=s[7],wt=s[11],At=s[15];return r[0]=o*A+a*_+l*X+c*K,r[4]=o*b+a*P+l*q+c*gt,r[8]=o*R+a*z+l*V+c*wt,r[12]=o*w+a*U+l*it+c*At,r[1]=h*A+u*_+d*X+f*K,r[5]=h*b+u*P+d*q+f*gt,r[9]=h*R+u*z+d*V+f*wt,r[13]=h*w+u*U+d*it+f*At,r[2]=g*A+x*_+m*X+p*K,r[6]=g*b+x*P+m*q+p*gt,r[10]=g*R+x*z+m*V+p*wt,r[14]=g*w+x*U+m*it+p*At,r[3]=y*A+M*_+v*X+L*K,r[7]=y*b+M*P+v*q+L*gt,r[11]=y*R+M*z+v*V+L*wt,r[15]=y*w+M*U+v*it+L*At,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],x=t[7],m=t[11],p=t[15];return g*(+r*l*u-s*c*u-r*a*d+n*c*d+s*a*f-n*l*f)+x*(+e*l*f-e*c*d+r*o*d-s*o*f+s*c*h-r*l*h)+m*(+e*c*u-e*a*f-r*o*u+n*o*f+r*a*h-n*c*h)+p*(-s*a*h-e*l*u+e*a*d+s*o*u-n*o*d+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],x=t[13],m=t[14],p=t[15],y=u*m*c-x*d*c+x*l*f-a*m*f-u*l*p+a*d*p,M=g*d*c-h*m*c-g*l*f+o*m*f+h*l*p-o*d*p,v=h*x*c-g*u*c+g*a*f-o*x*f-h*a*p+o*u*p,L=g*u*l-h*x*l-g*a*d+o*x*d+h*a*m-o*u*m,A=e*y+n*M+s*v+r*L;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const b=1/A;return t[0]=y*b,t[1]=(x*d*r-u*m*r-x*s*f+n*m*f+u*s*p-n*d*p)*b,t[2]=(a*m*r-x*l*r+x*s*c-n*m*c-a*s*p+n*l*p)*b,t[3]=(u*l*r-a*d*r-u*s*c+n*d*c+a*s*f-n*l*f)*b,t[4]=M*b,t[5]=(h*m*r-g*d*r+g*s*f-e*m*f-h*s*p+e*d*p)*b,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*p-e*l*p)*b,t[7]=(o*d*r-h*l*r+h*s*c-e*d*c-o*s*f+e*l*f)*b,t[8]=v*b,t[9]=(g*u*r-h*x*r-g*n*f+e*x*f+h*n*p-e*u*p)*b,t[10]=(o*x*r-g*a*r+g*n*c-e*x*c-o*n*p+e*a*p)*b,t[11]=(h*a*r-o*u*r-h*n*c+e*u*c+o*n*f-e*a*f)*b,t[12]=L*b,t[13]=(h*x*s-g*u*s+g*n*d-e*x*d-h*n*m+e*u*m)*b,t[14]=(g*a*s-o*x*s-g*n*l+e*x*l+o*n*m-e*a*m)*b,t[15]=(o*u*s-h*a*s+h*n*l-e*u*l-o*n*d+e*a*d)*b,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,g=r*u,x=o*h,m=o*u,p=a*u,y=l*c,M=l*h,v=l*u,L=n.x,A=n.y,b=n.z;return s[0]=(1-(x+p))*L,s[1]=(f+v)*L,s[2]=(g-M)*L,s[3]=0,s[4]=(f-v)*A,s[5]=(1-(d+p))*A,s[6]=(m+y)*A,s[7]=0,s[8]=(g+M)*b,s[9]=(m-y)*b,s[10]=(1-(d+x))*b,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=ts.set(s[0],s[1],s[2]).length();const o=ts.set(s[4],s[5],s[6]).length(),a=ts.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Sn.copy(this);const c=1/r,h=1/o,u=1/a;return Sn.elements[0]*=c,Sn.elements[1]*=c,Sn.elements[2]*=c,Sn.elements[4]*=h,Sn.elements[5]*=h,Sn.elements[6]*=h,Sn.elements[8]*=u,Sn.elements[9]*=u,Sn.elements[10]*=u,e.setFromRotationMatrix(Sn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Xn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s);let f,g;if(a===Xn)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===So)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Xn){const l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(o-r),d=(e+t)*c,f=(n+s)*h;let g,x;if(a===Xn)g=(o+r)*u,x=-2*u;else if(a===So)g=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=x,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const ts=new F,Sn=new ue,Sf=new F(0,0,0),wf=new F(1,1,1),ni=new F,Lr=new F,tn=new F,qc=new ue,$c=new Xi;class _n{constructor(t=0,e=0,n=0,s=_n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(te(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-te(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(te(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-te(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(te(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-te(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return qc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(qc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return $c.setFromEuler(this),this.setFromQuaternion($c,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}_n.DEFAULT_ORDER="XYZ";class fc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Ef=0;const Yc=new F,es=new Xi,Bn=new ue,Dr=new F,Hs=new F,bf=new F,Tf=new Xi,Zc=new F(1,0,0),jc=new F(0,1,0),Jc=new F(0,0,1),Kc={type:"added"},Af={type:"removed"},ns={type:"childadded",child:null},aa={type:"childremoved",child:null};class ye extends Rs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ef++}),this.uuid=Ps(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ye.DEFAULT_UP.clone();const t=new F,e=new _n,n=new Xi,s=new F(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ue},normalMatrix:{value:new jt}}),this.matrix=new ue,this.matrixWorld=new ue,this.matrixAutoUpdate=ye.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return es.setFromAxisAngle(t,e),this.quaternion.multiply(es),this}rotateOnWorldAxis(t,e){return es.setFromAxisAngle(t,e),this.quaternion.premultiply(es),this}rotateX(t){return this.rotateOnAxis(Zc,t)}rotateY(t){return this.rotateOnAxis(jc,t)}rotateZ(t){return this.rotateOnAxis(Jc,t)}translateOnAxis(t,e){return Yc.copy(t).applyQuaternion(this.quaternion),this.position.add(Yc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Zc,t)}translateY(t){return this.translateOnAxis(jc,t)}translateZ(t){return this.translateOnAxis(Jc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Bn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Dr.copy(t):Dr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Hs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bn.lookAt(Hs,Dr,this.up):Bn.lookAt(Dr,Hs,this.up),this.quaternion.setFromRotationMatrix(Bn),s&&(Bn.extractRotation(s.matrixWorld),es.setFromRotationMatrix(Bn),this.quaternion.premultiply(es.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Kc),ns.child=t,this.dispatchEvent(ns),ns.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Af),aa.child=t,this.dispatchEvent(aa),aa.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Bn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Bn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Bn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Kc),ns.child=t,this.dispatchEvent(ns),ns.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hs,t,bf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hs,Tf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}ye.DEFAULT_UP=new F(0,1,0);ye.DEFAULT_MATRIX_AUTO_UPDATE=!0;ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const wn=new F,kn=new F,la=new F,Hn=new F,is=new F,ss=new F,Qc=new F,ca=new F,ha=new F,ua=new F,da=new Me,fa=new Me,pa=new Me;class bn{constructor(t=new F,e=new F,n=new F){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),wn.subVectors(t,e),s.cross(wn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){wn.subVectors(s,e),kn.subVectors(n,e),la.subVectors(t,e);const o=wn.dot(wn),a=wn.dot(kn),l=wn.dot(la),c=kn.dot(kn),h=kn.dot(la),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-a*h)*d,g=(o*h-a*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Hn)===null?!1:Hn.x>=0&&Hn.y>=0&&Hn.x+Hn.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Hn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Hn.x),l.addScaledVector(o,Hn.y),l.addScaledVector(a,Hn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return da.setScalar(0),fa.setScalar(0),pa.setScalar(0),da.fromBufferAttribute(t,e),fa.fromBufferAttribute(t,n),pa.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(da,r.x),o.addScaledVector(fa,r.y),o.addScaledVector(pa,r.z),o}static isFrontFacing(t,e,n,s){return wn.subVectors(n,e),kn.subVectors(t,e),wn.cross(kn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return wn.subVectors(this.c,this.b),kn.subVectors(this.a,this.b),wn.cross(kn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return bn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return bn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return bn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return bn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return bn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;is.subVectors(s,n),ss.subVectors(r,n),ca.subVectors(t,n);const l=is.dot(ca),c=ss.dot(ca);if(l<=0&&c<=0)return e.copy(n);ha.subVectors(t,s);const h=is.dot(ha),u=ss.dot(ha);if(h>=0&&u<=h)return e.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(is,o);ua.subVectors(t,r);const f=is.dot(ua),g=ss.dot(ua);if(g>=0&&f<=g)return e.copy(r);const x=f*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(ss,a);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return Qc.subVectors(r,s),a=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(Qc,a);const p=1/(m+x+d);return o=x*p,a=d*p,e.copy(n).addScaledVector(is,o).addScaledVector(ss,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Pu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ii={h:0,s:0,l:0},Ir={h:0,s:0,l:0};function ma(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Dt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ge){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=hf(t,1),e=te(e,0,1),n=te(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=ma(o,r,t+1/3),this.g=ma(o,r,t),this.b=ma(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=Ge){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ge){const n=Pu[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Yn(t.r),this.g=Yn(t.g),this.b=Yn(t.b),this}copyLinearToSRGB(t){return this.r=xs(t.r),this.g=xs(t.g),this.b=xs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ge){return oe.fromWorkingColorSpace(ze.copy(this),t),Math.round(te(ze.r*255,0,255))*65536+Math.round(te(ze.g*255,0,255))*256+Math.round(te(ze.b*255,0,255))}getHexString(t=Ge){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(ze.copy(this),e);const n=ze.r,s=ze.g,r=ze.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(ze.copy(this),e),t.r=ze.r,t.g=ze.g,t.b=ze.b,t}getStyle(t=Ge){oe.fromWorkingColorSpace(ze.copy(this),t);const e=ze.r,n=ze.g,s=ze.b;return t!==Ge?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ii),this.setHSL(ii.h+t,ii.s+e,ii.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ii),t.getHSL(Ir);const n=Ko(ii.h,Ir.h,e),s=Ko(ii.s,Ir.s,e),r=Ko(ii.l,Ir.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const ze=new Dt;Dt.NAMES=Pu;let Cf=0;class $i extends Rs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cf++}),this.uuid=Ps(),this.name="",this.type="Material",this.blending=ms,this.side=fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Va,this.blendDst=Wa,this.blendEquation=Ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Dt(0,0,0),this.blendAlpha=0,this.depthFunc=_s,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Bc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Zi,this.stencilZFail=Zi,this.stencilZPass=Zi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ms&&(n.blending=this.blending),this.side!==fi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Va&&(n.blendSrc=this.blendSrc),this.blendDst!==Wa&&(n.blendDst=this.blendDst),this.blendEquation!==Ci&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==_s&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Bc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Zi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Zi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Zi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class ie extends $i{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=nc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const we=new F,Fr=new yt;let Rf=0;class Ne{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=kc,this.updateRanges=[],this.gpuType=Fn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Fr.fromBufferAttribute(this,e),Fr.applyMatrix3(t),this.setXY(e,Fr.x,Fr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=zs(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=$e(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=zs(e,this.array)),e}setX(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=zs(e,this.array)),e}setY(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=zs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=zs(e,this.array)),e}setW(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=$e(e,this.array),n=$e(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=$e(e,this.array),n=$e(n,this.array),s=$e(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=$e(e,this.array),n=$e(n,this.array),s=$e(s,this.array),r=$e(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==kc&&(t.usage=this.usage),t}}class Lu extends Ne{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Du extends Ne{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Zt extends Ne{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Pf=0;const dn=new ue,ga=new ye,rs=new F,en=new qi,Gs=new qi,Re=new F;class xe extends Rs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pf++}),this.uuid=Ps(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Cu(t)?Du:Lu)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new jt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return dn.makeRotationFromQuaternion(t),this.applyMatrix4(dn),this}rotateX(t){return dn.makeRotationX(t),this.applyMatrix4(dn),this}rotateY(t){return dn.makeRotationY(t),this.applyMatrix4(dn),this}rotateZ(t){return dn.makeRotationZ(t),this.applyMatrix4(dn),this}translate(t,e,n){return dn.makeTranslation(t,e,n),this.applyMatrix4(dn),this}scale(t,e,n){return dn.makeScale(t,e,n),this.applyMatrix4(dn),this}lookAt(t){return ga.lookAt(t),ga.updateMatrix(),this.applyMatrix4(ga.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rs).negate(),this.translate(rs.x,rs.y,rs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Zt(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(Re.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Re),Re.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Re)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ls);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(t){const n=this.boundingSphere.center;if(en.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Gs.setFromBufferAttribute(a),this.morphTargetsRelative?(Re.addVectors(en.min,Gs.min),en.expandByPoint(Re),Re.addVectors(en.max,Gs.max),en.expandByPoint(Re)):(en.expandByPoint(Gs.min),en.expandByPoint(Gs.max))}en.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Re.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Re));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Re.fromBufferAttribute(a,c),l&&(rs.fromBufferAttribute(t,c),Re.add(rs)),s=Math.max(s,n.distanceToSquared(Re))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ne(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<n.count;R++)a[R]=new F,l[R]=new F;const c=new F,h=new F,u=new F,d=new yt,f=new yt,g=new yt,x=new F,m=new F;function p(R,w,_){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,_),d.fromBufferAttribute(r,R),f.fromBufferAttribute(r,w),g.fromBufferAttribute(r,_),h.sub(c),u.sub(c),f.sub(d),g.sub(d);const P=1/(f.x*g.y-g.x*f.y);isFinite(P)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(P),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(P),a[R].add(x),a[w].add(x),a[_].add(x),l[R].add(m),l[w].add(m),l[_].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let R=0,w=y.length;R<w;++R){const _=y[R],P=_.start,z=_.count;for(let U=P,X=P+z;U<X;U+=3)p(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const M=new F,v=new F,L=new F,A=new F;function b(R){L.fromBufferAttribute(s,R),A.copy(L);const w=a[R];M.copy(w),M.sub(L.multiplyScalar(L.dot(w))).normalize(),v.crossVectors(A,w);const P=v.dot(l[R])<0?-1:1;o.setXYZW(R,M.x,M.y,M.z,P)}for(let R=0,w=y.length;R<w;++R){const _=y[R],P=_.start,z=_.count;for(let U=P,X=P+z;U<X;U+=3)b(t.getX(U+0)),b(t.getX(U+1)),b(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ne(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new F,r=new F,o=new F,a=new F,l=new F,c=new F,h=new F,u=new F;if(t)for(let d=0,f=t.count;d<f;d+=3){const g=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Re.fromBufferAttribute(t,e),Re.normalize(),t.setXYZ(e,Re.x,Re.y,Re.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let x=0,m=l.length;x<m;x++){a.isInterleavedBufferAttribute?f=l[x]*a.data.stride+a.offset:f=l[x]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new Ne(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new xe,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const th=new ue,yi=new dc,Ur=new Ls,eh=new F,Nr=new F,Or=new F,zr=new F,xa=new F,Br=new F,nh=new F,kr=new F;class Yt extends ye{constructor(t=new xe,e=new ie){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){Br.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],u=r[l];h!==0&&(xa.fromBufferAttribute(u,t),o?Br.addScaledVector(xa,h):Br.addScaledVector(xa.sub(e),h))}e.add(Br)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ur.copy(n.boundingSphere),Ur.applyMatrix4(r),yi.copy(t.ray).recast(t.near),!(Ur.containsPoint(yi.origin)===!1&&(yi.intersectSphere(Ur,eh)===null||yi.origin.distanceToSquared(eh)>(t.far-t.near)**2))&&(th.copy(r).invert(),yi.copy(t.ray).applyMatrix4(th),!(n.boundingBox!==null&&yi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,yi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){const m=d[g],p=o[m.materialIndex],y=Math.max(m.start,f.start),M=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,L=M;v<L;v+=3){const A=a.getX(v),b=a.getX(v+1),R=a.getX(v+2);s=Hr(this,p,t,n,c,h,u,A,b,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){const y=a.getX(m),M=a.getX(m+1),v=a.getX(m+2);s=Hr(this,o,t,n,c,h,u,y,M,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){const m=d[g],p=o[m.materialIndex],y=Math.max(m.start,f.start),M=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,L=M;v<L;v+=3){const A=v,b=v+1,R=v+2;s=Hr(this,p,t,n,c,h,u,A,b,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){const y=m,M=m+1,v=m+2;s=Hr(this,o,t,n,c,h,u,y,M,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Lf(i,t,e,n,s,r,o,a){let l;if(t.side===Ve?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===fi,a),l===null)return null;kr.copy(a),kr.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(kr);return c<e.near||c>e.far?null:{distance:c,point:kr.clone(),object:i}}function Hr(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,Nr),i.getVertexPosition(l,Or),i.getVertexPosition(c,zr);const h=Lf(i,t,e,n,Nr,Or,zr,nh);if(h){const u=new F;bn.getBarycoord(nh,Nr,Or,zr,u),s&&(h.uv=bn.getInterpolatedAttribute(s,a,l,c,u,new yt)),r&&(h.uv1=bn.getInterpolatedAttribute(r,a,l,c,u,new yt)),o&&(h.normal=bn.getInterpolatedAttribute(o,a,l,c,u,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new F,materialIndex:0};bn.getNormal(Nr,Or,zr,d.normal),h.face=d,h.barycoord=u}return h}class pi extends xe{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Zt(c,3)),this.setAttribute("normal",new Zt(h,3)),this.setAttribute("uv",new Zt(u,2));function g(x,m,p,y,M,v,L,A,b,R,w){const _=v/b,P=L/R,z=v/2,U=L/2,X=A/2,q=b+1,V=R+1;let it=0,K=0;const gt=new F;for(let wt=0;wt<V;wt++){const At=wt*P-U;for(let Vt=0;Vt<q;Vt++){const Kt=Vt*_-z;gt[x]=Kt*y,gt[m]=At*M,gt[p]=X,c.push(gt.x,gt.y,gt.z),gt[x]=0,gt[m]=0,gt[p]=A>0?1:-1,h.push(gt.x,gt.y,gt.z),u.push(Vt/b),u.push(1-wt/R),it+=1}}for(let wt=0;wt<R;wt++)for(let At=0;At<b;At++){const Vt=d+At+q*wt,Kt=d+At+q*(wt+1),et=d+(At+1)+q*(wt+1),vt=d+(At+1)+q*wt;l.push(Vt,Kt,vt),l.push(Kt,et,vt),K+=6}a.addGroup(f,K,w),f+=K,d+=it}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new pi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function bs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function He(i){const t={};for(let e=0;e<i.length;e++){const n=bs(i[e]);for(const s in n)t[s]=n[s]}return t}function Df(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Iu(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}const If={clone:bs,merge:He};var Ff=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Uf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Be extends $i{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ff,this.fragmentShader=Uf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=bs(t.uniforms),this.uniformsGroups=Df(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Fu extends ye{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ue,this.projectionMatrix=new ue,this.projectionMatrixInverse=new ue,this.coordinateSystem=Xn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const si=new F,ih=new yt,sh=new yt;class mn extends Fu{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Al*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Jo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Al*2*Math.atan(Math.tan(Jo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){si.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(si.x,si.y).multiplyScalar(-t/si.z),si.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(si.x,si.y).multiplyScalar(-t/si.z)}getViewSize(t,e){return this.getViewBounds(t,ih,sh),e.subVectors(sh,ih)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Jo*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const os=-90,as=1;class Nf extends ye{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new mn(os,as,t,e);s.layers=this.layers,this.add(s);const r=new mn(os,as,t,e);r.layers=this.layers,this.add(r);const o=new mn(os,as,t,e);o.layers=this.layers,this.add(o);const a=new mn(os,as,t,e);a.layers=this.layers,this.add(a);const l=new mn(os,as,t,e);l.layers=this.layers,this.add(l);const c=new mn(os,as,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===Xn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===So)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Uu extends Ue{constructor(t,e,n,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ms,super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Of extends ki{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Uu(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:An}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new pi(5,5,5),r=new Be({name:"CubemapFromEquirect",uniforms:bs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ve,blending:ci});r.uniforms.tEquirect.value=e;const o=new Yt(s,r),a=e.minFilter;return e.minFilter===li&&(e.minFilter=An),new Nf(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}class Fe extends ye{constructor(){super(),this.isGroup=!0,this.type="Group"}}const zf={type:"move"};class va{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Fe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Fe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Fe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const x of t.hand.values()){const m=e.getJointPose(x,n),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(zf)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Fe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class pc{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Dt(t),this.near=e,this.far=n}clone(){return new pc(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Bf extends ye{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _n,this.environmentIntensity=1,this.environmentRotation=new _n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class kf extends Ue{constructor(t=null,e=1,n=1,s,r,o,a,l,c=rn,h=rn,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class rh extends Ne{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ls=new ue,oh=new ue,Gr=[],ah=new qi,Hf=new ue,Vs=new Yt,Ws=new Ls;class Xs extends Yt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new rh(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Hf)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new qi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ls),ah.copy(t.boundingBox).applyMatrix4(ls),this.boundingBox.union(ah)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ls),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ls),Ws.copy(t.boundingSphere).applyMatrix4(ls),this.boundingSphere.union(Ws)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(Vs.geometry=this.geometry,Vs.material=this.material,Vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ws.copy(this.boundingSphere),Ws.applyMatrix4(n),t.ray.intersectsSphere(Ws)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ls),oh.multiplyMatrices(n,ls),Vs.matrixWorld=oh,Vs.raycast(t,Gr);for(let o=0,a=Gr.length;o<a;o++){const l=Gr[o];l.instanceId=r,l.object=this,e.push(l)}Gr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new rh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new kf(new Float32Array(s*this.count),s,this.count,oc,Fn));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const _a=new F,Gf=new F,Vf=new jt;class ri{constructor(t=new F(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=_a.subVectors(n,e).cross(Gf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(_a),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Vf.getNormalMatrix(t),s=this.coplanarPoint(_a).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Si=new Ls,Vr=new F;class mc{constructor(t=new ri,e=new ri,n=new ri,s=new ri,r=new ri,o=new ri){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Xn){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],x=s[10],m=s[11],p=s[12],y=s[13],M=s[14],v=s[15];if(n[0].setComponents(l-r,d-c,m-f,v-p).normalize(),n[1].setComponents(l+r,d+c,m+f,v+p).normalize(),n[2].setComponents(l+o,d+h,m+g,v+y).normalize(),n[3].setComponents(l-o,d-h,m-g,v-y).normalize(),n[4].setComponents(l-a,d-u,m-x,v-M).normalize(),e===Xn)n[5].setComponents(l+a,d+u,m+x,v+M).normalize();else if(e===So)n[5].setComponents(a,u,x,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Si.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Si.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Si)}intersectsSprite(t){return Si.center.set(0,0,0),Si.radius=.7071067811865476,Si.applyMatrix4(t.matrixWorld),this.intersectsSphere(Si)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Vr.x=s.normal.x>0?t.max.x:t.min.x,Vr.y=s.normal.y>0?t.max.y:t.min.y,Vr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Vr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Wf extends $i{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Dt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Eo=new F,bo=new F,lh=new ue,qs=new dc,Wr=new Ls,Ma=new F,ch=new F;class Xf extends ye{constructor(t=new xe,e=new Wf){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Eo.fromBufferAttribute(e,s-1),bo.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Eo.distanceTo(bo);t.setAttribute("lineDistance",new Zt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Wr.copy(n.boundingSphere),Wr.applyMatrix4(s),Wr.radius+=r,t.ray.intersectsSphere(Wr)===!1)return;lh.copy(s).invert(),qs.copy(t.ray).applyMatrix4(lh);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let x=f,m=g-1;x<m;x+=c){const p=h.getX(x),y=h.getX(x+1),M=Xr(this,t,qs,l,p,y,x);M&&e.push(M)}if(this.isLineLoop){const x=h.getX(g-1),m=h.getX(f),p=Xr(this,t,qs,l,x,m,g-1);p&&e.push(p)}}else{const f=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let x=f,m=g-1;x<m;x+=c){const p=Xr(this,t,qs,l,x,x+1,x);p&&e.push(p)}if(this.isLineLoop){const x=Xr(this,t,qs,l,g-1,f,g-1);x&&e.push(x)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Xr(i,t,e,n,s,r,o){const a=i.geometry.attributes.position;if(Eo.fromBufferAttribute(a,s),bo.fromBufferAttribute(a,r),e.distanceSqToSegment(Eo,bo,Ma,ch)>n)return;Ma.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Ma);if(!(c<t.near||c>t.far))return{distance:c,point:ch.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const hh=new F,uh=new F;class qf extends Xf{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)hh.fromBufferAttribute(e,s),uh.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+hh.distanceTo(uh);t.setAttribute("lineDistance",new Zt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Ui extends Ue{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Nu extends Ue{constructor(t,e,n,s,r,o,a,l,c,h=gs){if(h!==gs&&h!==ws)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===gs&&(n=Bi),n===void 0&&h===ws&&(n=Ss),super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:rn,this.minFilter=l!==void 0?l:rn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new uc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Un{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);const h=n[s],d=n[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new yt:new F);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new F,s=[],r=[],o=[],a=new F,l=new ue;for(let f=0;f<=t;f++){const g=f/t;s[f]=this.getTangentAt(g,new F)}r[0]=new F,o[0]=new F;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(te(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(te(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class gc extends Un{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new yt){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class $f extends gc{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function xc(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const qr=new F,ya=new xc,Sa=new xc,wa=new xc;class Yf extends Un{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new F){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(qr.subVectors(s[0],s[1]).add(s[0]),c=qr);const u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(qr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=qr),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),ya.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,x,m),Sa.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,x,m),wa.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&(ya.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Sa.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),wa.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(ya.calc(l),Sa.calc(l),wa.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new F().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function dh(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function Zf(i,t){const e=1-i;return e*e*t}function jf(i,t){return 2*(1-i)*i*t}function Jf(i,t){return i*i*t}function nr(i,t,e,n){return Zf(i,t)+jf(i,e)+Jf(i,n)}function Kf(i,t){const e=1-i;return e*e*e*t}function Qf(i,t){const e=1-i;return 3*e*e*i*t}function tp(i,t){return 3*(1-i)*i*i*t}function ep(i,t){return i*i*i*t}function ir(i,t,e,n,s){return Kf(i,t)+Qf(i,e)+tp(i,n)+ep(i,s)}class Ou extends Un{constructor(t=new yt,e=new yt,n=new yt,s=new yt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new yt){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ir(t,s.x,r.x,o.x,a.x),ir(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class np extends Un{constructor(t=new F,e=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new F){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ir(t,s.x,r.x,o.x,a.x),ir(t,s.y,r.y,o.y,a.y),ir(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class zu extends Un{constructor(t=new yt,e=new yt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new yt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new yt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ip extends Un{constructor(t=new F,e=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new F){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new F){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Bu extends Un{constructor(t=new yt,e=new yt,n=new yt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new yt){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(nr(t,s.x,r.x,o.x),nr(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class sp extends Un{constructor(t=new F,e=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new F){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(nr(t,s.x,r.x,o.x),nr(t,s.y,r.y,o.y),nr(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ku extends Un{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new yt){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(dh(a,l.x,c.x,h.x,u.x),dh(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new yt().fromArray(s))}return this}}var Cl=Object.freeze({__proto__:null,ArcCurve:$f,CatmullRomCurve3:Yf,CubicBezierCurve:Ou,CubicBezierCurve3:np,EllipseCurve:gc,LineCurve:zu,LineCurve3:ip,QuadraticBezierCurve:Bu,QuadraticBezierCurve3:sp,SplineCurve:ku});class rp extends Un{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Cl[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Cl[s.type]().fromJSON(s))}return this}}class fh extends rp{constructor(t){super(),this.type="Path",this.currentPoint=new yt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new zu(this.currentPoint.clone(),new yt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new Bu(this.currentPoint.clone(),new yt(t,e),new yt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new Ou(this.currentPoint.clone(),new yt(t,e),new yt(n,s),new yt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new ku(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,o,a,l),this}absellipse(t,e,n,s,r,o,a,l){const c=new gc(t,e,n,s,r,o,a,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class vc extends xe{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],l=[],c=new F,h=new yt;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*s;c.x=t*Math.cos(f),c.y=t*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Zt(o,3)),this.setAttribute("normal",new Zt(a,3)),this.setAttribute("uv",new Zt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vc(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class xn extends xe{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const x=[],m=n/2;let p=0;y(),o===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Zt(u,3)),this.setAttribute("normal",new Zt(d,3)),this.setAttribute("uv",new Zt(f,2));function y(){const v=new F,L=new F;let A=0;const b=(e-t)/n;for(let R=0;R<=r;R++){const w=[],_=R/r,P=_*(e-t)+t;for(let z=0;z<=s;z++){const U=z/s,X=U*l+a,q=Math.sin(X),V=Math.cos(X);L.x=P*q,L.y=-_*n+m,L.z=P*V,u.push(L.x,L.y,L.z),v.set(q,b,V).normalize(),d.push(v.x,v.y,v.z),f.push(U,1-_),w.push(g++)}x.push(w)}for(let R=0;R<s;R++)for(let w=0;w<r;w++){const _=x[w][R],P=x[w+1][R],z=x[w+1][R+1],U=x[w][R+1];(t>0||w!==0)&&(h.push(_,P,U),A+=3),(e>0||w!==r-1)&&(h.push(P,z,U),A+=3)}c.addGroup(p,A,0),p+=A}function M(v){const L=g,A=new yt,b=new F;let R=0;const w=v===!0?t:e,_=v===!0?1:-1;for(let z=1;z<=s;z++)u.push(0,m*_,0),d.push(0,_,0),f.push(.5,.5),g++;const P=g;for(let z=0;z<=s;z++){const X=z/s*l+a,q=Math.cos(X),V=Math.sin(X);b.x=w*V,b.y=m*_,b.z=w*q,u.push(b.x,b.y,b.z),d.push(0,_,0),A.x=q*.5+.5,A.y=V*.5*_+.5,f.push(A.x,A.y),g++}for(let z=0;z<s;z++){const U=L+z,X=P+z;v===!0?h.push(X,X+1,U):h.push(X+1,X,U),R+=3}c.addGroup(p,R,v===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class To extends xn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new To(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class _c extends xe{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new Zt(r,3)),this.setAttribute("normal",new Zt(r.slice(),3)),this.setAttribute("uv",new Zt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){const M=new F,v=new F,L=new F;for(let A=0;A<e.length;A+=3)f(e[A+0],M),f(e[A+1],v),f(e[A+2],L),l(M,v,L,y)}function l(y,M,v,L){const A=L+1,b=[];for(let R=0;R<=A;R++){b[R]=[];const w=y.clone().lerp(v,R/A),_=M.clone().lerp(v,R/A),P=A-R;for(let z=0;z<=P;z++)z===0&&R===A?b[R][z]=w:b[R][z]=w.clone().lerp(_,z/P)}for(let R=0;R<A;R++)for(let w=0;w<2*(A-R)-1;w++){const _=Math.floor(w/2);w%2===0?(d(b[R][_+1]),d(b[R+1][_]),d(b[R][_])):(d(b[R][_+1]),d(b[R+1][_+1]),d(b[R+1][_]))}}function c(y){const M=new F;for(let v=0;v<r.length;v+=3)M.x=r[v+0],M.y=r[v+1],M.z=r[v+2],M.normalize().multiplyScalar(y),r[v+0]=M.x,r[v+1]=M.y,r[v+2]=M.z}function h(){const y=new F;for(let M=0;M<r.length;M+=3){y.x=r[M+0],y.y=r[M+1],y.z=r[M+2];const v=m(y)/2/Math.PI+.5,L=p(y)/Math.PI+.5;o.push(v,1-L)}g(),u()}function u(){for(let y=0;y<o.length;y+=6){const M=o[y+0],v=o[y+2],L=o[y+4],A=Math.max(M,v,L),b=Math.min(M,v,L);A>.9&&b<.1&&(M<.2&&(o[y+0]+=1),v<.2&&(o[y+2]+=1),L<.2&&(o[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function f(y,M){const v=y*3;M.x=t[v+0],M.y=t[v+1],M.z=t[v+2]}function g(){const y=new F,M=new F,v=new F,L=new F,A=new yt,b=new yt,R=new yt;for(let w=0,_=0;w<r.length;w+=9,_+=6){y.set(r[w+0],r[w+1],r[w+2]),M.set(r[w+3],r[w+4],r[w+5]),v.set(r[w+6],r[w+7],r[w+8]),A.set(o[_+0],o[_+1]),b.set(o[_+2],o[_+3]),R.set(o[_+4],o[_+5]),L.copy(y).add(M).add(v).divideScalar(3);const P=m(L);x(A,_+0,y,P),x(b,_+2,M,P),x(R,_+4,v,P)}}function x(y,M,v,L){L<0&&y.x===1&&(o[M]=y.x-1),v.x===0&&v.z===0&&(o[M]=L/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _c(t.vertices,t.indices,t.radius,t.details)}}class Ni extends fh{constructor(t){super(t),this.uuid=Ps(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new fh().fromJSON(s))}return this}}class op{static triangulate(t,e,n=2){const s=e&&e.length,r=s?e[0]*n:t.length;let o=Hu(t,0,r,n,!0);const a=[];if(!o||o.next===o.prev)return a;let l,c,h,u,d,f,g;if(s&&(o=up(t,e,o,n)),t.length>80*n){l=h=t[0],c=u=t[1];for(let x=n;x<r;x+=n)d=t[x],f=t[x+1],d<l&&(l=d),f<c&&(c=f),d>h&&(h=d),f>u&&(u=f);g=Math.max(h-l,u-c),g=g!==0?32767/g:0}return ar(o,a,n,l,c,g,0),a}}function Hu(i,t,e,n,s){let r,o;if(s===Sp(i,t,e,n)>0)for(r=t;r<e;r+=n)o=ph(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=ph(r,i[r],i[r+1],o);return o&&No(o,o.next)&&(cr(o),o=o.next),o}function Hi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(No(e,e.next)||ge(e.prev,e,e.next)===0)){if(cr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ar(i,t,e,n,s,r,o){if(!i)return;!o&&r&&gp(i,n,s,r);let a=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?lp(i,n,s,r):ap(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),cr(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=cp(Hi(i),t,e),ar(i,t,e,n,s,r,2)):o===2&&hp(i,t,e,n,s,r):ar(Hi(i),t,e,n,s,r,1);break}}}function ap(i){const t=i.prev,e=i,n=i.next;if(ge(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,h=s<r?s<o?s:o:r<o?r:o,u=a<l?a<c?a:c:l<c?l:c,d=s>r?s>o?s:o:r>o?r:o,f=a>l?a>c?a:c:l>c?l:c;let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&ds(s,a,r,l,o,c,g.x,g.y)&&ge(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function lp(i,t,e,n){const s=i.prev,r=i,o=i.next;if(ge(s,r,o)>=0)return!1;const a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=a<l?a<c?a:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,x=a>l?a>c?a:c:l>c?l:c,m=h>u?h>d?h:d:u>d?u:d,p=Rl(f,g,t,e,n),y=Rl(x,m,t,e,n);let M=i.prevZ,v=i.nextZ;for(;M&&M.z>=p&&v&&v.z<=y;){if(M.x>=f&&M.x<=x&&M.y>=g&&M.y<=m&&M!==s&&M!==o&&ds(a,h,l,u,c,d,M.x,M.y)&&ge(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=f&&v.x<=x&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&ds(a,h,l,u,c,d,v.x,v.y)&&ge(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=p;){if(M.x>=f&&M.x<=x&&M.y>=g&&M.y<=m&&M!==s&&M!==o&&ds(a,h,l,u,c,d,M.x,M.y)&&ge(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=y;){if(v.x>=f&&v.x<=x&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&ds(a,h,l,u,c,d,v.x,v.y)&&ge(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function cp(i,t,e){let n=i;do{const s=n.prev,r=n.next.next;!No(s,r)&&Gu(s,n,n.next,r)&&lr(s,r)&&lr(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),cr(n),cr(n.next),n=i=r),n=n.next}while(n!==i);return Hi(n)}function hp(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&_p(o,a)){let l=Vu(o,a);o=Hi(o,o.next),l=Hi(l,l.next),ar(o,t,e,n,s,r,0),ar(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function up(i,t,e,n){const s=[];let r,o,a,l,c;for(r=0,o=t.length;r<o;r++)a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=Hu(i,a,l,n,!1),c===c.next&&(c.steiner=!0),s.push(vp(c));for(s.sort(dp),r=0;r<s.length;r++)e=fp(s[r],e);return e}function dp(i,t){return i.x-t.x}function fp(i,t){const e=pp(i,t);if(!e)return t;const n=Vu(e,i);return Hi(n,n.next),Hi(e,e.next)}function pp(i,t){let e=t,n=-1/0,s;const r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){const d=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===r))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,l=s.x,c=s.y;let h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&ds(o<c?r:n,o,l,c,o<c?n:r,o,e.x,e.y)&&(u=Math.abs(o-e.y)/(r-e.x),lr(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&mp(s,e)))&&(s=e,h=u)),e=e.next;while(e!==a);return s}function mp(i,t){return ge(i.prev,i,t.prev)<0&&ge(t.next,i,i.next)<0}function gp(i,t,e,n){let s=i;do s.z===0&&(s.z=Rl(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,xp(s)}function xp(i){let t,e,n,s,r,o,a,l,c=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<c&&(a++,n=n.nextZ,!!n);t++);for(l=c;a>0||l>0&&n;)a!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(o>1);return i}function Rl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function vp(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function ds(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function _p(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Mp(i,t)&&(lr(i,t)&&lr(t,i)&&yp(i,t)&&(ge(i.prev,i,t.prev)||ge(i,t.prev,t))||No(i,t)&&ge(i.prev,i,i.next)>0&&ge(t.prev,t,t.next)>0)}function ge(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function No(i,t){return i.x===t.x&&i.y===t.y}function Gu(i,t,e,n){const s=Yr(ge(i,t,e)),r=Yr(ge(i,t,n)),o=Yr(ge(e,n,i)),a=Yr(ge(e,n,t));return!!(s!==r&&o!==a||s===0&&$r(i,e,t)||r===0&&$r(i,n,t)||o===0&&$r(e,i,n)||a===0&&$r(e,t,n))}function $r(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Yr(i){return i>0?1:i<0?-1:0}function Mp(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Gu(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function lr(i,t){return ge(i.prev,i,i.next)<0?ge(i,t,i.next)>=0&&ge(i,i.prev,t)>=0:ge(i,t,i.prev)<0||ge(i,i.next,t)<0}function yp(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Vu(i,t){const e=new Pl(i.i,i.x,i.y),n=new Pl(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function ph(i,t,e,n){const s=new Pl(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function cr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Pl(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Sp(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class ui{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return ui.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];mh(t),gh(n,t);let o=t.length;e.forEach(mh);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,gh(n,e[l]);const a=op.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}}function mh(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function gh(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class vs extends xe{constructor(t=new Ni([new yt(.5,.5),new yt(-.5,.5),new yt(-.5,-.5),new yt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let a=0,l=t.length;a<l;a++){const c=t[a];o(c)}this.setAttribute("position",new Zt(s,3)),this.setAttribute("uv",new Zt(r,2)),this.computeVertexNormals();function o(a){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:wp;let M,v=!1,L,A,b,R;p&&(M=p.getSpacedPoints(h),v=!0,d=!1,L=p.computeFrenetFrames(h,!1),A=new F,b=new F,R=new F),d||(m=0,f=0,g=0,x=0);const w=a.extractPoints(c);let _=w.shape;const P=w.holes;if(!ui.isClockWise(_)){_=_.reverse();for(let dt=0,ht=P.length;dt<ht;dt++){const C=P[dt];ui.isClockWise(C)&&(P[dt]=C.reverse())}}const U=ui.triangulateShape(_,P),X=_;for(let dt=0,ht=P.length;dt<ht;dt++){const C=P[dt];_=_.concat(C)}function q(dt,ht,C){return ht||console.error("THREE.ExtrudeGeometry: vec does not exist"),dt.clone().addScaledVector(ht,C)}const V=_.length,it=U.length;function K(dt,ht,C){let It,ft,Ct;const Mt=dt.x-ht.x,Gt=dt.y-ht.y,bt=C.x-dt.x,T=C.y-dt.y,S=Mt*Mt+Gt*Gt,B=Mt*T-Gt*bt;if(Math.abs(B)>Number.EPSILON){const nt=Math.sqrt(S),ct=Math.sqrt(bt*bt+T*T),I=ht.x-Gt/nt,G=ht.y+Mt/nt,W=C.x-T/ct,N=C.y+bt/ct,tt=((W-I)*T-(N-G)*bt)/(Mt*T-Gt*bt);It=I+Mt*tt-dt.x,ft=G+Gt*tt-dt.y;const Y=It*It+ft*ft;if(Y<=2)return new yt(It,ft);Ct=Math.sqrt(Y/2)}else{let nt=!1;Mt>Number.EPSILON?bt>Number.EPSILON&&(nt=!0):Mt<-Number.EPSILON?bt<-Number.EPSILON&&(nt=!0):Math.sign(Gt)===Math.sign(T)&&(nt=!0),nt?(It=-Gt,ft=Mt,Ct=Math.sqrt(S)):(It=Mt,ft=Gt,Ct=Math.sqrt(S/2))}return new yt(It/Ct,ft/Ct)}const gt=[];for(let dt=0,ht=X.length,C=ht-1,It=dt+1;dt<ht;dt++,C++,It++)C===ht&&(C=0),It===ht&&(It=0),gt[dt]=K(X[dt],X[C],X[It]);const wt=[];let At,Vt=gt.concat();for(let dt=0,ht=P.length;dt<ht;dt++){const C=P[dt];At=[];for(let It=0,ft=C.length,Ct=ft-1,Mt=It+1;It<ft;It++,Ct++,Mt++)Ct===ft&&(Ct=0),Mt===ft&&(Mt=0),At[It]=K(C[It],C[Ct],C[Mt]);wt.push(At),Vt=Vt.concat(At)}for(let dt=0;dt<m;dt++){const ht=dt/m,C=f*Math.cos(ht*Math.PI/2),It=g*Math.sin(ht*Math.PI/2)+x;for(let ft=0,Ct=X.length;ft<Ct;ft++){const Mt=q(X[ft],gt[ft],It);_t(Mt.x,Mt.y,-C)}for(let ft=0,Ct=P.length;ft<Ct;ft++){const Mt=P[ft];At=wt[ft];for(let Gt=0,bt=Mt.length;Gt<bt;Gt++){const T=q(Mt[Gt],At[Gt],It);_t(T.x,T.y,-C)}}}const Kt=g+x;for(let dt=0;dt<V;dt++){const ht=d?q(_[dt],Vt[dt],Kt):_[dt];v?(b.copy(L.normals[0]).multiplyScalar(ht.x),A.copy(L.binormals[0]).multiplyScalar(ht.y),R.copy(M[0]).add(b).add(A),_t(R.x,R.y,R.z)):_t(ht.x,ht.y,0)}for(let dt=1;dt<=h;dt++)for(let ht=0;ht<V;ht++){const C=d?q(_[ht],Vt[ht],Kt):_[ht];v?(b.copy(L.normals[dt]).multiplyScalar(C.x),A.copy(L.binormals[dt]).multiplyScalar(C.y),R.copy(M[dt]).add(b).add(A),_t(R.x,R.y,R.z)):_t(C.x,C.y,u/h*dt)}for(let dt=m-1;dt>=0;dt--){const ht=dt/m,C=f*Math.cos(ht*Math.PI/2),It=g*Math.sin(ht*Math.PI/2)+x;for(let ft=0,Ct=X.length;ft<Ct;ft++){const Mt=q(X[ft],gt[ft],It);_t(Mt.x,Mt.y,u+C)}for(let ft=0,Ct=P.length;ft<Ct;ft++){const Mt=P[ft];At=wt[ft];for(let Gt=0,bt=Mt.length;Gt<bt;Gt++){const T=q(Mt[Gt],At[Gt],It);v?_t(T.x,T.y+M[h-1].y,M[h-1].x+C):_t(T.x,T.y,u+C)}}}et(),vt();function et(){const dt=s.length/3;if(d){let ht=0,C=V*ht;for(let It=0;It<it;It++){const ft=U[It];Nt(ft[2]+C,ft[1]+C,ft[0]+C)}ht=h+m*2,C=V*ht;for(let It=0;It<it;It++){const ft=U[It];Nt(ft[0]+C,ft[1]+C,ft[2]+C)}}else{for(let ht=0;ht<it;ht++){const C=U[ht];Nt(C[2],C[1],C[0])}for(let ht=0;ht<it;ht++){const C=U[ht];Nt(C[0]+V*h,C[1]+V*h,C[2]+V*h)}}n.addGroup(dt,s.length/3-dt,0)}function vt(){const dt=s.length/3;let ht=0;Lt(X,ht),ht+=X.length;for(let C=0,It=P.length;C<It;C++){const ft=P[C];Lt(ft,ht),ht+=ft.length}n.addGroup(dt,s.length/3-dt,1)}function Lt(dt,ht){let C=dt.length;for(;--C>=0;){const It=C;let ft=C-1;ft<0&&(ft=dt.length-1);for(let Ct=0,Mt=h+m*2;Ct<Mt;Ct++){const Gt=V*Ct,bt=V*(Ct+1),T=ht+It+Gt,S=ht+ft+Gt,B=ht+ft+bt,nt=ht+It+bt;ee(T,S,B,nt)}}}function _t(dt,ht,C){l.push(dt),l.push(ht),l.push(C)}function Nt(dt,ht,C){Rt(dt),Rt(ht),Rt(C);const It=s.length/3,ft=y.generateTopUV(n,s,It-3,It-2,It-1);Qt(ft[0]),Qt(ft[1]),Qt(ft[2])}function ee(dt,ht,C,It){Rt(dt),Rt(ht),Rt(It),Rt(ht),Rt(C),Rt(It);const ft=s.length/3,Ct=y.generateSideWallUV(n,s,ft-6,ft-3,ft-2,ft-1);Qt(Ct[0]),Qt(Ct[1]),Qt(Ct[3]),Qt(Ct[1]),Qt(Ct[2]),Qt(Ct[3])}function Rt(dt){s.push(l[dt*3+0]),s.push(l[dt*3+1]),s.push(l[dt*3+2])}function Qt(dt){r.push(dt.x),r.push(dt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Ep(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Cl[s.type]().fromJSON(s)),new vs(n,t.options)}}const wp={generateTopUV:function(i,t,e,n,s){const r=t[e*3],o=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new yt(r,o),new yt(a,l),new yt(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){const o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],f=t[s*3+1],g=t[s*3+2],x=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new yt(o,1-l),new yt(c,1-u),new yt(d,1-g),new yt(x,1-p)]:[new yt(a,1-l),new yt(h,1-u),new yt(f,1-g),new yt(m,1-p)]}};function Ep(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class Mc extends _c{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Mc(t.radius,t.detail)}}class Pn extends xe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,d=e/l,f=[],g=[],x=[],m=[];for(let p=0;p<h;p++){const y=p*d-o;for(let M=0;M<c;M++){const v=M*u-r;g.push(v,-y,0),x.push(0,0,1),m.push(M/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<a;y++){const M=y+c*p,v=y+c*(p+1),L=y+1+c*(p+1),A=y+1+c*p;f.push(M,v,A),f.push(v,L,A)}this.setIndex(f),this.setAttribute("position",new Zt(g,3)),this.setAttribute("normal",new Zt(x,3)),this.setAttribute("uv",new Zt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Pn(t.width,t.height,t.widthSegments,t.heightSegments)}}class Oi extends xe{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],l=[],c=[],h=[];let u=t;const d=(e-t)/s,f=new F,g=new yt;for(let x=0;x<=s;x++){for(let m=0;m<=n;m++){const p=r+m/n*o;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let x=0;x<s;x++){const m=x*(n+1);for(let p=0;p<n;p++){const y=p+m,M=y,v=y+n+1,L=y+n+2,A=y+1;a.push(M,v,A),a.push(v,L,A)}}this.setIndex(a),this.setAttribute("position",new Zt(l,3)),this.setAttribute("normal",new Zt(c,3)),this.setAttribute("uv",new Zt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Oi(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class yc extends xe{constructor(t=new Ni([new yt(0,.5),new yt(-.5,-.5),new yt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],s=[],r=[],o=[];let a=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new Zt(s,3)),this.setAttribute("normal",new Zt(r,3)),this.setAttribute("uv",new Zt(o,2));function c(h){const u=s.length/3,d=h.extractPoints(e);let f=d.shape;const g=d.holes;ui.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,p=g.length;m<p;m++){const y=g[m];ui.isClockWise(y)===!0&&(g[m]=y.reverse())}const x=ui.triangulateShape(f,g);for(let m=0,p=g.length;m<p;m++){const y=g[m];f=f.concat(y)}for(let m=0,p=f.length;m<p;m++){const y=f[m];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let m=0,p=x.length;m<p;m++){const y=x[m],M=y[0]+u,v=y[1]+u,L=y[2]+u;n.push(M,v,L),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return bp(e,t)}static fromJSON(t,e){const n=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];n.push(o)}return new yc(n,t.curveSegments)}}function bp(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){const s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}class hr extends xe{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new F,d=new F,f=[],g=[],x=[],m=[];for(let p=0;p<=n;p++){const y=[],M=p/n;let v=0;p===0&&o===0?v=.5/e:p===n&&l===Math.PI&&(v=-.5/e);for(let L=0;L<=e;L++){const A=L/e;u.x=-t*Math.cos(s+A*r)*Math.sin(o+M*a),u.y=t*Math.cos(o+M*a),u.z=t*Math.sin(s+A*r)*Math.sin(o+M*a),g.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),m.push(A+v,1-M),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){const M=h[p][y+1],v=h[p][y],L=h[p+1][y],A=h[p+1][y+1];(p!==0||o>0)&&f.push(M,v,A),(p!==n-1||l<Math.PI)&&f.push(v,L,A)}this.setIndex(f),this.setAttribute("position",new Zt(g,3)),this.setAttribute("normal",new Zt(x,3)),this.setAttribute("uv",new Zt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ao extends $i{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Dt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hc,this.normalScale=new yt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Pi extends Ao{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new yt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return te(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Dt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Dt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Dt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class Ea extends $i{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hc,this.normalScale=new yt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=nc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Tp extends $i{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Jd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Ap extends $i{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Sc extends ye{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Dt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Cp extends Sc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Dt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const ba=new ue,xh=new F,vh=new F;class Rp{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new yt(512,512),this.map=null,this.mapPass=null,this.matrix=new ue,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new mc,this._frameExtents=new yt(1,1),this._viewportCount=1,this._viewports=[new Me(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;xh.setFromMatrixPosition(t.matrixWorld),e.position.copy(xh),vh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(vh),e.updateMatrixWorld(),ba.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ba),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ba)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Wu extends Fu{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Pp extends Rp{constructor(){super(new Wu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Lp extends Sc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.target=new ye,this.shadow=new Pp}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Dp extends Sc{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}class Ip extends mn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}const _h=new ue;class Fp{constructor(t,e,n=0,s=1/0){this.ray=new dc(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new fc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return _h.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(_h),this}intersectObject(t,e=!0,n=[]){return Ll(t,this,n,e),n.sort(Mh),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Ll(t[s],this,n,e);return n.sort(Mh),n}}function Mh(i,t){return i.distance-t.distance}function Ll(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)Ll(r[o],t,e,!0)}}function yh(i,t,e,n){const s=Up(n);switch(e){case yu:return i*t;case wu:return i*t;case Eu:return i*t*2;case oc:return i*t/s.components*s.byteLength;case ac:return i*t/s.components*s.byteLength;case bu:return i*t*2/s.components*s.byteLength;case lc:return i*t*2/s.components*s.byteLength;case Su:return i*t*3/s.components*s.byteLength;case Cn:return i*t*4/s.components*s.byteLength;case cc:return i*t*4/s.components*s.byteLength;case ho:case uo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case fo:case po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case nl:case sl:return Math.max(i,16)*Math.max(t,8)/4;case el:case il:return Math.max(i,8)*Math.max(t,8)/2;case rl:case ol:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case al:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ll:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case cl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case hl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ul:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case dl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case fl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case pl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ml:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case gl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case xl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case vl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case _l:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ml:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case yl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case mo:case Sl:case wl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Tu:case El:return Math.ceil(i/4)*Math.ceil(t/4)*8;case bl:case Tl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Up(i){switch(i){case Zn:case vu:return{byteLength:1,components:1};case or:case _u:case Mr:return{byteLength:2,components:1};case sc:case rc:return{byteLength:2,components:4};case Bi:case ic:case Fn:return{byteLength:4,components:1};case Mu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ec}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ec);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Xu(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Np(i){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],x=u[f];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++d,u[d]=x)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const x=u[f];i.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Op=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zp=`#ifdef USE_ALPHAHASH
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
#endif`,Bp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,kp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Gp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vp=`#ifdef USE_AOMAP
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
#endif`,Wp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xp=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,qp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$p=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Zp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,jp=`#ifdef USE_IRIDESCENCE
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
#endif`,Jp=`#ifdef USE_BUMPMAP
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
#endif`,Kp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Qp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,tm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,em=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,nm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,im=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,sm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,rm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,om=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,am=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,lm=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,cm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,hm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,um=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fm="gl_FragColor = linearToOutputTexel( gl_FragColor );",pm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,mm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,gm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,xm=`#ifdef USE_ENVMAP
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
#endif`,vm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_m=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Mm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ym=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Sm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Em=`#ifdef USE_GRADIENTMAP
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
}`,bm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Tm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Am=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cm=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,Rm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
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
	#endif
#endif`,Pm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Im=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,Um=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
	vec3 f0 = material.specularColor;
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Nm=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Om=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,zm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,km=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Vm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Wm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Xm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,qm=`#if defined( USE_POINTS_UV )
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
#endif`,$m=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ym=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,jm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Jm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Km=`#ifdef USE_MORPHTARGETS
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
#endif`,Qm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,t0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,e0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,n0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,i0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,s0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,r0=`#ifdef USE_NORMALMAP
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
#endif`,o0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,a0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,l0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,c0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,h0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,u0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,d0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,f0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,p0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,m0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,g0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,x0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,v0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,_0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,M0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,y0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,S0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,w0=`#ifdef USE_SKINNING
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
#endif`,E0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,b0=`#ifdef USE_SKINNING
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
#endif`,T0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,A0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,C0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,R0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,P0=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,L0=`#ifdef USE_TRANSMISSION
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
#endif`,D0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,I0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,F0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,U0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const N0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,O0=`uniform sampler2D t2D;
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
}`,z0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,B0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,k0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,H0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,G0=`#include <common>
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
}`,V0=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,W0=`#define DISTANCE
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
}`,X0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,q0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,$0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Y0=`uniform float scale;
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
}`,Z0=`uniform vec3 diffuse;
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
}`,j0=`#include <common>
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
}`,J0=`uniform vec3 diffuse;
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
}`,K0=`#define LAMBERT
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
}`,Q0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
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
}`,tg=`#define MATCAP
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
}`,eg=`#define MATCAP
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
}`,ng=`#define NORMAL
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
}`,ig=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,sg=`#define PHONG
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
}`,rg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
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
}`,og=`#define STANDARD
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
}`,ag=`#define STANDARD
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
#include <packing>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,lg=`#define TOON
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
}`,cg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,hg=`uniform float size;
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
}`,ug=`uniform vec3 diffuse;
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
}`,dg=`#include <common>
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
}`,fg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,pg=`uniform float rotation;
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
}`,mg=`uniform vec3 diffuse;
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
}`,Jt={alphahash_fragment:Op,alphahash_pars_fragment:zp,alphamap_fragment:Bp,alphamap_pars_fragment:kp,alphatest_fragment:Hp,alphatest_pars_fragment:Gp,aomap_fragment:Vp,aomap_pars_fragment:Wp,batching_pars_vertex:Xp,batching_vertex:qp,begin_vertex:$p,beginnormal_vertex:Yp,bsdfs:Zp,iridescence_fragment:jp,bumpmap_pars_fragment:Jp,clipping_planes_fragment:Kp,clipping_planes_pars_fragment:Qp,clipping_planes_pars_vertex:tm,clipping_planes_vertex:em,color_fragment:nm,color_pars_fragment:im,color_pars_vertex:sm,color_vertex:rm,common:om,cube_uv_reflection_fragment:am,defaultnormal_vertex:lm,displacementmap_pars_vertex:cm,displacementmap_vertex:hm,emissivemap_fragment:um,emissivemap_pars_fragment:dm,colorspace_fragment:fm,colorspace_pars_fragment:pm,envmap_fragment:mm,envmap_common_pars_fragment:gm,envmap_pars_fragment:xm,envmap_pars_vertex:vm,envmap_physical_pars_fragment:Rm,envmap_vertex:_m,fog_vertex:Mm,fog_pars_vertex:ym,fog_fragment:Sm,fog_pars_fragment:wm,gradientmap_pars_fragment:Em,lightmap_pars_fragment:bm,lights_lambert_fragment:Tm,lights_lambert_pars_fragment:Am,lights_pars_begin:Cm,lights_toon_fragment:Pm,lights_toon_pars_fragment:Lm,lights_phong_fragment:Dm,lights_phong_pars_fragment:Im,lights_physical_fragment:Fm,lights_physical_pars_fragment:Um,lights_fragment_begin:Nm,lights_fragment_maps:Om,lights_fragment_end:zm,logdepthbuf_fragment:Bm,logdepthbuf_pars_fragment:km,logdepthbuf_pars_vertex:Hm,logdepthbuf_vertex:Gm,map_fragment:Vm,map_pars_fragment:Wm,map_particle_fragment:Xm,map_particle_pars_fragment:qm,metalnessmap_fragment:$m,metalnessmap_pars_fragment:Ym,morphinstance_vertex:Zm,morphcolor_vertex:jm,morphnormal_vertex:Jm,morphtarget_pars_vertex:Km,morphtarget_vertex:Qm,normal_fragment_begin:t0,normal_fragment_maps:e0,normal_pars_fragment:n0,normal_pars_vertex:i0,normal_vertex:s0,normalmap_pars_fragment:r0,clearcoat_normal_fragment_begin:o0,clearcoat_normal_fragment_maps:a0,clearcoat_pars_fragment:l0,iridescence_pars_fragment:c0,opaque_fragment:h0,packing:u0,premultiplied_alpha_fragment:d0,project_vertex:f0,dithering_fragment:p0,dithering_pars_fragment:m0,roughnessmap_fragment:g0,roughnessmap_pars_fragment:x0,shadowmap_pars_fragment:v0,shadowmap_pars_vertex:_0,shadowmap_vertex:M0,shadowmask_pars_fragment:y0,skinbase_vertex:S0,skinning_pars_vertex:w0,skinning_vertex:E0,skinnormal_vertex:b0,specularmap_fragment:T0,specularmap_pars_fragment:A0,tonemapping_fragment:C0,tonemapping_pars_fragment:R0,transmission_fragment:P0,transmission_pars_fragment:L0,uv_pars_fragment:D0,uv_pars_vertex:I0,uv_vertex:F0,worldpos_vertex:U0,background_vert:N0,background_frag:O0,backgroundCube_vert:z0,backgroundCube_frag:B0,cube_vert:k0,cube_frag:H0,depth_vert:G0,depth_frag:V0,distanceRGBA_vert:W0,distanceRGBA_frag:X0,equirect_vert:q0,equirect_frag:$0,linedashed_vert:Y0,linedashed_frag:Z0,meshbasic_vert:j0,meshbasic_frag:J0,meshlambert_vert:K0,meshlambert_frag:Q0,meshmatcap_vert:tg,meshmatcap_frag:eg,meshnormal_vert:ng,meshnormal_frag:ig,meshphong_vert:sg,meshphong_frag:rg,meshphysical_vert:og,meshphysical_frag:ag,meshtoon_vert:lg,meshtoon_frag:cg,points_vert:hg,points_frag:ug,shadow_vert:dg,shadow_frag:fg,sprite_vert:pg,sprite_frag:mg},Et={common:{diffuse:{value:new Dt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new jt}},envmap:{envMap:{value:null},envMapRotation:{value:new jt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new jt},normalScale:{value:new yt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Dt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Dt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0},uvTransform:{value:new jt}},sprite:{diffuse:{value:new Dt(16777215)},opacity:{value:1},center:{value:new yt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}}},Ln={basic:{uniforms:He([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:He([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:He([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)},specular:{value:new Dt(1118481)},shininess:{value:30}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:He([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:He([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new Dt(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:He([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:He([Et.points,Et.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:He([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:He([Et.common,Et.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:He([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:He([Et.sprite,Et.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new jt}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distanceRGBA:{uniforms:He([Et.common,Et.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distanceRGBA_vert,fragmentShader:Jt.distanceRGBA_frag},shadow:{uniforms:He([Et.lights,Et.fog,{color:{value:new Dt(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};Ln.physical={uniforms:He([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new jt},clearcoatNormalScale:{value:new yt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new jt},sheen:{value:0},sheenColor:{value:new Dt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new jt},transmissionSamplerSize:{value:new yt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new jt},attenuationDistance:{value:0},attenuationColor:{value:new Dt(0)},specularColor:{value:new Dt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new jt},anisotropyVector:{value:new yt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new jt}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};const Zr={r:0,b:0,g:0},wi=new _n,gg=new ue;function xg(i,t,e,n,s,r,o){const a=new Dt(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(M){let v=M.isScene===!0?M.background:null;return v&&v.isTexture&&(v=(M.backgroundBlurriness>0?e:t).get(v)),v}function x(M){let v=!1;const L=g(M);L===null?p(a,l):L&&L.isColor&&(p(L,1),v=!0);const A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(M,v){const L=g(v);L&&(L.isCubeTexture||L.mapping===Uo)?(h===void 0&&(h=new Yt(new pi(1,1,1),new Be({name:"BackgroundCubeMaterial",uniforms:bs(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,b,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),wi.copy(v.backgroundRotation),wi.x*=-1,wi.y*=-1,wi.z*=-1,L.isCubeTexture&&L.isRenderTargetTexture===!1&&(wi.y*=-1,wi.z*=-1),h.material.uniforms.envMap.value=L,h.material.uniforms.flipEnvMap.value=L.isCubeTexture&&L.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(gg.makeRotationFromEuler(wi)),h.material.toneMapped=oe.getTransfer(L.colorSpace)!==de,(u!==L||d!==L.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=L,d=L.version,f=i.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):L&&L.isTexture&&(c===void 0&&(c=new Yt(new Pn(2,2),new Be({name:"BackgroundMaterial",uniforms:bs(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:fi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=L,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=oe.getTransfer(L.colorSpace)!==de,L.matrixAutoUpdate===!0&&L.updateMatrix(),c.material.uniforms.uvTransform.value.copy(L.matrix),(u!==L||d!==L.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=L,d=L.version,f=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function p(M,v){M.getRGB(Zr,Iu(i)),n.buffers.color.setClear(Zr.r,Zr.g,Zr.b,v,o)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,v=1){a.set(M),l=v,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,p(a,l)},render:x,addToRenderList:m,dispose:y}}function vg(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,o=!1;function a(_,P,z,U,X){let q=!1;const V=u(U,z,P);r!==V&&(r=V,c(r.object)),q=f(_,U,z,X),q&&g(_,U,z,X),X!==null&&t.update(X,i.ELEMENT_ARRAY_BUFFER),(q||o)&&(o=!1,v(_,P,z,U),X!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(X).buffer))}function l(){return i.createVertexArray()}function c(_){return i.bindVertexArray(_)}function h(_){return i.deleteVertexArray(_)}function u(_,P,z){const U=z.wireframe===!0;let X=n[_.id];X===void 0&&(X={},n[_.id]=X);let q=X[P.id];q===void 0&&(q={},X[P.id]=q);let V=q[U];return V===void 0&&(V=d(l()),q[U]=V),V}function d(_){const P=[],z=[],U=[];for(let X=0;X<e;X++)P[X]=0,z[X]=0,U[X]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:z,attributeDivisors:U,object:_,attributes:{},index:null}}function f(_,P,z,U){const X=r.attributes,q=P.attributes;let V=0;const it=z.getAttributes();for(const K in it)if(it[K].location>=0){const wt=X[K];let At=q[K];if(At===void 0&&(K==="instanceMatrix"&&_.instanceMatrix&&(At=_.instanceMatrix),K==="instanceColor"&&_.instanceColor&&(At=_.instanceColor)),wt===void 0||wt.attribute!==At||At&&wt.data!==At.data)return!0;V++}return r.attributesNum!==V||r.index!==U}function g(_,P,z,U){const X={},q=P.attributes;let V=0;const it=z.getAttributes();for(const K in it)if(it[K].location>=0){let wt=q[K];wt===void 0&&(K==="instanceMatrix"&&_.instanceMatrix&&(wt=_.instanceMatrix),K==="instanceColor"&&_.instanceColor&&(wt=_.instanceColor));const At={};At.attribute=wt,wt&&wt.data&&(At.data=wt.data),X[K]=At,V++}r.attributes=X,r.attributesNum=V,r.index=U}function x(){const _=r.newAttributes;for(let P=0,z=_.length;P<z;P++)_[P]=0}function m(_){p(_,0)}function p(_,P){const z=r.newAttributes,U=r.enabledAttributes,X=r.attributeDivisors;z[_]=1,U[_]===0&&(i.enableVertexAttribArray(_),U[_]=1),X[_]!==P&&(i.vertexAttribDivisor(_,P),X[_]=P)}function y(){const _=r.newAttributes,P=r.enabledAttributes;for(let z=0,U=P.length;z<U;z++)P[z]!==_[z]&&(i.disableVertexAttribArray(z),P[z]=0)}function M(_,P,z,U,X,q,V){V===!0?i.vertexAttribIPointer(_,P,z,X,q):i.vertexAttribPointer(_,P,z,U,X,q)}function v(_,P,z,U){x();const X=U.attributes,q=z.getAttributes(),V=P.defaultAttributeValues;for(const it in q){const K=q[it];if(K.location>=0){let gt=X[it];if(gt===void 0&&(it==="instanceMatrix"&&_.instanceMatrix&&(gt=_.instanceMatrix),it==="instanceColor"&&_.instanceColor&&(gt=_.instanceColor)),gt!==void 0){const wt=gt.normalized,At=gt.itemSize,Vt=t.get(gt);if(Vt===void 0)continue;const Kt=Vt.buffer,et=Vt.type,vt=Vt.bytesPerElement,Lt=et===i.INT||et===i.UNSIGNED_INT||gt.gpuType===ic;if(gt.isInterleavedBufferAttribute){const _t=gt.data,Nt=_t.stride,ee=gt.offset;if(_t.isInstancedInterleavedBuffer){for(let Rt=0;Rt<K.locationSize;Rt++)p(K.location+Rt,_t.meshPerAttribute);_.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Rt=0;Rt<K.locationSize;Rt++)m(K.location+Rt);i.bindBuffer(i.ARRAY_BUFFER,Kt);for(let Rt=0;Rt<K.locationSize;Rt++)M(K.location+Rt,At/K.locationSize,et,wt,Nt*vt,(ee+At/K.locationSize*Rt)*vt,Lt)}else{if(gt.isInstancedBufferAttribute){for(let _t=0;_t<K.locationSize;_t++)p(K.location+_t,gt.meshPerAttribute);_.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=gt.meshPerAttribute*gt.count)}else for(let _t=0;_t<K.locationSize;_t++)m(K.location+_t);i.bindBuffer(i.ARRAY_BUFFER,Kt);for(let _t=0;_t<K.locationSize;_t++)M(K.location+_t,At/K.locationSize,et,wt,At*vt,At/K.locationSize*_t*vt,Lt)}}else if(V!==void 0){const wt=V[it];if(wt!==void 0)switch(wt.length){case 2:i.vertexAttrib2fv(K.location,wt);break;case 3:i.vertexAttrib3fv(K.location,wt);break;case 4:i.vertexAttrib4fv(K.location,wt);break;default:i.vertexAttrib1fv(K.location,wt)}}}}y()}function L(){R();for(const _ in n){const P=n[_];for(const z in P){const U=P[z];for(const X in U)h(U[X].object),delete U[X];delete P[z]}delete n[_]}}function A(_){if(n[_.id]===void 0)return;const P=n[_.id];for(const z in P){const U=P[z];for(const X in U)h(U[X].object),delete U[X];delete P[z]}delete n[_.id]}function b(_){for(const P in n){const z=n[P];if(z[_.id]===void 0)continue;const U=z[_.id];for(const X in U)h(U[X].object),delete U[X];delete z[_.id]}}function R(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:w,dispose:L,releaseStatesOfGeometry:A,releaseStatesOfProgram:b,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function _g(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*d[x];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Mg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const b=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(b){return!(b!==Cn&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(b){const R=b===Mr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(b!==Zn&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&b!==Fn&&!R)}function l(b){if(b==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),L=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,vertexTextures:L,maxSamples:A}}function yg(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new ri,a=new jt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{const y=r?0:n,M=y*4;let v=p.clippingState||null;l.value=v,v=h(g,d,M,f);for(let L=0;L!==M;++L)v[L]=e[L];p.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){const x=u!==null?u.length:0;let m=null;if(x!==0){if(m=l.value,g!==!0||m===null){const p=f+x*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let M=0,v=f;M!==x;++M,v+=4)o.copy(u[M]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}function Sg(i){let t=new WeakMap;function e(o,a){return a===Ka?o.mapping=Ms:a===Qa&&(o.mapping=ys),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Ka||a===Qa)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new Of(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const fs=4,Sh=[.125,.215,.35,.446,.526,.582],Ri=20,Ta=new Wu,wh=new Dt;let Aa=null,Ca=0,Ra=0,Pa=!1;const Ai=(1+Math.sqrt(5))/2,cs=1/Ai,Eh=[new F(-Ai,cs,0),new F(Ai,cs,0),new F(-cs,0,Ai),new F(cs,0,Ai),new F(0,Ai,-cs),new F(0,Ai,cs),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)],wg=new F;class bh{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){const{size:o=256,position:a=wg}=r;Aa=this._renderer.getRenderTarget(),Ca=this._renderer.getActiveCubeFace(),Ra=this._renderer.getActiveMipmapLevel(),Pa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ch(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ah(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Aa,Ca,Ra),this._renderer.xr.enabled=Pa,t.scissorTest=!1,jr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ms||t.mapping===ys?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Aa=this._renderer.getRenderTarget(),Ca=this._renderer.getActiveCubeFace(),Ra=this._renderer.getActiveMipmapLevel(),Pa=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:An,minFilter:An,generateMipmaps:!1,type:Mr,format:Cn,colorSpace:Es,depthBuffer:!1},s=Th(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Th(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Eg(r)),this._blurMaterial=bg(r,t,e)}return s}_compileMaterial(t){const e=new Yt(this._lodPlanes[0],t);this._renderer.compile(e,Ta)}_sceneToCubeUV(t,e,n,s,r){const l=new mn(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(wh),u.toneMapping=hi,u.autoClear=!1;const g=new ie({name:"PMREM.Background",side:Ve,depthWrite:!1,depthTest:!1}),x=new Yt(new pi,g);let m=!1;const p=t.background;p?p.isColor&&(g.color.copy(p),t.background=null,m=!0):(g.color.copy(wh),m=!0);for(let y=0;y<6;y++){const M=y%3;M===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):M===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));const v=this._cubeSize;jr(s,M*v,y>2?v:0,v,v),u.setRenderTarget(s),m&&u.render(x,l),u.render(t,l)}x.geometry.dispose(),x.material.dispose(),u.toneMapping=f,u.autoClear=d,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Ms||t.mapping===ys;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ch()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ah());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new Yt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;jr(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,Ta)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Eh[(s-r-1)%Eh.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Yt(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ri-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):Ri;m>Ri&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ri}`);const p=[];let y=0;for(let b=0;b<Ri;++b){const R=b/x,w=Math.exp(-R*R/2);p.push(w),b===0?y+=w:b<m&&(y+=2*w)}for(let b=0;b<p.length;b++)p[b]=p[b]/y;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:M}=this;d.dTheta.value=g,d.mipInt.value=M-n;const v=this._sizeLods[s],L=3*v*(s>M-fs?s-M+fs:0),A=4*(this._cubeSize-v);jr(e,L,A,3*v,2*v),l.setRenderTarget(e),l.render(u,Ta)}}function Eg(i){const t=[],e=[],n=[];let s=i;const r=i-fs+1+Sh.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let l=1/a;o>i-fs?l=Sh[o-i+fs-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,x=3,m=2,p=1,y=new Float32Array(x*g*f),M=new Float32Array(m*g*f),v=new Float32Array(p*g*f);for(let A=0;A<f;A++){const b=A%3*2/3-1,R=A>2?0:-1,w=[b,R,0,b+2/3,R,0,b+2/3,R+1,0,b,R,0,b+2/3,R+1,0,b,R+1,0];y.set(w,x*g*A),M.set(d,m*g*A);const _=[A,A,A,A,A,A];v.set(_,p*g*A)}const L=new xe;L.setAttribute("position",new Ne(y,x)),L.setAttribute("uv",new Ne(M,m)),L.setAttribute("faceIndex",new Ne(v,p)),t.push(L),s>fs&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Th(i,t,e){const n=new ki(i,t,e);return n.texture.mapping=Uo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function jr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function bg(i,t,e){const n=new Float32Array(Ri),s=new F(0,1,0);return new Be({name:"SphericalGaussianBlur",defines:{n:Ri,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:wc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Ah(){return new Be({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:wc(),fragmentShader:`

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
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Ch(){return new Be({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:wc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function wc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Tg(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===Ka||l===Qa,h=l===Ms||l===ys;if(c||h){let u=t.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new bh(i)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const f=a.image;return c&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new bh(i)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Ag(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Ti("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Cg(i,t,e,n){const s={},r=new WeakMap;function o(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const g in d.attributes)t.remove(d.attributes[g]);d.removeEventListener("dispose",o),delete s[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const f in d)t.update(d[f],i.ARRAY_BUFFER)}function c(u){const d=[],f=u.index,g=u.attributes.position;let x=0;if(f!==null){const y=f.array;x=f.version;for(let M=0,v=y.length;M<v;M+=3){const L=y[M+0],A=y[M+1],b=y[M+2];d.push(L,A,A,b,b,L)}}else if(g!==void 0){const y=g.array;x=g.version;for(let M=0,v=y.length/3-1;M<v;M+=3){const L=M+0,A=M+1,b=M+2;d.push(L,A,A,b,b,L)}}else return;const m=new(Cu(d)?Du:Lu)(d,1);m.version=x;const p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function Rg(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*o),e.update(f,n,1)}function c(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*o,g),e.update(f,n,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function u(d,f,g,x){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/o,f[p],x[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,x,0,g);let p=0;for(let y=0;y<g;y++)p+=f[y]*x[y];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Pg(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Lg(i,t,e){const n=new WeakMap,s=new Me;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let _=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",_)};var f=_;d!==void 0&&d.texture.dispose();const g=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],M=a.morphAttributes.color||[];let v=0;g===!0&&(v=1),x===!0&&(v=2),m===!0&&(v=3);let L=a.attributes.position.count*v,A=1;L>t.maxTextureSize&&(A=Math.ceil(L/t.maxTextureSize),L=t.maxTextureSize);const b=new Float32Array(L*A*4*u),R=new Ru(b,L,A,u);R.type=Fn,R.needsUpdate=!0;const w=v*4;for(let P=0;P<u;P++){const z=p[P],U=y[P],X=M[P],q=L*A*4*P;for(let V=0;V<z.count;V++){const it=V*w;g===!0&&(s.fromBufferAttribute(z,V),b[q+it+0]=s.x,b[q+it+1]=s.y,b[q+it+2]=s.z,b[q+it+3]=0),x===!0&&(s.fromBufferAttribute(U,V),b[q+it+4]=s.x,b[q+it+5]=s.y,b[q+it+6]=s.z,b[q+it+7]=0),m===!0&&(s.fromBufferAttribute(X,V),b[q+it+8]=s.x,b[q+it+9]=s.y,b[q+it+10]=s.z,b[q+it+11]=X.itemSize===4?s.w:1)}}d={count:u,texture:R,size:new yt(L,A)},n.set(a,d),a.addEventListener("dispose",_)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const x=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",x),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Dg(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function o(){s=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}const qu=new Ue,Rh=new Nu(1,1),$u=new Ru,Yu=new Mf,Zu=new Uu,Ph=[],Lh=[],Dh=new Float32Array(16),Ih=new Float32Array(9),Fh=new Float32Array(4);function Ds(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=Ph[s];if(r===void 0&&(r=new Float32Array(s),Ph[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ae(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ce(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Oo(i,t){let e=Lh[t];e===void 0&&(e=new Int32Array(t),Lh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Ig(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Fg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2fv(this.addr,t),Ce(e,t)}}function Ug(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ae(e,t))return;i.uniform3fv(this.addr,t),Ce(e,t)}}function Ng(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4fv(this.addr,t),Ce(e,t)}}function Og(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;Fh.set(n),i.uniformMatrix2fv(this.addr,!1,Fh),Ce(e,n)}}function zg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;Ih.set(n),i.uniformMatrix3fv(this.addr,!1,Ih),Ce(e,n)}}function Bg(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;Dh.set(n),i.uniformMatrix4fv(this.addr,!1,Dh),Ce(e,n)}}function kg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Hg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2iv(this.addr,t),Ce(e,t)}}function Gg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;i.uniform3iv(this.addr,t),Ce(e,t)}}function Vg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4iv(this.addr,t),Ce(e,t)}}function Wg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Xg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2uiv(this.addr,t),Ce(e,t)}}function qg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;i.uniform3uiv(this.addr,t),Ce(e,t)}}function $g(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4uiv(this.addr,t),Ce(e,t)}}function Yg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Rh.compareFunction=Au,r=Rh):r=qu,e.setTexture2D(t||r,s)}function Zg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Yu,s)}function jg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Zu,s)}function Jg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||$u,s)}function Kg(i){switch(i){case 5126:return Ig;case 35664:return Fg;case 35665:return Ug;case 35666:return Ng;case 35674:return Og;case 35675:return zg;case 35676:return Bg;case 5124:case 35670:return kg;case 35667:case 35671:return Hg;case 35668:case 35672:return Gg;case 35669:case 35673:return Vg;case 5125:return Wg;case 36294:return Xg;case 36295:return qg;case 36296:return $g;case 35678:case 36198:case 36298:case 36306:case 35682:return Yg;case 35679:case 36299:case 36307:return Zg;case 35680:case 36300:case 36308:case 36293:return jg;case 36289:case 36303:case 36311:case 36292:return Jg}}function Qg(i,t){i.uniform1fv(this.addr,t)}function tx(i,t){const e=Ds(t,this.size,2);i.uniform2fv(this.addr,e)}function ex(i,t){const e=Ds(t,this.size,3);i.uniform3fv(this.addr,e)}function nx(i,t){const e=Ds(t,this.size,4);i.uniform4fv(this.addr,e)}function ix(i,t){const e=Ds(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function sx(i,t){const e=Ds(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function rx(i,t){const e=Ds(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function ox(i,t){i.uniform1iv(this.addr,t)}function ax(i,t){i.uniform2iv(this.addr,t)}function lx(i,t){i.uniform3iv(this.addr,t)}function cx(i,t){i.uniform4iv(this.addr,t)}function hx(i,t){i.uniform1uiv(this.addr,t)}function ux(i,t){i.uniform2uiv(this.addr,t)}function dx(i,t){i.uniform3uiv(this.addr,t)}function fx(i,t){i.uniform4uiv(this.addr,t)}function px(i,t,e){const n=this.cache,s=t.length,r=Oo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||qu,r[o])}function mx(i,t,e){const n=this.cache,s=t.length,r=Oo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Yu,r[o])}function gx(i,t,e){const n=this.cache,s=t.length,r=Oo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Zu,r[o])}function xx(i,t,e){const n=this.cache,s=t.length,r=Oo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||$u,r[o])}function vx(i){switch(i){case 5126:return Qg;case 35664:return tx;case 35665:return ex;case 35666:return nx;case 35674:return ix;case 35675:return sx;case 35676:return rx;case 5124:case 35670:return ox;case 35667:case 35671:return ax;case 35668:case 35672:return lx;case 35669:case 35673:return cx;case 5125:return hx;case 36294:return ux;case 36295:return dx;case 36296:return fx;case 35678:case 36198:case 36298:case 36306:case 35682:return px;case 35679:case 36299:case 36307:return mx;case 35680:case 36300:case 36308:case 36293:return gx;case 36289:case 36303:case 36311:case 36292:return xx}}class _x{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Kg(e.type)}}class Mx{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=vx(e.type)}}class yx{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const La=/(\w+)(\])?(\[|\.)?/g;function Uh(i,t){i.seq.push(t),i.map[t.id]=t}function Sx(i,t,e){const n=i.name,s=n.length;for(La.lastIndex=0;;){const r=La.exec(n),o=La.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Uh(e,c===void 0?new _x(a,i,t):new Mx(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new yx(a),Uh(e,u)),e=u}}}class go{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Sx(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Nh(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const wx=37297;let Ex=0;function bx(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const Oh=new jt;function Tx(i){oe._getMatrix(Oh,oe.workingColorSpace,i);const t=`mat3( ${Oh.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case yo:return[t,"LinearTransferOETF"];case de:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function zh(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+bx(i.getShaderSource(t),o)}else return s}function Ax(i,t){const e=Tx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Cx(i,t){let e;switch(t){case Wd:e="Linear";break;case Xd:e="Reinhard";break;case qd:e="Cineon";break;case gu:e="ACESFilmic";break;case Yd:e="AgX";break;case Zd:e="Neutral";break;case $d:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Jr=new F;function Rx(){oe.getLuminanceCoefficients(Jr);const i=Jr.x.toFixed(4),t=Jr.y.toFixed(4),e=Jr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Px(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ks).join(`
`)}function Lx(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Dx(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Ks(i){return i!==""}function Bh(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function kh(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Ix=/^[ \t]*#include +<([\w\d./]+)>/gm;function Dl(i){return i.replace(Ix,Ux)}const Fx=new Map;function Ux(i,t){let e=Jt[t];if(e===void 0){const n=Fx.get(t);if(n!==void 0)e=Jt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Dl(e)}const Nx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hh(i){return i.replace(Nx,Ox)}function Ox(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gh(i){let t=`precision ${i.precision} float;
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
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function zx(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===mu?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===wd?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Vn&&(t="SHADOWMAP_TYPE_VSM"),t}function Bx(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ms:case ys:t="ENVMAP_TYPE_CUBE";break;case Uo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function kx(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ys:t="ENVMAP_MODE_REFRACTION";break}return t}function Hx(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case nc:t="ENVMAP_BLENDING_MULTIPLY";break;case Gd:t="ENVMAP_BLENDING_MIX";break;case Vd:t="ENVMAP_BLENDING_ADD";break}return t}function Gx(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Vx(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=zx(e),c=Bx(e),h=kx(e),u=Hx(e),d=Gx(e),f=Px(e),g=Lx(r),x=s.createProgram();let m,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ks).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ks).join(`
`),p.length>0&&(p+=`
`)):(m=[Gh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ks).join(`
`),p=[Gh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==hi?"#define TONE_MAPPING":"",e.toneMapping!==hi?Jt.tonemapping_pars_fragment:"",e.toneMapping!==hi?Cx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,Ax("linearToOutputTexel",e.outputColorSpace),Rx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ks).join(`
`)),o=Dl(o),o=Bh(o,e),o=kh(o,e),a=Dl(a),a=Bh(a,e),a=kh(a,e),o=Hh(o),a=Hh(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Hc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Hc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const M=y+m+o,v=y+p+a,L=Nh(s,s.VERTEX_SHADER,M),A=Nh(s,s.FRAGMENT_SHADER,v);s.attachShader(x,L),s.attachShader(x,A),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function b(P){if(i.debug.checkShaderErrors){const z=s.getProgramInfoLog(x).trim(),U=s.getShaderInfoLog(L).trim(),X=s.getShaderInfoLog(A).trim();let q=!0,V=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,L,A);else{const it=zh(s,L,"vertex"),K=zh(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+z+`
`+it+`
`+K)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(U===""||X==="")&&(V=!1);V&&(P.diagnostics={runnable:q,programLog:z,vertexShader:{log:U,prefix:m},fragmentShader:{log:X,prefix:p}})}s.deleteShader(L),s.deleteShader(A),R=new go(s,x),w=Dx(s,x)}let R;this.getUniforms=function(){return R===void 0&&b(this),R};let w;this.getAttributes=function(){return w===void 0&&b(this),w};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(x,wx)),_},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ex++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=L,this.fragmentShader=A,this}let Wx=0;class Xx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new qx(t),e.set(t,n)),n}}class qx{constructor(t){this.id=Wx++,this.code=t,this.usedTimes=0}}function $x(i,t,e,n,s,r,o){const a=new fc,l=new Xx,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return c.add(w),w===0?"uv":`uv${w}`}function m(w,_,P,z,U){const X=z.fog,q=U.geometry,V=w.isMeshStandardMaterial?z.environment:null,it=(w.isMeshStandardMaterial?e:t).get(w.envMap||V),K=it&&it.mapping===Uo?it.image.height:null,gt=g[w.type];w.precision!==null&&(f=s.getMaxPrecision(w.precision),f!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",f,"instead."));const wt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,At=wt!==void 0?wt.length:0;let Vt=0;q.morphAttributes.position!==void 0&&(Vt=1),q.morphAttributes.normal!==void 0&&(Vt=2),q.morphAttributes.color!==void 0&&(Vt=3);let Kt,et,vt,Lt;if(gt){const Wt=Ln[gt];Kt=Wt.vertexShader,et=Wt.fragmentShader}else Kt=w.vertexShader,et=w.fragmentShader,l.update(w),vt=l.getVertexShaderID(w),Lt=l.getFragmentShaderID(w);const _t=i.getRenderTarget(),Nt=i.state.buffers.depth.getReversed(),ee=U.isInstancedMesh===!0,Rt=U.isBatchedMesh===!0,Qt=!!w.map,dt=!!w.matcap,ht=!!it,C=!!w.aoMap,It=!!w.lightMap,ft=!!w.bumpMap,Ct=!!w.normalMap,Mt=!!w.displacementMap,Gt=!!w.emissiveMap,bt=!!w.metalnessMap,T=!!w.roughnessMap,S=w.anisotropy>0,B=w.clearcoat>0,nt=w.dispersion>0,ct=w.iridescence>0,I=w.sheen>0,G=w.transmission>0,W=S&&!!w.anisotropyMap,N=B&&!!w.clearcoatMap,tt=B&&!!w.clearcoatNormalMap,Y=B&&!!w.clearcoatRoughnessMap,$=ct&&!!w.iridescenceMap,lt=ct&&!!w.iridescenceThicknessMap,ut=I&&!!w.sheenColorMap,Z=I&&!!w.sheenRoughnessMap,St=!!w.specularMap,mt=!!w.specularColorMap,kt=!!w.specularIntensityMap,D=G&&!!w.transmissionMap,st=G&&!!w.thicknessMap,H=!!w.gradientMap,Q=!!w.alphaMap,ot=w.alphaTest>0,rt=!!w.alphaHash,xt=!!w.extensions;let Ot=hi;w.toneMapped&&(_t===null||_t.isXRRenderTarget===!0)&&(Ot=i.toneMapping);const zt={shaderID:gt,shaderType:w.type,shaderName:w.name,vertexShader:Kt,fragmentShader:et,defines:w.defines,customVertexShaderID:vt,customFragmentShaderID:Lt,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:f,batching:Rt,batchingColor:Rt&&U._colorsTexture!==null,instancing:ee,instancingColor:ee&&U.instanceColor!==null,instancingMorph:ee&&U.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:_t===null?i.outputColorSpace:_t.isXRRenderTarget===!0?_t.texture.colorSpace:Es,alphaToCoverage:!!w.alphaToCoverage,map:Qt,matcap:dt,envMap:ht,envMapMode:ht&&it.mapping,envMapCubeUVHeight:K,aoMap:C,lightMap:It,bumpMap:ft,normalMap:Ct,displacementMap:d&&Mt,emissiveMap:Gt,normalMapObjectSpace:Ct&&w.normalMapType===Qd,normalMapTangentSpace:Ct&&w.normalMapType===hc,metalnessMap:bt,roughnessMap:T,anisotropy:S,anisotropyMap:W,clearcoat:B,clearcoatMap:N,clearcoatNormalMap:tt,clearcoatRoughnessMap:Y,dispersion:nt,iridescence:ct,iridescenceMap:$,iridescenceThicknessMap:lt,sheen:I,sheenColorMap:ut,sheenRoughnessMap:Z,specularMap:St,specularColorMap:mt,specularIntensityMap:kt,transmission:G,transmissionMap:D,thicknessMap:st,gradientMap:H,opaque:w.transparent===!1&&w.blending===ms&&w.alphaToCoverage===!1,alphaMap:Q,alphaTest:ot,alphaHash:rt,combine:w.combine,mapUv:Qt&&x(w.map.channel),aoMapUv:C&&x(w.aoMap.channel),lightMapUv:It&&x(w.lightMap.channel),bumpMapUv:ft&&x(w.bumpMap.channel),normalMapUv:Ct&&x(w.normalMap.channel),displacementMapUv:Mt&&x(w.displacementMap.channel),emissiveMapUv:Gt&&x(w.emissiveMap.channel),metalnessMapUv:bt&&x(w.metalnessMap.channel),roughnessMapUv:T&&x(w.roughnessMap.channel),anisotropyMapUv:W&&x(w.anisotropyMap.channel),clearcoatMapUv:N&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:tt&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:$&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:lt&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Z&&x(w.sheenRoughnessMap.channel),specularMapUv:St&&x(w.specularMap.channel),specularColorMapUv:mt&&x(w.specularColorMap.channel),specularIntensityMapUv:kt&&x(w.specularIntensityMap.channel),transmissionMapUv:D&&x(w.transmissionMap.channel),thicknessMapUv:st&&x(w.thicknessMap.channel),alphaMapUv:Q&&x(w.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(Ct||S),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!q.attributes.uv&&(Qt||Q),fog:!!X,useFog:w.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Nt,skinning:U.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:At,morphTextureStride:Vt,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ot,decodeVideoTexture:Qt&&w.map.isVideoTexture===!0&&oe.getTransfer(w.map.colorSpace)===de,decodeVideoTextureEmissive:Gt&&w.emissiveMap.isVideoTexture===!0&&oe.getTransfer(w.emissiveMap.colorSpace)===de,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===De,flipSided:w.side===Ve,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:xt&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(xt&&w.extensions.multiDraw===!0||Rt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return zt.vertexUv1s=c.has(1),zt.vertexUv2s=c.has(2),zt.vertexUv3s=c.has(3),c.clear(),zt}function p(w){const _=[];if(w.shaderID?_.push(w.shaderID):(_.push(w.customVertexShaderID),_.push(w.customFragmentShaderID)),w.defines!==void 0)for(const P in w.defines)_.push(P),_.push(w.defines[P]);return w.isRawShaderMaterial===!1&&(y(_,w),M(_,w),_.push(i.outputColorSpace)),_.push(w.customProgramCacheKey),_.join()}function y(w,_){w.push(_.precision),w.push(_.outputColorSpace),w.push(_.envMapMode),w.push(_.envMapCubeUVHeight),w.push(_.mapUv),w.push(_.alphaMapUv),w.push(_.lightMapUv),w.push(_.aoMapUv),w.push(_.bumpMapUv),w.push(_.normalMapUv),w.push(_.displacementMapUv),w.push(_.emissiveMapUv),w.push(_.metalnessMapUv),w.push(_.roughnessMapUv),w.push(_.anisotropyMapUv),w.push(_.clearcoatMapUv),w.push(_.clearcoatNormalMapUv),w.push(_.clearcoatRoughnessMapUv),w.push(_.iridescenceMapUv),w.push(_.iridescenceThicknessMapUv),w.push(_.sheenColorMapUv),w.push(_.sheenRoughnessMapUv),w.push(_.specularMapUv),w.push(_.specularColorMapUv),w.push(_.specularIntensityMapUv),w.push(_.transmissionMapUv),w.push(_.thicknessMapUv),w.push(_.combine),w.push(_.fogExp2),w.push(_.sizeAttenuation),w.push(_.morphTargetsCount),w.push(_.morphAttributeCount),w.push(_.numDirLights),w.push(_.numPointLights),w.push(_.numSpotLights),w.push(_.numSpotLightMaps),w.push(_.numHemiLights),w.push(_.numRectAreaLights),w.push(_.numDirLightShadows),w.push(_.numPointLightShadows),w.push(_.numSpotLightShadows),w.push(_.numSpotLightShadowsWithMaps),w.push(_.numLightProbes),w.push(_.shadowMapType),w.push(_.toneMapping),w.push(_.numClippingPlanes),w.push(_.numClipIntersection),w.push(_.depthPacking)}function M(w,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reverseDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),w.push(a.mask)}function v(w){const _=g[w.type];let P;if(_){const z=Ln[_];P=If.clone(z.uniforms)}else P=w.uniforms;return P}function L(w,_){let P;for(let z=0,U=h.length;z<U;z++){const X=h[z];if(X.cacheKey===_){P=X,++P.usedTimes;break}}return P===void 0&&(P=new Vx(i,_,w,r),h.push(P)),P}function A(w){if(--w.usedTimes===0){const _=h.indexOf(w);h[_]=h[h.length-1],h.pop(),w.destroy()}}function b(w){l.remove(w)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:L,releaseProgram:A,releaseShaderCache:b,programs:h,dispose:R}}function Yx(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Zx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Vh(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Wh(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,d,f,g,x,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=x,p.group=m),t++,p}function a(u,d,f,g,x,m){const p=o(u,d,f,g,x,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function l(u,d,f,g,x,m){const p=o(u,d,f,g,x,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||Zx),n.length>1&&n.sort(d||Vh),s.length>1&&s.sort(d||Vh)}function h(){for(let u=t,d=i.length;u<d;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function jx(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new Wh,i.set(n,[o])):s>=r.length?(o=new Wh,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Jx(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new F,color:new Dt};break;case"SpotLight":e={position:new F,direction:new F,color:new Dt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new F,color:new Dt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new F,skyColor:new Dt,groundColor:new Dt};break;case"RectAreaLight":e={color:new Dt,position:new F,halfWidth:new F,halfHeight:new F};break}return i[t.id]=e,e}}}function Kx(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new yt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new yt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new yt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Qx=0;function tv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function ev(i){const t=new Jx,e=Kx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new F);const s=new F,r=new ue,o=new ue;function a(c){let h=0,u=0,d=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let f=0,g=0,x=0,m=0,p=0,y=0,M=0,v=0,L=0,A=0,b=0;c.sort(tv);for(let w=0,_=c.length;w<_;w++){const P=c[w],z=P.color,U=P.intensity,X=P.distance,q=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=z.r*U,u+=z.g*U,d+=z.b*U;else if(P.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(P.sh.coefficients[V],U);b++}else if(P.isDirectionalLight){const V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const it=P.shadow,K=e.get(P);K.shadowIntensity=it.intensity,K.shadowBias=it.bias,K.shadowNormalBias=it.normalBias,K.shadowRadius=it.radius,K.shadowMapSize=it.mapSize,n.directionalShadow[f]=K,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=P.shadow.matrix,y++}n.directional[f]=V,f++}else if(P.isSpotLight){const V=t.get(P);V.position.setFromMatrixPosition(P.matrixWorld),V.color.copy(z).multiplyScalar(U),V.distance=X,V.coneCos=Math.cos(P.angle),V.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),V.decay=P.decay,n.spot[x]=V;const it=P.shadow;if(P.map&&(n.spotLightMap[L]=P.map,L++,it.updateMatrices(P),P.castShadow&&A++),n.spotLightMatrix[x]=it.matrix,P.castShadow){const K=e.get(P);K.shadowIntensity=it.intensity,K.shadowBias=it.bias,K.shadowNormalBias=it.normalBias,K.shadowRadius=it.radius,K.shadowMapSize=it.mapSize,n.spotShadow[x]=K,n.spotShadowMap[x]=q,v++}x++}else if(P.isRectAreaLight){const V=t.get(P);V.color.copy(z).multiplyScalar(U),V.halfWidth.set(P.width*.5,0,0),V.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=V,m++}else if(P.isPointLight){const V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),V.distance=P.distance,V.decay=P.decay,P.castShadow){const it=P.shadow,K=e.get(P);K.shadowIntensity=it.intensity,K.shadowBias=it.bias,K.shadowNormalBias=it.normalBias,K.shadowRadius=it.radius,K.shadowMapSize=it.mapSize,K.shadowCameraNear=it.camera.near,K.shadowCameraFar=it.camera.far,n.pointShadow[g]=K,n.pointShadowMap[g]=q,n.pointShadowMatrix[g]=P.shadow.matrix,M++}n.point[g]=V,g++}else if(P.isHemisphereLight){const V=t.get(P);V.skyColor.copy(P.color).multiplyScalar(U),V.groundColor.copy(P.groundColor).multiplyScalar(U),n.hemi[p]=V,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const R=n.hash;(R.directionalLength!==f||R.pointLength!==g||R.spotLength!==x||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==y||R.numPointShadows!==M||R.numSpotShadows!==v||R.numSpotMaps!==L||R.numLightProbes!==b)&&(n.directional.length=f,n.spot.length=x,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=v+L-A,n.spotLightMap.length=L,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=b,R.directionalLength=f,R.pointLength=g,R.spotLength=x,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=y,R.numPointShadows=M,R.numSpotShadows=v,R.numSpotMaps=L,R.numLightProbes=b,n.version=Qx++)}function l(c,h){let u=0,d=0,f=0,g=0,x=0;const m=h.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){const M=c[p];if(M.isDirectionalLight){const v=n.directional[u];v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(M.isSpotLight){const v=n.spot[f];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),f++}else if(M.isRectAreaLight){const v=n.rectArea[g];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),o.identity(),r.copy(M.matrixWorld),r.premultiply(m),o.extractRotation(r),v.halfWidth.set(M.width*.5,0,0),v.halfHeight.set(0,M.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),g++}else if(M.isPointLight){const v=n.point[d];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),d++}else if(M.isHemisphereLight){const v=n.hemi[x];v.direction.setFromMatrixPosition(M.matrixWorld),v.direction.transformDirection(m),x++}}}return{setup:a,setupView:l,state:n}}function Xh(i){const t=new ev(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function nv(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new Xh(i),t.set(s,[a])):r>=o.length?(a=new Xh(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const iv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function rv(i,t,e){let n=new mc;const s=new yt,r=new yt,o=new Me,a=new Tp({depthPacking:Kd}),l=new Ap,c={},h=e.maxTextureSize,u={[fi]:Ve,[Ve]:fi,[De]:De},d=new Be({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new yt},radius:{value:4}},vertexShader:iv,fragmentShader:sv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new xe;g.setAttribute("position",new Ne(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Yt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=mu;let p=this.type;this.render=function(A,b,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;const w=i.getRenderTarget(),_=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),z=i.state;z.setBlending(ci),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const U=p!==Vn&&this.type===Vn,X=p===Vn&&this.type!==Vn;for(let q=0,V=A.length;q<V;q++){const it=A[q],K=it.shadow;if(K===void 0){console.warn("THREE.WebGLShadowMap:",it,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;s.copy(K.mapSize);const gt=K.getFrameExtents();if(s.multiply(gt),r.copy(K.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/gt.x),s.x=r.x*gt.x,K.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/gt.y),s.y=r.y*gt.y,K.mapSize.y=r.y)),K.map===null||U===!0||X===!0){const At=this.type!==Vn?{minFilter:rn,magFilter:rn}:{};K.map!==null&&K.map.dispose(),K.map=new ki(s.x,s.y,At),K.map.texture.name=it.name+".shadowMap",K.camera.updateProjectionMatrix()}i.setRenderTarget(K.map),i.clear();const wt=K.getViewportCount();for(let At=0;At<wt;At++){const Vt=K.getViewport(At);o.set(r.x*Vt.x,r.y*Vt.y,r.x*Vt.z,r.y*Vt.w),z.viewport(o),K.updateMatrices(it,At),n=K.getFrustum(),v(b,R,K.camera,it,this.type)}K.isPointLightShadow!==!0&&this.type===Vn&&y(K,R),K.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(w,_,P)};function y(A,b){const R=t.update(x);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new ki(s.x,s.y)),d.uniforms.shadow_pass.value=A.map.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(b,null,R,d,x,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(b,null,R,f,x,null)}function M(A,b,R,w){let _=null;const P=R.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(P!==void 0)_=P;else if(_=R.isPointLight===!0?l:a,i.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0){const z=_.uuid,U=b.uuid;let X=c[z];X===void 0&&(X={},c[z]=X);let q=X[U];q===void 0&&(q=_.clone(),X[U]=q,b.addEventListener("dispose",L)),_=q}if(_.visible=b.visible,_.wireframe=b.wireframe,w===Vn?_.side=b.shadowSide!==null?b.shadowSide:b.side:_.side=b.shadowSide!==null?b.shadowSide:u[b.side],_.alphaMap=b.alphaMap,_.alphaTest=b.alphaTest,_.map=b.map,_.clipShadows=b.clipShadows,_.clippingPlanes=b.clippingPlanes,_.clipIntersection=b.clipIntersection,_.displacementMap=b.displacementMap,_.displacementScale=b.displacementScale,_.displacementBias=b.displacementBias,_.wireframeLinewidth=b.wireframeLinewidth,_.linewidth=b.linewidth,R.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const z=i.properties.get(_);z.light=R}return _}function v(A,b,R,w,_){if(A.visible===!1)return;if(A.layers.test(b.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&_===Vn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,A.matrixWorld);const U=t.update(A),X=A.material;if(Array.isArray(X)){const q=U.groups;for(let V=0,it=q.length;V<it;V++){const K=q[V],gt=X[K.materialIndex];if(gt&&gt.visible){const wt=M(A,gt,w,_);A.onBeforeShadow(i,A,b,R,U,wt,K),i.renderBufferDirect(R,null,U,wt,A,K),A.onAfterShadow(i,A,b,R,U,wt,K)}}}else if(X.visible){const q=M(A,X,w,_);A.onBeforeShadow(i,A,b,R,U,q,null),i.renderBufferDirect(R,null,U,q,A,null),A.onAfterShadow(i,A,b,R,U,q,null)}}const z=A.children;for(let U=0,X=z.length;U<X;U++)v(z[U],b,R,w,_)}function L(A){A.target.removeEventListener("dispose",L);for(const R in c){const w=c[R],_=A.target.uuid;_ in w&&(w[_].dispose(),delete w[_])}}}const ov={[Xa]:qa,[$a]:ja,[Ya]:Ja,[_s]:Za,[qa]:Xa,[ja]:$a,[Ja]:Ya,[Za]:_s};function av(i,t){function e(){let D=!1;const st=new Me;let H=null;const Q=new Me(0,0,0,0);return{setMask:function(ot){H!==ot&&!D&&(i.colorMask(ot,ot,ot,ot),H=ot)},setLocked:function(ot){D=ot},setClear:function(ot,rt,xt,Ot,zt){zt===!0&&(ot*=Ot,rt*=Ot,xt*=Ot),st.set(ot,rt,xt,Ot),Q.equals(st)===!1&&(i.clearColor(ot,rt,xt,Ot),Q.copy(st))},reset:function(){D=!1,H=null,Q.set(-1,0,0,0)}}}function n(){let D=!1,st=!1,H=null,Q=null,ot=null;return{setReversed:function(rt){if(st!==rt){const xt=t.get("EXT_clip_control");st?xt.clipControlEXT(xt.LOWER_LEFT_EXT,xt.ZERO_TO_ONE_EXT):xt.clipControlEXT(xt.LOWER_LEFT_EXT,xt.NEGATIVE_ONE_TO_ONE_EXT);const Ot=ot;ot=null,this.setClear(Ot)}st=rt},getReversed:function(){return st},setTest:function(rt){rt?_t(i.DEPTH_TEST):Nt(i.DEPTH_TEST)},setMask:function(rt){H!==rt&&!D&&(i.depthMask(rt),H=rt)},setFunc:function(rt){if(st&&(rt=ov[rt]),Q!==rt){switch(rt){case Xa:i.depthFunc(i.NEVER);break;case qa:i.depthFunc(i.ALWAYS);break;case $a:i.depthFunc(i.LESS);break;case _s:i.depthFunc(i.LEQUAL);break;case Ya:i.depthFunc(i.EQUAL);break;case Za:i.depthFunc(i.GEQUAL);break;case ja:i.depthFunc(i.GREATER);break;case Ja:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Q=rt}},setLocked:function(rt){D=rt},setClear:function(rt){ot!==rt&&(st&&(rt=1-rt),i.clearDepth(rt),ot=rt)},reset:function(){D=!1,H=null,Q=null,ot=null,st=!1}}}function s(){let D=!1,st=null,H=null,Q=null,ot=null,rt=null,xt=null,Ot=null,zt=null;return{setTest:function(Wt){D||(Wt?_t(i.STENCIL_TEST):Nt(i.STENCIL_TEST))},setMask:function(Wt){st!==Wt&&!D&&(i.stencilMask(Wt),st=Wt)},setFunc:function(Wt,ne,Ut){(H!==Wt||Q!==ne||ot!==Ut)&&(i.stencilFunc(Wt,ne,Ut),H=Wt,Q=ne,ot=Ut)},setOp:function(Wt,ne,Ut){(rt!==Wt||xt!==ne||Ot!==Ut)&&(i.stencilOp(Wt,ne,Ut),rt=Wt,xt=ne,Ot=Ut)},setLocked:function(Wt){D=Wt},setClear:function(Wt){zt!==Wt&&(i.clearStencil(Wt),zt=Wt)},reset:function(){D=!1,st=null,H=null,Q=null,ot=null,rt=null,xt=null,Ot=null,zt=null}}}const r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,x=!1,m=null,p=null,y=null,M=null,v=null,L=null,A=null,b=new Dt(0,0,0),R=0,w=!1,_=null,P=null,z=null,U=null,X=null;const q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,it=0;const K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(it=parseFloat(/^WebGL (\d)/.exec(K)[1]),V=it>=1):K.indexOf("OpenGL ES")!==-1&&(it=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),V=it>=2);let gt=null,wt={};const At=i.getParameter(i.SCISSOR_BOX),Vt=i.getParameter(i.VIEWPORT),Kt=new Me().fromArray(At),et=new Me().fromArray(Vt);function vt(D,st,H,Q){const ot=new Uint8Array(4),rt=i.createTexture();i.bindTexture(D,rt),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let xt=0;xt<H;xt++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(st,0,i.RGBA,1,1,Q,0,i.RGBA,i.UNSIGNED_BYTE,ot):i.texImage2D(st+xt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ot);return rt}const Lt={};Lt[i.TEXTURE_2D]=vt(i.TEXTURE_2D,i.TEXTURE_2D,1),Lt[i.TEXTURE_CUBE_MAP]=vt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Lt[i.TEXTURE_2D_ARRAY]=vt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Lt[i.TEXTURE_3D]=vt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),_t(i.DEPTH_TEST),o.setFunc(_s),ft(!1),Ct(Nc),_t(i.CULL_FACE),C(ci);function _t(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function Nt(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function ee(D,st){return u[D]!==st?(i.bindFramebuffer(D,st),u[D]=st,D===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=st),D===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=st),!0):!1}function Rt(D,st){let H=f,Q=!1;if(D){H=d.get(st),H===void 0&&(H=[],d.set(st,H));const ot=D.textures;if(H.length!==ot.length||H[0]!==i.COLOR_ATTACHMENT0){for(let rt=0,xt=ot.length;rt<xt;rt++)H[rt]=i.COLOR_ATTACHMENT0+rt;H.length=ot.length,Q=!0}}else H[0]!==i.BACK&&(H[0]=i.BACK,Q=!0);Q&&i.drawBuffers(H)}function Qt(D){return g!==D?(i.useProgram(D),g=D,!0):!1}const dt={[Ci]:i.FUNC_ADD,[bd]:i.FUNC_SUBTRACT,[Td]:i.FUNC_REVERSE_SUBTRACT};dt[Ad]=i.MIN,dt[Cd]=i.MAX;const ht={[Rd]:i.ZERO,[Pd]:i.ONE,[Ld]:i.SRC_COLOR,[Va]:i.SRC_ALPHA,[Od]:i.SRC_ALPHA_SATURATE,[Ud]:i.DST_COLOR,[Id]:i.DST_ALPHA,[Dd]:i.ONE_MINUS_SRC_COLOR,[Wa]:i.ONE_MINUS_SRC_ALPHA,[Nd]:i.ONE_MINUS_DST_COLOR,[Fd]:i.ONE_MINUS_DST_ALPHA,[zd]:i.CONSTANT_COLOR,[Bd]:i.ONE_MINUS_CONSTANT_COLOR,[kd]:i.CONSTANT_ALPHA,[Hd]:i.ONE_MINUS_CONSTANT_ALPHA};function C(D,st,H,Q,ot,rt,xt,Ot,zt,Wt){if(D===ci){x===!0&&(Nt(i.BLEND),x=!1);return}if(x===!1&&(_t(i.BLEND),x=!0),D!==Ed){if(D!==m||Wt!==w){if((p!==Ci||v!==Ci)&&(i.blendEquation(i.FUNC_ADD),p=Ci,v=Ci),Wt)switch(D){case ms:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ga:i.blendFunc(i.ONE,i.ONE);break;case Oc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case zc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case ms:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ga:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Oc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case zc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}y=null,M=null,L=null,A=null,b.set(0,0,0),R=0,m=D,w=Wt}return}ot=ot||st,rt=rt||H,xt=xt||Q,(st!==p||ot!==v)&&(i.blendEquationSeparate(dt[st],dt[ot]),p=st,v=ot),(H!==y||Q!==M||rt!==L||xt!==A)&&(i.blendFuncSeparate(ht[H],ht[Q],ht[rt],ht[xt]),y=H,M=Q,L=rt,A=xt),(Ot.equals(b)===!1||zt!==R)&&(i.blendColor(Ot.r,Ot.g,Ot.b,zt),b.copy(Ot),R=zt),m=D,w=!1}function It(D,st){D.side===De?Nt(i.CULL_FACE):_t(i.CULL_FACE);let H=D.side===Ve;st&&(H=!H),ft(H),D.blending===ms&&D.transparent===!1?C(ci):C(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);const Q=D.stencilWrite;a.setTest(Q),Q&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Gt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?_t(i.SAMPLE_ALPHA_TO_COVERAGE):Nt(i.SAMPLE_ALPHA_TO_COVERAGE)}function ft(D){_!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),_=D)}function Ct(D){D!==yd?(_t(i.CULL_FACE),D!==P&&(D===Nc?i.cullFace(i.BACK):D===Sd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Nt(i.CULL_FACE),P=D}function Mt(D){D!==z&&(V&&i.lineWidth(D),z=D)}function Gt(D,st,H){D?(_t(i.POLYGON_OFFSET_FILL),(U!==st||X!==H)&&(i.polygonOffset(st,H),U=st,X=H)):Nt(i.POLYGON_OFFSET_FILL)}function bt(D){D?_t(i.SCISSOR_TEST):Nt(i.SCISSOR_TEST)}function T(D){D===void 0&&(D=i.TEXTURE0+q-1),gt!==D&&(i.activeTexture(D),gt=D)}function S(D,st,H){H===void 0&&(gt===null?H=i.TEXTURE0+q-1:H=gt);let Q=wt[H];Q===void 0&&(Q={type:void 0,texture:void 0},wt[H]=Q),(Q.type!==D||Q.texture!==st)&&(gt!==H&&(i.activeTexture(H),gt=H),i.bindTexture(D,st||Lt[D]),Q.type=D,Q.texture=st)}function B(){const D=wt[gt];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function nt(){try{i.compressedTexImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ct(){try{i.compressedTexImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function I(){try{i.texSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function G(){try{i.texSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function W(){try{i.compressedTexSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function N(){try{i.compressedTexSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function tt(){try{i.texStorage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Y(){try{i.texStorage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function $(){try{i.texImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function lt(){try{i.texImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ut(D){Kt.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),Kt.copy(D))}function Z(D){et.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),et.copy(D))}function St(D,st){let H=c.get(st);H===void 0&&(H=new WeakMap,c.set(st,H));let Q=H.get(D);Q===void 0&&(Q=i.getUniformBlockIndex(st,D.name),H.set(D,Q))}function mt(D,st){const Q=c.get(st).get(D);l.get(st)!==Q&&(i.uniformBlockBinding(st,Q,D.__bindingPointIndex),l.set(st,Q))}function kt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},gt=null,wt={},u={},d=new WeakMap,f=[],g=null,x=!1,m=null,p=null,y=null,M=null,v=null,L=null,A=null,b=new Dt(0,0,0),R=0,w=!1,_=null,P=null,z=null,U=null,X=null,Kt.set(0,0,i.canvas.width,i.canvas.height),et.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:_t,disable:Nt,bindFramebuffer:ee,drawBuffers:Rt,useProgram:Qt,setBlending:C,setMaterial:It,setFlipSided:ft,setCullFace:Ct,setLineWidth:Mt,setPolygonOffset:Gt,setScissorTest:bt,activeTexture:T,bindTexture:S,unbindTexture:B,compressedTexImage2D:nt,compressedTexImage3D:ct,texImage2D:$,texImage3D:lt,updateUBOMapping:St,uniformBlockBinding:mt,texStorage2D:tt,texStorage3D:Y,texSubImage2D:I,texSubImage3D:G,compressedTexSubImage2D:W,compressedTexSubImage3D:N,scissor:ut,viewport:Z,reset:kt}}function lv(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new yt,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,S){return f?new OffscreenCanvas(T,S):wo("canvas")}function x(T,S,B){let nt=1;const ct=bt(T);if((ct.width>B||ct.height>B)&&(nt=B/Math.max(ct.width,ct.height)),nt<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const I=Math.floor(nt*ct.width),G=Math.floor(nt*ct.height);u===void 0&&(u=g(I,G));const W=S?g(I,G):u;return W.width=I,W.height=G,W.getContext("2d").drawImage(T,0,0,I,G),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ct.width+"x"+ct.height+") to ("+I+"x"+G+")."),W}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ct.width+"x"+ct.height+")."),T;return T}function m(T){return T.generateMipmaps}function p(T){i.generateMipmap(T)}function y(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(T,S,B,nt,ct=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let I=S;if(S===i.RED&&(B===i.FLOAT&&(I=i.R32F),B===i.HALF_FLOAT&&(I=i.R16F),B===i.UNSIGNED_BYTE&&(I=i.R8)),S===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(I=i.R8UI),B===i.UNSIGNED_SHORT&&(I=i.R16UI),B===i.UNSIGNED_INT&&(I=i.R32UI),B===i.BYTE&&(I=i.R8I),B===i.SHORT&&(I=i.R16I),B===i.INT&&(I=i.R32I)),S===i.RG&&(B===i.FLOAT&&(I=i.RG32F),B===i.HALF_FLOAT&&(I=i.RG16F),B===i.UNSIGNED_BYTE&&(I=i.RG8)),S===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(I=i.RG8UI),B===i.UNSIGNED_SHORT&&(I=i.RG16UI),B===i.UNSIGNED_INT&&(I=i.RG32UI),B===i.BYTE&&(I=i.RG8I),B===i.SHORT&&(I=i.RG16I),B===i.INT&&(I=i.RG32I)),S===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(I=i.RGB8UI),B===i.UNSIGNED_SHORT&&(I=i.RGB16UI),B===i.UNSIGNED_INT&&(I=i.RGB32UI),B===i.BYTE&&(I=i.RGB8I),B===i.SHORT&&(I=i.RGB16I),B===i.INT&&(I=i.RGB32I)),S===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(I=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(I=i.RGBA16UI),B===i.UNSIGNED_INT&&(I=i.RGBA32UI),B===i.BYTE&&(I=i.RGBA8I),B===i.SHORT&&(I=i.RGBA16I),B===i.INT&&(I=i.RGBA32I)),S===i.RGB&&B===i.UNSIGNED_INT_5_9_9_9_REV&&(I=i.RGB9_E5),S===i.RGBA){const G=ct?yo:oe.getTransfer(nt);B===i.FLOAT&&(I=i.RGBA32F),B===i.HALF_FLOAT&&(I=i.RGBA16F),B===i.UNSIGNED_BYTE&&(I=G===de?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(I=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(I=i.RGB5_A1)}return(I===i.R16F||I===i.R32F||I===i.RG16F||I===i.RG32F||I===i.RGBA16F||I===i.RGBA32F)&&t.get("EXT_color_buffer_float"),I}function v(T,S){let B;return T?S===null||S===Bi||S===Ss?B=i.DEPTH24_STENCIL8:S===Fn?B=i.DEPTH32F_STENCIL8:S===or&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Bi||S===Ss?B=i.DEPTH_COMPONENT24:S===Fn?B=i.DEPTH_COMPONENT32F:S===or&&(B=i.DEPTH_COMPONENT16),B}function L(T,S){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==rn&&T.minFilter!==An?Math.log2(Math.max(S.width,S.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?S.mipmaps.length:1}function A(T){const S=T.target;S.removeEventListener("dispose",A),R(S),S.isVideoTexture&&h.delete(S)}function b(T){const S=T.target;S.removeEventListener("dispose",b),_(S)}function R(T){const S=n.get(T);if(S.__webglInit===void 0)return;const B=T.source,nt=d.get(B);if(nt){const ct=nt[S.__cacheKey];ct.usedTimes--,ct.usedTimes===0&&w(T),Object.keys(nt).length===0&&d.delete(B)}n.remove(T)}function w(T){const S=n.get(T);i.deleteTexture(S.__webglTexture);const B=T.source,nt=d.get(B);delete nt[S.__cacheKey],o.memory.textures--}function _(T){const S=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(S.__webglFramebuffer[nt]))for(let ct=0;ct<S.__webglFramebuffer[nt].length;ct++)i.deleteFramebuffer(S.__webglFramebuffer[nt][ct]);else i.deleteFramebuffer(S.__webglFramebuffer[nt]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[nt])}else{if(Array.isArray(S.__webglFramebuffer))for(let nt=0;nt<S.__webglFramebuffer.length;nt++)i.deleteFramebuffer(S.__webglFramebuffer[nt]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let nt=0;nt<S.__webglColorRenderbuffer.length;nt++)S.__webglColorRenderbuffer[nt]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[nt]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const B=T.textures;for(let nt=0,ct=B.length;nt<ct;nt++){const I=n.get(B[nt]);I.__webglTexture&&(i.deleteTexture(I.__webglTexture),o.memory.textures--),n.remove(B[nt])}n.remove(T)}let P=0;function z(){P=0}function U(){const T=P;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),P+=1,T}function X(T){const S=[];return S.push(T.wrapS),S.push(T.wrapT),S.push(T.wrapR||0),S.push(T.magFilter),S.push(T.minFilter),S.push(T.anisotropy),S.push(T.internalFormat),S.push(T.format),S.push(T.type),S.push(T.generateMipmaps),S.push(T.premultiplyAlpha),S.push(T.flipY),S.push(T.unpackAlignment),S.push(T.colorSpace),S.join()}function q(T,S){const B=n.get(T);if(T.isVideoTexture&&Mt(T),T.isRenderTargetTexture===!1&&T.version>0&&B.__version!==T.version){const nt=T.image;if(nt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{et(B,T,S);return}}e.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+S)}function V(T,S){const B=n.get(T);if(T.version>0&&B.__version!==T.version){et(B,T,S);return}e.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+S)}function it(T,S){const B=n.get(T);if(T.version>0&&B.__version!==T.version){et(B,T,S);return}e.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+S)}function K(T,S){const B=n.get(T);if(T.version>0&&B.__version!==T.version){vt(B,T,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+S)}const gt={[Mo]:i.REPEAT,[In]:i.CLAMP_TO_EDGE,[tl]:i.MIRRORED_REPEAT},wt={[rn]:i.NEAREST,[jd]:i.NEAREST_MIPMAP_NEAREST,[br]:i.NEAREST_MIPMAP_LINEAR,[An]:i.LINEAR,[jo]:i.LINEAR_MIPMAP_NEAREST,[li]:i.LINEAR_MIPMAP_LINEAR},At={[nf]:i.NEVER,[cf]:i.ALWAYS,[sf]:i.LESS,[Au]:i.LEQUAL,[rf]:i.EQUAL,[lf]:i.GEQUAL,[of]:i.GREATER,[af]:i.NOTEQUAL};function Vt(T,S){if(S.type===Fn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===An||S.magFilter===jo||S.magFilter===br||S.magFilter===li||S.minFilter===An||S.minFilter===jo||S.minFilter===br||S.minFilter===li)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,gt[S.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,gt[S.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,gt[S.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,wt[S.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,wt[S.minFilter]),S.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,At[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===rn||S.minFilter!==br&&S.minFilter!==li||S.type===Fn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const B=t.get("EXT_texture_filter_anisotropic");i.texParameterf(T,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function Kt(T,S){let B=!1;T.__webglInit===void 0&&(T.__webglInit=!0,S.addEventListener("dispose",A));const nt=S.source;let ct=d.get(nt);ct===void 0&&(ct={},d.set(nt,ct));const I=X(S);if(I!==T.__cacheKey){ct[I]===void 0&&(ct[I]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,B=!0),ct[I].usedTimes++;const G=ct[T.__cacheKey];G!==void 0&&(ct[T.__cacheKey].usedTimes--,G.usedTimes===0&&w(S)),T.__cacheKey=I,T.__webglTexture=ct[I].texture}return B}function et(T,S,B){let nt=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(nt=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(nt=i.TEXTURE_3D);const ct=Kt(T,S),I=S.source;e.bindTexture(nt,T.__webglTexture,i.TEXTURE0+B);const G=n.get(I);if(I.version!==G.__version||ct===!0){e.activeTexture(i.TEXTURE0+B);const W=oe.getPrimaries(oe.workingColorSpace),N=S.colorSpace===oi?null:oe.getPrimaries(S.colorSpace),tt=S.colorSpace===oi||W===N?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let Y=x(S.image,!1,s.maxTextureSize);Y=Gt(S,Y);const $=r.convert(S.format,S.colorSpace),lt=r.convert(S.type);let ut=M(S.internalFormat,$,lt,S.colorSpace,S.isVideoTexture);Vt(nt,S);let Z;const St=S.mipmaps,mt=S.isVideoTexture!==!0,kt=G.__version===void 0||ct===!0,D=I.dataReady,st=L(S,Y);if(S.isDepthTexture)ut=v(S.format===ws,S.type),kt&&(mt?e.texStorage2D(i.TEXTURE_2D,1,ut,Y.width,Y.height):e.texImage2D(i.TEXTURE_2D,0,ut,Y.width,Y.height,0,$,lt,null));else if(S.isDataTexture)if(St.length>0){mt&&kt&&e.texStorage2D(i.TEXTURE_2D,st,ut,St[0].width,St[0].height);for(let H=0,Q=St.length;H<Q;H++)Z=St[H],mt?D&&e.texSubImage2D(i.TEXTURE_2D,H,0,0,Z.width,Z.height,$,lt,Z.data):e.texImage2D(i.TEXTURE_2D,H,ut,Z.width,Z.height,0,$,lt,Z.data);S.generateMipmaps=!1}else mt?(kt&&e.texStorage2D(i.TEXTURE_2D,st,ut,Y.width,Y.height),D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Y.width,Y.height,$,lt,Y.data)):e.texImage2D(i.TEXTURE_2D,0,ut,Y.width,Y.height,0,$,lt,Y.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){mt&&kt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,st,ut,St[0].width,St[0].height,Y.depth);for(let H=0,Q=St.length;H<Q;H++)if(Z=St[H],S.format!==Cn)if($!==null)if(mt){if(D)if(S.layerUpdates.size>0){const ot=yh(Z.width,Z.height,S.format,S.type);for(const rt of S.layerUpdates){const xt=Z.data.subarray(rt*ot/Z.data.BYTES_PER_ELEMENT,(rt+1)*ot/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,H,0,0,rt,Z.width,Z.height,1,$,xt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,H,0,0,0,Z.width,Z.height,Y.depth,$,Z.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,H,ut,Z.width,Z.height,Y.depth,0,Z.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else mt?D&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,H,0,0,0,Z.width,Z.height,Y.depth,$,lt,Z.data):e.texImage3D(i.TEXTURE_2D_ARRAY,H,ut,Z.width,Z.height,Y.depth,0,$,lt,Z.data)}else{mt&&kt&&e.texStorage2D(i.TEXTURE_2D,st,ut,St[0].width,St[0].height);for(let H=0,Q=St.length;H<Q;H++)Z=St[H],S.format!==Cn?$!==null?mt?D&&e.compressedTexSubImage2D(i.TEXTURE_2D,H,0,0,Z.width,Z.height,$,Z.data):e.compressedTexImage2D(i.TEXTURE_2D,H,ut,Z.width,Z.height,0,Z.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):mt?D&&e.texSubImage2D(i.TEXTURE_2D,H,0,0,Z.width,Z.height,$,lt,Z.data):e.texImage2D(i.TEXTURE_2D,H,ut,Z.width,Z.height,0,$,lt,Z.data)}else if(S.isDataArrayTexture)if(mt){if(kt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,st,ut,Y.width,Y.height,Y.depth),D)if(S.layerUpdates.size>0){const H=yh(Y.width,Y.height,S.format,S.type);for(const Q of S.layerUpdates){const ot=Y.data.subarray(Q*H/Y.data.BYTES_PER_ELEMENT,(Q+1)*H/Y.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Q,Y.width,Y.height,1,$,lt,ot)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,$,lt,Y.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,ut,Y.width,Y.height,Y.depth,0,$,lt,Y.data);else if(S.isData3DTexture)mt?(kt&&e.texStorage3D(i.TEXTURE_3D,st,ut,Y.width,Y.height,Y.depth),D&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,$,lt,Y.data)):e.texImage3D(i.TEXTURE_3D,0,ut,Y.width,Y.height,Y.depth,0,$,lt,Y.data);else if(S.isFramebufferTexture){if(kt)if(mt)e.texStorage2D(i.TEXTURE_2D,st,ut,Y.width,Y.height);else{let H=Y.width,Q=Y.height;for(let ot=0;ot<st;ot++)e.texImage2D(i.TEXTURE_2D,ot,ut,H,Q,0,$,lt,null),H>>=1,Q>>=1}}else if(St.length>0){if(mt&&kt){const H=bt(St[0]);e.texStorage2D(i.TEXTURE_2D,st,ut,H.width,H.height)}for(let H=0,Q=St.length;H<Q;H++)Z=St[H],mt?D&&e.texSubImage2D(i.TEXTURE_2D,H,0,0,$,lt,Z):e.texImage2D(i.TEXTURE_2D,H,ut,$,lt,Z);S.generateMipmaps=!1}else if(mt){if(kt){const H=bt(Y);e.texStorage2D(i.TEXTURE_2D,st,ut,H.width,H.height)}D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,$,lt,Y)}else e.texImage2D(i.TEXTURE_2D,0,ut,$,lt,Y);m(S)&&p(nt),G.__version=I.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function vt(T,S,B){if(S.image.length!==6)return;const nt=Kt(T,S),ct=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+B);const I=n.get(ct);if(ct.version!==I.__version||nt===!0){e.activeTexture(i.TEXTURE0+B);const G=oe.getPrimaries(oe.workingColorSpace),W=S.colorSpace===oi?null:oe.getPrimaries(S.colorSpace),N=S.colorSpace===oi||G===W?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,N);const tt=S.isCompressedTexture||S.image[0].isCompressedTexture,Y=S.image[0]&&S.image[0].isDataTexture,$=[];for(let Q=0;Q<6;Q++)!tt&&!Y?$[Q]=x(S.image[Q],!0,s.maxCubemapSize):$[Q]=Y?S.image[Q].image:S.image[Q],$[Q]=Gt(S,$[Q]);const lt=$[0],ut=r.convert(S.format,S.colorSpace),Z=r.convert(S.type),St=M(S.internalFormat,ut,Z,S.colorSpace),mt=S.isVideoTexture!==!0,kt=I.__version===void 0||nt===!0,D=ct.dataReady;let st=L(S,lt);Vt(i.TEXTURE_CUBE_MAP,S);let H;if(tt){mt&&kt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,st,St,lt.width,lt.height);for(let Q=0;Q<6;Q++){H=$[Q].mipmaps;for(let ot=0;ot<H.length;ot++){const rt=H[ot];S.format!==Cn?ut!==null?mt?D&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot,0,0,rt.width,rt.height,ut,rt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot,St,rt.width,rt.height,0,rt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):mt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot,0,0,rt.width,rt.height,ut,Z,rt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot,St,rt.width,rt.height,0,ut,Z,rt.data)}}}else{if(H=S.mipmaps,mt&&kt){H.length>0&&st++;const Q=bt($[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,st,St,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(Y){mt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,$[Q].width,$[Q].height,ut,Z,$[Q].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,St,$[Q].width,$[Q].height,0,ut,Z,$[Q].data);for(let ot=0;ot<H.length;ot++){const xt=H[ot].image[Q].image;mt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot+1,0,0,xt.width,xt.height,ut,Z,xt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot+1,St,xt.width,xt.height,0,ut,Z,xt.data)}}else{mt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,ut,Z,$[Q]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,St,ut,Z,$[Q]);for(let ot=0;ot<H.length;ot++){const rt=H[ot];mt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot+1,0,0,ut,Z,rt.image[Q]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ot+1,St,ut,Z,rt.image[Q])}}}m(S)&&p(i.TEXTURE_CUBE_MAP),I.__version=ct.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function Lt(T,S,B,nt,ct,I){const G=r.convert(B.format,B.colorSpace),W=r.convert(B.type),N=M(B.internalFormat,G,W,B.colorSpace),tt=n.get(S),Y=n.get(B);if(Y.__renderTarget=S,!tt.__hasExternalTextures){const $=Math.max(1,S.width>>I),lt=Math.max(1,S.height>>I);ct===i.TEXTURE_3D||ct===i.TEXTURE_2D_ARRAY?e.texImage3D(ct,I,N,$,lt,S.depth,0,G,W,null):e.texImage2D(ct,I,N,$,lt,0,G,W,null)}e.bindFramebuffer(i.FRAMEBUFFER,T),Ct(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,nt,ct,Y.__webglTexture,0,ft(S)):(ct===i.TEXTURE_2D||ct>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ct<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,nt,ct,Y.__webglTexture,I),e.bindFramebuffer(i.FRAMEBUFFER,null)}function _t(T,S,B){if(i.bindRenderbuffer(i.RENDERBUFFER,T),S.depthBuffer){const nt=S.depthTexture,ct=nt&&nt.isDepthTexture?nt.type:null,I=v(S.stencilBuffer,ct),G=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=ft(S);Ct(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,W,I,S.width,S.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,W,I,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,I,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,G,i.RENDERBUFFER,T)}else{const nt=S.textures;for(let ct=0;ct<nt.length;ct++){const I=nt[ct],G=r.convert(I.format,I.colorSpace),W=r.convert(I.type),N=M(I.internalFormat,G,W,I.colorSpace),tt=ft(S);B&&Ct(S)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,tt,N,S.width,S.height):Ct(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,tt,N,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,N,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Nt(T,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,T),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const nt=n.get(S.depthTexture);nt.__renderTarget=S,(!nt.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),q(S.depthTexture,0);const ct=nt.__webglTexture,I=ft(S);if(S.depthTexture.format===gs)Ct(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ct,0,I):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ct,0);else if(S.depthTexture.format===ws)Ct(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ct,0,I):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ct,0);else throw new Error("Unknown depthTexture format")}function ee(T){const S=n.get(T),B=T.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==T.depthTexture){const nt=T.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),nt){const ct=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,nt.removeEventListener("dispose",ct)};nt.addEventListener("dispose",ct),S.__depthDisposeCallback=ct}S.__boundDepthTexture=nt}if(T.depthTexture&&!S.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");Nt(S.__webglFramebuffer,T)}else if(B){S.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[nt]),S.__webglDepthbuffer[nt]===void 0)S.__webglDepthbuffer[nt]=i.createRenderbuffer(),_t(S.__webglDepthbuffer[nt],T,!1);else{const ct=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,I=S.__webglDepthbuffer[nt];i.bindRenderbuffer(i.RENDERBUFFER,I),i.framebufferRenderbuffer(i.FRAMEBUFFER,ct,i.RENDERBUFFER,I)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),_t(S.__webglDepthbuffer,T,!1);else{const nt=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,nt,i.RENDERBUFFER,ct)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Rt(T,S,B){const nt=n.get(T);S!==void 0&&Lt(nt.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&ee(T)}function Qt(T){const S=T.texture,B=n.get(T),nt=n.get(S);T.addEventListener("dispose",b);const ct=T.textures,I=T.isWebGLCubeRenderTarget===!0,G=ct.length>1;if(G||(nt.__webglTexture===void 0&&(nt.__webglTexture=i.createTexture()),nt.__version=S.version,o.memory.textures++),I){B.__webglFramebuffer=[];for(let W=0;W<6;W++)if(S.mipmaps&&S.mipmaps.length>0){B.__webglFramebuffer[W]=[];for(let N=0;N<S.mipmaps.length;N++)B.__webglFramebuffer[W][N]=i.createFramebuffer()}else B.__webglFramebuffer[W]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){B.__webglFramebuffer=[];for(let W=0;W<S.mipmaps.length;W++)B.__webglFramebuffer[W]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(G)for(let W=0,N=ct.length;W<N;W++){const tt=n.get(ct[W]);tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture(),o.memory.textures++)}if(T.samples>0&&Ct(T)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let W=0;W<ct.length;W++){const N=ct[W];B.__webglColorRenderbuffer[W]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[W]);const tt=r.convert(N.format,N.colorSpace),Y=r.convert(N.type),$=M(N.internalFormat,tt,Y,N.colorSpace,T.isXRRenderTarget===!0),lt=ft(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,lt,$,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+W,i.RENDERBUFFER,B.__webglColorRenderbuffer[W])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),_t(B.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(I){e.bindTexture(i.TEXTURE_CUBE_MAP,nt.__webglTexture),Vt(i.TEXTURE_CUBE_MAP,S);for(let W=0;W<6;W++)if(S.mipmaps&&S.mipmaps.length>0)for(let N=0;N<S.mipmaps.length;N++)Lt(B.__webglFramebuffer[W][N],T,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,N);else Lt(B.__webglFramebuffer[W],T,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0);m(S)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(G){for(let W=0,N=ct.length;W<N;W++){const tt=ct[W],Y=n.get(tt);e.bindTexture(i.TEXTURE_2D,Y.__webglTexture),Vt(i.TEXTURE_2D,tt),Lt(B.__webglFramebuffer,T,tt,i.COLOR_ATTACHMENT0+W,i.TEXTURE_2D,0),m(tt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let W=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(W=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(W,nt.__webglTexture),Vt(W,S),S.mipmaps&&S.mipmaps.length>0)for(let N=0;N<S.mipmaps.length;N++)Lt(B.__webglFramebuffer[N],T,S,i.COLOR_ATTACHMENT0,W,N);else Lt(B.__webglFramebuffer,T,S,i.COLOR_ATTACHMENT0,W,0);m(S)&&p(W),e.unbindTexture()}T.depthBuffer&&ee(T)}function dt(T){const S=T.textures;for(let B=0,nt=S.length;B<nt;B++){const ct=S[B];if(m(ct)){const I=y(T),G=n.get(ct).__webglTexture;e.bindTexture(I,G),p(I),e.unbindTexture()}}}const ht=[],C=[];function It(T){if(T.samples>0){if(Ct(T)===!1){const S=T.textures,B=T.width,nt=T.height;let ct=i.COLOR_BUFFER_BIT;const I=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=n.get(T),W=S.length>1;if(W)for(let N=0;N<S.length;N++)e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+N,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,G.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+N,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,G.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,G.__webglFramebuffer);for(let N=0;N<S.length;N++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(ct|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(ct|=i.STENCIL_BUFFER_BIT)),W){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,G.__webglColorRenderbuffer[N]);const tt=n.get(S[N]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,tt,0)}i.blitFramebuffer(0,0,B,nt,0,0,B,nt,ct,i.NEAREST),l===!0&&(ht.length=0,C.length=0,ht.push(i.COLOR_ATTACHMENT0+N),T.depthBuffer&&T.resolveDepthBuffer===!1&&(ht.push(I),C.push(I),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,C)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ht))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),W)for(let N=0;N<S.length;N++){e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+N,i.RENDERBUFFER,G.__webglColorRenderbuffer[N]);const tt=n.get(S[N]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,G.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+N,i.TEXTURE_2D,tt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,G.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const S=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function ft(T){return Math.min(s.maxSamples,T.samples)}function Ct(T){const S=n.get(T);return T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Mt(T){const S=o.render.frame;h.get(T)!==S&&(h.set(T,S),T.update())}function Gt(T,S){const B=T.colorSpace,nt=T.format,ct=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||B!==Es&&B!==oi&&(oe.getTransfer(B)===de?(nt!==Cn||ct!==Zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),S}function bt(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=z,this.setTexture2D=q,this.setTexture2DArray=V,this.setTexture3D=it,this.setTextureCube=K,this.rebindTextures=Rt,this.setupRenderTarget=Qt,this.updateRenderTargetMipmap=dt,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=ee,this.setupFrameBufferTexture=Lt,this.useMultisampledRTT=Ct}function cv(i,t){function e(n,s=oi){let r;const o=oe.getTransfer(s);if(n===Zn)return i.UNSIGNED_BYTE;if(n===sc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===rc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Mu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===vu)return i.BYTE;if(n===_u)return i.SHORT;if(n===or)return i.UNSIGNED_SHORT;if(n===ic)return i.INT;if(n===Bi)return i.UNSIGNED_INT;if(n===Fn)return i.FLOAT;if(n===Mr)return i.HALF_FLOAT;if(n===yu)return i.ALPHA;if(n===Su)return i.RGB;if(n===Cn)return i.RGBA;if(n===wu)return i.LUMINANCE;if(n===Eu)return i.LUMINANCE_ALPHA;if(n===gs)return i.DEPTH_COMPONENT;if(n===ws)return i.DEPTH_STENCIL;if(n===oc)return i.RED;if(n===ac)return i.RED_INTEGER;if(n===bu)return i.RG;if(n===lc)return i.RG_INTEGER;if(n===cc)return i.RGBA_INTEGER;if(n===ho||n===uo||n===fo||n===po)if(o===de)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ho)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===uo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===fo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ho)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===uo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===fo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===po)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===el||n===nl||n===il||n===sl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===el)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===nl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===il)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===sl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===rl||n===ol||n===al)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===rl||n===ol)return o===de?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===al)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ll||n===cl||n===hl||n===ul||n===dl||n===fl||n===pl||n===ml||n===gl||n===xl||n===vl||n===_l||n===Ml||n===yl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ll)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===cl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===hl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ul)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===dl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ml)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===gl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===xl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===vl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_l)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ml)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===yl)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===mo||n===Sl||n===wl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===mo)return o===de?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Sl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===wl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Tu||n===El||n===bl||n===Tl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===mo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===El)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===bl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Tl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ss?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const hv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,uv=`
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

}`;class dv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Ue,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Be({vertexShader:hv,fragmentShader:uv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new Pn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class fv extends Rs{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const x=new dv,m=e.getContextAttributes();let p=null,y=null;const M=[],v=[],L=new yt;let A=null;const b=new mn;b.viewport=new Me;const R=new mn;R.viewport=new Me;const w=[b,R],_=new Ip;let P=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(et){let vt=M[et];return vt===void 0&&(vt=new va,M[et]=vt),vt.getTargetRaySpace()},this.getControllerGrip=function(et){let vt=M[et];return vt===void 0&&(vt=new va,M[et]=vt),vt.getGripSpace()},this.getHand=function(et){let vt=M[et];return vt===void 0&&(vt=new va,M[et]=vt),vt.getHandSpace()};function U(et){const vt=v.indexOf(et.inputSource);if(vt===-1)return;const Lt=M[vt];Lt!==void 0&&(Lt.update(et.inputSource,et.frame,c||o),Lt.dispatchEvent({type:et.type,data:et.inputSource}))}function X(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",q);for(let et=0;et<M.length;et++){const vt=v[et];vt!==null&&(v[et]=null,M[et].disconnect(vt))}P=null,z=null,x.reset(),t.setRenderTarget(p),f=null,d=null,u=null,s=null,y=null,Kt.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(et){r=et,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(et){a=et,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(et){c=et},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(et){if(s=et,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",X),s.addEventListener("inputsourceschange",q),m.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(L),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Lt=null,_t=null,Nt=null;m.depth&&(Nt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Lt=m.stencil?ws:gs,_t=m.stencil?Ss:Bi);const ee={colorFormat:e.RGBA8,depthFormat:Nt,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(ee),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new ki(d.textureWidth,d.textureHeight,{format:Cn,type:Zn,depthTexture:new Nu(d.textureWidth,d.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,Lt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const Lt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Lt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ki(f.framebufferWidth,f.framebufferHeight,{format:Cn,type:Zn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Kt.setContext(s),Kt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function q(et){for(let vt=0;vt<et.removed.length;vt++){const Lt=et.removed[vt],_t=v.indexOf(Lt);_t>=0&&(v[_t]=null,M[_t].disconnect(Lt))}for(let vt=0;vt<et.added.length;vt++){const Lt=et.added[vt];let _t=v.indexOf(Lt);if(_t===-1){for(let ee=0;ee<M.length;ee++)if(ee>=v.length){v.push(Lt),_t=ee;break}else if(v[ee]===null){v[ee]=Lt,_t=ee;break}if(_t===-1)break}const Nt=M[_t];Nt&&Nt.connect(Lt)}}const V=new F,it=new F;function K(et,vt,Lt){V.setFromMatrixPosition(vt.matrixWorld),it.setFromMatrixPosition(Lt.matrixWorld);const _t=V.distanceTo(it),Nt=vt.projectionMatrix.elements,ee=Lt.projectionMatrix.elements,Rt=Nt[14]/(Nt[10]-1),Qt=Nt[14]/(Nt[10]+1),dt=(Nt[9]+1)/Nt[5],ht=(Nt[9]-1)/Nt[5],C=(Nt[8]-1)/Nt[0],It=(ee[8]+1)/ee[0],ft=Rt*C,Ct=Rt*It,Mt=_t/(-C+It),Gt=Mt*-C;if(vt.matrixWorld.decompose(et.position,et.quaternion,et.scale),et.translateX(Gt),et.translateZ(Mt),et.matrixWorld.compose(et.position,et.quaternion,et.scale),et.matrixWorldInverse.copy(et.matrixWorld).invert(),Nt[10]===-1)et.projectionMatrix.copy(vt.projectionMatrix),et.projectionMatrixInverse.copy(vt.projectionMatrixInverse);else{const bt=Rt+Mt,T=Qt+Mt,S=ft-Gt,B=Ct+(_t-Gt),nt=dt*Qt/T*bt,ct=ht*Qt/T*bt;et.projectionMatrix.makePerspective(S,B,nt,ct,bt,T),et.projectionMatrixInverse.copy(et.projectionMatrix).invert()}}function gt(et,vt){vt===null?et.matrixWorld.copy(et.matrix):et.matrixWorld.multiplyMatrices(vt.matrixWorld,et.matrix),et.matrixWorldInverse.copy(et.matrixWorld).invert()}this.updateCamera=function(et){if(s===null)return;let vt=et.near,Lt=et.far;x.texture!==null&&(x.depthNear>0&&(vt=x.depthNear),x.depthFar>0&&(Lt=x.depthFar)),_.near=R.near=b.near=vt,_.far=R.far=b.far=Lt,(P!==_.near||z!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),P=_.near,z=_.far),b.layers.mask=et.layers.mask|2,R.layers.mask=et.layers.mask|4,_.layers.mask=b.layers.mask|R.layers.mask;const _t=et.parent,Nt=_.cameras;gt(_,_t);for(let ee=0;ee<Nt.length;ee++)gt(Nt[ee],_t);Nt.length===2?K(_,b,R):_.projectionMatrix.copy(b.projectionMatrix),wt(et,_,_t)};function wt(et,vt,Lt){Lt===null?et.matrix.copy(vt.matrixWorld):(et.matrix.copy(Lt.matrixWorld),et.matrix.invert(),et.matrix.multiply(vt.matrixWorld)),et.matrix.decompose(et.position,et.quaternion,et.scale),et.updateMatrixWorld(!0),et.projectionMatrix.copy(vt.projectionMatrix),et.projectionMatrixInverse.copy(vt.projectionMatrixInverse),et.isPerspectiveCamera&&(et.fov=Al*2*Math.atan(1/et.projectionMatrix.elements[5]),et.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(et){l=et,d!==null&&(d.fixedFoveation=et),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=et)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(_)};let At=null;function Vt(et,vt){if(h=vt.getViewerPose(c||o),g=vt,h!==null){const Lt=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let _t=!1;Lt.length!==_.cameras.length&&(_.cameras.length=0,_t=!0);for(let Rt=0;Rt<Lt.length;Rt++){const Qt=Lt[Rt];let dt=null;if(f!==null)dt=f.getViewport(Qt);else{const C=u.getViewSubImage(d,Qt);dt=C.viewport,Rt===0&&(t.setRenderTargetTextures(y,C.colorTexture,d.ignoreDepthValues?void 0:C.depthStencilTexture),t.setRenderTarget(y))}let ht=w[Rt];ht===void 0&&(ht=new mn,ht.layers.enable(Rt),ht.viewport=new Me,w[Rt]=ht),ht.matrix.fromArray(Qt.transform.matrix),ht.matrix.decompose(ht.position,ht.quaternion,ht.scale),ht.projectionMatrix.fromArray(Qt.projectionMatrix),ht.projectionMatrixInverse.copy(ht.projectionMatrix).invert(),ht.viewport.set(dt.x,dt.y,dt.width,dt.height),Rt===0&&(_.matrix.copy(ht.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),_t===!0&&_.cameras.push(ht)}const Nt=s.enabledFeatures;if(Nt&&Nt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&u){const Rt=u.getDepthInformation(Lt[0]);Rt&&Rt.isValid&&Rt.texture&&x.init(t,Rt,s.renderState)}}for(let Lt=0;Lt<M.length;Lt++){const _t=v[Lt],Nt=M[Lt];_t!==null&&Nt!==void 0&&Nt.update(_t,vt,c||o)}At&&At(et,vt),vt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:vt}),g=null}const Kt=new Xu;Kt.setAnimationLoop(Vt),this.setAnimationLoop=function(et){At=et},this.dispose=function(){}}}const Ei=new _n,pv=new ue;function mv(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Iu(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,M,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,y,M):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ve&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ve&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=t.get(p),M=y.envMap,v=y.envMapRotation;M&&(m.envMap.value=M,Ei.copy(v),Ei.x*=-1,Ei.y*=-1,Ei.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Ei.y*=-1,Ei.z*=-1),m.envMapRotation.value.setFromMatrix4(pv.makeRotationFromEuler(Ei)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,M){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=M*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ve&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){const y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function gv(i,t,e,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,M){const v=M.program;n.uniformBlockBinding(y,v)}function c(y,M){let v=s[y.id];v===void 0&&(g(y),v=h(y),s[y.id]=v,y.addEventListener("dispose",m));const L=M.program;n.updateUBOMapping(y,L);const A=t.render.frame;r[y.id]!==A&&(d(y),r[y.id]=A)}function h(y){const M=u();y.__bindingPointIndex=M;const v=i.createBuffer(),L=y.__size,A=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,L,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,v),v}function u(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const M=s[y.id],v=y.uniforms,L=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let A=0,b=v.length;A<b;A++){const R=Array.isArray(v[A])?v[A]:[v[A]];for(let w=0,_=R.length;w<_;w++){const P=R[w];if(f(P,A,w,L)===!0){const z=P.__offset,U=Array.isArray(P.value)?P.value:[P.value];let X=0;for(let q=0;q<U.length;q++){const V=U[q],it=x(V);typeof V=="number"||typeof V=="boolean"?(P.__data[0]=V,i.bufferSubData(i.UNIFORM_BUFFER,z+X,P.__data)):V.isMatrix3?(P.__data[0]=V.elements[0],P.__data[1]=V.elements[1],P.__data[2]=V.elements[2],P.__data[3]=0,P.__data[4]=V.elements[3],P.__data[5]=V.elements[4],P.__data[6]=V.elements[5],P.__data[7]=0,P.__data[8]=V.elements[6],P.__data[9]=V.elements[7],P.__data[10]=V.elements[8],P.__data[11]=0):(V.toArray(P.__data,X),X+=it.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,z,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(y,M,v,L){const A=y.value,b=M+"_"+v;if(L[b]===void 0)return typeof A=="number"||typeof A=="boolean"?L[b]=A:L[b]=A.clone(),!0;{const R=L[b];if(typeof A=="number"||typeof A=="boolean"){if(R!==A)return L[b]=A,!0}else if(R.equals(A)===!1)return R.copy(A),!0}return!1}function g(y){const M=y.uniforms;let v=0;const L=16;for(let b=0,R=M.length;b<R;b++){const w=Array.isArray(M[b])?M[b]:[M[b]];for(let _=0,P=w.length;_<P;_++){const z=w[_],U=Array.isArray(z.value)?z.value:[z.value];for(let X=0,q=U.length;X<q;X++){const V=U[X],it=x(V),K=v%L,gt=K%it.boundary,wt=K+gt;v+=gt,wt!==0&&L-wt<it.storage&&(v+=L-wt),z.__data=new Float32Array(it.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=v,v+=it.storage}}}const A=v%L;return A>0&&(v+=L-A),y.__size=v,y.__cache={},this}function x(y){const M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=48,M.storage=48):y.isMatrix4?(M.boundary=64,M.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),M}function m(y){const M=y.target;M.removeEventListener("dispose",m);const v=o.indexOf(M.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(const y in s)i.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}class xv{constructor(t={}){const{canvas:e=uf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;const g=new Uint32Array(4),x=new Int32Array(4);let m=null,p=null;const y=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ge,this.toneMapping=hi,this.toneMappingExposure=1;const v=this;let L=!1,A=0,b=0,R=null,w=-1,_=null;const P=new Me,z=new Me;let U=null;const X=new Dt(0);let q=0,V=e.width,it=e.height,K=1,gt=null,wt=null;const At=new Me(0,0,V,it),Vt=new Me(0,0,V,it);let Kt=!1;const et=new mc;let vt=!1,Lt=!1;this.transmissionResolutionScale=1;const _t=new ue,Nt=new ue,ee=new F,Rt=new Me,Qt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let dt=!1;function ht(){return R===null?K:1}let C=n;function It(E,O){return e.getContext(E,O)}try{const E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ec}`),e.addEventListener("webglcontextlost",Q,!1),e.addEventListener("webglcontextrestored",ot,!1),e.addEventListener("webglcontextcreationerror",rt,!1),C===null){const O="webgl2";if(C=It(O,E),C===null)throw It(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let ft,Ct,Mt,Gt,bt,T,S,B,nt,ct,I,G,W,N,tt,Y,$,lt,ut,Z,St,mt,kt,D;function st(){ft=new Ag(C),ft.init(),mt=new cv(C,ft),Ct=new Mg(C,ft,t,mt),Mt=new av(C,ft),Ct.reverseDepthBuffer&&d&&Mt.buffers.depth.setReversed(!0),Gt=new Pg(C),bt=new Yx,T=new lv(C,ft,Mt,bt,Ct,mt,Gt),S=new Sg(v),B=new Tg(v),nt=new Np(C),kt=new vg(C,nt),ct=new Cg(C,nt,Gt,kt),I=new Dg(C,ct,nt,Gt),ut=new Lg(C,Ct,T),Y=new yg(bt),G=new $x(v,S,B,ft,Ct,kt,Y),W=new mv(v,bt),N=new jx,tt=new nv(ft),lt=new xg(v,S,B,Mt,I,f,l),$=new rv(v,I,Ct),D=new gv(C,Gt,Ct,Mt),Z=new _g(C,ft,Gt),St=new Rg(C,ft,Gt),Gt.programs=G.programs,v.capabilities=Ct,v.extensions=ft,v.properties=bt,v.renderLists=N,v.shadowMap=$,v.state=Mt,v.info=Gt}st();const H=new fv(v,C);this.xr=H,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){const E=ft.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=ft.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(E){E!==void 0&&(K=E,this.setSize(V,it,!1))},this.getSize=function(E){return E.set(V,it)},this.setSize=function(E,O,j=!0){if(H.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=E,it=O,e.width=Math.floor(E*K),e.height=Math.floor(O*K),j===!0&&(e.style.width=E+"px",e.style.height=O+"px"),this.setViewport(0,0,E,O)},this.getDrawingBufferSize=function(E){return E.set(V*K,it*K).floor()},this.setDrawingBufferSize=function(E,O,j){V=E,it=O,K=j,e.width=Math.floor(E*j),e.height=Math.floor(O*j),this.setViewport(0,0,E,O)},this.getCurrentViewport=function(E){return E.copy(P)},this.getViewport=function(E){return E.copy(At)},this.setViewport=function(E,O,j,J){E.isVector4?At.set(E.x,E.y,E.z,E.w):At.set(E,O,j,J),Mt.viewport(P.copy(At).multiplyScalar(K).round())},this.getScissor=function(E){return E.copy(Vt)},this.setScissor=function(E,O,j,J){E.isVector4?Vt.set(E.x,E.y,E.z,E.w):Vt.set(E,O,j,J),Mt.scissor(z.copy(Vt).multiplyScalar(K).round())},this.getScissorTest=function(){return Kt},this.setScissorTest=function(E){Mt.setScissorTest(Kt=E)},this.setOpaqueSort=function(E){gt=E},this.setTransparentSort=function(E){wt=E},this.getClearColor=function(E){return E.copy(lt.getClearColor())},this.setClearColor=function(){lt.setClearColor(...arguments)},this.getClearAlpha=function(){return lt.getClearAlpha()},this.setClearAlpha=function(){lt.setClearAlpha(...arguments)},this.clear=function(E=!0,O=!0,j=!0){let J=0;if(E){let k=!1;if(R!==null){const pt=R.texture.format;k=pt===cc||pt===lc||pt===ac}if(k){const pt=R.texture.type,Tt=pt===Zn||pt===Bi||pt===or||pt===Ss||pt===sc||pt===rc,Pt=lt.getClearColor(),Ft=lt.getClearAlpha(),Xt=Pt.r,qt=Pt.g,Bt=Pt.b;Tt?(g[0]=Xt,g[1]=qt,g[2]=Bt,g[3]=Ft,C.clearBufferuiv(C.COLOR,0,g)):(x[0]=Xt,x[1]=qt,x[2]=Bt,x[3]=Ft,C.clearBufferiv(C.COLOR,0,x))}else J|=C.COLOR_BUFFER_BIT}O&&(J|=C.DEPTH_BUFFER_BIT),j&&(J|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Q,!1),e.removeEventListener("webglcontextrestored",ot,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),lt.dispose(),N.dispose(),tt.dispose(),bt.dispose(),S.dispose(),B.dispose(),I.dispose(),kt.dispose(),D.dispose(),G.dispose(),H.dispose(),H.removeEventListener("sessionstart",ae),H.removeEventListener("sessionend",le),fe.stop()};function Q(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function ot(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;const E=Gt.autoReset,O=$.enabled,j=$.autoUpdate,J=$.needsUpdate,k=$.type;st(),Gt.autoReset=E,$.enabled=O,$.autoUpdate=j,$.needsUpdate=J,$.type=k}function rt(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function xt(E){const O=E.target;O.removeEventListener("dispose",xt),Ot(O)}function Ot(E){zt(E),bt.remove(E)}function zt(E){const O=bt.get(E).programs;O!==void 0&&(O.forEach(function(j){G.releaseProgram(j)}),E.isShaderMaterial&&G.releaseShaderCache(E))}this.renderBufferDirect=function(E,O,j,J,k,pt){O===null&&(O=Qt);const Tt=k.isMesh&&k.matrixWorld.determinant()<0,Pt=xi(E,O,j,J,k);Mt.setMaterial(J,Tt);let Ft=j.index,Xt=1;if(J.wireframe===!0){if(Ft=ct.getWireframeAttribute(j),Ft===void 0)return;Xt=2}const qt=j.drawRange,Bt=j.attributes.position;let se=qt.start*Xt,ce=(qt.start+qt.count)*Xt;pt!==null&&(se=Math.max(se,pt.start*Xt),ce=Math.min(ce,(pt.start+pt.count)*Xt)),Ft!==null?(se=Math.max(se,0),ce=Math.min(ce,Ft.count)):Bt!=null&&(se=Math.max(se,0),ce=Math.min(ce,Bt.count));const Se=ce-se;if(Se<0||Se===1/0)return;kt.setup(k,J,Pt,j,Ft);let ve,re=Z;if(Ft!==null&&(ve=nt.get(Ft),re=St,re.setIndex(ve)),k.isMesh)J.wireframe===!0?(Mt.setLineWidth(J.wireframeLinewidth*ht()),re.setMode(C.LINES)):re.setMode(C.TRIANGLES);else if(k.isLine){let Ht=J.linewidth;Ht===void 0&&(Ht=1),Mt.setLineWidth(Ht*ht()),k.isLineSegments?re.setMode(C.LINES):k.isLineLoop?re.setMode(C.LINE_LOOP):re.setMode(C.LINE_STRIP)}else k.isPoints?re.setMode(C.POINTS):k.isSprite&&re.setMode(C.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)Ti("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),re.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(ft.get("WEBGL_multi_draw"))re.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Ht=k._multiDrawStarts,Ie=k._multiDrawCounts,he=k._multiDrawCount,Mn=Ft?nt.get(Ft).bytesPerElement:1,Yi=bt.get(J).currentProgram.getUniforms();for(let Qe=0;Qe<he;Qe++)Yi.setValue(C,"_gl_DrawID",Qe),re.render(Ht[Qe]/Mn,Ie[Qe])}else if(k.isInstancedMesh)re.renderInstances(se,Se,k.count);else if(j.isInstancedBufferGeometry){const Ht=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Ie=Math.min(j.instanceCount,Ht);re.renderInstances(se,Se,Ie)}else re.render(se,Se)};function Wt(E,O,j){E.transparent===!0&&E.side===De&&E.forceSinglePass===!1?(E.side=Ve,E.needsUpdate=!0,Xe(E,O,j),E.side=fi,E.needsUpdate=!0,Xe(E,O,j),E.side=De):Xe(E,O,j)}this.compile=function(E,O,j=null){j===null&&(j=E),p=tt.get(j),p.init(O),M.push(p),j.traverseVisible(function(k){k.isLight&&k.layers.test(O.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),E!==j&&E.traverseVisible(function(k){k.isLight&&k.layers.test(O.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),p.setupLights();const J=new Set;return E.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const pt=k.material;if(pt)if(Array.isArray(pt))for(let Tt=0;Tt<pt.length;Tt++){const Pt=pt[Tt];Wt(Pt,j,k),J.add(Pt)}else Wt(pt,j,k),J.add(pt)}),p=M.pop(),J},this.compileAsync=function(E,O,j=null){const J=this.compile(E,O,j);return new Promise(k=>{function pt(){if(J.forEach(function(Tt){bt.get(Tt).currentProgram.isReady()&&J.delete(Tt)}),J.size===0){k(E);return}setTimeout(pt,10)}ft.get("KHR_parallel_shader_compile")!==null?pt():setTimeout(pt,10)})};let ne=null;function Ut(E){ne&&ne(E)}function ae(){fe.stop()}function le(){fe.start()}const fe=new Xu;fe.setAnimationLoop(Ut),typeof self<"u"&&fe.setContext(self),this.setAnimationLoop=function(E){ne=E,H.setAnimationLoop(E),E===null?fe.stop():fe.start()},H.addEventListener("sessionstart",ae),H.addEventListener("sessionend",le),this.render=function(E,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),H.enabled===!0&&H.isPresenting===!0&&(H.cameraAutoUpdate===!0&&H.updateCamera(O),O=H.getCamera()),E.isScene===!0&&E.onBeforeRender(v,E,O,R),p=tt.get(E,M.length),p.init(O),M.push(p),Nt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),et.setFromProjectionMatrix(Nt),Lt=this.localClippingEnabled,vt=Y.init(this.clippingPlanes,Lt),m=N.get(E,y.length),m.init(),y.push(m),H.enabled===!0&&H.isPresenting===!0){const pt=v.xr.getDepthSensingMesh();pt!==null&&Je(pt,O,-1/0,v.sortObjects)}Je(E,O,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(gt,wt),dt=H.enabled===!1||H.isPresenting===!1||H.hasDepthSensing()===!1,dt&&lt.addToRenderList(m,E),this.info.render.frame++,vt===!0&&Y.beginShadows();const j=p.state.shadowsArray;$.render(j,E,O),vt===!0&&Y.endShadows(),this.info.autoReset===!0&&this.info.reset();const J=m.opaque,k=m.transmissive;if(p.setupLights(),O.isArrayCamera){const pt=O.cameras;if(k.length>0)for(let Tt=0,Pt=pt.length;Tt<Pt;Tt++){const Ft=pt[Tt];Nn(J,k,E,Ft)}dt&&lt.render(E);for(let Tt=0,Pt=pt.length;Tt<Pt;Tt++){const Ft=pt[Tt];Ke(m,E,Ft,Ft.viewport)}}else k.length>0&&Nn(J,k,E,O),dt&&lt.render(E),Ke(m,E,O);R!==null&&b===0&&(T.updateMultisampleRenderTarget(R),T.updateRenderTargetMipmap(R)),E.isScene===!0&&E.onAfterRender(v,E,O),kt.resetDefaultState(),w=-1,_=null,M.pop(),M.length>0?(p=M[M.length-1],vt===!0&&Y.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function Je(E,O,j,J){if(E.visible===!1)return;if(E.layers.test(O.layers)){if(E.isGroup)j=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(O);else if(E.isLight)p.pushLight(E),E.castShadow&&p.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||et.intersectsSprite(E)){J&&Rt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Nt);const Tt=I.update(E),Pt=E.material;Pt.visible&&m.push(E,Tt,Pt,j,Rt.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||et.intersectsObject(E))){const Tt=I.update(E),Pt=E.material;if(J&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Rt.copy(E.boundingSphere.center)):(Tt.boundingSphere===null&&Tt.computeBoundingSphere(),Rt.copy(Tt.boundingSphere.center)),Rt.applyMatrix4(E.matrixWorld).applyMatrix4(Nt)),Array.isArray(Pt)){const Ft=Tt.groups;for(let Xt=0,qt=Ft.length;Xt<qt;Xt++){const Bt=Ft[Xt],se=Pt[Bt.materialIndex];se&&se.visible&&m.push(E,Tt,se,j,Rt.z,Bt)}}else Pt.visible&&m.push(E,Tt,Pt,j,Rt.z,null)}}const pt=E.children;for(let Tt=0,Pt=pt.length;Tt<Pt;Tt++)Je(pt[Tt],O,j,J)}function Ke(E,O,j,J){const k=E.opaque,pt=E.transmissive,Tt=E.transparent;p.setupLightsView(j),vt===!0&&Y.setGlobalState(v.clippingPlanes,j),J&&Mt.viewport(P.copy(J)),k.length>0&&ln(k,O,j),pt.length>0&&ln(pt,O,j),Tt.length>0&&ln(Tt,O,j),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function Nn(E,O,j,J){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[J.id]===void 0&&(p.state.transmissionRenderTarget[J.id]=new ki(1,1,{generateMipmaps:!0,type:ft.has("EXT_color_buffer_half_float")||ft.has("EXT_color_buffer_float")?Mr:Zn,minFilter:li,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace}));const pt=p.state.transmissionRenderTarget[J.id],Tt=J.viewport||P;pt.setSize(Tt.z*v.transmissionResolutionScale,Tt.w*v.transmissionResolutionScale);const Pt=v.getRenderTarget();v.setRenderTarget(pt),v.getClearColor(X),q=v.getClearAlpha(),q<1&&v.setClearColor(16777215,.5),v.clear(),dt&&lt.render(j);const Ft=v.toneMapping;v.toneMapping=hi;const Xt=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),p.setupLightsView(J),vt===!0&&Y.setGlobalState(v.clippingPlanes,J),ln(E,j,J),T.updateMultisampleRenderTarget(pt),T.updateRenderTargetMipmap(pt),ft.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let Bt=0,se=O.length;Bt<se;Bt++){const ce=O[Bt],Se=ce.object,ve=ce.geometry,re=ce.material,Ht=ce.group;if(re.side===De&&Se.layers.test(J.layers)){const Ie=re.side;re.side=Ve,re.needsUpdate=!0,cn(Se,j,J,ve,re,Ht),re.side=Ie,re.needsUpdate=!0,qt=!0}}qt===!0&&(T.updateMultisampleRenderTarget(pt),T.updateRenderTargetMipmap(pt))}v.setRenderTarget(Pt),v.setClearColor(X,q),Xt!==void 0&&(J.viewport=Xt),v.toneMapping=Ft}function ln(E,O,j){const J=O.isScene===!0?O.overrideMaterial:null;for(let k=0,pt=E.length;k<pt;k++){const Tt=E[k],Pt=Tt.object,Ft=Tt.geometry,Xt=J===null?Tt.material:J,qt=Tt.group;Pt.layers.test(j.layers)&&cn(Pt,O,j,Ft,Xt,qt)}}function cn(E,O,j,J,k,pt){E.onBeforeRender(v,O,j,J,k,pt),E.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),k.onBeforeRender(v,O,j,J,E,pt),k.transparent===!0&&k.side===De&&k.forceSinglePass===!1?(k.side=Ve,k.needsUpdate=!0,v.renderBufferDirect(j,O,J,k,E,pt),k.side=fi,k.needsUpdate=!0,v.renderBufferDirect(j,O,J,k,E,pt),k.side=De):v.renderBufferDirect(j,O,J,k,E,pt),E.onAfterRender(v,O,j,J,k,pt)}function Xe(E,O,j){O.isScene!==!0&&(O=Qt);const J=bt.get(E),k=p.state.lights,pt=p.state.shadowsArray,Tt=k.state.version,Pt=G.getParameters(E,k.state,pt,O,j),Ft=G.getProgramCacheKey(Pt);let Xt=J.programs;J.environment=E.isMeshStandardMaterial?O.environment:null,J.fog=O.fog,J.envMap=(E.isMeshStandardMaterial?B:S).get(E.envMap||J.environment),J.envMapRotation=J.environment!==null&&E.envMap===null?O.environmentRotation:E.envMapRotation,Xt===void 0&&(E.addEventListener("dispose",xt),Xt=new Map,J.programs=Xt);let qt=Xt.get(Ft);if(qt!==void 0){if(J.currentProgram===qt&&J.lightsStateVersion===Tt)return Kn(E,Pt),qt}else Pt.uniforms=G.getUniforms(E),E.onBeforeCompile(Pt,v),qt=G.acquireProgram(Pt,Ft),Xt.set(Ft,qt),J.uniforms=Pt.uniforms;const Bt=J.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Bt.clippingPlanes=Y.uniform),Kn(E,Pt),J.needsLights=Yo(E),J.lightsStateVersion=Tt,J.needsLights&&(Bt.ambientLightColor.value=k.state.ambient,Bt.lightProbe.value=k.state.probe,Bt.directionalLights.value=k.state.directional,Bt.directionalLightShadows.value=k.state.directionalShadow,Bt.spotLights.value=k.state.spot,Bt.spotLightShadows.value=k.state.spotShadow,Bt.rectAreaLights.value=k.state.rectArea,Bt.ltc_1.value=k.state.rectAreaLTC1,Bt.ltc_2.value=k.state.rectAreaLTC2,Bt.pointLights.value=k.state.point,Bt.pointLightShadows.value=k.state.pointShadow,Bt.hemisphereLights.value=k.state.hemi,Bt.directionalShadowMap.value=k.state.directionalShadowMap,Bt.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Bt.spotShadowMap.value=k.state.spotShadowMap,Bt.spotLightMatrix.value=k.state.spotLightMatrix,Bt.spotLightMap.value=k.state.spotLightMap,Bt.pointShadowMap.value=k.state.pointShadowMap,Bt.pointShadowMatrix.value=k.state.pointShadowMatrix),J.currentProgram=qt,J.uniformsList=null,qt}function Jn(E){if(E.uniformsList===null){const O=E.currentProgram.getUniforms();E.uniformsList=go.seqWithValue(O.seq,E.uniforms)}return E.uniformsList}function Kn(E,O){const j=bt.get(E);j.outputColorSpace=O.outputColorSpace,j.batching=O.batching,j.batchingColor=O.batchingColor,j.instancing=O.instancing,j.instancingColor=O.instancingColor,j.instancingMorph=O.instancingMorph,j.skinning=O.skinning,j.morphTargets=O.morphTargets,j.morphNormals=O.morphNormals,j.morphColors=O.morphColors,j.morphTargetsCount=O.morphTargetsCount,j.numClippingPlanes=O.numClippingPlanes,j.numIntersection=O.numClipIntersection,j.vertexAlphas=O.vertexAlphas,j.vertexTangents=O.vertexTangents,j.toneMapping=O.toneMapping}function xi(E,O,j,J,k){O.isScene!==!0&&(O=Qt),T.resetTextureUnits();const pt=O.fog,Tt=J.isMeshStandardMaterial?O.environment:null,Pt=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:Es,Ft=(J.isMeshStandardMaterial?B:S).get(J.envMap||Tt),Xt=J.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,qt=!!j.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Bt=!!j.morphAttributes.position,se=!!j.morphAttributes.normal,ce=!!j.morphAttributes.color;let Se=hi;J.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Se=v.toneMapping);const ve=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,re=ve!==void 0?ve.length:0,Ht=bt.get(J),Ie=p.state.lights;if(vt===!0&&(Lt===!0||E!==_)){const ke=E===_&&J.id===w;Y.setState(J,E,ke)}let he=!1;J.version===Ht.__version?(Ht.needsLights&&Ht.lightsStateVersion!==Ie.state.version||Ht.outputColorSpace!==Pt||k.isBatchedMesh&&Ht.batching===!1||!k.isBatchedMesh&&Ht.batching===!0||k.isBatchedMesh&&Ht.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&Ht.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&Ht.instancing===!1||!k.isInstancedMesh&&Ht.instancing===!0||k.isSkinnedMesh&&Ht.skinning===!1||!k.isSkinnedMesh&&Ht.skinning===!0||k.isInstancedMesh&&Ht.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ht.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ht.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ht.instancingMorph===!1&&k.morphTexture!==null||Ht.envMap!==Ft||J.fog===!0&&Ht.fog!==pt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==Y.numPlanes||Ht.numIntersection!==Y.numIntersection)||Ht.vertexAlphas!==Xt||Ht.vertexTangents!==qt||Ht.morphTargets!==Bt||Ht.morphNormals!==se||Ht.morphColors!==ce||Ht.toneMapping!==Se||Ht.morphTargetsCount!==re)&&(he=!0):(he=!0,Ht.__version=J.version);let Mn=Ht.currentProgram;he===!0&&(Mn=Xe(J,O,k));let Yi=!1,Qe=!1,Os=!1;const pe=Mn.getUniforms(),hn=Ht.uniforms;if(Mt.useProgram(Mn.program)&&(Yi=!0,Qe=!0,Os=!0),J.id!==w&&(w=J.id,Qe=!0),Yi||_!==E){Mt.buffers.depth.getReversed()?(_t.copy(E.projectionMatrix),ff(_t),pf(_t),pe.setValue(C,"projectionMatrix",_t)):pe.setValue(C,"projectionMatrix",E.projectionMatrix),pe.setValue(C,"viewMatrix",E.matrixWorldInverse);const qe=pe.map.cameraPosition;qe!==void 0&&qe.setValue(C,ee.setFromMatrixPosition(E.matrixWorld)),Ct.logarithmicDepthBuffer&&pe.setValue(C,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&pe.setValue(C,"isOrthographic",E.isOrthographicCamera===!0),_!==E&&(_=E,Qe=!0,Os=!0)}if(k.isSkinnedMesh){pe.setOptional(C,k,"bindMatrix"),pe.setOptional(C,k,"bindMatrixInverse");const ke=k.skeleton;ke&&(ke.boneTexture===null&&ke.computeBoneTexture(),pe.setValue(C,"boneTexture",ke.boneTexture,T))}k.isBatchedMesh&&(pe.setOptional(C,k,"batchingTexture"),pe.setValue(C,"batchingTexture",k._matricesTexture,T),pe.setOptional(C,k,"batchingIdTexture"),pe.setValue(C,"batchingIdTexture",k._indirectTexture,T),pe.setOptional(C,k,"batchingColorTexture"),k._colorsTexture!==null&&pe.setValue(C,"batchingColorTexture",k._colorsTexture,T));const un=j.morphAttributes;if((un.position!==void 0||un.normal!==void 0||un.color!==void 0)&&ut.update(k,j,Mn),(Qe||Ht.receiveShadow!==k.receiveShadow)&&(Ht.receiveShadow=k.receiveShadow,pe.setValue(C,"receiveShadow",k.receiveShadow)),J.isMeshGouraudMaterial&&J.envMap!==null&&(hn.envMap.value=Ft,hn.flipEnvMap.value=Ft.isCubeTexture&&Ft.isRenderTargetTexture===!1?-1:1),J.isMeshStandardMaterial&&J.envMap===null&&O.environment!==null&&(hn.envMapIntensity.value=O.environmentIntensity),Qe&&(pe.setValue(C,"toneMappingExposure",v.toneMappingExposure),Ht.needsLights&&Er(hn,Os),pt&&J.fog===!0&&W.refreshFogUniforms(hn,pt),W.refreshMaterialUniforms(hn,J,K,it,p.state.transmissionRenderTarget[E.id]),go.upload(C,Jn(Ht),hn,T)),J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(go.upload(C,Jn(Ht),hn,T),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&pe.setValue(C,"center",k.center),pe.setValue(C,"modelViewMatrix",k.modelViewMatrix),pe.setValue(C,"normalMatrix",k.normalMatrix),pe.setValue(C,"modelMatrix",k.matrixWorld),J.isShaderMaterial||J.isRawShaderMaterial){const ke=J.uniformsGroups;for(let qe=0,Zo=ke.length;qe<Zo;qe++){const vi=ke[qe];D.update(vi,Mn),D.bind(vi,Mn)}}return Mn}function Er(E,O){E.ambientLightColor.needsUpdate=O,E.lightProbe.needsUpdate=O,E.directionalLights.needsUpdate=O,E.directionalLightShadows.needsUpdate=O,E.pointLights.needsUpdate=O,E.pointLightShadows.needsUpdate=O,E.spotLights.needsUpdate=O,E.spotLightShadows.needsUpdate=O,E.rectAreaLights.needsUpdate=O,E.hemisphereLights.needsUpdate=O}function Yo(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(E,O,j){bt.get(E.texture).__webglTexture=O,bt.get(E.depthTexture).__webglTexture=j;const J=bt.get(E);J.__hasExternalTextures=!0,J.__autoAllocateDepthBuffer=j===void 0,J.__autoAllocateDepthBuffer||ft.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),J.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,O){const j=bt.get(E);j.__webglFramebuffer=O,j.__useDefaultFramebuffer=O===void 0};const vd=C.createFramebuffer();this.setRenderTarget=function(E,O=0,j=0){R=E,A=O,b=j;let J=!0,k=null,pt=!1,Tt=!1;if(E){const Ft=bt.get(E);if(Ft.__useDefaultFramebuffer!==void 0)Mt.bindFramebuffer(C.FRAMEBUFFER,null),J=!1;else if(Ft.__webglFramebuffer===void 0)T.setupRenderTarget(E);else if(Ft.__hasExternalTextures)T.rebindTextures(E,bt.get(E.texture).__webglTexture,bt.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Bt=E.depthTexture;if(Ft.__boundDepthTexture!==Bt){if(Bt!==null&&bt.has(Bt)&&(E.width!==Bt.image.width||E.height!==Bt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(E)}}const Xt=E.texture;(Xt.isData3DTexture||Xt.isDataArrayTexture||Xt.isCompressedArrayTexture)&&(Tt=!0);const qt=bt.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(qt[O])?k=qt[O][j]:k=qt[O],pt=!0):E.samples>0&&T.useMultisampledRTT(E)===!1?k=bt.get(E).__webglMultisampledFramebuffer:Array.isArray(qt)?k=qt[j]:k=qt,P.copy(E.viewport),z.copy(E.scissor),U=E.scissorTest}else P.copy(At).multiplyScalar(K).floor(),z.copy(Vt).multiplyScalar(K).floor(),U=Kt;if(j!==0&&(k=vd),Mt.bindFramebuffer(C.FRAMEBUFFER,k)&&J&&Mt.drawBuffers(E,k),Mt.viewport(P),Mt.scissor(z),Mt.setScissorTest(U),pt){const Ft=bt.get(E.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+O,Ft.__webglTexture,j)}else if(Tt){const Ft=bt.get(E.texture),Xt=O;C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ft.__webglTexture,j,Xt)}else if(E!==null&&j!==0){const Ft=bt.get(E.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,Ft.__webglTexture,j)}w=-1},this.readRenderTargetPixels=function(E,O,j,J,k,pt,Tt){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pt=bt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Tt!==void 0&&(Pt=Pt[Tt]),Pt){Mt.bindFramebuffer(C.FRAMEBUFFER,Pt);try{const Ft=E.texture,Xt=Ft.format,qt=Ft.type;if(!Ct.textureFormatReadable(Xt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ct.textureTypeReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=E.width-J&&j>=0&&j<=E.height-k&&C.readPixels(O,j,J,k,mt.convert(Xt),mt.convert(qt),pt)}finally{const Ft=R!==null?bt.get(R).__webglFramebuffer:null;Mt.bindFramebuffer(C.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(E,O,j,J,k,pt,Tt){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pt=bt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Tt!==void 0&&(Pt=Pt[Tt]),Pt){const Ft=E.texture,Xt=Ft.format,qt=Ft.type;if(!Ct.textureFormatReadable(Xt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ct.textureTypeReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=E.width-J&&j>=0&&j<=E.height-k){Mt.bindFramebuffer(C.FRAMEBUFFER,Pt);const Bt=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Bt),C.bufferData(C.PIXEL_PACK_BUFFER,pt.byteLength,C.STREAM_READ),C.readPixels(O,j,J,k,mt.convert(Xt),mt.convert(qt),0);const se=R!==null?bt.get(R).__webglFramebuffer:null;Mt.bindFramebuffer(C.FRAMEBUFFER,se);const ce=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await df(C,ce,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Bt),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,pt),C.deleteBuffer(Bt),C.deleteSync(ce),pt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,O=null,j=0){E.isTexture!==!0&&(Ti("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,E=arguments[1]);const J=Math.pow(2,-j),k=Math.floor(E.image.width*J),pt=Math.floor(E.image.height*J),Tt=O!==null?O.x:0,Pt=O!==null?O.y:0;T.setTexture2D(E,0),C.copyTexSubImage2D(C.TEXTURE_2D,j,0,0,Tt,Pt,k,pt),Mt.unbindTexture()};const _d=C.createFramebuffer(),Md=C.createFramebuffer();this.copyTextureToTexture=function(E,O,j=null,J=null,k=0,pt=null){E.isTexture!==!0&&(Ti("WebGLRenderer: copyTextureToTexture function signature has changed."),J=arguments[0]||null,E=arguments[1],O=arguments[2],pt=arguments[3]||0,j=null),pt===null&&(k!==0?(Ti("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),pt=k,k=0):pt=0);let Tt,Pt,Ft,Xt,qt,Bt,se,ce,Se;const ve=E.isCompressedTexture?E.mipmaps[pt]:E.image;if(j!==null)Tt=j.max.x-j.min.x,Pt=j.max.y-j.min.y,Ft=j.isBox3?j.max.z-j.min.z:1,Xt=j.min.x,qt=j.min.y,Bt=j.isBox3?j.min.z:0;else{const un=Math.pow(2,-k);Tt=Math.floor(ve.width*un),Pt=Math.floor(ve.height*un),E.isDataArrayTexture?Ft=ve.depth:E.isData3DTexture?Ft=Math.floor(ve.depth*un):Ft=1,Xt=0,qt=0,Bt=0}J!==null?(se=J.x,ce=J.y,Se=J.z):(se=0,ce=0,Se=0);const re=mt.convert(O.format),Ht=mt.convert(O.type);let Ie;O.isData3DTexture?(T.setTexture3D(O,0),Ie=C.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(T.setTexture2DArray(O,0),Ie=C.TEXTURE_2D_ARRAY):(T.setTexture2D(O,0),Ie=C.TEXTURE_2D),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,O.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,O.unpackAlignment);const he=C.getParameter(C.UNPACK_ROW_LENGTH),Mn=C.getParameter(C.UNPACK_IMAGE_HEIGHT),Yi=C.getParameter(C.UNPACK_SKIP_PIXELS),Qe=C.getParameter(C.UNPACK_SKIP_ROWS),Os=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,ve.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,ve.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Xt),C.pixelStorei(C.UNPACK_SKIP_ROWS,qt),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Bt);const pe=E.isDataArrayTexture||E.isData3DTexture,hn=O.isDataArrayTexture||O.isData3DTexture;if(E.isDepthTexture){const un=bt.get(E),ke=bt.get(O),qe=bt.get(un.__renderTarget),Zo=bt.get(ke.__renderTarget);Mt.bindFramebuffer(C.READ_FRAMEBUFFER,qe.__webglFramebuffer),Mt.bindFramebuffer(C.DRAW_FRAMEBUFFER,Zo.__webglFramebuffer);for(let vi=0;vi<Ft;vi++)pe&&(C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,bt.get(E).__webglTexture,k,Bt+vi),C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,bt.get(O).__webglTexture,pt,Se+vi)),C.blitFramebuffer(Xt,qt,Tt,Pt,se,ce,Tt,Pt,C.DEPTH_BUFFER_BIT,C.NEAREST);Mt.bindFramebuffer(C.READ_FRAMEBUFFER,null),Mt.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else if(k!==0||E.isRenderTargetTexture||bt.has(E)){const un=bt.get(E),ke=bt.get(O);Mt.bindFramebuffer(C.READ_FRAMEBUFFER,_d),Mt.bindFramebuffer(C.DRAW_FRAMEBUFFER,Md);for(let qe=0;qe<Ft;qe++)pe?C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,un.__webglTexture,k,Bt+qe):C.framebufferTexture2D(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,un.__webglTexture,k),hn?C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,ke.__webglTexture,pt,Se+qe):C.framebufferTexture2D(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,ke.__webglTexture,pt),k!==0?C.blitFramebuffer(Xt,qt,Tt,Pt,se,ce,Tt,Pt,C.COLOR_BUFFER_BIT,C.NEAREST):hn?C.copyTexSubImage3D(Ie,pt,se,ce,Se+qe,Xt,qt,Tt,Pt):C.copyTexSubImage2D(Ie,pt,se,ce,Xt,qt,Tt,Pt);Mt.bindFramebuffer(C.READ_FRAMEBUFFER,null),Mt.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else hn?E.isDataTexture||E.isData3DTexture?C.texSubImage3D(Ie,pt,se,ce,Se,Tt,Pt,Ft,re,Ht,ve.data):O.isCompressedArrayTexture?C.compressedTexSubImage3D(Ie,pt,se,ce,Se,Tt,Pt,Ft,re,ve.data):C.texSubImage3D(Ie,pt,se,ce,Se,Tt,Pt,Ft,re,Ht,ve):E.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,pt,se,ce,Tt,Pt,re,Ht,ve.data):E.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,pt,se,ce,ve.width,ve.height,re,ve.data):C.texSubImage2D(C.TEXTURE_2D,pt,se,ce,Tt,Pt,re,Ht,ve);C.pixelStorei(C.UNPACK_ROW_LENGTH,he),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Mn),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Yi),C.pixelStorei(C.UNPACK_SKIP_ROWS,Qe),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Os),pt===0&&O.generateMipmaps&&C.generateMipmap(Ie),Mt.unbindTexture()},this.copyTextureToTexture3D=function(E,O,j=null,J=null,k=0){return E.isTexture!==!0&&(Ti("WebGLRenderer: copyTextureToTexture3D function signature has changed."),j=arguments[0]||null,J=arguments[1]||null,E=arguments[2],O=arguments[3],k=arguments[4]||0),Ti('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,O,j,J,k)},this.initRenderTarget=function(E){bt.get(E).__webglFramebuffer===void 0&&T.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?T.setTextureCube(E,0):E.isData3DTexture?T.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?T.setTexture2DArray(E,0):T.setTexture2D(E,0),Mt.unbindTexture()},this.resetState=function(){A=0,b=0,R=null,Mt.reset(),kt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}}const vv=6378137,qn=Math.PI/180,_v=180/Math.PI,Kr=111320;class Mv{constructor(t=37.7749,e=-122.4194){this.setOrigin(t,e)}setOrigin(t,e){this.originLat=t,this.originLon=e,this.cosOriginLat=Math.cos(t*qn)}latLonToXZ(t,e){const n=(e-this.originLon)*Kr*this.cosOriginLat,s=-(t-this.originLat)*Kr;return{x:n,z:s}}xzToLatLon(t,e){const n=this.originLat-e/Kr,s=this.originLon+t/(Kr*this.cosOriginLat);return{lat:n,lon:s}}}function ju(i,t,e){const n=2**e,s=Math.floor((t+180)/360*n),r=i*qn,o=Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n);return{x:s,y:o,z:e}}function Il(i,t,e,n,s,r=4096){const o=2**e,a=(i+n/r)/o*360-180,l=Math.PI-2*Math.PI*(t+s/r)/o;return{lat:_v*Math.atan(.5*(Math.exp(l)-Math.exp(-l))),lon:a}}function Gn(i,t,e,n){const s=(e-i)*qn,r=(n-t)*qn,o=Math.sin(s/2)**2+Math.cos(i*qn)*Math.cos(e*qn)*Math.sin(r/2)**2;return 2*vv*Math.atan2(Math.sqrt(o),Math.sqrt(1-o))}function Da(i,t,e,n){const s=i*qn,r=e*qn,o=(n-t)*qn,a=Math.sin(o)*Math.cos(r),l=Math.cos(s)*Math.sin(r)-Math.sin(s)*Math.cos(r)*Math.cos(o);return Math.atan2(a,l)}function Qr(i,t){return Math.atan2(i,-t)}function Qs(i,t){let e=(t-i)%(Math.PI*2);return e>Math.PI&&(e-=Math.PI*2),e<-Math.PI&&(e+=Math.PI*2),e}function qh(i,t,e){return i+Qs(i,t)*e}function mi(i,t=!0){if(!Number.isFinite(i)||i<0)return"—";if(t){const e=i*3.28084;if(e<1e3)return`${Math.max(10,Math.round(e/10)*10)} ft`;const n=i/1609.344;return n<10?`${n.toFixed(1)} mi`:`${Math.round(n)} mi`}return i<1e3?`${Math.max(10,Math.round(i/10)*10)} m`:`${(i/1e3).toFixed(1)} km`}function zo(i){if(!Number.isFinite(i)||i<0)return"—";const t=Math.max(1,Math.round(i/60));if(t<60)return`${t} min`;const e=Math.floor(t/60),n=t%60;return`${e}h ${n}m`}const Ju={day:{id:"day",label:"Day",skyTop:11719925,skyHorizon:15397367,fogColor:15134196,fogNear:320,fogFar:980,groundColor:15395300,waterDeep:8043760,waterShallow:10803194,waterSkyReflect:14676223,parkColor:12968894,parkPathColor:15328732,treePalette:[6991197,5675346,8173666,4950615,8829544],treeHighlight:11852938,treeShadowTint:3104313,treeTrunk:7889490,sidewalkColor:16053231,curbColor:12764876,roadLocalAsphalt:14014686,roadMajorAsphalt:12896721,roadHighwayAsphalt:11975878,roadJunctionAsphalt:13028307,crosswalkColor:16382715,buildingBase:13949150,buildingTop:15790837,buildingRoof:16382715,buildingEdge:12239050,ambientColor:16777215,ambientIntensity:.8,hemiSky:16777215,hemiGround:13355458,hemiIntensity:.62,sunColor:16775920,sunIntensity:.98,sunPos:[210,270,150],routeFill:2981623,routeCasing:1201336,routeChevron:16777215,pinColor:15352629,pinInner:11736082,labelBg:"rgba(255, 255, 255, 0.94)",labelBorder:"rgba(60, 64, 67, 0.16)",labelText:"#2c3034",labelHighwayBg:"#fef6dd",labelHighwayBorder:"#e8a215",labelHighwayText:"#965500",isDark:!1},night:{id:"night",label:"Dark",skyTop:1120294,skyHorizon:1844790,fogColor:1844790,fogNear:280,fogFar:920,groundColor:1778221,waterDeep:1058885,waterShallow:1786475,waterSkyReflect:3892886,parkColor:1849388,parkPathColor:3094598,treePalette:[2909e3,2380862,3436623,2050617,3831890],treeHighlight:5807220,treeShadowTint:1190688,treeTrunk:4537141,sidewalkColor:3357772,curbColor:2238774,roadLocalAsphalt:3818324,roadMajorAsphalt:4345185,roadHighwayAsphalt:4937581,roadJunctionAsphalt:4213598,crosswalkColor:11187913,buildingBase:2437186,buildingTop:3688288,buildingRoof:4412270,buildingEdge:6058644,ambientColor:14412026,ambientIntensity:.78,hemiSky:9021654,hemiGround:1449774,hemiIntensity:.65,sunColor:12967167,sunIntensity:.88,sunPos:[-170,270,160],routeFill:5807615,routeCasing:1528491,routeChevron:16777215,pinColor:15883348,pinInner:10886167,labelBg:"rgba(28, 35, 48, 0.94)",labelBorder:"rgba(232, 234, 237, 0.2)",labelText:"#e8eaed",labelHighwayBg:"rgba(66, 51, 18, 0.94)",labelHighwayBorder:"rgba(242, 184, 75, 0.5)",labelHighwayText:"#fde293",isDark:!0}};function $h(i){const t=i.isDark,e=s=>"#"+s.toString(16).padStart(6,"0"),n=s=>{const a=document.createElement("canvas");a.width=256,a.height=512;const l=a.getContext("2d"),c=s==="highway"||s==="oneway"?i.roadHighwayAsphalt:s==="major"||s==="ramp"?i.roadMajorAsphalt:i.roadLocalAsphalt;l.fillStyle=e(c),l.fillRect(0,0,256,512);let h=s==="highway"?101:s==="oneway"?151:s==="major"?202:s==="ramp"?252:303;const u=()=>(h=h*16807%2147483647,(h-1)/2147483646);for(let y=0;y<3600;y++){const M=Math.floor(u()*256),v=Math.floor(u()*512);l.fillStyle=u()>.5?"rgba(255,255,255,0.045)":"rgba(0,0,0,0.045)",l.fillRect(M,v,2,2)}const d=l.createLinearGradient(0,0,18,0);d.addColorStop(0,t?"rgba(0,0,0,0.38)":"rgba(50,60,75,0.22)"),d.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=d,l.fillRect(0,0,18,512);const f=l.createLinearGradient(238,0,256,0);f.addColorStop(0,"rgba(0,0,0,0)"),f.addColorStop(1,t?"rgba(0,0,0,0.38)":"rgba(50,60,75,0.22)"),l.fillStyle=f,l.fillRect(238,0,18,512);const g=t?"rgba(226, 234, 246, 0.72)":"rgba(255, 255, 255, 0.92)",x=t?"rgba(210, 222, 238, 0.52)":"rgba(255, 255, 255, 0.78)",m=t?"rgba(235, 186, 72, 0.82)":"rgba(245, 179, 25, 0.95)";if(s==="highway"){l.fillStyle=g,l.fillRect(14,0,5,512),l.fillRect(237,0,5,512),l.fillStyle=m,l.fillRect(256/2-7,0,5,512),l.fillRect(256/2+2,0,5,512),l.fillStyle=g;for(let y=24;y<512;y+=128)l.fillRect(256*.27,y,4,58),l.fillRect(256*.73-4,y,4,58)}else if(s==="oneway"){l.fillStyle=m,l.fillRect(12,0,4.5,512),l.fillStyle=g,l.fillRect(240,0,4.5,512),l.fillStyle=x;for(let y=26;y<512;y+=128)l.fillRect(256*.35,y,3.5,56),l.fillRect(256*.65-3.5,y,3.5,56)}else if(s==="ramp"){l.fillStyle=x,l.fillRect(12,0,4,512),l.fillRect(240,0,4,512),l.fillStyle=t?"rgba(205, 218, 236, 0.34)":"rgba(255, 255, 255, 0.56)";for(let y=36;y<512;y+=128)l.fillRect(256/2-2,y,4,44)}else if(s==="major"){l.fillStyle=x,l.fillRect(10,0,4,512),l.fillRect(242,0,4,512),l.fillStyle=m,l.fillRect(256/2-5,0,3.5,512),l.fillRect(256/2+1.5,0,3.5,512),l.fillStyle=x;for(let y=32;y<512;y+=128)l.fillRect(256*.27,y,3,52),l.fillRect(256*.73-3,y,3,52)}else{l.fillStyle=t?"rgba(180, 195, 215, 0.34)":"rgba(255, 255, 255, 0.65)";for(let y=40;y<512;y+=128)l.fillRect(256/2-2,y,4,46)}const p=new Ui(a);return p.wrapS=In,p.wrapT=Mo,p.colorSpace=Ge,p.anisotropy=8,p};return{highway:n("highway"),oneway:n("oneway"),ramp:n("ramp"),major:n("major"),local:n("local")}}function yv(i){const t=new hr(2400,32,18),e=new Be({side:Ve,depthWrite:!1,uniforms:{uTopColor:{value:new Dt(i.skyTop)},uHorizonColor:{value:new Dt(i.skyHorizon)},uSunDir:{value:new F(...i.sunPos).normalize()},uIsDark:{value:i.isDark?1:0}},vertexShader:`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform float uIsDark;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        float t = smoothstep(0.0, 0.44, h);
        vec3 col = mix(uHorizonColor, uTopColor, t);

        // Directional atmospheric solar/lunar Mie horizon scattering
        float sunAlign = max(dot(d, normalize(uSunDir)), 0.0);
        float horizonBand = 1.0 - smoothstep(0.0, 0.36, h);
        vec3 glowCol = uIsDark > 0.5 ? vec3(0.32, 0.46, 0.72) : vec3(1.0, 0.94, 0.82);
        col += glowCol * pow(sunAlign, 4.0) * horizonBand * (uIsDark > 0.5 ? 0.22 : 0.28);
        col += glowCol * pow(sunAlign, 28.0) * (uIsDark > 0.5 ? 0.16 : 0.22);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}),n=new Yt(t,e);return n.renderOrder=-10,n}function Sv(i){return new Be({transparent:!1,depthWrite:!0,uniforms:{uBaseColor:{value:new Dt(i.buildingBase)},uTopColor:{value:new Dt(i.buildingTop)},uSkyColor:{value:new Dt(i.skyTop)},uSunDir:{value:new F(...i.sunPos).normalize()},uFogColor:{value:new Dt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar},uIsDark:{value:i.isDark?1:0},uOpacity:{value:1}},vertexShader:`
      attribute float aHeightRatio;
      attribute float aTint;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying float vTint;
      void main() {
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vHeightRatio = aHeightRatio;
        vTint = aTint;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform vec3 uBaseColor;
      uniform vec3 uTopColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform float uIsDark;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying float vTint;

      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        bool isPenthouse = vTint < 0.0;
        float tintVal = abs(vTint);
        float bSeed = floor(tintVal * 64.0 + 0.5);

        // Soft vertical gradient + strong base contact ambient occlusion
        float ao = smoothstep(0.0, 0.85, vHeightRatio);
        float baseAO = isPenthouse ? mix(0.90, 1.0, ao) : mix(0.82, 1.0, smoothstep(0.0, 3.0, vWorldPos.y));
        vec3 baseCol = mix(uBaseColor, uTopColor, ao);

        // Subtle architectural material archetype tinting (warm stone / crisp concrete / cool glass)
        vec3 warmTint = mix(vec3(0.95, 0.92, 0.87), vec3(0.27, 0.30, 0.38), uIsDark);
        vec3 coolGlass = mix(vec3(0.80, 0.88, 0.95), vec3(0.18, 0.26, 0.38), uIsDark);
        float isWarm = 1.0 - smoothstep(0.28, 0.40, tintVal);
        float isGlassTower = smoothstep(0.68, 0.78, tintVal);
        baseCol = mix(baseCol, baseCol * warmTint * (uIsDark > 0.5 ? 2.8 : 1.02), isWarm * 0.35);
        baseCol = mix(baseCol, coolGlass, isGlassTower * (uIsDark > 0.5 ? 0.25 : 0.22));
        baseCol *= (0.96 + tintVal * 0.08);

        // Crisp directional sunlight + gentle sky rim bounce
        float ndl = dot(N, L);
        float light = 0.72 + 0.36 * (ndl * 0.5 + 0.5);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

        // World-space architectural window grid (tangent coordinate along facade)
        float wallU = vWorldPos.x * abs(N.z) + vWorldPos.z * abs(N.x);
        float floorH = mix(3.4, 3.1, isGlassTower);
        float colW = mix(2.8, 2.2, isGlassTower);
        float fy = fract(vWorldPos.y / floorH);
        float fx = fract(wallU / colW);

        // Keep ground-floor lobby plinth, top cornice, and rooftop mechanical penthouses clean
        float abovePlinth = smoothstep(2.4, 3.0, vWorldPos.y);
        float belowRoof = 1.0 - smoothstep(0.91, 0.96, vHeightRatio);
        float winY = smoothstep(0.22, 0.28, fy) * (1.0 - smoothstep(0.76, 0.82, fy));
        float winX = isGlassTower > 0.5
          ? smoothstep(0.08, 0.14, fx) * (1.0 - smoothstep(0.86, 0.92, fx))
          : smoothstep(0.18, 0.24, fx) * (1.0 - smoothstep(0.76, 0.82, fx));
        float winMask = isPenthouse ? 0.0 : (winX * winY * abovePlinth * belowRoof);

        // Subtle parapet/floor spandrel band (or fine mechanical louver lines on penthouses)
        float spandrel = isPenthouse
          ? smoothstep(0.78, 0.92, fract(vWorldPos.y / 0.95)) * 0.06
          : smoothstep(0.90, 0.97, fy) * 0.055;
        vec3 col = baseCol * light * baseAO * (1.0 - spandrel);

        // Subtle lobby plinth darkening on ground floor
        float plinthMask = isPenthouse ? 0.0 : (1.0 - smoothstep(2.2, 2.8, vWorldPos.y));
        col *= (1.0 - plinthMask * 0.075);

        // Crisp, speckle-free window panes using exact quantized integer window IDs
        vec2 winId = vec2(floor(wallU / colW), floor(vWorldPos.y / floorH));
        float wHash = hash21(winId + vec2(bSeed * 1.37, bSeed * 2.91));
        float paneTone = hash21(winId + vec2(bSeed * 3.13 + 17.0, bSeed * 0.71));

        if (uIsDark < 0.5) {
          vec3 dayGlass = mix(vec3(0.55, 0.67, 0.79), uSkyColor, 0.36 + fresnel * 0.44);
          dayGlass *= (0.88 + 0.16 * (ndl * 0.5 + 0.5) + (wHash - 0.5) * 0.08);
          float glassStrength = mix(0.28, 0.50, isGlassTower);
          col = mix(col, dayGlass, winMask * glassStrength);
        } else {
          vec3 darkGlass = mix(vec3(0.08, 0.12, 0.19), uSkyColor * 0.72, 0.22 + fresnel * 0.38);
          float isLit = step(0.66, wHash);
          vec3 warmGlow = mix(vec3(0.98, 0.83, 0.52), vec3(0.84, 0.91, 1.0), step(0.85, paneTone));
          vec3 nightWin = mix(darkGlass, warmGlow * (0.52 + 0.26 * paneTone), isLit);
          col = mix(col, nightWin, winMask * mix(0.56, 0.76, isGlassTower));
        }

        // Gentle sky specular rim on glass towers
        col += uSkyColor * fresnel * isGlassTower * (uIsDark > 0.5 ? 0.14 : 0.12);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function wv(i){return new Be({transparent:!1,depthWrite:!0,uniforms:{uRoofColor:{value:new Dt(i.buildingRoof)},uFogColor:{value:new Dt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar},uIsDark:{value:i.isDark?1:0},uOpacity:{value:1}},vertexShader:`
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform vec3 uRoofColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform float uIsDark;
      uniform float uOpacity;
      varying vec3 vWorldPos;

      void main() {
        // Subtle architectural roof membrane grid + soft surface micro-variation
        vec2 g = abs(fract(vWorldPos.xz / 8.5) - 0.5);
        float seam = smoothstep(0.46, 0.495, max(g.x, g.y));
        float subtlePatch = sin(vWorldPos.x * 0.09) * cos(vWorldPos.z * 0.09) * 0.02;
        vec3 col = uRoofColor * (1.0 + subtlePatch - seam * (uIsDark > 0.5 ? 0.07 : 0.032));

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);
        gl_FragColor = vec4(col, uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function Ev(i){return new Be({uniforms:{uHighlight:{value:new Dt(i.treeHighlight)},uShadowTint:{value:new Dt(i.treeShadowTint)},uSunDir:{value:new F(...i.sunPos).normalize()},uFogColor:{value:new Dt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
      attribute float aOcc;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vInstColor;
      varying float vOcc;
      void main() {
        vOcc = aOcc;
        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vNormal = normalize(nMat * mat3(instanceMatrix) * normal);
          #ifdef USE_INSTANCING_COLOR
            vInstColor = instanceColor;
          #else
            vInstColor = vec3(0.42, 0.68, 0.38);
          #endif
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(nMat * normal);
          vInstColor = vec3(0.42, 0.68, 0.38);
        #endif
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform vec3 uHighlight;
      uniform vec3 uShadowTint;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vInstColor;
      varying float vOcc;

      void main() {
        vec3 n = normalize(vNormal);
        float sun = dot(n, normalize(uSunDir)) * 0.5 + 0.5;
        float up = clamp(n.y * 0.5 + 0.5, 0.0, 1.0);

        // Subtle organic foliage dapple texture in world space
        float leaf = sin(vWorldPos.x * 2.4 + vWorldPos.z * 1.9) * cos(vWorldPos.y * 2.8 - vWorldPos.z * 2.1);
        float dapple = leaf * 0.045;

        // Blend inner shaded boughs -> rich tree base hue -> warm sunlit leaf tips
        vec3 col = mix(uShadowTint, vInstColor, clamp(vOcc * 0.72 + up * 0.35, 0.0, 1.0));
        float rimSun = smoothstep(0.45, 0.95, sun * 0.65 + up * 0.35) * vOcc;
        col = mix(col, uHighlight, rimSun * 0.42);
        col *= (1.0 + dapple);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function bv(i){return new Be({uniforms:{uTime:{value:0},uDeep:{value:new Dt(i.waterDeep)},uShallow:{value:new Dt(i.waterShallow)},uReflect:{value:new Dt(i.waterSkyReflect)},uSunDir:{value:new F(...i.sunPos).normalize()},uFogColor:{value:new Dt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uReflect;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz * 0.048;
        float w1 = sin(p.x * 1.35 + uTime * 0.72) * cos(p.y * 1.18 - uTime * 0.52);
        float w2 = sin((p.x * 0.85 - p.y * 1.45) * 2.3 + uTime * 1.05) * 0.45;
        float w3 = cos((p.x + p.y) * 4.2 - uTime * 1.4) * 0.24;
        float micro = sin(vWorldPos.x * 0.65 + uTime * 1.8) * cos(vWorldPos.z * 0.72 - uTime * 1.5) * 0.14;
        float wave = w1 + w2 + w3 + micro;

        // Large-scale bathymetric coastal color variation
        float depthPatch = sin(vWorldPos.x * 0.0085 + 1.2) * cos(vWorldPos.z * 0.009 - 0.5) * 0.5 + 0.5;
        vec3 n = normalize(vec3(wave * 0.075, 1.0, (w1 - w2 + micro * 1.4) * 0.075));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);

        vec3 base = mix(uDeep, uShallow, clamp(0.24 + depthPatch * 0.28 + 0.14 * wave, 0.0, 1.0));
        vec3 col = mix(base, uReflect, clamp(fresnel * 0.48, 0.0, 0.52));

        // Crisp sunlit wave specular glints + broad water sheen
        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float specBroad = pow(max(dot(n, halfV), 0.0), 36.0);
        float specSparkle = pow(max(dot(n, halfV), 0.0), 180.0);
        col += uReflect * (specBroad * 0.22 + specSparkle * 0.65);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function Tv(i){return new Be({uniforms:{uParkColor:{value:new Dt(i.parkColor)},uFogColor:{value:new Dt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform vec3 uParkColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz;
        float meadow = sin(p.x * 0.055 + cos(p.y * 0.045)) * cos(p.y * 0.062 - p.x * 0.025);
        float mowStripe = sin((p.x + p.y) * 0.55) * 0.014;
        float grain = sin(p.x * 1.9 + p.y * 1.3) * cos(p.y * 2.1 - p.x * 1.7) * 0.018;
        vec3 col = uParkColor * (1.0 + meadow * 0.045 + mowStripe + grain);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function Av(i){return new Be({transparent:!0,depthWrite:!1,uniforms:{uEdgeColor:{value:new Dt(i.buildingEdge)},uFogColor:{value:new Dt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform vec3 uEdgeColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;
      void main() {
        float dist = length(cameraPosition - vWorldPos);
        float alpha = 1.0 - smoothstep(uFogNear * 0.45, uFogFar * 0.68, dist);
        if (alpha < 0.02) discard;
        vec3 col = mix(uEdgeColor, uFogColor, smoothstep(uFogNear * 0.4, uFogFar * 0.72, dist));
        gl_FragColor = vec4(col, alpha * 0.85);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function $n(i,t){this.x=i,this.y=t}$n.prototype={clone(){return new $n(this.x,this.y)},add(i){return this.clone()._add(i)},sub(i){return this.clone()._sub(i)},multByPoint(i){return this.clone()._multByPoint(i)},divByPoint(i){return this.clone()._divByPoint(i)},mult(i){return this.clone()._mult(i)},div(i){return this.clone()._div(i)},rotate(i){return this.clone()._rotate(i)},rotateAround(i,t){return this.clone()._rotateAround(i,t)},matMult(i){return this.clone()._matMult(i)},unit(){return this.clone()._unit()},perp(){return this.clone()._perp()},round(){return this.clone()._round()},mag(){return Math.sqrt(this.x*this.x+this.y*this.y)},equals(i){return this.x===i.x&&this.y===i.y},dist(i){return Math.sqrt(this.distSqr(i))},distSqr(i){const t=i.x-this.x,e=i.y-this.y;return t*t+e*e},angle(){return Math.atan2(this.y,this.x)},angleTo(i){return Math.atan2(this.y-i.y,this.x-i.x)},angleWith(i){return this.angleWithSep(i.x,i.y)},angleWithSep(i,t){return Math.atan2(this.x*t-this.y*i,this.x*i+this.y*t)},_matMult(i){const t=i[0]*this.x+i[1]*this.y,e=i[2]*this.x+i[3]*this.y;return this.x=t,this.y=e,this},_add(i){return this.x+=i.x,this.y+=i.y,this},_sub(i){return this.x-=i.x,this.y-=i.y,this},_mult(i){return this.x*=i,this.y*=i,this},_div(i){return this.x/=i,this.y/=i,this},_multByPoint(i){return this.x*=i.x,this.y*=i.y,this},_divByPoint(i){return this.x/=i.x,this.y/=i.y,this},_unit(){return this._div(this.mag()),this},_perp(){const i=this.y;return this.y=this.x,this.x=-i,this},_rotate(i){const t=Math.cos(i),e=Math.sin(i),n=t*this.x-e*this.y,s=e*this.x+t*this.y;return this.x=n,this.y=s,this},_rotateAround(i,t){const e=Math.cos(i),n=Math.sin(i),s=t.x+e*(this.x-t.x)-n*(this.y-t.y),r=t.y+n*(this.x-t.x)+e*(this.y-t.y);return this.x=s,this.y=r,this},_round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},constructor:$n};$n.convert=function(i){if(i instanceof $n)return i;if(Array.isArray(i))return new $n(+i[0],+i[1]);if(i.x!==void 0&&i.y!==void 0)return new $n(+i.x,+i.y);throw new Error("Expected [x, y] or {x, y} point format")};class Ku{constructor(t,e,n,s,r){for(this.properties=Object.create(null),this.extent=n,this.type=0,this.id=void 0,this._pbf=t,this._geometry=-1,this._keys=s,this._values=r;t.pos<e;){const o=t.readVarint();if(o===8)this.id=t.readVarint();else if(o===18){const a=t.readVarint()+t.pos;for(;t.pos<a;){const l=s[t.readVarint()],c=r[t.readVarint()];this.properties[l]=c}}else o===24?this.type=t.readVarint():(o===34&&(this._geometry=t.pos),t.skip(o))}}loadGeometry(){if(this._geometry<0)throw new Error("feature has no geometry");const t=this._pbf;t.pos=this._geometry;const e=t.readVarint()+t.pos,n=[];let s,r=1,o=0,a=0,l=0;for(;t.pos<e;){if(o<=0){const c=t.readVarint();if(r=c&7,o=c>>3,o===0)continue}if(o--,r===1)a+=t.readSVarint(),l+=t.readSVarint(),s&&n.push(s),s=[new $n(a,l)];else if(r===2)a+=t.readSVarint(),l+=t.readSVarint(),s&&s.push(new $n(a,l));else if(r===7)s&&s.push(s[0].clone());else throw new Error(`unknown command ${r}`)}return s&&n.push(s),n}bbox(){if(this._geometry<0)throw new Error("feature has no geometry");const t=this._pbf;t.pos=this._geometry;const e=t.readVarint()+t.pos;let n=1,s=0,r=0,o=0,a=1/0,l=-1/0,c=1/0,h=-1/0;for(;t.pos<e;){if(s<=0){const u=t.readVarint();if(n=u&7,s=u>>3,s===0)continue}if(s--,n===1||n===2)r+=t.readSVarint(),o+=t.readSVarint(),r<a&&(a=r),r>l&&(l=r),o<c&&(c=o),o>h&&(h=o);else if(n!==7)throw new Error(`unknown command ${n}`)}return[a,c,l,h]}toGeoJSON(t,e,n){const s=this.extent*Math.pow(2,n),r=this.extent*t,o=this.extent*e,a=this.loadGeometry();function l(d){return[(d.x+r)*360/s-180,360/Math.PI*Math.atan(Math.exp((1-(d.y+o)*2/s)*Math.PI))-90]}function c(d){return d.map(l)}let h;if(this.type===1){const d=[];for(const g of a)d.push(g[0]);const f=c(d);h=d.length===1?{type:"Point",coordinates:f[0]}:{type:"MultiPoint",coordinates:f}}else if(this.type===2){const d=a.map(c);h=d.length===1?{type:"LineString",coordinates:d[0]}:{type:"MultiLineString",coordinates:d}}else if(this.type===3){const d=Cv(a),f=[];for(const g of d)f.push(g.map(c));h=f.length===1?{type:"Polygon",coordinates:f[0]}:{type:"MultiPolygon",coordinates:f}}else throw new Error("unknown feature type");const u={type:"Feature",geometry:h,properties:this.properties};return this.id!=null&&(u.id=this.id),u}}Ku.types=["Unknown","Point","LineString","Polygon"];function Cv(i){const t=i.length;if(t<=1)return[i];const e=[];let n,s;for(let r=0;r<t;r++){const o=Rv(i[r]);o!==0&&(s===void 0&&(s=o<0),s===o<0?(n&&e.push(n),n=[i[r]]):n&&n.push(i[r]))}return n&&e.push(n),e}function Rv(i){let t=0;for(let e=0,n=i.length,s=n-1,r,o;e<n;s=e++)r=i[e],o=i[s],t+=(o.x-r.x)*(r.y+o.y);return t}class Pv{constructor(t,e){for(this.version=1,this.name="",this.extent=4096,this.length=0,this._pbf=t,this._keys=[],this._values=[],this._features=[],e===void 0&&(e=t.length);t.pos<e;){const n=t.readVarint();n===10?this.name=t.readString():n===18?(this._features.push(t.pos),t.skip(n)):n===26?this._keys.push(t.readString()):n===34?this._values.push(Lv(t)):n===40?this.extent=t.readVarint():n===120?this.version=t.readVarint():t.skip(n)}this.length=this._features.length}feature(t){if(t<0||t>=this._features.length)throw new Error("feature index out of bounds");this._pbf.pos=this._features[t];const e=this._pbf.readVarint()+this._pbf.pos;return new Ku(this._pbf,e,this.extent,this._keys,this._values)}}function Lv(i){let t=null;const e=i.readVarint()+i.pos;for(;i.pos<e;){const n=i.readVarint();t=n===10?i.readString():n===21?i.readFloat():n===25?i.readDouble():n===32?i.readVarint64():n===40?i.readVarint():n===48?i.readSVarint():n===56?i.readBoolean():(i.skip(n),null)}if(t==null)throw new Error("unknown feature value");return t}class Dv{constructor(t,e=t.length){const n=Object.create(null);for(;t.pos<e;){const s=t.readVarint();if(s===26){const r=new Pv(t,t.readVarint()+t.pos);r.length&&(n[r.name]=r)}else t.skip(s)}this.layers=n}}const Fl=65536*65536,Yh=1/Fl,Iv=12,Zh=typeof TextDecoder>"u"?null:new TextDecoder("utf-8"),Ia=0,to=1,$s=2,eo=5;class Fv{constructor(t=new Uint8Array(16)){this.buf=ArrayBuffer.isView(t)?t:new Uint8Array(t),this.dataView=new DataView(this.buf.buffer),this.pos=0,this.type=0,this.length=this.buf.length}readFields(t,e,n=this.length){for(;this.pos<n;){const s=this.readVarint(),r=s>>3,o=this.pos;this.type=s&7,t(r,e,this),this.pos===o&&this.skip(s)}return e}readMessage(t,e){return this.readFields(t,e,this.readVarint()+this.pos)}readFixed32(){const t=this.dataView.getUint32(this.pos,!0);return this.pos+=4,t}readSFixed32(){const t=this.dataView.getInt32(this.pos,!0);return this.pos+=4,t}readFixed64(){const t=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*Fl;return this.pos+=8,t}readSFixed64(){const t=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*Fl;return this.pos+=8,t}readFloat(){const t=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,t}readDouble(){const t=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,t}readVarint(t){const e=this.buf;let n,s;return s=e[this.pos++],n=s&127,s<128||(s=e[this.pos++],n|=(s&127)<<7,s<128)||(s=e[this.pos++],n|=(s&127)<<14,s<128)||(s=e[this.pos++],n|=(s&127)<<21,s<128)?n:(s=e[this.pos],n|=(s&15)<<28,Uv(n,t,this))}readVarint64(){return this.readVarint(!0)}readSVarint(){const t=this.readVarint();return t%2===1?(t+1)/-2:t/2}readBoolean(){return!!this.readVarint()}readString(){const t=this.readVarint()+this.pos,e=this.pos;return this.pos=t,t-e>=Iv&&Zh?Zh.decode(this.buf.subarray(e,t)):Yv(this.buf,e,t)}readBytes(){const t=this.readVarint()+this.pos,e=this.buf.subarray(this.pos,t);return this.pos=t,e}readPackedVarint(t=[],e){const n=this.readPackedEnd();for(;this.pos<n;)t.push(this.readVarint(e));return t}readPackedSVarint(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readSVarint());return t}readPackedBoolean(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readBoolean());return t}readPackedFloat(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readFloat());return t}readPackedDouble(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readDouble());return t}readPackedFixed32(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readFixed32());return t}readPackedSFixed32(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readSFixed32());return t}readPackedFixed64(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readFixed64());return t}readPackedSFixed64(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readSFixed64());return t}readPackedEnd(){return this.type===$s?this.readVarint()+this.pos:this.pos+1}skip(t){const e=t&7;if(e===Ia)for(;this.buf[this.pos++]>127;);else if(e===$s)this.pos=this.readVarint()+this.pos;else if(e===eo)this.pos+=4;else if(e===to)this.pos+=8;else throw new Error(`Unimplemented type: ${e}`)}writeTag(t,e){this.writeVarint(t<<3|e)}realloc(t){let e=this.length||16;for(;e<this.pos+t;)e*=2;if(e!==this.length){const n=new Uint8Array(e);n.set(this.buf),this.buf=n,this.dataView=new DataView(n.buffer),this.length=e}}finish(){return this.length=this.pos,this.pos=0,this.buf.subarray(0,this.length)}writeFixed32(t){this.realloc(4),this.dataView.setInt32(this.pos,t,!0),this.pos+=4}writeSFixed32(t){this.realloc(4),this.dataView.setInt32(this.pos,t,!0),this.pos+=4}writeFixed64(t){this.realloc(8),this.dataView.setInt32(this.pos,t&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(t*Yh),!0),this.pos+=8}writeSFixed64(t){this.realloc(8),this.dataView.setInt32(this.pos,t&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(t*Yh),!0),this.pos+=8}writeVarint(t){if(t=+t||0,t>268435455||t<0){Nv(t,this);return}this.realloc(4),this.buf[this.pos++]=t&127|(t>127?128:0),!(t<=127)&&(this.buf[this.pos++]=(t>>>=7)&127|(t>127?128:0),!(t<=127)&&(this.buf[this.pos++]=(t>>>=7)&127|(t>127?128:0),!(t<=127)&&(this.buf[this.pos++]=t>>>7&127)))}writeSVarint(t){this.writeVarint(t<0?-t*2-1:t*2)}writeBoolean(t){this.writeVarint(+t)}writeString(t){t=String(t),this.realloc(t.length*4),this.pos++;const e=this.pos;this.pos=Zv(this.buf,t,this.pos);const n=this.pos-e;n>=128&&jh(e,n,this),this.pos=e-1,this.writeVarint(n),this.pos+=n}writeFloat(t){this.realloc(4),this.dataView.setFloat32(this.pos,t,!0),this.pos+=4}writeDouble(t){this.realloc(8),this.dataView.setFloat64(this.pos,t,!0),this.pos+=8}writeBytes(t){const e=t.length;this.writeVarint(e),this.realloc(e);for(let n=0;n<e;n++)this.buf[this.pos++]=t[n]}writeRawMessage(t,e){this.pos++;const n=this.pos;t(e,this);const s=this.pos-n;s>=128&&jh(n,s,this),this.pos=n-1,this.writeVarint(s),this.pos+=s}writeMessage(t,e,n){this.writeTag(t,$s),this.writeRawMessage(e,n)}writePackedVarint(t,e){e.length&&this.writeMessage(t,Bv,e)}writePackedSVarint(t,e){e.length&&this.writeMessage(t,kv,e)}writePackedBoolean(t,e){e.length&&this.writeMessage(t,Vv,e)}writePackedFloat(t,e){e.length&&this.writeMessage(t,Hv,e)}writePackedDouble(t,e){e.length&&this.writeMessage(t,Gv,e)}writePackedFixed32(t,e){e.length&&this.writeMessage(t,Wv,e)}writePackedSFixed32(t,e){e.length&&this.writeMessage(t,Xv,e)}writePackedFixed64(t,e){e.length&&this.writeMessage(t,qv,e)}writePackedSFixed64(t,e){e.length&&this.writeMessage(t,$v,e)}writeBytesField(t,e){this.writeTag(t,$s),this.writeBytes(e)}writeFixed32Field(t,e){this.writeTag(t,eo),this.writeFixed32(e)}writeSFixed32Field(t,e){this.writeTag(t,eo),this.writeSFixed32(e)}writeFixed64Field(t,e){this.writeTag(t,to),this.writeFixed64(e)}writeSFixed64Field(t,e){this.writeTag(t,to),this.writeSFixed64(e)}writeVarintField(t,e){this.writeTag(t,Ia),this.writeVarint(e)}writeSVarintField(t,e){this.writeTag(t,Ia),this.writeSVarint(e)}writeStringField(t,e){this.writeTag(t,$s),this.writeString(e)}writeFloatField(t,e){this.writeTag(t,eo),this.writeFloat(e)}writeDoubleField(t,e){this.writeTag(t,to),this.writeDouble(e)}writeBooleanField(t,e){this.writeVarintField(t,+e)}}function Uv(i,t,e){const n=e.buf;let s,r;if(r=n[e.pos++],s=(r&112)>>4,r<128||(r=n[e.pos++],s|=(r&127)<<3,r<128)||(r=n[e.pos++],s|=(r&127)<<10,r<128)||(r=n[e.pos++],s|=(r&127)<<17,r<128)||(r=n[e.pos++],s|=(r&127)<<24,r<128)||(r=n[e.pos++],s|=(r&1)<<31,r<128))return hs(i,s,t);throw new Error("Expected varint not more than 10 bytes")}function hs(i,t,e){return e?t*4294967296+(i>>>0):(t>>>0)*4294967296+(i>>>0)}function Nv(i,t){let e,n;if(i>=0?(e=i%4294967296|0,n=i/4294967296|0):(e=~(-i%4294967296),n=~(-i/4294967296),e^4294967295?e=e+1|0:(e=0,n=n+1|0)),i>=18446744073709552e3||i<-18446744073709552e3)throw new Error("Given varint doesn't fit into 10 bytes");t.realloc(10),Ov(e,n,t),zv(n,t)}function Ov(i,t,e){e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos]=i&127}function zv(i,t){const e=(i&7)<<4;t.buf[t.pos++]|=e|((i>>>=3)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127)))))}function jh(i,t,e){const n=t<=16383?1:t<=2097151?2:t<=268435455?3:Math.floor(Math.log(t)/(Math.LN2*7));e.realloc(n);for(let s=e.pos-1;s>=i;s--)e.buf[s+n]=e.buf[s]}function Bv(i,t){for(let e=0;e<i.length;e++)t.writeVarint(i[e])}function kv(i,t){for(let e=0;e<i.length;e++)t.writeSVarint(i[e])}function Hv(i,t){for(let e=0;e<i.length;e++)t.writeFloat(i[e])}function Gv(i,t){for(let e=0;e<i.length;e++)t.writeDouble(i[e])}function Vv(i,t){for(let e=0;e<i.length;e++)t.writeBoolean(i[e])}function Wv(i,t){for(let e=0;e<i.length;e++)t.writeFixed32(i[e])}function Xv(i,t){for(let e=0;e<i.length;e++)t.writeSFixed32(i[e])}function qv(i,t){for(let e=0;e<i.length;e++)t.writeFixed64(i[e])}function $v(i,t){for(let e=0;e<i.length;e++)t.writeSFixed64(i[e])}function Yv(i,t,e){let n="",s=t;for(;s<e;){const r=i[s];let o=null,a=r>239?4:r>223?3:r>191?2:1;if(s+a>e)break;let l,c,h;a===1?r<128&&(o=r):a===2?(l=i[s+1],(l&192)===128&&(o=(r&31)<<6|l&63,o<=127&&(o=null))):a===3?(l=i[s+1],c=i[s+2],(l&192)===128&&(c&192)===128&&(o=(r&15)<<12|(l&63)<<6|c&63,(o<=2047||o>=55296&&o<=57343)&&(o=null))):a===4&&(l=i[s+1],c=i[s+2],h=i[s+3],(l&192)===128&&(c&192)===128&&(h&192)===128&&(o=(r&15)<<18|(l&63)<<12|(c&63)<<6|h&63,(o<=65535||o>=1114112)&&(o=null))),o===null?(o=65533,a=1):o>65535&&(o-=65536,n+=String.fromCharCode(o>>>10&1023|55296),o=56320|o&1023),n+=String.fromCharCode(o),s+=a}return n}function Zv(i,t,e){for(let n=0,s,r;n<t.length;n++){if(s=t.charCodeAt(n),s>55295&&s<57344)if(r)if(s<56320){i[e++]=239,i[e++]=191,i[e++]=189,r=s;continue}else s=r-55296<<10|s-56320|65536,r=null;else{s>56319||n+1===t.length?(i[e++]=239,i[e++]=191,i[e++]=189):r=s;continue}else r&&(i[e++]=239,i[e++]=191,i[e++]=189,r=null);s<128?i[e++]=s:(s<2048?i[e++]=s>>6|192:(s<65536?i[e++]=s>>12|224:(i[e++]=s>>18|240,i[e++]=s>>12&63|128),i[e++]=s>>6&63|128),i[e++]=s&63|128)}return e}const ur=new Set;let Ul=!1;function jv(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;ur.size&&ur.clear();let r=Qu(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a=0,l=0,c=0;if(n&&(r=e_(i,t,r,e)),i.length>80*e){a=i[0],l=i[1];let h=a,u=l;for(let d=e;d<s;d+=e){const f=i[d],g=i[d+1];f<a&&(a=f),g<l&&(l=g),f>h&&(h=f),g>u&&(u=g)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return Nl(r,o,a,l,c),o}function Qu(i,t,e,n,s){let r=null;if(s===p_(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=Qh(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=Qh(o/n|0,i[o],i[o+1],r);return r&&dr(r,r.next)&&(pr(r),r=r.next),r}function Gi(i,t=i){const e=t===i;let n=i,s;do s=!1,n!==n.next&&(ur.size===0||!ur.has(n))&&(dr(n,n.next)||Ee(n.prev,n,n.next)===0)?((e||n===t)&&(t=n.prev),Ul=!0,pr(n),n=n.prev,s=!0):(e||n!==t)&&(n=n.next,s=!e);while(s||n!==t);return t}function Nl(i,t,e,n,s){s&&l_(i,e,n,s);let r=i,o=!1;for(;i.prev!==i.next;){const a=i.prev,l=i.next;if(Ee(a,i,l)<0&&(s?Kv(i,e,n,s):Jv(i))){t.push(a.i,i.i,l.i),pr(i),i=l,r=l;continue}if(i=l,i===r){if(Ul=!1,i=Gi(i),Ul){r=i;continue}if(!o){i=Qv(i,t),r=i,o=!0;continue}t_(i,t,e,n,s);break}}}function Jv(i){const t=i.prev,e=i,n=i.next,s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,h=Math.min(s,r,o),u=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c);let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&!(s===g.x&&a===g.y)&&Ro(s,a,r,l,o,c,g.x,g.y)&&Ee(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Kv(i,t,e,n){const s=i.prev,r=i,o=i.next,a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,l,c),g=Math.min(h,u,d),x=Math.max(a,l,c),m=Math.max(h,u,d),p=kl(f,g,t,e,n),y=kl(x,m,t,e,n);let M=i.prevZ;for(;M&&M.z>=p;){if(M.x>=f&&M.x<=x&&M.y>=g&&M.y<=m&&M!==o&&!(a===M.x&&h===M.y)&&Ro(a,h,l,u,c,d,M.x,M.y)&&Ee(M.prev,M,M.next)>=0)return!1;M=M.prevZ}let v=i.nextZ;for(;v&&v.z<=y;){if(v.x>=f&&v.x<=x&&v.y>=g&&v.y<=m&&v!==o&&!(a===v.x&&h===v.y)&&Ro(a,h,l,u,c,d,v.x,v.y)&&Ee(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Qv(i,t){let e=i,n=!1;do{const s=e.prev,r=e.next.next;nd(s,e,e.next,r,!1)&&fr(s,r)&&fr(r,s)&&(t.push(s.i,e.i,r.i),pr(e),pr(e.next),e=i=r,n=!0),e=e.next}while(e!==i);return n?Gi(e):e}function t_(i,t,e,n,s){let r=i;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&u_(r,o)){let a=id(r,o);r=Gi(r,r.next),a=Gi(a,a.next),Nl(r,t,e,n,s),Nl(a,t,e,n,s);return}o=o.next}r=r.next}while(r!==i)}let Ol=!1;function e_(i,t,e,n){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=Qu(i,a,l,n,!1);c===c.next&&ur.add(c),s.push(h_(c))}s.sort(n_),s_(i.length/n,t.length),ed(e,e),Ol=!0;for(let r=0;r<s.length;r++)e=i_(s[r],e);return Ol=!1,Gi(e)}function n_(i,t){return i.x-t.x||i.y-t.y||(i.next.y-i.y)/(i.next.x-i.x)-(t.next.y-t.y)/(t.next.x-t.x)}function i_(i,t){const e=o_(i,t);if(!e)return t;const n=id(e,i),s=n.next;return ed(e,s.next),Gi(n,n.next),Gi(e,e.next)}const td=16;let _e=new Float64Array(0),Co=0;const zl=[],Bl=[];function s_(i,t){const e=Math.ceil((i+2*t)/td)+t+2;_e.length<e*4&&(_e=new Float64Array(e*4)),Co=0}function ed(i,t){let e=i;do{const n=Co++;zl[n]=e;let s=e.x,r=e.y,o=e.x,a=e.y,l=0;do{const h=e.next;e.z=n,h.x<s&&(s=h.x),h.x>o&&(o=h.x),h.y<r&&(r=h.y),h.y>a&&(a=h.y),e=h}while(++l<td&&e!==t);Bl[n]=e;const c=n*4;_e[c]=s,_e[c+1]=r,_e[c+2]=o,_e[c+3]=a}while(e!==t)}function r_(i,t){const e=i.z*4;t.x<_e[e]&&(_e[e]=t.x),t.y<_e[e+1]&&(_e[e+1]=t.y),t.x>_e[e+2]&&(_e[e+2]=t.x),t.y>_e[e+3]&&(_e[e+3]=t.y)}function Jh(i){let t=Bl[i];for(;t.prev.next!==t;)t=t.next;return Bl[i]=t,t}function Kh(i){let t=zl[i];for(;t.prev.next!==t;)t=t.next;return zl[i]=t,t}function o_(i,t){let e=t;const n=i.x,s=i.y;let r=-1/0,o;if(dr(i,e))return e;for(let d=0,f=0;d<Co;d++,f+=4){if(s<_e[f+1]||s>_e[f+3]||_e[f]>n||_e[f+2]<=r)continue;const g=Jh(d);e=Kh(d);do{if(e.prev.next===e){if(dr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const x=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(x<=n&&x>r&&(r=x,o=e.x<e.next.x?e:e.next,x===n))return o}}e=e.next}while(e!==g)}if(!o)return null;const a=o.x,l=o.y,c=Math.min(s,l),h=Math.max(s,l);let u=1/0;for(let d=0,f=0;d<Co;d++,f+=4){if(_e[f+2]<a||_e[f]>n||_e[f+3]<c||_e[f+1]>h)continue;const g=Jh(d);e=Kh(d);do{if(e.prev.next===e&&n>=e.x&&e.x>=a&&n!==e.x&&Ro(s<l?n:r,s,a,l,s<l?r:n,s,e.x,e.y)){const x=Math.abs(s-e.y)/(n-e.x);(fr(e,i)||e.y===s&&e.next.y===s&&e.next.x>n)&&(x<u||x===u&&(e.x>o.x||e.x===o.x&&a_(o,e)))&&(o=e,u=x)}e=e.next}while(e!==g)}return o}function a_(i,t){return Ee(i.prev,i,t.prev)<0&&Ee(t.next,i,i.next)<0}const nn=[];let us=[],bi=new Uint32Array(0),Ys=new Uint32Array(0);const Zs=new Uint32Array(256);function l_(i,t,e,n){let s=i,r=0;do s.z=kl(s.x,s.y,t,e,n),nn[r++]=s,s=s.next;while(s!==i);c_(r);let o=null;for(let a=0;a<r;a++){const l=nn[a];l.prevZ=o,o&&(o.nextZ=l),o=l}o.nextZ=null,nn.fill(null,0,r),us.fill(null,0,r)}function c_(i){if(i<=32){for(let t=1;t<i;t++){const e=nn[t],n=e.z;let s=t-1;for(;s>=0&&nn[s].z>n;)nn[s+1]=nn[s],s--;nn[s+1]=e}return}bi.length<i&&(bi=new Uint32Array(i),Ys=new Uint32Array(i),us=new Array(i));for(let t=0;t<i;t++)bi[t]=nn[t].z;no(i,nn,bi,us,Ys,0),no(i,us,Ys,nn,bi,8),no(i,nn,bi,us,Ys,16),no(i,us,Ys,nn,bi,24)}function no(i,t,e,n,s,r){Zs.fill(0);for(let a=0;a<i;a++)Zs[e[a]>>>r&255]++;let o=0;for(let a=0;a<256;a++){const l=Zs[a];Zs[a]=o,o+=l}for(let a=0;a<i;a++){const l=e[a],c=Zs[l>>>r&255]++;n[c]=t[a],s[c]=l}}function kl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function h_(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Ro(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function u_(i,t){const e=dr(i,t)&&Ee(i.prev,i,i.next)>0&&Ee(t.prev,t,t.next)>0;return i.next.i!==t.i&&(e||fr(i,t)&&fr(t,i)&&(Ee(i.prev,i,t.prev)!==0||Ee(i,t.prev,t)!==0))&&!d_(i,t)&&(e||f_(i,t))}function Ee(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function dr(i,t){return i.x===t.x&&i.y===t.y}function nd(i,t,e,n,s=!0){const r=Ee(i,t,e),o=Ee(i,t,n),a=Ee(e,n,i),l=Ee(e,n,t);return(r>0&&o<0||r<0&&o>0)&&(a>0&&l<0||a<0&&l>0)?!0:s?!!(r===0&&io(i,e,t)||o===0&&io(i,n,t)||a===0&&io(e,i,n)||l===0&&io(e,t,n)):!1}function io(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function d_(i,t){const e=Math.min(i.x,t.x),n=Math.max(i.x,t.x),s=Math.min(i.y,t.y),r=Math.max(i.y,t.y);let o=i;do{const a=o.next;if(o.x>n&&a.x>n||o.x<e&&a.x<e||o.y>r&&a.y>r||o.y<s&&a.y<s){o=a;continue}if(o.i!==i.i&&a.i!==i.i&&o.i!==t.i&&a.i!==t.i&&nd(o,a,i,t))return!0;o=a}while(o!==i);return!1}function fr(i,t){return Ee(i.prev,i,i.next)<0?Ee(i,t,i.next)>=0&&Ee(i,i.prev,t)>=0:Ee(i,t,i.prev)<0||Ee(i,i.next,t)<0}function f_(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do{const o=e.next;e.y>r!=o.y>r&&s<(o.x-e.x)*(r-e.y)/(o.y-e.y)+e.x&&(n=!n),e=o}while(e!==i);return n}function id(i,t){const e=Hl(i.i,i.x,i.y),n=Hl(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Qh(i,t,e,n){const s=Hl(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function pr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ),Ol&&r_(i.prev,i.next)}function Hl(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null}}function p_(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}function Ts(i){var l;let t=0;for(const c of i)t+=c.getAttribute("position").count;const e=new Float32Array(t*3),n=new Float32Array(t*3),s=!!((l=i[0])!=null&&l.getAttribute("aOcc")),r=s?new Float32Array(t):null;let o=0;for(const c of i){const h=c.getAttribute("position"),u=c.getAttribute("normal"),d=s?c.getAttribute("aOcc"):null;e.set(h.array,o*3),n.set(u.array,o*3),r&&d&&r.set(d.array,o),o+=h.count,c.dispose()}const a=new xe;return a.setAttribute("position",new Ne(e,3)),a.setAttribute("normal",new Ne(n,3)),r&&a.setAttribute("aOcc",new Ne(r,1)),a.computeBoundingSphere(),a}function En(i,t,e,n,s,r,o=2,a=0,l=4.2,c=2.6){let h=new Mc(1,o);h.index&&(h=h.toNonIndexed());const u=h.getAttribute("position"),d=new Float32Array(u.count);for(let f=0;f<u.count;f++){const g=u.getX(f),x=u.getY(f),m=u.getZ(f),p=Math.sin(g*3.7+a)*Math.cos(x*3.3-a)*Math.sin(m*3.5+a*.7),y=Math.cos(g*6.4-m*5.8+a)*.45,M=1+p*.14+y*.06,v=i+g*n*M,L=t+x*s*M,A=e+m*r*M;u.setXYZ(f,v,L,A);const b=Math.hypot(v,(L-l)*.9,A)/c,R=Math.max(0,Math.min(1,(L-(l-c))/(c*2)));d[f]=Math.max(.22,Math.min(1,b*.58+R*.48))}return h.computeVertexNormals(),h.setAttribute("aOcc",new Ne(d,1)),h}function Dn(i,t,e,n,s,r,o,a,l=7){const c=new F(i,t,e),h=new F(n,s,r),u=new F().subVectors(h,c),d=u.length();let f=new xn(a,o,d,l,1,!1);f.index&&(f=f.toNonIndexed());const g=new F().addVectors(c,h).multiplyScalar(.5),x=new Xi().setFromUnitVectors(new F(0,1,0),u.clone().normalize()),m=new ue().compose(g,x,new F(1,1,1));return f.applyMatrix4(m),f.computeVertexNormals(),f}function m_(){const i=[Dn(0,0,0,.06,1.3,.03,.34,.22,8),Dn(.06,1.25,.03,0,2.45,-.04,.22,.16,7),Dn(.02,2.1,0,1.05,3.35,.55,.13,.06,6),Dn(.02,2.2,0,-.95,3.4,.65,.12,.06,6),Dn(.02,2.25,0,-.1,3.55,-1,.12,.06,6)],t=[En(1.18,3.55,.65,1.38,1.12,1.28,2,1.1,4.1,2.55),En(-1.12,3.6,.72,1.32,1.08,1.3,2,2.7,4.1,2.55),En(-.08,3.7,-1.15,1.42,1.14,1.25,2,4.3,4.1,2.55),En(.55,4.55,-.42,1.35,1.15,1.32,2,5.9,4.1,2.55),En(-.62,4.5,.15,1.28,1.12,1.26,2,7.2,4.1,2.55),En(.05,5.25,-.05,1.26,1.05,1.22,2,8.8,4.1,2.55)];return{trunk:Ts(i),canopy:Ts(t)}}function g_(){const i=[Dn(0,0,0,0,2.4,0,.28,.15,7)],t=[En(0,2.45,0,1.55,1.05,1.55,2,1.4,4.2,2.6),En(.12,3.65,-.08,1.32,1.08,1.32,2,3.2,4.2,2.6),En(-.08,4.85,.08,1.02,1.04,1.02,2,5.1,4.2,2.6),En(0,5.9,0,.68,.92,.68,2,7.3,4.2,2.6)];return{trunk:Ts(i),canopy:Ts(t)}}function x_(){const i=[Dn(0,0,0,.14,1.9,.06,.34,.25,8),Dn(.14,1.85,.06,.32,3.8,.12,.25,.2,7),Dn(.32,3.75,.12,.44,5.5,.16,.2,.16,7),Dn(.44,5.45,.16,.48,6.85,.18,.16,.14,7)],t=.48,e=6.85,n=.18,s=[];s.push(En(t,e+.15,n,.55,.48,.55,1,.9,e+.2,2.2));const r=9;for(let o=0;o<r;o++){const a=o/r*Math.PI*2+o%2*.18,l=o%3===0,c=Math.cos(a),h=Math.sin(a),u=-h,d=c,f=l?2.15:2.65,g=l?1.15:.65,x=l?.35:-.55,m=4,p=[],y=[],M=[];for(let A=0;A<=m;A++){const b=A/m,R=b*f,w=Math.sin(b*Math.PI*.78)*g+b*b*x,_=Math.sin(Math.pow(b,.65)*Math.PI)*(l?.42:.48)+.05;M.push({x:t+c*R,y:e+w,z:n+h*R,hw:_,t:b})}const v=(A,b,R,w,_,P)=>{p.push(A[0],A[1],A[2],b[0],b[1],b[2],R[0],R[1],R[2]),y.push(w,_,P)};for(let A=0;A<m;A++){const b=M[A],R=M[A+1],w=[b.x,b.y+.12*(1-b.t*.6),b.z],_=[R.x,R.y+.12*(1-R.t*.6),R.z],P=[b.x+u*b.hw,b.y-.1,b.z+d*b.hw],z=[R.x+u*R.hw,R.y-.1,R.z+d*R.hw],U=[b.x-u*b.hw,b.y-.1,b.z-d*b.hw],X=[R.x-u*R.hw,R.y-.1,R.z-d*R.hw],q=.32+b.t*.65,V=.32+R.t*.65;v(w,P,z,q,q*.92,V*.92),v(w,z,_,q,V*.92,V),v(w,_,X,q,V,V*.92),v(w,X,U,q,V*.92,q*.92),v(w,z,P,q*.7,V*.7,q*.7),v(w,_,z,q*.7,V*.7,V*.7),v(w,X,_,q*.7,V*.7,V*.7),v(w,U,X,q*.7,q*.7,V*.7)}const L=new xe;L.setAttribute("position",new Zt(p,3)),L.setAttribute("aOcc",new Zt(y,1)),L.computeVertexNormals(),s.push(L)}return{trunk:Ts(i),canopy:Ts(s)}}const Fa=14,js=1,v_={motorway:{width:15.2,sidewalk:0,curb:1.6,tier:"highway",crosswalk:!1},trunk:{width:13.4,sidewalk:2.2,curb:1.2,tier:"highway",crosswalk:!0},primary:{width:11.4,sidewalk:3.4,curb:.9,tier:"major",crosswalk:!0},secondary:{width:9.8,sidewalk:3.2,curb:.85,tier:"major",crosswalk:!0},tertiary:{width:8.4,sidewalk:2.8,curb:.8,tier:"major",crosswalk:!0},minor:{width:6.6,sidewalk:2.4,curb:.7,tier:"local",crosswalk:!0},service:{width:4.5,sidewalk:1.4,curb:.5,tier:"local",crosswalk:!1},track:{width:3,sidewalk:0,curb:0,tier:"local",crosswalk:!1},path:{width:2,sidewalk:0,curb:0,tier:"local",crosswalk:!1}},__=new Set(["motorway","trunk","primary","secondary","tertiary","minor"]);function so(i,t){const e=Math.sin(i*12.9898+t*78.233)*43758.5453;return e-Math.floor(e)}function M_(i){let t=0;for(let e=0,n=i.length-1;e<i.length;n=e++)t+=(i[n].x-i[e].x)*(i[e].y+i[n].y);return t*.5}function Ua(i){const t=[];let e=null;for(const n of i){if(n.length<3)continue;const s=M_(n);s!==0&&(s>0||!e?(e={outer:n,holes:[]},t.push(e)):e.holes.push(n))}return t}function tu(i,t,e=2){if(i.length<4)return i;const n=r=>r.x<=3||r.x>=t-3||r.y<=3||r.y>=t-3;let s=i.slice();s.length>2&&s[0].x===s[s.length-1].x&&s[0].y===s[s.length-1].y&&s.pop();for(let r=0;r<e&&!(s.length>480);r++){const o=[],a=s.length;for(let l=0;l<a;l++){const c=s[l],h=s[(l+1)%a],u=n(c),d=n(h);if(u&&d)o.push(c);else{const f=h.x-c.x,g=h.y-c.y;Math.hypot(f,g)<12?o.push(c):(u?o.push(c):o.push({x:c.x*.75+h.x*.25,y:c.y*.75+h.y*.25}),d||o.push({x:c.x*.25+h.x*.75,y:c.y*.25+h.y*.75}))}}s=o}return s}class Pe{constructor(t=!1){this.pos=[],this.norm=[],this.uv=t?[]:null}addTri(t,e,n,s,r,o,a,l,c,h,u,d,f=null){this.pos.push(t,e,n,s,r,o,a,l,c),this.norm.push(h,u,d,h,u,d,h,u,d),this.uv&&(f?this.uv.push(...f):this.uv.push(0,0,1,0,1,1))}addQuad(t,e,n,s,r,o,a,l,c,h,u,d,f,g,x,m=null){m?(this.addTri(t,e,n,s,r,o,a,l,c,f,g,x,[m[0],m[1],m[2],m[3],m[4],m[5]]),this.addTri(t,e,n,a,l,c,h,u,d,f,g,x,[m[0],m[1],m[4],m[5],m[6],m[7]])):(this.addTri(t,e,n,s,r,o,a,l,c,f,g,x),this.addTri(t,e,n,a,l,c,h,u,d,f,g,x))}build(){if(this.pos.length===0)return null;const t=new xe;return t.setAttribute("position",new Zt(this.pos,3)),t.setAttribute("normal",new Zt(this.norm,3)),this.uv&&t.setAttribute("uv",new Zt(this.uv,2)),t.computeBoundingSphere(),t}}class y_{constructor(){this.pos=[],this.norm=[],this.heightRatio=[],this.tint=[]}addWallQuad(t,e,n,s,r,o,a,l,c,h){this.pos.push(t,e,n,s,a,o,s,r,o,t,e,n,t,a,n,s,a,o),this.norm.push(l,0,c,l,0,c,l,0,c,l,0,c,l,0,c,l,0,c),this.heightRatio.push(0,1,0,0,1,1),this.tint.push(h,h,h,h,h,h)}build(){if(this.pos.length===0)return null;const t=new xe;return t.setAttribute("position",new Zt(this.pos,3)),t.setAttribute("normal",new Zt(this.norm,3)),t.setAttribute("aHeightRatio",new Zt(this.heightRatio,1)),t.setAttribute("aTint",new Zt(this.tint,1)),t.computeBoundingSphere(),t}}function Js(i,t,e){const n=[],s=[];for(let o=0;o<t.length;o++){const a=t[o];o>0&&s.push(n.length/2);for(let l=0;l<a.length;l++)n.push(a[l].x,a[l].z)}const r=jv(n,s.length?s:void 0,2);for(let o=0;o<r.length;o+=3){const a=r[o]*2,l=r[o+1]*2,c=r[o+2]*2,h=n[a],u=n[a+1],d=n[l],f=n[l+1],g=n[c],x=n[c+1];(f-u)*(g-h)-(d-h)*(x-u)>=0?i.addTri(h,e,u,d,e,f,g,e,x,0,1,0):i.addTri(h,e,u,g,e,x,d,e,f,0,1,0)}}function Gl(i,t,e,n,s,r=10){for(let o=0;o<r;o++){const a=o/r*Math.PI*2,l=(o+1)/r*Math.PI*2;i.addTri(t,s,e,t+Math.cos(l)*n,s,e+Math.sin(l)*n,t+Math.cos(a)*n,s,e+Math.sin(a)*n,0,1,0)}}function eu(i,t=1){if(i.length<3)return i;const e=[i[0]];for(let o=1;o<i.length;o++){const a=e[e.length-1];Math.hypot(i[o].x-a.x,i[o].z-a.z)>.15&&e.push(i[o])}if(e.length<3)return e;const n=e.length>=4&&Math.hypot(e[0].x-e[e.length-1].x,e[0].z-e[e.length-1].z)<1.8;let s=n?e.slice(0,-1):e;const r=n?Math.max(2,t):t;for(let o=0;o<r&&!(s.length>96);o++){const a=[];if(n){const l=s.length;for(let c=0;c<l;c++){const h=s[c],u=s[(c+1)%l];a.push({x:h.x*.75+u.x*.25,z:h.z*.75+u.z*.25}),a.push({x:h.x*.25+u.x*.75,z:h.z*.25+u.z*.75})}}else{a.push(s[0]);for(let l=0;l<s.length-1;l++){const c=s[l],h=s[l+1];if(Math.hypot(h.x-c.x,h.z-c.z)<1.2){l>0&&a.push(c);continue}l>0&&a.push({x:c.x*.78+h.x*.22,z:c.z*.78+h.z*.22}),l<s.length-2&&a.push({x:c.x*.22+h.x*.78,z:c.z*.22+h.z*.78})}a.push(s[s.length-1])}s=a}return n&&s.push(s[0]),s}function Po(i,t){const e=i.length,n=[];for(let a=0;a<e-1;a++){const l=i[a+1].x-i[a].x,c=i[a+1].z-i[a].z,h=Math.hypot(l,c)||1;n.push({x:-c/h,z:l/h,len:h})}const s=e>=4&&Math.hypot(i[0].x-i[e-1].x,i[0].z-i[e-1].z)<.8,r=new Array(e),o=(a,l)=>{const c=a.x+l.x,h=a.z+l.z,u=Math.hypot(c,h);if(u<.15)return{x:l.x*t,z:l.z*t};const d=c/u,f=h/u,g=d*l.x+f*l.z,x=Math.min(1.38,1/Math.max(.58,g));return{x:d*t*x,z:f*t*x}};for(let a=0;a<e;a++)a===0?r[a]=s?o(n[n.length-1],n[0]):{x:n[0].x*t,z:n[0].z*t}:a===e-1?r[a]=s?r[0]:{x:n[n.length-1].x*t,z:n[n.length-1].z*t}:r[a]=o(n[a-1],n[a]);return{offsets:r,segN:n,isClosed:s}}function Ye(i,t,e,n,s=!0){if(t.length<2)return;const r=[t[0]];for(let c=1;c<t.length;c++){const h=r[r.length-1];Math.hypot(t[c].x-h.x,t[c].z-h.z)>.12&&r.push(t[c])}if(r.length<2)return;const o=e*.5,{offsets:a,isClosed:l}=Po(r,o);for(let c=0;c<r.length-1;c++){const h=r[c],u=r[c+1],d=a[c],f=a[c+1];i.addQuad(h.x+d.x,n,h.z+d.z,u.x+f.x,n,u.z+f.z,u.x-f.x,n,u.z-f.z,h.x-d.x,n,h.z-d.z,0,1,0)}if(s&&!l){Gl(i,r[0].x,r[0].z,o,n,8);const c=r[r.length-1];Gl(i,c.x,c.z,o,n,8)}}function ro(i,t,e,n){if(t.length<2)return;const s=[t[0]];for(let c=1;c<t.length;c++){const h=s[s.length-1];Math.hypot(t[c].x-h.x,t[c].z-h.z)>.12&&s.push(t[c])}if(s.length<2)return;const r=e*.5,{offsets:o,segN:a}=Po(s,r);let l=0;for(let c=0;c<s.length-1;c++){const h=s[c],u=s[c+1],d=o[c],f=o[c+1],g=l/18,x=(l+a[c].len)/18;l+=a[c].len,i.addQuad(h.x+d.x,n,h.z+d.z,u.x+f.x,n,u.z+f.z,u.x-f.x,n,u.z-f.z,h.x-d.x,n,h.z-d.z,0,1,0,[0,g,0,x,1,x,1,g])}}function S_(i,t,e,n){if(t.length<2)return;const s=[t[0]];for(let u=1;u<t.length;u++){const d=s[s.length-1];Math.hypot(t[u].x-d.x,t[u].z-d.z)>.12&&s.push(t[u])}if(s.length<2)return;const r=e*.5+.08,o=r+.5,a=n+.24,l=Math.max(.05,n-.12),{offsets:c}=Po(s,r),{offsets:h}=Po(s,o);for(let u=0;u<s.length-1;u++){const d=s[u],f=s[u+1];i.addQuad(d.x+h[u].x,a,d.z+h[u].z,f.x+h[u+1].x,a,f.z+h[u+1].z,f.x+c[u+1].x,a,f.z+c[u+1].z,d.x+c[u].x,a,d.z+c[u].z,0,1,0),i.addQuad(d.x-c[u].x,a,d.z-c[u].z,f.x-c[u+1].x,a,f.z-c[u+1].z,f.x-h[u+1].x,a,f.z-h[u+1].z,d.x-h[u].x,a,d.z-h[u].z,0,1,0);const g=f.x-d.x,x=f.z-d.z,m=Math.hypot(g,x)||1,p=-x/m,y=g/m;i.addQuad(d.x+h[u].x,l,d.z+h[u].z,d.x+h[u].x,a,d.z+h[u].z,f.x+h[u+1].x,a,f.z+h[u+1].z,f.x+h[u+1].x,l,f.z+h[u+1].z,p,0,y),i.addQuad(f.x-h[u+1].x,l,f.z-h[u+1].z,f.x-h[u+1].x,a,f.z-h[u+1].z,d.x-h[u].x,a,d.z-h[u].z,d.x-h[u].x,l,d.z-h[u].z,-p,0,-y)}}function w_(i,t,e,n,s,r,o,a,l){const c=-s,h=n,u=r*.8,d=r>=9.2?6:4,f=u/d*.54,g=2.6,x=t+n*o,m=e+s*o,p=(A,b,R,w)=>{const _=A-c*R-n*w,P=b-h*R-s*w,z=A+c*R-n*w,U=b+h*R-s*w,X=A+c*R+n*w,q=b+h*R+s*w,V=A-c*R+n*w,it=b-h*R+s*w;i.addQuad(_,l,P,z,l,U,X,l,q,V,l,it,0,1,0)};for(let A=0;A<d;A++){const R=((A+.5)/d-.5)*u;p(x+c*R,m+h*R,f*.5,g*.5)}const y=-r*.22,M=o+g*.5+1.15,v=t+n*M+c*y,L=e+s*M+h*y;if(p(v,L,r*.21,.26),r>=8.2&&a>=M+7.2){const A=M+4.4,b=t+n*A+c*y,R=e+s*A+h*y;p(b+n*.55,R+s*.55,.22,1.05);const w=b-n*1.55,_=R-s*1.55,P=b-n*.35,z=R-s*.35,U=.68;i.addTri(w,l,_,P+c*U,l,z+h*U,P-c*U,l,z-h*U,0,1,0)}}function E_(){const i=[],t=(a,l,c,h,u=0,d=0)=>{const f=a.index?a.toNonIndexed():a,g=new ue().compose(new F(l,c,h),new Xi().setFromEuler(new _n(u,0,d)),new F(1,1,1));f.applyMatrix4(g),f.computeVertexNormals(),i.push(f)};t(new xn(.08,.14,5.8,6),0,2.9,0),t(new xn(.22,.26,.45,6),0,.22,0),t(new xn(.06,.08,2.4,6),1.15,5.65,0,0,Math.PI/2),t(new pi(.65,.18,.32),2.15,5.56,0);let e=0;for(const a of i)e+=a.getAttribute("position").count;const n=new Float32Array(e*3),s=new Float32Array(e*3);let r=0;for(const a of i)n.set(a.getAttribute("position").array,r*3),s.set(a.getAttribute("normal").array,r*3),r+=a.getAttribute("position").count,a.dispose();const o=new xe;return o.setAttribute("position",new Ne(n,3)),o.setAttribute("normal",new Ne(s,3)),o.computeBoundingSphere(),o}function b_(i,t,e,n,s,r,o,a){const l=e-i,c=n-t,h=o-s,u=a-r,d=l*u-c*h;if(Math.abs(d)<1e-4)return null;const f=s-i,g=r-t,x=(f*u-g*h)/d,m=(f*c-g*l)/d;return x<.01||x>.99||m<.01||m>.99?null:{x:i+x*l,z:t+x*c,t:x,u:m}}class T_{constructor(t,e,n,s){this.scene=t,this.projection=e,this.theme=n,this.onStatus=s||(()=>{}),this.group=new Fe,this.scene.add(this.group),this.tileTemplate="https://tiles.openfreemap.org/planet/latest/{z}/{x}/{y}.pbf",this.tiles=new Map,this.pendingBuilds=[],this.lastCenterKey=null,this.offlineOnly=!1,this.satelliteMode=!1,this._cachedRoads=[],this._cachedLabels=[],this._roadsDirty=!0,this._createSharedMaterials(n),this._createGroundPlane(n),this._fetchTileJson()}async _fetchTileJson(){var t;try{const e=new AbortController,n=setTimeout(()=>e.abort(),3e3),s=await fetch("https://tiles.openfreemap.org/planet/latest",{signal:e.signal});if(clearTimeout(n),s.ok){const r=await s.json();(t=r==null?void 0:r.tiles)!=null&&t[0]&&(this.tileTemplate=r.tiles[0])}}catch{}}_createSharedMaterials(t){this.buildingWallMat=Sv(t),this.buildingRoofMat=wv(t),this.buildingEdgeMat=Av(t),this.treeCanopyMat=Ev(t),this.waterMat=bv(t),this.parkMat=Tv(t),this.roadTextures=$h(t);const e=m_(),n=g_(),s=x_(),r=new Pn(1,1);r.rotateX(-Math.PI/2),this.sharedTreeGeos={decTrunk:e.trunk,decCanopy:e.canopy,conTrunk:n.trunk,conCanopy:n.canopy,palmTrunk:s.trunk,palmCanopy:s.canopy,shadow:r,streetLamp:E_()};const o=document.createElement("canvas");o.width=64,o.height=64;const a=o.getContext("2d"),l=a.createRadialGradient(32,32,3,32,32,30);l.addColorStop(0,"rgba(15, 25, 20, 0.28)"),l.addColorStop(.55,"rgba(15, 25, 20, 0.12)"),l.addColorStop(1,"rgba(15, 25, 20, 0)"),a.fillStyle=l,a.fillRect(0,0,64,64);const c=document.createElement("canvas");c.width=128,c.height=128;const h=c.getContext("2d"),u=h.createRadialGradient(64,64,4,64,64,60);u.addColorStop(0,"rgba(255, 208, 122, 0.58)"),u.addColorStop(.45,"rgba(255, 184, 86, 0.24)"),u.addColorStop(1,"rgba(255, 160, 60, 0)"),h.fillStyle=u,h.fillRect(0,0,128,128),this.materials={ground:new ie({color:t.groundColor}),water:this.waterMat,waterShore:new ie({color:t.waterShallow,transparent:!0,opacity:.34}),seawall:new ie({color:t.isDark?3490132:14210508}),park:this.parkMat,parkPath:new ie({color:t.parkPathColor}),treeTrunk:new Ea({color:t.treeTrunk}),treeCanopy:this.treeCanopyMat,treeShadow:new ie({map:new Ui(o),transparent:!0,depthWrite:!1}),streetLamp:new Ea({color:t.isDark?6452108:7173762}),nightLampPool:new ie({map:new Ui(c),transparent:!0,depthWrite:!1,blending:Ga,visible:!!t.isDark}),sidewalk:new ie({color:t.sidewalkColor}),curb:new ie({color:t.curbColor}),roadLocal:new ie({map:this.roadTextures.local}),roadMajor:new ie({map:this.roadTextures.major}),roadHighway:new ie({map:this.roadTextures.highway}),roadOneway:new ie({map:this.roadTextures.oneway}),roadRamp:new ie({map:this.roadTextures.ramp}),roadJunction:new ie({color:t.roadJunctionAsphalt}),crosswalk:new ie({color:t.crosswalkColor}),bridgeParapet:new Ea({color:t.isDark?6056576:14277856}),bridgeShadow:new ie({color:t.isDark?330002:1977406,transparent:!0,opacity:t.isDark?.44:.22,depthWrite:!1}),buildingWall:this.buildingWallMat,buildingRoof:this.buildingRoofMat,buildingEdge:this.buildingEdgeMat,buildingShadow:new ie({color:t.isDark?330002:2504783,transparent:!0,opacity:t.isDark?.3:.145,depthWrite:!1,stencilWrite:!0,stencilRef:1,stencilFunc:ef,stencilZPass:tf})}}_createGroundPlane(t){const e=new Pn(5400,5400);e.rotateX(-Math.PI/2),this.groundMesh=new Yt(e,this.materials.ground),this.groundMesh.position.y=-.25,this.groundMesh.name="ground",this.scene.add(this.groundMesh)}setSatelliteMode(t){this.satelliteMode=!!t,this.groundMesh.visible=!this.satelliteMode,this.materials.water.visible=!this.satelliteMode,this.materials.waterShore.visible=!this.satelliteMode,this.materials.seawall.visible=!this.satelliteMode,this.materials.park.visible=!this.satelliteMode,this.materials.parkPath.visible=!this.satelliteMode,this.materials.sidewalk.visible=!this.satelliteMode,this.materials.curb.visible=!this.satelliteMode,this.materials.roadLocal.visible=!this.satelliteMode,this.materials.roadMajor.visible=!this.satelliteMode,this.materials.roadHighway.visible=!this.satelliteMode,this.materials.roadOneway.visible=!this.satelliteMode,this.materials.roadRamp.visible=!this.satelliteMode,this.materials.roadJunction.visible=!this.satelliteMode,this.materials.crosswalk.visible=!this.satelliteMode,this.materials.bridgeParapet.visible=!this.satelliteMode,this.materials.bridgeShadow.visible=!this.satelliteMode,this.materials.buildingShadow.visible=!this.satelliteMode,this.materials.nightLampPool.visible=!this.satelliteMode&&!!this.theme.isDark;const e=this.satelliteMode?.3:1;this.buildingWallMat.transparent=this.satelliteMode,this.buildingWallMat.uniforms.uOpacity.value=e,this.buildingRoofMat.transparent=this.satelliteMode,this.buildingRoofMat.uniforms.uOpacity.value=e,this.buildingWallMat.needsUpdate=!0,this.buildingRoofMat.needsUpdate=!0}applyTheme(t){this.theme=t,this.materials.ground.color.setHex(t.groundColor),this.materials.waterShore.color.setHex(t.waterShallow),this.materials.seawall.color.setHex(t.isDark?3490132:14210508),this.parkMat.uniforms.uParkColor.value.setHex(t.parkColor),this.parkMat.uniforms.uFogColor.value.setHex(t.fogColor),this.parkMat.uniforms.uFogNear.value=t.fogNear,this.parkMat.uniforms.uFogFar.value=t.fogFar,this.materials.parkPath.color.setHex(t.parkPathColor),this.materials.treeTrunk.color.setHex(t.treeTrunk),this.materials.streetLamp.color.setHex(t.isDark?6452108:7173762),this.materials.nightLampPool.visible=!this.satelliteMode&&!!t.isDark,this.materials.sidewalk.color.setHex(t.sidewalkColor),this.materials.curb.color.setHex(t.curbColor),this.materials.roadJunction.color.setHex(t.roadJunctionAsphalt),this.materials.crosswalk.color.setHex(t.crosswalkColor),this.materials.bridgeParapet.color.setHex(t.isDark?6056576:14277856),this.materials.bridgeShadow.color.setHex(t.isDark?330002:1977406),this.materials.bridgeShadow.opacity=t.isDark?.44:.22,this.buildingEdgeMat.uniforms.uEdgeColor.value.setHex(t.buildingEdge),this.buildingEdgeMat.uniforms.uFogColor.value.setHex(t.fogColor),this.buildingEdgeMat.uniforms.uFogNear.value=t.fogNear,this.buildingEdgeMat.uniforms.uFogFar.value=t.fogFar,this.materials.buildingShadow.color.setHex(t.isDark?330002:2504783),this.materials.buildingShadow.opacity=t.isDark?.3:.145,this.roadTextures&&(this.roadTextures.highway.dispose(),this.roadTextures.oneway.dispose(),this.roadTextures.ramp.dispose(),this.roadTextures.major.dispose(),this.roadTextures.local.dispose()),this.roadTextures=$h(t),this.materials.roadHighway.map=this.roadTextures.highway,this.materials.roadOneway.map=this.roadTextures.oneway,this.materials.roadRamp.map=this.roadTextures.ramp,this.materials.roadMajor.map=this.roadTextures.major,this.materials.roadLocal.map=this.roadTextures.local,this.materials.roadHighway.needsUpdate=!0,this.materials.roadOneway.needsUpdate=!0,this.materials.roadRamp.needsUpdate=!0,this.materials.roadMajor.needsUpdate=!0,this.materials.roadLocal.needsUpdate=!0;const e=this.buildingWallMat.uniforms;e.uBaseColor.value.setHex(t.buildingBase),e.uTopColor.value.setHex(t.buildingTop),e.uSkyColor.value.setHex(t.skyTop),e.uSunDir.value.set(...t.sunPos).normalize(),e.uFogColor.value.setHex(t.fogColor),e.uFogNear.value=t.fogNear,e.uFogFar.value=t.fogFar,e.uIsDark.value=t.isDark?1:0;const n=this.buildingRoofMat.uniforms;n.uRoofColor.value.setHex(t.buildingRoof),n.uFogColor.value.setHex(t.fogColor),n.uFogNear.value=t.fogNear,n.uFogFar.value=t.fogFar,n.uIsDark.value=t.isDark?1:0;const s=this.treeCanopyMat.uniforms;s.uHighlight.value.setHex(t.treeHighlight),s.uShadowTint.value.setHex(t.treeShadowTint),s.uSunDir.value.set(...t.sunPos).normalize(),s.uFogColor.value.setHex(t.fogColor),s.uFogNear.value=t.fogNear,s.uFogFar.value=t.fogFar;const r=t.treePalette.map(a=>new Dt(a));for(const a of this.tiles.values())if(a.treeInsts)for(const l of a.treeInsts){for(let c=0;c<l.count;c++)l.setColorAt(c,r[c%r.length]);l.instanceColor&&(l.instanceColor.needsUpdate=!0)}const o=this.waterMat.uniforms;o.uDeep.value.setHex(t.waterDeep),o.uShallow.value.setHex(t.waterShallow),o.uReflect.value.setHex(t.waterSkyReflect),o.uSunDir.value.set(...t.sunPos).normalize(),o.uFogColor.value.setHex(t.fogColor),o.uFogNear.value=t.fogNear,o.uFogFar.value=t.fogFar}setFogRange(t,e){this.parkMat.uniforms.uFogNear.value=t,this.parkMat.uniforms.uFogFar.value=e,this.buildingEdgeMat.uniforms.uFogNear.value=t,this.buildingEdgeMat.uniforms.uFogFar.value=e,this.buildingWallMat.uniforms.uFogNear.value=t,this.buildingWallMat.uniforms.uFogFar.value=e,this.buildingRoofMat.uniforms.uFogNear.value=t,this.buildingRoofMat.uniforms.uFogFar.value=e,this.treeCanopyMat.uniforms.uFogNear.value=t,this.treeCanopyMat.uniforms.uFogFar.value=e,this.waterMat.uniforms.uFogNear.value=t,this.waterMat.uniforms.uFogFar.value=e}update(t){this.waterMat.uniforms.uTime.value=t}updateAround(t,e,n,s){if(this.groundMesh.position.x=n,this.groundMesh.position.z=s,this.pendingBuilds.length>0){const l=this.pendingBuilds.shift();if(this.tiles.has(l.key)){const c=new Dv(new Fv(l.buf));this._buildTileGeometry(c,l.entry),this._roadsDirty=!0,this.onStatus({loadedTiles:this._countLoadedTiles()})}}const r=ju(t,e,Fa),o=`${r.z}/${r.x}/${r.y}`;if(o===this.lastCenterKey)return;this.lastCenterKey=o;const a=[];for(let l=-js;l<=js;l++)for(let c=-js;c<=js;c++)a.push([l,c,l*l+c*c]);a.sort((l,c)=>l[2]-c[2]);for(const[l,c]of a){const h=r.x+l,u=r.y+c,d=`${Fa}/${h}/${u}`;this.tiles.has(d)||this._loadTile(Fa,h,u,d)}for(const[l,c]of this.tiles.entries())Math.max(Math.abs(c.tx-r.x),Math.abs(c.ty-r.y))>js+1&&(this._disposeTile(c),this.tiles.delete(l),this._roadsDirty=!0)}reset(){for(const t of this.tiles.values())this._disposeTile(t);this.tiles.clear(),this.pendingBuilds=[],this.lastCenterKey=null,this._cachedRoads=[],this._cachedLabels=[],this._roadsDirty=!0}_disposeTile(t){t.abortController&&t.abortController.abort(),t.group&&(this.group.remove(t.group),t.group.traverse(e=>{e.geometry&&!e.userData.sharedGeo&&e.geometry.dispose()}))}getMinimapRoads(){if(this._roadsDirty){const t=[],e=[];for(const n of this.tiles.values()){if(n.roads)for(const s of n.roads)t.push(s);if(n.labels)for(const s of n.labels)e.push(s)}this._cachedRoads=t,this._cachedLabels=e,this._roadsDirty=!1}return this._cachedRoads}getStreetLabels(){return this._roadsDirty&&this.getMinimapRoads(),this._cachedLabels||[]}async _loadTile(t,e,n,s){const r=new AbortController,o={tx:e,ty:n,z:t,group:null,roads:[],labels:[],treeInsts:[],abortController:r};this.tiles.set(s,o);const a=t===14&&(e>=2620&&e<=2622&&n>=6330&&n<=6332||e===2624&&n===5713),l=`./offline/tiles/${t}/${e}/${n}.pbf`,c=this.tileTemplate.replace("{z}",String(t)).replace("{x}",String(e)).replace("{y}",String(n)),h=async(u,d)=>{const f=setTimeout(()=>r.abort(),d);try{const g=await fetch(u,{signal:r.signal});return clearTimeout(f),g.ok?await g.arrayBuffer():null}catch{return clearTimeout(f),null}};try{let u=null;if(this.offlineOnly||(u=await h(c,3500),!u&&a&&(this.offlineOnly=!0)),!u&&a){const d=await fetch(l);d.ok&&(u=await d.arrayBuffer())}if(!u||!this.tiles.has(s))return;this.pendingBuilds.push({key:s,buf:u,entry:o})}catch{}}_countLoadedTiles(){let t=0;for(const e of this.tiles.values())e.group&&t++;return t}_buildTileGeometry(t,e){const{tx:n,ty:s,z:r}=e,o=new Fe,a=new Pe,l=new Pe,c=new Pe,h=new Pe,u=new Pe,d=new Pe,f=new Pe,g=new Pe(!0),x=new Pe(!0),m=new Pe(!0),p=new Pe(!0),y=new Pe(!0),M=new Pe,v=new Pe,L=new Pe,A=new Pe,b=new y_,R=new Pe,w=new Pe,_=[],P=(I,G)=>{const{lat:W,lon:N}=Il(n,s,r,I.x,I.y,G);return this.projection.latLonToXZ(W,N)},z=[],U=t.layers.water;if(U)for(let I=0;I<U.length;I++){const G=U.feature(I);if(G.type===3)for(const W of Ua(G.loadGeometry())){const N=tu(W.outer,G.extent,2),tt=W.holes.map(ut=>tu(ut,G.extent,2)),Y=[N,...tt].map(ut=>ut.map(Z=>P(Z,G.extent)));Js(a,Y,-.14);const $=ut=>ut.x<=4||ut.x>=G.extent-4||ut.y<=4||ut.y>=G.extent-4,lt=[];for(let ut=0;ut<N.length;ut++){const Z=N[ut];if($(Z))lt.length>=2&&(Ye(l,lt,5.5,-.11),Ye(c,lt,1.9,-.045)),lt.length=0;else{const St=P(Z,G.extent);lt.push(St),ut%3===0&&z.length<180&&z.push(St)}}lt.length>=2&&(Ye(l,lt,5.5,-.11),Ye(c,lt,1.9,-.045))}}const X=(I,G,W=145)=>{const N=W*W;for(let tt=0;tt<z.length;tt++){const Y=z[tt].x-I,$=z[tt].z-G;if(Y*Y+$*$<N)return!0}return!1},q=t.layers.waterway;if(q)for(let I=0;I<q.length;I++){const G=q.feature(I);if(G.type===2)for(const W of G.loadGeometry())Ye(a,W.map(N=>P(N,G.extent)),6.5,-.12)}const V=[],it=280,K=(I,G,W)=>{let N=!1;for(let tt=0,Y=W.length-1;tt<W.length;Y=tt++){const $=W[tt].x,lt=W[tt].z,ut=W[Y].x,Z=W[Y].z;lt>G!=Z>G&&I<(ut-$)*(G-lt)/(Z-lt+1e-9)+$&&(N=!N)}return N},gt=(I,G)=>{if(I)for(let W=0;W<I.length;W++){const N=I.feature(W);if(N.type===3&&!(G&&!G.has(N.properties.class)))for(const tt of Ua(N.loadGeometry())){const Y=[tt.outer,...tt.holes].map($=>$.map(lt=>P(lt,N.extent)));if(Js(h,Y,.02),V.length<it&&Y[0].length>=3){const $=Y[0];let lt=1/0,ut=-1/0,Z=1/0,St=-1/0;for(const st of $)st.x<lt&&(lt=st.x),st.x>ut&&(ut=st.x),st.z<Z&&(Z=st.z),st.z>St&&(St=st.z);const mt=ut-lt,kt=St-Z;if(Math.min(mt,kt)>10){const st=mt*kt,H=Math.min(44,Math.max(5,Math.floor(st/160)));let Q=0;for(let ot=0;ot<H*10&&Q<H&&V.length<it;ot++){const rt=so(lt+ot*19.3,Z+ot*37.1),xt=so(Z+ot*23.7,lt+ot*41.9),Ot=lt+(.05+rt*.9)*mt,zt=Z+(.05+xt*.9)*kt;if(!K(Ot,zt,$))continue;let Wt=!1;for(const ae of V)if(Math.hypot(ae.x-Ot,ae.z-zt)<6){Wt=!0;break}if(Wt)continue;const Ut=X(Ot,zt,130)&&xt>.72?"palm":xt>.74?"conifer":"deciduous";V.push({x:Ot,z:zt,scale:Ut==="palm"?.92+rt*.32:1+rt*.62,seed:xt,species:Ut}),Q++}}}}}};gt(t.layers.park,null),gt(t.layers.landcover,new Set(["grass","wood","wetland"])),gt(t.layers.landuse,new Set(["park","cemetery","stadium","pitch","playground"]));const wt=t.layers.transportation,At=[],Vt=new Map,Kt=(I,G,W,N,tt,Y,$,lt)=>{if(tt<5.5)return;const ut=`${Math.round(I/4.5)},${Math.round(G/4.5)}`;let Z=Vt.get(ut);Z?(Y>Z.maxWidth&&(Z.maxWidth=Y),$>Z.y&&(Z.y=$)):(Z={x:I,z:G,maxWidth:Y,y:$,arms:[]},Vt.set(ut,Z)),Z.arms.push({dx:W,dz:N,width:Y,len:tt,crosswalk:lt})},et=[],vt=[];let Lt=0;if(wt)for(let I=0;I<wt.length;I++){const G=wt.feature(I);if(G.type!==2)continue;const W=G.properties.class,N=v_[W];if(!N||G.properties.brunnel==="tunnel")continue;const tt=Number(G.properties.layer)||0,Y=G.properties.brunnel==="bridge"||tt>=1,$=G.properties.ramp===1,lt=G.properties.oneway===1||G.properties.oneway===-1||$,ut=G.properties.foot==="no",Z=Y?tt>=2?.26:.16:0;for(const St of G.loadGeometry()){if(St.length<2)continue;const mt=St.map(xt=>P(xt,G.extent)),kt=Lt++;if(W==="path"||W==="track"){if(Y)continue;let xt=0;for(let Ot=0;Ot<mt.length-1;Ot++)xt+=Math.hypot(mt[Ot+1].x-mt[Ot].x,mt[Ot+1].z-mt[Ot].z);xt>=10&&Ye(u,eu(mt,1),N.width,.032);continue}let D=!1;if(lt&&mt.length>=3){let xt=0,Ot=0;for(let zt=0;zt<mt.length-1;zt++){const Wt=mt[zt+1].x-mt[zt].x,ne=mt[zt+1].z-mt[zt].z,Ut=Math.hypot(Wt,ne);if(Ot+=Ut,zt>0&&Ut>.5){const ae=mt[zt].x-mt[zt-1].x,le=mt[zt].z-mt[zt-1].z,fe=Math.hypot(ae,le);if(fe>.5){const Je=Math.max(-1,Math.min(1,(Wt*ae+ne*le)/(Ut*fe)));xt+=Math.acos(Je)}}}xt>.62&&Ot<160&&(D=!0)}const st=mt.length>=3?eu(mt,$||lt?2:1):mt;let H=N.width;$?H=W==="motorway"?7.2:6.6:lt&&(W==="motorway"?H=12.6:W==="trunk"?H=10.2:W==="primary"?H=8.4:W==="secondary"?H=7.6:W==="tertiary"&&(H=6.8));const Q=!Y&&!$&&!ut&&!D&&W!=="motorway"&&N.sidewalk>0;At.push({pts:st,tier:N.tier}),!Y&&!$&&!ut&&!D&&H>=8.2&&W!=="motorway"&&vt.push({pts:st,width:H,polyId:kt});let ot=.09+Z;if(N.tier==="highway"&&!$)ot=.21+Z,Q&&Ye(d,st,H+N.sidewalk*2,.04+Z),Ye(f,st,H+N.curb,.17+Z),ro(lt?p:m,st,H,ot);else if($)ot=.165+Z,Ye(f,st,H+.9,.13+Z),ro(y,st,H,ot);else if(N.tier==="major"){ot=.15+Z,Q&&Ye(d,st,H+N.sidewalk*2,.04+Z),Ye(f,st,H+N.curb,.11+Z);const xt=lt?H>=9.6?p:y:x;ro(xt,st,H,ot)}else ot=.09+Z,Q&&Ye(d,st,H+N.sidewalk*2,.036+Z),N.curb>0&&Ye(f,st,H+N.curb,.065+Z),ro(g,st,H,ot);Y&&W!=="service"&&(Ye(v,st,H+3.4,.228,!1),S_(M,st,H,ot));const rt=N.crosswalk&&!$&&!ut&&!D;if(!Y&&!$&&W!=="motorway"&&W!=="service")for(let xt=0;xt<mt.length-1;xt++){const Ot=mt[xt],zt=mt[xt+1],Wt=zt.x-Ot.x,ne=zt.z-Ot.z,Ut=Math.hypot(Wt,ne);if(Ut<3)continue;const ae=Wt/Ut,le=ne/Ut;Kt(Ot.x,Ot.z,ae,le,Ut,H,ot,rt),Kt(zt.x,zt.z,-ae,-le,Ut,H,ot,rt),et.push({ax:Ot.x,az:Ot.z,bx:zt.x,bz:zt.z,ux:ae,uz:le,len:Ut,width:H,y:ot,crosswalk:rt,polyId:kt})}}}e.roads=At;const _t=48,Nt=new Map;for(let I=0;I<et.length;I++){const G=et[I],W=Math.floor(Math.min(G.ax,G.bx)/_t),N=Math.floor(Math.max(G.ax,G.bx)/_t),tt=Math.floor(Math.min(G.az,G.bz)/_t),Y=Math.floor(Math.max(G.az,G.bz)/_t);for(let $=W;$<=N;$++)for(let lt=tt;lt<=Y;lt++){const ut=`${$},${lt}`;let Z=Nt.get(ut);Z||(Z=[],Nt.set(ut,Z)),Z.push(I)}}const ee=new Set;for(const I of Nt.values())for(let G=0;G<I.length;G++){const W=I[G],N=et[W];for(let tt=G+1;tt<I.length;tt++){const Y=I[tt],$=et[Y];if(N.polyId===$.polyId)continue;const lt=W<Y?W*65536+Y:Y*65536+W;if(ee.has(lt)||(ee.add(lt),Math.abs(N.ux*$.uz-N.uz*$.ux)<.36))continue;const Z=b_(N.ax,N.az,N.bx,N.bz,$.ax,$.az,$.bx,$.bz);if(!Z)continue;const St=Math.max(N.y,$.y),mt=(1-Z.t)*N.len,kt=Z.t*N.len,D=(1-Z.u)*$.len,st=Z.u*$.len;Kt(Z.x,Z.z,N.ux,N.uz,mt,N.width,St,N.crosswalk),Kt(Z.x,Z.z,-N.ux,-N.uz,kt,N.width,St,N.crosswalk),Kt(Z.x,Z.z,$.ux,$.uz,D,$.width,St,$.crosswalk),Kt(Z.x,Z.z,-$.ux,-$.uz,st,$.width,St,$.crosswalk)}}const Rt=[],Qt=[];for(const I of Vt.values()){if(I.arms.length<3)continue;const G=I.maxWidth*.6;Gl(L,I.x,I.z,G,I.y+.016,14),I.maxWidth>=8.4&&Qt.length<80&&Qt.push({x:I.x,z:I.z,y:I.y+.025,radius:I.maxWidth*2.5});const W=[];for(const N of I.arms){if(!N.crosswalk||N.len<G+4)continue;const tt=Math.atan2(N.dz,N.dx);let Y=!1;for(const $ of W){let lt=Math.abs(tt-$);if(lt>Math.PI&&(lt=Math.PI*2-lt),lt<.58){Y=!0;break}}if(!Y&&(W.push(tt),w_(A,I.x,I.z,N.dx,N.dz,N.width,G+1.5,N.len,I.y+.032),I.maxWidth>=9&&W.length<=2&&Rt.length<110)){const $=-N.dz,lt=N.dx,ut=I.x+N.dx*(G+1.1)-$*(N.width*.5+1.15),Z=I.z+N.dz*(G+1.1)-lt*(N.width*.5+1.15),St=Math.atan2(-(I.z-Z),I.x-ut);Rt.push({x:ut,z:Z,rotY:St})}}}const dt=[],ht=t.layers.building;if(ht)for(let I=0;I<ht.length;I++){const G=ht.feature(I);if(!(G.type!==3||G.properties.hide_3d))for(const W of Ua(G.loadGeometry())){const N=[W.outer,...W.holes].map(rt=>rt.map(xt=>P(xt,G.extent))),tt=N[0];if(tt.length<3)continue;let Y=1/0,$=-1/0,lt=1/0,ut=-1/0;for(const rt of tt)rt.x<Y&&(Y=rt.x),rt.x>$&&($=rt.x),rt.z<lt&&(lt=rt.z),rt.z>ut&&(ut=rt.z);dt.push([Y-1.5,$+1.5,lt-1.5,ut+1.5]);const Z=so(tt[0].x,tt[0].z),St=Number(G.properties.render_min_height)||0,mt=Number(G.properties.render_height),kt=mt>1?Math.min(4.2+Math.log1p(mt)*4.4,24):5.2+Z*4.8,D=Math.max(St+3,kt),st=Math.min(D*.5,11.5),H=-.78*st,Q=-.52*st,ot=.172;for(let rt=0;rt<N.length;rt++){const xt=N[rt];let Ot=0;for(let ne=0;ne<xt.length;ne++){const Ut=xt[ne],ae=xt[(ne+1)%xt.length];Ot+=Ut.x*ae.z-ae.x*Ut.z}const zt=rt===0,Wt=zt&&Ot<0||!zt&&Ot>0;for(let ne=0;ne<xt.length;ne++){const Ut=xt[ne],ae=xt[(ne+1)%xt.length],le=Wt?ae:Ut,fe=Wt?Ut:ae,Je=fe.x-le.x,Ke=fe.z-le.z,Nn=Math.hypot(Je,Ke);if(Nn<.25)continue;const ln=Ke/Nn,cn=-Je/Nn;if(b.addWallQuad(le.x,St,le.z,fe.x,St,fe.z,D,ln,cn,Z),zt){St<1&&ln*H+cn*Q>.01&&w.addQuad(le.x,ot,le.z,fe.x,ot,fe.z,fe.x+H,ot,fe.z+Q,le.x+H,ot,le.z+Q,0,1,0),_.push(le.x,D+.04,le.z,fe.x,D+.04,fe.z);const Xe=xt[(ne-1+xt.length)%xt.length],Jn=Ut.x-Xe.x,Kn=Ut.z-Xe.z,xi=Math.hypot(Jn,Kn);xi>.25&&((ae.x-Ut.x)*Jn+(ae.z-Ut.z)*Kn)/(Nn*xi)<.82&&_.push(Ut.x,St+.05,Ut.z,Ut.x,D+.04,Ut.z)}}}if(St<1){const rt=tt.map(xt=>({x:xt.x+H,z:xt.z+Q}));Js(w,[rt],ot)}if(Js(R,N,D),D>=9.2&&tt.length>=4&&N.length===1){let rt=1/0,xt=-1/0,Ot=1/0,zt=-1/0;for(const Ut of tt)Ut.x<rt&&(rt=Ut.x),Ut.x>xt&&(xt=Ut.x),Ut.z<Ot&&(Ot=Ut.z),Ut.z>zt&&(zt=Ut.z);const Wt=xt-rt,ne=zt-Ot;if(Wt>14&&ne>14){const Ut=(rt+xt)*.5,ae=(Ot+zt)*.5,le=Math.min(Wt*.22,8.5),fe=Math.min(ne*.22,8.5),Je=[{x:Ut-le,z:ae-fe},{x:Ut+le,z:ae-fe},{x:Ut+le,z:ae+fe},{x:Ut-le,z:ae+fe}];if(Je.every(Ke=>K(Ke.x,Ke.z,tt))){const Ke=D+2+Z*1.8,Nn=-Math.max(.08,Z*.92);for(let ln=0;ln<4;ln++){const cn=Je[ln],Xe=Je[(ln+1)%4],Jn=Xe.x-cn.x,Kn=Xe.z-cn.z,xi=Math.hypot(Jn,Kn),Er=Kn/xi,Yo=-Jn/xi;b.addWallQuad(cn.x,D,cn.z,Xe.x,D,Xe.z,Ke,Er,Yo,Nn),_.push(cn.x,Ke+.04,cn.z,Xe.x,Ke+.04,Xe.z)}Js(R,[Je],Ke)}}}}}const C=240;let It=0;const ft=Array.from(Vt.values()).filter(I=>I.arms.length>=3),Ct=(I,G)=>{for(let W=0;W<dt.length;W++){const N=dt[W];if(I>=N[0]&&I<=N[1]&&G>=N[2]&&G<=N[3])return!0}return!1},Mt=(I,G,W)=>{for(let N=0;N<et.length;N++){const tt=et[N];if(tt.polyId===W)continue;const Y=Math.max(0,Math.min(1,((I-tt.ax)*tt.ux+(G-tt.az)*tt.uz)/tt.len)),$=tt.ax+tt.ux*tt.len*Y,lt=tt.az+tt.uz*tt.len*Y,ut=tt.width*.5+1.3;if((I-$)*(I-$)+(G-lt)*(G-lt)<ut*ut)return!0}return!1};vt.sort((I,G)=>G.width-I.width);const Gt=25;for(let I=0;I<vt.length&&It<C;I++){const G=vt[I],W=G.width*.5+2.15;let N=12;for(let tt=0;tt<G.pts.length-1&&It<C;tt++){const Y=G.pts[tt],$=G.pts[tt+1],lt=$.x-Y.x,ut=$.z-Y.z,Z=Math.hypot(lt,ut);if(Z<.5)continue;const St=lt/Z,mt=ut/Z,kt=-mt,D=St;for(;N<=Z&&It<C;){const st=Y.x+St*N,H=Y.z+mt*N;for(const Q of[-1,1]){if(It>=C)break;const ot=st+kt*W*Q,rt=H+D*W*Q;let xt=!1;for(let Ut=0;Ut<ft.length;Ut++){const ae=ft[Ut].x-ot,le=ft[Ut].z-rt;if(ae*ae+le*le<13.5*13.5){xt=!0;break}}if(xt||Ct(ot,rt)||Mt(ot,rt,G.polyId))continue;let Ot=!1;for(let Ut=0;Ut<V.length;Ut++){const ae=V[Ut].x-ot,le=V[Ut].z-rt;if(ae*ae+le*le<11.5*11.5){Ot=!0;break}}if(Ot)continue;const zt=so(ot*1.3,rt*1.7),ne=X(ot,rt,145)?"palm":"deciduous";V.push({x:ot,z:rt,scale:ne==="palm"?.96+zt*.28:.68+zt*.22,seed:zt,species:ne}),It++}N+=Gt}N-=Z}}const bt=t.layers.transportation_name,T=[];if(bt){const I=new Set,G={motorway:6,trunk:5,primary:4,secondary:3,tertiary:2,minor:1};for(let W=0;W<bt.length;W++){const N=bt.feature(W);if(N.type!==2)continue;const tt=N.properties.class,Y=(N.properties.name||N.properties.name_en||"").trim();if(!Y||!__.has(tt))continue;const $=Y.replace(/\bStreet\b/g,"St").replace(/\bAvenue\b/g,"Ave").replace(/\bBoulevard\b/g,"Blvd").replace(/\bDrive\b/g,"Dr").replace(/\bRoad\b/g,"Rd");for(const lt of N.loadGeometry()){if(lt.length<2)continue;const ut=lt.map(kt=>P(kt,N.extent));let Z=65;for(let kt=0;kt<ut.length-1;kt++){const D=ut[kt],st=ut[kt+1],H=Math.hypot(st.x-D.x,st.z-D.z);if(!(H<1)){for(;Z<=H;){const Q=Z/H,ot=D.x+(st.x-D.x)*Q,rt=D.z+(st.z-D.z)*Q,xt=`${$}|${Math.round(ot/110)},${Math.round(rt/110)}`;I.has(xt)||(I.add(xt),T.push({name:$,x:ot,z:rt,priority:G[tt]||1,isHighway:tt==="motorway"||tt==="trunk"})),Z+=130}Z-=H}}const St=ut[Math.floor(ut.length/2)],mt=`${$}|${Math.round(St.x/110)},${Math.round(St.z/110)}`;I.has(mt)||(I.add(mt),T.push({name:$,x:St.x,z:St.z,priority:G[tt]||1,isHighway:tt==="motorway"||tt==="trunk"}))}}}const S=t.layers.poi;if(S){const I=new Set,G={park:"#1e8e3e",railway:"#1a73e8",bus:"#1a73e8",cafe:"#e37400",restaurant:"#e37400",hospital:"#d93025",museum:"#12b5cb",attraction:"#12b5cb",lodging:"#ea4335"};let W=0;for(let N=0;N<S.length&&W<18;N++){const tt=S.feature(N);if(tt.type!==1)continue;const Y=tt.properties.class||"",$=G[Y];if(!$||(Number(tt.properties.rank)||99)>5)continue;const ut=(tt.properties.name||tt.properties.name_en||"").trim();if(!ut||ut.length>26)continue;const Z=tt.loadGeometry();if(!Z.length||!Z[0].length)continue;const St=P(Z[0][0],tt.extent),mt=`${Math.round(St.x/160)},${Math.round(St.z/160)}`;I.has(mt)||(I.add(mt),T.push({name:ut,x:St.x,z:St.z,y:14,priority:2.5,isPoi:!0,poiColor:$}),W++)}}e.labels=T;const B=(I,G)=>{const W=I.build();if(!W)return null;const N=new Yt(W,G);return o.add(N),N};if(B(a,this.materials.water),B(l,this.materials.waterShore),B(c,this.materials.seawall),B(h,this.materials.park),B(u,this.materials.parkPath),V.length>0){const I=V.filter($=>$.species==="deciduous"||!$.species&&!$.isConifer),G=V.filter($=>$.species==="conifer"||$.isConifer),W=V.filter($=>$.species==="palm"),N=this.theme.treePalette.map($=>new Dt($)),tt=new ye,Y=($,lt,ut,Z=6.4)=>{if(!$.length)return;const St=new Xs(lt,this.materials.treeTrunk,$.length),mt=new Xs(ut,this.materials.treeCanopy,$.length),kt=new Xs(this.sharedTreeGeos.shadow,this.materials.treeShadow,$.length);St.userData.sharedGeo=!0,mt.userData.sharedGeo=!0,kt.userData.sharedGeo=!0;for(let D=0;D<$.length;D++){const{x:st,z:H,scale:Q,seed:ot}=$[D],rt=ot*Math.PI*2;tt.position.set(st,.048,H),tt.rotation.set(0,0,0),tt.scale.set(Z*Q,1,Z*Q),tt.updateMatrix(),kt.setMatrixAt(D,tt.matrix),tt.position.set(st,.04,H),tt.rotation.set(0,rt,0),tt.scale.set(Q,Q,Q),tt.updateMatrix(),St.setMatrixAt(D,tt.matrix),mt.setMatrixAt(D,tt.matrix),mt.setColorAt(D,N[D%N.length])}St.instanceMatrix.needsUpdate=!0,mt.instanceMatrix.needsUpdate=!0,kt.instanceMatrix.needsUpdate=!0,mt.instanceColor&&(mt.instanceColor.needsUpdate=!0),e.treeInsts.push(mt),o.add(kt,St,mt)};Y(I,this.sharedTreeGeos.decTrunk,this.sharedTreeGeos.decCanopy,6.4),Y(G,this.sharedTreeGeos.conTrunk,this.sharedTreeGeos.conCanopy,5.2),Y(W,this.sharedTreeGeos.palmTrunk,this.sharedTreeGeos.palmCanopy,5.6)}B(d,this.materials.sidewalk),B(f,this.materials.curb),B(g,this.materials.roadLocal),B(x,this.materials.roadMajor),B(m,this.materials.roadHighway),B(p,this.materials.roadOneway),B(y,this.materials.roadRamp),B(L,this.materials.roadJunction),B(A,this.materials.crosswalk);const nt=B(v,this.materials.bridgeShadow);if(nt&&(nt.renderOrder=2),B(M,this.materials.bridgeParapet),Rt.length>0){const I=new Xs(this.sharedTreeGeos.streetLamp,this.materials.streetLamp,Rt.length);I.userData.sharedGeo=!0;const G=new ye;for(let W=0;W<Rt.length;W++)G.position.set(Rt[W].x,.04,Rt[W].z),G.rotation.set(0,Rt[W].rotY,0),G.scale.set(1,1,1),G.updateMatrix(),I.setMatrixAt(W,G.matrix);I.instanceMatrix.needsUpdate=!0,o.add(I)}if(Qt.length>0){const I=new Xs(this.sharedTreeGeos.shadow,this.materials.nightLampPool,Qt.length);I.userData.sharedGeo=!0,I.renderOrder=4;const G=new ye;for(let W=0;W<Qt.length;W++){const N=Qt[W];G.position.set(N.x,N.y+.015,N.z),G.rotation.set(0,0,0),G.scale.set(N.radius,1,N.radius),G.updateMatrix(),I.setMatrixAt(W,G.matrix)}I.instanceMatrix.needsUpdate=!0,o.add(I)}const ct=B(w,this.materials.buildingShadow);if(ct&&(ct.renderOrder=3),B(b,this.materials.buildingWall),B(R,this.materials.buildingRoof),_.length>0){const I=new xe;I.setAttribute("position",new Zt(_,3));const G=new qf(I,this.materials.buildingEdge);o.add(G)}e.group=o,this.group.add(o)}}class A_{constructor(t){this.root=new Fe,this.puckGroup=new Fe,this.carGroup=new Fe,this.carChassis=new Fe,this.carGroup.add(this.carChassis),this.avatarMode="puck",this.wheels=[],this._buildPuck(),this._buildModernEv(),this.root.add(this.puckGroup),this.root.add(this.carGroup),this.carGroup.visible=!1,this.root.position.y=.52,t.add(this.root)}_buildPuck(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),n=e.createRadialGradient(64,64,18,64,64,62);n.addColorStop(0,"rgba(15, 23, 42, 0.34)"),n.addColorStop(.6,"rgba(15, 23, 42, 0.14)"),n.addColorStop(1,"rgba(15, 23, 42, 0)"),e.fillStyle=n,e.fillRect(0,0,128,128);const s=new Yt(new Pn(7.8,7.8),new ie({map:new Ui(t),transparent:!0,depthWrite:!1}));s.rotation.x=-Math.PI/2,s.position.y=.04,s.renderOrder=8,this.puckGroup.add(s);const r=document.createElement("canvas");r.width=128,r.height=128;const o=r.getContext("2d"),a=o.createRadialGradient(64,120,6,64,120,114);a.addColorStop(0,"rgba(66, 133, 244, 0.34)"),a.addColorStop(.6,"rgba(66, 133, 244, 0.10)"),a.addColorStop(1,"rgba(66, 133, 244, 0)"),o.fillStyle=a,o.beginPath(),o.moveTo(64,120),o.arc(64,120,114,-Math.PI*.72,-Math.PI*.28),o.closePath(),o.fill();const l=new Yt(new Pn(14,14),new ie({map:new Ui(r),transparent:!0,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.set(0,.06,-5.6),l.renderOrder=8,this.puckGroup.add(l);const c=new Oi(3.15,3.55,40);c.rotateX(-Math.PI/2);const h=new Yt(c,new ie({color:3900150,transparent:!0,opacity:.24,side:De,depthWrite:!1}));h.position.y=.08,h.renderOrder=8,this.puckGroup.add(h);const u=new xn(2.6,2.78,.44,40),d=new Pi({color:16777215,roughness:.16,metalness:.08,clearcoat:1,clearcoatRoughness:.1}),f=new Yt(u,d);f.position.y=.26,f.renderOrder=9,this.puckGroup.add(f);const g=new Oi(2.58,2.8,40);g.rotateX(-Math.PI/2);const x=new Yt(g,new ie({color:13358561,side:De}));x.position.y=.49,this.puckGroup.add(x);const m=new Ni;m.moveTo(0,1.85),m.lineTo(1.38,-1.25),m.lineTo(0,-.58),m.lineTo(-1.38,-1.25),m.closePath();const p=new vs(m,{depth:.26,bevelEnabled:!0,bevelThickness:.07,bevelSize:.06,bevelSegments:3});p.rotateX(-Math.PI/2);const y=new Pi({color:1733608,emissive:1733608,emissiveIntensity:.28,roughness:.16,metalness:.18,clearcoat:1,clearcoatRoughness:.08}),M=new Yt(p,y);M.position.set(0,.48,.22),M.renderOrder=10,this.puckGroup.add(M)}_buildModernEv(){const t=document.createElement("canvas");t.width=128,t.height=256;const e=t.getContext("2d"),n=e.createRadialGradient(64,128,12,64,128,60);n.addColorStop(0,"rgba(15, 23, 42, 0.45)"),n.addColorStop(.65,"rgba(15, 23, 42, 0.18)"),n.addColorStop(1,"rgba(15, 23, 42, 0)"),e.fillStyle=n,e.fillRect(0,0,128,256);const s=new Yt(new Pn(3.4,6.2),new ie({map:new Ui(t),transparent:!0,depthWrite:!1}));s.rotation.x=-Math.PI/2,s.position.y=.05,this.carGroup.add(s);const r=new Pi({color:16317180,roughness:.2,metalness:.12,clearcoat:.9,clearcoatRoughness:.1}),o=new Pi({color:1976635,roughness:.08,metalness:.5,clearcoat:1}),a=new Ao({color:3359061,roughness:.65}),l=new Ni;l.moveTo(-2.15,.28),l.lineTo(-2.05,.62),l.lineTo(-1.15,.84),l.lineTo(-.35,1.38),l.lineTo(.85,1.38),l.lineTo(1.75,.96),l.lineTo(2.15,.82),l.lineTo(2.15,.3),l.closePath();const c=new vs(l,{depth:1.76,bevelEnabled:!0,bevelThickness:.14,bevelSize:.1,bevelSegments:3});c.translate(0,0,-.88),c.rotateY(-Math.PI/2),this.carChassis.add(new Yt(c,r));const h=new Ni;h.moveTo(-1.02,.84),h.lineTo(-.3,1.39),h.lineTo(.82,1.39),h.lineTo(1.56,.98),h.closePath();const u=new vs(h,{depth:1.46,bevelEnabled:!0,bevelThickness:.08,bevelSize:.05,bevelSegments:2});u.translate(0,0,-.73),u.rotateY(-Math.PI/2),this.carChassis.add(new Yt(u,o));const d=new ie({color:16777215});for(const m of[-.68,.68]){const p=new Yt(new pi(.42,.08,.08),d);p.position.set(m,.62,-2.22),this.carChassis.add(p)}this.tailMat=new ie({color:15352629});const f=new Yt(new pi(1.72,.08,.08),this.tailMat);f.position.set(0,.78,2.24),this.carChassis.add(f);const g=new xn(.36,.36,.28,16);g.rotateZ(Math.PI/2);const x=[[-.95,.36,-1.25],[.95,.36,-1.25],[-.95,.36,1.25],[.95,.36,1.25]];for(const[m,p,y]of x){const M=new Yt(g,a);M.position.set(m,p,y),this.carGroup.add(M),this.wheels.push(M)}}setAvatarMode(t){this.avatarMode=t==="car"?"car":"puck",this.puckGroup.visible=this.avatarMode==="puck",this.carGroup.visible=this.avatarMode==="car"}update(t,e,n,s,r,o,a){if(this.root.position.x=t,this.root.position.z=e,this.root.rotation.y=-n,this.avatarMode==="car"){const l=s/.36*a;for(const h of this.wheels)h.rotation.x-=l;const c=r*Math.min(s/18,1)*.06;this.carChassis.rotation.z+=(c-this.carChassis.rotation.z)*Math.min(1,a*10),this.tailMat.color.setHex(o?16731458:14233637)}}}class C_{constructor(t,e){this.scene=t,this.theme=e,this.group=new Fe,this.scene.add(this.group),this.ribbonMat=new Be({transparent:!0,depthWrite:!1,side:De,uniforms:{uTime:{value:0},uProgressDist:{value:0},uFill:{value:new Dt(e.routeFill)},uCasing:{value:new Dt(e.routeCasing)},uChevron:{value:new Dt(e.routeChevron)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uProgressDist;
        uniform vec3 uFill;
        uniform vec3 uCasing;
        uniform vec3 uChevron;
        varying vec2 vUv;

        void main() {
          // Smoothly trim/fade out the route behind the navigation puck (vUv.y < uProgressDist)
          float behindFade = smoothstep(uProgressDist - 12.0, uProgressDist - 1.0, vUv.y);
          if (behindFade < 0.02) discard;

          float cx = abs(vUv.x - 0.5) * 2.0;

          // Subtle luminous center ridge + crisp outer navy casing + soft translucent outer edge glow
          float centerSheen = (1.0 - smoothstep(0.0, 0.52, cx)) * 0.14;
          vec3 fillCol = mix(uFill, vec3(1.0), centerSheen);
          float casingMask = smoothstep(0.68, 0.75, cx);
          vec3 col = mix(fillCol, uCasing, casingMask);

          // Crisp subtle white forward-pointing (^) directional chevrons every ~16m ahead of puck
          float aheadMask = smoothstep(uProgressDist - 1.0, uProgressDist + 4.0, vUv.y);
          float period = 16.0;
          float phase = fract((vUv.y / period) - (uTime * 0.45) + cx * 0.28);
          float chevron = smoothstep(0.0, 0.035, phase) * (1.0 - smoothstep(0.085, 0.12, phase));
          chevron *= (1.0 - smoothstep(0.42, 0.55, cx)) * aheadMask;

          col = mix(col, uChevron, chevron * 0.88);

          // Core ribbon (cx < 0.84) + soft atmospheric blue edge aura (cx in 0.84..1.0)
          float coreAlpha = 1.0 - smoothstep(0.80, 0.85, cx);
          float glowAlpha = (1.0 - smoothstep(0.78, 1.0, cx)) * 0.34;
          float alpha = max(coreAlpha * 0.96, glowAlpha) * behindFade;
          col = mix(uFill, col, clamp(coreAlpha + 0.25, 0.0, 1.0));

          gl_FragColor = vec4(col, alpha);
          #include <colorspace_fragment>
        }
      `}),this.ribbonMesh=null,this.jointMesh=null,this.turnMarkers=[],this.stopPins=[],this.candidatePins=[],this.pinGroup=null}applyTheme(t){this.theme=t,this.ribbonMat.uniforms.uFill.value.setHex(t.routeFill),this.ribbonMat.uniforms.uCasing.value.setHex(t.routeCasing),this.ribbonMat.uniforms.uChevron.value.setHex(t.routeChevron),this.jointMesh&&this.jointMesh.material.color.setHex(t.routeFill),this.pinGroup&&(this.pinGroup.userData.pinMat.color.setHex(t.pinColor),this.pinGroup.userData.dotMat.color.setHex(t.pinInner))}clearCandidatePins(){for(const t of this.candidatePins)this.group.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()});this.candidatePins=[]}setCandidatePins(t=[]){this.clearCandidatePins();for(const e of t){if(!Number.isFinite(e.x)||!Number.isFinite(e.z))continue;const n=this._createMiniPin(e.x,e.z,959977,.78);this.group.add(n),this.candidatePins.push(n)}}clear(){this.ribbonMesh&&(this.group.remove(this.ribbonMesh),this.ribbonMesh.geometry.dispose(),this.ribbonMesh=null),this.jointMesh&&(this.group.remove(this.jointMesh),this.jointMesh.geometry.dispose(),this.jointMesh.material.dispose(),this.jointMesh=null);for(const t of this.turnMarkers)this.group.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()});this.turnMarkers=[];for(const t of this.stopPins)this.group.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()});this.stopPins=[],this.clearCandidatePins(),this.pinGroup&&(this.group.remove(this.pinGroup),this.pinGroup.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose()}),this.pinGroup=null)}setRoute(t,e=[],n=[]){if(this.clear(),!t||t.length<2)return;this._buildRibbon(t),this._buildTurnArrows(e);for(const r of n)if(Number.isFinite(r.x)&&Number.isFinite(r.z)){const o=this._createMiniPin(r.x,r.z,16096779,.92);this.group.add(o),this.stopPins.push(o)}const s=t[t.length-1];this._buildGooglePin(s.x,s.z)}_createMiniPin(t,e,n,s=.85){const r=new Fe,o=new Pi({color:n,roughness:.22,metalness:.08,clearcoat:.9,clearcoatRoughness:.14}),a=new Ao({color:16777215,roughness:.3}),l=new Yt(new Oi(1.7*s,2.3*s,24),new ie({color:n,transparent:!0,opacity:.5,side:De,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.y=.45,r.add(l);const c=new Yt(new To(2.2*s,5.2*s,20),o);c.rotation.x=Math.PI,c.position.y=3.5*s,r.add(c);const h=new Yt(new hr(2.55*s,20,16),o);h.position.y=6.9*s,r.add(h);const u=new Yt(new xn(.95*s,.95*s,5.2*s,16),a);return u.rotation.x=Math.PI/2,u.position.y=6.9*s,r.add(u),r.position.set(t,0,e),r.renderOrder=8,r}_smoothRoutePoints(t){if(t.length<3)return t;let e=t;for(let n=0;n<2&&!(e.length>420);n++){const s=[e[0]];for(let r=0;r<e.length-1;r++){const o=e[r],a=e[r+1],l=Math.hypot(a.x-o.x,a.z-o.z);if(l>45||l<1.5){r>0&&s.push(o);continue}r>0&&s.push({x:o.x*.75+a.x*.25,z:o.z*.75+a.z*.25}),r<e.length-2&&s.push({x:o.x*.25+a.x*.75,z:o.z*.25+a.z*.75})}s.push(e[e.length-1]),e=s}return e}_buildRibbon(t){const e=this._smoothRoutePoints(t),n=3.05,s=.46,r=[],o=[],a=[];let l=0;const c=[];for(let m=0;m<e.length;m++){let p=0,y=0;if(m>0){const v=e[m].x-e[m-1].x,L=e[m].z-e[m-1].z,A=Math.hypot(v,L)||1;p+=v/A,y+=L/A}if(m<e.length-1){const v=e[m+1].x-e[m].x,L=e[m+1].z-e[m].z,A=Math.hypot(v,L)||1;p+=v/A,y+=L/A}const M=Math.hypot(p,y)||1;c.push({nx:-y/M,nz:p/M})}for(let m=0;m<e.length;m++){m>0&&(l+=Math.hypot(e[m].x-e[m-1].x,e[m].z-e[m-1].z));const{nx:p,nz:y}=c[m],M=e[m];if(r.push(M.x-p*n,s,M.z-y*n),r.push(M.x+p*n,s,M.z+y*n),o.push(0,l,1,l),m<e.length-1){const v=m*2;a.push(v,v+1,v+2,v+1,v+3,v+2)}}const h=new xe;h.setAttribute("position",new Zt(r,3)),h.setAttribute("uv",new Zt(o,2)),h.setIndex(a),this.ribbonMesh=new Yt(h,this.ribbonMat),this.ribbonMesh.renderOrder=6,this.group.add(this.ribbonMesh);const u=[],d=e[e.length-1],f=12,g=n*.78;for(let m=0;m<f;m++){const p=m/f*Math.PI*2,y=(m+1)/f*Math.PI*2;u.push(d.x,s-.01,d.z,d.x+Math.cos(y)*g,s-.01,d.z+Math.sin(y)*g,d.x+Math.cos(p)*g,s-.01,d.z+Math.sin(p)*g)}const x=new xe;x.setAttribute("position",new Zt(u,3)),this.jointMesh=new Yt(x,new ie({color:this.theme.routeFill,side:De})),this.jointMesh.renderOrder=5,this.group.add(this.jointMesh)}_buildTurnArrows(t){for(const e of t){if(e.type==="depart"||e.type==="arrive")continue;const n=new Fe,s=new ie({color:16777215,side:De}),r=new Yt(new vc(2.35,24),s);r.rotation.x=-Math.PI/2,r.position.y=.48,n.add(r);const o=new ie({color:this.theme.routeCasing,side:De}),a=new Yt(new Oi(2.3,2.7,24),o);a.rotation.x=-Math.PI/2,a.position.y=.485,n.add(a);const l=new Ni;l.moveTo(0,1.38),l.lineTo(1.08,-.85),l.lineTo(0,-.35),l.lineTo(-1.08,-.85),l.closePath();const c=new yc(l);c.rotateX(-Math.PI/2);const h=new Yt(c,new ie({color:this.theme.routeCasing,side:De}));h.position.y=.5;const u=Number.isFinite(e.bearingAfter)?-(e.bearingAfter*Math.PI)/180:0;h.rotation.y=u,n.add(h);const d=new Fe,f=new Ni;f.moveTo(0,1.75),f.lineTo(1.32,-1),f.lineTo(0,-.42),f.lineTo(-1.32,-1),f.closePath();const g=new vs(f,{depth:.3,bevelEnabled:!0,bevelThickness:.07,bevelSize:.06,bevelSegments:2});g.rotateX(-Math.PI/2);const x=new Pi({color:this.theme.routeFill,emissive:this.theme.routeFill,emissiveIntensity:.55,roughness:.18,metalness:.12,clearcoat:1,transparent:!0,opacity:.94}),m=new Yt(g,x);m.rotation.y=u,d.add(m),d.position.y=4.6,n.add(d);const p=new Yt(new xn(.11,.22,4.1,8),new ie({color:this.theme.routeFill,transparent:!0,opacity:.28,depthWrite:!1}));p.position.y=2.4,n.add(p),n.userData={beaconGroup:d},n.position.set(e.x,0,e.z),n.renderOrder=7,this.group.add(n),this.turnMarkers.push(n)}}_buildGooglePin(t,e){const n=new Fe,s=document.createElement("canvas");s.width=64,s.height=64;const r=s.getContext("2d"),o=r.createRadialGradient(32,32,4,32,32,30);o.addColorStop(0,"rgba(15, 23, 42, 0.38)"),o.addColorStop(1,"rgba(15, 23, 42, 0)"),r.fillStyle=o,r.fillRect(0,0,64,64);const a=new Yt(new Pn(7.5,7.5),new ie({map:new Ui(s),transparent:!0,depthWrite:!1}));a.rotation.x=-Math.PI/2,a.position.y=.42,n.add(a);const l=new ie({color:this.theme.pinColor,transparent:!0,opacity:.55,side:De,depthWrite:!1}),c=new Yt(new Oi(2.4,3.1,32),l);c.rotation.x=-Math.PI/2,c.position.y=.44,n.add(c);const h=new Fe,u=new Pi({color:this.theme.pinColor,roughness:.22,metalness:.08,clearcoat:.85,clearcoatRoughness:.14}),d=new Ao({color:this.theme.pinInner,roughness:.35}),f=new Yt(new To(2.8,6.4,24),u);f.rotation.x=Math.PI,f.position.y=4.2,h.add(f);const g=new Yt(new hr(3.15,24,18),u);g.position.y=8.4,h.add(g);const x=new Yt(new xn(1.15,1.15,6.45,20),d);x.rotation.x=Math.PI/2,x.position.y=8.4,h.add(x),n.add(h),n.position.set(t,0,e),n.userData={pinBody:h,pinMat:u,dotMat:d,pulseRing:c,pulseMat:l},this.group.add(n),this.pinGroup=n}update(t,e=0){var n;this.ribbonMat.uniforms.uTime.value=t,this.ribbonMat.uniforms.uProgressDist.value=e;for(let s=0;s<this.turnMarkers.length;s++){const r=(n=this.turnMarkers[s].userData)==null?void 0:n.beaconGroup;r&&(r.position.y=4.55+Math.sin(t*2.8+s*1.1)*.42)}if(this.pinGroup){const{pinBody:s,pulseRing:r,pulseMat:o}=this.pinGroup.userData;if(s.position.y=Math.sin(t*2.4)*.65,s.rotation.y=t*.9,r&&o){const a=t*.55%1,l=1+a*2.4;r.scale.set(l,l,1),o.opacity=(1-a)*.5}}}}function R_(i){const t=i.maneuver||{},e=t.type||"continue",n=(t.modifier||"").replace(/_/g," "),s=i.name&&i.name.trim()?i.name.trim():"",r=s?` onto ${s}`:"";switch(e){case"depart":return s?`Head ${n||"forward"} on ${s}`:"Start route";case"arrive":return"Arrive at destination";case"turn":case"end of road":case"new name":case"continue":return n==="uturn"?`Make a U-turn${r}`:n==="straight"?`Continue straight${r}`:`Turn ${n||"ahead"}${r}`;case"merge":return`Merge ${n}${r}`.trim();case"on ramp":return`Take ramp ${n}${r}`.trim();case"off ramp":return`Exit ${n}${r}`.trim();case"fork":return`Keep ${n||"straight"}${r}`;case"roundabout":case"rotary":return`Enter roundabout${t.exit?`, exit ${t.exit}`:""}${r}`;default:return`${n?`Go ${n}`:"Continue"}${r}`}}class P_{constructor(t){this.projection=t,this.lat=37.7897,this.lon=-122.4014,this.x=0,this.z=0,this.heading=0,this.speedMps=0,this.steer=0,this.braking=!1,this.driveMode="auto",this.simSpeedMult=1.5,this.voiceEnabled=!1,this.gpsWatchId=null,this.gpsTarget=null,this.hasRealGps=!1,this.route=null,this.isNavigating=!1,this.routeProgressDist=0,this.activeStepIdx=0,this.arrived=!1,this.lastSpokenStep=-1,this.keys={up:!1,down:!1,left:!1,right:!1,brake:!1}}setPosition(t,e,n=0,s=!0){this.lat=t,this.lon=e,s&&this.projection.setOrigin(t,e);const r=this.projection.latLonToXZ(t,e);this.x=r.x,this.z=r.z,this.heading=n,this.speedMps=0,this.steer=0,this.braking=!1,this.gpsTarget=null}locateOnce(){return new Promise((t,e)=>{if(!navigator.geolocation){e(new Error("Geolocation not supported in this browser"));return}navigator.geolocation.getCurrentPosition(n=>{this.hasRealGps=!0,t({lat:n.coords.latitude,lon:n.coords.longitude,heading:Number.isFinite(n.coords.heading)?n.coords.heading*Math.PI/180:null,speedMps:Number.isFinite(n.coords.speed)?n.coords.speed:0,accuracy:n.coords.accuracy})},n=>e(n),{enableHighAccuracy:!0,timeout:9e3,maximumAge:5e3})})}startGpsWatch(t,e){if(this.stopGpsWatch(),!navigator.geolocation){e==null||e(new Error("Geolocation unavailable"));return}this.gpsWatchId=navigator.geolocation.watchPosition(n=>{this.hasRealGps=!0;const s={lat:n.coords.latitude,lon:n.coords.longitude,heading:Number.isFinite(n.coords.heading)?n.coords.heading*Math.PI/180:null,speedMps:Number.isFinite(n.coords.speed)?Math.max(0,n.coords.speed):0,accuracy:n.coords.accuracy},r=this.ingestGpsFix(s);t==null||t(s,r)},n=>e==null?void 0:e(n),{enableHighAccuracy:!0,maximumAge:1e3,timeout:1e4})}stopGpsWatch(){this.gpsWatchId!==null&&navigator.geolocation&&(navigator.geolocation.clearWatch(this.gpsWatchId),this.gpsWatchId=null)}ingestGpsFix({lat:t,lon:e,heading:n=null,speedMps:s=0,accuracy:r=10}){const o=this.lat,a=this.lon,l=Gn(o,a,t,e);if(l>2500)return this.setPosition(t,e,n??this.heading,!0),{jumped:!0};const c=this.projection.latLonToXZ(t,e);let h=n;return h===null&&l>2.5&&(h=Da(o,a,t,e)),this.gpsTarget={lat:t,lon:e,x:c.x,z:c.z,heading:h??this.heading,speedMps:Number.isFinite(s)?s:0,accuracy:r},{jumped:!1}}async searchPlaces(t,e=null){const n=(t||"").trim();if(!n)return[];const s=.16,r=[(this.lon-s).toFixed(5),(this.lat+s).toFixed(5),(this.lon+s).toFixed(5),(this.lat-s).toFixed(5)].join(","),o=`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=7&viewbox=${encodeURIComponent(r)}&q=${encodeURIComponent(n)}`;try{const a=await fetch(o,{headers:{Accept:"application/json"}});if(!a.ok)throw new Error(`Search failed (${a.status})`);return(await a.json()).map(c=>{const h=parseFloat(c.lat),u=parseFloat(c.lon),d=(c.display_name||"").split(",").map(f=>f.trim());return{name:c.name||d[0]||n,subtitle:d.slice(1,3).join(", "),category:e||c.type||"place",lat:h,lon:u,distMeters:Gn(this.lat,this.lon,h,u)}})}catch{return this._offlinePlaceFallback(n,e)}}async searchAlongRoute(t,e=null){const n=(t||"").trim();if(!n||!this.route||this.route.points.length<2)return[];const s=this.route.points.filter(m=>m.cumDist>=Math.max(0,this.routeProgressDist-50)),r=s.length>=2?s:this.route.points;let o=1/0,a=-1/0,l=1/0,c=-1/0;for(const m of r)m.lat<o&&(o=m.lat),m.lat>a&&(a=m.lat),m.lon<l&&(l=m.lon),m.lon>c&&(c=m.lon);const h=.012,u=.015,d=[(l-u).toFixed(5),(a+h).toFixed(5),(c+u).toFixed(5),(o-h).toFixed(5)].join(","),f=`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=10&bounded=1&viewbox=${encodeURIComponent(d)}&q=${encodeURIComponent(n)}`;let g=[];try{const m=await fetch(f,{headers:{Accept:"application/json"}});if(!m.ok)throw new Error("Route corridor search failed");g=(await m.json()).map(y=>{const M=parseFloat(y.lat),v=parseFloat(y.lon),L=(y.display_name||"").split(",").map(A=>A.trim());return{name:y.name||L[0]||n,subtitle:L.slice(1,3).join(", "),category:e||y.type||"stop",lat:M,lon:v}})}catch{g=this._offlineAlongRouteFallback(n,e,r)}g.length||(g=this._offlineAlongRouteFallback(n,e,r));const x=g.map(m=>{const p=this.projection.latLonToXZ(m.lat,m.lon);let y=1/0,M=this.routeProgressDist;const v=Math.max(1,Math.floor(r.length/45));for(let b=0;b<r.length;b+=v){const R=r[b],w=Math.hypot(p.x-R.x,p.z-R.z);w<y&&(y=w,M=R.cumDist)}const L=Math.max(45,y*2.2),A=Math.max(1,Math.round(L/320));return{...m,x:p.x,z:p.z,distMeters:Gn(this.lat,this.lon,m.lat,m.lon),aheadMeters:Math.max(0,M-this.routeProgressDist),detourMeters:L,detourMins:A}});return x.sort((m,p)=>m.detourMeters*2.5+m.aheadMeters*.18-(p.detourMeters*2.5+p.aheadMeters*.18)),x.slice(0,6)}_offlinePlaceFallback(t,e){const n=(e||t).toLowerCase(),o=Gn(this.lat,this.lon,37.7897,-122.4014)<12e3?[{name:"Coit Tower",subtitle:"Telegraph Hill, San Francisco",category:"landmark",lat:37.8024,lon:-122.4058},{name:"Ferry Building",subtitle:"Embarcadero, San Francisco",category:"food",lat:37.7955,lon:-122.3937},{name:"Blue Bottle Coffee",subtitle:"66 Mint St, San Francisco",category:"coffee",lat:37.7924,lon:-122.4038},{name:"Sightglass Coffee",subtitle:"Sutter & Montgomery, San Francisco",category:"coffee",lat:37.7902,lon:-122.4026},{name:"Shell Gas Station",subtitle:"598 Bryant St, San Francisco",category:"gas",lat:37.7968,lon:-122.4041},{name:"Chevron Station",subtitle:"Broadway & Columbus, San Francisco",category:"gas",lat:37.7982,lon:-122.4064},{name:"Tesla Supercharger",subtitle:"Sutter Stockton Garage, SF",category:"ev",lat:37.7895,lon:-122.4071},{name:"ChargePoint Fast DC",subtitle:"Embarcadero Center, SF",category:"ev",lat:37.7946,lon:-122.3992},{name:"Sutter Stockton Garage",subtitle:"444 Stockton St, San Francisco",category:"parking",lat:37.7898,lon:-122.4072},{name:"Tartine Manufactory",subtitle:"Kearny & Post, San Francisco",category:"food",lat:37.7919,lon:-122.4045},{name:"Oracle Park",subtitle:"SoMa, San Francisco",category:"landmark",lat:37.7786,lon:-122.3893},{name:"Union Square",subtitle:"Downtown, San Francisco",category:"landmark",lat:37.7879,lon:-122.4075},{name:"Trader Joe’s Market",subtitle:"555 9th St, San Francisco",category:"grocery",lat:37.7941,lon:-122.4062}]:[{name:"Shell Gas Station",subtitle:"Open 24h · Quick access",category:"gas",lat:this.lat+.0045,lon:this.lon+.0022},{name:"Blue Bottle Coffee",subtitle:"Espresso & Bakery",category:"coffee",lat:this.lat+.0031,lon:this.lon-.0018},{name:"Tesla Supercharger",subtitle:"12 stalls available",category:"ev",lat:this.lat-.0042,lon:this.lon+.0034},{name:"Local Bistro & Grill",subtitle:"Casual Dining",category:"food",lat:this.lat+.0052,lon:this.lon-.0026},{name:"City Center Garage",subtitle:"Covered Parking",category:"parking",lat:this.lat-.0028,lon:this.lon-.0031},{name:"Fresh Market Grocery",subtitle:"Open until 10 PM",category:"grocery",lat:this.lat+.0061,lon:this.lon+.0041}],a=o.filter(c=>c.category.includes(n)||n.includes(c.category)||c.name.toLowerCase().includes(n)||c.subtitle.toLowerCase().includes(n));return(a.length?a:o.slice(0,6)).map(c=>({...c,distMeters:Gn(this.lat,this.lon,c.lat,c.lon)}))}_offlineAlongRouteFallback(t,e,n){const s=(e||t||"stop").toLowerCase(),r=d=>n[Math.min(n.length-1,Math.floor(n.length*d))],o=r(.32),a=r(.55),l=r(.74),c={gas:[{name:"Shell Express",subtitle:"Open 24h · Quick off-ramp",p:o,dLat:7e-4,dLon:5e-4},{name:"Chevron Fuel & Mart",subtitle:"Right side of route",p:a,dLat:-9e-4,dLon:8e-4},{name:"76 Station",subtitle:"Minimal detour",p:l,dLat:.0012,dLon:-9e-4}],coffee:[{name:"Blue Bottle Coffee",subtitle:"Specialty Espresso · Open now",p:o,dLat:6e-4,dLon:-5e-4},{name:"Philz Coffee",subtitle:"Hand-poured coffee",p:a,dLat:9e-4,dLon:7e-4},{name:"Starbucks Drive-Thru",subtitle:"Quick stop along route",p:l,dLat:-.0011,dLon:9e-4}],food:[{name:"Sweetgreen",subtitle:"Fresh Bowls · Quick pickup",p:o,dLat:5e-4,dLon:6e-4},{name:"Tartine Bakery & Cafe",subtitle:"Sandwiches & Pastries",p:a,dLat:-8e-4,dLon:7e-4},{name:"Mendocino Farms",subtitle:"Casual Dining",p:l,dLat:.001,dLon:-8e-4}],ev:[{name:"Tesla Supercharger (250 kW)",subtitle:"8 of 12 stalls available",p:o,dLat:8e-4,dLon:-6e-4},{name:"Electrify America DC Fast",subtitle:"350 kW · Right off route",p:a,dLat:-9e-4,dLon:8e-4},{name:"ChargePoint Express",subtitle:"Covered garage charging",p:l,dLat:.0012,dLon:9e-4}],parking:[{name:"Sutter Stockton Garage",subtitle:"Covered · Hourly parking",p:o,dLat:6e-4,dLon:-6e-4},{name:"Embarcadero Center Parking",subtitle:"EV + Accessible spaces",p:a,dLat:9e-4,dLon:8e-4},{name:"Public Plaza Lot",subtitle:"Near destination",p:l,dLat:-7e-4,dLon:6e-4}],grocery:[{name:"Trader Joe’s",subtitle:"Grocery & Snacks",p:o,dLat:7e-4,dLon:6e-4},{name:"Whole Foods Market",subtitle:"Prepared Foods & Coffee",p:a,dLat:-.001,dLon:9e-4},{name:"Corner Fresh Market",subtitle:"Quick pit-stop",p:l,dLat:8e-4,dLon:-8e-4}]},h=Object.keys(c).find(d=>s.includes(d));return(h?c[h]:[{name:`${t} (Along Route)`,subtitle:"Closest stop along corridor",p:o,dLat:6e-4,dLon:5e-4},{name:`${t} Express`,subtitle:"Mid-route stop",p:a,dLat:-9e-4,dLon:8e-4},{name:`${t} Plaza`,subtitle:"Near destination",p:l,dLat:.0011,dLon:-7e-4}]).map(d=>({name:d.name,subtitle:d.subtitle,category:h||"stop",lat:d.p.lat+d.dLat,lon:d.p.lon+d.dLon}))}async computeRoute(t,e,n="Destination",s=[],r={}){var M,v,L,A,b,R,w;const{autoStart:o=!1}=r,a=[{lat:this.lat,lon:this.lon,label:"Start"},...s.map(_=>({lat:_.lat,lon:_.lon,label:_.name||"Stop"})),{lat:t,lon:e,label:n}],c=`https://router.project-osrm.org/route/v1/driving/${a.map(_=>`${_.lon.toFixed(6)},${_.lat.toFixed(6)}`).join(";")}?overview=full&geometries=geojson&steps=true`;let h=null;try{const _=await fetch(c);_.ok&&(h=await _.json())}catch{h=null}if(!h||h.code!=="Ok"||!((M=h.routes)!=null&&M.length)){if(s.length===0){const _=[{file:"./offline/route_coit.json",lat:37.8024,lon:-122.4058},{file:"./offline/route_ferry.json",lat:37.7955,lon:-122.3937},{file:"./offline/route_oracle.json",lat:37.7786,lon:-122.3893}],z=Gn(this.lat,this.lon,37.7897,-122.4014)<350?_.find(U=>Gn(t,e,U.lat,U.lon)<450):null;if(z)try{const U=await fetch(z.file);U.ok&&(h=await U.json())}catch{h=null}}if(!h||h.code!=="Ok"||!((v=h.routes)!=null&&v.length)){const _=[],P=[];let z=0;for(let U=0;U<a.length-1;U++){const X=a[U],q=a[U+1],V=X.lat,it=q.lon,K=Gn(X.lat,X.lon,V,it),gt=Gn(V,it,q.lat,q.lon),wt=Da(X.lat,X.lon,V,it)*180/Math.PI,At=Da(V,it,q.lat,q.lon)*180/Math.PI,Vt=Qs(wt*Math.PI/180,At*Math.PI/180)>=0?"right":"left";U===0&&_.push([X.lon,X.lat]),_.push([it,V],[q.lon,q.lat]);const Kt=(K+gt)/11;z+=Kt,P.push({steps:[{name:U===0?"Local Street":X.label,distance:K,duration:K/11,maneuver:{type:U===0?"depart":"continue",modifier:"straight",location:[X.lon,X.lat],bearing_after:wt}},{name:q.label,distance:gt,duration:gt/11,maneuver:{type:"turn",modifier:Vt,location:[it,V],bearing_after:At}},{name:q.label,distance:0,duration:0,maneuver:{type:"arrive",location:[q.lon,q.lat],bearing_after:At}}]})}h={code:"Ok",routes:[{duration:z,geometry:{coordinates:_},legs:P}]}}}const u=h.routes[0],d=u.geometry.coordinates,f=[];let g=0;for(let _=0;_<d.length;_++){const[P,z]=d[_],{x:U,z:X}=this.projection.latLonToXZ(z,P);_>0&&(g+=Math.hypot(U-f[_-1].x,X-f[_-1].z)),f.push({lat:z,lon:P,x:U,z:X,cumDist:g})}const x=u.legs||[],m=[];let p=0;for(let _=0;_<x.length;_++){const P=x[_].steps||[],z=_===x.length-1;for(const U of P){const X=((L=U.maneuver)==null?void 0:L.type)||"continue";if(_>0&&X==="depart")continue;const[q,V]=((A=U.maneuver)==null?void 0:A.location)||[this.lon,this.lat],{x:it,z:K}=this.projection.latLonToXZ(V,q),gt=!z&&X==="arrive"?((b=s[_])==null?void 0:b.name)||"Stop":null;m.push({instruction:gt?`Stop at ${gt}`:R_(U),roadName:gt||U.name||"",type:gt?"stop":X,modifier:((R=U.maneuver)==null?void 0:R.modifier)||"",bearingAfter:(w=U.maneuver)==null?void 0:w.bearing_after,x:it,z:K,lat:V,lon:q,routeDist:p,distance:U.distance||0,duration:U.duration||0}),p+=U.distance||0}}const y=s.map(_=>{const P=this.projection.latLonToXZ(_.lat,_.lon);return{name:_.name||"Stop",subtitle:_.subtitle||"",category:_.category||"stop",lat:_.lat,lon:_.lon,x:P.x,z:P.z}});return this.route={points:f,steps:m,stops:y,totalDist:g,totalDuration:u.duration||g/12,destLabel:n,destLat:t,destLon:e},this.routeProgressDist=0,this.activeStepIdx=m.length>1?1:0,this.arrived=!1,this.lastSpokenStep=-1,this.isNavigating=!!o,f.length>=2&&(this.driveMode==="auto"&&(this.x=f[0].x,this.z=f[0].z,this.lat=f[0].lat,this.lon=f[0].lon),this.heading=Qr(f[1].x-f[0].x,f[1].z-f[0].z),this.speedMps=this.isNavigating&&this.driveMode==="auto"?4:0),this.route}startNavigation(){if(!this.route)return;this.isNavigating=!0,this.arrived=!1,this.driveMode==="auto"&&this.speedMps<2&&(this.speedMps=4);const t=this.route.steps[this.activeStepIdx];t&&this._speak(`Starting navigation to ${this.route.destLabel}. ${t.instruction}`)}getRemainingSteps(){return this.route?this.route.steps.slice(Math.max(1,this.activeStepIdx)).map(t=>({...t,distFromHere:Math.max(0,t.routeDist-this.routeProgressDist)})):[]}reprojectRoute(){if(!this.route)return;let t=0;for(let e=0;e<this.route.points.length;e++){const n=this.route.points[e],s=this.projection.latLonToXZ(n.lat,n.lon);n.x=s.x,n.z=s.z,e>0&&(t+=Math.hypot(n.x-this.route.points[e-1].x,n.z-this.route.points[e-1].z)),n.cumDist=t}for(const e of this.route.steps){const n=this.projection.latLonToXZ(e.lat,e.lon);e.x=n.x,e.z=n.z}for(const e of this.route.stops||[]){const n=this.projection.latLonToXZ(e.lat,e.lon);e.x=n.x,e.z=n.z}}clearRoute(){this.route=null,this.isNavigating=!1,this.routeProgressDist=0,this.activeStepIdx=0,this.arrived=!1}_sampleRouteAt(t){const e=this.route.points;if(t<=0){const h=e.length>1?Qr(e[1].x-e[0].x,e[1].z-e[0].z):this.heading;return{x:e[0].x,z:e[0].z,heading:h}}const n=e[e.length-1];if(t>=n.cumDist){const h=e[Math.max(0,e.length-2)];return{x:n.x,z:n.z,heading:Qr(n.x-h.x,n.z-h.z)}}let s=0,r=e.length-1;for(;s<r-1;){const h=s+r>>1;e[h].cumDist<=t?s=h:r=h}const o=e[s],a=e[r],l=Math.max(.001,a.cumDist-o.cumDist),c=(t-o.cumDist)/l;return{x:o.x+(a.x-o.x)*c,z:o.z+(a.z-o.z)*c,heading:Qr(a.x-o.x,a.z-o.z)}}_projectOntoRoute(){if(!this.route||this.route.points.length<2)return null;const t=this.route.points;let e=1/0,n=0;for(let s=0;s<t.length-1;s++){const r=t[s],o=t[s+1],a=o.x-r.x,l=o.z-r.z,c=a*a+l*l;if(c<1e-4)continue;const h=Math.max(0,Math.min(1,((this.x-r.x)*a+(this.z-r.z)*l)/c)),u=r.x+a*h,d=r.z+l*h,f=(this.x-u)**2+(this.z-d)**2;f<e&&(e=f,n=r.cumDist+Math.sqrt(c)*h)}return{alongDist:n,offRouteMeters:Math.sqrt(e)}}_speak(t){if(!(!this.voiceEnabled||!("speechSynthesis"in window)))try{window.speechSynthesis.cancel();const e=new SpeechSynthesisUtterance(t);e.rate=1.05,window.speechSynthesis.speak(e)}catch{}}update(t){const e=Math.min(t,.1);this.driveMode==="auto"?this._updateAutoDrive(e):this.driveMode==="manual"?this._updateManualDrive(e):this.driveMode==="gps"&&this._updateGpsDrive(e);const n=this.projection.xzToLatLon(this.x,this.z);return this.lat=n.lat,this.lon=n.lon,this._computeHudState()}_updateAutoDrive(t){if(!this.route||!this.isNavigating||this.arrived){this.speedMps=Math.max(0,this.speedMps-12*t),this.steer*=.85,this.braking=this.speedMps>.5;return}const e=this._sampleRouteAt(this.routeProgressDist),n=this._sampleRouteAt(Math.min(this.route.totalDist,this.routeProgressDist+24)),s=Math.abs(Qs(e.heading,n.heading)),r=this.route.totalDist-this.routeProgressDist;let o=16*this.simSpeedMult;s>.45?o=Math.min(o,8.5*this.simSpeedMult):s>.2&&(o=Math.min(o,12.5*this.simSpeedMult)),r<45&&(o=Math.min(o,Math.max(3,r/45*12))),this.braking=o<this.speedMps-1.5;const a=this.braking?14:9;this.speedMps+=Math.sign(o-this.speedMps)*Math.min(Math.abs(o-this.speedMps),a*t),this.routeProgressDist+=this.speedMps*t,this.routeProgressDist>=this.route.totalDist&&(this.routeProgressDist=this.route.totalDist,this.arrived=!0,this.speedMps=0,this.braking=!0,this._speak("You have arrived at your destination."));const l=this._sampleRouteAt(this.routeProgressDist),c=this._sampleRouteAt(Math.min(this.route.totalDist,this.routeProgressDist+8)),h=Qs(this.heading,c.heading);this.steer=Math.max(-1,Math.min(1,h*2.4)),this.x=l.x,this.z=l.z,this.heading=qh(this.heading,c.heading,Math.min(1,t*8.5))}_updateManualDrive(t){let s=0;this.keys.up&&(s+=1),this.keys.down&&(s-=1),this.braking=this.keys.brake||s<0&&this.speedMps>.5,this.keys.brake?this.speedMps-=Math.sign(this.speedMps)*Math.min(Math.abs(this.speedMps),26*t):s>0?this.speedMps=Math.min(34,this.speedMps+14*t):s<0?this.speedMps=Math.max(-10,this.speedMps-16*t):this.speedMps-=Math.sign(this.speedMps)*Math.min(Math.abs(this.speedMps),5.5*t);let r=0;this.keys.left&&(r-=1),this.keys.right&&(r+=1),this.steer+=(r-this.steer)*Math.min(1,t*11);const a=1.95*Math.min(1,Math.abs(this.speedMps)/6)*(this.speedMps>=0?1:-1);if(this.heading+=this.steer*a*t,this.x+=Math.sin(this.heading)*this.speedMps*t,this.z-=Math.cos(this.heading)*this.speedMps*t,this.route){const l=this._projectOntoRoute();l&&(this.routeProgressDist=l.alongDist,this.route.totalDist-this.routeProgressDist<18&&(this.arrived=!0))}}_updateGpsDrive(t){if(!this.gpsTarget){this.speedMps*=.9,this.steer*=.9;return}const e=this.gpsTarget.x-this.x,n=this.gpsTarget.z-this.z,s=Math.min(1,t*5.5);this.x+=e*s,this.z+=n*s;const r=Qs(this.heading,this.gpsTarget.heading);if(this.steer=Math.max(-1,Math.min(1,r*2)),this.heading=qh(this.heading,this.gpsTarget.heading,Math.min(1,t*6)),this.speedMps+=(this.gpsTarget.speedMps-this.speedMps)*Math.min(1,t*5),this.braking=!1,this.route){const o=this._projectOntoRoute();o&&(this.routeProgressDist=o.alongDist,this.route.totalDist-this.routeProgressDist<22&&(this.arrived=!0))}}_computeHudState(){if(!this.route)return{hasRoute:!1,speedMps:Math.abs(this.speedMps),heading:this.heading};const t=this.route.steps;let e=t.length-1;for(let c=1;c<t.length;c++)if(t[c].routeDist>this.routeProgressDist+6){e=c;break}this.activeStepIdx=e;const n=t[e]||t[t.length-1],s=Math.max(0,((n==null?void 0:n.routeDist)??this.route.totalDist)-this.routeProgressDist);this.isNavigating&&s<120&&e!==this.lastSpokenStep&&!this.arrived&&n&&(this.lastSpokenStep=e,this._speak(`In ${Math.round(s)} meters, ${n.instruction}`));const r=Math.max(0,this.route.totalDist-this.routeProgressDist),o=this.route.totalDist>0?r/this.route.totalDist:0,a=this.route.totalDuration*o,l=t[e+1]||null;return{hasRoute:!0,isNavigating:this.isNavigating,arrived:this.arrived,destLabel:this.route.destLabel,stops:this.route.stops||[],instruction:this.arrived?`Arrived at ${this.route.destLabel}`:(n==null?void 0:n.instruction)||"Follow route",roadName:(n==null?void 0:n.roadName)||"",maneuverType:this.arrived?"arrive":(n==null?void 0:n.type)||"continue",maneuverModifier:(n==null?void 0:n.modifier)||"",thenType:l&&!this.arrived?l.type:null,thenModifier:l&&!this.arrived?l.modifier:null,distToTurn:s,remainingDist:r,remainingSec:a,speedMps:Math.abs(this.speedMps),heading:this.heading}}}class L_{constructor(t){this.canvas=t,this.ctx=t.getContext("2d"),this._vec=new F,this._resize(),window.addEventListener("resize",()=>this._resize())}_resize(){const t=Math.min(window.devicePixelRatio||1,2);this.w=window.innerWidth,this.h=window.innerHeight,this.canvas.width=Math.round(this.w*t),this.canvas.height=Math.round(this.h*t),this.ctx.setTransform(t,0,0,t,0,0)}render(t,e,n,s,r,o=null){const a=this.ctx;a.clearRect(0,0,this.w,this.h),t.updateMatrixWorld();const l=[{x:0,y:0,w:Math.min(410,this.w*.44),h:155},{x:this.w-80,y:0,w:80,h:320},{x:0,y:this.h-105,w:96,h:105},{x:this.w*.5-220,y:this.h-92,w:440,h:92}],c=[],h=(p,y=0)=>{const M=Math.hypot(p.x-n,p.z-s);if(M<22||M>420||(this._vec.set(p.x,p.y??3,p.z),this._vec.project(t),this._vec.z<-1||this._vec.z>1))return;const v=(this._vec.x*.5+.5)*this.w,L=(-this._vec.y*.5+.5)*this.h;if(v<50||v>this.w-50||L<36||L>this.h-45)return;const A=((p.priority||1)+y)*1e3-M;c.push({item:p,sx:v,sy:L,dist:M,score:A})};if(o!=null&&o.steps){for(const p of o.steps)if(p.type==="arrive"&&o.destLabel)h({name:o.destLabel,x:p.x,z:p.z,y:12,priority:10,isDest:!0});else if(p.roadName){const y=p.roadName.replace(/\bStreet\b/g,"St").replace(/\bAvenue\b/g,"Ave").replace(/\bBoulevard\b/g,"Blvd");h({name:y,x:p.x,z:p.z,y:4,priority:8})}}if(e)for(const p of e)h(p);c.sort((p,y)=>y.score-p.score);const u="600 12px -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Google Sans', 'Segoe UI', Roboto, sans-serif";a.font=u,a.textAlign="center",a.textBaseline="middle";const d=new Set;let f=0,g=0;const x=10,m=4;for(const p of c){if(f>=x)break;if(p.item.isPoi&&g>=m||d.has(p.item.name))continue;const y=Math.ceil(a.measureText(p.item.name).width),M=!!(p.item.isPoi||p.item.isDest),v=M?12:11,L=M?14:0,A=y+v*2+L,b=25,R={x:p.sx-A*.5-10,y:p.sy-b*.5-8,w:A+20,h:b+16};let w=!1;for(const q of l)if(R.x<q.x+q.w&&R.x+R.w>q.x&&R.y<q.y+q.h&&R.y+R.h>q.y){w=!0;break}if(w)continue;l.push(R),d.add(p.item.name),f++,p.item.isPoi&&g++;const _=p.dist>270?Math.max(.42,1-(p.dist-270)/150):.96;a.save(),a.globalAlpha=_;const P=p.sx-A*.5,z=p.sy-b*.5,U=b*.5;a.shadowColor=r.isDark?"rgba(0,0,0,0.52)":"rgba(24,34,48,0.22)",a.shadowBlur=9,a.shadowOffsetY=2,a.beginPath(),a.moveTo(P+U,z),a.lineTo(P+A-U,z),a.quadraticCurveTo(P+A,z,P+A,z+U),a.quadraticCurveTo(P+A,z+b,P+A-U,z+b),a.lineTo(P+U,z+b),a.quadraticCurveTo(P,z+b,P,z+U),a.quadraticCurveTo(P,z,P+U,z),a.closePath();const X=p.item.isHighway;a.fillStyle=X?r.labelHighwayBg:r.labelBg,a.fill(),a.shadowBlur=0,a.shadowOffsetY=0,a.strokeStyle=X?r.labelHighwayBorder:r.labelBorder,a.lineWidth=1,a.stroke(),M?(a.fillStyle=p.item.isDest?"#ea4335":p.item.poiColor||"#1a73e8",a.beginPath(),a.arc(P+12.5,p.sy,4.5,0,Math.PI*2),a.fill(),a.fillStyle=r.labelText,a.textAlign="left",a.fillText(p.item.name,P+21.5,p.sy+.5),a.textAlign="center"):(a.fillStyle=X?r.labelHighwayText:r.labelText,a.fillText(p.item.name,p.sx,p.sy+.5)),a.restore()}}}const D_=[{z:16,radius:3,y:.014,order:0,minBytes:1200},{z:18,radius:3,y:.032,order:1,minBytes:2800},{z:19,radius:3,y:.048,order:2,minBytes:3e3}];class I_{constructor(t,e,n=16){this.scene=t,this.projection=e,this.maxAnisotropy=Math.max(4,Math.min(16,n||16)),this.group=new Fe,this.group.visible=!1,this.scene.add(this.group),this.enabled=!1,this.tiles=new Map,this.lastCenterKeys=new Map}setEnabled(t){this.enabled=!!t,this.group.visible=this.enabled,this.enabled||this.lastCenterKeys.clear()}reset(){for(const t of this.tiles.values())this._disposeEntry(t);this.tiles.clear(),this.lastCenterKeys.clear()}_disposeEntry(t){var e;t.abortController&&t.abortController.abort(),t.mesh&&(this.group.remove(t.mesh),t.mesh.geometry.dispose(),(e=t.mesh.material.map)==null||e.dispose(),t.mesh.material.dispose(),t.mesh=null)}updateAround(t,e){if(this.enabled)for(const n of D_){const s=ju(t,e,n.z),r=`${n.z}/${s.x}/${s.y}`;if(r===this.lastCenterKeys.get(n.z))continue;this.lastCenterKeys.set(n.z,r);const o=[];for(let a=-n.radius;a<=n.radius;a++)for(let l=-n.radius;l<=n.radius;l++)o.push([a,l,a*a+l*l]);o.sort((a,l)=>a[2]-l[2]);for(const[a,l]of o){const c=s.x+a,h=s.y+l,u=`${n.z}/${c}/${h}`;this.tiles.has(u)||this._loadTile(n,c,h,u)}for(const[a,l]of this.tiles.entries()){if(l.z!==n.z)continue;Math.max(Math.abs(l.tx-s.x),Math.abs(l.ty-s.y))>n.radius+2&&(this._disposeEntry(l),this.tiles.delete(a))}}}async _loadTile(t,e,n,s){var m;const r=new AbortController,o={tx:e,ty:n,z:t.z,mesh:null,abortController:r};this.tiles.set(s,o);const a=Il(e,n,t.z,0,0,1),l=Il(e,n,t.z,1,1,1),c=this.projection.latLonToXZ(a.lat,a.lon),h=this.projection.latLonToXZ(l.lat,l.lon),u=Math.abs(h.x-c.x),d=Math.abs(h.z-c.z),f=(c.x+h.x)*.5,g=(c.z+h.z)*.5,x=`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${t.z}/${n}/${e}`;try{const p=await fetch(x,{mode:"cors",signal:r.signal});if(!p.ok||!this.tiles.has(s))return;const y=await p.blob();if(y.size<t.minBytes||!this.tiles.has(s))return;const M=await createImageBitmap(y);if(!this.tiles.has(s)){(m=M.close)==null||m.call(M);return}const v=new Ue(M);v.flipY=!1,v.wrapS=In,v.wrapT=In,v.colorSpace=Ge,v.generateMipmaps=!0,v.minFilter=li,v.magFilter=An,v.anisotropy=this.maxAnisotropy,v.needsUpdate=!0;const L=t.z>=18?.12:.35,A=new Pn(u+L,d+L);A.rotateX(-Math.PI/2);const b=A.attributes.uv;for(let _=0;_<b.count;_++)b.setY(_,1-b.getY(_));b.needsUpdate=!0;const R=new ie({map:v,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-t.order*2,polygonOffsetUnits:-t.order*2}),w=new Yt(A,R);w.position.set(f,t.y,g),w.renderOrder=t.order,this.group.add(w),o.mesh=w}catch{}}}const Li={sf:{lat:37.7897,lon:-122.4014,label:"San Francisco",destLat:37.8024,destLon:-122.4058,destName:"Coit Tower"},sfWaterfront:{lat:37.7959,lon:-122.3982,label:"Embarcadero, SF",destLat:37.7932,destLon:-122.3922,destName:"Ferry Building Waterfront"},sfBay:{lat:37.7916,lon:-122.3905,label:"Rincon Park & Bay",destLat:37.7966,destLon:-122.3955,destName:"Ferry Building Pier"},seattleInterchange:{lat:47.7346,lon:-122.3257,label:"I-5 & NE 145th St",destLat:47.7302,destLon:-122.3256,destName:"I-5 Southbound"},nyc:{lat:40.758,lon:-73.9855,label:"Manhattan",destLat:40.7484,destLon:-73.9857,destName:"Empire State Bldg"},miami:{lat:25.7781,lon:-80.1304,label:"Miami Beach",destLat:25.7907,destLon:-80.13,destName:"Lincoln Road"},tokyo:{lat:35.6595,lon:139.7004,label:"Shibuya, Tokyo",destLat:35.6762,destLon:139.6993,destName:"Meiji Jingu"},paris:{lat:48.8738,lon:2.295,label:"Paris",destLat:48.8584,destLon:2.2945,destName:"Eiffel Tower"}},mr=[{id:"chase",label:"3D"},{id:"drone",label:"Top"},{id:"low",label:"Low"}],nu=[1,1.5,2.5,4],F_=.38,U_=4.2,Ec="drive3d_recent_places_v1",Lo={gas:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 20V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14M3 20h13M7 8h5v4H7zM15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0v-7l-3-3"/></svg>',coffee:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8zM6 2v3M10 2v3M14 2v3"/></svg>',food:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',ev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',parking:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',grocery:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"/></svg>',landmark:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',place:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',stop:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>'},N_=document.getElementById("viewport"),O_=document.getElementById("labels-canvas"),z_=document.getElementById("explore-bar"),sd=document.getElementById("explore-search-trigger"),B_=document.getElementById("btn-locate"),k_=document.getElementById("search-sheet"),H_=document.getElementById("btn-search-back"),sn=document.getElementById("search-input"),Do=document.getElementById("btn-search-clear"),gr=document.getElementById("search-idle-body"),xr=document.getElementById("search-results-body"),oo=document.getElementById("search-status"),Vl=document.getElementById("search-results-list"),G_=document.getElementById("recent-section"),iu=document.getElementById("recent-list"),V_=document.getElementById("btn-clear-recents"),su=document.getElementById("suggested-list"),W_=document.getElementById("preview-header"),X_=document.getElementById("btn-preview-back"),q_=document.getElementById("preview-origin-label"),$_=document.getElementById("preview-dest-header"),Y_=document.getElementById("btn-preview-stop-icon"),Z_=document.getElementById("nav-banner-wrap"),rd=document.getElementById("btn-turn-card"),j_=document.getElementById("maneuver-icon"),J_=document.getElementById("maneuver-dist"),K_=document.getElementById("maneuver-road"),Q_=document.getElementById("maneuver-sub"),ru=document.getElementById("then-pill"),tM=document.getElementById("then-icon"),eM=document.getElementById("steps-sheet"),nM=document.getElementById("btn-steps-close"),Na=document.getElementById("steps-list"),iM=document.getElementById("along-route-sheet"),sM=document.getElementById("btn-along-close"),jn=document.getElementById("along-input"),vr=document.getElementById("btn-along-clear"),ao=document.getElementById("along-status"),xo=document.getElementById("along-results-list"),Wl=document.getElementById("btn-along-route"),Xl=document.getElementById("btn-voice"),rM=document.getElementById("voice-icon-off"),oM=document.getElementById("voice-icon-on"),zi=document.getElementById("btn-overview"),ql=document.getElementById("btn-layers"),Bo=document.getElementById("btn-gps-fab"),aM=document.getElementById("btn-zoom-in"),lM=document.getElementById("btn-zoom-out"),cM=document.getElementById("layers-popover"),hM=document.getElementById("btn-layers-close"),od=document.getElementById("opt-map-standard"),ad=document.getElementById("opt-map-satellite"),uM=document.getElementById("sim-speed-row"),ou=document.getElementById("btn-sim-speed"),bc=document.getElementById("gps-dot"),Tc=document.getElementById("location-label"),Oa=document.getElementById("fps-badge"),za=document.getElementById("toast"),ld=document.getElementById("btn-recenter"),dM=document.getElementById("speed-circle"),fM=document.getElementById("speed-value"),pM=document.getElementById("preview-sheet"),mM=document.getElementById("preview-dest-title"),gM=document.getElementById("preview-dest-sub"),Ac=document.getElementById("preview-eta"),Cc=document.getElementById("preview-dist"),Rc=document.getElementById("preview-arrival"),au=document.getElementById("preview-stops-row"),xM=document.getElementById("btn-start-nav"),vM=document.getElementById("btn-preview-add-stop"),_M=document.getElementById("btn-cancel-preview"),MM=document.getElementById("nav-trip-wrap"),yM=document.getElementById("nav-drawer"),SM=document.getElementById("drawer-stops-section"),wM=document.getElementById("drawer-stops-list"),EM=document.getElementById("btn-drawer-custom-search"),bM=document.getElementById("btn-drawer-steps"),TM=document.getElementById("btn-drawer-overview"),AM=document.getElementById("btn-drawer-end"),cd=document.getElementById("btn-trip-expand"),CM=document.getElementById("eta-value"),Ba=document.getElementById("trip-stop-badge"),RM=document.getElementById("rem-dist-value"),PM=document.getElementById("arrival-clock"),hd=document.getElementById("btn-end-nav"),LM=document.getElementById("wasd-hint"),DM=document.getElementById("attribution-text"),IM=new URLSearchParams(window.location.search),be=IM.get("snapshot");let je="explore",yr="navigating",tr=!1,er=!1,Di=!1,vn=!1,Le=[],Rn=null,Ii=be==="night"||be==="interchange"?"night":"day",$t=Ju[Ii],ko=be==="interchange"?2:0,ka=1,vo="puck",Wn=!1,lo=1,_r=1;const We=new xv({antialias:!0,powerPreference:"high-performance"});We.setPixelRatio(Math.min(window.devicePixelRatio,2));We.setSize(window.innerWidth,window.innerHeight);We.toneMapping=gu;We.toneMappingExposure=$t.isDark?1.24:1.22;We.outputColorSpace=Ge;N_.appendChild(We.domElement);const ud=We.getContext(),lu=ud.getExtension("WEBGL_debug_renderer_info"),FM=lu?String(ud.getParameter(lu.UNMASKED_RENDERER_WEBGL)):"",Pc=/SwiftShader|llvmpipe|Software/i.test(FM);Pc&&We.setPixelRatio(1);const me=new Bf;me.background=new Dt($t.fogColor);me.fog=new pc($t.fogColor,$t.fogNear,$t.fogFar);const pn=new mn(48,window.innerWidth/window.innerHeight,.8,3600),ps=yv($t);me.add(ps);const _o=new Cp($t.hemiSky,$t.hemiGround,$t.hemiIntensity);me.add(_o);const Vi=new Lp($t.sunColor,$t.sunIntensity);Vi.position.set(...$t.sunPos);me.add(Vi);me.add(Vi.target);const $l=new Dp($t.ambientColor,$t.ambientIntensity);me.add($l);const Ho=new Mv(Li.sf.lat,Li.sf.lon),at=new P_(Ho),on=new T_(me,Ho,$t,()=>{});be&&(on.offlineOnly=!0);const Wi=new I_(me,Ho,We.capabilities.getMaxAnisotropy()),dd=new A_(me),Ze=new C_(me,$t),UM=new L_(O_);let cu=null;function an(i,t=2400){za.textContent=i,za.classList.remove("hidden"),clearTimeout(cu),cu=setTimeout(()=>za.classList.add("hidden"),t)}function Go(i){return new Date(Date.now()+i*1e3).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}function fd(){try{const i=localStorage.getItem(Ec),t=i?JSON.parse(i):[];return Array.isArray(t)?t.slice(0,4):[]}catch{return[]}}function NM(i){try{const t=fd().filter(e=>e.name!==i.name);t.unshift({name:i.name,subtitle:i.subtitle||"",category:i.category||"place",lat:i.lat,lon:i.lon}),localStorage.setItem(Ec,JSON.stringify(t.slice(0,4)))}catch{}}function Te(i){je=i,document.body.dataset.uxState=i;const t=i==="explore",e=i==="search",n=i==="preview",s=i==="navigating",r=i==="along-route",o=s||r;z_.classList.toggle("hidden",!t),k_.classList.toggle("hidden",!e),W_.classList.toggle("hidden",!n),pM.classList.toggle("hidden",!n),Z_.classList.toggle("hidden",!o),MM.classList.toggle("hidden",!o),iM.classList.toggle("hidden",!r),Wl.classList.toggle("hidden",!o),Xl.classList.toggle("hidden",!o),zi.classList.toggle("hidden",!o),Bo.classList.toggle("hidden",o),Wl.classList.toggle("active",r),o||(Is(!1),Fs(!1)),r||(Ze.clearCandidatePins(),document.querySelectorAll(".along-cat-pill").forEach(a=>a.classList.remove("active"))),n?(vn=!0,zi.classList.add("active"),Tn=0,gn=0):s&&(vn=!1,zi.classList.remove("active"),Tn=0,gn=0),Us()}function gi(i){Di=!!i,cM.classList.toggle("hidden",!Di),ql.classList.toggle("active",Di),ql.setAttribute("aria-expanded",String(Di))}function Is(i){tr=!!i,eM.classList.toggle("hidden",!tr),rd.setAttribute("aria-expanded",String(tr)),tr&&(kM(),je==="along-route"&&Te("navigating"))}function Fs(i){er=!!i,yM.classList.toggle("hidden",!er),cd.setAttribute("aria-expanded",String(er)),er&&Xo()}function Us(){const i=Math.abs(Tn)>.14||Math.abs(gn)>.12||vn&&(je==="navigating"||je==="along-route");ld.classList.toggle("hidden",!i)}function Vo(i){Ii=i==="night"?"night":"day",$t=Ju[Ii],document.documentElement.setAttribute("data-theme",Ii),document.querySelectorAll("[data-theme-opt]").forEach(t=>{t.classList.toggle("active",t.dataset.themeOpt===Ii)}),We.toneMappingExposure=$t.isDark?1.24:1.22,me.background.setHex($t.fogColor),me.fog.color.setHex($t.fogColor),me.fog.near=$t.fogNear,me.fog.far=$t.fogFar,ps.material.uniforms.uTopColor.value.setHex($t.skyTop),ps.material.uniforms.uHorizonColor.value.setHex($t.skyHorizon),ps.material.uniforms.uSunDir.value.set(...$t.sunPos).normalize(),ps.material.uniforms.uIsDark.value=$t.isDark?1:0,_o.color.setHex($t.hemiSky),_o.groundColor.setHex($t.hemiGround),_o.intensity=$t.hemiIntensity,Vi.color.setHex($t.sunColor),Vi.intensity=$t.sunIntensity,$l.color.setHex($t.ambientColor),$l.intensity=$t.ambientIntensity,on.applyTheme($t),Ze.applyTheme($t)}function Sr(i,t=!1){Wn=!!i,od.classList.toggle("active",!Wn),ad.classList.toggle("active",Wn),Wi.setEnabled(Wn),on.setSatelliteMode(Wn),Wn&&Wi.updateAround(at.lat,at.lon),DM.textContent=Wn?"© OpenStreetMap · OpenFreeMap · Esri Imagery · OSRM":"© OpenStreetMap · OpenFreeMap · OSRM",t||an(Wn?"Satellite Hybrid on":"3D Vector Map on",1800)}function Wo(i){const t=mr.findIndex(e=>e.id===i);t<0||(ko=t,vn=!1,zi.classList.remove("active"),document.querySelectorAll("[data-cam-opt]").forEach(e=>{e.classList.toggle("active",e.dataset.camOpt===i)}),Us())}function Lc(i){_r=Math.max(F_,Math.min(U_,i))}function As(i){Lc(_r*i)}function Fi(i){at.driveMode=i,document.querySelectorAll("[data-mode]").forEach(t=>{t.classList.toggle("active",t.dataset.mode===i)}),uM.classList.toggle("hidden",i!=="auto"),LM.classList.toggle("hidden",i!=="manual"),i==="gps"?at.startGpsWatch((t,e)=>{e!=null&&e.jumped&&(on.reset(),Wi.reset(),at.reprojectRoute(),at.route&&Ze.setRoute(at.route.points,at.route.steps,at.route.stops)),bc.classList.add("live"),Bo.classList.add("active"),Tc.textContent=`GPS · ${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}`},()=>an("Live GPS unavailable; using Simulation mode",2800)):at.stopGpsWatch()}function pd(i){vo=i==="car"?"car":"puck",dd.setAvatarMode(vo),document.querySelectorAll("[data-avatar-opt]").forEach(t=>{t.classList.toggle("active",t.dataset.avatarOpt===vo)})}async function ai(i,t,e="Destination",n="",s={}){var a;const{autoStart:r=!1,keepStops:o=!1}=s;o||(Le=[]),Rn={lat:i,lon:t,name:e,subtitle:n};try{const l=await at.computeRoute(i,t,e,Le,{autoStart:r});Ze.setRoute(l.points,l.steps,l.stops),$_.textContent=e,mM.textContent=e;const c=(a=l.steps.find(h=>h.roadName&&h.type!=="depart"))==null?void 0:a.roadName;gM.textContent=n||(c?`Fastest route · via ${c}`:"Fastest driving route"),Ac.textContent=zo(l.totalDuration),Cc.textContent=mi(l.totalDist),Rc.textContent=Go(l.totalDuration),Xo(),Te(r?"navigating":"preview"),fn=!1}catch(l){an(l.message||"Could not compute route",3e3)}}function OM(){at.route&&(at.startNavigation(),Te("navigating"),an(`Navigating to ${at.route.destLabel}`,2e3))}function wr(i=!1){at.clearRoute(),Ze.clear(),Le=[],Rn=null,vn=!1,Te("explore"),i||an("Navigation ended",1800)}async function zM(i){if(!Rn)return;if(Le.some(s=>s.name===i.name&&Math.hypot(s.lat-i.lat,s.lon-i.lon)<2e-4)){an(`${i.name} is already on your route`,2e3);return}Le.push({name:i.name,subtitle:i.subtitle||"",category:i.category||"stop",lat:i.lat,lon:i.lon});const t=at.isNavigating,e=await at.computeRoute(Rn.lat,Rn.lon,Rn.name,Le,{autoStart:t});Ze.setRoute(e.points,e.steps,e.stops),Ac.textContent=zo(e.totalDuration),Cc.textContent=mi(e.totalDist),Rc.textContent=Go(e.totalDuration),Xo(),Te(t?"navigating":"preview");const n=i.detourMins?` (+${i.detourMins} min)`:"";an(`Added stop: ${i.name}${n}`,2600)}async function BM(i){if(!Rn||i<0||i>=Le.length)return;const[t]=Le.splice(i,1),e=at.isNavigating,n=await at.computeRoute(Rn.lat,Rn.lon,Rn.name,Le,{autoStart:e});Ze.setRoute(n.points,n.steps,n.stops),Ac.textContent=zo(n.totalDuration),Cc.textContent=mi(n.totalDist),Rc.textContent=Go(n.totalDuration),Xo(),an(`Removed stop: ${t.name}`,2e3)}function Xo(){const i=t=>{t.innerHTML="";for(let e=0;e<Le.length;e++){const n=Le[e],s=document.createElement("span");s.className="stop-chip",s.innerHTML='<span></span><button class="stop-chip-remove" aria-label="Remove stop">×</button>',s.querySelector("span").textContent=`Stop: ${n.name}`,s.querySelector("button").addEventListener("click",r=>{r.stopPropagation(),BM(e)}),t.appendChild(s)}};i(au),au.classList.toggle("hidden",Le.length===0),i(wM),SM.classList.toggle("hidden",Le.length===0),Le.length>0?(Ba.textContent=Le.length===1?`via ${Le[0].name}`:`${Le.length} stops`,Ba.classList.remove("hidden")):Ba.classList.add("hidden")}async function Dc(i,t,e,n=!1){at.clearRoute(),Ze.clear(),Le=[],Rn=null,at.setPosition(i,t,0,!0),on.reset(),Wi.reset(),on.updateAround(i,t,at.x,at.z),Wi.updateAround(i,t),Tc.textContent=e,q_.textContent=n?"Your GPS Location":e,bc.classList.toggle("live",n),Bo.classList.toggle("active",n),Te("explore")}async function qo(i=!1){i||an("Locating your GPS...",2e3);try{const t=await at.locateOnce(),e=`${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}`;return await Dc(t.lat,t.lon,`GPS · ${e}`,!0),t.heading!==null&&(at.heading=t.heading),Fi("gps"),an("Centered on your GPS location",2400),!0}catch{return i||an("GPS unavailable in this browser",2600),!1}}function Yl(i,t,e=30){const n=(t||"").toLowerCase();return i==="arrive"?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>`:i==="stop"?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="7"/></svg>`:i==="roundabout"||i==="rotary"?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 20v-4M16 12h5m-3-3 3 3-3 3"/></svg>`:n.includes("uturn")?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20V9a5 5 0 0 0-10 0v6"/><path d="m4 12 3 3 3-3"/></svg>`:n.includes("right")?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20v-7a4 4 0 0 1 4-4h7"/><path d="m14 5 4 4-4 4"/></svg>`:n.includes("left")?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20v-7a4 4 0 0 0-4-4H6"/><path d="m10 5-4 4 4 4"/></svg>`:`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5"/><path d="m7 10 5-5 5 5"/></svg>`}function kM(){const i=at.getRemainingSteps();if(Na.innerHTML="",!i.length){Na.innerHTML='<div class="search-status">No upcoming turns</div>';return}for(const t of i){const e=document.createElement("div");e.className="step-row";const n=t.type==="stop";e.innerHTML=`
      <div class="step-icon ${n?"stop":""}">${Yl(t.type,t.modifier,16)}</div>
      <div class="step-text"></div>
      <div class="step-dist"></div>
    `,e.querySelector(".step-text").textContent=t.instruction,e.querySelector(".step-dist").textContent=mi(t.distFromHere),Na.appendChild(e)}}function Zl(i,t){const e=document.createElement("button");e.className="place-row";const n=i.category||"place";return e.innerHTML=`
    <div class="place-badge ${n}">${Lo[n]||Lo.place}</div>
    <div class="place-info">
      <div class="place-name"></div>
      <div class="place-sub"></div>
    </div>
    <span class="place-dist"></span>
  `,e.querySelector(".place-name").textContent=i.name,e.querySelector(".place-sub").textContent=i.subtitle||`${i.lat.toFixed(4)}, ${i.lon.toFixed(4)}`,e.querySelector(".place-dist").textContent=Number.isFinite(i.distMeters)?mi(i.distMeters):"",e.addEventListener("click",()=>t(i)),e}function md(){const i=fd();iu.innerHTML="",G_.classList.toggle("hidden",i.length===0);for(const e of i)iu.appendChild(Zl(e,jl));su.innerHTML="";const t=at._offlinePlaceFallback("",null).slice(0,4);for(const e of t)su.appendChild(Zl(e,jl))}function $o(i="",t=null){gi(!1),Te("search"),md(),sn.value=i,Do.classList.toggle("hidden",!i),i?Ic(i,t):(gr.classList.remove("hidden"),xr.classList.add("hidden"),setTimeout(()=>sn.focus(),40))}let hu=null;async function Ic(i,t=null){const e=i.trim();if(!e){gr.classList.remove("hidden"),xr.classList.add("hidden");return}gr.classList.add("hidden"),xr.classList.remove("hidden"),oo.textContent="Searching nearby...",oo.classList.remove("hidden"),Vl.innerHTML="";const n=await at.searchPlaces(e,t);if(oo.classList.toggle("hidden",n.length>0),!n.length){oo.textContent=`No places found for "${e}"`;return}for(const s of n)Vl.appendChild(Zl(s,jl))}function jl(i){NM(i),sn.blur(),ai(i.lat,i.lon,i.name,i.subtitle||"")}function Ns(i="",t=null){at.route&&(yr=je==="preview"?"preview":"navigating",gi(!1),Is(!1),Fs(!1),Te("along-route"),jn.value=i,vr.classList.toggle("hidden",!i),i||t?Io(i||t,t):Io("coffee","coffee"))}let uu=null;async function Io(i,t=null){const e=(i||"").trim();if(document.querySelectorAll(".along-cat-pill").forEach(s=>{s.classList.toggle("active",!!t&&s.dataset.cat===t)}),!e){xo.innerHTML="",Ze.clearCandidatePins();return}ao.textContent=`Finding ${t||e} along your route...`,ao.classList.remove("hidden"),xo.innerHTML="";const n=await at.searchAlongRoute(e,t);if(ao.classList.toggle("hidden",n.length>0),!n.length){ao.textContent=`No "${e}" found along your route`,Ze.clearCandidatePins();return}Ze.setCandidatePins(n);for(const s of n){const r=document.createElement("div");r.className="along-card";const o=s.category||"stop";r.innerHTML=`
      <div class="place-badge ${o}">${Lo[o]||Lo.stop}</div>
      <div class="along-card-info">
        <div class="along-card-name"></div>
        <div class="along-card-meta">
          <span class="detour-pill"></span>
          <span class="along-sub"></span>
        </div>
      </div>
      <button class="btn-add-stop">+ Add</button>
    `,r.querySelector(".along-card-name").textContent=s.name,r.querySelector(".detour-pill").textContent=`+${s.detourMins} min`,r.querySelector(".along-sub").textContent=`${mi(s.aheadMeters)} ahead`,r.querySelector(".btn-add-stop").addEventListener("click",()=>zM(s)),xo.appendChild(r)}}sd.addEventListener("click",i=>{i.target.closest("#btn-locate")||$o()});sd.addEventListener("keydown",i=>{(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),$o())});document.querySelectorAll(".cat-chip, .search-cat-tile").forEach(i=>{i.addEventListener("click",()=>{$o(i.dataset.query,i.dataset.cat)})});H_.addEventListener("click",()=>{sn.blur(),Te("explore")});Do.addEventListener("click",()=>{sn.value="",Do.classList.add("hidden"),gr.classList.remove("hidden"),xr.classList.add("hidden"),sn.focus()});V_.addEventListener("click",()=>{localStorage.removeItem(Ec),md()});sn.addEventListener("input",()=>{const i=sn.value;if(Do.classList.toggle("hidden",!i),clearTimeout(hu),!i.trim()){gr.classList.remove("hidden"),xr.classList.add("hidden");return}hu=setTimeout(()=>Ic(i),280)});sn.addEventListener("keydown",i=>{if(i.key==="Enter"){const t=Vl.querySelector(".place-row");t?t.click():sn.value.trim()&&Ic(sn.value)}else i.key==="Escape"&&(sn.blur(),Te("explore"))});X_.addEventListener("click",()=>wr(!0));_M.addEventListener("click",()=>wr(!0));xM.addEventListener("click",OM);vM.addEventListener("click",()=>Ns());Y_.addEventListener("click",()=>Ns());rd.addEventListener("click",()=>Is(!tr));nM.addEventListener("click",()=>Is(!1));cd.addEventListener("click",()=>Fs(!er));hd.addEventListener("click",()=>wr(!1));AM.addEventListener("click",()=>wr(!1));bM.addEventListener("click",()=>{Fs(!1),Is(!0)});TM.addEventListener("click",()=>{Fs(!1),Fc()});EM.addEventListener("click",()=>{Ns(),setTimeout(()=>jn.focus(),50)});document.querySelectorAll(".drawer-stop-btn[data-cat]").forEach(i=>{i.addEventListener("click",()=>Ns(i.dataset.query,i.dataset.cat))});Wl.addEventListener("click",()=>{je==="along-route"?Te(yr):Ns()});sM.addEventListener("click",()=>Te(yr));vr.addEventListener("click",()=>{jn.value="",vr.classList.add("hidden"),xo.innerHTML="",Ze.clearCandidatePins(),jn.focus()});jn.addEventListener("input",()=>{const i=jn.value;vr.classList.toggle("hidden",!i),clearTimeout(uu),uu=setTimeout(()=>Io(i,null),280)});jn.addEventListener("keydown",i=>{i.key==="Escape"&&Te(yr)});document.querySelectorAll(".along-cat-pill").forEach(i=>{i.addEventListener("click",()=>{jn.value="",vr.classList.add("hidden"),Io(i.dataset.query,i.dataset.cat)})});function Fc(){vn=!vn,zi.classList.toggle("active",vn),Tn=0,gn=0,Us()}zi.addEventListener("click",Fc);Xl.addEventListener("click",()=>{at.voiceEnabled=!at.voiceEnabled,rM.classList.toggle("hidden",at.voiceEnabled),oM.classList.toggle("hidden",!at.voiceEnabled),Xl.classList.toggle("active",at.voiceEnabled),an(at.voiceEnabled?"Voice guidance on":"Voice muted",1500)});ql.addEventListener("click",i=>{i.stopPropagation(),gi(!Di)});hM.addEventListener("click",()=>gi(!1));od.addEventListener("click",()=>Sr(!1));ad.addEventListener("click",()=>Sr(!0));document.querySelectorAll("[data-theme-opt]").forEach(i=>{i.addEventListener("click",()=>Vo(i.dataset.themeOpt))});document.querySelectorAll("[data-cam-opt]").forEach(i=>{i.addEventListener("click",()=>Wo(i.dataset.camOpt))});document.querySelectorAll("[data-mode]").forEach(i=>{i.addEventListener("click",()=>Fi(i.dataset.mode))});document.querySelectorAll("[data-avatar-opt]").forEach(i=>{i.addEventListener("click",()=>pd(i.dataset.avatarOpt))});ou.addEventListener("click",()=>{ka=(ka+1)%nu.length,at.simSpeedMult=nu[ka],ou.textContent=`${at.simSpeedMult}×`});document.querySelectorAll(".city-pill").forEach(i=>{i.addEventListener("click",async()=>{const t=i.dataset.city;if(gi(!1),t==="gps"){await qo(!1);return}const e=Li[t];e&&(await Dc(e.lat,e.lon,e.label,!1),an(`Jumped to ${e.label}`,1800))})});B_.addEventListener("click",i=>{i.stopPropagation(),qo(!1)});Bo.addEventListener("click",()=>qo(!1));aM.addEventListener("click",()=>As(.76));lM.addEventListener("click",()=>As(1.32));ld.addEventListener("click",()=>{Tn=0,gn=0,_r=1,vn&&je!=="preview"&&(vn=!1,zi.classList.remove("active")),Us()});document.addEventListener("click",i=>{Di&&!i.target.closest("#layers-popover")&&!i.target.closest("#btn-layers")&&gi(!1)});window.addEventListener("keydown",i=>{if(document.activeElement===sn||document.activeElement===jn)return;const t=i.key.toLowerCase();if(t==="w"||i.key==="ArrowUp")at.keys.up=!0,at.driveMode!=="manual"&&Fi("manual");else if(t==="s"||i.key==="ArrowDown")at.keys.down=!0,at.driveMode!=="manual"&&Fi("manual");else if(t==="a"||i.key==="ArrowLeft")at.keys.left=!0,at.driveMode!=="manual"&&Fi("manual");else if(t==="d"||i.key==="ArrowRight")at.keys.right=!0,at.driveMode!=="manual"&&Fi("manual");else if(i.key===" ")at.keys.brake=!0;else if(t==="c"){const e=mr[(ko+1)%mr.length].id;Wo(e)}else t==="t"?Vo(Ii==="day"?"night":"day"):t==="m"?Sr(!Wn):t==="o"&&at.route?Fc():t==="v"?pd(vo==="puck"?"car":"puck"):i.key==="+"||i.key==="="?As(.78):i.key==="-"||i.key==="_"?As(1.28):i.key==="0"?Lc(1):i.key==="Escape"&&(Di?gi(!1):je==="along-route"?Te(yr):je==="search"&&Te("explore"))});window.addEventListener("keyup",i=>{const t=i.key.toLowerCase();t==="w"||i.key==="ArrowUp"?at.keys.up=!1:t==="s"||i.key==="ArrowDown"?at.keys.down=!1:t==="a"||i.key==="ArrowLeft"?at.keys.left=!1:t==="d"||i.key==="ArrowRight"?at.keys.right=!1:i.key===" "&&(at.keys.brake=!1)});let Cs=!1,Uc=0,Jl=0,Kl=0,Tn=0,gn=0;const di=new Map;let sr=null,Ql=!1;const du=new Fp,HM=new ri(new F(0,1,0),0);We.domElement.addEventListener("wheel",i=>{i.preventDefault();const t=Math.max(-180,Math.min(180,i.deltaY));As(Math.exp(t*.0014))},{passive:!1});function gd(){const i=Array.from(di.values());return i.length<2?null:Math.hypot(i[1].x-i[0].x,i[1].y-i[0].y)}We.domElement.addEventListener("pointerdown",i=>{if(di.set(i.pointerId,{x:i.clientX,y:i.clientY}),di.size===2){sr=gd(),Ql=!0,Cs=!1;return}Cs=!0,Uc=0,Ql=!1,Jl=i.clientX,Kl=i.clientY});window.addEventListener("pointermove",i=>{if(di.has(i.pointerId)&&di.set(i.pointerId,{x:i.clientX,y:i.clientY}),di.size>=2){const n=gd();n&&sr&&n>10&&As(sr/n),sr=n;return}if(!Cs)return;const t=i.clientX-Jl,e=i.clientY-Kl;Jl=i.clientX,Kl=i.clientY,Uc+=Math.hypot(t,e),Tn-=t*.0055,gn=Math.max(-.2,Math.min(.65,gn+e*.004)),Us()});function xd(i){if(di.delete(i.pointerId),di.size<2&&(sr=null),!!Cs&&(Cs=!1,!Ql&&Uc<6&&i.target===We.domElement&&je==="explore")){const t=new yt(i.clientX/window.innerWidth*2-1,-(i.clientY/window.innerHeight)*2+1);du.setFromCamera(t,pn);const e=new F;if(du.ray.intersectPlane(HM,e)){const n=Math.hypot(e.x-at.x,e.z-at.z);if(n>25&&n<3500){const{lat:s,lon:r}=Ho.xzToLatLon(e.x,e.z);ai(s,r,"Dropped Pin",`${s.toFixed(4)}, ${r.toFixed(4)}`)}}}}window.addEventListener("pointerup",xd);window.addEventListener("pointercancel",xd);const fu=new F(0,38,44),pu=new F(0,0,-45);function GM(i,t=!1){!Cs&&Math.abs(at.speedMps)>1&&!vn&&(Tn*=Math.pow(.22,i),gn*=Math.pow(.22,i),Math.abs(Tn)<.02&&Math.abs(gn)<.02&&Us()),lo=t?_r:lo+(_r-lo)*Math.min(1,i*8.5);const e=lo,n=new F,s=new F;let r=48;if(vn&&at.route&&at.route.points.length>=2){let a=1/0,l=-1/0,c=1/0,h=-1/0;for(const L of at.route.points)L.x<a&&(a=L.x),L.x>l&&(l=L.x),L.z<c&&(c=L.z),L.z>h&&(h=L.z);const u=(a+l)*.5,d=(c+h)*.5,f=Math.max(180,l-a),g=Math.max(220,h-c),x=Math.tan(46*Math.PI/360),m=g*1.72/(2*x),p=f*1.48/(2*x*Math.max(.45,pn.aspect)),y=Math.min(2500,Math.max(260,m,p)*e),M=y*.24;n.set(u+Math.sin(Tn)*M,y,d+Math.cos(Tn)*M+g*.14),s.set(u,0,d+g*.12),r=46;const v=Math.max(3.2,y/95);me.fog.near=$t.fogNear*v,me.fog.far=$t.fogFar*v,on.setFogRange(me.fog.near,me.fog.far)}else{const a=mr[ko].id,l=at.heading+Tn,c=Math.sin(l),h=-Math.cos(l),u=Math.min(1,Math.abs(at.speedMps)/28),d=!at.route&&(je==="explore"||je==="search"),f=Math.max(1,e*(d?1.35:.92));if(me.fog.near=$t.fogNear*f,me.fog.far=$t.fogFar*f,on.setFogRange(me.fog.near,me.fog.far),d&&a==="chase"){const g=66*e,x=(96+gn*40)*e,m=14*e;n.set(at.x-c*g,x,at.z-h*g),s.set(at.x+c*m,0,at.z+h*m),r=46}else if(a==="chase"){const g=(36+u*10)*e,x=(30+u*6+gn*28)*e,m=(29+u*14)*Math.min(2,.58+.42*e);n.set(at.x-c*g,x,at.z-h*g),s.set(at.x+c*m,2,at.z+h*m),r=47+u*4}else if(a==="drone"){const g=175*e;n.set(at.x-c*14*e,g,at.z-h*14*e),s.set(at.x+c*12*e,0,at.z+h*12*e),r=48}else{const g=18.5*e,x=(10.2+gn*12)*e,m=30*Math.min(2,.6+.4*e);n.set(at.x-c*g,x,at.z-h*g),s.set(at.x+c*m,2,at.z+h*m),r=55}}const o=t?1:Math.min(1,i*6);fu.lerp(n,o),pu.lerp(s,t?1:Math.min(1,i*8)),pn.position.copy(fu),pn.lookAt(pu),Math.abs(pn.fov-r)>.05&&(pn.fov+=(r-pn.fov)*(t?1:Math.min(1,i*5)),pn.updateProjectionMatrix())}window.NavBridge={setGps(i){at.driveMode!=="gps"&&Fi("gps");const t=at.ingestGpsFix(i);t!=null&&t.jumped&&(on.reset(),Wi.reset(),at.reprojectRoute(),at.route&&Ze.setRoute(at.route.points,at.route.steps,at.route.stops)),bc.classList.add("live"),Tc.textContent=`GPS · ${i.lat.toFixed(4)}, ${i.lon.toFixed(4)}`},setTheme(i){Vo(i==="night"||i==="dark"?"night":"day")},setSatellite(i){Sr(!!i,!0)},setZoom(i){Lc(Number(i)||1)},setDestination(i,t,e){return ai(i,t,e||"Destination","",{autoStart:!0})},cancelNavigation(){wr(!0)},setCamera(i){Wo(i)}};window.addEventListener("resize",()=>{pn.aspect=window.innerWidth/window.innerHeight,pn.updateProjectionMatrix(),We.setSize(window.innerWidth,window.innerHeight)});let tc=performance.now(),Ha=0,co=0,fn=!0,VM=0,rr=!1;window.__setPaused=i=>{rr=!!i,rr||(tc=performance.now(),requestAnimationFrame(Fo))};function WM(i){const t=be==="interchange"?1:2;if(be&&on._countLoadedTiles()>=t&&++VM>=4){rr=!0,window.__snapshotReady=!0,document.body.dataset.snapshotReady="true";return}rr||(Pc||i>90?setTimeout(()=>{rr||requestAnimationFrame(Fo)},160):requestAnimationFrame(Fo))}function Fo(i){const t=performance.now(),e=Math.max(.001,(i-tc)/1e3),n=Math.min(e,.1);tc=i;const s=i*.001;if(Ha++,co+=e,co>=.5){const c=Math.round(Ha/co);Pc||be||c<12?Oa.classList.add("hidden"):(Oa.classList.remove("hidden"),Oa.textContent=`${c} fps`),Ha=0,co=0}const r=at.update(n);ps.position.set(at.x,0,at.z),on.update(s),Vi.position.set(at.x+$t.sunPos[0],$t.sunPos[1],at.z+$t.sunPos[2]),Vi.target.position.set(at.x,0,at.z),on.updateAround(at.lat,at.lon,at.x,at.z),Wi.updateAround(at.lat,at.lon),dd.update(at.x,at.z,at.heading,at.speedMps,at.steer,at.braking,n),Ze.update(s,at.routeProgressDist),GM(n,fn),fn=!1,We.render(me,pn),UM.render(pn,on.getStreetLabels(),at.x,at.z,$t,at.route);const o=Math.round(r.speedMps*2.23694);fM.textContent=String(o);const a=je==="navigating"||je==="along-route"||o>0;if(dM.classList.toggle("hidden",!a),r.hasRoute&&r.isNavigating){const c=(r.roadName||r.destLabel||"").replace(/\bStreet\b/g,"St").replace(/\bAvenue\b/g,"Ave").replace(/\bBoulevard\b/g,"Blvd"),h=r.roadName?r.instruction.replace(new RegExp(`\\s+onto\\s+${r.roadName.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}$`,"i"),""):r.instruction;J_.textContent=r.arrived?"Arrived":mi(r.distToTurn),K_.textContent=c,Q_.textContent=h,j_.innerHTML=Yl(r.maneuverType,r.maneuverModifier,34),r.thenType&&!r.arrived?(ru.classList.remove("hidden"),tM.innerHTML=Yl(r.thenType,r.thenModifier,16)):ru.classList.add("hidden"),CM.textContent=r.arrived?"Arrived":zo(r.remainingSec),RM.textContent=r.arrived?r.destLabel:mi(r.remainingDist),PM.textContent=r.arrived?"Done":Go(r.remainingSec),hd.textContent=r.arrived?"Done":"End"}const l=performance.now()-t;WM(l)}async function XM(){var e;Vo(Ii),Wo(mr[ko].id);const i=be==="waterfront"?Li.sfWaterfront:be==="bay"?Li.sfBay:be==="interchange"?Li.seattleInterchange:Li.sf;if(await Dc(i.lat,i.lon,i.label,!1),be==="sat"&&Sr(!0,!0),requestAnimationFrame(Fo),be){if(be==="ux-explore"){Te("explore"),fn=!0;return}if(be==="ux-search"){$o(),fn=!0;return}if(be==="ux-preview"){await ai(i.destLat,i.destLon,i.destName,"Telegraph Hill, San Francisco",{autoStart:!1}),fn=!0;return}if(be==="ux-along"){await ai(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),Ns("coffee","coffee"),fn=!0;return}if(be==="ux-layers"){Te("explore"),gi(!0),fn=!0;return}if(be==="ux-steps"){await ai(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),Is(!0),fn=!0;return}if(be==="ux-drawer"){await ai(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),Fs(!0),fn=!0;return}await ai(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),fn=!0;return}let t=!1;try{(e=navigator.permissions)!=null&&e.query&&(t=(await navigator.permissions.query({name:"geolocation"})).state==="granted")}catch{t=!1}t&&await qo(!0),Te("explore"),fn=!0}XM();
