(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Mc="174",Wd=0,Qc=1,Xd=2,Nh=1,qd=2,ri=3,Li=0,on=1,qe=2,Ci=0,Bs=1,ll=2,tu=3,eu=4,$d=5,Wi=100,Yd=101,Zd=102,jd=103,Jd=104,Kd=200,Qd=201,tf=202,ef=203,cl=204,ul=205,nf=206,sf=207,rf=208,of=209,af=210,lf=211,cf=212,uf=213,hf=214,hl=0,dl=1,fl=2,Vs=3,pl=4,ml=5,gl=6,xl=7,yc=0,df=1,ff=2,Ri=0,pf=1,mf=2,gf=3,Oh=4,xf=5,vf=6,_f=7,Bh=300,Ws=301,Xs=302,vl=303,_l=304,ra=306,ko=1e3,Yn=1001,Ml=1002,vn=1003,Mf=1004,Wr=1005,On=1006,ga=1007,Ti=1008,fi=1009,zh=1010,kh=1011,Tr=1012,Sc=1013,Qi=1014,Zn=1015,kr=1016,wc=1017,bc=1018,qs=1020,Gh=35902,Hh=1021,Vh=1022,Bn=1023,Wh=1024,Xh=1025,zs=1026,$s=1027,Ec=1028,Tc=1029,qh=1030,Ac=1031,Cc=1033,Ro=33776,Po=33777,Lo=33778,Do=33779,yl=35840,Sl=35841,wl=35842,bl=35843,El=36196,Tl=37492,Al=37496,Cl=37808,Rl=37809,Pl=37810,Ll=37811,Dl=37812,Il=37813,Fl=37814,Ul=37815,Nl=37816,Ol=37817,Bl=37818,zl=37819,kl=37820,Gl=37821,Io=36492,Hl=36494,Vl=36495,$h=36283,Wl=36284,Xl=36285,ql=36286,yf=3200,Sf=3201,Rc=0,wf=1,bi="",nn="srgb",Ys="srgb-linear",Go="linear",Se="srgb",ds=7680,bf=7681,Ef=517,nu=519,Tf=512,Af=513,Cf=514,Yh=515,Rf=516,Pf=517,Lf=518,Df=519,iu=35044,su="300 es",ai=2e3,Ho=2001;class tr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],xa=Math.PI/180,$l=180/Math.PI;function er(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Je[i&255]+Je[i>>8&255]+Je[i>>16&255]+Je[i>>24&255]+"-"+Je[t&255]+Je[t>>8&255]+"-"+Je[t>>16&15|64]+Je[t>>24&255]+"-"+Je[e&63|128]+Je[e>>8&255]+"-"+Je[e>>16&255]+Je[e>>24&255]+Je[n&255]+Je[n>>8&255]+Je[n>>16&255]+Je[n>>24&255]).toLowerCase()}function oe(i,t,e){return Math.max(t,Math.min(e,i))}function If(i,t){return(i%t+t)%t}function va(i,t,e){return(1-e)*i+e*t}function ar(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function cn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class gt{constructor(t=0,e=0){gt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ee{constructor(t,e,n,s,r,o,a,l,c){ee.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],g=n[8],v=s[0],p=s[3],m=s[6],y=s[1],M=s[4],x=s[7],D=s[2],E=s[5],T=s[8];return r[0]=o*v+a*y+l*D,r[3]=o*p+a*M+l*E,r[6]=o*m+a*x+l*T,r[1]=c*v+u*y+h*D,r[4]=c*p+u*M+h*E,r[7]=c*m+u*x+h*T,r[2]=d*v+f*y+g*D,r[5]=d*p+f*M+g*E,r[8]=d*m+f*x+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*o*u-e*a*c-n*r*u+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=u*o-a*c,d=a*l-u*r,f=c*r-o*l,g=e*h+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=h*v,t[1]=(s*c-u*n)*v,t[2]=(a*n-s*o)*v,t[3]=d*v,t[4]=(u*e-s*l)*v,t[5]=(s*r-a*e)*v,t[6]=f*v,t[7]=(n*l-c*e)*v,t[8]=(o*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(_a.makeScale(t,e)),this}rotate(t){return this.premultiply(_a.makeRotation(-t)),this}translate(t,e){return this.premultiply(_a.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const _a=new ee;function Zh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Vo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ff(){const i=Vo("canvas");return i.style.display="block",i}const ru={};function Hi(i){i in ru||(ru[i]=!0,console.warn(i))}function Uf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Nf(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Of(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const ou=new ee().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),au=new ee().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bf(){const i={enabled:!0,workingColorSpace:Ys,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Se&&(s.r=di(s.r),s.g=di(s.g),s.b=di(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Se&&(s.r=ks(s.r),s.g=ks(s.g),s.b=ks(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===bi?Go:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ys]:{primaries:t,whitePoint:n,transfer:Go,toXYZ:ou,fromXYZ:au,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:t,whitePoint:n,transfer:Se,toXYZ:ou,fromXYZ:au,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),i}const xe=Bf();function di(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ks(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let fs;class zf{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{fs===void 0&&(fs=Vo("canvas")),fs.width=t.width,fs.height=t.height;const n=fs.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=fs}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Vo("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=di(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(di(e[n]/255)*255):e[n]=di(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let kf=0;class Pc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:kf++}),this.uuid=er(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ma(s[o].image)):r.push(Ma(s[o]))}else r=Ma(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function Ma(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?zf.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Gf=0;class Ze extends tr{constructor(t=Ze.DEFAULT_IMAGE,e=Ze.DEFAULT_MAPPING,n=Yn,s=Yn,r=On,o=Ti,a=Bn,l=fi,c=Ze.DEFAULT_ANISOTROPY,u=bi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gf++}),this.uuid=er(),this.name="",this.source=new Pc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new gt(0,0),this.repeat=new gt(1,1),this.center=new gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ee,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Bh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ko:t.x=t.x-Math.floor(t.x);break;case Yn:t.x=t.x<0?0:1;break;case Ml:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ko:t.y=t.y-Math.floor(t.y);break;case Yn:t.y=t.y<0?0:1;break;case Ml:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ze.DEFAULT_IMAGE=null;Ze.DEFAULT_MAPPING=Bh;Ze.DEFAULT_ANISOTROPY=1;class Le{constructor(t=0,e=0,n=0,s=1){Le.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],g=l[9],v=l[2],p=l[6],m=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+v)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const M=(c+1)/2,x=(f+1)/2,D=(m+1)/2,E=(u+d)/4,T=(h+v)/4,P=(g+p)/4;return M>x&&M>D?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=E/n,r=T/n):x>D?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=E/s,r=P/s):D<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(D),n=T/r,s=P/r),this.set(n,s,r,e),this}let y=Math.sqrt((p-g)*(p-g)+(h-v)*(h-v)+(d-u)*(d-u));return Math.abs(y)<.001&&(y=1),this.x=(p-g)/y,this.y=(h-v)/y,this.z=(d-u)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this.w=oe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this.w=oe(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Hf extends tr{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Le(0,0,t,e),this.scissorTest=!1,this.viewport=new Le(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:On,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ze(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new Pc(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ts extends Hf{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class jh extends Ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=vn,this.minFilter=vn,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Vf extends Ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=vn,this.minFilter=vn,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class os{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3];const d=r[o+0],f=r[o+1],g=r[o+2],v=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=v;return}if(h!==v||l!==d||c!==f||u!==g){let p=1-a;const m=l*d+c*f+u*g+h*v,y=m>=0?1:-1,M=1-m*m;if(M>Number.EPSILON){const D=Math.sqrt(M),E=Math.atan2(D,m*y);p=Math.sin(p*E)/D,a=Math.sin(a*E)/D}const x=a*y;if(l=l*p+d*x,c=c*p+f*x,u=u*p+g*x,h=h*p+v*x,p===1-a){const D=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=D,c*=D,u*=D,h*=D}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[o],d=r[o+1],f=r[o+2],g=r[o+3];return t[e]=a*g+u*h+l*f-c*d,t[e+1]=l*g+u*d+c*h-a*f,t[e+2]=c*g+u*f+a*d-l*h,t[e+3]=u*g-a*h-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),h=a(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=d*u*h+c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h-d*f*g;break;case"YXZ":this._x=d*u*h+c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h+d*f*g;break;case"ZXY":this._x=d*u*h-c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h-d*f*g;break;case"ZYX":this._x=d*u*h-c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h+d*f*g;break;case"YZX":this._x=d*u*h+c*f*g,this._y=c*f*h+d*u*g,this._z=c*u*g-d*f*h,this._w=c*u*h-d*f*g;break;case"XZY":this._x=d*u*h-c*f*g,this._y=c*f*h-d*u*g,this._z=c*u*g+d*f*h,this._w=c*u*h+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],u=e[6],h=e[10],d=n+a+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>h){const f=2*Math.sqrt(1+n-a-h);this._w=(u-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>h){const f=2*Math.sqrt(1+a-n-h);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+h-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(oe(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-n*c,this._z=r*u+o*c+n*l-s*a,this._w=o*u-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const f=1-e;return this._w=f*o+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,a),h=Math.sin((1-e)*u)/c,d=Math.sin(e*u)/c;return this._w=o*h+this._w*d,this._x=n*h+this._x*d,this._y=s*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(t=0,e=0,n=0){I.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(lu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(lu.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+l*c+o*h-a*u,this.y=n+l*u+a*c-r*h,this.z=s+l*h+r*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ya.copy(this).projectOnVector(t),this.sub(ya)}reflect(t){return this.sub(ya.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ya=new I,lu=new os;class as{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Pn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Pn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Pn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Pn):Pn.fromBufferAttribute(r,o),Pn.applyMatrix4(t.matrixWorld),this.expandByPoint(Pn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Xr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Xr.copy(n.boundingBox)),Xr.applyMatrix4(t.matrixWorld),this.union(Xr)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Pn),Pn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(lr),qr.subVectors(this.max,lr),ps.subVectors(t.a,lr),ms.subVectors(t.b,lr),gs.subVectors(t.c,lr),xi.subVectors(ms,ps),vi.subVectors(gs,ms),Ui.subVectors(ps,gs);let e=[0,-xi.z,xi.y,0,-vi.z,vi.y,0,-Ui.z,Ui.y,xi.z,0,-xi.x,vi.z,0,-vi.x,Ui.z,0,-Ui.x,-xi.y,xi.x,0,-vi.y,vi.x,0,-Ui.y,Ui.x,0];return!Sa(e,ps,ms,gs,qr)||(e=[1,0,0,0,1,0,0,0,1],!Sa(e,ps,ms,gs,qr))?!1:($r.crossVectors(xi,vi),e=[$r.x,$r.y,$r.z],Sa(e,ps,ms,gs,qr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Pn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Pn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Qn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Qn=[new I,new I,new I,new I,new I,new I,new I,new I],Pn=new I,Xr=new as,ps=new I,ms=new I,gs=new I,xi=new I,vi=new I,Ui=new I,lr=new I,qr=new I,$r=new I,Ni=new I;function Sa(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ni.fromArray(i,r);const a=s.x*Math.abs(Ni.x)+s.y*Math.abs(Ni.y)+s.z*Math.abs(Ni.z),l=t.dot(Ni),c=e.dot(Ni),u=n.dot(Ni);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}const Wf=new as,cr=new I,wa=new I;class nr{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Wf.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;cr.subVectors(t,this.center);const e=cr.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(cr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(wa.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(cr.copy(t.center).add(wa)),this.expandByPoint(cr.copy(t.center).sub(wa))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const ti=new I,ba=new I,Yr=new I,_i=new I,Ea=new I,Zr=new I,Ta=new I;class Lc{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ti)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=ti.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ti.copy(this.origin).addScaledVector(this.direction,e),ti.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){ba.copy(t).add(e).multiplyScalar(.5),Yr.copy(e).sub(t).normalize(),_i.copy(this.origin).sub(ba);const r=t.distanceTo(e)*.5,o=-this.direction.dot(Yr),a=_i.dot(this.direction),l=-_i.dot(Yr),c=_i.lengthSq(),u=Math.abs(1-o*o);let h,d,f,g;if(u>0)if(h=o*l-a,d=o*a-l,g=r*u,h>=0)if(d>=-g)if(d<=g){const v=1/u;h*=v,d*=v,f=h*(h+o*d+2*a)+d*(o*h+d+2*l)+c}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d<=-g?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c):d<=g?(h=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(ba).addScaledVector(Yr,d),f}intersectSphere(t,e){ti.subVectors(t.center,this.origin);const n=ti.dot(this.direction),s=ti.dot(ti)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-d.z)*h,l=(t.max.z-d.z)*h):(a=(t.max.z-d.z)*h,l=(t.min.z-d.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ti)!==null}intersectTriangle(t,e,n,s,r){Ea.subVectors(e,t),Zr.subVectors(n,t),Ta.crossVectors(Ea,Zr);let o=this.direction.dot(Ta),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;_i.subVectors(this.origin,t);const l=a*this.direction.dot(Zr.crossVectors(_i,Zr));if(l<0)return null;const c=a*this.direction.dot(Ea.cross(_i));if(c<0||l+c>o)return null;const u=-a*_i.dot(Ta);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ye{constructor(t,e,n,s,r,o,a,l,c,u,h,d,f,g,v,p){ye.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,u,h,d,f,g,v,p)}set(t,e,n,s,r,o,a,l,c,u,h,d,f,g,v,p){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=u,m[10]=h,m[14]=d,m[3]=f,m[7]=g,m[11]=v,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ye().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/xs.setFromMatrixColumn(t,0).length(),r=1/xs.setFromMatrixColumn(t,1).length(),o=1/xs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const d=o*u,f=o*h,g=a*u,v=a*h;e[0]=l*u,e[4]=-l*h,e[8]=c,e[1]=f+g*c,e[5]=d-v*c,e[9]=-a*l,e[2]=v-d*c,e[6]=g+f*c,e[10]=o*l}else if(t.order==="YXZ"){const d=l*u,f=l*h,g=c*u,v=c*h;e[0]=d+v*a,e[4]=g*a-f,e[8]=o*c,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=f*a-g,e[6]=v+d*a,e[10]=o*l}else if(t.order==="ZXY"){const d=l*u,f=l*h,g=c*u,v=c*h;e[0]=d-v*a,e[4]=-o*h,e[8]=g+f*a,e[1]=f+g*a,e[5]=o*u,e[9]=v-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const d=o*u,f=o*h,g=a*u,v=a*h;e[0]=l*u,e[4]=g*c-f,e[8]=d*c+v,e[1]=l*h,e[5]=v*c+d,e[9]=f*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const d=o*l,f=o*c,g=a*l,v=a*c;e[0]=l*u,e[4]=v-d*h,e[8]=g*h+f,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-c*u,e[6]=f*h+g,e[10]=d-v*h}else if(t.order==="XZY"){const d=o*l,f=o*c,g=a*l,v=a*c;e[0]=l*u,e[4]=-h,e[8]=c*u,e[1]=d*h+v,e[5]=o*u,e[9]=f*h-g,e[2]=g*h-f,e[6]=a*u,e[10]=v*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xf,t,qf)}lookAt(t,e,n){const s=this.elements;return fn.subVectors(t,e),fn.lengthSq()===0&&(fn.z=1),fn.normalize(),Mi.crossVectors(n,fn),Mi.lengthSq()===0&&(Math.abs(n.z)===1?fn.x+=1e-4:fn.z+=1e-4,fn.normalize(),Mi.crossVectors(n,fn)),Mi.normalize(),jr.crossVectors(fn,Mi),s[0]=Mi.x,s[4]=jr.x,s[8]=fn.x,s[1]=Mi.y,s[5]=jr.y,s[9]=fn.y,s[2]=Mi.z,s[6]=jr.z,s[10]=fn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],g=n[2],v=n[6],p=n[10],m=n[14],y=n[3],M=n[7],x=n[11],D=n[15],E=s[0],T=s[4],P=s[8],S=s[12],_=s[1],L=s[5],z=s[9],U=s[13],k=s[2],V=s[6],H=s[10],K=s[14],Y=s[3],ut=s[7],pt=s[11],bt=s[15];return r[0]=o*E+a*_+l*k+c*Y,r[4]=o*T+a*L+l*V+c*ut,r[8]=o*P+a*z+l*H+c*pt,r[12]=o*S+a*U+l*K+c*bt,r[1]=u*E+h*_+d*k+f*Y,r[5]=u*T+h*L+d*V+f*ut,r[9]=u*P+h*z+d*H+f*pt,r[13]=u*S+h*U+d*K+f*bt,r[2]=g*E+v*_+p*k+m*Y,r[6]=g*T+v*L+p*V+m*ut,r[10]=g*P+v*z+p*H+m*pt,r[14]=g*S+v*U+p*K+m*bt,r[3]=y*E+M*_+x*k+D*Y,r[7]=y*T+M*L+x*V+D*ut,r[11]=y*P+M*z+x*H+D*pt,r[15]=y*S+M*U+x*K+D*bt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],u=t[2],h=t[6],d=t[10],f=t[14],g=t[3],v=t[7],p=t[11],m=t[15];return g*(+r*l*h-s*c*h-r*a*d+n*c*d+s*a*f-n*l*f)+v*(+e*l*f-e*c*d+r*o*d-s*o*f+s*c*u-r*l*u)+p*(+e*c*h-e*a*f-r*o*h+n*o*f+r*a*u-n*c*u)+m*(-s*a*u-e*l*h+e*a*d+s*o*h-n*o*d+n*l*u)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=t[9],d=t[10],f=t[11],g=t[12],v=t[13],p=t[14],m=t[15],y=h*p*c-v*d*c+v*l*f-a*p*f-h*l*m+a*d*m,M=g*d*c-u*p*c-g*l*f+o*p*f+u*l*m-o*d*m,x=u*v*c-g*h*c+g*a*f-o*v*f-u*a*m+o*h*m,D=g*h*l-u*v*l-g*a*d+o*v*d+u*a*p-o*h*p,E=e*y+n*M+s*x+r*D;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/E;return t[0]=y*T,t[1]=(v*d*r-h*p*r-v*s*f+n*p*f+h*s*m-n*d*m)*T,t[2]=(a*p*r-v*l*r+v*s*c-n*p*c-a*s*m+n*l*m)*T,t[3]=(h*l*r-a*d*r-h*s*c+n*d*c+a*s*f-n*l*f)*T,t[4]=M*T,t[5]=(u*p*r-g*d*r+g*s*f-e*p*f-u*s*m+e*d*m)*T,t[6]=(g*l*r-o*p*r-g*s*c+e*p*c+o*s*m-e*l*m)*T,t[7]=(o*d*r-u*l*r+u*s*c-e*d*c-o*s*f+e*l*f)*T,t[8]=x*T,t[9]=(g*h*r-u*v*r-g*n*f+e*v*f+u*n*m-e*h*m)*T,t[10]=(o*v*r-g*a*r+g*n*c-e*v*c-o*n*m+e*a*m)*T,t[11]=(u*a*r-o*h*r-u*n*c+e*h*c+o*n*f-e*a*f)*T,t[12]=D*T,t[13]=(u*v*s-g*h*s+g*n*d-e*v*d-u*n*p+e*h*p)*T,t[14]=(g*a*s-o*v*s-g*n*l+e*v*l+o*n*p-e*a*p)*T,t[15]=(o*h*s-u*a*s+u*n*l-e*h*l-o*n*d+e*a*d)*T,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,u=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,u=o+o,h=a+a,d=r*c,f=r*u,g=r*h,v=o*u,p=o*h,m=a*h,y=l*c,M=l*u,x=l*h,D=n.x,E=n.y,T=n.z;return s[0]=(1-(v+m))*D,s[1]=(f+x)*D,s[2]=(g-M)*D,s[3]=0,s[4]=(f-x)*E,s[5]=(1-(d+m))*E,s[6]=(p+y)*E,s[7]=0,s[8]=(g+M)*T,s[9]=(p-y)*T,s[10]=(1-(d+v))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=xs.set(s[0],s[1],s[2]).length();const o=xs.set(s[4],s[5],s[6]).length(),a=xs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Ln.copy(this);const c=1/r,u=1/o,h=1/a;return Ln.elements[0]*=c,Ln.elements[1]*=c,Ln.elements[2]*=c,Ln.elements[4]*=u,Ln.elements[5]*=u,Ln.elements[6]*=u,Ln.elements[8]*=h,Ln.elements[9]*=h,Ln.elements[10]*=h,e.setFromRotationMatrix(Ln),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=ai){const l=this.elements,c=2*r/(e-t),u=2*r/(n-s),h=(e+t)/(e-t),d=(n+s)/(n-s);let f,g;if(a===ai)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Ho)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=ai){const l=this.elements,c=1/(e-t),u=1/(n-s),h=1/(o-r),d=(e+t)*c,f=(n+s)*u;let g,v;if(a===ai)g=(o+r)*h,v=-2*h;else if(a===Ho)g=r*h,v=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const xs=new I,Ln=new ye,Xf=new I(0,0,0),qf=new I(1,1,1),Mi=new I,jr=new I,fn=new I,cu=new ye,uu=new os;class An{constructor(t=0,e=0,n=0,s=An.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(oe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(oe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return cu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(cu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return uu.setFromEuler(this),this.setFromQuaternion(uu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}An.DEFAULT_ORDER="XYZ";class Dc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let $f=0;const hu=new I,vs=new os,ei=new ye,Jr=new I,ur=new I,Yf=new I,Zf=new os,du=new I(1,0,0),fu=new I(0,1,0),pu=new I(0,0,1),mu={type:"added"},jf={type:"removed"},_s={type:"childadded",child:null},Aa={type:"childremoved",child:null};class Ie extends tr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$f++}),this.uuid=er(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ie.DEFAULT_UP.clone();const t=new I,e=new An,n=new os,s=new I(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ye},normalMatrix:{value:new ee}}),this.matrix=new ye,this.matrixWorld=new ye,this.matrixAutoUpdate=Ie.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ie.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Dc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return vs.setFromAxisAngle(t,e),this.quaternion.multiply(vs),this}rotateOnWorldAxis(t,e){return vs.setFromAxisAngle(t,e),this.quaternion.premultiply(vs),this}rotateX(t){return this.rotateOnAxis(du,t)}rotateY(t){return this.rotateOnAxis(fu,t)}rotateZ(t){return this.rotateOnAxis(pu,t)}translateOnAxis(t,e){return hu.copy(t).applyQuaternion(this.quaternion),this.position.add(hu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(du,t)}translateY(t){return this.translateOnAxis(fu,t)}translateZ(t){return this.translateOnAxis(pu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ei.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Jr.copy(t):Jr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ei.lookAt(ur,Jr,this.up):ei.lookAt(Jr,ur,this.up),this.quaternion.setFromRotationMatrix(ei),s&&(ei.extractRotation(s.matrixWorld),vs.setFromRotationMatrix(ei),this.quaternion.premultiply(vs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(mu),_s.child=t,this.dispatchEvent(_s),_s.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(jf),Aa.child=t,this.dispatchEvent(Aa),Aa.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ei.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ei.multiply(t.parent.matrixWorld)),t.applyMatrix4(ei),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(mu),_s.child=t,this.dispatchEvent(_s),_s.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ur,t,Yf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ur,Zf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),f=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const l=[];for(const c in a){const u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}Ie.DEFAULT_UP=new I(0,1,0);Ie.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ie.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Dn=new I,ni=new I,Ca=new I,ii=new I,Ms=new I,ys=new I,gu=new I,Ra=new I,Pa=new I,La=new I,Da=new Le,Ia=new Le,Fa=new Le;class Un{constructor(t=new I,e=new I,n=new I){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Dn.subVectors(t,e),s.cross(Dn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Dn.subVectors(s,e),ni.subVectors(n,e),Ca.subVectors(t,e);const o=Dn.dot(Dn),a=Dn.dot(ni),l=Dn.dot(Ca),c=ni.dot(ni),u=ni.dot(Ca),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;const d=1/h,f=(c*l-a*u)*d,g=(o*u-a*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ii)===null?!1:ii.x>=0&&ii.y>=0&&ii.x+ii.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,ii)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ii.x),l.addScaledVector(o,ii.y),l.addScaledVector(a,ii.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Da.setScalar(0),Ia.setScalar(0),Fa.setScalar(0),Da.fromBufferAttribute(t,e),Ia.fromBufferAttribute(t,n),Fa.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Da,r.x),o.addScaledVector(Ia,r.y),o.addScaledVector(Fa,r.z),o}static isFrontFacing(t,e,n,s){return Dn.subVectors(n,e),ni.subVectors(t,e),Dn.cross(ni).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Dn.subVectors(this.c,this.b),ni.subVectors(this.a,this.b),Dn.cross(ni).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Un.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Un.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Un.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Un.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Un.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;Ms.subVectors(s,n),ys.subVectors(r,n),Ra.subVectors(t,n);const l=Ms.dot(Ra),c=ys.dot(Ra);if(l<=0&&c<=0)return e.copy(n);Pa.subVectors(t,s);const u=Ms.dot(Pa),h=ys.dot(Pa);if(u>=0&&h<=u)return e.copy(s);const d=l*h-u*c;if(d<=0&&l>=0&&u<=0)return o=l/(l-u),e.copy(n).addScaledVector(Ms,o);La.subVectors(t,r);const f=Ms.dot(La),g=ys.dot(La);if(g>=0&&f<=g)return e.copy(r);const v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(ys,a);const p=u*g-f*h;if(p<=0&&h-u>=0&&f-g>=0)return gu.subVectors(r,s),a=(h-u)/(h-u+(f-g)),e.copy(s).addScaledVector(gu,a);const m=1/(p+v+d);return o=v*m,a=d*m,e.copy(n).addScaledVector(Ms,o).addScaledVector(ys,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Jh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},yi={h:0,s:0,l:0},Kr={h:0,s:0,l:0};function Ua(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Rt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,xe.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=xe.workingColorSpace){return this.r=t,this.g=e,this.b=n,xe.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=xe.workingColorSpace){if(t=If(t,1),e=oe(e,0,1),n=oe(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Ua(o,r,t+1/3),this.g=Ua(o,r,t),this.b=Ua(o,r,t-1/3)}return xe.toWorkingColorSpace(this,s),this}setStyle(t,e=nn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=nn){const n=Jh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=di(t.r),this.g=di(t.g),this.b=di(t.b),this}copyLinearToSRGB(t){return this.r=ks(t.r),this.g=ks(t.g),this.b=ks(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=nn){return xe.fromWorkingColorSpace(Ke.copy(this),t),Math.round(oe(Ke.r*255,0,255))*65536+Math.round(oe(Ke.g*255,0,255))*256+Math.round(oe(Ke.b*255,0,255))}getHexString(t=nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=xe.workingColorSpace){xe.fromWorkingColorSpace(Ke.copy(this),e);const n=Ke.r,s=Ke.g,r=Ke.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const u=(a+o)/2;if(a===o)l=0,c=0;else{const h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=xe.workingColorSpace){return xe.fromWorkingColorSpace(Ke.copy(this),e),t.r=Ke.r,t.g=Ke.g,t.b=Ke.b,t}getStyle(t=nn){xe.fromWorkingColorSpace(Ke.copy(this),t);const e=Ke.r,n=Ke.g,s=Ke.b;return t!==nn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(yi),this.setHSL(yi.h+t,yi.s+e,yi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(yi),t.getHSL(Kr);const n=va(yi.h,Kr.h,e),s=va(yi.s,Kr.s,e),r=va(yi.l,Kr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ke=new Rt;Rt.NAMES=Jh;let Jf=0;class ls extends tr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=er(),this.name="",this.type="Material",this.blending=Bs,this.side=Li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cl,this.blendDst=ul,this.blendEquation=Wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Rt(0,0,0),this.blendAlpha=0,this.depthFunc=Vs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=nu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ds,this.stencilZFail=ds,this.stencilZPass=ds,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Bs&&(n.blending=this.blending),this.side!==Li&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==cl&&(n.blendSrc=this.blendSrc),this.blendDst!==ul&&(n.blendDst=this.blendDst),this.blendEquation!==Wi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Vs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==nu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ds&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ds&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ds&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class he extends ls{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.combine=yc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ne=new I,Qr=new gt;let Kf=0;class Fe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Kf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=iu,this.updateRanges=[],this.gpuType=Zn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Qr.fromBufferAttribute(this,e),Qr.applyMatrix3(t),this.setXY(e,Qr.x,Qr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix3(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix4(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.applyNormalMatrix(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.transformDirection(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ar(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=cn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ar(e,this.array)),e}setX(t,e){return this.normalized&&(e=cn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ar(e,this.array)),e}setY(t,e){return this.normalized&&(e=cn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ar(e,this.array)),e}setZ(t,e){return this.normalized&&(e=cn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ar(e,this.array)),e}setW(t,e){return this.normalized&&(e=cn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=cn(e,this.array),n=cn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=cn(e,this.array),n=cn(n,this.array),s=cn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=cn(e,this.array),n=cn(n,this.array),s=cn(s,this.array),r=cn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==iu&&(t.usage=this.usage),t}}class Kh extends Fe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Qh extends Fe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class se extends Fe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Qf=0;const Sn=new ye,Na=new Ie,Ss=new I,pn=new as,hr=new as,Ve=new I;class Ce extends tr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Qf++}),this.uuid=er(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Zh(t)?Qh:Kh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new ee().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Sn.makeRotationFromQuaternion(t),this.applyMatrix4(Sn),this}rotateX(t){return Sn.makeRotationX(t),this.applyMatrix4(Sn),this}rotateY(t){return Sn.makeRotationY(t),this.applyMatrix4(Sn),this}rotateZ(t){return Sn.makeRotationZ(t),this.applyMatrix4(Sn),this}translate(t,e,n){return Sn.makeTranslation(t,e,n),this.applyMatrix4(Sn),this}scale(t,e,n){return Sn.makeScale(t,e,n),this.applyMatrix4(Sn),this}lookAt(t){return Na.lookAt(t),Na.updateMatrix(),this.applyMatrix4(Na.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ss).negate(),this.translate(Ss.x,Ss.y,Ss.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new se(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new as);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];pn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ve.addVectors(this.boundingBox.min,pn.min),this.boundingBox.expandByPoint(Ve),Ve.addVectors(this.boundingBox.max,pn.max),this.boundingBox.expandByPoint(Ve)):(this.boundingBox.expandByPoint(pn.min),this.boundingBox.expandByPoint(pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new nr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){const n=this.boundingSphere.center;if(pn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];hr.setFromBufferAttribute(a),this.morphTargetsRelative?(Ve.addVectors(pn.min,hr.min),pn.expandByPoint(Ve),Ve.addVectors(pn.max,hr.max),pn.expandByPoint(Ve)):(pn.expandByPoint(hr.min),pn.expandByPoint(hr.max))}pn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Ve.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ve));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)Ve.fromBufferAttribute(a,c),l&&(Ss.fromBufferAttribute(t,c),Ve.add(Ss)),s=Math.max(s,n.distanceToSquared(Ve))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Fe(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<n.count;P++)a[P]=new I,l[P]=new I;const c=new I,u=new I,h=new I,d=new gt,f=new gt,g=new gt,v=new I,p=new I;function m(P,S,_){c.fromBufferAttribute(n,P),u.fromBufferAttribute(n,S),h.fromBufferAttribute(n,_),d.fromBufferAttribute(r,P),f.fromBufferAttribute(r,S),g.fromBufferAttribute(r,_),u.sub(c),h.sub(c),f.sub(d),g.sub(d);const L=1/(f.x*g.y-g.x*f.y);isFinite(L)&&(v.copy(u).multiplyScalar(g.y).addScaledVector(h,-f.y).multiplyScalar(L),p.copy(h).multiplyScalar(f.x).addScaledVector(u,-g.x).multiplyScalar(L),a[P].add(v),a[S].add(v),a[_].add(v),l[P].add(p),l[S].add(p),l[_].add(p))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let P=0,S=y.length;P<S;++P){const _=y[P],L=_.start,z=_.count;for(let U=L,k=L+z;U<k;U+=3)m(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const M=new I,x=new I,D=new I,E=new I;function T(P){D.fromBufferAttribute(s,P),E.copy(D);const S=a[P];M.copy(S),M.sub(D.multiplyScalar(D.dot(S))).normalize(),x.crossVectors(E,S);const L=x.dot(l[P])<0?-1:1;o.setXYZW(P,M.x,M.y,M.z,L)}for(let P=0,S=y.length;P<S;++P){const _=y[P],L=_.start,z=_.count;for(let U=L,k=L+z;U<k;U+=3)T(t.getX(U+0)),T(t.getX(U+1)),T(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Fe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new I,r=new I,o=new I,a=new I,l=new I,c=new I,u=new I,h=new I;if(t)for(let d=0,f=t.count;d<f;d+=3){const g=t.getX(d+0),v=t.getX(d+1),p=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,p),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),a.add(u),l.add(u),c.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ve.fromBufferAttribute(t,e),Ve.normalize(),t.setXYZ(e,Ve.x,Ve.y,Ve.z)}toNonIndexed(){function t(a,l){const c=a.array,u=a.itemSize,h=a.normalized,d=new c.constructor(l.length*u);let f=0,g=0;for(let v=0,p=l.length;v<p;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*u;for(let m=0;m<u;m++)d[g++]=c[f++]}return new Fe(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ce,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let u=0,h=c.length;u<h;u++){const d=c[u],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){const f=c[h];u.push(f.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const u=s[c];this.setAttribute(c,u.clone(e))}const r=t.morphAttributes;for(const c in r){const u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,u=o.length;c<u;c++){const h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const xu=new ye,Oi=new Lc,to=new nr,vu=new I,eo=new I,no=new I,io=new I,Oa=new I,so=new I,_u=new I,ro=new I;class Jt extends Ie{constructor(t=new Ce,e=new he){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){so.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const u=a[l],h=r[l];u!==0&&(Oa.fromBufferAttribute(h,t),o?so.addScaledVector(Oa,u):so.addScaledVector(Oa.sub(e),u))}e.add(so)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),to.copy(n.boundingSphere),to.applyMatrix4(r),Oi.copy(t.ray).recast(t.near),!(to.containsPoint(Oi.origin)===!1&&(Oi.intersectSphere(to,vu)===null||Oi.origin.distanceToSquared(vu)>(t.far-t.near)**2))&&(xu.copy(r).invert(),Oi.copy(t.ray).applyMatrix4(xu),!(n.boundingBox!==null&&Oi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Oi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=o[p.materialIndex],y=Math.max(p.start,f.start),M=Math.min(a.count,Math.min(p.start+p.count,f.start+f.count));for(let x=y,D=M;x<D;x+=3){const E=a.getX(x),T=a.getX(x+1),P=a.getX(x+2);s=oo(this,m,t,n,c,u,h,E,T,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const y=a.getX(p),M=a.getX(p+1),x=a.getX(p+2);s=oo(this,o,t,n,c,u,h,y,M,x),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=o[p.materialIndex],y=Math.max(p.start,f.start),M=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let x=y,D=M;x<D;x+=3){const E=x,T=x+1,P=x+2;s=oo(this,m,t,n,c,u,h,E,T,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const y=p,M=p+1,x=p+2;s=oo(this,o,t,n,c,u,h,y,M,x),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}}function tp(i,t,e,n,s,r,o,a){let l;if(t.side===on?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Li,a),l===null)return null;ro.copy(a),ro.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(ro);return c<e.near||c>e.far?null:{distance:c,point:ro.clone(),object:i}}function oo(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,eo),i.getVertexPosition(l,no),i.getVertexPosition(c,io);const u=tp(i,t,e,n,eo,no,io,_u);if(u){const h=new I;Un.getBarycoord(_u,eo,no,io,h),s&&(u.uv=Un.getInterpolatedAttribute(s,a,l,c,h,new gt)),r&&(u.uv1=Un.getInterpolatedAttribute(r,a,l,c,h,new gt)),o&&(u.normal=Un.getInterpolatedAttribute(o,a,l,c,h,new I),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new I,materialIndex:0};Un.getNormal(eo,no,io,d.normal),u.face=d,u.barycoord=h}return u}class Di extends Ce{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],u=[],h=[];let d=0,f=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new se(c,3)),this.setAttribute("normal",new se(u,3)),this.setAttribute("uv",new se(h,2));function g(v,p,m,y,M,x,D,E,T,P,S){const _=x/T,L=D/P,z=x/2,U=D/2,k=E/2,V=T+1,H=P+1;let K=0,Y=0;const ut=new I;for(let pt=0;pt<H;pt++){const bt=pt*L-U;for(let Xt=0;Xt<V;Xt++){const ae=Xt*_-z;ut[v]=ae*y,ut[p]=bt*M,ut[m]=k,c.push(ut.x,ut.y,ut.z),ut[v]=0,ut[p]=0,ut[m]=E>0?1:-1,u.push(ut.x,ut.y,ut.z),h.push(Xt/T),h.push(1-pt/P),K+=1}}for(let pt=0;pt<P;pt++)for(let bt=0;bt<T;bt++){const Xt=d+bt+V*pt,ae=d+bt+V*(pt+1),et=d+(bt+1)+V*(pt+1),mt=d+(bt+1)+V*pt;l.push(Xt,ae,mt),l.push(ae,et,mt),Y+=6}a.addGroup(f,Y,S),f+=Y,d+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Di(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Zs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function en(i){const t={};for(let e=0;e<i.length;e++){const n=Zs(i[e]);for(const s in n)t[s]=n[s]}return t}function ep(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function td(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:xe.workingColorSpace}const np={clone:Zs,merge:en};var ip=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Qe extends ls{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ip,this.fragmentShader=sp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Zs(t.uniforms),this.uniformsGroups=ep(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class ed extends Ie{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ye,this.projectionMatrix=new ye,this.projectionMatrixInverse=new ye,this.coordinateSystem=ai}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Si=new I,Mu=new gt,yu=new gt;class wn extends ed{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=$l*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(xa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $l*2*Math.atan(Math.tan(xa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Si.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Si.x,Si.y).multiplyScalar(-t/Si.z),Si.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Si.x,Si.y).multiplyScalar(-t/Si.z)}getViewSize(t,e){return this.getViewBounds(t,Mu,yu),e.subVectors(yu,Mu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(xa*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ws=-90,bs=1;class rp extends Ie{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new wn(ws,bs,t,e);s.layers=this.layers,this.add(s);const r=new wn(ws,bs,t,e);r.layers=this.layers,this.add(r);const o=new wn(ws,bs,t,e);o.layers=this.layers,this.add(o);const a=new wn(ws,bs,t,e);a.layers=this.layers,this.add(a);const l=new wn(ws,bs,t,e);l.layers=this.layers,this.add(l);const c=new wn(ws,bs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===ai)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ho)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,s),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class nd extends Ze{constructor(t,e,n,s,r,o,a,l,c,u){t=t!==void 0?t:[],e=e!==void 0?e:Ws,super(t,e,n,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class op extends ts{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new nd(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:On}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Di(5,5,5),r=new Qe({name:"CubemapFromEquirect",uniforms:Zs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:on,blending:Ci});r.uniforms.tEquirect.value=e;const o=new Jt(s,r),a=e.minFilter;return e.minFilter===Ti&&(e.minFilter=On),new rp(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}class Ee extends Ie{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ap={type:"move"};class Ba{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ee,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ee,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ee,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const v of t.hand.values()){const p=e.getJointPose(v,n),m=this._getHandJoint(c,v);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ap)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ee;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Ic{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Rt(t),this.near=e,this.far=n}clone(){return new Ic(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class lp extends Ie{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new An,this.environmentIntensity=1,this.environmentRotation=new An,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class cp extends Ze{constructor(t=null,e=1,n=1,s,r,o,a,l,c=vn,u=vn,h,d){super(null,o,a,l,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Su extends Fe{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Es=new ye,wu=new ye,ao=[],bu=new as,up=new ye,dr=new Jt,fr=new nr;class Ts extends Jt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Su(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,up)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new as),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Es),bu.copy(t.boundingBox).applyMatrix4(Es),this.boundingBox.union(bu)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new nr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Es),fr.copy(t.boundingSphere).applyMatrix4(Es),this.boundingSphere.union(fr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(dr.geometry=this.geometry,dr.material=this.material,dr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fr.copy(this.boundingSphere),fr.applyMatrix4(n),t.ray.intersectsSphere(fr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Es),wu.multiplyMatrices(n,Es),dr.matrixWorld=wu,dr.raycast(t,ao);for(let o=0,a=ao.length;o<a;o++){const l=ao[o];l.instanceId=r,l.object=this,e.push(l)}ao.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Su(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new cp(new Float32Array(s*this.count),s,this.count,Ec,Zn));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const za=new I,hp=new I,dp=new ee;class wi{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=za.subVectors(n,e).cross(hp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(za),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||dp.getNormalMatrix(t),s=this.coplanarPoint(za).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Bi=new nr,lo=new I;class Fc{constructor(t=new wi,e=new wi,n=new wi,s=new wi,r=new wi,o=new wi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=ai){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],u=s[5],h=s[6],d=s[7],f=s[8],g=s[9],v=s[10],p=s[11],m=s[12],y=s[13],M=s[14],x=s[15];if(n[0].setComponents(l-r,d-c,p-f,x-m).normalize(),n[1].setComponents(l+r,d+c,p+f,x+m).normalize(),n[2].setComponents(l+o,d+u,p+g,x+y).normalize(),n[3].setComponents(l-o,d-u,p-g,x-y).normalize(),n[4].setComponents(l-a,d-h,p-v,x-M).normalize(),e===ai)n[5].setComponents(l+a,d+h,p+v,x+M).normalize();else if(e===Ho)n[5].setComponents(a,h,v,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Bi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Bi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Bi)}intersectsSprite(t){return Bi.center.set(0,0,0),Bi.radius=.7071067811865476,Bi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Bi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(lo.x=s.normal.x>0?t.max.x:t.min.x,lo.y=s.normal.y>0?t.max.y:t.min.y,lo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(lo)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class fp extends ls{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Rt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Wo=new I,Xo=new I,Eu=new ye,pr=new Lc,co=new nr,ka=new I,Tu=new I;class pp extends Ie{constructor(t=new Ce,e=new fp){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Wo.fromBufferAttribute(e,s-1),Xo.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Wo.distanceTo(Xo);t.setAttribute("lineDistance",new se(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),co.copy(n.boundingSphere),co.applyMatrix4(s),co.radius+=r,t.ray.intersectsSphere(co)===!1)return;Eu.copy(s).invert(),pr.copy(t.ray).applyMatrix4(Eu);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){const f=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let v=f,p=g-1;v<p;v+=c){const m=u.getX(v),y=u.getX(v+1),M=uo(this,t,pr,l,m,y,v);M&&e.push(M)}if(this.isLineLoop){const v=u.getX(g-1),p=u.getX(f),m=uo(this,t,pr,l,v,p,g-1);m&&e.push(m)}}else{const f=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let v=f,p=g-1;v<p;v+=c){const m=uo(this,t,pr,l,v,v+1,v);m&&e.push(m)}if(this.isLineLoop){const v=uo(this,t,pr,l,g-1,f,g-1);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function uo(i,t,e,n,s,r,o){const a=i.geometry.attributes.position;if(Wo.fromBufferAttribute(a,s),Xo.fromBufferAttribute(a,r),e.distanceSqToSegment(Wo,Xo,ka,Tu)>n)return;ka.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(ka);if(!(c<t.near||c>t.far))return{distance:c,point:Tu.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const Au=new I,Cu=new I;class mp extends pp{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Au.fromBufferAttribute(e,s),Cu.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Au.distanceTo(Cu);t.setAttribute("lineDistance",new se(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Zi extends Ze{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class id extends Ze{constructor(t,e,n,s,r,o,a,l,c,u=zs){if(u!==zs&&u!==$s)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===zs&&(n=Qi),n===void 0&&u===$s&&(n=qs),super(null,s,r,o,a,l,u,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:vn,this.minFilter=l!==void 0?l:vn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Pc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Kn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);const u=n[s],d=n[s+1]-u,f=(o-u)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new gt:new I);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new I,s=[],r=[],o=[],a=new I,l=new ye;for(let f=0;f<=t;f++){const g=f/t;s[f]=this.getTangentAt(g,new I)}r[0]=new I,o[0]=new I;let c=Number.MAX_VALUE;const u=Math.abs(s[0].x),h=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(oe(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(oe(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Uc extends Kn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new gt){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class gp extends Uc{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Nc(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,u,h){let d=(o-r)/c-(a-r)/(c+u)+(a-o)/u,f=(a-o)/u-(l-o)/(u+h)+(l-a)/h;d*=u,f*=u,s(o,a,d,f)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const ho=new I,Ga=new Nc,Ha=new Nc,Va=new Nc;class xp extends Kn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new I){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,u;this.closed||a>0?c=s[(a-1)%r]:(ho.subVectors(s[0],s[1]).add(s[0]),c=ho);const h=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(ho.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=ho),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(h),f),v=Math.pow(h.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(u),f);v<1e-4&&(v=1),g<1e-4&&(g=v),p<1e-4&&(p=v),Ga.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,g,v,p),Ha.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,g,v,p),Va.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,g,v,p)}else this.curveType==="catmullrom"&&(Ga.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),Ha.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),Va.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return n.set(Ga.calc(l),Ha.calc(l),Va.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new I().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Ru(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function vp(i,t){const e=1-i;return e*e*t}function _p(i,t){return 2*(1-i)*i*t}function Mp(i,t){return i*i*t}function yr(i,t,e,n){return vp(i,t)+_p(i,e)+Mp(i,n)}function yp(i,t){const e=1-i;return e*e*e*t}function Sp(i,t){const e=1-i;return 3*e*e*i*t}function wp(i,t){return 3*(1-i)*i*i*t}function bp(i,t){return i*i*i*t}function Sr(i,t,e,n,s){return yp(i,t)+Sp(i,e)+wp(i,n)+bp(i,s)}class sd extends Kn{constructor(t=new gt,e=new gt,n=new gt,s=new gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new gt){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Sr(t,s.x,r.x,o.x,a.x),Sr(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Ep extends Kn{constructor(t=new I,e=new I,n=new I,s=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new I){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Sr(t,s.x,r.x,o.x,a.x),Sr(t,s.y,r.y,o.y,a.y),Sr(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class rd extends Kn{constructor(t=new gt,e=new gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new gt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Tp extends Kn{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class od extends Kn{constructor(t=new gt,e=new gt,n=new gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new gt){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(yr(t,s.x,r.x,o.x),yr(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ap extends Kn{constructor(t=new I,e=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new I){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(yr(t,s.x,r.x,o.x),yr(t,s.y,r.y,o.y),yr(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ad extends Kn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new gt){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],u=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return n.set(Ru(a,l.x,c.x,u.x,h.x),Ru(a,l.y,c.y,u.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new gt().fromArray(s))}return this}}var Yl=Object.freeze({__proto__:null,ArcCurve:gp,CatmullRomCurve3:xp,CubicBezierCurve:sd,CubicBezierCurve3:Ep,EllipseCurve:Uc,LineCurve:rd,LineCurve3:Tp,QuadraticBezierCurve:od,QuadraticBezierCurve3:Ap,SplineCurve:ad});class Cp extends Kn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Yl[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){const u=l[c];n&&n.equals(u)||(e.push(u),n=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Yl[s.type]().fromJSON(s))}return this}}class Pu extends Cp{constructor(t){super(),this.type="Path",this.currentPoint=new gt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new rd(this.currentPoint.clone(),new gt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new od(this.currentPoint.clone(),new gt(t,e),new gt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new sd(this.currentPoint.clone(),new gt(t,e),new gt(n,s),new gt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new ad(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+c,e+u,n,s,r,o,a,l),this}absellipse(t,e,n,s,r,o,a,l){const c=new Uc(t,e,n,s,r,o,a,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Oc extends Ce{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],l=[],c=new I,u=new gt;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let h=0,d=3;h<=e;h++,d+=3){const f=n+h/e*s;c.x=t*Math.cos(f),c.y=t*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),u.x=(o[d]/t+1)/2,u.y=(o[d+1]/t+1)/2,l.push(u.x,u.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new se(o,3)),this.setAttribute("normal",new se(a,3)),this.setAttribute("uv",new se(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Oc(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class bn extends Ce{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const u=[],h=[],d=[],f=[];let g=0;const v=[],p=n/2;let m=0;y(),o===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(u),this.setAttribute("position",new se(h,3)),this.setAttribute("normal",new se(d,3)),this.setAttribute("uv",new se(f,2));function y(){const x=new I,D=new I;let E=0;const T=(e-t)/n;for(let P=0;P<=r;P++){const S=[],_=P/r,L=_*(e-t)+t;for(let z=0;z<=s;z++){const U=z/s,k=U*l+a,V=Math.sin(k),H=Math.cos(k);D.x=L*V,D.y=-_*n+p,D.z=L*H,h.push(D.x,D.y,D.z),x.set(V,T,H).normalize(),d.push(x.x,x.y,x.z),f.push(U,1-_),S.push(g++)}v.push(S)}for(let P=0;P<s;P++)for(let S=0;S<r;S++){const _=v[S][P],L=v[S+1][P],z=v[S+1][P+1],U=v[S][P+1];(t>0||S!==0)&&(u.push(_,L,U),E+=3),(e>0||S!==r-1)&&(u.push(L,z,U),E+=3)}c.addGroup(m,E,0),m+=E}function M(x){const D=g,E=new gt,T=new I;let P=0;const S=x===!0?t:e,_=x===!0?1:-1;for(let z=1;z<=s;z++)h.push(0,p*_,0),d.push(0,_,0),f.push(.5,.5),g++;const L=g;for(let z=0;z<=s;z++){const k=z/s*l+a,V=Math.cos(k),H=Math.sin(k);T.x=S*H,T.y=p*_,T.z=S*V,h.push(T.x,T.y,T.z),d.push(0,_,0),E.x=V*.5+.5,E.y=H*.5*_+.5,f.push(E.x,E.y),g++}for(let z=0;z<s;z++){const U=D+z,k=L+z;x===!0?u.push(k,k+1,U):u.push(k+1,k,U),P+=3}c.addGroup(m,P,x===!0?1:2),m+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new bn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class js extends bn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new js(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Bc extends Ce{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],o=[];a(s),c(n),u(),this.setAttribute("position",new se(r,3)),this.setAttribute("normal",new se(r.slice(),3)),this.setAttribute("uv",new se(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){const M=new I,x=new I,D=new I;for(let E=0;E<e.length;E+=3)f(e[E+0],M),f(e[E+1],x),f(e[E+2],D),l(M,x,D,y)}function l(y,M,x,D){const E=D+1,T=[];for(let P=0;P<=E;P++){T[P]=[];const S=y.clone().lerp(x,P/E),_=M.clone().lerp(x,P/E),L=E-P;for(let z=0;z<=L;z++)z===0&&P===E?T[P][z]=S:T[P][z]=S.clone().lerp(_,z/L)}for(let P=0;P<E;P++)for(let S=0;S<2*(E-P)-1;S++){const _=Math.floor(S/2);S%2===0?(d(T[P][_+1]),d(T[P+1][_]),d(T[P][_])):(d(T[P][_+1]),d(T[P+1][_+1]),d(T[P+1][_]))}}function c(y){const M=new I;for(let x=0;x<r.length;x+=3)M.x=r[x+0],M.y=r[x+1],M.z=r[x+2],M.normalize().multiplyScalar(y),r[x+0]=M.x,r[x+1]=M.y,r[x+2]=M.z}function u(){const y=new I;for(let M=0;M<r.length;M+=3){y.x=r[M+0],y.y=r[M+1],y.z=r[M+2];const x=p(y)/2/Math.PI+.5,D=m(y)/Math.PI+.5;o.push(x,1-D)}g(),h()}function h(){for(let y=0;y<o.length;y+=6){const M=o[y+0],x=o[y+2],D=o[y+4],E=Math.max(M,x,D),T=Math.min(M,x,D);E>.9&&T<.1&&(M<.2&&(o[y+0]+=1),x<.2&&(o[y+2]+=1),D<.2&&(o[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function f(y,M){const x=y*3;M.x=t[x+0],M.y=t[x+1],M.z=t[x+2]}function g(){const y=new I,M=new I,x=new I,D=new I,E=new gt,T=new gt,P=new gt;for(let S=0,_=0;S<r.length;S+=9,_+=6){y.set(r[S+0],r[S+1],r[S+2]),M.set(r[S+3],r[S+4],r[S+5]),x.set(r[S+6],r[S+7],r[S+8]),E.set(o[_+0],o[_+1]),T.set(o[_+2],o[_+3]),P.set(o[_+4],o[_+5]),D.copy(y).add(M).add(x).divideScalar(3);const L=p(D);v(E,_+0,y,L),v(T,_+2,M,L),v(P,_+4,x,L)}}function v(y,M,x,D){D<0&&y.x===1&&(o[M]=y.x-1),x.x===0&&x.z===0&&(o[M]=D/2/Math.PI+.5)}function p(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bc(t.vertices,t.indices,t.radius,t.details)}}class ji extends Pu{constructor(t){super(t),this.uuid=er(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new Pu().fromJSON(s))}return this}}class Rp{static triangulate(t,e,n=2){const s=e&&e.length,r=s?e[0]*n:t.length;let o=ld(t,0,r,n,!0);const a=[];if(!o||o.next===o.prev)return a;let l,c,u,h,d,f,g;if(s&&(o=Fp(t,e,o,n)),t.length>80*n){l=u=t[0],c=h=t[1];for(let v=n;v<r;v+=n)d=t[v],f=t[v+1],d<l&&(l=d),f<c&&(c=f),d>u&&(u=d),f>h&&(h=f);g=Math.max(u-l,h-c),g=g!==0?32767/g:0}return Ar(o,a,n,l,c,g,0),a}}function ld(i,t,e,n,s){let r,o;if(s===Xp(i,t,e,n)>0)for(r=t;r<e;r+=n)o=Lu(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=Lu(r,i[r],i[r+1],o);return o&&oa(o,o.next)&&(Rr(o),o=o.next),o}function es(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(oa(e,e.next)||Ae(e.prev,e,e.next)===0)){if(Rr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Ar(i,t,e,n,s,r,o){if(!i)return;!o&&r&&zp(i,n,s,r);let a=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?Lp(i,n,s,r):Pp(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),Rr(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=Dp(es(i),t,e),Ar(i,t,e,n,s,r,2)):o===2&&Ip(i,t,e,n,s,r):Ar(es(i),t,e,n,s,r,1);break}}}function Pp(i){const t=i.prev,e=i,n=i.next;if(Ae(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,u=s<r?s<o?s:o:r<o?r:o,h=a<l?a<c?a:c:l<c?l:c,d=s>r?s>o?s:o:r>o?r:o,f=a>l?a>c?a:c:l>c?l:c;let g=n.next;for(;g!==t;){if(g.x>=u&&g.x<=d&&g.y>=h&&g.y<=f&&Ls(s,a,r,l,o,c,g.x,g.y)&&Ae(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Lp(i,t,e,n){const s=i.prev,r=i,o=i.next;if(Ae(s,r,o)>=0)return!1;const a=s.x,l=r.x,c=o.x,u=s.y,h=r.y,d=o.y,f=a<l?a<c?a:c:l<c?l:c,g=u<h?u<d?u:d:h<d?h:d,v=a>l?a>c?a:c:l>c?l:c,p=u>h?u>d?u:d:h>d?h:d,m=Zl(f,g,t,e,n),y=Zl(v,p,t,e,n);let M=i.prevZ,x=i.nextZ;for(;M&&M.z>=m&&x&&x.z<=y;){if(M.x>=f&&M.x<=v&&M.y>=g&&M.y<=p&&M!==s&&M!==o&&Ls(a,u,l,h,c,d,M.x,M.y)&&Ae(M.prev,M,M.next)>=0||(M=M.prevZ,x.x>=f&&x.x<=v&&x.y>=g&&x.y<=p&&x!==s&&x!==o&&Ls(a,u,l,h,c,d,x.x,x.y)&&Ae(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;M&&M.z>=m;){if(M.x>=f&&M.x<=v&&M.y>=g&&M.y<=p&&M!==s&&M!==o&&Ls(a,u,l,h,c,d,M.x,M.y)&&Ae(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;x&&x.z<=y;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=p&&x!==s&&x!==o&&Ls(a,u,l,h,c,d,x.x,x.y)&&Ae(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Dp(i,t,e){let n=i;do{const s=n.prev,r=n.next.next;!oa(s,r)&&cd(s,n,n.next,r)&&Cr(s,r)&&Cr(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),Rr(n),Rr(n.next),n=i=r),n=n.next}while(n!==i);return es(n)}function Ip(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Hp(o,a)){let l=ud(o,a);o=es(o,o.next),l=es(l,l.next),Ar(o,t,e,n,s,r,0),Ar(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function Fp(i,t,e,n){const s=[];let r,o,a,l,c;for(r=0,o=t.length;r<o;r++)a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=ld(i,a,l,n,!1),c===c.next&&(c.steiner=!0),s.push(Gp(c));for(s.sort(Up),r=0;r<s.length;r++)e=Np(s[r],e);return e}function Up(i,t){return i.x-t.x}function Np(i,t){const e=Op(i,t);if(!e)return t;const n=ud(e,i);return es(n,n.next),es(e,e.next)}function Op(i,t){let e=t,n=-1/0,s;const r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){const d=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===r))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,l=s.x,c=s.y;let u=1/0,h;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&Ls(o<c?r:n,o,l,c,o<c?n:r,o,e.x,e.y)&&(h=Math.abs(o-e.y)/(r-e.x),Cr(e,i)&&(h<u||h===u&&(e.x>s.x||e.x===s.x&&Bp(s,e)))&&(s=e,u=h)),e=e.next;while(e!==a);return s}function Bp(i,t){return Ae(i.prev,i,t.prev)<0&&Ae(t.next,i,i.next)<0}function zp(i,t,e,n){let s=i;do s.z===0&&(s.z=Zl(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,kp(s)}function kp(i){let t,e,n,s,r,o,a,l,c=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<c&&(a++,n=n.nextZ,!!n);t++);for(l=c;a>0||l>0&&n;)a!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(o>1);return i}function Zl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Gp(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Ls(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Hp(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Vp(i,t)&&(Cr(i,t)&&Cr(t,i)&&Wp(i,t)&&(Ae(i.prev,i,t.prev)||Ae(i,t.prev,t))||oa(i,t)&&Ae(i.prev,i,i.next)>0&&Ae(t.prev,t,t.next)>0)}function Ae(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function oa(i,t){return i.x===t.x&&i.y===t.y}function cd(i,t,e,n){const s=po(Ae(i,t,e)),r=po(Ae(i,t,n)),o=po(Ae(e,n,i)),a=po(Ae(e,n,t));return!!(s!==r&&o!==a||s===0&&fo(i,e,t)||r===0&&fo(i,n,t)||o===0&&fo(e,i,n)||a===0&&fo(e,t,n))}function fo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function po(i){return i>0?1:i<0?-1:0}function Vp(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&cd(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Cr(i,t){return Ae(i.prev,i,i.next)<0?Ae(i,t,i.next)>=0&&Ae(i,i.prev,t)>=0:Ae(i,t,i.prev)<0||Ae(i,i.next,t)<0}function Wp(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function ud(i,t){const e=new jl(i.i,i.x,i.y),n=new jl(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Lu(i,t,e,n){const s=new jl(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Rr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function jl(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Xp(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class Pi{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return Pi.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];Du(t),Iu(n,t);let o=t.length;e.forEach(Du);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,Iu(n,e[l]);const a=Rp.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}}function Du(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Iu(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class Gs extends Ce{constructor(t=new ji([new gt(.5,.5),new gt(-.5,.5),new gt(-.5,-.5),new gt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let a=0,l=t.length;a<l;a++){const c=t[a];o(c)}this.setAttribute("position",new se(s,3)),this.setAttribute("uv",new se(r,2)),this.computeVertexNormals();function o(a){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3;const m=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:qp;let M,x=!1,D,E,T,P;m&&(M=m.getSpacedPoints(u),x=!0,d=!1,D=m.computeFrenetFrames(u,!1),E=new I,T=new I,P=new I),d||(p=0,f=0,g=0,v=0);const S=a.extractPoints(c);let _=S.shape;const L=S.holes;if(!Pi.isClockWise(_)){_=_.reverse();for(let ot=0,st=L.length;ot<st;ot++){const C=L[ot];Pi.isClockWise(C)&&(L[ot]=C.reverse())}}const U=Pi.triangulateShape(_,L),k=_;for(let ot=0,st=L.length;ot<st;ot++){const C=L[ot];_=_.concat(C)}function V(ot,st,C){return st||console.error("THREE.ExtrudeGeometry: vec does not exist"),ot.clone().addScaledVector(st,C)}const H=_.length,K=U.length;function Y(ot,st,C){let Dt,ct,Et;const ft=ot.x-st.x,Bt=ot.y-st.y,Mt=C.x-ot.x,A=C.y-ot.y,w=ft*ft+Bt*Bt,W=ft*A-Bt*Mt;if(Math.abs(W)>Number.EPSILON){const Q=Math.sqrt(w),nt=Math.sqrt(Mt*Mt+A*A),tt=st.x-Bt/Q,It=st.y+ft/Q,xt=C.x-A/nt,wt=C.y+Mt/nt,Kt=((xt-tt)*A-(wt-It)*Mt)/(ft*A-Bt*Mt);Dt=tt+ft*Kt-ot.x,ct=It+Bt*Kt-ot.y;const rt=Dt*Dt+ct*ct;if(rt<=2)return new gt(Dt,ct);Et=Math.sqrt(rt/2)}else{let Q=!1;ft>Number.EPSILON?Mt>Number.EPSILON&&(Q=!0):ft<-Number.EPSILON?Mt<-Number.EPSILON&&(Q=!0):Math.sign(Bt)===Math.sign(A)&&(Q=!0),Q?(Dt=-Bt,ct=ft,Et=Math.sqrt(w)):(Dt=ft,ct=Bt,Et=Math.sqrt(w/2))}return new gt(Dt/Et,ct/Et)}const ut=[];for(let ot=0,st=k.length,C=st-1,Dt=ot+1;ot<st;ot++,C++,Dt++)C===st&&(C=0),Dt===st&&(Dt=0),ut[ot]=Y(k[ot],k[C],k[Dt]);const pt=[];let bt,Xt=ut.concat();for(let ot=0,st=L.length;ot<st;ot++){const C=L[ot];bt=[];for(let Dt=0,ct=C.length,Et=ct-1,ft=Dt+1;Dt<ct;Dt++,Et++,ft++)Et===ct&&(Et=0),ft===ct&&(ft=0),bt[Dt]=Y(C[Dt],C[Et],C[ft]);pt.push(bt),Xt=Xt.concat(bt)}for(let ot=0;ot<p;ot++){const st=ot/p,C=f*Math.cos(st*Math.PI/2),Dt=g*Math.sin(st*Math.PI/2)+v;for(let ct=0,Et=k.length;ct<Et;ct++){const ft=V(k[ct],ut[ct],Dt);dt(ft.x,ft.y,-C)}for(let ct=0,Et=L.length;ct<Et;ct++){const ft=L[ct];bt=pt[ct];for(let Bt=0,Mt=ft.length;Bt<Mt;Bt++){const A=V(ft[Bt],bt[Bt],Dt);dt(A.x,A.y,-C)}}}const ae=g+v;for(let ot=0;ot<H;ot++){const st=d?V(_[ot],Xt[ot],ae):_[ot];x?(T.copy(D.normals[0]).multiplyScalar(st.x),E.copy(D.binormals[0]).multiplyScalar(st.y),P.copy(M[0]).add(T).add(E),dt(P.x,P.y,P.z)):dt(st.x,st.y,0)}for(let ot=1;ot<=u;ot++)for(let st=0;st<H;st++){const C=d?V(_[st],Xt[st],ae):_[st];x?(T.copy(D.normals[ot]).multiplyScalar(C.x),E.copy(D.binormals[ot]).multiplyScalar(C.y),P.copy(M[ot]).add(T).add(E),dt(P.x,P.y,P.z)):dt(C.x,C.y,h/u*ot)}for(let ot=p-1;ot>=0;ot--){const st=ot/p,C=f*Math.cos(st*Math.PI/2),Dt=g*Math.sin(st*Math.PI/2)+v;for(let ct=0,Et=k.length;ct<Et;ct++){const ft=V(k[ct],ut[ct],Dt);dt(ft.x,ft.y,h+C)}for(let ct=0,Et=L.length;ct<Et;ct++){const ft=L[ct];bt=pt[ct];for(let Bt=0,Mt=ft.length;Bt<Mt;Bt++){const A=V(ft[Bt],bt[Bt],Dt);x?dt(A.x,A.y+M[u-1].y,M[u-1].x+C):dt(A.x,A.y,h+C)}}}et(),mt();function et(){const ot=s.length/3;if(d){let st=0,C=H*st;for(let Dt=0;Dt<K;Dt++){const ct=U[Dt];Ut(ct[2]+C,ct[1]+C,ct[0]+C)}st=u+p*2,C=H*st;for(let Dt=0;Dt<K;Dt++){const ct=U[Dt];Ut(ct[0]+C,ct[1]+C,ct[2]+C)}}else{for(let st=0;st<K;st++){const C=U[st];Ut(C[2],C[1],C[0])}for(let st=0;st<K;st++){const C=U[st];Ut(C[0]+H*u,C[1]+H*u,C[2]+H*u)}}n.addGroup(ot,s.length/3-ot,0)}function mt(){const ot=s.length/3;let st=0;Tt(k,st),st+=k.length;for(let C=0,Dt=L.length;C<Dt;C++){const ct=L[C];Tt(ct,st),st+=ct.length}n.addGroup(ot,s.length/3-ot,1)}function Tt(ot,st){let C=ot.length;for(;--C>=0;){const Dt=C;let ct=C-1;ct<0&&(ct=ot.length-1);for(let Et=0,ft=u+p*2;Et<ft;Et++){const Bt=H*Et,Mt=H*(Et+1),A=st+Dt+Bt,w=st+ct+Bt,W=st+ct+Mt,Q=st+Dt+Mt;re(A,w,W,Q)}}}function dt(ot,st,C){l.push(ot),l.push(st),l.push(C)}function Ut(ot,st,C){Ot(ot),Ot(st),Ot(C);const Dt=s.length/3,ct=y.generateTopUV(n,s,Dt-3,Dt-2,Dt-1);le(ct[0]),le(ct[1]),le(ct[2])}function re(ot,st,C,Dt){Ot(ot),Ot(st),Ot(Dt),Ot(st),Ot(C),Ot(Dt);const ct=s.length/3,Et=y.generateSideWallUV(n,s,ct-6,ct-3,ct-2,ct-1);le(Et[0]),le(Et[1]),le(Et[3]),le(Et[1]),le(Et[2]),le(Et[3])}function Ot(ot){s.push(l[ot*3+0]),s.push(l[ot*3+1]),s.push(l[ot*3+2])}function le(ot){r.push(ot.x),r.push(ot.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return $p(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Yl[s.type]().fromJSON(s)),new Gs(n,t.options)}}const qp={generateTopUV:function(i,t,e,n,s){const r=t[e*3],o=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[s*3],u=t[s*3+1];return[new gt(r,o),new gt(a,l),new gt(c,u)]},generateSideWallUV:function(i,t,e,n,s,r){const o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],u=t[n*3+1],h=t[n*3+2],d=t[s*3],f=t[s*3+1],g=t[s*3+2],v=t[r*3],p=t[r*3+1],m=t[r*3+2];return Math.abs(a-u)<Math.abs(o-c)?[new gt(o,1-l),new gt(c,1-h),new gt(d,1-g),new gt(v,1-m)]:[new gt(a,1-l),new gt(u,1-h),new gt(f,1-g),new gt(p,1-m)]}};function $p(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class zc extends Bc{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new zc(t.radius,t.detail)}}class Hn extends Ce{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,h=t/a,d=e/l,f=[],g=[],v=[],p=[];for(let m=0;m<u;m++){const y=m*d-o;for(let M=0;M<c;M++){const x=M*h-r;g.push(x,-y,0),v.push(0,0,1),p.push(M/a),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<a;y++){const M=y+c*m,x=y+c*(m+1),D=y+1+c*(m+1),E=y+1+c*m;f.push(M,x,E),f.push(x,D,E)}this.setIndex(f),this.setAttribute("position",new se(g,3)),this.setAttribute("normal",new se(v,3)),this.setAttribute("uv",new se(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Hn(t.width,t.height,t.widthSegments,t.heightSegments)}}class Ji extends Ce{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],l=[],c=[],u=[];let h=t;const d=(e-t)/s,f=new I,g=new gt;for(let v=0;v<=s;v++){for(let p=0;p<=n;p++){const m=r+p/n*o;f.x=h*Math.cos(m),f.y=h*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,u.push(g.x,g.y)}h+=d}for(let v=0;v<s;v++){const p=v*(n+1);for(let m=0;m<n;m++){const y=m+p,M=y,x=y+n+1,D=y+n+2,E=y+1;a.push(M,x,E),a.push(x,D,E)}}this.setIndex(a),this.setAttribute("position",new se(l,3)),this.setAttribute("normal",new se(c,3)),this.setAttribute("uv",new se(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ji(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class kc extends Ce{constructor(t=new ji([new gt(0,.5),new gt(-.5,-.5),new gt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],s=[],r=[],o=[];let a=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let u=0;u<t.length;u++)c(t[u]),this.addGroup(a,l,u),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new se(s,3)),this.setAttribute("normal",new se(r,3)),this.setAttribute("uv",new se(o,2));function c(u){const h=s.length/3,d=u.extractPoints(e);let f=d.shape;const g=d.holes;Pi.isClockWise(f)===!1&&(f=f.reverse());for(let p=0,m=g.length;p<m;p++){const y=g[p];Pi.isClockWise(y)===!0&&(g[p]=y.reverse())}const v=Pi.triangulateShape(f,g);for(let p=0,m=g.length;p<m;p++){const y=g[p];f=f.concat(y)}for(let p=0,m=f.length;p<m;p++){const y=f[p];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let p=0,m=v.length;p<m;p++){const y=v[p],M=y[0]+h,x=y[1]+h,D=y[2]+h;n.push(M,x,D),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Yp(e,t)}static fromJSON(t,e){const n=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];n.push(o)}return new kc(n,t.curveSegments)}}function Yp(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){const s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}class Pr extends Ce{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const u=[],h=new I,d=new I,f=[],g=[],v=[],p=[];for(let m=0;m<=n;m++){const y=[],M=m/n;let x=0;m===0&&o===0?x=.5/e:m===n&&l===Math.PI&&(x=-.5/e);for(let D=0;D<=e;D++){const E=D/e;h.x=-t*Math.cos(s+E*r)*Math.sin(o+M*a),h.y=t*Math.cos(o+M*a),h.z=t*Math.sin(s+E*r)*Math.sin(o+M*a),g.push(h.x,h.y,h.z),d.copy(h).normalize(),v.push(d.x,d.y,d.z),p.push(E+x,1-M),y.push(c++)}u.push(y)}for(let m=0;m<n;m++)for(let y=0;y<e;y++){const M=u[m][y+1],x=u[m][y],D=u[m+1][y],E=u[m+1][y+1];(m!==0||o>0)&&f.push(M,x,E),(m!==n-1||l<Math.PI)&&f.push(x,D,E)}this.setIndex(f),this.setAttribute("position",new se(g,3)),this.setAttribute("normal",new se(v,3)),this.setAttribute("uv",new se(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Pr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class qo extends ls{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Rc,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class qi extends qo{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new gt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return oe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Rt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Rt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Rt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class Wa extends ls{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Rc,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.combine=yc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Zp extends ls{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=yf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class jp extends ls{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Gc extends Ie{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Rt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Jp extends Gc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ie.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Rt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Xa=new ye,Fu=new I,Uu=new I;class Kp{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new gt(512,512),this.map=null,this.mapPass=null,this.matrix=new ye,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fc,this._frameExtents=new gt(1,1),this._viewportCount=1,this._viewports=[new Le(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Fu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Fu),Uu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Uu),e.updateMatrixWorld(),Xa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Xa),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Xa)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class hd extends ed{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Qp extends Kp{constructor(){super(new hd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class tm extends Gc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ie.DEFAULT_UP),this.updateMatrix(),this.target=new Ie,this.shadow=new Qp}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class em extends Gc{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}class nm extends wn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}const Nu=new ye;class im{constructor(t,e,n=0,s=1/0){this.ray=new Lc(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Dc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Nu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Nu),this}intersectObject(t,e=!0,n=[]){return Jl(t,this,n,e),n.sort(Ou),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Jl(t[s],this,n,e);return n.sort(Ou),n}}function Ou(i,t){return i.distance-t.distance}function Jl(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)Jl(r[o],t,e,!0)}}function Bu(i,t,e,n){const s=sm(n);switch(e){case Hh:return i*t;case Wh:return i*t;case Xh:return i*t*2;case Ec:return i*t/s.components*s.byteLength;case Tc:return i*t/s.components*s.byteLength;case qh:return i*t*2/s.components*s.byteLength;case Ac:return i*t*2/s.components*s.byteLength;case Vh:return i*t*3/s.components*s.byteLength;case Bn:return i*t*4/s.components*s.byteLength;case Cc:return i*t*4/s.components*s.byteLength;case Ro:case Po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Lo:case Do:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Sl:case bl:return Math.max(i,16)*Math.max(t,8)/4;case yl:case wl:return Math.max(i,8)*Math.max(t,8)/2;case El:case Tl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Al:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Cl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Rl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Pl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Ll:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Dl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Il:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Fl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ul:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Nl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ol:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Bl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case zl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case kl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Gl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Io:case Hl:case Vl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case $h:case Wl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Xl:case ql:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function sm(i){switch(i){case fi:case zh:return{byteLength:1,components:1};case Tr:case kh:case kr:return{byteLength:2,components:1};case wc:case bc:return{byteLength:2,components:4};case Qi:case Sc:case Zn:return{byteLength:4,components:1};case Gh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Mc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Mc);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function dd(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function rm(i){const t=new WeakMap;function e(a,l){const c=a.array,u=a.usage,h=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){const u=l.array,h=l.updateRanges;if(i.bindBuffer(c,a),h.length===0)i.bufferSubData(c,0,u);else{h.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<h.length;f++){const g=h[d],v=h[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++d,h[d]=v)}h.length=d+1;for(let f=0,g=h.length;f<g;f++){const v=h[f];i.bufferSubData(c,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var om=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,am=`#ifdef USE_ALPHAHASH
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
#endif`,lm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,um=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,hm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,dm=`#ifdef USE_AOMAP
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
#endif`,fm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,pm=`#ifdef USE_BATCHING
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
#endif`,mm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,gm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,vm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,_m=`#ifdef USE_IRIDESCENCE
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
#endif`,Mm=`#ifdef USE_BUMPMAP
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
#endif`,ym=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Sm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,bm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Em=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Tm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Am=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Cm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Rm=`#define PI 3.141592653589793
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
} // validated`,Pm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Lm=`vec3 transformedNormal = objectNormal;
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
#endif`,Dm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Im=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Fm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Um=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Nm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Om=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Bm=`#ifdef USE_ENVMAP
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
#endif`,zm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,km=`#ifdef USE_ENVMAP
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
#endif`,Gm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Hm=`#ifdef USE_ENVMAP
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
#endif`,Vm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Wm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Xm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,qm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$m=`#ifdef USE_GRADIENTMAP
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
}`,Ym=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,jm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Jm=`uniform bool receiveShadow;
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
#endif`,Km=`#ifdef USE_ENVMAP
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
#endif`,Qm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,t0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,e0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,n0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,i0=`PhysicalMaterial material;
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
#endif`,s0=`struct PhysicalMaterial {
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
}`,r0=`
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
#endif`,o0=`#if defined( RE_IndirectDiffuse )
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
#endif`,a0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,l0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,c0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,u0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,h0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,d0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,f0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,p0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,m0=`#if defined( USE_POINTS_UV )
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
#endif`,g0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,x0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,v0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,M0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,y0=`#ifdef USE_MORPHTARGETS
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
#endif`,S0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,w0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,b0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,E0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,T0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,A0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,C0=`#ifdef USE_NORMALMAP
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
#endif`,R0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,P0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,L0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,D0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,I0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,F0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,U0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,N0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,O0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,B0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,z0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,k0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,G0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,H0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,V0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,W0=`float getShadowMask() {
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
}`,X0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,q0=`#ifdef USE_SKINNING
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
#endif`,$0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Y0=`#ifdef USE_SKINNING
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
#endif`,Z0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,j0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,J0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,K0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Q0=`#ifdef USE_TRANSMISSION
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
#endif`,tg=`#ifdef USE_TRANSMISSION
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
#endif`,eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ng=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const rg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,og=`uniform sampler2D t2D;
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
}`,ag=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ug=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hg=`#include <common>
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
}`,dg=`#if DEPTH_PACKING == 3200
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
}`,fg=`#define DISTANCE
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
}`,pg=`#define DISTANCE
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
}`,mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,gg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xg=`uniform float scale;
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
}`,vg=`uniform vec3 diffuse;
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
}`,_g=`#include <common>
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
}`,Mg=`uniform vec3 diffuse;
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
}`,yg=`#define LAMBERT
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
}`,Sg=`#define LAMBERT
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
}`,wg=`#define MATCAP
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
}`,bg=`#define MATCAP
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
}`,Eg=`#define NORMAL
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
}`,Tg=`#define NORMAL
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
}`,Ag=`#define PHONG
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
}`,Cg=`#define PHONG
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
}`,Rg=`#define STANDARD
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
}`,Pg=`#define STANDARD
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
}`,Lg=`#define TOON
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
}`,Dg=`#define TOON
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
}`,Ig=`uniform float size;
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
}`,Fg=`uniform vec3 diffuse;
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
}`,Ug=`#include <common>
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
}`,Ng=`uniform vec3 color;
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
}`,Og=`uniform float rotation;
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
}`,Bg=`uniform vec3 diffuse;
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
}`,ie={alphahash_fragment:om,alphahash_pars_fragment:am,alphamap_fragment:lm,alphamap_pars_fragment:cm,alphatest_fragment:um,alphatest_pars_fragment:hm,aomap_fragment:dm,aomap_pars_fragment:fm,batching_pars_vertex:pm,batching_vertex:mm,begin_vertex:gm,beginnormal_vertex:xm,bsdfs:vm,iridescence_fragment:_m,bumpmap_pars_fragment:Mm,clipping_planes_fragment:ym,clipping_planes_pars_fragment:Sm,clipping_planes_pars_vertex:wm,clipping_planes_vertex:bm,color_fragment:Em,color_pars_fragment:Tm,color_pars_vertex:Am,color_vertex:Cm,common:Rm,cube_uv_reflection_fragment:Pm,defaultnormal_vertex:Lm,displacementmap_pars_vertex:Dm,displacementmap_vertex:Im,emissivemap_fragment:Fm,emissivemap_pars_fragment:Um,colorspace_fragment:Nm,colorspace_pars_fragment:Om,envmap_fragment:Bm,envmap_common_pars_fragment:zm,envmap_pars_fragment:km,envmap_pars_vertex:Gm,envmap_physical_pars_fragment:Km,envmap_vertex:Hm,fog_vertex:Vm,fog_pars_vertex:Wm,fog_fragment:Xm,fog_pars_fragment:qm,gradientmap_pars_fragment:$m,lightmap_pars_fragment:Ym,lights_lambert_fragment:Zm,lights_lambert_pars_fragment:jm,lights_pars_begin:Jm,lights_toon_fragment:Qm,lights_toon_pars_fragment:t0,lights_phong_fragment:e0,lights_phong_pars_fragment:n0,lights_physical_fragment:i0,lights_physical_pars_fragment:s0,lights_fragment_begin:r0,lights_fragment_maps:o0,lights_fragment_end:a0,logdepthbuf_fragment:l0,logdepthbuf_pars_fragment:c0,logdepthbuf_pars_vertex:u0,logdepthbuf_vertex:h0,map_fragment:d0,map_pars_fragment:f0,map_particle_fragment:p0,map_particle_pars_fragment:m0,metalnessmap_fragment:g0,metalnessmap_pars_fragment:x0,morphinstance_vertex:v0,morphcolor_vertex:_0,morphnormal_vertex:M0,morphtarget_pars_vertex:y0,morphtarget_vertex:S0,normal_fragment_begin:w0,normal_fragment_maps:b0,normal_pars_fragment:E0,normal_pars_vertex:T0,normal_vertex:A0,normalmap_pars_fragment:C0,clearcoat_normal_fragment_begin:R0,clearcoat_normal_fragment_maps:P0,clearcoat_pars_fragment:L0,iridescence_pars_fragment:D0,opaque_fragment:I0,packing:F0,premultiplied_alpha_fragment:U0,project_vertex:N0,dithering_fragment:O0,dithering_pars_fragment:B0,roughnessmap_fragment:z0,roughnessmap_pars_fragment:k0,shadowmap_pars_fragment:G0,shadowmap_pars_vertex:H0,shadowmap_vertex:V0,shadowmask_pars_fragment:W0,skinbase_vertex:X0,skinning_pars_vertex:q0,skinning_vertex:$0,skinnormal_vertex:Y0,specularmap_fragment:Z0,specularmap_pars_fragment:j0,tonemapping_fragment:J0,tonemapping_pars_fragment:K0,transmission_fragment:Q0,transmission_pars_fragment:tg,uv_pars_fragment:eg,uv_pars_vertex:ng,uv_vertex:ig,worldpos_vertex:sg,background_vert:rg,background_frag:og,backgroundCube_vert:ag,backgroundCube_frag:lg,cube_vert:cg,cube_frag:ug,depth_vert:hg,depth_frag:dg,distanceRGBA_vert:fg,distanceRGBA_frag:pg,equirect_vert:mg,equirect_frag:gg,linedashed_vert:xg,linedashed_frag:vg,meshbasic_vert:_g,meshbasic_frag:Mg,meshlambert_vert:yg,meshlambert_frag:Sg,meshmatcap_vert:wg,meshmatcap_frag:bg,meshnormal_vert:Eg,meshnormal_frag:Tg,meshphong_vert:Ag,meshphong_frag:Cg,meshphysical_vert:Rg,meshphysical_frag:Pg,meshtoon_vert:Lg,meshtoon_frag:Dg,points_vert:Ig,points_frag:Fg,shadow_vert:Ug,shadow_frag:Ng,sprite_vert:Og,sprite_frag:Bg},_t={common:{diffuse:{value:new Rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ee},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ee}},envmap:{envMap:{value:null},envMapRotation:{value:new ee},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ee}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ee}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ee},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ee},normalScale:{value:new gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ee},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ee}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ee}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ee}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0},uvTransform:{value:new ee}},sprite:{diffuse:{value:new Rt(16777215)},opacity:{value:1},center:{value:new gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ee},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0}}},qn={basic:{uniforms:en([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.fog]),vertexShader:ie.meshbasic_vert,fragmentShader:ie.meshbasic_frag},lambert:{uniforms:en([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new Rt(0)}}]),vertexShader:ie.meshlambert_vert,fragmentShader:ie.meshlambert_frag},phong:{uniforms:en([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new Rt(0)},specular:{value:new Rt(1118481)},shininess:{value:30}}]),vertexShader:ie.meshphong_vert,fragmentShader:ie.meshphong_frag},standard:{uniforms:en([_t.common,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.roughnessmap,_t.metalnessmap,_t.fog,_t.lights,{emissive:{value:new Rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag},toon:{uniforms:en([_t.common,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.gradientmap,_t.fog,_t.lights,{emissive:{value:new Rt(0)}}]),vertexShader:ie.meshtoon_vert,fragmentShader:ie.meshtoon_frag},matcap:{uniforms:en([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,{matcap:{value:null}}]),vertexShader:ie.meshmatcap_vert,fragmentShader:ie.meshmatcap_frag},points:{uniforms:en([_t.points,_t.fog]),vertexShader:ie.points_vert,fragmentShader:ie.points_frag},dashed:{uniforms:en([_t.common,_t.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ie.linedashed_vert,fragmentShader:ie.linedashed_frag},depth:{uniforms:en([_t.common,_t.displacementmap]),vertexShader:ie.depth_vert,fragmentShader:ie.depth_frag},normal:{uniforms:en([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,{opacity:{value:1}}]),vertexShader:ie.meshnormal_vert,fragmentShader:ie.meshnormal_frag},sprite:{uniforms:en([_t.sprite,_t.fog]),vertexShader:ie.sprite_vert,fragmentShader:ie.sprite_frag},background:{uniforms:{uvTransform:{value:new ee},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ie.background_vert,fragmentShader:ie.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ee}},vertexShader:ie.backgroundCube_vert,fragmentShader:ie.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ie.cube_vert,fragmentShader:ie.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ie.equirect_vert,fragmentShader:ie.equirect_frag},distanceRGBA:{uniforms:en([_t.common,_t.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ie.distanceRGBA_vert,fragmentShader:ie.distanceRGBA_frag},shadow:{uniforms:en([_t.lights,_t.fog,{color:{value:new Rt(0)},opacity:{value:1}}]),vertexShader:ie.shadow_vert,fragmentShader:ie.shadow_frag}};qn.physical={uniforms:en([qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ee},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ee},clearcoatNormalScale:{value:new gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ee},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ee},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ee},sheen:{value:0},sheenColor:{value:new Rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ee},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ee},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ee},transmissionSamplerSize:{value:new gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ee},attenuationDistance:{value:0},attenuationColor:{value:new Rt(0)},specularColor:{value:new Rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ee},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ee},anisotropyVector:{value:new gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ee}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag};const mo={r:0,b:0,g:0},zi=new An,zg=new ye;function kg(i,t,e,n,s,r,o){const a=new Rt(0);let l=r===!0?0:1,c,u,h=null,d=0,f=null;function g(M){let x=M.isScene===!0?M.background:null;return x&&x.isTexture&&(x=(M.backgroundBlurriness>0?e:t).get(x)),x}function v(M){let x=!1;const D=g(M);D===null?m(a,l):D&&D.isColor&&(m(D,1),x=!0);const E=i.xr.getEnvironmentBlendMode();E==="additive"?n.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(M,x){const D=g(x);D&&(D.isCubeTexture||D.mapping===ra)?(u===void 0&&(u=new Jt(new Di(1,1,1),new Qe({name:"BackgroundCubeMaterial",uniforms:Zs(qn.backgroundCube.uniforms),vertexShader:qn.backgroundCube.vertexShader,fragmentShader:qn.backgroundCube.fragmentShader,side:on,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(E,T,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),zi.copy(x.backgroundRotation),zi.x*=-1,zi.y*=-1,zi.z*=-1,D.isCubeTexture&&D.isRenderTargetTexture===!1&&(zi.y*=-1,zi.z*=-1),u.material.uniforms.envMap.value=D,u.material.uniforms.flipEnvMap.value=D.isCubeTexture&&D.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(zg.makeRotationFromEuler(zi)),u.material.toneMapped=xe.getTransfer(D.colorSpace)!==Se,(h!==D||d!==D.version||f!==i.toneMapping)&&(u.material.needsUpdate=!0,h=D,d=D.version,f=i.toneMapping),u.layers.enableAll(),M.unshift(u,u.geometry,u.material,0,0,null)):D&&D.isTexture&&(c===void 0&&(c=new Jt(new Hn(2,2),new Qe({name:"BackgroundMaterial",uniforms:Zs(qn.background.uniforms),vertexShader:qn.background.vertexShader,fragmentShader:qn.background.fragmentShader,side:Li,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=D,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=xe.getTransfer(D.colorSpace)!==Se,D.matrixAutoUpdate===!0&&D.updateMatrix(),c.material.uniforms.uvTransform.value.copy(D.matrix),(h!==D||d!==D.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=D,d=D.version,f=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function m(M,x){M.getRGB(mo,td(i)),n.buffers.color.setClear(mo.r,mo.g,mo.b,x,o)}function y(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,x=1){a.set(M),l=x,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,m(a,l)},render:v,addToRenderList:p,dispose:y}}function Gg(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,o=!1;function a(_,L,z,U,k){let V=!1;const H=h(U,z,L);r!==H&&(r=H,c(r.object)),V=f(_,U,z,k),V&&g(_,U,z,k),k!==null&&t.update(k,i.ELEMENT_ARRAY_BUFFER),(V||o)&&(o=!1,x(_,L,z,U),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function l(){return i.createVertexArray()}function c(_){return i.bindVertexArray(_)}function u(_){return i.deleteVertexArray(_)}function h(_,L,z){const U=z.wireframe===!0;let k=n[_.id];k===void 0&&(k={},n[_.id]=k);let V=k[L.id];V===void 0&&(V={},k[L.id]=V);let H=V[U];return H===void 0&&(H=d(l()),V[U]=H),H}function d(_){const L=[],z=[],U=[];for(let k=0;k<e;k++)L[k]=0,z[k]=0,U[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:z,attributeDivisors:U,object:_,attributes:{},index:null}}function f(_,L,z,U){const k=r.attributes,V=L.attributes;let H=0;const K=z.getAttributes();for(const Y in K)if(K[Y].location>=0){const pt=k[Y];let bt=V[Y];if(bt===void 0&&(Y==="instanceMatrix"&&_.instanceMatrix&&(bt=_.instanceMatrix),Y==="instanceColor"&&_.instanceColor&&(bt=_.instanceColor)),pt===void 0||pt.attribute!==bt||bt&&pt.data!==bt.data)return!0;H++}return r.attributesNum!==H||r.index!==U}function g(_,L,z,U){const k={},V=L.attributes;let H=0;const K=z.getAttributes();for(const Y in K)if(K[Y].location>=0){let pt=V[Y];pt===void 0&&(Y==="instanceMatrix"&&_.instanceMatrix&&(pt=_.instanceMatrix),Y==="instanceColor"&&_.instanceColor&&(pt=_.instanceColor));const bt={};bt.attribute=pt,pt&&pt.data&&(bt.data=pt.data),k[Y]=bt,H++}r.attributes=k,r.attributesNum=H,r.index=U}function v(){const _=r.newAttributes;for(let L=0,z=_.length;L<z;L++)_[L]=0}function p(_){m(_,0)}function m(_,L){const z=r.newAttributes,U=r.enabledAttributes,k=r.attributeDivisors;z[_]=1,U[_]===0&&(i.enableVertexAttribArray(_),U[_]=1),k[_]!==L&&(i.vertexAttribDivisor(_,L),k[_]=L)}function y(){const _=r.newAttributes,L=r.enabledAttributes;for(let z=0,U=L.length;z<U;z++)L[z]!==_[z]&&(i.disableVertexAttribArray(z),L[z]=0)}function M(_,L,z,U,k,V,H){H===!0?i.vertexAttribIPointer(_,L,z,k,V):i.vertexAttribPointer(_,L,z,U,k,V)}function x(_,L,z,U){v();const k=U.attributes,V=z.getAttributes(),H=L.defaultAttributeValues;for(const K in V){const Y=V[K];if(Y.location>=0){let ut=k[K];if(ut===void 0&&(K==="instanceMatrix"&&_.instanceMatrix&&(ut=_.instanceMatrix),K==="instanceColor"&&_.instanceColor&&(ut=_.instanceColor)),ut!==void 0){const pt=ut.normalized,bt=ut.itemSize,Xt=t.get(ut);if(Xt===void 0)continue;const ae=Xt.buffer,et=Xt.type,mt=Xt.bytesPerElement,Tt=et===i.INT||et===i.UNSIGNED_INT||ut.gpuType===Sc;if(ut.isInterleavedBufferAttribute){const dt=ut.data,Ut=dt.stride,re=ut.offset;if(dt.isInstancedInterleavedBuffer){for(let Ot=0;Ot<Y.locationSize;Ot++)m(Y.location+Ot,dt.meshPerAttribute);_.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=dt.meshPerAttribute*dt.count)}else for(let Ot=0;Ot<Y.locationSize;Ot++)p(Y.location+Ot);i.bindBuffer(i.ARRAY_BUFFER,ae);for(let Ot=0;Ot<Y.locationSize;Ot++)M(Y.location+Ot,bt/Y.locationSize,et,pt,Ut*mt,(re+bt/Y.locationSize*Ot)*mt,Tt)}else{if(ut.isInstancedBufferAttribute){for(let dt=0;dt<Y.locationSize;dt++)m(Y.location+dt,ut.meshPerAttribute);_.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let dt=0;dt<Y.locationSize;dt++)p(Y.location+dt);i.bindBuffer(i.ARRAY_BUFFER,ae);for(let dt=0;dt<Y.locationSize;dt++)M(Y.location+dt,bt/Y.locationSize,et,pt,bt*mt,bt/Y.locationSize*dt*mt,Tt)}}else if(H!==void 0){const pt=H[K];if(pt!==void 0)switch(pt.length){case 2:i.vertexAttrib2fv(Y.location,pt);break;case 3:i.vertexAttrib3fv(Y.location,pt);break;case 4:i.vertexAttrib4fv(Y.location,pt);break;default:i.vertexAttrib1fv(Y.location,pt)}}}}y()}function D(){P();for(const _ in n){const L=n[_];for(const z in L){const U=L[z];for(const k in U)u(U[k].object),delete U[k];delete L[z]}delete n[_]}}function E(_){if(n[_.id]===void 0)return;const L=n[_.id];for(const z in L){const U=L[z];for(const k in U)u(U[k].object),delete U[k];delete L[z]}delete n[_.id]}function T(_){for(const L in n){const z=n[L];if(z[_.id]===void 0)continue;const U=z[_.id];for(const k in U)u(U[k].object),delete U[k];delete z[_.id]}}function P(){S(),o=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:S,dispose:D,releaseStatesOfGeometry:E,releaseStatesOfProgram:T,initAttributes:v,enableAttribute:p,disableUnusedAttributes:y}}function Hg(i,t,e){let n;function s(c){n=c}function r(c,u){i.drawArrays(n,c,u),e.update(u,n,1)}function o(c,u,h){h!==0&&(i.drawArraysInstanced(n,c,u,h),e.update(u,n,h))}function a(c,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,h);let f=0;for(let g=0;g<h;g++)f+=u[g];e.update(f,n,1)}function l(c,u,h,d){if(h===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],u[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,u,0,d,0,h);let g=0;for(let v=0;v<h;v++)g+=u[v]*d[v];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Vg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==Bn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const P=T===kr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==fi&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Zn&&!P)}function l(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),D=g>0,E=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:x,vertexTextures:D,maxSamples:E}}function Wg(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new wi,a=new ee,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){const g=h.clippingPlanes,v=h.clipIntersection,p=h.clipShadows,m=i.get(h);if(!s||g===null||g.length===0||r&&!p)r?u(null):c();else{const y=r?0:n,M=y*4;let x=m.clippingState||null;l.value=x,x=u(g,d,M,f);for(let D=0;D!==M;++D)x[D]=e[D];m.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,d,f,g){const v=h!==null?h.length:0;let p=null;if(v!==0){if(p=l.value,g!==!0||p===null){const m=f+v*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(p===null||p.length<m)&&(p=new Float32Array(m));for(let M=0,x=f;M!==v;++M,x+=4)o.copy(h[M]).applyMatrix4(y,a),o.normal.toArray(p,x),p[x+3]=o.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,p}}function Xg(i){let t=new WeakMap;function e(o,a){return a===vl?o.mapping=Ws:a===_l&&(o.mapping=Xs),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===vl||a===_l)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new op(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const Ds=4,zu=[.125,.215,.35,.446,.526,.582],Xi=20,qa=new hd,ku=new Rt;let $a=null,Ya=0,Za=0,ja=!1;const Vi=(1+Math.sqrt(5))/2,As=1/Vi,Gu=[new I(-Vi,As,0),new I(Vi,As,0),new I(-As,0,Vi),new I(As,0,Vi),new I(0,Vi,-As),new I(0,Vi,As),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)],qg=new I;class Hu{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){const{size:o=256,position:a=qg}=r;$a=this._renderer.getRenderTarget(),Ya=this._renderer.getActiveCubeFace(),Za=this._renderer.getActiveMipmapLevel(),ja=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Xu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Wu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget($a,Ya,Za),this._renderer.xr.enabled=ja,t.scissorTest=!1,go(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ws||t.mapping===Xs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),$a=this._renderer.getRenderTarget(),Ya=this._renderer.getActiveCubeFace(),Za=this._renderer.getActiveMipmapLevel(),ja=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:On,minFilter:On,generateMipmaps:!1,type:kr,format:Bn,colorSpace:Ys,depthBuffer:!1},s=Vu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Vu(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=$g(r)),this._blurMaterial=Yg(r,t,e)}return s}_compileMaterial(t){const e=new Jt(this._lodPlanes[0],t);this._renderer.compile(e,qa)}_sceneToCubeUV(t,e,n,s,r){const l=new wn(90,1,e,n),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(ku),h.toneMapping=Ri,h.autoClear=!1;const g=new he({name:"PMREM.Background",side:on,depthWrite:!1,depthTest:!1}),v=new Jt(new Di,g);let p=!1;const m=t.background;m?m.isColor&&(g.color.copy(m),t.background=null,p=!0):(g.color.copy(ku),p=!0);for(let y=0;y<6;y++){const M=y%3;M===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[y],r.y,r.z)):M===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[y]));const x=this._cubeSize;go(s,M*x,y>2?x:0,x,x),h.setRenderTarget(s),p&&h.render(v,l),h.render(t,l)}v.geometry.dispose(),v.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Ws||t.mapping===Xs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Xu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Wu());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new Jt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;go(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,qa)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Gu[(s-r-1)%Gu.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,h=new Jt(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Xi-1),v=r/g,p=isFinite(r)?1+Math.floor(u*v):Xi;p>Xi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Xi}`);const m=[];let y=0;for(let T=0;T<Xi;++T){const P=T/v,S=Math.exp(-P*P/2);m.push(S),T===0?y+=S:T<p&&(y+=2*S)}for(let T=0;T<m.length;T++)m[T]=m[T]/y;d.envMap.value=t.texture,d.samples.value=p,d.weights.value=m,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:M}=this;d.dTheta.value=g,d.mipInt.value=M-n;const x=this._sizeLods[s],D=3*x*(s>M-Ds?s-M+Ds:0),E=4*(this._cubeSize-x);go(e,D,E,3*x,2*x),l.setRenderTarget(e),l.render(h,qa)}}function $g(i){const t=[],e=[],n=[];let s=i;const r=i-Ds+1+zu.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let l=1/a;o>i-Ds?l=zu[o-i+Ds-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),u=-c,h=1+c,d=[u,u,h,u,h,h,u,u,h,h,u,h],f=6,g=6,v=3,p=2,m=1,y=new Float32Array(v*g*f),M=new Float32Array(p*g*f),x=new Float32Array(m*g*f);for(let E=0;E<f;E++){const T=E%3*2/3-1,P=E>2?0:-1,S=[T,P,0,T+2/3,P,0,T+2/3,P+1,0,T,P,0,T+2/3,P+1,0,T,P+1,0];y.set(S,v*g*E),M.set(d,p*g*E);const _=[E,E,E,E,E,E];x.set(_,m*g*E)}const D=new Ce;D.setAttribute("position",new Fe(y,v)),D.setAttribute("uv",new Fe(M,p)),D.setAttribute("faceIndex",new Fe(x,m)),t.push(D),s>Ds&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Vu(i,t,e){const n=new ts(i,t,e);return n.texture.mapping=ra,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function go(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Yg(i,t,e){const n=new Float32Array(Xi),s=new I(0,1,0);return new Qe({name:"SphericalGaussianBlur",defines:{n:Xi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Hc(),fragmentShader:`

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
		`,blending:Ci,depthTest:!1,depthWrite:!1})}function Wu(){return new Qe({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Hc(),fragmentShader:`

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
		`,blending:Ci,depthTest:!1,depthWrite:!1})}function Xu(){return new Qe({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Hc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ci,depthTest:!1,depthWrite:!1})}function Hc(){return`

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
	`}function Zg(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===vl||l===_l,u=l===Ws||l===Xs;if(c||u){let h=t.get(a);const d=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new Hu(i)),h=c?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{const f=a.image;return c&&f&&f.height>0||u&&f&&s(f)?(e===null&&(e=new Hu(i)),h=c?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let l=0;const c=6;for(let u=0;u<c;u++)a[u]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function jg(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Hi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Jg(i,t,e,n){const s={},r=new WeakMap;function o(h){const d=h.target;d.index!==null&&t.remove(d.index);for(const g in d.attributes)t.remove(d.attributes[g]);d.removeEventListener("dispose",o),delete s[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(h,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function l(h){const d=h.attributes;for(const f in d)t.update(d[f],i.ARRAY_BUFFER)}function c(h){const d=[],f=h.index,g=h.attributes.position;let v=0;if(f!==null){const y=f.array;v=f.version;for(let M=0,x=y.length;M<x;M+=3){const D=y[M+0],E=y[M+1],T=y[M+2];d.push(D,E,E,T,T,D)}}else if(g!==void 0){const y=g.array;v=g.version;for(let M=0,x=y.length/3-1;M<x;M+=3){const D=M+0,E=M+1,T=M+2;d.push(D,E,E,T,T,D)}}else return;const p=new(Zh(d)?Qh:Kh)(d,1);p.version=v;const m=r.get(h);m&&t.remove(m),r.set(h,p)}function u(h){const d=r.get(h);if(d){const f=h.index;f!==null&&d.version<f.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:u}}function Kg(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*o),e.update(f,n,1)}function c(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*o,g),e.update(f,n,g))}function u(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let p=0;for(let m=0;m<g;m++)p+=f[m];e.update(p,n,1)}function h(d,f,g,v){if(g===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<d.length;m++)c(d[m]/o,f[m],v[m]);else{p.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,v,0,g);let m=0;for(let y=0;y<g;y++)m+=f[y]*v[y];e.update(m,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function Qg(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function tx(i,t,e){const n=new WeakMap,s=new Le;function r(o,a,l){const c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0;let d=n.get(a);if(d===void 0||d.count!==h){let _=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",_)};var f=_;d!==void 0&&d.texture.dispose();const g=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,p=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],M=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),v===!0&&(x=2),p===!0&&(x=3);let D=a.attributes.position.count*x,E=1;D>t.maxTextureSize&&(E=Math.ceil(D/t.maxTextureSize),D=t.maxTextureSize);const T=new Float32Array(D*E*4*h),P=new jh(T,D,E,h);P.type=Zn,P.needsUpdate=!0;const S=x*4;for(let L=0;L<h;L++){const z=m[L],U=y[L],k=M[L],V=D*E*4*L;for(let H=0;H<z.count;H++){const K=H*S;g===!0&&(s.fromBufferAttribute(z,H),T[V+K+0]=s.x,T[V+K+1]=s.y,T[V+K+2]=s.z,T[V+K+3]=0),v===!0&&(s.fromBufferAttribute(U,H),T[V+K+4]=s.x,T[V+K+5]=s.y,T[V+K+6]=s.z,T[V+K+7]=0),p===!0&&(s.fromBufferAttribute(k,H),T[V+K+8]=s.x,T[V+K+9]=s.y,T[V+K+10]=s.z,T[V+K+11]=k.itemSize===4?s.w:1)}}d={count:h,texture:P,size:new gt(D,E)},n.set(a,d),a.addEventListener("dispose",_)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let p=0;p<c.length;p++)g+=c[p];const v=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function ex(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,u=l.geometry,h=t.get(l,u);if(s.get(h)!==c&&(t.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return h}function o(){s=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}const fd=new Ze,qu=new id(1,1),pd=new jh,md=new Vf,gd=new nd,$u=[],Yu=[],Zu=new Float32Array(16),ju=new Float32Array(9),Ju=new Float32Array(4);function ir(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=$u[s];if(r===void 0&&(r=new Float32Array(s),$u[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ge(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function He(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function aa(i,t){let e=Yu[t];e===void 0&&(e=new Int32Array(t),Yu[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function nx(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function ix(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;i.uniform2fv(this.addr,t),He(e,t)}}function sx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ge(e,t))return;i.uniform3fv(this.addr,t),He(e,t)}}function rx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;i.uniform4fv(this.addr,t),He(e,t)}}function ox(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),He(e,t)}else{if(Ge(e,n))return;Ju.set(n),i.uniformMatrix2fv(this.addr,!1,Ju),He(e,n)}}function ax(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),He(e,t)}else{if(Ge(e,n))return;ju.set(n),i.uniformMatrix3fv(this.addr,!1,ju),He(e,n)}}function lx(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),He(e,t)}else{if(Ge(e,n))return;Zu.set(n),i.uniformMatrix4fv(this.addr,!1,Zu),He(e,n)}}function cx(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ux(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;i.uniform2iv(this.addr,t),He(e,t)}}function hx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;i.uniform3iv(this.addr,t),He(e,t)}}function dx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;i.uniform4iv(this.addr,t),He(e,t)}}function fx(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function px(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;i.uniform2uiv(this.addr,t),He(e,t)}}function mx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;i.uniform3uiv(this.addr,t),He(e,t)}}function gx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;i.uniform4uiv(this.addr,t),He(e,t)}}function xx(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(qu.compareFunction=Yh,r=qu):r=fd,e.setTexture2D(t||r,s)}function vx(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||md,s)}function _x(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||gd,s)}function Mx(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||pd,s)}function yx(i){switch(i){case 5126:return nx;case 35664:return ix;case 35665:return sx;case 35666:return rx;case 35674:return ox;case 35675:return ax;case 35676:return lx;case 5124:case 35670:return cx;case 35667:case 35671:return ux;case 35668:case 35672:return hx;case 35669:case 35673:return dx;case 5125:return fx;case 36294:return px;case 36295:return mx;case 36296:return gx;case 35678:case 36198:case 36298:case 36306:case 35682:return xx;case 35679:case 36299:case 36307:return vx;case 35680:case 36300:case 36308:case 36293:return _x;case 36289:case 36303:case 36311:case 36292:return Mx}}function Sx(i,t){i.uniform1fv(this.addr,t)}function wx(i,t){const e=ir(t,this.size,2);i.uniform2fv(this.addr,e)}function bx(i,t){const e=ir(t,this.size,3);i.uniform3fv(this.addr,e)}function Ex(i,t){const e=ir(t,this.size,4);i.uniform4fv(this.addr,e)}function Tx(i,t){const e=ir(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Ax(i,t){const e=ir(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Cx(i,t){const e=ir(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Rx(i,t){i.uniform1iv(this.addr,t)}function Px(i,t){i.uniform2iv(this.addr,t)}function Lx(i,t){i.uniform3iv(this.addr,t)}function Dx(i,t){i.uniform4iv(this.addr,t)}function Ix(i,t){i.uniform1uiv(this.addr,t)}function Fx(i,t){i.uniform2uiv(this.addr,t)}function Ux(i,t){i.uniform3uiv(this.addr,t)}function Nx(i,t){i.uniform4uiv(this.addr,t)}function Ox(i,t,e){const n=this.cache,s=t.length,r=aa(e,s);Ge(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||fd,r[o])}function Bx(i,t,e){const n=this.cache,s=t.length,r=aa(e,s);Ge(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||md,r[o])}function zx(i,t,e){const n=this.cache,s=t.length,r=aa(e,s);Ge(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||gd,r[o])}function kx(i,t,e){const n=this.cache,s=t.length,r=aa(e,s);Ge(n,r)||(i.uniform1iv(this.addr,r),He(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||pd,r[o])}function Gx(i){switch(i){case 5126:return Sx;case 35664:return wx;case 35665:return bx;case 35666:return Ex;case 35674:return Tx;case 35675:return Ax;case 35676:return Cx;case 5124:case 35670:return Rx;case 35667:case 35671:return Px;case 35668:case 35672:return Lx;case 35669:case 35673:return Dx;case 5125:return Ix;case 36294:return Fx;case 36295:return Ux;case 36296:return Nx;case 35678:case 36198:case 36298:case 36306:case 35682:return Ox;case 35679:case 36299:case 36307:return Bx;case 35680:case 36300:case 36308:case 36293:return zx;case 36289:case 36303:case 36311:case 36292:return kx}}class Hx{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=yx(e.type)}}class Vx{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Gx(e.type)}}class Wx{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const Ja=/(\w+)(\])?(\[|\.)?/g;function Ku(i,t){i.seq.push(t),i.map[t.id]=t}function Xx(i,t,e){const n=i.name,s=n.length;for(Ja.lastIndex=0;;){const r=Ja.exec(n),o=Ja.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Ku(e,c===void 0?new Hx(a,i,t):new Vx(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new Wx(a),Ku(e,h)),e=h}}}class Fo{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Xx(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Qu(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const qx=37297;let $x=0;function Yx(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const th=new ee;function Zx(i){xe._getMatrix(th,xe.workingColorSpace,i);const t=`mat3( ${th.elements.map(e=>e.toFixed(4))} )`;switch(xe.getTransfer(i)){case Go:return[t,"LinearTransferOETF"];case Se:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function eh(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Yx(i.getShaderSource(t),o)}else return s}function jx(i,t){const e=Zx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Jx(i,t){let e;switch(t){case pf:e="Linear";break;case mf:e="Reinhard";break;case gf:e="Cineon";break;case Oh:e="ACESFilmic";break;case vf:e="AgX";break;case _f:e="Neutral";break;case xf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const xo=new I;function Kx(){xe.getLuminanceCoefficients(xo);const i=xo.x.toFixed(4),t=xo.y.toFixed(4),e=xo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Qx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vr).join(`
`)}function tv(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function ev(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function vr(i){return i!==""}function nh(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ih(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const nv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Kl(i){return i.replace(nv,sv)}const iv=new Map;function sv(i,t){let e=ie[t];if(e===void 0){const n=iv.get(t);if(n!==void 0)e=ie[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Kl(e)}const rv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function sh(i){return i.replace(rv,ov)}function ov(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function rh(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function av(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Nh?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===qd?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ri&&(t="SHADOWMAP_TYPE_VSM"),t}function lv(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ws:case Xs:t="ENVMAP_TYPE_CUBE";break;case ra:t="ENVMAP_TYPE_CUBE_UV";break}return t}function cv(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Xs:t="ENVMAP_MODE_REFRACTION";break}return t}function uv(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case yc:t="ENVMAP_BLENDING_MULTIPLY";break;case df:t="ENVMAP_BLENDING_MIX";break;case ff:t="ENVMAP_BLENDING_ADD";break}return t}function hv(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function dv(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=av(e),c=lv(e),u=cv(e),h=uv(e),d=hv(e),f=Qx(e),g=tv(r),v=s.createProgram();let p,m,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(vr).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(vr).join(`
`),m.length>0&&(m+=`
`)):(p=[rh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vr).join(`
`),m=[rh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ri?"#define TONE_MAPPING":"",e.toneMapping!==Ri?ie.tonemapping_pars_fragment:"",e.toneMapping!==Ri?Jx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ie.colorspace_pars_fragment,jx("linearToOutputTexel",e.outputColorSpace),Kx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vr).join(`
`)),o=Kl(o),o=nh(o,e),o=ih(o,e),a=Kl(a),a=nh(a,e),a=ih(a,e),o=sh(o),a=sh(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",e.glslVersion===su?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===su?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const M=y+p+o,x=y+m+a,D=Qu(s,s.VERTEX_SHADER,M),E=Qu(s,s.FRAGMENT_SHADER,x);s.attachShader(v,D),s.attachShader(v,E),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function T(L){if(i.debug.checkShaderErrors){const z=s.getProgramInfoLog(v).trim(),U=s.getShaderInfoLog(D).trim(),k=s.getShaderInfoLog(E).trim();let V=!0,H=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,D,E);else{const K=eh(s,D,"vertex"),Y=eh(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+z+`
`+K+`
`+Y)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(U===""||k==="")&&(H=!1);H&&(L.diagnostics={runnable:V,programLog:z,vertexShader:{log:U,prefix:p},fragmentShader:{log:k,prefix:m}})}s.deleteShader(D),s.deleteShader(E),P=new Fo(s,v),S=ev(s,v)}let P;this.getUniforms=function(){return P===void 0&&T(this),P};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(v,qx)),_},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=$x++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=D,this.fragmentShader=E,this}let fv=0;class pv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new mv(t),e.set(t,n)),n}}class mv{constructor(t){this.id=fv++,this.code=t,this.usedTimes=0}}function gv(i,t,e,n,s,r,o){const a=new Dc,l=new pv,c=new Set,u=[],h=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(S){return c.add(S),S===0?"uv":`uv${S}`}function p(S,_,L,z,U){const k=z.fog,V=U.geometry,H=S.isMeshStandardMaterial?z.environment:null,K=(S.isMeshStandardMaterial?e:t).get(S.envMap||H),Y=K&&K.mapping===ra?K.image.height:null,ut=g[S.type];S.precision!==null&&(f=s.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const pt=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,bt=pt!==void 0?pt.length:0;let Xt=0;V.morphAttributes.position!==void 0&&(Xt=1),V.morphAttributes.normal!==void 0&&(Xt=2),V.morphAttributes.color!==void 0&&(Xt=3);let ae,et,mt,Tt;if(ut){const St=qn[ut];ae=St.vertexShader,et=St.fragmentShader}else ae=S.vertexShader,et=S.fragmentShader,l.update(S),mt=l.getVertexShaderID(S),Tt=l.getFragmentShaderID(S);const dt=i.getRenderTarget(),Ut=i.state.buffers.depth.getReversed(),re=U.isInstancedMesh===!0,Ot=U.isBatchedMesh===!0,le=!!S.map,ot=!!S.matcap,st=!!K,C=!!S.aoMap,Dt=!!S.lightMap,ct=!!S.bumpMap,Et=!!S.normalMap,ft=!!S.displacementMap,Bt=!!S.emissiveMap,Mt=!!S.metalnessMap,A=!!S.roughnessMap,w=S.anisotropy>0,W=S.clearcoat>0,Q=S.dispersion>0,nt=S.iridescence>0,tt=S.sheen>0,It=S.transmission>0,xt=w&&!!S.anisotropyMap,wt=W&&!!S.clearcoatMap,Kt=W&&!!S.clearcoatNormalMap,rt=W&&!!S.clearcoatRoughnessMap,At=nt&&!!S.iridescenceMap,kt=nt&&!!S.iridescenceThicknessMap,Pt=tt&&!!S.sheenColorMap,Lt=tt&&!!S.sheenRoughnessMap,ce=!!S.specularMap,j=!!S.specularColorMap,J=!!S.specularIntensityMap,R=It&&!!S.transmissionMap,N=It&&!!S.thicknessMap,F=!!S.gradientMap,G=!!S.alphaMap,q=S.alphaTest>0,Z=!!S.alphaHash,at=!!S.extensions;let it=Ri;S.toneMapped&&(dt===null||dt.isXRRenderTarget===!0)&&(it=i.toneMapping);const yt={shaderID:ut,shaderType:S.type,shaderName:S.name,vertexShader:ae,fragmentShader:et,defines:S.defines,customVertexShaderID:mt,customFragmentShaderID:Tt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Ot,batchingColor:Ot&&U._colorsTexture!==null,instancing:re,instancingColor:re&&U.instanceColor!==null,instancingMorph:re&&U.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:dt===null?i.outputColorSpace:dt.isXRRenderTarget===!0?dt.texture.colorSpace:Ys,alphaToCoverage:!!S.alphaToCoverage,map:le,matcap:ot,envMap:st,envMapMode:st&&K.mapping,envMapCubeUVHeight:Y,aoMap:C,lightMap:Dt,bumpMap:ct,normalMap:Et,displacementMap:d&&ft,emissiveMap:Bt,normalMapObjectSpace:Et&&S.normalMapType===wf,normalMapTangentSpace:Et&&S.normalMapType===Rc,metalnessMap:Mt,roughnessMap:A,anisotropy:w,anisotropyMap:xt,clearcoat:W,clearcoatMap:wt,clearcoatNormalMap:Kt,clearcoatRoughnessMap:rt,dispersion:Q,iridescence:nt,iridescenceMap:At,iridescenceThicknessMap:kt,sheen:tt,sheenColorMap:Pt,sheenRoughnessMap:Lt,specularMap:ce,specularColorMap:j,specularIntensityMap:J,transmission:It,transmissionMap:R,thicknessMap:N,gradientMap:F,opaque:S.transparent===!1&&S.blending===Bs&&S.alphaToCoverage===!1,alphaMap:G,alphaTest:q,alphaHash:Z,combine:S.combine,mapUv:le&&v(S.map.channel),aoMapUv:C&&v(S.aoMap.channel),lightMapUv:Dt&&v(S.lightMap.channel),bumpMapUv:ct&&v(S.bumpMap.channel),normalMapUv:Et&&v(S.normalMap.channel),displacementMapUv:ft&&v(S.displacementMap.channel),emissiveMapUv:Bt&&v(S.emissiveMap.channel),metalnessMapUv:Mt&&v(S.metalnessMap.channel),roughnessMapUv:A&&v(S.roughnessMap.channel),anisotropyMapUv:xt&&v(S.anisotropyMap.channel),clearcoatMapUv:wt&&v(S.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&v(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:rt&&v(S.clearcoatRoughnessMap.channel),iridescenceMapUv:At&&v(S.iridescenceMap.channel),iridescenceThicknessMapUv:kt&&v(S.iridescenceThicknessMap.channel),sheenColorMapUv:Pt&&v(S.sheenColorMap.channel),sheenRoughnessMapUv:Lt&&v(S.sheenRoughnessMap.channel),specularMapUv:ce&&v(S.specularMap.channel),specularColorMapUv:j&&v(S.specularColorMap.channel),specularIntensityMapUv:J&&v(S.specularIntensityMap.channel),transmissionMapUv:R&&v(S.transmissionMap.channel),thicknessMapUv:N&&v(S.thicknessMap.channel),alphaMapUv:G&&v(S.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(Et||w),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!V.attributes.uv&&(le||G),fog:!!k,useFog:S.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Ut,skinning:U.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:bt,morphTextureStride:Xt,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:it,decodeVideoTexture:le&&S.map.isVideoTexture===!0&&xe.getTransfer(S.map.colorSpace)===Se,decodeVideoTextureEmissive:Bt&&S.emissiveMap.isVideoTexture===!0&&xe.getTransfer(S.emissiveMap.colorSpace)===Se,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===qe,flipSided:S.side===on,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:at&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(at&&S.extensions.multiDraw===!0||Ot)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return yt.vertexUv1s=c.has(1),yt.vertexUv2s=c.has(2),yt.vertexUv3s=c.has(3),c.clear(),yt}function m(S){const _=[];if(S.shaderID?_.push(S.shaderID):(_.push(S.customVertexShaderID),_.push(S.customFragmentShaderID)),S.defines!==void 0)for(const L in S.defines)_.push(L),_.push(S.defines[L]);return S.isRawShaderMaterial===!1&&(y(_,S),M(_,S),_.push(i.outputColorSpace)),_.push(S.customProgramCacheKey),_.join()}function y(S,_){S.push(_.precision),S.push(_.outputColorSpace),S.push(_.envMapMode),S.push(_.envMapCubeUVHeight),S.push(_.mapUv),S.push(_.alphaMapUv),S.push(_.lightMapUv),S.push(_.aoMapUv),S.push(_.bumpMapUv),S.push(_.normalMapUv),S.push(_.displacementMapUv),S.push(_.emissiveMapUv),S.push(_.metalnessMapUv),S.push(_.roughnessMapUv),S.push(_.anisotropyMapUv),S.push(_.clearcoatMapUv),S.push(_.clearcoatNormalMapUv),S.push(_.clearcoatRoughnessMapUv),S.push(_.iridescenceMapUv),S.push(_.iridescenceThicknessMapUv),S.push(_.sheenColorMapUv),S.push(_.sheenRoughnessMapUv),S.push(_.specularMapUv),S.push(_.specularColorMapUv),S.push(_.specularIntensityMapUv),S.push(_.transmissionMapUv),S.push(_.thicknessMapUv),S.push(_.combine),S.push(_.fogExp2),S.push(_.sizeAttenuation),S.push(_.morphTargetsCount),S.push(_.morphAttributeCount),S.push(_.numDirLights),S.push(_.numPointLights),S.push(_.numSpotLights),S.push(_.numSpotLightMaps),S.push(_.numHemiLights),S.push(_.numRectAreaLights),S.push(_.numDirLightShadows),S.push(_.numPointLightShadows),S.push(_.numSpotLightShadows),S.push(_.numSpotLightShadowsWithMaps),S.push(_.numLightProbes),S.push(_.shadowMapType),S.push(_.toneMapping),S.push(_.numClippingPlanes),S.push(_.numClipIntersection),S.push(_.depthPacking)}function M(S,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reverseDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),S.push(a.mask)}function x(S){const _=g[S.type];let L;if(_){const z=qn[_];L=np.clone(z.uniforms)}else L=S.uniforms;return L}function D(S,_){let L;for(let z=0,U=u.length;z<U;z++){const k=u[z];if(k.cacheKey===_){L=k,++L.usedTimes;break}}return L===void 0&&(L=new dv(i,_,S,r),u.push(L)),L}function E(S){if(--S.usedTimes===0){const _=u.indexOf(S);u[_]=u[u.length-1],u.pop(),S.destroy()}}function T(S){l.remove(S)}function P(){l.dispose()}return{getParameters:p,getProgramCacheKey:m,getUniforms:x,acquireProgram:D,releaseProgram:E,releaseShaderCache:T,programs:u,dispose:P}}function xv(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function vv(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function oh(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function ah(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h,d,f,g,v,p){let m=i[t];return m===void 0?(m={id:h.id,object:h,geometry:d,material:f,groupOrder:g,renderOrder:h.renderOrder,z:v,group:p},i[t]=m):(m.id=h.id,m.object=h,m.geometry=d,m.material=f,m.groupOrder=g,m.renderOrder=h.renderOrder,m.z=v,m.group=p),t++,m}function a(h,d,f,g,v,p){const m=o(h,d,f,g,v,p);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):e.push(m)}function l(h,d,f,g,v,p){const m=o(h,d,f,g,v,p);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):e.unshift(m)}function c(h,d){e.length>1&&e.sort(h||vv),n.length>1&&n.sort(d||oh),s.length>1&&s.sort(d||oh)}function u(){for(let h=t,d=i.length;h<d;h++){const f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:u,sort:c}}function _v(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new ah,i.set(n,[o])):s>=r.length?(o=new ah,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Mv(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new I,color:new Rt};break;case"SpotLight":e={position:new I,direction:new I,color:new Rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new Rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new Rt,groundColor:new Rt};break;case"RectAreaLight":e={color:new Rt,position:new I,halfWidth:new I,halfHeight:new I};break}return i[t.id]=e,e}}}function yv(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Sv=0;function wv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function bv(i){const t=new Mv,e=yv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new I);const s=new I,r=new ye,o=new ye;function a(c){let u=0,h=0,d=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let f=0,g=0,v=0,p=0,m=0,y=0,M=0,x=0,D=0,E=0,T=0;c.sort(wv);for(let S=0,_=c.length;S<_;S++){const L=c[S],z=L.color,U=L.intensity,k=L.distance,V=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)u+=z.r*U,h+=z.g*U,d+=z.b*U;else if(L.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(L.sh.coefficients[H],U);T++}else if(L.isDirectionalLight){const H=t.get(L);if(H.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const K=L.shadow,Y=e.get(L);Y.shadowIntensity=K.intensity,Y.shadowBias=K.bias,Y.shadowNormalBias=K.normalBias,Y.shadowRadius=K.radius,Y.shadowMapSize=K.mapSize,n.directionalShadow[f]=Y,n.directionalShadowMap[f]=V,n.directionalShadowMatrix[f]=L.shadow.matrix,y++}n.directional[f]=H,f++}else if(L.isSpotLight){const H=t.get(L);H.position.setFromMatrixPosition(L.matrixWorld),H.color.copy(z).multiplyScalar(U),H.distance=k,H.coneCos=Math.cos(L.angle),H.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),H.decay=L.decay,n.spot[v]=H;const K=L.shadow;if(L.map&&(n.spotLightMap[D]=L.map,D++,K.updateMatrices(L),L.castShadow&&E++),n.spotLightMatrix[v]=K.matrix,L.castShadow){const Y=e.get(L);Y.shadowIntensity=K.intensity,Y.shadowBias=K.bias,Y.shadowNormalBias=K.normalBias,Y.shadowRadius=K.radius,Y.shadowMapSize=K.mapSize,n.spotShadow[v]=Y,n.spotShadowMap[v]=V,x++}v++}else if(L.isRectAreaLight){const H=t.get(L);H.color.copy(z).multiplyScalar(U),H.halfWidth.set(L.width*.5,0,0),H.halfHeight.set(0,L.height*.5,0),n.rectArea[p]=H,p++}else if(L.isPointLight){const H=t.get(L);if(H.color.copy(L.color).multiplyScalar(L.intensity),H.distance=L.distance,H.decay=L.decay,L.castShadow){const K=L.shadow,Y=e.get(L);Y.shadowIntensity=K.intensity,Y.shadowBias=K.bias,Y.shadowNormalBias=K.normalBias,Y.shadowRadius=K.radius,Y.shadowMapSize=K.mapSize,Y.shadowCameraNear=K.camera.near,Y.shadowCameraFar=K.camera.far,n.pointShadow[g]=Y,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=L.shadow.matrix,M++}n.point[g]=H,g++}else if(L.isHemisphereLight){const H=t.get(L);H.skyColor.copy(L.color).multiplyScalar(U),H.groundColor.copy(L.groundColor).multiplyScalar(U),n.hemi[m]=H,m++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_t.LTC_FLOAT_1,n.rectAreaLTC2=_t.LTC_FLOAT_2):(n.rectAreaLTC1=_t.LTC_HALF_1,n.rectAreaLTC2=_t.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;const P=n.hash;(P.directionalLength!==f||P.pointLength!==g||P.spotLength!==v||P.rectAreaLength!==p||P.hemiLength!==m||P.numDirectionalShadows!==y||P.numPointShadows!==M||P.numSpotShadows!==x||P.numSpotMaps!==D||P.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=p,n.point.length=g,n.hemi.length=m,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=x+D-E,n.spotLightMap.length=D,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=T,P.directionalLength=f,P.pointLength=g,P.spotLength=v,P.rectAreaLength=p,P.hemiLength=m,P.numDirectionalShadows=y,P.numPointShadows=M,P.numSpotShadows=x,P.numSpotMaps=D,P.numLightProbes=T,n.version=Sv++)}function l(c,u){let h=0,d=0,f=0,g=0,v=0;const p=u.matrixWorldInverse;for(let m=0,y=c.length;m<y;m++){const M=c[m];if(M.isDirectionalLight){const x=n.directional[h];x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(p),h++}else if(M.isSpotLight){const x=n.spot[f];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(p),x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(p),f++}else if(M.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),x.halfWidth.set(M.width*.5,0,0),x.halfHeight.set(0,M.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(M.isPointLight){const x=n.point[d];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(p),d++}else if(M.isHemisphereLight){const x=n.hemi[v];x.direction.setFromMatrixPosition(M.matrixWorld),x.direction.transformDirection(p),v++}}}return{setup:a,setupView:l,state:n}}function lh(i){const t=new bv(i),e=[],n=[];function s(u){c.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function o(u){n.push(u)}function a(){t.setup(e)}function l(u){t.setupView(e,u)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Ev(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new lh(i),t.set(s,[a])):r>=o.length?(a=new lh(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const Tv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Av=`uniform sampler2D shadow_pass;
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
}`;function Cv(i,t,e){let n=new Fc;const s=new gt,r=new gt,o=new Le,a=new Zp({depthPacking:Sf}),l=new jp,c={},u=e.maxTextureSize,h={[Li]:on,[on]:Li,[qe]:qe},d=new Qe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new gt},radius:{value:4}},vertexShader:Tv,fragmentShader:Av}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new Ce;g.setAttribute("position",new Fe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Jt(g,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Nh;let m=this.type;this.render=function(E,T,P){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||E.length===0)return;const S=i.getRenderTarget(),_=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),z=i.state;z.setBlending(Ci),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const U=m!==ri&&this.type===ri,k=m===ri&&this.type!==ri;for(let V=0,H=E.length;V<H;V++){const K=E[V],Y=K.shadow;if(Y===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;s.copy(Y.mapSize);const ut=Y.getFrameExtents();if(s.multiply(ut),r.copy(Y.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/ut.x),s.x=r.x*ut.x,Y.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/ut.y),s.y=r.y*ut.y,Y.mapSize.y=r.y)),Y.map===null||U===!0||k===!0){const bt=this.type!==ri?{minFilter:vn,magFilter:vn}:{};Y.map!==null&&Y.map.dispose(),Y.map=new ts(s.x,s.y,bt),Y.map.texture.name=K.name+".shadowMap",Y.camera.updateProjectionMatrix()}i.setRenderTarget(Y.map),i.clear();const pt=Y.getViewportCount();for(let bt=0;bt<pt;bt++){const Xt=Y.getViewport(bt);o.set(r.x*Xt.x,r.y*Xt.y,r.x*Xt.z,r.y*Xt.w),z.viewport(o),Y.updateMatrices(K,bt),n=Y.getFrustum(),x(T,P,Y.camera,K,this.type)}Y.isPointLightShadow!==!0&&this.type===ri&&y(Y,P),Y.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(S,_,L)};function y(E,T){const P=t.update(v);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new ts(s.x,s.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(T,null,P,d,v,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(T,null,P,f,v,null)}function M(E,T,P,S){let _=null;const L=P.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(L!==void 0)_=L;else if(_=P.isPointLight===!0?l:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const z=_.uuid,U=T.uuid;let k=c[z];k===void 0&&(k={},c[z]=k);let V=k[U];V===void 0&&(V=_.clone(),k[U]=V,T.addEventListener("dispose",D)),_=V}if(_.visible=T.visible,_.wireframe=T.wireframe,S===ri?_.side=T.shadowSide!==null?T.shadowSide:T.side:_.side=T.shadowSide!==null?T.shadowSide:h[T.side],_.alphaMap=T.alphaMap,_.alphaTest=T.alphaTest,_.map=T.map,_.clipShadows=T.clipShadows,_.clippingPlanes=T.clippingPlanes,_.clipIntersection=T.clipIntersection,_.displacementMap=T.displacementMap,_.displacementScale=T.displacementScale,_.displacementBias=T.displacementBias,_.wireframeLinewidth=T.wireframeLinewidth,_.linewidth=T.linewidth,P.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const z=i.properties.get(_);z.light=P}return _}function x(E,T,P,S,_){if(E.visible===!1)return;if(E.layers.test(T.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&_===ri)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,E.matrixWorld);const U=t.update(E),k=E.material;if(Array.isArray(k)){const V=U.groups;for(let H=0,K=V.length;H<K;H++){const Y=V[H],ut=k[Y.materialIndex];if(ut&&ut.visible){const pt=M(E,ut,S,_);E.onBeforeShadow(i,E,T,P,U,pt,Y),i.renderBufferDirect(P,null,U,pt,E,Y),E.onAfterShadow(i,E,T,P,U,pt,Y)}}}else if(k.visible){const V=M(E,k,S,_);E.onBeforeShadow(i,E,T,P,U,V,null),i.renderBufferDirect(P,null,U,V,E,null),E.onAfterShadow(i,E,T,P,U,V,null)}}const z=E.children;for(let U=0,k=z.length;U<k;U++)x(z[U],T,P,S,_)}function D(E){E.target.removeEventListener("dispose",D);for(const P in c){const S=c[P],_=E.target.uuid;_ in S&&(S[_].dispose(),delete S[_])}}}const Rv={[hl]:dl,[fl]:gl,[pl]:xl,[Vs]:ml,[dl]:hl,[gl]:fl,[xl]:pl,[ml]:Vs};function Pv(i,t){function e(){let R=!1;const N=new Le;let F=null;const G=new Le(0,0,0,0);return{setMask:function(q){F!==q&&!R&&(i.colorMask(q,q,q,q),F=q)},setLocked:function(q){R=q},setClear:function(q,Z,at,it,yt){yt===!0&&(q*=it,Z*=it,at*=it),N.set(q,Z,at,it),G.equals(N)===!1&&(i.clearColor(q,Z,at,it),G.copy(N))},reset:function(){R=!1,F=null,G.set(-1,0,0,0)}}}function n(){let R=!1,N=!1,F=null,G=null,q=null;return{setReversed:function(Z){if(N!==Z){const at=t.get("EXT_clip_control");N?at.clipControlEXT(at.LOWER_LEFT_EXT,at.ZERO_TO_ONE_EXT):at.clipControlEXT(at.LOWER_LEFT_EXT,at.NEGATIVE_ONE_TO_ONE_EXT);const it=q;q=null,this.setClear(it)}N=Z},getReversed:function(){return N},setTest:function(Z){Z?dt(i.DEPTH_TEST):Ut(i.DEPTH_TEST)},setMask:function(Z){F!==Z&&!R&&(i.depthMask(Z),F=Z)},setFunc:function(Z){if(N&&(Z=Rv[Z]),G!==Z){switch(Z){case hl:i.depthFunc(i.NEVER);break;case dl:i.depthFunc(i.ALWAYS);break;case fl:i.depthFunc(i.LESS);break;case Vs:i.depthFunc(i.LEQUAL);break;case pl:i.depthFunc(i.EQUAL);break;case ml:i.depthFunc(i.GEQUAL);break;case gl:i.depthFunc(i.GREATER);break;case xl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}G=Z}},setLocked:function(Z){R=Z},setClear:function(Z){q!==Z&&(N&&(Z=1-Z),i.clearDepth(Z),q=Z)},reset:function(){R=!1,F=null,G=null,q=null,N=!1}}}function s(){let R=!1,N=null,F=null,G=null,q=null,Z=null,at=null,it=null,yt=null;return{setTest:function(St){R||(St?dt(i.STENCIL_TEST):Ut(i.STENCIL_TEST))},setMask:function(St){N!==St&&!R&&(i.stencilMask(St),N=St)},setFunc:function(St,fe,ne){(F!==St||G!==fe||q!==ne)&&(i.stencilFunc(St,fe,ne),F=St,G=fe,q=ne)},setOp:function(St,fe,ne){(Z!==St||at!==fe||it!==ne)&&(i.stencilOp(St,fe,ne),Z=St,at=fe,it=ne)},setLocked:function(St){R=St},setClear:function(St){yt!==St&&(i.clearStencil(St),yt=St)},reset:function(){R=!1,N=null,F=null,G=null,q=null,Z=null,at=null,it=null,yt=null}}}const r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap;let u={},h={},d=new WeakMap,f=[],g=null,v=!1,p=null,m=null,y=null,M=null,x=null,D=null,E=null,T=new Rt(0,0,0),P=0,S=!1,_=null,L=null,z=null,U=null,k=null;const V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,K=0;const Y=i.getParameter(i.VERSION);Y.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(Y)[1]),H=K>=1):Y.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),H=K>=2);let ut=null,pt={};const bt=i.getParameter(i.SCISSOR_BOX),Xt=i.getParameter(i.VIEWPORT),ae=new Le().fromArray(bt),et=new Le().fromArray(Xt);function mt(R,N,F,G){const q=new Uint8Array(4),Z=i.createTexture();i.bindTexture(R,Z),i.texParameteri(R,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(R,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let at=0;at<F;at++)R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY?i.texImage3D(N,0,i.RGBA,1,1,G,0,i.RGBA,i.UNSIGNED_BYTE,q):i.texImage2D(N+at,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,q);return Z}const Tt={};Tt[i.TEXTURE_2D]=mt(i.TEXTURE_2D,i.TEXTURE_2D,1),Tt[i.TEXTURE_CUBE_MAP]=mt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Tt[i.TEXTURE_2D_ARRAY]=mt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Tt[i.TEXTURE_3D]=mt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),dt(i.DEPTH_TEST),o.setFunc(Vs),ct(!1),Et(Qc),dt(i.CULL_FACE),C(Ci);function dt(R){u[R]!==!0&&(i.enable(R),u[R]=!0)}function Ut(R){u[R]!==!1&&(i.disable(R),u[R]=!1)}function re(R,N){return h[R]!==N?(i.bindFramebuffer(R,N),h[R]=N,R===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=N),R===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=N),!0):!1}function Ot(R,N){let F=f,G=!1;if(R){F=d.get(N),F===void 0&&(F=[],d.set(N,F));const q=R.textures;if(F.length!==q.length||F[0]!==i.COLOR_ATTACHMENT0){for(let Z=0,at=q.length;Z<at;Z++)F[Z]=i.COLOR_ATTACHMENT0+Z;F.length=q.length,G=!0}}else F[0]!==i.BACK&&(F[0]=i.BACK,G=!0);G&&i.drawBuffers(F)}function le(R){return g!==R?(i.useProgram(R),g=R,!0):!1}const ot={[Wi]:i.FUNC_ADD,[Yd]:i.FUNC_SUBTRACT,[Zd]:i.FUNC_REVERSE_SUBTRACT};ot[jd]=i.MIN,ot[Jd]=i.MAX;const st={[Kd]:i.ZERO,[Qd]:i.ONE,[tf]:i.SRC_COLOR,[cl]:i.SRC_ALPHA,[af]:i.SRC_ALPHA_SATURATE,[rf]:i.DST_COLOR,[nf]:i.DST_ALPHA,[ef]:i.ONE_MINUS_SRC_COLOR,[ul]:i.ONE_MINUS_SRC_ALPHA,[of]:i.ONE_MINUS_DST_COLOR,[sf]:i.ONE_MINUS_DST_ALPHA,[lf]:i.CONSTANT_COLOR,[cf]:i.ONE_MINUS_CONSTANT_COLOR,[uf]:i.CONSTANT_ALPHA,[hf]:i.ONE_MINUS_CONSTANT_ALPHA};function C(R,N,F,G,q,Z,at,it,yt,St){if(R===Ci){v===!0&&(Ut(i.BLEND),v=!1);return}if(v===!1&&(dt(i.BLEND),v=!0),R!==$d){if(R!==p||St!==S){if((m!==Wi||x!==Wi)&&(i.blendEquation(i.FUNC_ADD),m=Wi,x=Wi),St)switch(R){case Bs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ll:i.blendFunc(i.ONE,i.ONE);break;case tu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case eu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}else switch(R){case Bs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ll:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case tu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case eu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}y=null,M=null,D=null,E=null,T.set(0,0,0),P=0,p=R,S=St}return}q=q||N,Z=Z||F,at=at||G,(N!==m||q!==x)&&(i.blendEquationSeparate(ot[N],ot[q]),m=N,x=q),(F!==y||G!==M||Z!==D||at!==E)&&(i.blendFuncSeparate(st[F],st[G],st[Z],st[at]),y=F,M=G,D=Z,E=at),(it.equals(T)===!1||yt!==P)&&(i.blendColor(it.r,it.g,it.b,yt),T.copy(it),P=yt),p=R,S=!1}function Dt(R,N){R.side===qe?Ut(i.CULL_FACE):dt(i.CULL_FACE);let F=R.side===on;N&&(F=!F),ct(F),R.blending===Bs&&R.transparent===!1?C(Ci):C(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),o.setFunc(R.depthFunc),o.setTest(R.depthTest),o.setMask(R.depthWrite),r.setMask(R.colorWrite);const G=R.stencilWrite;a.setTest(G),G&&(a.setMask(R.stencilWriteMask),a.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),a.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),Bt(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?dt(i.SAMPLE_ALPHA_TO_COVERAGE):Ut(i.SAMPLE_ALPHA_TO_COVERAGE)}function ct(R){_!==R&&(R?i.frontFace(i.CW):i.frontFace(i.CCW),_=R)}function Et(R){R!==Wd?(dt(i.CULL_FACE),R!==L&&(R===Qc?i.cullFace(i.BACK):R===Xd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ut(i.CULL_FACE),L=R}function ft(R){R!==z&&(H&&i.lineWidth(R),z=R)}function Bt(R,N,F){R?(dt(i.POLYGON_OFFSET_FILL),(U!==N||k!==F)&&(i.polygonOffset(N,F),U=N,k=F)):Ut(i.POLYGON_OFFSET_FILL)}function Mt(R){R?dt(i.SCISSOR_TEST):Ut(i.SCISSOR_TEST)}function A(R){R===void 0&&(R=i.TEXTURE0+V-1),ut!==R&&(i.activeTexture(R),ut=R)}function w(R,N,F){F===void 0&&(ut===null?F=i.TEXTURE0+V-1:F=ut);let G=pt[F];G===void 0&&(G={type:void 0,texture:void 0},pt[F]=G),(G.type!==R||G.texture!==N)&&(ut!==F&&(i.activeTexture(F),ut=F),i.bindTexture(R,N||Tt[R]),G.type=R,G.texture=N)}function W(){const R=pt[ut];R!==void 0&&R.type!==void 0&&(i.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function Q(){try{i.compressedTexImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function nt(){try{i.compressedTexImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function tt(){try{i.texSubImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function It(){try{i.texSubImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function xt(){try{i.compressedTexSubImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function wt(){try{i.compressedTexSubImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Kt(){try{i.texStorage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function rt(){try{i.texStorage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function At(){try{i.texImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function kt(){try{i.texImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Pt(R){ae.equals(R)===!1&&(i.scissor(R.x,R.y,R.z,R.w),ae.copy(R))}function Lt(R){et.equals(R)===!1&&(i.viewport(R.x,R.y,R.z,R.w),et.copy(R))}function ce(R,N){let F=c.get(N);F===void 0&&(F=new WeakMap,c.set(N,F));let G=F.get(R);G===void 0&&(G=i.getUniformBlockIndex(N,R.name),F.set(R,G))}function j(R,N){const G=c.get(N).get(R);l.get(N)!==G&&(i.uniformBlockBinding(N,G,R.__bindingPointIndex),l.set(N,G))}function J(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},ut=null,pt={},h={},d=new WeakMap,f=[],g=null,v=!1,p=null,m=null,y=null,M=null,x=null,D=null,E=null,T=new Rt(0,0,0),P=0,S=!1,_=null,L=null,z=null,U=null,k=null,ae.set(0,0,i.canvas.width,i.canvas.height),et.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:dt,disable:Ut,bindFramebuffer:re,drawBuffers:Ot,useProgram:le,setBlending:C,setMaterial:Dt,setFlipSided:ct,setCullFace:Et,setLineWidth:ft,setPolygonOffset:Bt,setScissorTest:Mt,activeTexture:A,bindTexture:w,unbindTexture:W,compressedTexImage2D:Q,compressedTexImage3D:nt,texImage2D:At,texImage3D:kt,updateUBOMapping:ce,uniformBlockBinding:j,texStorage2D:Kt,texStorage3D:rt,texSubImage2D:tt,texSubImage3D:It,compressedTexSubImage2D:xt,compressedTexSubImage3D:wt,scissor:Pt,viewport:Lt,reset:J}}function Lv(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new gt,u=new WeakMap;let h;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,w){return f?new OffscreenCanvas(A,w):Vo("canvas")}function v(A,w,W){let Q=1;const nt=Mt(A);if((nt.width>W||nt.height>W)&&(Q=W/Math.max(nt.width,nt.height)),Q<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const tt=Math.floor(Q*nt.width),It=Math.floor(Q*nt.height);h===void 0&&(h=g(tt,It));const xt=w?g(tt,It):h;return xt.width=tt,xt.height=It,xt.getContext("2d").drawImage(A,0,0,tt,It),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+tt+"x"+It+")."),xt}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),A;return A}function p(A){return A.generateMipmaps}function m(A){i.generateMipmap(A)}function y(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(A,w,W,Q,nt=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let tt=w;if(w===i.RED&&(W===i.FLOAT&&(tt=i.R32F),W===i.HALF_FLOAT&&(tt=i.R16F),W===i.UNSIGNED_BYTE&&(tt=i.R8)),w===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(tt=i.R8UI),W===i.UNSIGNED_SHORT&&(tt=i.R16UI),W===i.UNSIGNED_INT&&(tt=i.R32UI),W===i.BYTE&&(tt=i.R8I),W===i.SHORT&&(tt=i.R16I),W===i.INT&&(tt=i.R32I)),w===i.RG&&(W===i.FLOAT&&(tt=i.RG32F),W===i.HALF_FLOAT&&(tt=i.RG16F),W===i.UNSIGNED_BYTE&&(tt=i.RG8)),w===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(tt=i.RG8UI),W===i.UNSIGNED_SHORT&&(tt=i.RG16UI),W===i.UNSIGNED_INT&&(tt=i.RG32UI),W===i.BYTE&&(tt=i.RG8I),W===i.SHORT&&(tt=i.RG16I),W===i.INT&&(tt=i.RG32I)),w===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(tt=i.RGB8UI),W===i.UNSIGNED_SHORT&&(tt=i.RGB16UI),W===i.UNSIGNED_INT&&(tt=i.RGB32UI),W===i.BYTE&&(tt=i.RGB8I),W===i.SHORT&&(tt=i.RGB16I),W===i.INT&&(tt=i.RGB32I)),w===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(tt=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(tt=i.RGBA16UI),W===i.UNSIGNED_INT&&(tt=i.RGBA32UI),W===i.BYTE&&(tt=i.RGBA8I),W===i.SHORT&&(tt=i.RGBA16I),W===i.INT&&(tt=i.RGBA32I)),w===i.RGB&&W===i.UNSIGNED_INT_5_9_9_9_REV&&(tt=i.RGB9_E5),w===i.RGBA){const It=nt?Go:xe.getTransfer(Q);W===i.FLOAT&&(tt=i.RGBA32F),W===i.HALF_FLOAT&&(tt=i.RGBA16F),W===i.UNSIGNED_BYTE&&(tt=It===Se?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT_4_4_4_4&&(tt=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(tt=i.RGB5_A1)}return(tt===i.R16F||tt===i.R32F||tt===i.RG16F||tt===i.RG32F||tt===i.RGBA16F||tt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function x(A,w){let W;return A?w===null||w===Qi||w===qs?W=i.DEPTH24_STENCIL8:w===Zn?W=i.DEPTH32F_STENCIL8:w===Tr&&(W=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Qi||w===qs?W=i.DEPTH_COMPONENT24:w===Zn?W=i.DEPTH_COMPONENT32F:w===Tr&&(W=i.DEPTH_COMPONENT16),W}function D(A,w){return p(A)===!0||A.isFramebufferTexture&&A.minFilter!==vn&&A.minFilter!==On?Math.log2(Math.max(w.width,w.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?w.mipmaps.length:1}function E(A){const w=A.target;w.removeEventListener("dispose",E),P(w),w.isVideoTexture&&u.delete(w)}function T(A){const w=A.target;w.removeEventListener("dispose",T),_(w)}function P(A){const w=n.get(A);if(w.__webglInit===void 0)return;const W=A.source,Q=d.get(W);if(Q){const nt=Q[w.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&S(A),Object.keys(Q).length===0&&d.delete(W)}n.remove(A)}function S(A){const w=n.get(A);i.deleteTexture(w.__webglTexture);const W=A.source,Q=d.get(W);delete Q[w.__cacheKey],o.memory.textures--}function _(A){const w=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(w.__webglFramebuffer[Q]))for(let nt=0;nt<w.__webglFramebuffer[Q].length;nt++)i.deleteFramebuffer(w.__webglFramebuffer[Q][nt]);else i.deleteFramebuffer(w.__webglFramebuffer[Q]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[Q])}else{if(Array.isArray(w.__webglFramebuffer))for(let Q=0;Q<w.__webglFramebuffer.length;Q++)i.deleteFramebuffer(w.__webglFramebuffer[Q]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let Q=0;Q<w.__webglColorRenderbuffer.length;Q++)w.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[Q]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const W=A.textures;for(let Q=0,nt=W.length;Q<nt;Q++){const tt=n.get(W[Q]);tt.__webglTexture&&(i.deleteTexture(tt.__webglTexture),o.memory.textures--),n.remove(W[Q])}n.remove(A)}let L=0;function z(){L=0}function U(){const A=L;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),L+=1,A}function k(A){const w=[];return w.push(A.wrapS),w.push(A.wrapT),w.push(A.wrapR||0),w.push(A.magFilter),w.push(A.minFilter),w.push(A.anisotropy),w.push(A.internalFormat),w.push(A.format),w.push(A.type),w.push(A.generateMipmaps),w.push(A.premultiplyAlpha),w.push(A.flipY),w.push(A.unpackAlignment),w.push(A.colorSpace),w.join()}function V(A,w){const W=n.get(A);if(A.isVideoTexture&&ft(A),A.isRenderTargetTexture===!1&&A.version>0&&W.__version!==A.version){const Q=A.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{et(W,A,w);return}}e.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+w)}function H(A,w){const W=n.get(A);if(A.version>0&&W.__version!==A.version){et(W,A,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+w)}function K(A,w){const W=n.get(A);if(A.version>0&&W.__version!==A.version){et(W,A,w);return}e.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+w)}function Y(A,w){const W=n.get(A);if(A.version>0&&W.__version!==A.version){mt(W,A,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+w)}const ut={[ko]:i.REPEAT,[Yn]:i.CLAMP_TO_EDGE,[Ml]:i.MIRRORED_REPEAT},pt={[vn]:i.NEAREST,[Mf]:i.NEAREST_MIPMAP_NEAREST,[Wr]:i.NEAREST_MIPMAP_LINEAR,[On]:i.LINEAR,[ga]:i.LINEAR_MIPMAP_NEAREST,[Ti]:i.LINEAR_MIPMAP_LINEAR},bt={[Tf]:i.NEVER,[Df]:i.ALWAYS,[Af]:i.LESS,[Yh]:i.LEQUAL,[Cf]:i.EQUAL,[Lf]:i.GEQUAL,[Rf]:i.GREATER,[Pf]:i.NOTEQUAL};function Xt(A,w){if(w.type===Zn&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===On||w.magFilter===ga||w.magFilter===Wr||w.magFilter===Ti||w.minFilter===On||w.minFilter===ga||w.minFilter===Wr||w.minFilter===Ti)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,ut[w.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,ut[w.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,ut[w.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,pt[w.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,pt[w.minFilter]),w.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,bt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===vn||w.minFilter!==Wr&&w.minFilter!==Ti||w.type===Zn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const W=t.get("EXT_texture_filter_anisotropic");i.texParameterf(A,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function ae(A,w){let W=!1;A.__webglInit===void 0&&(A.__webglInit=!0,w.addEventListener("dispose",E));const Q=w.source;let nt=d.get(Q);nt===void 0&&(nt={},d.set(Q,nt));const tt=k(w);if(tt!==A.__cacheKey){nt[tt]===void 0&&(nt[tt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,W=!0),nt[tt].usedTimes++;const It=nt[A.__cacheKey];It!==void 0&&(nt[A.__cacheKey].usedTimes--,It.usedTimes===0&&S(w)),A.__cacheKey=tt,A.__webglTexture=nt[tt].texture}return W}function et(A,w,W){let Q=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Q=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Q=i.TEXTURE_3D);const nt=ae(A,w),tt=w.source;e.bindTexture(Q,A.__webglTexture,i.TEXTURE0+W);const It=n.get(tt);if(tt.version!==It.__version||nt===!0){e.activeTexture(i.TEXTURE0+W);const xt=xe.getPrimaries(xe.workingColorSpace),wt=w.colorSpace===bi?null:xe.getPrimaries(w.colorSpace),Kt=w.colorSpace===bi||xt===wt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let rt=v(w.image,!1,s.maxTextureSize);rt=Bt(w,rt);const At=r.convert(w.format,w.colorSpace),kt=r.convert(w.type);let Pt=M(w.internalFormat,At,kt,w.colorSpace,w.isVideoTexture);Xt(Q,w);let Lt;const ce=w.mipmaps,j=w.isVideoTexture!==!0,J=It.__version===void 0||nt===!0,R=tt.dataReady,N=D(w,rt);if(w.isDepthTexture)Pt=x(w.format===$s,w.type),J&&(j?e.texStorage2D(i.TEXTURE_2D,1,Pt,rt.width,rt.height):e.texImage2D(i.TEXTURE_2D,0,Pt,rt.width,rt.height,0,At,kt,null));else if(w.isDataTexture)if(ce.length>0){j&&J&&e.texStorage2D(i.TEXTURE_2D,N,Pt,ce[0].width,ce[0].height);for(let F=0,G=ce.length;F<G;F++)Lt=ce[F],j?R&&e.texSubImage2D(i.TEXTURE_2D,F,0,0,Lt.width,Lt.height,At,kt,Lt.data):e.texImage2D(i.TEXTURE_2D,F,Pt,Lt.width,Lt.height,0,At,kt,Lt.data);w.generateMipmaps=!1}else j?(J&&e.texStorage2D(i.TEXTURE_2D,N,Pt,rt.width,rt.height),R&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,rt.width,rt.height,At,kt,rt.data)):e.texImage2D(i.TEXTURE_2D,0,Pt,rt.width,rt.height,0,At,kt,rt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){j&&J&&e.texStorage3D(i.TEXTURE_2D_ARRAY,N,Pt,ce[0].width,ce[0].height,rt.depth);for(let F=0,G=ce.length;F<G;F++)if(Lt=ce[F],w.format!==Bn)if(At!==null)if(j){if(R)if(w.layerUpdates.size>0){const q=Bu(Lt.width,Lt.height,w.format,w.type);for(const Z of w.layerUpdates){const at=Lt.data.subarray(Z*q/Lt.data.BYTES_PER_ELEMENT,(Z+1)*q/Lt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,F,0,0,Z,Lt.width,Lt.height,1,At,at)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,F,0,0,0,Lt.width,Lt.height,rt.depth,At,Lt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,F,Pt,Lt.width,Lt.height,rt.depth,0,Lt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else j?R&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,F,0,0,0,Lt.width,Lt.height,rt.depth,At,kt,Lt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,F,Pt,Lt.width,Lt.height,rt.depth,0,At,kt,Lt.data)}else{j&&J&&e.texStorage2D(i.TEXTURE_2D,N,Pt,ce[0].width,ce[0].height);for(let F=0,G=ce.length;F<G;F++)Lt=ce[F],w.format!==Bn?At!==null?j?R&&e.compressedTexSubImage2D(i.TEXTURE_2D,F,0,0,Lt.width,Lt.height,At,Lt.data):e.compressedTexImage2D(i.TEXTURE_2D,F,Pt,Lt.width,Lt.height,0,Lt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):j?R&&e.texSubImage2D(i.TEXTURE_2D,F,0,0,Lt.width,Lt.height,At,kt,Lt.data):e.texImage2D(i.TEXTURE_2D,F,Pt,Lt.width,Lt.height,0,At,kt,Lt.data)}else if(w.isDataArrayTexture)if(j){if(J&&e.texStorage3D(i.TEXTURE_2D_ARRAY,N,Pt,rt.width,rt.height,rt.depth),R)if(w.layerUpdates.size>0){const F=Bu(rt.width,rt.height,w.format,w.type);for(const G of w.layerUpdates){const q=rt.data.subarray(G*F/rt.data.BYTES_PER_ELEMENT,(G+1)*F/rt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,G,rt.width,rt.height,1,At,kt,q)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,At,kt,rt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Pt,rt.width,rt.height,rt.depth,0,At,kt,rt.data);else if(w.isData3DTexture)j?(J&&e.texStorage3D(i.TEXTURE_3D,N,Pt,rt.width,rt.height,rt.depth),R&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,At,kt,rt.data)):e.texImage3D(i.TEXTURE_3D,0,Pt,rt.width,rt.height,rt.depth,0,At,kt,rt.data);else if(w.isFramebufferTexture){if(J)if(j)e.texStorage2D(i.TEXTURE_2D,N,Pt,rt.width,rt.height);else{let F=rt.width,G=rt.height;for(let q=0;q<N;q++)e.texImage2D(i.TEXTURE_2D,q,Pt,F,G,0,At,kt,null),F>>=1,G>>=1}}else if(ce.length>0){if(j&&J){const F=Mt(ce[0]);e.texStorage2D(i.TEXTURE_2D,N,Pt,F.width,F.height)}for(let F=0,G=ce.length;F<G;F++)Lt=ce[F],j?R&&e.texSubImage2D(i.TEXTURE_2D,F,0,0,At,kt,Lt):e.texImage2D(i.TEXTURE_2D,F,Pt,At,kt,Lt);w.generateMipmaps=!1}else if(j){if(J){const F=Mt(rt);e.texStorage2D(i.TEXTURE_2D,N,Pt,F.width,F.height)}R&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,At,kt,rt)}else e.texImage2D(i.TEXTURE_2D,0,Pt,At,kt,rt);p(w)&&m(Q),It.__version=tt.version,w.onUpdate&&w.onUpdate(w)}A.__version=w.version}function mt(A,w,W){if(w.image.length!==6)return;const Q=ae(A,w),nt=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+W);const tt=n.get(nt);if(nt.version!==tt.__version||Q===!0){e.activeTexture(i.TEXTURE0+W);const It=xe.getPrimaries(xe.workingColorSpace),xt=w.colorSpace===bi?null:xe.getPrimaries(w.colorSpace),wt=w.colorSpace===bi||It===xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);const Kt=w.isCompressedTexture||w.image[0].isCompressedTexture,rt=w.image[0]&&w.image[0].isDataTexture,At=[];for(let G=0;G<6;G++)!Kt&&!rt?At[G]=v(w.image[G],!0,s.maxCubemapSize):At[G]=rt?w.image[G].image:w.image[G],At[G]=Bt(w,At[G]);const kt=At[0],Pt=r.convert(w.format,w.colorSpace),Lt=r.convert(w.type),ce=M(w.internalFormat,Pt,Lt,w.colorSpace),j=w.isVideoTexture!==!0,J=tt.__version===void 0||Q===!0,R=nt.dataReady;let N=D(w,kt);Xt(i.TEXTURE_CUBE_MAP,w);let F;if(Kt){j&&J&&e.texStorage2D(i.TEXTURE_CUBE_MAP,N,ce,kt.width,kt.height);for(let G=0;G<6;G++){F=At[G].mipmaps;for(let q=0;q<F.length;q++){const Z=F[q];w.format!==Bn?Pt!==null?j?R&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q,0,0,Z.width,Z.height,Pt,Z.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q,ce,Z.width,Z.height,0,Z.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):j?R&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q,0,0,Z.width,Z.height,Pt,Lt,Z.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q,ce,Z.width,Z.height,0,Pt,Lt,Z.data)}}}else{if(F=w.mipmaps,j&&J){F.length>0&&N++;const G=Mt(At[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,N,ce,G.width,G.height)}for(let G=0;G<6;G++)if(rt){j?R&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,0,0,At[G].width,At[G].height,Pt,Lt,At[G].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,ce,At[G].width,At[G].height,0,Pt,Lt,At[G].data);for(let q=0;q<F.length;q++){const at=F[q].image[G].image;j?R&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q+1,0,0,at.width,at.height,Pt,Lt,at.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q+1,ce,at.width,at.height,0,Pt,Lt,at.data)}}else{j?R&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,0,0,Pt,Lt,At[G]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,ce,Pt,Lt,At[G]);for(let q=0;q<F.length;q++){const Z=F[q];j?R&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q+1,0,0,Pt,Lt,Z.image[G]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+G,q+1,ce,Pt,Lt,Z.image[G])}}}p(w)&&m(i.TEXTURE_CUBE_MAP),tt.__version=nt.version,w.onUpdate&&w.onUpdate(w)}A.__version=w.version}function Tt(A,w,W,Q,nt,tt){const It=r.convert(W.format,W.colorSpace),xt=r.convert(W.type),wt=M(W.internalFormat,It,xt,W.colorSpace),Kt=n.get(w),rt=n.get(W);if(rt.__renderTarget=w,!Kt.__hasExternalTextures){const At=Math.max(1,w.width>>tt),kt=Math.max(1,w.height>>tt);nt===i.TEXTURE_3D||nt===i.TEXTURE_2D_ARRAY?e.texImage3D(nt,tt,wt,At,kt,w.depth,0,It,xt,null):e.texImage2D(nt,tt,wt,At,kt,0,It,xt,null)}e.bindFramebuffer(i.FRAMEBUFFER,A),Et(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Q,nt,rt.__webglTexture,0,ct(w)):(nt===i.TEXTURE_2D||nt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Q,nt,rt.__webglTexture,tt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function dt(A,w,W){if(i.bindRenderbuffer(i.RENDERBUFFER,A),w.depthBuffer){const Q=w.depthTexture,nt=Q&&Q.isDepthTexture?Q.type:null,tt=x(w.stencilBuffer,nt),It=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=ct(w);Et(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xt,tt,w.width,w.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,xt,tt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,tt,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,It,i.RENDERBUFFER,A)}else{const Q=w.textures;for(let nt=0;nt<Q.length;nt++){const tt=Q[nt],It=r.convert(tt.format,tt.colorSpace),xt=r.convert(tt.type),wt=M(tt.internalFormat,It,xt,tt.colorSpace),Kt=ct(w);W&&Et(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Kt,wt,w.width,w.height):Et(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Kt,wt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,wt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ut(A,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,A),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Q=n.get(w.depthTexture);Q.__renderTarget=w,(!Q.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),V(w.depthTexture,0);const nt=Q.__webglTexture,tt=ct(w);if(w.depthTexture.format===zs)Et(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,nt,0,tt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,nt,0);else if(w.depthTexture.format===$s)Et(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,nt,0,tt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function re(A){const w=n.get(A),W=A.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==A.depthTexture){const Q=A.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),Q){const nt=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,Q.removeEventListener("dispose",nt)};Q.addEventListener("dispose",nt),w.__depthDisposeCallback=nt}w.__boundDepthTexture=Q}if(A.depthTexture&&!w.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");Ut(w.__webglFramebuffer,A)}else if(W){w.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[Q]),w.__webglDepthbuffer[Q]===void 0)w.__webglDepthbuffer[Q]=i.createRenderbuffer(),dt(w.__webglDepthbuffer[Q],A,!1);else{const nt=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=w.__webglDepthbuffer[Q];i.bindRenderbuffer(i.RENDERBUFFER,tt),i.framebufferRenderbuffer(i.FRAMEBUFFER,nt,i.RENDERBUFFER,tt)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),dt(w.__webglDepthbuffer,A,!1);else{const Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,nt=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,nt),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,nt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ot(A,w,W){const Q=n.get(A);w!==void 0&&Tt(Q.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&re(A)}function le(A){const w=A.texture,W=n.get(A),Q=n.get(w);A.addEventListener("dispose",T);const nt=A.textures,tt=A.isWebGLCubeRenderTarget===!0,It=nt.length>1;if(It||(Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture()),Q.__version=w.version,o.memory.textures++),tt){W.__webglFramebuffer=[];for(let xt=0;xt<6;xt++)if(w.mipmaps&&w.mipmaps.length>0){W.__webglFramebuffer[xt]=[];for(let wt=0;wt<w.mipmaps.length;wt++)W.__webglFramebuffer[xt][wt]=i.createFramebuffer()}else W.__webglFramebuffer[xt]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){W.__webglFramebuffer=[];for(let xt=0;xt<w.mipmaps.length;xt++)W.__webglFramebuffer[xt]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(It)for(let xt=0,wt=nt.length;xt<wt;xt++){const Kt=n.get(nt[xt]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&Et(A)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let xt=0;xt<nt.length;xt++){const wt=nt[xt];W.__webglColorRenderbuffer[xt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[xt]);const Kt=r.convert(wt.format,wt.colorSpace),rt=r.convert(wt.type),At=M(wt.internalFormat,Kt,rt,wt.colorSpace,A.isXRRenderTarget===!0),kt=ct(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,kt,At,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,W.__webglColorRenderbuffer[xt])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),dt(W.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(tt){e.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture),Xt(i.TEXTURE_CUBE_MAP,w);for(let xt=0;xt<6;xt++)if(w.mipmaps&&w.mipmaps.length>0)for(let wt=0;wt<w.mipmaps.length;wt++)Tt(W.__webglFramebuffer[xt][wt],A,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+xt,wt);else Tt(W.__webglFramebuffer[xt],A,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0);p(w)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(It){for(let xt=0,wt=nt.length;xt<wt;xt++){const Kt=nt[xt],rt=n.get(Kt);e.bindTexture(i.TEXTURE_2D,rt.__webglTexture),Xt(i.TEXTURE_2D,Kt),Tt(W.__webglFramebuffer,A,Kt,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,0),p(Kt)&&m(i.TEXTURE_2D)}e.unbindTexture()}else{let xt=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(xt=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(xt,Q.__webglTexture),Xt(xt,w),w.mipmaps&&w.mipmaps.length>0)for(let wt=0;wt<w.mipmaps.length;wt++)Tt(W.__webglFramebuffer[wt],A,w,i.COLOR_ATTACHMENT0,xt,wt);else Tt(W.__webglFramebuffer,A,w,i.COLOR_ATTACHMENT0,xt,0);p(w)&&m(xt),e.unbindTexture()}A.depthBuffer&&re(A)}function ot(A){const w=A.textures;for(let W=0,Q=w.length;W<Q;W++){const nt=w[W];if(p(nt)){const tt=y(A),It=n.get(nt).__webglTexture;e.bindTexture(tt,It),m(tt),e.unbindTexture()}}}const st=[],C=[];function Dt(A){if(A.samples>0){if(Et(A)===!1){const w=A.textures,W=A.width,Q=A.height;let nt=i.COLOR_BUFFER_BIT;const tt=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,It=n.get(A),xt=w.length>1;if(xt)for(let wt=0;wt<w.length;wt++)e.bindFramebuffer(i.FRAMEBUFFER,It.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,It.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let wt=0;wt<w.length;wt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(nt|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(nt|=i.STENCIL_BUFFER_BIT)),xt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,It.__webglColorRenderbuffer[wt]);const Kt=n.get(w[wt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Kt,0)}i.blitFramebuffer(0,0,W,Q,0,0,W,Q,nt,i.NEAREST),l===!0&&(st.length=0,C.length=0,st.push(i.COLOR_ATTACHMENT0+wt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(st.push(tt),C.push(tt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,C)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,st))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),xt)for(let wt=0;wt<w.length;wt++){e.bindFramebuffer(i.FRAMEBUFFER,It.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,It.__webglColorRenderbuffer[wt]);const Kt=n.get(w[wt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,It.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,Kt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const w=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function ct(A){return Math.min(s.maxSamples,A.samples)}function Et(A){const w=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function ft(A){const w=o.render.frame;u.get(A)!==w&&(u.set(A,w),A.update())}function Bt(A,w){const W=A.colorSpace,Q=A.format,nt=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||W!==Ys&&W!==bi&&(xe.getTransfer(W)===Se?(Q!==Bn||nt!==fi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),w}function Mt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=z,this.setTexture2D=V,this.setTexture2DArray=H,this.setTexture3D=K,this.setTextureCube=Y,this.rebindTextures=Ot,this.setupRenderTarget=le,this.updateRenderTargetMipmap=ot,this.updateMultisampleRenderTarget=Dt,this.setupDepthRenderbuffer=re,this.setupFrameBufferTexture=Tt,this.useMultisampledRTT=Et}function Dv(i,t){function e(n,s=bi){let r;const o=xe.getTransfer(s);if(n===fi)return i.UNSIGNED_BYTE;if(n===wc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===bc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Gh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===zh)return i.BYTE;if(n===kh)return i.SHORT;if(n===Tr)return i.UNSIGNED_SHORT;if(n===Sc)return i.INT;if(n===Qi)return i.UNSIGNED_INT;if(n===Zn)return i.FLOAT;if(n===kr)return i.HALF_FLOAT;if(n===Hh)return i.ALPHA;if(n===Vh)return i.RGB;if(n===Bn)return i.RGBA;if(n===Wh)return i.LUMINANCE;if(n===Xh)return i.LUMINANCE_ALPHA;if(n===zs)return i.DEPTH_COMPONENT;if(n===$s)return i.DEPTH_STENCIL;if(n===Ec)return i.RED;if(n===Tc)return i.RED_INTEGER;if(n===qh)return i.RG;if(n===Ac)return i.RG_INTEGER;if(n===Cc)return i.RGBA_INTEGER;if(n===Ro||n===Po||n===Lo||n===Do)if(o===Se)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ro)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Lo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Do)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ro)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Po)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Lo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Do)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===yl||n===Sl||n===wl||n===bl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===yl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Sl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===wl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===bl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===El||n===Tl||n===Al)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===El||n===Tl)return o===Se?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Al)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Cl||n===Rl||n===Pl||n===Ll||n===Dl||n===Il||n===Fl||n===Ul||n===Nl||n===Ol||n===Bl||n===zl||n===kl||n===Gl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Cl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Rl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Pl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ll)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Dl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Il)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Fl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ul)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Nl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ol)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Bl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===zl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===kl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Gl)return o===Se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Io||n===Hl||n===Vl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Io)return o===Se?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Hl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Vl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===$h||n===Wl||n===Xl||n===ql)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Io)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Wl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ql)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===qs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const Iv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Fv=`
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

}`;class Uv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Ze,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Qe({vertexShader:Iv,fragmentShader:Fv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Jt(new Hn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Nv extends tr{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,g=null;const v=new Uv,p=e.getContextAttributes();let m=null,y=null;const M=[],x=[],D=new gt;let E=null;const T=new wn;T.viewport=new Le;const P=new wn;P.viewport=new Le;const S=[T,P],_=new nm;let L=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(et){let mt=M[et];return mt===void 0&&(mt=new Ba,M[et]=mt),mt.getTargetRaySpace()},this.getControllerGrip=function(et){let mt=M[et];return mt===void 0&&(mt=new Ba,M[et]=mt),mt.getGripSpace()},this.getHand=function(et){let mt=M[et];return mt===void 0&&(mt=new Ba,M[et]=mt),mt.getHandSpace()};function U(et){const mt=x.indexOf(et.inputSource);if(mt===-1)return;const Tt=M[mt];Tt!==void 0&&(Tt.update(et.inputSource,et.frame,c||o),Tt.dispatchEvent({type:et.type,data:et.inputSource}))}function k(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",V);for(let et=0;et<M.length;et++){const mt=x[et];mt!==null&&(x[et]=null,M[et].disconnect(mt))}L=null,z=null,v.reset(),t.setRenderTarget(m),f=null,d=null,h=null,s=null,y=null,ae.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(et){r=et,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(et){a=et,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(et){c=et},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(et){if(s=et,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",k),s.addEventListener("inputsourceschange",V),p.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(D),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Tt=null,dt=null,Ut=null;p.depth&&(Ut=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Tt=p.stencil?$s:zs,dt=p.stencil?qs:Qi);const re={colorFormat:e.RGBA8,depthFormat:Ut,scaleFactor:r};h=new XRWebGLBinding(s,e),d=h.createProjectionLayer(re),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new ts(d.textureWidth,d.textureHeight,{format:Bn,type:fi,depthTexture:new id(d.textureWidth,d.textureHeight,dt,void 0,void 0,void 0,void 0,void 0,void 0,Tt),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const Tt={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Tt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ts(f.framebufferWidth,f.framebufferHeight,{format:Bn,type:fi,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ae.setContext(s),ae.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function V(et){for(let mt=0;mt<et.removed.length;mt++){const Tt=et.removed[mt],dt=x.indexOf(Tt);dt>=0&&(x[dt]=null,M[dt].disconnect(Tt))}for(let mt=0;mt<et.added.length;mt++){const Tt=et.added[mt];let dt=x.indexOf(Tt);if(dt===-1){for(let re=0;re<M.length;re++)if(re>=x.length){x.push(Tt),dt=re;break}else if(x[re]===null){x[re]=Tt,dt=re;break}if(dt===-1)break}const Ut=M[dt];Ut&&Ut.connect(Tt)}}const H=new I,K=new I;function Y(et,mt,Tt){H.setFromMatrixPosition(mt.matrixWorld),K.setFromMatrixPosition(Tt.matrixWorld);const dt=H.distanceTo(K),Ut=mt.projectionMatrix.elements,re=Tt.projectionMatrix.elements,Ot=Ut[14]/(Ut[10]-1),le=Ut[14]/(Ut[10]+1),ot=(Ut[9]+1)/Ut[5],st=(Ut[9]-1)/Ut[5],C=(Ut[8]-1)/Ut[0],Dt=(re[8]+1)/re[0],ct=Ot*C,Et=Ot*Dt,ft=dt/(-C+Dt),Bt=ft*-C;if(mt.matrixWorld.decompose(et.position,et.quaternion,et.scale),et.translateX(Bt),et.translateZ(ft),et.matrixWorld.compose(et.position,et.quaternion,et.scale),et.matrixWorldInverse.copy(et.matrixWorld).invert(),Ut[10]===-1)et.projectionMatrix.copy(mt.projectionMatrix),et.projectionMatrixInverse.copy(mt.projectionMatrixInverse);else{const Mt=Ot+ft,A=le+ft,w=ct-Bt,W=Et+(dt-Bt),Q=ot*le/A*Mt,nt=st*le/A*Mt;et.projectionMatrix.makePerspective(w,W,Q,nt,Mt,A),et.projectionMatrixInverse.copy(et.projectionMatrix).invert()}}function ut(et,mt){mt===null?et.matrixWorld.copy(et.matrix):et.matrixWorld.multiplyMatrices(mt.matrixWorld,et.matrix),et.matrixWorldInverse.copy(et.matrixWorld).invert()}this.updateCamera=function(et){if(s===null)return;let mt=et.near,Tt=et.far;v.texture!==null&&(v.depthNear>0&&(mt=v.depthNear),v.depthFar>0&&(Tt=v.depthFar)),_.near=P.near=T.near=mt,_.far=P.far=T.far=Tt,(L!==_.near||z!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),L=_.near,z=_.far),T.layers.mask=et.layers.mask|2,P.layers.mask=et.layers.mask|4,_.layers.mask=T.layers.mask|P.layers.mask;const dt=et.parent,Ut=_.cameras;ut(_,dt);for(let re=0;re<Ut.length;re++)ut(Ut[re],dt);Ut.length===2?Y(_,T,P):_.projectionMatrix.copy(T.projectionMatrix),pt(et,_,dt)};function pt(et,mt,Tt){Tt===null?et.matrix.copy(mt.matrixWorld):(et.matrix.copy(Tt.matrixWorld),et.matrix.invert(),et.matrix.multiply(mt.matrixWorld)),et.matrix.decompose(et.position,et.quaternion,et.scale),et.updateMatrixWorld(!0),et.projectionMatrix.copy(mt.projectionMatrix),et.projectionMatrixInverse.copy(mt.projectionMatrixInverse),et.isPerspectiveCamera&&(et.fov=$l*2*Math.atan(1/et.projectionMatrix.elements[5]),et.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(et){l=et,d!==null&&(d.fixedFoveation=et),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=et)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(_)};let bt=null;function Xt(et,mt){if(u=mt.getViewerPose(c||o),g=mt,u!==null){const Tt=u.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let dt=!1;Tt.length!==_.cameras.length&&(_.cameras.length=0,dt=!0);for(let Ot=0;Ot<Tt.length;Ot++){const le=Tt[Ot];let ot=null;if(f!==null)ot=f.getViewport(le);else{const C=h.getViewSubImage(d,le);ot=C.viewport,Ot===0&&(t.setRenderTargetTextures(y,C.colorTexture,d.ignoreDepthValues?void 0:C.depthStencilTexture),t.setRenderTarget(y))}let st=S[Ot];st===void 0&&(st=new wn,st.layers.enable(Ot),st.viewport=new Le,S[Ot]=st),st.matrix.fromArray(le.transform.matrix),st.matrix.decompose(st.position,st.quaternion,st.scale),st.projectionMatrix.fromArray(le.projectionMatrix),st.projectionMatrixInverse.copy(st.projectionMatrix).invert(),st.viewport.set(ot.x,ot.y,ot.width,ot.height),Ot===0&&(_.matrix.copy(st.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),dt===!0&&_.cameras.push(st)}const Ut=s.enabledFeatures;if(Ut&&Ut.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&h){const Ot=h.getDepthInformation(Tt[0]);Ot&&Ot.isValid&&Ot.texture&&v.init(t,Ot,s.renderState)}}for(let Tt=0;Tt<M.length;Tt++){const dt=x[Tt],Ut=M[Tt];dt!==null&&Ut!==void 0&&Ut.update(dt,mt,c||o)}bt&&bt(et,mt),mt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:mt}),g=null}const ae=new dd;ae.setAnimationLoop(Xt),this.setAnimationLoop=function(et){bt=et},this.dispose=function(){}}}const ki=new An,Ov=new ye;function Bv(i,t){function e(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,td(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,y,M,x){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(p,m):m.isMeshToonMaterial?(r(p,m),h(p,m)):m.isMeshPhongMaterial?(r(p,m),u(p,m)):m.isMeshStandardMaterial?(r(p,m),d(p,m),m.isMeshPhysicalMaterial&&f(p,m,x)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),v(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(o(p,m),m.isLineDashedMaterial&&a(p,m)):m.isPointsMaterial?l(p,m,y,M):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,e(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===on&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,e(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===on&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,e(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,e(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const y=t.get(m),M=y.envMap,x=y.envMapRotation;M&&(p.envMap.value=M,ki.copy(x),ki.x*=-1,ki.y*=-1,ki.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(ki.y*=-1,ki.z*=-1),p.envMapRotation.value.setFromMatrix4(Ov.makeRotationFromEuler(ki)),p.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,p.aoMapTransform))}function o(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform))}function a(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,y,M){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*y,p.scale.value=M*.5,m.map&&(p.map.value=m.map,e(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function u(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function h(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function d(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,y){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===on&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function v(p,m){const y=t.get(m).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function zv(i,t,e,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,M){const x=M.program;n.uniformBlockBinding(y,x)}function c(y,M){let x=s[y.id];x===void 0&&(g(y),x=u(y),s[y.id]=x,y.addEventListener("dispose",p));const D=M.program;n.updateUBOMapping(y,D);const E=t.render.frame;r[y.id]!==E&&(d(y),r[y.id]=E)}function u(y){const M=h();y.__bindingPointIndex=M;const x=i.createBuffer(),D=y.__size,E=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,D,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,x),x}function h(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const M=s[y.id],x=y.uniforms,D=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let E=0,T=x.length;E<T;E++){const P=Array.isArray(x[E])?x[E]:[x[E]];for(let S=0,_=P.length;S<_;S++){const L=P[S];if(f(L,E,S,D)===!0){const z=L.__offset,U=Array.isArray(L.value)?L.value:[L.value];let k=0;for(let V=0;V<U.length;V++){const H=U[V],K=v(H);typeof H=="number"||typeof H=="boolean"?(L.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,z+k,L.__data)):H.isMatrix3?(L.__data[0]=H.elements[0],L.__data[1]=H.elements[1],L.__data[2]=H.elements[2],L.__data[3]=0,L.__data[4]=H.elements[3],L.__data[5]=H.elements[4],L.__data[6]=H.elements[5],L.__data[7]=0,L.__data[8]=H.elements[6],L.__data[9]=H.elements[7],L.__data[10]=H.elements[8],L.__data[11]=0):(H.toArray(L.__data,k),k+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,z,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(y,M,x,D){const E=y.value,T=M+"_"+x;if(D[T]===void 0)return typeof E=="number"||typeof E=="boolean"?D[T]=E:D[T]=E.clone(),!0;{const P=D[T];if(typeof E=="number"||typeof E=="boolean"){if(P!==E)return D[T]=E,!0}else if(P.equals(E)===!1)return P.copy(E),!0}return!1}function g(y){const M=y.uniforms;let x=0;const D=16;for(let T=0,P=M.length;T<P;T++){const S=Array.isArray(M[T])?M[T]:[M[T]];for(let _=0,L=S.length;_<L;_++){const z=S[_],U=Array.isArray(z.value)?z.value:[z.value];for(let k=0,V=U.length;k<V;k++){const H=U[k],K=v(H),Y=x%D,ut=Y%K.boundary,pt=Y+ut;x+=ut,pt!==0&&D-pt<K.storage&&(x+=D-pt),z.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=x,x+=K.storage}}}const E=x%D;return E>0&&(x+=D-E),y.__size=x,y.__cache={},this}function v(y){const M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=48,M.storage=48):y.isMatrix4?(M.boundary=64,M.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),M}function p(y){const M=y.target;M.removeEventListener("dispose",p);const x=o.indexOf(M.__bindingPointIndex);o.splice(x,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function m(){for(const y in s)i.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:l,update:c,dispose:m}}class kv{constructor(t={}){const{canvas:e=Ff(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;const g=new Uint32Array(4),v=new Int32Array(4);let p=null,m=null;const y=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=nn,this.toneMapping=Ri,this.toneMappingExposure=1;const x=this;let D=!1,E=0,T=0,P=null,S=-1,_=null;const L=new Le,z=new Le;let U=null;const k=new Rt(0);let V=0,H=e.width,K=e.height,Y=1,ut=null,pt=null;const bt=new Le(0,0,H,K),Xt=new Le(0,0,H,K);let ae=!1;const et=new Fc;let mt=!1,Tt=!1;this.transmissionResolutionScale=1;const dt=new ye,Ut=new ye,re=new I,Ot=new Le,le={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ot=!1;function st(){return P===null?Y:1}let C=n;function Dt(b,O){return e.getContext(b,O)}try{const b={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Mc}`),e.addEventListener("webglcontextlost",G,!1),e.addEventListener("webglcontextrestored",q,!1),e.addEventListener("webglcontextcreationerror",Z,!1),C===null){const O="webgl2";if(C=Dt(O,b),C===null)throw Dt(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let ct,Et,ft,Bt,Mt,A,w,W,Q,nt,tt,It,xt,wt,Kt,rt,At,kt,Pt,Lt,ce,j,J,R;function N(){ct=new jg(C),ct.init(),j=new Dv(C,ct),Et=new Vg(C,ct,t,j),ft=new Pv(C,ct),Et.reverseDepthBuffer&&d&&ft.buffers.depth.setReversed(!0),Bt=new Qg(C),Mt=new xv,A=new Lv(C,ct,ft,Mt,Et,j,Bt),w=new Xg(x),W=new Zg(x),Q=new rm(C),J=new Gg(C,Q),nt=new Jg(C,Q,Bt,J),tt=new ex(C,nt,Q,Bt),Pt=new tx(C,Et,A),rt=new Wg(Mt),It=new gv(x,w,W,ct,Et,J,rt),xt=new Bv(x,Mt),wt=new _v,Kt=new Ev(ct),kt=new kg(x,w,W,ft,tt,f,l),At=new Cv(x,tt,Et),R=new zv(C,Bt,Et,ft),Lt=new Hg(C,ct,Bt),ce=new Kg(C,ct,Bt),Bt.programs=It.programs,x.capabilities=Et,x.extensions=ct,x.properties=Mt,x.renderLists=wt,x.shadowMap=At,x.state=ft,x.info=Bt}N();const F=new Nv(x,C);this.xr=F,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){const b=ct.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=ct.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(b){b!==void 0&&(Y=b,this.setSize(H,K,!1))},this.getSize=function(b){return b.set(H,K)},this.setSize=function(b,O,X=!0){if(F.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=b,K=O,e.width=Math.floor(b*Y),e.height=Math.floor(O*Y),X===!0&&(e.style.width=b+"px",e.style.height=O+"px"),this.setViewport(0,0,b,O)},this.getDrawingBufferSize=function(b){return b.set(H*Y,K*Y).floor()},this.setDrawingBufferSize=function(b,O,X){H=b,K=O,Y=X,e.width=Math.floor(b*X),e.height=Math.floor(O*X),this.setViewport(0,0,b,O)},this.getCurrentViewport=function(b){return b.copy(L)},this.getViewport=function(b){return b.copy(bt)},this.setViewport=function(b,O,X,$){b.isVector4?bt.set(b.x,b.y,b.z,b.w):bt.set(b,O,X,$),ft.viewport(L.copy(bt).multiplyScalar(Y).round())},this.getScissor=function(b){return b.copy(Xt)},this.setScissor=function(b,O,X,$){b.isVector4?Xt.set(b.x,b.y,b.z,b.w):Xt.set(b,O,X,$),ft.scissor(z.copy(Xt).multiplyScalar(Y).round())},this.getScissorTest=function(){return ae},this.setScissorTest=function(b){ft.setScissorTest(ae=b)},this.setOpaqueSort=function(b){ut=b},this.setTransparentSort=function(b){pt=b},this.getClearColor=function(b){return b.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor(...arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha(...arguments)},this.clear=function(b=!0,O=!0,X=!0){let $=0;if(b){let B=!1;if(P!==null){const lt=P.texture.format;B=lt===Cc||lt===Ac||lt===Tc}if(B){const lt=P.texture.type,vt=lt===fi||lt===Qi||lt===Tr||lt===qs||lt===wc||lt===bc,Ct=kt.getClearColor(),Ft=kt.getClearAlpha(),$t=Ct.r,jt=Ct.g,Gt=Ct.b;vt?(g[0]=$t,g[1]=jt,g[2]=Gt,g[3]=Ft,C.clearBufferuiv(C.COLOR,0,g)):(v[0]=$t,v[1]=jt,v[2]=Gt,v[3]=Ft,C.clearBufferiv(C.COLOR,0,v))}else $|=C.COLOR_BUFFER_BIT}O&&($|=C.DEPTH_BUFFER_BIT),X&&($|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",G,!1),e.removeEventListener("webglcontextrestored",q,!1),e.removeEventListener("webglcontextcreationerror",Z,!1),kt.dispose(),wt.dispose(),Kt.dispose(),Mt.dispose(),w.dispose(),W.dispose(),tt.dispose(),J.dispose(),R.dispose(),It.dispose(),F.dispose(),F.removeEventListener("sessionstart",Yt),F.removeEventListener("sessionend",Vt),de.stop()};function G(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function q(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const b=Bt.autoReset,O=At.enabled,X=At.autoUpdate,$=At.needsUpdate,B=At.type;N(),Bt.autoReset=b,At.enabled=O,At.autoUpdate=X,At.needsUpdate=$,At.type=B}function Z(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function at(b){const O=b.target;O.removeEventListener("dispose",at),it(O)}function it(b){yt(b),Mt.remove(b)}function yt(b){const O=Mt.get(b).programs;O!==void 0&&(O.forEach(function(X){It.releaseProgram(X)}),b.isShaderMaterial&&It.releaseShaderCache(b))}this.renderBufferDirect=function(b,O,X,$,B,lt){O===null&&(O=le);const vt=B.isMesh&&B.matrixWorld.determinant()<0,Ct=ue(b,O,X,$,B);ft.setMaterial($,vt);let Ft=X.index,$t=1;if($.wireframe===!0){if(Ft=nt.getWireframeAttribute(X),Ft===void 0)return;$t=2}const jt=X.drawRange,Gt=X.attributes.position;let me=jt.start*$t,_e=(jt.start+jt.count)*$t;lt!==null&&(me=Math.max(me,lt.start*$t),_e=Math.min(_e,(lt.start+lt.count)*$t)),Ft!==null?(me=Math.max(me,0),_e=Math.min(_e,Ft.count)):Gt!=null&&(me=Math.max(me,0),_e=Math.min(_e,Gt.count));const Ue=_e-me;if(Ue<0||Ue===1/0)return;J.setup(B,$,Ct,X,Ft);let Re,ge=Lt;if(Ft!==null&&(Re=Q.get(Ft),ge=ce,ge.setIndex(Re)),B.isMesh)$.wireframe===!0?(ft.setLineWidth($.wireframeLinewidth*st()),ge.setMode(C.LINES)):ge.setMode(C.TRIANGLES);else if(B.isLine){let Ht=$.linewidth;Ht===void 0&&(Ht=1),ft.setLineWidth(Ht*st()),B.isLineSegments?ge.setMode(C.LINES):B.isLineLoop?ge.setMode(C.LINE_LOOP):ge.setMode(C.LINE_STRIP)}else B.isPoints?ge.setMode(C.POINTS):B.isSprite&&ge.setMode(C.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)Hi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ge.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(ct.get("WEBGL_multi_draw"))ge.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{const Ht=B._multiDrawStarts,Ye=B._multiDrawCounts,Me=B._multiDrawCount,Rn=Ft?Q.get(Ft).bytesPerElement:1,hs=Mt.get($).currentProgram.getUniforms();for(let dn=0;dn<Me;dn++)hs.setValue(C,"_gl_DrawID",dn),ge.render(Ht[dn]/Rn,Ye[dn])}else if(B.isInstancedMesh)ge.renderInstances(me,Ue,B.count);else if(X.isInstancedBufferGeometry){const Ht=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ye=Math.min(X.instanceCount,Ht);ge.renderInstances(me,Ue,Ye)}else ge.render(me,Ue)};function St(b,O,X){b.transparent===!0&&b.side===qe&&b.forceSinglePass===!1?(b.side=on,b.needsUpdate=!0,we(b,O,X),b.side=Li,b.needsUpdate=!0,we(b,O,X),b.side=qe):we(b,O,X)}this.compile=function(b,O,X=null){X===null&&(X=b),m=Kt.get(X),m.init(O),M.push(m),X.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(m.pushLight(B),B.castShadow&&m.pushShadow(B))}),b!==X&&b.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(m.pushLight(B),B.castShadow&&m.pushShadow(B))}),m.setupLights();const $=new Set;return b.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;const lt=B.material;if(lt)if(Array.isArray(lt))for(let vt=0;vt<lt.length;vt++){const Ct=lt[vt];St(Ct,X,B),$.add(Ct)}else St(lt,X,B),$.add(lt)}),m=M.pop(),$},this.compileAsync=function(b,O,X=null){const $=this.compile(b,O,X);return new Promise(B=>{function lt(){if($.forEach(function(vt){Mt.get(vt).currentProgram.isReady()&&$.delete(vt)}),$.size===0){B(b);return}setTimeout(lt,10)}ct.get("KHR_parallel_shader_compile")!==null?lt():setTimeout(lt,10)})};let fe=null;function ne(b){fe&&fe(b)}function Yt(){de.stop()}function Vt(){de.start()}const de=new dd;de.setAnimationLoop(ne),typeof self<"u"&&de.setContext(self),this.setAnimationLoop=function(b){fe=b,F.setAnimationLoop(b),b===null?de.stop():de.start()},F.addEventListener("sessionstart",Yt),F.addEventListener("sessionend",Vt),this.render=function(b,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),F.enabled===!0&&F.isPresenting===!0&&(F.cameraAutoUpdate===!0&&F.updateCamera(O),O=F.getCamera()),b.isScene===!0&&b.onBeforeRender(x,b,O,P),m=Kt.get(b,M.length),m.init(O),M.push(m),Ut.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),et.setFromProjectionMatrix(Ut),Tt=this.localClippingEnabled,mt=rt.init(this.clippingPlanes,Tt),p=wt.get(b,y.length),p.init(),y.push(p),F.enabled===!0&&F.isPresenting===!0){const lt=x.xr.getDepthSensingMesh();lt!==null&&qt(lt,O,-1/0,x.sortObjects)}qt(b,O,0,x.sortObjects),p.finish(),x.sortObjects===!0&&p.sort(ut,pt),ot=F.enabled===!1||F.isPresenting===!1||F.hasDepthSensing()===!1,ot&&kt.addToRenderList(p,b),this.info.render.frame++,mt===!0&&rt.beginShadows();const X=m.state.shadowsArray;At.render(X,b,O),mt===!0&&rt.endShadows(),this.info.autoReset===!0&&this.info.reset();const $=p.opaque,B=p.transmissive;if(m.setupLights(),O.isArrayCamera){const lt=O.cameras;if(B.length>0)for(let vt=0,Ct=lt.length;vt<Ct;vt++){const Ft=lt[vt];Nt($,B,b,Ft)}ot&&kt.render(b);for(let vt=0,Ct=lt.length;vt<Ct;vt++){const Ft=lt[vt];zt(p,b,Ft,Ft.viewport)}}else B.length>0&&Nt($,B,b,O),ot&&kt.render(b),zt(p,b,O);P!==null&&T===0&&(A.updateMultisampleRenderTarget(P),A.updateRenderTargetMipmap(P)),b.isScene===!0&&b.onAfterRender(x,b,O),J.resetDefaultState(),S=-1,_=null,M.pop(),M.length>0?(m=M[M.length-1],mt===!0&&rt.setGlobalState(x.clippingPlanes,m.state.camera)):m=null,y.pop(),y.length>0?p=y[y.length-1]:p=null};function qt(b,O,X,$){if(b.visible===!1)return;if(b.layers.test(O.layers)){if(b.isGroup)X=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(O);else if(b.isLight)m.pushLight(b),b.castShadow&&m.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||et.intersectsSprite(b)){$&&Ot.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Ut);const vt=tt.update(b),Ct=b.material;Ct.visible&&p.push(b,vt,Ct,X,Ot.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||et.intersectsObject(b))){const vt=tt.update(b),Ct=b.material;if($&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Ot.copy(b.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),Ot.copy(vt.boundingSphere.center)),Ot.applyMatrix4(b.matrixWorld).applyMatrix4(Ut)),Array.isArray(Ct)){const Ft=vt.groups;for(let $t=0,jt=Ft.length;$t<jt;$t++){const Gt=Ft[$t],me=Ct[Gt.materialIndex];me&&me.visible&&p.push(b,vt,me,X,Ot.z,Gt)}}else Ct.visible&&p.push(b,vt,Ct,X,Ot.z,null)}}const lt=b.children;for(let vt=0,Ct=lt.length;vt<Ct;vt++)qt(lt[vt],O,X,$)}function zt(b,O,X,$){const B=b.opaque,lt=b.transmissive,vt=b.transparent;m.setupLightsView(X),mt===!0&&rt.setGlobalState(x.clippingPlanes,X),$&&ft.viewport(L.copy($)),B.length>0&&Qt(B,O,X),lt.length>0&&Qt(lt,O,X),vt.length>0&&Qt(vt,O,X),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function Nt(b,O,X,$){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[$.id]===void 0&&(m.state.transmissionRenderTarget[$.id]=new ts(1,1,{generateMipmaps:!0,type:ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float")?kr:fi,minFilter:Ti,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:xe.workingColorSpace}));const lt=m.state.transmissionRenderTarget[$.id],vt=$.viewport||L;lt.setSize(vt.z*x.transmissionResolutionScale,vt.w*x.transmissionResolutionScale);const Ct=x.getRenderTarget();x.setRenderTarget(lt),x.getClearColor(k),V=x.getClearAlpha(),V<1&&x.setClearColor(16777215,.5),x.clear(),ot&&kt.render(X);const Ft=x.toneMapping;x.toneMapping=Ri;const $t=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),m.setupLightsView($),mt===!0&&rt.setGlobalState(x.clippingPlanes,$),Qt(b,X,$),A.updateMultisampleRenderTarget(lt),A.updateRenderTargetMipmap(lt),ct.has("WEBGL_multisampled_render_to_texture")===!1){let jt=!1;for(let Gt=0,me=O.length;Gt<me;Gt++){const _e=O[Gt],Ue=_e.object,Re=_e.geometry,ge=_e.material,Ht=_e.group;if(ge.side===qe&&Ue.layers.test($.layers)){const Ye=ge.side;ge.side=on,ge.needsUpdate=!0,Zt(Ue,X,$,Re,ge,Ht),ge.side=Ye,ge.needsUpdate=!0,jt=!0}}jt===!0&&(A.updateMultisampleRenderTarget(lt),A.updateRenderTargetMipmap(lt))}x.setRenderTarget(Ct),x.setClearColor(k,V),$t!==void 0&&($.viewport=$t),x.toneMapping=Ft}function Qt(b,O,X){const $=O.isScene===!0?O.overrideMaterial:null;for(let B=0,lt=b.length;B<lt;B++){const vt=b[B],Ct=vt.object,Ft=vt.geometry,$t=$===null?vt.material:$,jt=vt.group;Ct.layers.test(X.layers)&&Zt(Ct,O,X,Ft,$t,jt)}}function Zt(b,O,X,$,B,lt){b.onBeforeRender(x,O,X,$,B,lt),b.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),B.onBeforeRender(x,O,X,$,b,lt),B.transparent===!0&&B.side===qe&&B.forceSinglePass===!1?(B.side=on,B.needsUpdate=!0,x.renderBufferDirect(X,O,$,B,b,lt),B.side=Li,B.needsUpdate=!0,x.renderBufferDirect(X,O,$,B,b,lt),B.side=qe):x.renderBufferDirect(X,O,$,B,b,lt),b.onAfterRender(x,O,X,$,B,lt)}function we(b,O,X){O.isScene!==!0&&(O=le);const $=Mt.get(b),B=m.state.lights,lt=m.state.shadowsArray,vt=B.state.version,Ct=It.getParameters(b,B.state,lt,O,X),Ft=It.getProgramCacheKey(Ct);let $t=$.programs;$.environment=b.isMeshStandardMaterial?O.environment:null,$.fog=O.fog,$.envMap=(b.isMeshStandardMaterial?W:w).get(b.envMap||$.environment),$.envMapRotation=$.environment!==null&&b.envMap===null?O.environmentRotation:b.envMapRotation,$t===void 0&&(b.addEventListener("dispose",at),$t=new Map,$.programs=$t);let jt=$t.get(Ft);if(jt!==void 0){if($.currentProgram===jt&&$.lightsStateVersion===vt)return Wt(b,Ct),jt}else Ct.uniforms=It.getUniforms(b),b.onBeforeCompile(Ct,x),jt=It.acquireProgram(Ct,Ft),$t.set(Ft,jt),$.uniforms=Ct.uniforms;const Gt=$.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Gt.clippingPlanes=rt.uniform),Wt(b,Ct),$.needsLights=be(b),$.lightsStateVersion=vt,$.needsLights&&(Gt.ambientLightColor.value=B.state.ambient,Gt.lightProbe.value=B.state.probe,Gt.directionalLights.value=B.state.directional,Gt.directionalLightShadows.value=B.state.directionalShadow,Gt.spotLights.value=B.state.spot,Gt.spotLightShadows.value=B.state.spotShadow,Gt.rectAreaLights.value=B.state.rectArea,Gt.ltc_1.value=B.state.rectAreaLTC1,Gt.ltc_2.value=B.state.rectAreaLTC2,Gt.pointLights.value=B.state.point,Gt.pointLightShadows.value=B.state.pointShadow,Gt.hemisphereLights.value=B.state.hemi,Gt.directionalShadowMap.value=B.state.directionalShadowMap,Gt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Gt.spotShadowMap.value=B.state.spotShadowMap,Gt.spotLightMatrix.value=B.state.spotLightMatrix,Gt.spotLightMap.value=B.state.spotLightMap,Gt.pointShadowMap.value=B.state.pointShadowMap,Gt.pointShadowMatrix.value=B.state.pointShadowMatrix),$.currentProgram=jt,$.uniformsList=null,jt}function ve(b){if(b.uniformsList===null){const O=b.currentProgram.getUniforms();b.uniformsList=Fo.seqWithValue(O.seq,b.uniforms)}return b.uniformsList}function Wt(b,O){const X=Mt.get(b);X.outputColorSpace=O.outputColorSpace,X.batching=O.batching,X.batchingColor=O.batchingColor,X.instancing=O.instancing,X.instancingColor=O.instancingColor,X.instancingMorph=O.instancingMorph,X.skinning=O.skinning,X.morphTargets=O.morphTargets,X.morphNormals=O.morphNormals,X.morphColors=O.morphColors,X.morphTargetsCount=O.morphTargetsCount,X.numClippingPlanes=O.numClippingPlanes,X.numIntersection=O.numClipIntersection,X.vertexAlphas=O.vertexAlphas,X.vertexTangents=O.vertexTangents,X.toneMapping=O.toneMapping}function ue(b,O,X,$,B){O.isScene!==!0&&(O=le),A.resetTextureUnits();const lt=O.fog,vt=$.isMeshStandardMaterial?O.environment:null,Ct=P===null?x.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Ys,Ft=($.isMeshStandardMaterial?W:w).get($.envMap||vt),$t=$.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,jt=!!X.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Gt=!!X.morphAttributes.position,me=!!X.morphAttributes.normal,_e=!!X.morphAttributes.color;let Ue=Ri;$.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(Ue=x.toneMapping);const Re=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,ge=Re!==void 0?Re.length:0,Ht=Mt.get($),Ye=m.state.lights;if(mt===!0&&(Tt===!0||b!==_)){const tn=b===_&&$.id===S;rt.setState($,b,tn)}let Me=!1;$.version===Ht.__version?(Ht.needsLights&&Ht.lightsStateVersion!==Ye.state.version||Ht.outputColorSpace!==Ct||B.isBatchedMesh&&Ht.batching===!1||!B.isBatchedMesh&&Ht.batching===!0||B.isBatchedMesh&&Ht.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Ht.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Ht.instancing===!1||!B.isInstancedMesh&&Ht.instancing===!0||B.isSkinnedMesh&&Ht.skinning===!1||!B.isSkinnedMesh&&Ht.skinning===!0||B.isInstancedMesh&&Ht.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Ht.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Ht.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Ht.instancingMorph===!1&&B.morphTexture!==null||Ht.envMap!==Ft||$.fog===!0&&Ht.fog!==lt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==rt.numPlanes||Ht.numIntersection!==rt.numIntersection)||Ht.vertexAlphas!==$t||Ht.vertexTangents!==jt||Ht.morphTargets!==Gt||Ht.morphNormals!==me||Ht.morphColors!==_e||Ht.toneMapping!==Ue||Ht.morphTargetsCount!==ge)&&(Me=!0):(Me=!0,Ht.__version=$.version);let Rn=Ht.currentProgram;Me===!0&&(Rn=we($,O,B));let hs=!1,dn=!1,or=!1;const Te=Rn.getUniforms(),Mn=Ht.uniforms;if(ft.useProgram(Rn.program)&&(hs=!0,dn=!0,or=!0),$.id!==S&&(S=$.id,dn=!0),hs||_!==b){ft.buffers.depth.getReversed()?(dt.copy(b.projectionMatrix),Nf(dt),Of(dt),Te.setValue(C,"projectionMatrix",dt)):Te.setValue(C,"projectionMatrix",b.projectionMatrix),Te.setValue(C,"viewMatrix",b.matrixWorldInverse);const ln=Te.map.cameraPosition;ln!==void 0&&ln.setValue(C,re.setFromMatrixPosition(b.matrixWorld)),Et.logarithmicDepthBuffer&&Te.setValue(C,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&Te.setValue(C,"isOrthographic",b.isOrthographicCamera===!0),_!==b&&(_=b,dn=!0,or=!0)}if(B.isSkinnedMesh){Te.setOptional(C,B,"bindMatrix"),Te.setOptional(C,B,"bindMatrixInverse");const tn=B.skeleton;tn&&(tn.boneTexture===null&&tn.computeBoneTexture(),Te.setValue(C,"boneTexture",tn.boneTexture,A))}B.isBatchedMesh&&(Te.setOptional(C,B,"batchingTexture"),Te.setValue(C,"batchingTexture",B._matricesTexture,A),Te.setOptional(C,B,"batchingIdTexture"),Te.setValue(C,"batchingIdTexture",B._indirectTexture,A),Te.setOptional(C,B,"batchingColorTexture"),B._colorsTexture!==null&&Te.setValue(C,"batchingColorTexture",B._colorsTexture,A));const yn=X.morphAttributes;if((yn.position!==void 0||yn.normal!==void 0||yn.color!==void 0)&&Pt.update(B,X,Rn),(dn||Ht.receiveShadow!==B.receiveShadow)&&(Ht.receiveShadow=B.receiveShadow,Te.setValue(C,"receiveShadow",B.receiveShadow)),$.isMeshGouraudMaterial&&$.envMap!==null&&(Mn.envMap.value=Ft,Mn.flipEnvMap.value=Ft.isCubeTexture&&Ft.isRenderTargetTexture===!1?-1:1),$.isMeshStandardMaterial&&$.envMap===null&&O.environment!==null&&(Mn.envMapIntensity.value=O.environmentIntensity),dn&&(Te.setValue(C,"toneMappingExposure",x.toneMappingExposure),Ht.needsLights&&pe(Mn,or),lt&&$.fog===!0&&xt.refreshFogUniforms(Mn,lt),xt.refreshMaterialUniforms(Mn,$,Y,K,m.state.transmissionRenderTarget[b.id]),Fo.upload(C,ve(Ht),Mn,A)),$.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(Fo.upload(C,ve(Ht),Mn,A),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&Te.setValue(C,"center",B.center),Te.setValue(C,"modelViewMatrix",B.modelViewMatrix),Te.setValue(C,"normalMatrix",B.normalMatrix),Te.setValue(C,"modelMatrix",B.matrixWorld),$.isShaderMaterial||$.isRawShaderMaterial){const tn=$.uniformsGroups;for(let ln=0,ma=tn.length;ln<ma;ln++){const Fi=tn[ln];R.update(Fi,Rn),R.bind(Fi,Rn)}}return Rn}function pe(b,O){b.ambientLightColor.needsUpdate=O,b.lightProbe.needsUpdate=O,b.directionalLights.needsUpdate=O,b.directionalLightShadows.needsUpdate=O,b.pointLights.needsUpdate=O,b.pointLightShadows.needsUpdate=O,b.spotLights.needsUpdate=O,b.spotLightShadows.needsUpdate=O,b.rectAreaLights.needsUpdate=O,b.hemisphereLights.needsUpdate=O}function be(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(b,O,X){Mt.get(b.texture).__webglTexture=O,Mt.get(b.depthTexture).__webglTexture=X;const $=Mt.get(b);$.__hasExternalTextures=!0,$.__autoAllocateDepthBuffer=X===void 0,$.__autoAllocateDepthBuffer||ct.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),$.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,O){const X=Mt.get(b);X.__webglFramebuffer=O,X.__useDefaultFramebuffer=O===void 0};const Cn=C.createFramebuffer();this.setRenderTarget=function(b,O=0,X=0){P=b,E=O,T=X;let $=!0,B=null,lt=!1,vt=!1;if(b){const Ft=Mt.get(b);if(Ft.__useDefaultFramebuffer!==void 0)ft.bindFramebuffer(C.FRAMEBUFFER,null),$=!1;else if(Ft.__webglFramebuffer===void 0)A.setupRenderTarget(b);else if(Ft.__hasExternalTextures)A.rebindTextures(b,Mt.get(b.texture).__webglTexture,Mt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Gt=b.depthTexture;if(Ft.__boundDepthTexture!==Gt){if(Gt!==null&&Mt.has(Gt)&&(b.width!==Gt.image.width||b.height!==Gt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(b)}}const $t=b.texture;($t.isData3DTexture||$t.isDataArrayTexture||$t.isCompressedArrayTexture)&&(vt=!0);const jt=Mt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(jt[O])?B=jt[O][X]:B=jt[O],lt=!0):b.samples>0&&A.useMultisampledRTT(b)===!1?B=Mt.get(b).__webglMultisampledFramebuffer:Array.isArray(jt)?B=jt[X]:B=jt,L.copy(b.viewport),z.copy(b.scissor),U=b.scissorTest}else L.copy(bt).multiplyScalar(Y).floor(),z.copy(Xt).multiplyScalar(Y).floor(),U=ae;if(X!==0&&(B=Cn),ft.bindFramebuffer(C.FRAMEBUFFER,B)&&$&&ft.drawBuffers(b,B),ft.viewport(L),ft.scissor(z),ft.setScissorTest(U),lt){const Ft=Mt.get(b.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+O,Ft.__webglTexture,X)}else if(vt){const Ft=Mt.get(b.texture),$t=O;C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ft.__webglTexture,X,$t)}else if(b!==null&&X!==0){const Ft=Mt.get(b.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,Ft.__webglTexture,X)}S=-1},this.readRenderTargetPixels=function(b,O,X,$,B,lt,vt){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Mt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&vt!==void 0&&(Ct=Ct[vt]),Ct){ft.bindFramebuffer(C.FRAMEBUFFER,Ct);try{const Ft=b.texture,$t=Ft.format,jt=Ft.type;if(!Et.textureFormatReadable($t)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Et.textureTypeReadable(jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=b.width-$&&X>=0&&X<=b.height-B&&C.readPixels(O,X,$,B,j.convert($t),j.convert(jt),lt)}finally{const Ft=P!==null?Mt.get(P).__webglFramebuffer:null;ft.bindFramebuffer(C.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(b,O,X,$,B,lt,vt){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=Mt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&vt!==void 0&&(Ct=Ct[vt]),Ct){const Ft=b.texture,$t=Ft.format,jt=Ft.type;if(!Et.textureFormatReadable($t))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Et.textureTypeReadable(jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=b.width-$&&X>=0&&X<=b.height-B){ft.bindFramebuffer(C.FRAMEBUFFER,Ct);const Gt=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Gt),C.bufferData(C.PIXEL_PACK_BUFFER,lt.byteLength,C.STREAM_READ),C.readPixels(O,X,$,B,j.convert($t),j.convert(jt),0);const me=P!==null?Mt.get(P).__webglFramebuffer:null;ft.bindFramebuffer(C.FRAMEBUFFER,me);const _e=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await Uf(C,_e,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Gt),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,lt),C.deleteBuffer(Gt),C.deleteSync(_e),lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,O=null,X=0){b.isTexture!==!0&&(Hi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,b=arguments[1]);const $=Math.pow(2,-X),B=Math.floor(b.image.width*$),lt=Math.floor(b.image.height*$),vt=O!==null?O.x:0,Ct=O!==null?O.y:0;A.setTexture2D(b,0),C.copyTexSubImage2D(C.TEXTURE_2D,X,0,0,vt,Ct,B,lt),ft.unbindTexture()};const _n=C.createFramebuffer(),gi=C.createFramebuffer();this.copyTextureToTexture=function(b,O,X=null,$=null,B=0,lt=null){b.isTexture!==!0&&(Hi("WebGLRenderer: copyTextureToTexture function signature has changed."),$=arguments[0]||null,b=arguments[1],O=arguments[2],lt=arguments[3]||0,X=null),lt===null&&(B!==0?(Hi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),lt=B,B=0):lt=0);let vt,Ct,Ft,$t,jt,Gt,me,_e,Ue;const Re=b.isCompressedTexture?b.mipmaps[lt]:b.image;if(X!==null)vt=X.max.x-X.min.x,Ct=X.max.y-X.min.y,Ft=X.isBox3?X.max.z-X.min.z:1,$t=X.min.x,jt=X.min.y,Gt=X.isBox3?X.min.z:0;else{const yn=Math.pow(2,-B);vt=Math.floor(Re.width*yn),Ct=Math.floor(Re.height*yn),b.isDataArrayTexture?Ft=Re.depth:b.isData3DTexture?Ft=Math.floor(Re.depth*yn):Ft=1,$t=0,jt=0,Gt=0}$!==null?(me=$.x,_e=$.y,Ue=$.z):(me=0,_e=0,Ue=0);const ge=j.convert(O.format),Ht=j.convert(O.type);let Ye;O.isData3DTexture?(A.setTexture3D(O,0),Ye=C.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(A.setTexture2DArray(O,0),Ye=C.TEXTURE_2D_ARRAY):(A.setTexture2D(O,0),Ye=C.TEXTURE_2D),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,O.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,O.unpackAlignment);const Me=C.getParameter(C.UNPACK_ROW_LENGTH),Rn=C.getParameter(C.UNPACK_IMAGE_HEIGHT),hs=C.getParameter(C.UNPACK_SKIP_PIXELS),dn=C.getParameter(C.UNPACK_SKIP_ROWS),or=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,Re.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Re.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,$t),C.pixelStorei(C.UNPACK_SKIP_ROWS,jt),C.pixelStorei(C.UNPACK_SKIP_IMAGES,Gt);const Te=b.isDataArrayTexture||b.isData3DTexture,Mn=O.isDataArrayTexture||O.isData3DTexture;if(b.isDepthTexture){const yn=Mt.get(b),tn=Mt.get(O),ln=Mt.get(yn.__renderTarget),ma=Mt.get(tn.__renderTarget);ft.bindFramebuffer(C.READ_FRAMEBUFFER,ln.__webglFramebuffer),ft.bindFramebuffer(C.DRAW_FRAMEBUFFER,ma.__webglFramebuffer);for(let Fi=0;Fi<Ft;Fi++)Te&&(C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Mt.get(b).__webglTexture,B,Gt+Fi),C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Mt.get(O).__webglTexture,lt,Ue+Fi)),C.blitFramebuffer($t,jt,vt,Ct,me,_e,vt,Ct,C.DEPTH_BUFFER_BIT,C.NEAREST);ft.bindFramebuffer(C.READ_FRAMEBUFFER,null),ft.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else if(B!==0||b.isRenderTargetTexture||Mt.has(b)){const yn=Mt.get(b),tn=Mt.get(O);ft.bindFramebuffer(C.READ_FRAMEBUFFER,_n),ft.bindFramebuffer(C.DRAW_FRAMEBUFFER,gi);for(let ln=0;ln<Ft;ln++)Te?C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,yn.__webglTexture,B,Gt+ln):C.framebufferTexture2D(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,yn.__webglTexture,B),Mn?C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,tn.__webglTexture,lt,Ue+ln):C.framebufferTexture2D(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,tn.__webglTexture,lt),B!==0?C.blitFramebuffer($t,jt,vt,Ct,me,_e,vt,Ct,C.COLOR_BUFFER_BIT,C.NEAREST):Mn?C.copyTexSubImage3D(Ye,lt,me,_e,Ue+ln,$t,jt,vt,Ct):C.copyTexSubImage2D(Ye,lt,me,_e,$t,jt,vt,Ct);ft.bindFramebuffer(C.READ_FRAMEBUFFER,null),ft.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else Mn?b.isDataTexture||b.isData3DTexture?C.texSubImage3D(Ye,lt,me,_e,Ue,vt,Ct,Ft,ge,Ht,Re.data):O.isCompressedArrayTexture?C.compressedTexSubImage3D(Ye,lt,me,_e,Ue,vt,Ct,Ft,ge,Re.data):C.texSubImage3D(Ye,lt,me,_e,Ue,vt,Ct,Ft,ge,Ht,Re):b.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,lt,me,_e,vt,Ct,ge,Ht,Re.data):b.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,lt,me,_e,Re.width,Re.height,ge,Re.data):C.texSubImage2D(C.TEXTURE_2D,lt,me,_e,vt,Ct,ge,Ht,Re);C.pixelStorei(C.UNPACK_ROW_LENGTH,Me),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Rn),C.pixelStorei(C.UNPACK_SKIP_PIXELS,hs),C.pixelStorei(C.UNPACK_SKIP_ROWS,dn),C.pixelStorei(C.UNPACK_SKIP_IMAGES,or),lt===0&&O.generateMipmaps&&C.generateMipmap(Ye),ft.unbindTexture()},this.copyTextureToTexture3D=function(b,O,X=null,$=null,B=0){return b.isTexture!==!0&&(Hi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,$=arguments[1]||null,b=arguments[2],O=arguments[3],B=arguments[4]||0),Hi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,O,X,$,B)},this.initRenderTarget=function(b){Mt.get(b).__webglFramebuffer===void 0&&A.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?A.setTextureCube(b,0):b.isData3DTexture?A.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?A.setTexture2DArray(b,0):A.setTexture2D(b,0),ft.unbindTexture()},this.resetState=function(){E=0,T=0,P=null,ft.reset(),J.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=xe._getDrawingBufferColorSpace(t),e.unpackColorSpace=xe._getUnpackColorSpace()}}const Gv=6378137,li=Math.PI/180,Hv=180/Math.PI,vo=111320;class Vv{constructor(t=37.7749,e=-122.4194){this.setOrigin(t,e)}setOrigin(t,e){this.originLat=t,this.originLon=e,this.cosOriginLat=Math.cos(t*li)}latLonToXZ(t,e){const n=(e-this.originLon)*vo*this.cosOriginLat,s=-(t-this.originLat)*vo;return{x:n,z:s}}xzToLatLon(t,e){const n=this.originLat-e/vo,s=this.originLon+t/(vo*this.cosOriginLat);return{lat:n,lon:s}}}function xd(i,t,e){const n=2**e,s=Math.floor((t+180)/360*n),r=i*li,o=Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n);return{x:s,y:o,z:e}}function Is(i,t,e,n,s,r=4096){const o=2**e,a=(i+n/r)/o*360-180,l=Math.PI-2*Math.PI*(t+s/r)/o;return{lat:Hv*Math.atan(.5*(Math.exp(l)-Math.exp(-l))),lon:a}}function si(i,t,e,n){const s=(e-i)*li,r=(n-t)*li,o=Math.sin(s/2)**2+Math.cos(i*li)*Math.cos(e*li)*Math.sin(r/2)**2;return 2*Gv*Math.atan2(Math.sqrt(o),Math.sqrt(1-o))}function Ka(i,t,e,n){const s=i*li,r=e*li,o=(n-t)*li,a=Math.sin(o)*Math.cos(r),l=Math.cos(s)*Math.sin(r)-Math.sin(s)*Math.cos(r)*Math.cos(o);return Math.atan2(a,l)}function _o(i,t){return Math.atan2(i,-t)}function _r(i,t){let e=(t-i)%(Math.PI*2);return e>Math.PI&&(e-=Math.PI*2),e<-Math.PI&&(e+=Math.PI*2),e}function ch(i,t,e){return i+_r(i,t)*e}function Ii(i,t=!0){if(!Number.isFinite(i)||i<0)return"—";if(t){const e=i*3.28084;if(e<1e3)return`${Math.max(10,Math.round(e/10)*10)} ft`;const n=i/1609.344;return n<10?`${n.toFixed(1)} mi`:`${Math.round(n)} mi`}return i<1e3?`${Math.max(10,Math.round(i/10)*10)} m`:`${(i/1e3).toFixed(1)} km`}function la(i){if(!Number.isFinite(i)||i<0)return"—";const t=Math.max(1,Math.round(i/60));if(t<60)return`${t} min`;const e=Math.floor(t/60),n=t%60;return`${e}h ${n}m`}const vd={day:{id:"day",label:"Day",skyTop:11719925,skyHorizon:15397367,fogColor:15134196,fogNear:320,fogFar:980,groundColor:15395300,waterDeep:8043760,waterShallow:10803194,waterSkyReflect:14676223,parkColor:12968894,parkPathColor:15328732,treePalette:[6991197,5675346,8173666,4950615,8829544],treeHighlight:11852938,treeShadowTint:3104313,treeTrunk:7889490,sidewalkColor:16053231,curbColor:12764876,roadLocalAsphalt:14014686,roadMajorAsphalt:12896721,roadHighwayAsphalt:11975878,roadJunctionAsphalt:13028307,crosswalkColor:16382715,buildingBase:13949150,buildingTop:15790837,buildingRoof:16382715,buildingEdge:12239050,ambientColor:16777215,ambientIntensity:.8,hemiSky:16777215,hemiGround:13355458,hemiIntensity:.62,sunColor:16775920,sunIntensity:.98,sunPos:[210,270,150],routeFill:2981623,routeCasing:1201336,routeChevron:16777215,pinColor:15352629,pinInner:11736082,labelBg:"rgba(255, 255, 255, 0.94)",labelBorder:"rgba(60, 64, 67, 0.16)",labelText:"#2c3034",labelHighwayBg:"#fef6dd",labelHighwayBorder:"#e8a215",labelHighwayText:"#965500",isDark:!1},night:{id:"night",label:"Dark",skyTop:1120294,skyHorizon:1844790,fogColor:1844790,fogNear:280,fogFar:920,groundColor:1778221,waterDeep:1058885,waterShallow:1786475,waterSkyReflect:3892886,parkColor:1849388,parkPathColor:3094598,treePalette:[2909e3,2380862,3436623,2050617,3831890],treeHighlight:5807220,treeShadowTint:1190688,treeTrunk:4537141,sidewalkColor:3357772,curbColor:2238774,roadLocalAsphalt:3818324,roadMajorAsphalt:4345185,roadHighwayAsphalt:4937581,roadJunctionAsphalt:4213598,crosswalkColor:11187913,buildingBase:2437186,buildingTop:3688288,buildingRoof:4412270,buildingEdge:6058644,ambientColor:14412026,ambientIntensity:.78,hemiSky:9021654,hemiGround:1449774,hemiIntensity:.65,sunColor:12967167,sunIntensity:.88,sunPos:[-170,270,160],routeFill:5807615,routeCasing:1528491,routeChevron:16777215,pinColor:15883348,pinInner:10886167,labelBg:"rgba(28, 35, 48, 0.94)",labelBorder:"rgba(232, 234, 237, 0.2)",labelText:"#e8eaed",labelHighwayBg:"rgba(66, 51, 18, 0.94)",labelHighwayBorder:"rgba(242, 184, 75, 0.5)",labelHighwayText:"#fde293",isDark:!0}};function uh(i){const t=i.isDark,e=s=>"#"+s.toString(16).padStart(6,"0"),n=s=>{const a=document.createElement("canvas");a.width=256,a.height=512;const l=a.getContext("2d"),c=s==="highway"||s==="oneway"?i.roadHighwayAsphalt:s==="major"||s==="ramp"?i.roadMajorAsphalt:i.roadLocalAsphalt;l.fillStyle=e(c),l.fillRect(0,0,256,512);let u=s==="highway"?101:s==="oneway"?151:s==="major"?202:s==="ramp"?252:303;const h=()=>(u=u*16807%2147483647,(u-1)/2147483646);for(let y=0;y<3600;y++){const M=Math.floor(h()*256),x=Math.floor(h()*512);l.fillStyle=h()>.5?"rgba(255,255,255,0.045)":"rgba(0,0,0,0.045)",l.fillRect(M,x,2,2)}const d=l.createLinearGradient(0,0,18,0);d.addColorStop(0,t?"rgba(0,0,0,0.38)":"rgba(50,60,75,0.22)"),d.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=d,l.fillRect(0,0,18,512);const f=l.createLinearGradient(238,0,256,0);f.addColorStop(0,"rgba(0,0,0,0)"),f.addColorStop(1,t?"rgba(0,0,0,0.38)":"rgba(50,60,75,0.22)"),l.fillStyle=f,l.fillRect(238,0,18,512);const g=t?"rgba(226, 234, 246, 0.72)":"rgba(255, 255, 255, 0.92)",v=t?"rgba(210, 222, 238, 0.52)":"rgba(255, 255, 255, 0.78)",p=t?"rgba(235, 186, 72, 0.82)":"rgba(245, 179, 25, 0.95)";if(s==="highway"){l.fillStyle=g,l.fillRect(14,0,5,512),l.fillRect(237,0,5,512),l.fillStyle=p,l.fillRect(256/2-7,0,5,512),l.fillRect(256/2+2,0,5,512),l.fillStyle=g;for(let y=24;y<512;y+=128)l.fillRect(256*.27,y,4,58),l.fillRect(256*.73-4,y,4,58)}else if(s==="oneway"){l.fillStyle=p,l.fillRect(12,0,4.5,512),l.fillStyle=g,l.fillRect(240,0,4.5,512),l.fillStyle=v;for(let y=26;y<512;y+=128)l.fillRect(256*.35,y,3.5,56),l.fillRect(256*.65-3.5,y,3.5,56)}else if(s==="ramp"){l.fillStyle=v,l.fillRect(12,0,4,512),l.fillRect(240,0,4,512),l.fillStyle=t?"rgba(205, 218, 236, 0.34)":"rgba(255, 255, 255, 0.56)";for(let y=36;y<512;y+=128)l.fillRect(256/2-2,y,4,44)}else if(s==="major"){l.fillStyle=v,l.fillRect(10,0,4,512),l.fillRect(242,0,4,512),l.fillStyle=p,l.fillRect(256/2-5,0,3.5,512),l.fillRect(256/2+1.5,0,3.5,512),l.fillStyle=v;for(let y=32;y<512;y+=128)l.fillRect(256*.27,y,3,52),l.fillRect(256*.73-3,y,3,52)}else{l.fillStyle=t?"rgba(180, 195, 215, 0.34)":"rgba(255, 255, 255, 0.65)";for(let y=40;y<512;y+=128)l.fillRect(256/2-2,y,4,46)}const m=new Zi(a);return m.wrapS=Yn,m.wrapT=ko,m.colorSpace=nn,m.anisotropy=8,m};return{highway:n("highway"),oneway:n("oneway"),ramp:n("ramp"),major:n("major"),local:n("local")}}function Wv(i){const t=new Pr(2e3,40,24),e=new Qe({side:on,depthTest:!1,depthWrite:!1,uniforms:{uTopColor:{value:new Rt(i.skyTop)},uHorizonColor:{value:new Rt(i.skyHorizon)},uSunDir:{value:new I(...i.sunPos).normalize()},uIsDark:{value:i.isDark?1:0}},vertexShader:`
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
    `}),n=new Jt(t,e);return n.renderOrder=-200,n.frustumCulled=!1,n}function Xv(i){return new Qe({transparent:!1,depthWrite:!0,uniforms:{uBaseColor:{value:new Rt(i.buildingBase)},uTopColor:{value:new Rt(i.buildingTop)},uSkyColor:{value:new Rt(i.skyTop)},uSunDir:{value:new I(...i.sunPos).normalize()},uFogColor:{value:new Rt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar},uIsDark:{value:i.isDark?1:0},uOpacity:{value:1}},vertexShader:`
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
    `})}function qv(i){return new Qe({transparent:!1,depthWrite:!0,uniforms:{uRoofColor:{value:new Rt(i.buildingRoof)},uFogColor:{value:new Rt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar},uIsDark:{value:i.isDark?1:0},uOpacity:{value:1}},vertexShader:`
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
    `})}function $v(i){return new Qe({uniforms:{uHighlight:{value:new Rt(i.treeHighlight)},uShadowTint:{value:new Rt(i.treeShadowTint)},uSunDir:{value:new I(...i.sunPos).normalize()},uFogColor:{value:new Rt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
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
    `})}function Yv(i){return new Qe({depthWrite:!1,uniforms:{uTime:{value:0},uDeep:{value:new Rt(i.waterDeep)},uShallow:{value:new Rt(i.waterShallow)},uReflect:{value:new Rt(i.waterSkyReflect)},uSunDir:{value:new I(...i.sunPos).normalize()},uFogColor:{value:new Rt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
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
    `})}function Zv(i){return new Qe({depthWrite:!1,uniforms:{uParkColor:{value:new Rt(i.parkColor)},uFogColor:{value:new Rt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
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
    `})}function jv(i){return new Qe({transparent:!0,depthWrite:!1,uniforms:{uEdgeColor:{value:new Rt(i.buildingEdge)},uFogColor:{value:new Rt(i.fogColor)},uFogNear:{value:i.fogNear},uFogFar:{value:i.fogFar}},vertexShader:`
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
    `})}function ci(i,t){this.x=i,this.y=t}ci.prototype={clone(){return new ci(this.x,this.y)},add(i){return this.clone()._add(i)},sub(i){return this.clone()._sub(i)},multByPoint(i){return this.clone()._multByPoint(i)},divByPoint(i){return this.clone()._divByPoint(i)},mult(i){return this.clone()._mult(i)},div(i){return this.clone()._div(i)},rotate(i){return this.clone()._rotate(i)},rotateAround(i,t){return this.clone()._rotateAround(i,t)},matMult(i){return this.clone()._matMult(i)},unit(){return this.clone()._unit()},perp(){return this.clone()._perp()},round(){return this.clone()._round()},mag(){return Math.sqrt(this.x*this.x+this.y*this.y)},equals(i){return this.x===i.x&&this.y===i.y},dist(i){return Math.sqrt(this.distSqr(i))},distSqr(i){const t=i.x-this.x,e=i.y-this.y;return t*t+e*e},angle(){return Math.atan2(this.y,this.x)},angleTo(i){return Math.atan2(this.y-i.y,this.x-i.x)},angleWith(i){return this.angleWithSep(i.x,i.y)},angleWithSep(i,t){return Math.atan2(this.x*t-this.y*i,this.x*i+this.y*t)},_matMult(i){const t=i[0]*this.x+i[1]*this.y,e=i[2]*this.x+i[3]*this.y;return this.x=t,this.y=e,this},_add(i){return this.x+=i.x,this.y+=i.y,this},_sub(i){return this.x-=i.x,this.y-=i.y,this},_mult(i){return this.x*=i,this.y*=i,this},_div(i){return this.x/=i,this.y/=i,this},_multByPoint(i){return this.x*=i.x,this.y*=i.y,this},_divByPoint(i){return this.x/=i.x,this.y/=i.y,this},_unit(){return this._div(this.mag()),this},_perp(){const i=this.y;return this.y=this.x,this.x=-i,this},_rotate(i){const t=Math.cos(i),e=Math.sin(i),n=t*this.x-e*this.y,s=e*this.x+t*this.y;return this.x=n,this.y=s,this},_rotateAround(i,t){const e=Math.cos(i),n=Math.sin(i),s=t.x+e*(this.x-t.x)-n*(this.y-t.y),r=t.y+n*(this.x-t.x)+e*(this.y-t.y);return this.x=s,this.y=r,this},_round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},constructor:ci};ci.convert=function(i){if(i instanceof ci)return i;if(Array.isArray(i))return new ci(+i[0],+i[1]);if(i.x!==void 0&&i.y!==void 0)return new ci(+i.x,+i.y);throw new Error("Expected [x, y] or {x, y} point format")};class _d{constructor(t,e,n,s,r){for(this.properties=Object.create(null),this.extent=n,this.type=0,this.id=void 0,this._pbf=t,this._geometry=-1,this._keys=s,this._values=r;t.pos<e;){const o=t.readVarint();if(o===8)this.id=t.readVarint();else if(o===18){const a=t.readVarint()+t.pos;for(;t.pos<a;){const l=s[t.readVarint()],c=r[t.readVarint()];this.properties[l]=c}}else o===24?this.type=t.readVarint():(o===34&&(this._geometry=t.pos),t.skip(o))}}loadGeometry(){if(this._geometry<0)throw new Error("feature has no geometry");const t=this._pbf;t.pos=this._geometry;const e=t.readVarint()+t.pos,n=[];let s,r=1,o=0,a=0,l=0;for(;t.pos<e;){if(o<=0){const c=t.readVarint();if(r=c&7,o=c>>3,o===0)continue}if(o--,r===1)a+=t.readSVarint(),l+=t.readSVarint(),s&&n.push(s),s=[new ci(a,l)];else if(r===2)a+=t.readSVarint(),l+=t.readSVarint(),s&&s.push(new ci(a,l));else if(r===7)s&&s.push(s[0].clone());else throw new Error(`unknown command ${r}`)}return s&&n.push(s),n}bbox(){if(this._geometry<0)throw new Error("feature has no geometry");const t=this._pbf;t.pos=this._geometry;const e=t.readVarint()+t.pos;let n=1,s=0,r=0,o=0,a=1/0,l=-1/0,c=1/0,u=-1/0;for(;t.pos<e;){if(s<=0){const h=t.readVarint();if(n=h&7,s=h>>3,s===0)continue}if(s--,n===1||n===2)r+=t.readSVarint(),o+=t.readSVarint(),r<a&&(a=r),r>l&&(l=r),o<c&&(c=o),o>u&&(u=o);else if(n!==7)throw new Error(`unknown command ${n}`)}return[a,c,l,u]}toGeoJSON(t,e,n){const s=this.extent*Math.pow(2,n),r=this.extent*t,o=this.extent*e,a=this.loadGeometry();function l(d){return[(d.x+r)*360/s-180,360/Math.PI*Math.atan(Math.exp((1-(d.y+o)*2/s)*Math.PI))-90]}function c(d){return d.map(l)}let u;if(this.type===1){const d=[];for(const g of a)d.push(g[0]);const f=c(d);u=d.length===1?{type:"Point",coordinates:f[0]}:{type:"MultiPoint",coordinates:f}}else if(this.type===2){const d=a.map(c);u=d.length===1?{type:"LineString",coordinates:d[0]}:{type:"MultiLineString",coordinates:d}}else if(this.type===3){const d=Jv(a),f=[];for(const g of d)f.push(g.map(c));u=f.length===1?{type:"Polygon",coordinates:f[0]}:{type:"MultiPolygon",coordinates:f}}else throw new Error("unknown feature type");const h={type:"Feature",geometry:u,properties:this.properties};return this.id!=null&&(h.id=this.id),h}}_d.types=["Unknown","Point","LineString","Polygon"];function Jv(i){const t=i.length;if(t<=1)return[i];const e=[];let n,s;for(let r=0;r<t;r++){const o=Kv(i[r]);o!==0&&(s===void 0&&(s=o<0),s===o<0?(n&&e.push(n),n=[i[r]]):n&&n.push(i[r]))}return n&&e.push(n),e}function Kv(i){let t=0;for(let e=0,n=i.length,s=n-1,r,o;e<n;s=e++)r=i[e],o=i[s],t+=(o.x-r.x)*(r.y+o.y);return t}class Qv{constructor(t,e){for(this.version=1,this.name="",this.extent=4096,this.length=0,this._pbf=t,this._keys=[],this._values=[],this._features=[],e===void 0&&(e=t.length);t.pos<e;){const n=t.readVarint();n===10?this.name=t.readString():n===18?(this._features.push(t.pos),t.skip(n)):n===26?this._keys.push(t.readString()):n===34?this._values.push(t_(t)):n===40?this.extent=t.readVarint():n===120?this.version=t.readVarint():t.skip(n)}this.length=this._features.length}feature(t){if(t<0||t>=this._features.length)throw new Error("feature index out of bounds");this._pbf.pos=this._features[t];const e=this._pbf.readVarint()+this._pbf.pos;return new _d(this._pbf,e,this.extent,this._keys,this._values)}}function t_(i){let t=null;const e=i.readVarint()+i.pos;for(;i.pos<e;){const n=i.readVarint();t=n===10?i.readString():n===21?i.readFloat():n===25?i.readDouble():n===32?i.readVarint64():n===40?i.readVarint():n===48?i.readSVarint():n===56?i.readBoolean():(i.skip(n),null)}if(t==null)throw new Error("unknown feature value");return t}class hh{constructor(t,e=t.length){const n=Object.create(null);for(;t.pos<e;){const s=t.readVarint();if(s===26){const r=new Qv(t,t.readVarint()+t.pos);r.length&&(n[r.name]=r)}else t.skip(s)}this.layers=n}}const Ql=65536*65536,dh=1/Ql,e_=12,fh=typeof TextDecoder>"u"?null:new TextDecoder("utf-8"),Qa=0,Mo=1,mr=2,yo=5;class ph{constructor(t=new Uint8Array(16)){this.buf=ArrayBuffer.isView(t)?t:new Uint8Array(t),this.dataView=new DataView(this.buf.buffer),this.pos=0,this.type=0,this.length=this.buf.length}readFields(t,e,n=this.length){for(;this.pos<n;){const s=this.readVarint(),r=s>>3,o=this.pos;this.type=s&7,t(r,e,this),this.pos===o&&this.skip(s)}return e}readMessage(t,e){return this.readFields(t,e,this.readVarint()+this.pos)}readFixed32(){const t=this.dataView.getUint32(this.pos,!0);return this.pos+=4,t}readSFixed32(){const t=this.dataView.getInt32(this.pos,!0);return this.pos+=4,t}readFixed64(){const t=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*Ql;return this.pos+=8,t}readSFixed64(){const t=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*Ql;return this.pos+=8,t}readFloat(){const t=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,t}readDouble(){const t=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,t}readVarint(t){const e=this.buf;let n,s;return s=e[this.pos++],n=s&127,s<128||(s=e[this.pos++],n|=(s&127)<<7,s<128)||(s=e[this.pos++],n|=(s&127)<<14,s<128)||(s=e[this.pos++],n|=(s&127)<<21,s<128)?n:(s=e[this.pos],n|=(s&15)<<28,n_(n,t,this))}readVarint64(){return this.readVarint(!0)}readSVarint(){const t=this.readVarint();return t%2===1?(t+1)/-2:t/2}readBoolean(){return!!this.readVarint()}readString(){const t=this.readVarint()+this.pos,e=this.pos;return this.pos=t,t-e>=e_&&fh?fh.decode(this.buf.subarray(e,t)):m_(this.buf,e,t)}readBytes(){const t=this.readVarint()+this.pos,e=this.buf.subarray(this.pos,t);return this.pos=t,e}readPackedVarint(t=[],e){const n=this.readPackedEnd();for(;this.pos<n;)t.push(this.readVarint(e));return t}readPackedSVarint(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readSVarint());return t}readPackedBoolean(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readBoolean());return t}readPackedFloat(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readFloat());return t}readPackedDouble(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readDouble());return t}readPackedFixed32(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readFixed32());return t}readPackedSFixed32(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readSFixed32());return t}readPackedFixed64(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readFixed64());return t}readPackedSFixed64(t=[]){const e=this.readPackedEnd();for(;this.pos<e;)t.push(this.readSFixed64());return t}readPackedEnd(){return this.type===mr?this.readVarint()+this.pos:this.pos+1}skip(t){const e=t&7;if(e===Qa)for(;this.buf[this.pos++]>127;);else if(e===mr)this.pos=this.readVarint()+this.pos;else if(e===yo)this.pos+=4;else if(e===Mo)this.pos+=8;else throw new Error(`Unimplemented type: ${e}`)}writeTag(t,e){this.writeVarint(t<<3|e)}realloc(t){let e=this.length||16;for(;e<this.pos+t;)e*=2;if(e!==this.length){const n=new Uint8Array(e);n.set(this.buf),this.buf=n,this.dataView=new DataView(n.buffer),this.length=e}}finish(){return this.length=this.pos,this.pos=0,this.buf.subarray(0,this.length)}writeFixed32(t){this.realloc(4),this.dataView.setInt32(this.pos,t,!0),this.pos+=4}writeSFixed32(t){this.realloc(4),this.dataView.setInt32(this.pos,t,!0),this.pos+=4}writeFixed64(t){this.realloc(8),this.dataView.setInt32(this.pos,t&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(t*dh),!0),this.pos+=8}writeSFixed64(t){this.realloc(8),this.dataView.setInt32(this.pos,t&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(t*dh),!0),this.pos+=8}writeVarint(t){if(t=+t||0,t>268435455||t<0){i_(t,this);return}this.realloc(4),this.buf[this.pos++]=t&127|(t>127?128:0),!(t<=127)&&(this.buf[this.pos++]=(t>>>=7)&127|(t>127?128:0),!(t<=127)&&(this.buf[this.pos++]=(t>>>=7)&127|(t>127?128:0),!(t<=127)&&(this.buf[this.pos++]=t>>>7&127)))}writeSVarint(t){this.writeVarint(t<0?-t*2-1:t*2)}writeBoolean(t){this.writeVarint(+t)}writeString(t){t=String(t),this.realloc(t.length*4),this.pos++;const e=this.pos;this.pos=g_(this.buf,t,this.pos);const n=this.pos-e;n>=128&&mh(e,n,this),this.pos=e-1,this.writeVarint(n),this.pos+=n}writeFloat(t){this.realloc(4),this.dataView.setFloat32(this.pos,t,!0),this.pos+=4}writeDouble(t){this.realloc(8),this.dataView.setFloat64(this.pos,t,!0),this.pos+=8}writeBytes(t){const e=t.length;this.writeVarint(e),this.realloc(e);for(let n=0;n<e;n++)this.buf[this.pos++]=t[n]}writeRawMessage(t,e){this.pos++;const n=this.pos;t(e,this);const s=this.pos-n;s>=128&&mh(n,s,this),this.pos=n-1,this.writeVarint(s),this.pos+=s}writeMessage(t,e,n){this.writeTag(t,mr),this.writeRawMessage(e,n)}writePackedVarint(t,e){e.length&&this.writeMessage(t,o_,e)}writePackedSVarint(t,e){e.length&&this.writeMessage(t,a_,e)}writePackedBoolean(t,e){e.length&&this.writeMessage(t,u_,e)}writePackedFloat(t,e){e.length&&this.writeMessage(t,l_,e)}writePackedDouble(t,e){e.length&&this.writeMessage(t,c_,e)}writePackedFixed32(t,e){e.length&&this.writeMessage(t,h_,e)}writePackedSFixed32(t,e){e.length&&this.writeMessage(t,d_,e)}writePackedFixed64(t,e){e.length&&this.writeMessage(t,f_,e)}writePackedSFixed64(t,e){e.length&&this.writeMessage(t,p_,e)}writeBytesField(t,e){this.writeTag(t,mr),this.writeBytes(e)}writeFixed32Field(t,e){this.writeTag(t,yo),this.writeFixed32(e)}writeSFixed32Field(t,e){this.writeTag(t,yo),this.writeSFixed32(e)}writeFixed64Field(t,e){this.writeTag(t,Mo),this.writeFixed64(e)}writeSFixed64Field(t,e){this.writeTag(t,Mo),this.writeSFixed64(e)}writeVarintField(t,e){this.writeTag(t,Qa),this.writeVarint(e)}writeSVarintField(t,e){this.writeTag(t,Qa),this.writeSVarint(e)}writeStringField(t,e){this.writeTag(t,mr),this.writeString(e)}writeFloatField(t,e){this.writeTag(t,yo),this.writeFloat(e)}writeDoubleField(t,e){this.writeTag(t,Mo),this.writeDouble(e)}writeBooleanField(t,e){this.writeVarintField(t,+e)}}function n_(i,t,e){const n=e.buf;let s,r;if(r=n[e.pos++],s=(r&112)>>4,r<128||(r=n[e.pos++],s|=(r&127)<<3,r<128)||(r=n[e.pos++],s|=(r&127)<<10,r<128)||(r=n[e.pos++],s|=(r&127)<<17,r<128)||(r=n[e.pos++],s|=(r&127)<<24,r<128)||(r=n[e.pos++],s|=(r&1)<<31,r<128))return Cs(i,s,t);throw new Error("Expected varint not more than 10 bytes")}function Cs(i,t,e){return e?t*4294967296+(i>>>0):(t>>>0)*4294967296+(i>>>0)}function i_(i,t){let e,n;if(i>=0?(e=i%4294967296|0,n=i/4294967296|0):(e=~(-i%4294967296),n=~(-i/4294967296),e^4294967295?e=e+1|0:(e=0,n=n+1|0)),i>=18446744073709552e3||i<-18446744073709552e3)throw new Error("Given varint doesn't fit into 10 bytes");t.realloc(10),s_(e,n,t),r_(n,t)}function s_(i,t,e){e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos++]=i&127|128,i>>>=7,e.buf[e.pos]=i&127}function r_(i,t){const e=(i&7)<<4;t.buf[t.pos++]|=e|((i>>>=3)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127|((i>>>=7)?128:0),i&&(t.buf[t.pos++]=i&127)))))}function mh(i,t,e){const n=t<=16383?1:t<=2097151?2:t<=268435455?3:Math.floor(Math.log(t)/(Math.LN2*7));e.realloc(n);for(let s=e.pos-1;s>=i;s--)e.buf[s+n]=e.buf[s]}function o_(i,t){for(let e=0;e<i.length;e++)t.writeVarint(i[e])}function a_(i,t){for(let e=0;e<i.length;e++)t.writeSVarint(i[e])}function l_(i,t){for(let e=0;e<i.length;e++)t.writeFloat(i[e])}function c_(i,t){for(let e=0;e<i.length;e++)t.writeDouble(i[e])}function u_(i,t){for(let e=0;e<i.length;e++)t.writeBoolean(i[e])}function h_(i,t){for(let e=0;e<i.length;e++)t.writeFixed32(i[e])}function d_(i,t){for(let e=0;e<i.length;e++)t.writeSFixed32(i[e])}function f_(i,t){for(let e=0;e<i.length;e++)t.writeFixed64(i[e])}function p_(i,t){for(let e=0;e<i.length;e++)t.writeSFixed64(i[e])}function m_(i,t,e){let n="",s=t;for(;s<e;){const r=i[s];let o=null,a=r>239?4:r>223?3:r>191?2:1;if(s+a>e)break;let l,c,u;a===1?r<128&&(o=r):a===2?(l=i[s+1],(l&192)===128&&(o=(r&31)<<6|l&63,o<=127&&(o=null))):a===3?(l=i[s+1],c=i[s+2],(l&192)===128&&(c&192)===128&&(o=(r&15)<<12|(l&63)<<6|c&63,(o<=2047||o>=55296&&o<=57343)&&(o=null))):a===4&&(l=i[s+1],c=i[s+2],u=i[s+3],(l&192)===128&&(c&192)===128&&(u&192)===128&&(o=(r&15)<<18|(l&63)<<12|(c&63)<<6|u&63,(o<=65535||o>=1114112)&&(o=null))),o===null?(o=65533,a=1):o>65535&&(o-=65536,n+=String.fromCharCode(o>>>10&1023|55296),o=56320|o&1023),n+=String.fromCharCode(o),s+=a}return n}function g_(i,t,e){for(let n=0,s,r;n<t.length;n++){if(s=t.charCodeAt(n),s>55295&&s<57344)if(r)if(s<56320){i[e++]=239,i[e++]=191,i[e++]=189,r=s;continue}else s=r-55296<<10|s-56320|65536,r=null;else{s>56319||n+1===t.length?(i[e++]=239,i[e++]=191,i[e++]=189):r=s;continue}else r&&(i[e++]=239,i[e++]=191,i[e++]=189,r=null);s<128?i[e++]=s:(s<2048?i[e++]=s>>6|192:(s<65536?i[e++]=s>>12|224:(i[e++]=s>>18|240,i[e++]=s>>12&63|128),i[e++]=s>>6&63|128),i[e++]=s&63|128)}return e}const Lr=new Set;let tc=!1;function x_(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;Lr.size&&Lr.clear();let r=Md(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a=0,l=0,c=0;if(n&&(r=S_(i,t,r,e)),i.length>80*e){a=i[0],l=i[1];let u=a,h=l;for(let d=e;d<s;d+=e){const f=i[d],g=i[d+1];f<a&&(a=f),g<l&&(l=g),f>u&&(u=f),g>h&&(h=g)}c=Math.max(u-a,h-l),c=c!==0?32767/c:0}return ec(r,o,a,l,c),o}function Md(i,t,e,n,s){let r=null;if(s===U_(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=vh(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=vh(o/n|0,i[o],i[o+1],r);return r&&Dr(r,r.next)&&(Fr(r),r=r.next),r}function ns(i,t=i){const e=t===i;let n=i,s;do s=!1,n!==n.next&&(Lr.size===0||!Lr.has(n))&&(Dr(n,n.next)||Be(n.prev,n,n.next)===0)?((e||n===t)&&(t=n.prev),tc=!0,Fr(n),n=n.prev,s=!0):(e||n!==t)&&(n=n.next,s=!e);while(s||n!==t);return t}function ec(i,t,e,n,s){s&&R_(i,e,n,s);let r=i,o=!1;for(;i.prev!==i.next;){const a=i.prev,l=i.next;if(Be(a,i,l)<0&&(s?__(i,e,n,s):v_(i))){t.push(a.i,i.i,l.i),Fr(i),i=l,r=l;continue}if(i=l,i===r){if(tc=!1,i=ns(i),tc){r=i;continue}if(!o){i=M_(i,t),r=i,o=!0;continue}y_(i,t,e,n,s);break}}}function v_(i){const t=i.prev,e=i,n=i.next,s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,u=Math.min(s,r,o),h=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c);let g=n.next;for(;g!==t;){if(g.x>=u&&g.x<=d&&g.y>=h&&g.y<=f&&!(s===g.x&&a===g.y)&&Yo(s,a,r,l,o,c,g.x,g.y)&&Be(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function __(i,t,e,n){const s=i.prev,r=i,o=i.next,a=s.x,l=r.x,c=o.x,u=s.y,h=r.y,d=o.y,f=Math.min(a,l,c),g=Math.min(u,h,d),v=Math.max(a,l,c),p=Math.max(u,h,d),m=rc(f,g,t,e,n),y=rc(v,p,t,e,n);let M=i.prevZ;for(;M&&M.z>=m;){if(M.x>=f&&M.x<=v&&M.y>=g&&M.y<=p&&M!==o&&!(a===M.x&&u===M.y)&&Yo(a,u,l,h,c,d,M.x,M.y)&&Be(M.prev,M,M.next)>=0)return!1;M=M.prevZ}let x=i.nextZ;for(;x&&x.z<=y;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=p&&x!==o&&!(a===x.x&&u===x.y)&&Yo(a,u,l,h,c,d,x.x,x.y)&&Be(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function M_(i,t){let e=i,n=!1;do{const s=e.prev,r=e.next.next;wd(s,e,e.next,r,!1)&&Ir(s,r)&&Ir(r,s)&&(t.push(s.i,e.i,r.i),Fr(e),Fr(e.next),e=i=r,n=!0),e=e.next}while(e!==i);return n?ns(e):e}function y_(i,t,e,n,s){let r=i;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&D_(r,o)){let a=bd(r,o);r=ns(r,r.next),a=ns(a,a.next),ec(r,t,e,n,s),ec(a,t,e,n,s);return}o=o.next}r=r.next}while(r!==i)}let nc=!1;function S_(i,t,e,n){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=Md(i,a,l,n,!1);c===c.next&&Lr.add(c),s.push(L_(c))}s.sort(w_),E_(i.length/n,t.length),Sd(e,e),nc=!0;for(let r=0;r<s.length;r++)e=b_(s[r],e);return nc=!1,ns(e)}function w_(i,t){return i.x-t.x||i.y-t.y||(i.next.y-i.y)/(i.next.x-i.x)-(t.next.y-t.y)/(t.next.x-t.x)}function b_(i,t){const e=A_(i,t);if(!e)return t;const n=bd(e,i),s=n.next;return Sd(e,s.next),ns(n,n.next),ns(e,e.next)}const yd=16;let Pe=new Float64Array(0),$o=0;const ic=[],sc=[];function E_(i,t){const e=Math.ceil((i+2*t)/yd)+t+2;Pe.length<e*4&&(Pe=new Float64Array(e*4)),$o=0}function Sd(i,t){let e=i;do{const n=$o++;ic[n]=e;let s=e.x,r=e.y,o=e.x,a=e.y,l=0;do{const u=e.next;e.z=n,u.x<s&&(s=u.x),u.x>o&&(o=u.x),u.y<r&&(r=u.y),u.y>a&&(a=u.y),e=u}while(++l<yd&&e!==t);sc[n]=e;const c=n*4;Pe[c]=s,Pe[c+1]=r,Pe[c+2]=o,Pe[c+3]=a}while(e!==t)}function T_(i,t){const e=i.z*4;t.x<Pe[e]&&(Pe[e]=t.x),t.y<Pe[e+1]&&(Pe[e+1]=t.y),t.x>Pe[e+2]&&(Pe[e+2]=t.x),t.y>Pe[e+3]&&(Pe[e+3]=t.y)}function gh(i){let t=sc[i];for(;t.prev.next!==t;)t=t.next;return sc[i]=t,t}function xh(i){let t=ic[i];for(;t.prev.next!==t;)t=t.next;return ic[i]=t,t}function A_(i,t){let e=t;const n=i.x,s=i.y;let r=-1/0,o;if(Dr(i,e))return e;for(let d=0,f=0;d<$o;d++,f+=4){if(s<Pe[f+1]||s>Pe[f+3]||Pe[f]>n||Pe[f+2]<=r)continue;const g=gh(d);e=xh(d);do{if(e.prev.next===e){if(Dr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const v=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(v<=n&&v>r&&(r=v,o=e.x<e.next.x?e:e.next,v===n))return o}}e=e.next}while(e!==g)}if(!o)return null;const a=o.x,l=o.y,c=Math.min(s,l),u=Math.max(s,l);let h=1/0;for(let d=0,f=0;d<$o;d++,f+=4){if(Pe[f+2]<a||Pe[f]>n||Pe[f+3]<c||Pe[f+1]>u)continue;const g=gh(d);e=xh(d);do{if(e.prev.next===e&&n>=e.x&&e.x>=a&&n!==e.x&&Yo(s<l?n:r,s,a,l,s<l?r:n,s,e.x,e.y)){const v=Math.abs(s-e.y)/(n-e.x);(Ir(e,i)||e.y===s&&e.next.y===s&&e.next.x>n)&&(v<h||v===h&&(e.x>o.x||e.x===o.x&&C_(o,e)))&&(o=e,h=v)}e=e.next}while(e!==g)}return o}function C_(i,t){return Be(i.prev,i,t.prev)<0&&Be(t.next,i,i.next)<0}const mn=[];let Ps=[],Gi=new Uint32Array(0),gr=new Uint32Array(0);const xr=new Uint32Array(256);function R_(i,t,e,n){let s=i,r=0;do s.z=rc(s.x,s.y,t,e,n),mn[r++]=s,s=s.next;while(s!==i);P_(r);let o=null;for(let a=0;a<r;a++){const l=mn[a];l.prevZ=o,o&&(o.nextZ=l),o=l}o.nextZ=null,mn.fill(null,0,r),Ps.fill(null,0,r)}function P_(i){if(i<=32){for(let t=1;t<i;t++){const e=mn[t],n=e.z;let s=t-1;for(;s>=0&&mn[s].z>n;)mn[s+1]=mn[s],s--;mn[s+1]=e}return}Gi.length<i&&(Gi=new Uint32Array(i),gr=new Uint32Array(i),Ps=new Array(i));for(let t=0;t<i;t++)Gi[t]=mn[t].z;So(i,mn,Gi,Ps,gr,0),So(i,Ps,gr,mn,Gi,8),So(i,mn,Gi,Ps,gr,16),So(i,Ps,gr,mn,Gi,24)}function So(i,t,e,n,s,r){xr.fill(0);for(let a=0;a<i;a++)xr[e[a]>>>r&255]++;let o=0;for(let a=0;a<256;a++){const l=xr[a];xr[a]=o,o+=l}for(let a=0;a<i;a++){const l=e[a],c=xr[l>>>r&255]++;n[c]=t[a],s[c]=l}}function rc(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function L_(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Yo(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function D_(i,t){const e=Dr(i,t)&&Be(i.prev,i,i.next)>0&&Be(t.prev,t,t.next)>0;return i.next.i!==t.i&&(e||Ir(i,t)&&Ir(t,i)&&(Be(i.prev,i,t.prev)!==0||Be(i,t.prev,t)!==0))&&!I_(i,t)&&(e||F_(i,t))}function Be(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Dr(i,t){return i.x===t.x&&i.y===t.y}function wd(i,t,e,n,s=!0){const r=Be(i,t,e),o=Be(i,t,n),a=Be(e,n,i),l=Be(e,n,t);return(r>0&&o<0||r<0&&o>0)&&(a>0&&l<0||a<0&&l>0)?!0:s?!!(r===0&&wo(i,e,t)||o===0&&wo(i,n,t)||a===0&&wo(e,i,n)||l===0&&wo(e,t,n)):!1}function wo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function I_(i,t){const e=Math.min(i.x,t.x),n=Math.max(i.x,t.x),s=Math.min(i.y,t.y),r=Math.max(i.y,t.y);let o=i;do{const a=o.next;if(o.x>n&&a.x>n||o.x<e&&a.x<e||o.y>r&&a.y>r||o.y<s&&a.y<s){o=a;continue}if(o.i!==i.i&&a.i!==i.i&&o.i!==t.i&&a.i!==t.i&&wd(o,a,i,t))return!0;o=a}while(o!==i);return!1}function Ir(i,t){return Be(i.prev,i,i.next)<0?Be(i,t,i.next)>=0&&Be(i,i.prev,t)>=0:Be(i,t,i.prev)<0||Be(i,i.next,t)<0}function F_(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do{const o=e.next;e.y>r!=o.y>r&&s<(o.x-e.x)*(r-e.y)/(o.y-e.y)+e.x&&(n=!n),e=o}while(e!==i);return n}function bd(i,t){const e=oc(i.i,i.x,i.y),n=oc(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function vh(i,t,e,n){const s=oc(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Fr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ),nc&&T_(i.prev,i.next)}function oc(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null}}function U_(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}function Wn(i){var l;let t=0;for(const c of i)t+=c.getAttribute("position").count;const e=new Float32Array(t*3),n=new Float32Array(t*3),s=!!((l=i[0])!=null&&l.getAttribute("aOcc")),r=s?new Float32Array(t):null;let o=0;for(const c of i){const u=c.getAttribute("position"),h=c.getAttribute("normal"),d=s?c.getAttribute("aOcc"):null;e.set(u.array,o*3),n.set(h.array,o*3),r&&d&&r.set(d.array,o),o+=u.count,c.dispose()}const a=new Ce;return a.setAttribute("position",new Fe(e,3)),a.setAttribute("normal",new Fe(n,3)),r&&a.setAttribute("aOcc",new Fe(r,1)),a.computeBoundingSphere(),a}function sn(i,t,e,n,s,r,o=2,a=0,l=4.2,c=2.6){let u=new zc(1,o);u.index&&(u=u.toNonIndexed());const h=u.getAttribute("position"),d=new Float32Array(h.count);for(let f=0;f<h.count;f++){const g=h.getX(f),v=h.getY(f),p=h.getZ(f),m=Math.sin(g*3.7+a)*Math.cos(v*3.3-a)*Math.sin(p*3.5+a*.7),y=Math.cos(g*6.4-p*5.8+a)*.45,M=1+m*.14+y*.06,x=i+g*n*M,D=t+v*s*M,E=e+p*r*M;h.setXYZ(f,x,D,E);const T=Math.hypot(x,(D-l)*.9,E)/c,P=Math.max(0,Math.min(1,(D-(l-c))/(c*2)));d[f]=Math.max(.22,Math.min(1,T*.58+P*.48))}return u.computeVertexNormals(),u.setAttribute("aOcc",new Fe(d,1)),u}function rn(i,t,e,n,s,r,o,a,l=7){const c=new I(i,t,e),u=new I(n,s,r),h=new I().subVectors(u,c),d=h.length();let f=new bn(a,o,d,l,1,!1);f.index&&(f=f.toNonIndexed());const g=new I().addVectors(c,u).multiplyScalar(.5),v=new os().setFromUnitVectors(new I(0,1,0),h.clone().normalize()),p=new ye().compose(g,v,new I(1,1,1));return f.applyMatrix4(p),f.computeVertexNormals(),f}function N_(){const i=[rn(0,0,0,.06,1.35,.03,.34,.21,6),rn(.06,1.25,.03,0,2.45,-.04,.21,.15,5),rn(.02,2.1,0,1,3.35,.55,.12,.06,5),rn(.02,2.2,0,-.92,3.4,.62,.12,.06,5),rn(.02,2.25,0,-.08,3.55,-.96,.12,.06,5)],t=[sn(1.14,3.55,.62,1.42,1.14,1.32,1,1.1,4.1,2.55),sn(-1.08,3.6,.68,1.36,1.1,1.32,1,2.7,4.1,2.55),sn(-.08,3.7,-1.12,1.44,1.15,1.28,1,4.3,4.1,2.55),sn(.35,4.55,-.25,1.45,1.18,1.38,1,5.9,4.1,2.55),sn(-.18,5.15,.12,1.32,1.06,1.28,1,8.2,4.1,2.55)];return{trunk:Wn(i),canopy:Wn(t)}}function O_(){const i=[rn(0,0,0,.02,3.2,.01,.35,.22,6),rn(.02,3.1,.01,0,6,-.01,.22,.11,5)],t=(n,s,r,o,a=9)=>{let l=new js(s,r,a,1,!1);l.index&&(l=l.toNonIndexed());const c=l.getAttribute("position"),u=new Float32Array(c.count);for(let h=0;h<c.count;h++){const d=c.getX(h),f=c.getY(h),g=c.getZ(h),v=Math.atan2(g,d),p=Math.hypot(d,g),m=p>.05?1+Math.sin(v*5+o)*.16+Math.cos(v*3-o)*.08:1,y=p>.05&&f<0?Math.sin(v*5+o)*.16:0,M=d*m,x=n+f+y,D=g*m;c.setXYZ(h,M,x,D);const E=Math.max(0,Math.min(1,(x-1.8)/7.2)),T=Math.min(1,p/Math.max(.2,s));u[h]=Math.max(.26,Math.min(1,.34+E*.44+T*.24))}return l.computeVertexNormals(),l.setAttribute("aOcc",new Fe(u,1)),l},e=[t(3.15,2.15,2.35,.3,10),t(4.75,1.75,2.25,1.6,10),t(6.25,1.32,2.1,2.9,9),t(7.65,.88,1.95,4.1,8),t(8.75,.48,1.55,5.4,7)];return{trunk:Wn(i),canopy:Wn(e)}}function B_(){const i=[rn(0,0,0,0,2.3,0,.26,.14,6)],t=[sn(0,2.55,0,1.48,1.15,1.48,1,1.4,4.2,2.6),sn(.08,4.05,-.06,1.2,1.2,1.2,1,3.2,4.2,2.6),sn(-.04,5.45,.04,.82,1.18,.82,1,5.4,4.2,2.6)];return{trunk:Wn(i),canopy:Wn(t)}}function z_(){const i=[rn(0,0,0,.18,2.4,.08,.34,.23,6),rn(.18,2.35,.08,.38,4.8,.14,.23,.17,6),rn(.38,4.75,.14,.48,6.85,.18,.17,.13,6)],t=.48,e=6.85,n=.18,s=[];s.push(sn(t,e+.15,n,.55,.46,.55,0,.9,e+.2,2.2));const r=7;for(let o=0;o<r;o++){const a=o/r*Math.PI*2+o%2*.22,l=o%3===0,c=Math.cos(a),u=Math.sin(a),h=-u,d=c,f=l?2.15:2.65,g=l?1.15:.65,v=l?.35:-.55,p=3,m=[],y=[],M=[];for(let E=0;E<=p;E++){const T=E/p,P=T*f,S=Math.sin(T*Math.PI*.78)*g+T*T*v,_=Math.sin(Math.pow(T,.65)*Math.PI)*(l?.44:.5)+.05;M.push({x:t+c*P,y:e+S,z:n+u*P,hw:_,t:T})}const x=(E,T,P,S,_,L)=>{m.push(E[0],E[1],E[2],T[0],T[1],T[2],P[0],P[1],P[2]),y.push(S,_,L)};for(let E=0;E<p;E++){const T=M[E],P=M[E+1],S=[T.x,T.y+.12*(1-T.t*.6),T.z],_=[P.x,P.y+.12*(1-P.t*.6),P.z],L=[T.x+h*T.hw,T.y-.1,T.z+d*T.hw],z=[P.x+h*P.hw,P.y-.1,P.z+d*P.hw],U=[T.x-h*T.hw,T.y-.1,T.z-d*T.hw],k=[P.x-h*P.hw,P.y-.1,P.z-d*P.hw],V=.32+T.t*.65,H=.32+P.t*.65;x(S,L,z,V,V*.92,H*.92),x(S,z,_,V,H*.92,H),x(S,_,k,V,H,H*.92),x(S,k,U,V,H*.92,V*.92),x(S,z,L,V*.7,H*.7,V*.7),x(S,_,z,V*.7,H*.7,H*.7),x(S,k,_,V*.7,H*.7,H*.7),x(S,U,k,V*.7,V*.7,H*.7)}const D=new Ce;D.setAttribute("position",new Fe(new Float32Array(m),3)),D.setAttribute("aOcc",new Fe(new Float32Array(y),1)),D.computeVertexNormals(),s.push(D)}return{trunk:Wn(i),canopy:Wn(s)}}function k_(){const i=[rn(0,0,0,.15,1.1,.05,.28,.18,6),rn(.12,.95,.04,1.35,2.55,.65,.13,.06,5),rn(.1,.95,.04,-1.25,2.65,.45,.13,.06,5),rn(.12,1,.02,.05,2.75,-1.2,.13,.06,5)],t=[sn(1.35,2.85,.65,1.55,.68,1.38,1,1.2,3.1,2.8),sn(-1.28,2.95,.5,1.48,.66,1.42,1,2.9,3.1,2.8),sn(.05,3.15,-.55,1.65,.65,1.55,1,5.1,3.1,2.8)];return{trunk:Wn(i),canopy:Wn(t)}}function G_(){const i=(t,e,n,s=6)=>{let r=new js(e,n,s,1,!1);r.index&&(r=r.toNonIndexed());const o=r.getAttribute("position"),a=new Float32Array(o.count);for(let l=0;l<o.count;l++){const c=t+o.getY(l);o.setY(l,c),a[l]=Math.max(.35,Math.min(1,.38+c/(t+n*.5)*.58))}return r.computeVertexNormals(),r.setAttribute("aOcc",new Fe(a,1)),r};return{deciduous:sn(0,4.1,0,2.35,2,2.35,0,1.3,4.1,2.5),pnwFir:Wn([i(4.2,2.1,4.2,6),i(7.2,1.35,3.8,6)]),cypress:i(4.2,1.55,5.2,6),palm:sn(.45,7,.16,2.25,.95,2.25,0,2.1,7,2.4),desert:sn(0,3,0,2.55,.95,2.55,0,3.7,3,2.6)}}const In={pnw:{id:"pnw",name:"Pacific Northwest Evergreen",dayPalette:[2973246,3566407,2511414,4290638,5211220],nightPalette:[1849899,2246196,1519908,2707515,3037250],parkWeights:[["pnwFir",.72],["deciduous",.18],["cypress",.1]],streetWeights:[["pnwFir",.46],["deciduous",.42],["cypress",.12]],coastalPalmProb:0,parkScaleMult:1.22,streetScaleMult:1.06},boreal:{id:"boreal",name:"Boreal & Alpine Conifer",dayPalette:[3234888,3959635,2773055,5011803,6064482],nightPalette:[1914927,2311224,1585192,2837823,3364935],parkWeights:[["pnwFir",.78],["deciduous",.14],["cypress",.08]],streetWeights:[["pnwFir",.42],["deciduous",.48],["cypress",.1]],coastalPalmProb:0,parkScaleMult:1.15,streetScaleMult:1},tropical:{id:"tropical",name:"Tropical & Subtropical Coastal",dayPalette:[5021255,6467407,4033606,7649879,4560723],nightPalette:[2510642,3104058,2049323,3565377,2774583],parkWeights:[["palm",.56],["deciduous",.38],["cypress",.06]],streetWeights:[["palm",.76],["deciduous",.24]],coastalPalmProb:.92,parkScaleMult:1.06,streetScaleMult:1.04},desert:{id:"desert",name:"Arid Desert & Southwest",dayPalette:[8165215,9151081,7046483,9808497,7506779],nightPalette:[3622706,4149305,3096107,4675904,3820084],parkWeights:[["desert",.62],["palm",.24],["cypress",.14]],streetWeights:[["desert",.54],["palm",.46]],coastalPalmProb:.65,parkScaleMult:.94,streetScaleMult:.92},mediterranean:{id:"mediterranean",name:"California & Mediterranean Coast",dayPalette:[6991197,5675346,8173666,4950615,8829544],nightPalette:[2904634,2377266,3366210,2047275,3695430],parkWeights:[["deciduous",.56],["cypress",.26],["palm",.18]],streetWeights:[["deciduous",.78],["cypress",.22]],coastalPalmProb:.85,parkScaleMult:1.04,streetScaleMult:1},eastAsia:{id:"eastAsia",name:"Temperate East Asia",dayPalette:[5806163,7055197,4751688,8041575,5344591],nightPalette:[2641205,3168317,2179629,3629380,2838840],parkWeights:[["deciduous",.54],["cypress",.28],["pnwFir",.18]],streetWeights:[["deciduous",.78],["cypress",.22]],coastalPalmProb:0,parkScaleMult:1.02,streetScaleMult:.96},temperate:{id:"temperate",name:"Temperate Broadleaf",dayPalette:[6070866,7123291,5017671,7912547,5609551],nightPalette:[2773048,3234367,2245679,3695686,2970683],parkWeights:[["deciduous",.72],["pnwFir",.18],["cypress",.1]],streetWeights:[["deciduous",.9],["cypress",.1]],coastalPalmProb:0,parkScaleMult:1.05,streetScaleMult:.98}};function H_(i,t){const e=Math.abs(i);return i>=41.8&&i<=56.5&&t>=-132&&t<=-116?In.pnw:i>=23&&i<=37.5&&t>=-117&&t<=-103.5||i>=14&&i<=32.5&&t>=-16.5&&t<=60||i<=-19.5&&i>=-32&&t>=116&&t<=144?In.desert:e<27.5?In.tropical:i>=32&&i<=41.8&&t>=-124.8&&t<=-117||i>=35&&i<=44&&t>=-9.5&&t<=30||i<=-31&&i>=-38.5&&t>=114&&t<=154||i<=-31.5&&i>=-35&&t>=17.5&&t<=26.5?In.mediterranean:e>=53||i>=37.5&&i<=53&&t>=-116&&t<=-104.5?In.boreal:i>=29&&i<=44.5&&t>=122&&t<=146.5?In.eastAsia:In.temperate}function _h(i,t,e,n=!1){if(n&&i.coastalPalmProb>0&&e<i.coastalPalmProb)return"palm";const s=t==="street"?i.streetWeights:i.parkWeights;let r=0;for(let o=0;o<s.length;o++)if(r+=s[o][1],e<=r)return s[o][0];return s[0][0]}const tl=14,V_=1,W_={motorway:{width:15.2,sidewalk:0,curb:1.6,tier:"highway",crosswalk:!1},trunk:{width:13.4,sidewalk:2.2,curb:1.2,tier:"highway",crosswalk:!0},primary:{width:11.4,sidewalk:3.4,curb:.9,tier:"major",crosswalk:!0},secondary:{width:9.8,sidewalk:3.2,curb:.85,tier:"major",crosswalk:!0},tertiary:{width:8.4,sidewalk:2.8,curb:.8,tier:"major",crosswalk:!0},minor:{width:6.6,sidewalk:2.4,curb:.7,tier:"local",crosswalk:!0},service:{width:4.5,sidewalk:1.4,curb:.5,tier:"local",crosswalk:!1},track:{width:3,sidewalk:0,curb:0,tier:"local",crosswalk:!1},path:{width:2,sidewalk:0,curb:0,tier:"local",crosswalk:!1}},X_=new Set(["motorway","trunk","primary","secondary","tertiary","minor"]);function bo(i,t){const e=Math.sin(i*12.9898+t*78.233)*43758.5453;return e-Math.floor(e)}function q_(i){let t=0;for(let e=0,n=i.length-1;e<i.length;n=e++)t+=(i[n].x-i[e].x)*(i[e].y+i[n].y);return t*.5}function el(i){const t=[];let e=null;for(const n of i){if(n.length<3)continue;const s=q_(n);s!==0&&(s>0||!e?(e={outer:n,holes:[]},t.push(e)):e.holes.push(n))}return t}function Mh(i,t,e=2){if(i.length<4)return i;const n=r=>r.x<=3||r.x>=t-3||r.y<=3||r.y>=t-3;let s=i.slice();s.length>2&&s[0].x===s[s.length-1].x&&s[0].y===s[s.length-1].y&&s.pop();for(let r=0;r<e&&!(s.length>480);r++){const o=[],a=s.length;for(let l=0;l<a;l++){const c=s[l],u=s[(l+1)%a],h=n(c),d=n(u);if(h&&d)o.push(c);else{const f=u.x-c.x,g=u.y-c.y;Math.hypot(f,g)<12?o.push(c):(h?o.push(c):o.push({x:c.x*.75+u.x*.25,y:c.y*.75+u.y*.25}),d||o.push({x:c.x*.25+u.x*.75,y:c.y*.25+u.y*.75}))}}s=o}return s}class We{constructor(t=!1){this.pos=[],this.norm=[],this.uv=t?[]:null}addTri(t,e,n,s,r,o,a,l,c,u,h,d,f=null){this.pos.push(t,e,n,s,r,o,a,l,c),this.norm.push(u,h,d,u,h,d,u,h,d),this.uv&&(f?this.uv.push(...f):this.uv.push(0,0,1,0,1,1))}addQuad(t,e,n,s,r,o,a,l,c,u,h,d,f,g,v,p=null){p?(this.addTri(t,e,n,s,r,o,a,l,c,f,g,v,[p[0],p[1],p[2],p[3],p[4],p[5]]),this.addTri(t,e,n,a,l,c,u,h,d,f,g,v,[p[0],p[1],p[4],p[5],p[6],p[7]])):(this.addTri(t,e,n,s,r,o,a,l,c,f,g,v),this.addTri(t,e,n,a,l,c,u,h,d,f,g,v))}build(){if(this.pos.length===0)return null;const t=new Ce;return t.setAttribute("position",new se(this.pos,3)),t.setAttribute("normal",new se(this.norm,3)),this.uv&&t.setAttribute("uv",new se(this.uv,2)),t.computeBoundingSphere(),t}}class $_{constructor(){this.pos=[],this.norm=[],this.heightRatio=[],this.tint=[]}addWallQuad(t,e,n,s,r,o,a,l,c,u){this.pos.push(t,e,n,s,a,o,s,r,o,t,e,n,t,a,n,s,a,o),this.norm.push(l,0,c,l,0,c,l,0,c,l,0,c,l,0,c,l,0,c),this.heightRatio.push(0,1,0,0,1,1),this.tint.push(u,u,u,u,u,u)}build(){if(this.pos.length===0)return null;const t=new Ce;return t.setAttribute("position",new se(this.pos,3)),t.setAttribute("normal",new se(this.norm,3)),t.setAttribute("aHeightRatio",new se(this.heightRatio,1)),t.setAttribute("aTint",new se(this.tint,1)),t.computeBoundingSphere(),t}}function Rs(i,t,e){const n=[],s=[];for(let o=0;o<t.length;o++){const a=t[o];o>0&&s.push(n.length/2);for(let l=0;l<a.length;l++)n.push(a[l].x,a[l].z)}const r=x_(n,s.length?s:void 0,2);for(let o=0;o<r.length;o+=3){const a=r[o]*2,l=r[o+1]*2,c=r[o+2]*2,u=n[a],h=n[a+1],d=n[l],f=n[l+1],g=n[c],v=n[c+1];(f-h)*(g-u)-(d-u)*(v-h)>=0?i.addTri(u,e,h,d,e,f,g,e,v,0,1,0):i.addTri(u,e,h,g,e,v,d,e,f,0,1,0)}}function ac(i,t,e,n,s,r=10){for(let o=0;o<r;o++){const a=o/r*Math.PI*2,l=(o+1)/r*Math.PI*2;i.addTri(t,s,e,t+Math.cos(l)*n,s,e+Math.sin(l)*n,t+Math.cos(a)*n,s,e+Math.sin(a)*n,0,1,0)}}function yh(i,t=1){if(i.length<3)return i;const e=[i[0]];for(let o=1;o<i.length;o++){const a=e[e.length-1];Math.hypot(i[o].x-a.x,i[o].z-a.z)>.15&&e.push(i[o])}if(e.length<3)return e;const n=e.length>=4&&Math.hypot(e[0].x-e[e.length-1].x,e[0].z-e[e.length-1].z)<1.8;let s=n?e.slice(0,-1):e;const r=n?Math.max(2,t):t;for(let o=0;o<r&&!(s.length>96);o++){const a=[];if(n){const l=s.length;for(let c=0;c<l;c++){const u=s[c],h=s[(c+1)%l];a.push({x:u.x*.75+h.x*.25,z:u.z*.75+h.z*.25}),a.push({x:u.x*.25+h.x*.75,z:u.z*.25+h.z*.75})}}else{a.push(s[0]);for(let l=0;l<s.length-1;l++){const c=s[l],u=s[l+1];if(Math.hypot(u.x-c.x,u.z-c.z)<1.2){l>0&&a.push(c);continue}l>0&&a.push({x:c.x*.78+u.x*.22,z:c.z*.78+u.z*.22}),l<s.length-2&&a.push({x:c.x*.22+u.x*.78,z:c.z*.22+u.z*.78})}a.push(s[s.length-1])}s=a}return n&&s.push(s[0]),s}function Zo(i,t){const e=i.length,n=[];for(let a=0;a<e-1;a++){const l=i[a+1].x-i[a].x,c=i[a+1].z-i[a].z,u=Math.hypot(l,c)||1;n.push({x:-c/u,z:l/u,len:u})}const s=e>=4&&Math.hypot(i[0].x-i[e-1].x,i[0].z-i[e-1].z)<.8,r=new Array(e),o=(a,l)=>{const c=a.x+l.x,u=a.z+l.z,h=Math.hypot(c,u);if(h<.15)return{x:l.x*t,z:l.z*t};const d=c/h,f=u/h,g=d*l.x+f*l.z,v=Math.min(1.38,1/Math.max(.58,g));return{x:d*t*v,z:f*t*v}};for(let a=0;a<e;a++)a===0?r[a]=s?o(n[n.length-1],n[0]):{x:n[0].x*t,z:n[0].z*t}:a===e-1?r[a]=s?r[0]:{x:n[n.length-1].x*t,z:n[n.length-1].z*t}:r[a]=o(n[a-1],n[a]);return{offsets:r,segN:n,isClosed:s}}function un(i,t,e,n,s=!0){if(t.length<2)return;const r=[t[0]];for(let c=1;c<t.length;c++){const u=r[r.length-1];Math.hypot(t[c].x-u.x,t[c].z-u.z)>.12&&r.push(t[c])}if(r.length<2)return;const o=e*.5,{offsets:a,isClosed:l}=Zo(r,o);for(let c=0;c<r.length-1;c++){const u=r[c],h=r[c+1],d=a[c],f=a[c+1];i.addQuad(u.x+d.x,n,u.z+d.z,h.x+f.x,n,h.z+f.z,h.x-f.x,n,h.z-f.z,u.x-d.x,n,u.z-d.z,0,1,0)}if(s&&!l){ac(i,r[0].x,r[0].z,o,n,8);const c=r[r.length-1];ac(i,c.x,c.z,o,n,8)}}function Eo(i,t,e,n){if(t.length<2)return;const s=[t[0]];for(let c=1;c<t.length;c++){const u=s[s.length-1];Math.hypot(t[c].x-u.x,t[c].z-u.z)>.12&&s.push(t[c])}if(s.length<2)return;const r=e*.5,{offsets:o,segN:a}=Zo(s,r);let l=0;for(let c=0;c<s.length-1;c++){const u=s[c],h=s[c+1],d=o[c],f=o[c+1],g=l/18,v=(l+a[c].len)/18;l+=a[c].len,i.addQuad(u.x+d.x,n,u.z+d.z,h.x+f.x,n,h.z+f.z,h.x-f.x,n,h.z-f.z,u.x-d.x,n,u.z-d.z,0,1,0,[0,g,0,v,1,v,1,g])}}function Y_(i,t,e,n){if(t.length<2)return;const s=[t[0]];for(let h=1;h<t.length;h++){const d=s[s.length-1];Math.hypot(t[h].x-d.x,t[h].z-d.z)>.12&&s.push(t[h])}if(s.length<2)return;const r=e*.5+.08,o=r+.5,a=n+.24,l=Math.max(.05,n-.12),{offsets:c}=Zo(s,r),{offsets:u}=Zo(s,o);for(let h=0;h<s.length-1;h++){const d=s[h],f=s[h+1];i.addQuad(d.x+u[h].x,a,d.z+u[h].z,f.x+u[h+1].x,a,f.z+u[h+1].z,f.x+c[h+1].x,a,f.z+c[h+1].z,d.x+c[h].x,a,d.z+c[h].z,0,1,0),i.addQuad(d.x-c[h].x,a,d.z-c[h].z,f.x-c[h+1].x,a,f.z-c[h+1].z,f.x-u[h+1].x,a,f.z-u[h+1].z,d.x-u[h].x,a,d.z-u[h].z,0,1,0);const g=f.x-d.x,v=f.z-d.z,p=Math.hypot(g,v)||1,m=-v/p,y=g/p;i.addQuad(d.x+u[h].x,l,d.z+u[h].z,d.x+u[h].x,a,d.z+u[h].z,f.x+u[h+1].x,a,f.z+u[h+1].z,f.x+u[h+1].x,l,f.z+u[h+1].z,m,0,y),i.addQuad(f.x-u[h+1].x,l,f.z-u[h+1].z,f.x-u[h+1].x,a,f.z-u[h+1].z,d.x-u[h].x,a,d.z-u[h].z,d.x-u[h].x,l,d.z-u[h].z,-m,0,-y)}}function Z_(i,t,e,n,s,r,o,a,l){const c=-s,u=n,h=r*.8,d=r>=9.2?6:4,f=h/d*.54,g=2.6,v=t+n*o,p=e+s*o,m=(E,T,P,S)=>{const _=E-c*P-n*S,L=T-u*P-s*S,z=E+c*P-n*S,U=T+u*P-s*S,k=E+c*P+n*S,V=T+u*P+s*S,H=E-c*P+n*S,K=T-u*P+s*S;i.addQuad(_,l,L,z,l,U,k,l,V,H,l,K,0,1,0)};for(let E=0;E<d;E++){const P=((E+.5)/d-.5)*h;m(v+c*P,p+u*P,f*.5,g*.5)}const y=-r*.22,M=o+g*.5+1.15,x=t+n*M+c*y,D=e+s*M+u*y;if(m(x,D,r*.21,.26),r>=8.2&&a>=M+7.2){const E=M+4.4,T=t+n*E+c*y,P=e+s*E+u*y;m(T+n*.55,P+s*.55,.22,1.05);const S=T-n*1.55,_=P-s*1.55,L=T-n*.35,z=P-s*.35,U=.68;i.addTri(S,l,_,L+c*U,l,z+u*U,L-c*U,l,z-u*U,0,1,0)}}function j_(){const i=[],t=(a,l,c,u,h=0,d=0)=>{const f=a.index?a.toNonIndexed():a,g=new ye().compose(new I(l,c,u),new os().setFromEuler(new An(h,0,d)),new I(1,1,1));f.applyMatrix4(g),f.computeVertexNormals(),i.push(f)};t(new bn(.08,.14,5.8,6),0,2.9,0),t(new bn(.22,.26,.45,6),0,.22,0),t(new bn(.06,.08,2.4,6),1.15,5.65,0,0,Math.PI/2),t(new Di(.65,.18,.32),2.15,5.56,0);let e=0;for(const a of i)e+=a.getAttribute("position").count;const n=new Float32Array(e*3),s=new Float32Array(e*3);let r=0;for(const a of i)n.set(a.getAttribute("position").array,r*3),s.set(a.getAttribute("normal").array,r*3),r+=a.getAttribute("position").count,a.dispose();const o=new Ce;return o.setAttribute("position",new Fe(n,3)),o.setAttribute("normal",new Fe(s,3)),o.computeBoundingSphere(),o}function J_(i,t,e,n,s,r,o,a){const l=e-i,c=n-t,u=o-s,h=a-r,d=l*h-c*u;if(Math.abs(d)<1e-4)return null;const f=s-i,g=r-t,v=(f*h-g*u)/d,p=(f*c-g*l)/d;return v<.01||v>.99||p<.01||p>.99?null:{x:i+v*l,z:t+v*c,t:v,u:p}}class K_{constructor(t,e,n,s){this.scene=t,this.projection=e,this.theme=n,this.onStatus=s||(()=>{}),this.group=new Ee,this.scene.add(this.group),this.tileTemplate="https://tiles.openfreemap.org/planet/latest/{z}/{x}/{y}.pbf",this.tiles=new Map,this.pendingBuilds=[],this.lastCenterKey=null,this.offlineOnly=!1,this.satelliteMode=!1,this._cachedRoads=[],this._cachedLabels=[],this._roadsDirty=!0,this._createSharedMaterials(n),this._createGroundPlane(n),this._fetchTileJson()}async _fetchTileJson(){var t;try{const e=new AbortController,n=setTimeout(()=>e.abort(),3e3),s=await fetch("https://tiles.openfreemap.org/planet/latest",{signal:e.signal});if(clearTimeout(n),s.ok){const r=await s.json();(t=r==null?void 0:r.tiles)!=null&&t[0]&&(this.tileTemplate=r.tiles[0])}}catch{}}_createSharedMaterials(t){this.buildingWallMat=Xv(t),this.buildingRoofMat=qv(t),this.buildingEdgeMat=jv(t),this.treeCanopyMat=$v(t),this.waterMat=Yv(t),this.parkMat=Zv(t),this.roadTextures=uh(t);const e=N_(),n=O_(),s=B_(),r=z_(),o=k_(),a=G_(),l=new Hn(1,1);l.rotateX(-Math.PI/2),this.sharedTreeGeos={decTrunk:e.trunk,decCanopy:e.canopy,firTrunk:n.trunk,firCanopy:n.canopy,conTrunk:s.trunk,conCanopy:s.canopy,palmTrunk:r.trunk,palmCanopy:r.canopy,desertTrunk:o.trunk,desertCanopy:o.canopy,lod1:a,shadow:l,streetLamp:j_()};const c=document.createElement("canvas");c.width=64,c.height=64;const u=c.getContext("2d"),h=u.createRadialGradient(32,32,3,32,32,30);h.addColorStop(0,"rgba(15, 25, 20, 0.28)"),h.addColorStop(.55,"rgba(15, 25, 20, 0.12)"),h.addColorStop(1,"rgba(15, 25, 20, 0)"),u.fillStyle=h,u.fillRect(0,0,64,64);const d=document.createElement("canvas");d.width=128,d.height=128;const f=d.getContext("2d"),g=f.createRadialGradient(64,64,4,64,64,60);g.addColorStop(0,"rgba(255, 208, 122, 0.58)"),g.addColorStop(.45,"rgba(255, 184, 86, 0.24)"),g.addColorStop(1,"rgba(255, 160, 60, 0)"),f.fillStyle=g,f.fillRect(0,0,128,128),this.materials={ground:new he({color:t.groundColor,depthWrite:!1}),water:this.waterMat,waterShore:new he({color:new Rt(t.waterDeep).lerp(new Rt(t.waterShallow),.42),depthWrite:!1}),seawall:new he({color:t.isDark?3490132:14210508,depthWrite:!1}),park:this.parkMat,parkPath:new he({color:t.parkPathColor,depthWrite:!1}),treeTrunk:new Wa({color:t.treeTrunk}),treeCanopy:this.treeCanopyMat,treeShadow:new he({map:new Zi(c),transparent:!0,depthWrite:!1}),streetLamp:new Wa({color:t.isDark?6452108:7173762}),nightLampPool:new he({map:new Zi(d),transparent:!0,depthWrite:!1,blending:ll,visible:!!t.isDark}),sidewalk:new he({color:t.sidewalkColor,depthWrite:!1}),curb:new he({color:t.curbColor,depthWrite:!1}),roadLocal:new he({map:this.roadTextures.local}),roadMajor:new he({map:this.roadTextures.major}),roadHighway:new he({map:this.roadTextures.highway}),roadOneway:new he({map:this.roadTextures.oneway}),roadRamp:new he({map:this.roadTextures.ramp}),roadJunction:new he({color:t.roadJunctionAsphalt}),crosswalk:new he({color:t.crosswalkColor,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),bridgeParapet:new Wa({color:t.isDark?6056576:14277856}),bridgeShadow:new he({color:t.isDark?330002:1977406,transparent:!0,opacity:t.isDark?.44:.22,depthWrite:!1}),buildingWall:this.buildingWallMat,buildingRoof:this.buildingRoofMat,buildingEdge:this.buildingEdgeMat,buildingShadow:new he({color:t.isDark?330002:2504783,transparent:!0,opacity:t.isDark?.3:.145,depthWrite:!1,stencilWrite:!0,stencilRef:1,stencilFunc:Ef,stencilZPass:bf})}}_createGroundPlane(t){const e=new Hn(24e3,24e3);e.rotateX(-Math.PI/2),this.groundMesh=new Jt(e,this.materials.ground),this.groundMesh.position.y=-.25,this.groundMesh.renderOrder=-100,this.groundMesh.name="ground",this.scene.add(this.groundMesh)}setSatelliteMode(t){this.satelliteMode=!!t,this.groundMesh.visible=!this.satelliteMode,this.materials.water.visible=!this.satelliteMode,this.materials.waterShore.visible=!this.satelliteMode,this.materials.seawall.visible=!this.satelliteMode,this.materials.park.visible=!this.satelliteMode,this.materials.parkPath.visible=!this.satelliteMode,this.materials.treeShadow.visible=!this.satelliteMode,this.materials.sidewalk.visible=!this.satelliteMode,this.materials.curb.visible=!this.satelliteMode,this.materials.roadLocal.visible=!this.satelliteMode,this.materials.roadMajor.visible=!this.satelliteMode,this.materials.roadHighway.visible=!this.satelliteMode,this.materials.roadOneway.visible=!this.satelliteMode,this.materials.roadRamp.visible=!this.satelliteMode,this.materials.roadJunction.visible=!this.satelliteMode,this.materials.crosswalk.visible=!this.satelliteMode,this.materials.bridgeParapet.visible=!this.satelliteMode,this.materials.bridgeShadow.visible=!this.satelliteMode,this.materials.buildingShadow.visible=!this.satelliteMode,this.materials.buildingEdge.visible=!this.satelliteMode,this.materials.nightLampPool.visible=!this.satelliteMode&&!!this.theme.isDark;const e=this.satelliteMode?.3:1;this.buildingWallMat.transparent=this.satelliteMode,this.buildingWallMat.depthWrite=!this.satelliteMode,this.buildingWallMat.uniforms.uOpacity.value=e,this.buildingRoofMat.transparent=this.satelliteMode,this.buildingRoofMat.depthWrite=!this.satelliteMode,this.buildingRoofMat.uniforms.uOpacity.value=e,this.buildingWallMat.needsUpdate=!0,this.buildingRoofMat.needsUpdate=!0}applyTheme(t){this.theme=t,this.materials.ground.color.setHex(t.groundColor),this.materials.waterShore.color.setHex(t.waterDeep).lerp(new Rt(t.waterShallow),.42),this.materials.seawall.color.setHex(t.isDark?3490132:14210508),this.parkMat.uniforms.uParkColor.value.setHex(t.parkColor),this.parkMat.uniforms.uFogColor.value.setHex(t.fogColor),this.parkMat.uniforms.uFogNear.value=t.fogNear,this.parkMat.uniforms.uFogFar.value=t.fogFar,this.materials.parkPath.color.setHex(t.parkPathColor),this.materials.treeTrunk.color.setHex(t.treeTrunk),this.materials.streetLamp.color.setHex(t.isDark?6452108:7173762),this.materials.nightLampPool.visible=!this.satelliteMode&&!!t.isDark,this.materials.sidewalk.color.setHex(t.sidewalkColor),this.materials.curb.color.setHex(t.curbColor),this.materials.roadJunction.color.setHex(t.roadJunctionAsphalt),this.materials.crosswalk.color.setHex(t.crosswalkColor),this.materials.bridgeParapet.color.setHex(t.isDark?6056576:14277856),this.materials.bridgeShadow.color.setHex(t.isDark?330002:1977406),this.materials.bridgeShadow.opacity=t.isDark?.44:.22,this.buildingEdgeMat.uniforms.uEdgeColor.value.setHex(t.buildingEdge),this.buildingEdgeMat.uniforms.uFogColor.value.setHex(t.fogColor),this.buildingEdgeMat.uniforms.uFogNear.value=t.fogNear,this.buildingEdgeMat.uniforms.uFogFar.value=t.fogFar,this.materials.buildingShadow.color.setHex(t.isDark?330002:2504783),this.materials.buildingShadow.opacity=t.isDark?.3:.145,this.roadTextures&&(this.roadTextures.highway.dispose(),this.roadTextures.oneway.dispose(),this.roadTextures.ramp.dispose(),this.roadTextures.major.dispose(),this.roadTextures.local.dispose()),this.roadTextures=uh(t),this.materials.roadHighway.map=this.roadTextures.highway,this.materials.roadOneway.map=this.roadTextures.oneway,this.materials.roadRamp.map=this.roadTextures.ramp,this.materials.roadMajor.map=this.roadTextures.major,this.materials.roadLocal.map=this.roadTextures.local,this.materials.roadHighway.needsUpdate=!0,this.materials.roadOneway.needsUpdate=!0,this.materials.roadRamp.needsUpdate=!0,this.materials.roadMajor.needsUpdate=!0,this.materials.roadLocal.needsUpdate=!0;const e=this.buildingWallMat.uniforms;e.uBaseColor.value.setHex(t.buildingBase),e.uTopColor.value.setHex(t.buildingTop),e.uSkyColor.value.setHex(t.skyTop),e.uSunDir.value.set(...t.sunPos).normalize(),e.uFogColor.value.setHex(t.fogColor),e.uFogNear.value=t.fogNear,e.uFogFar.value=t.fogFar,e.uIsDark.value=t.isDark?1:0;const n=this.buildingRoofMat.uniforms;n.uRoofColor.value.setHex(t.buildingRoof),n.uFogColor.value.setHex(t.fogColor),n.uFogNear.value=t.fogNear,n.uFogFar.value=t.fogFar,n.uIsDark.value=t.isDark?1:0;const s=this.treeCanopyMat.uniforms;s.uHighlight.value.setHex(t.treeHighlight),s.uShadowTint.value.setHex(t.treeShadowTint),s.uSunDir.value.set(...t.sunPos).normalize(),s.uFogColor.value.setHex(t.fogColor),s.uFogNear.value=t.fogNear,s.uFogFar.value=t.fogFar;for(const o of this.tiles.values()){if(!o.treeInsts)continue;const l=(o.biome?t.isDark?o.biome.nightPalette:o.biome.dayPalette:t.treePalette).map(c=>new Rt(c));for(const c of o.treeInsts){for(let u=0;u<c.count;u++)c.setColorAt(u,l[u%l.length]);c.instanceColor&&(c.instanceColor.needsUpdate=!0)}}const r=this.waterMat.uniforms;r.uDeep.value.setHex(t.waterDeep),r.uShallow.value.setHex(t.waterShallow),r.uReflect.value.setHex(t.waterSkyReflect),r.uSunDir.value.set(...t.sunPos).normalize(),r.uFogColor.value.setHex(t.fogColor),r.uFogNear.value=t.fogNear,r.uFogFar.value=t.fogFar}setFogRange(t,e){this.parkMat.uniforms.uFogNear.value=t,this.parkMat.uniforms.uFogFar.value=e,this.buildingEdgeMat.uniforms.uFogNear.value=t,this.buildingEdgeMat.uniforms.uFogFar.value=e,this.buildingWallMat.uniforms.uFogNear.value=t,this.buildingWallMat.uniforms.uFogFar.value=e,this.buildingRoofMat.uniforms.uFogNear.value=t,this.buildingRoofMat.uniforms.uFogFar.value=e,this.treeCanopyMat.uniforms.uFogNear.value=t,this.treeCanopyMat.uniforms.uFogFar.value=e,this.waterMat.uniforms.uFogNear.value=t,this.waterMat.uniforms.uFogFar.value=e}update(t){this.waterMat.uniforms.uTime.value=t}_tileEdgeDist(t,e,n){const s=Math.max((t.minX??0)-e,0,e-(t.maxX??0)),r=Math.max((t.minZ??0)-n,0,n-(t.maxZ??0));return Math.hypot(s,r)}_updateTileLods(t,e,n){const s=n<440,r=n<420,o=n<560,a=n<720,l=n<750,c=n<750,u=n<1050,h=n<1350,d=n<1750;for(const f of this.tiles.values()){if(!f.group)continue;const g=this._tileEdgeDist(f,t,e),v=s&&g<420,p=!v&&u&&g<1350,m=r&&g<380,y=o&&g<820,M=c&&g<1200,x=a&&g<1150,D=d&&g<2800,E=l&&g<1200,T=h&&g<2100;f.treeLod0Group&&(f.treeLod0Group.visible=v),f.treeLod1Group&&(f.treeLod1Group.visible=p),f.microGroup&&(f.microGroup.visible=m),f.localRoadGroup&&(f.localRoadGroup.visible=y),f.shoreDetailGroup&&(f.shoreDetailGroup.visible=M),f.junctionGroup&&(f.junctionGroup.visible=x),f.arterialGroup&&(f.arterialGroup.visible=D),f.buildingWallMesh&&(f.buildingWallMesh.visible=E),f.buildingRoofMesh&&(f.buildingRoofMesh.visible=T)}}updateAround(t,e,n,s,r=100,o=n,a=s){if(this.groundMesh.position.x=n,this.groundMesh.position.z=s,this.pendingBuilds.length>0){const d=this.pendingBuilds.shift();if(this.tiles.has(d.key)){const f=this._tileEdgeDist(d.entry,o,a),g=!this.offlineOnly&&(r>560||f>640),v=new hh(new ph(d.buf));this._buildTileGeometry(v,d.entry,{macroOnly:g}),g?(d.entry.rawBuf=d.buf,d.entry.detailBuilt=!1):(d.entry.rawBuf=null,d.entry.detailBuilt=!0),this._roadsDirty=!0,this.onStatus({loadedTiles:this._countLoadedTiles()})}}else if(r<500){let d=null,f=520;for(const g of this.tiles.values()){if(g.detailBuilt||!g.rawBuf||!g.group)continue;const v=this._tileEdgeDist(g,o,a);v<f&&(f=v,d=g)}if(d){const g=d.rawBuf;this._disposeTileGroup(d),d.treeInsts=[];const v=new hh(new ph(g));this._buildTileGeometry(v,d,{macroOnly:!1}),d.rawBuf=null,d.detailBuilt=!0,this._roadsDirty=!0}}this._updateTileLods(o,a,r);const l=!this.offlineOnly&&r>620?2:V_,c=xd(t,e,tl),u=`${c.z}/${c.x}/${c.y}/r${l}`;if(u===this.lastCenterKey)return;this.lastCenterKey=u;const h=[];for(let d=-l;d<=l;d++)for(let f=-l;f<=l;f++){const g=d*d+f*f;l===2&&g>5||h.push([d,f,g])}h.sort((d,f)=>d[2]-f[2]);for(const[d,f]of h){const g=c.x+d,v=c.y+f,p=`${tl}/${g}/${v}`;this.tiles.has(p)||this._loadTile(tl,g,v,p)}for(const[d,f]of this.tiles.entries())Math.max(Math.abs(f.tx-c.x),Math.abs(f.ty-c.y))>l+1&&(this._disposeTile(f),this.tiles.delete(d),this._roadsDirty=!0)}reset(){for(const t of this.tiles.values())this._disposeTile(t);this.tiles.clear(),this.pendingBuilds=[],this.lastCenterKey=null,this._cachedRoads=[],this._cachedLabels=[],this._roadsDirty=!0}_disposeTileGroup(t){t.group&&(this.group.remove(t.group),t.group.traverse(e=>{e.geometry&&!e.userData.sharedGeo&&e.geometry.dispose()}),t.group=null)}_disposeTile(t){t.abortController&&t.abortController.abort(),t.rawBuf=null,this._disposeTileGroup(t)}getMinimapRoads(){if(this._roadsDirty){const t=[],e=[];for(const n of this.tiles.values()){if(n.roads)for(const s of n.roads)t.push(s);if(n.labels)for(const s of n.labels)e.push(s)}this._cachedRoads=t,this._cachedLabels=e,this._roadsDirty=!1}return this._cachedRoads}getStreetLabels(){return this._roadsDirty&&this.getMinimapRoads(),this._cachedLabels||[]}async _loadTile(t,e,n,s){const r=new AbortController,o=Is(e,n,t,0,0,1),a=Is(e,n,t,1,1,1),l=this.projection.latLonToXZ(o.lat,o.lon),c=this.projection.latLonToXZ(a.lat,a.lon),u=Math.min(l.x,c.x),h=Math.max(l.x,c.x),d=Math.min(l.z,c.z),f=Math.max(l.z,c.z),g={tx:e,ty:n,z:t,minX:u,maxX:h,minZ:d,maxZ:f,centerX:(u+h)*.5,centerZ:(d+f)*.5,group:null,roads:[],labels:[],treeInsts:[],detailBuilt:!1,rawBuf:null,abortController:r};this.tiles.set(s,g);const v=t===14&&(e>=2620&&e<=2622&&n>=6330&&n<=6332||e===2624&&n===5713),p=`./offline/tiles/${t}/${e}/${n}.pbf`,m=this.tileTemplate.replace("{z}",String(t)).replace("{x}",String(e)).replace("{y}",String(n)),y=async(M,x)=>{const D=setTimeout(()=>r.abort(),x);try{const E=await fetch(M,{signal:r.signal});return clearTimeout(D),E.ok?await E.arrayBuffer():null}catch{return clearTimeout(D),null}};try{let M=null;if(this.offlineOnly||(M=await y(m,3500),!M&&v&&(this.offlineOnly=!0)),!M&&v){const x=await fetch(p);x.ok&&(M=await x.arrayBuffer())}if(!M||!this.tiles.has(s))return;this.pendingBuilds.push({key:s,buf:M,entry:g})}catch{}}_countLoadedTiles(){let t=0;for(const e of this.tiles.values())e.group&&t++;return t}_buildTileGeometry(t,e,{macroOnly:n=!1}={}){const{tx:s,ty:r,z:o}=e,a=new Ee,l=new We,c=new We,u=new We,h=new We,d=new We,f=new We,g=new We,v=new We(!0),p=new We(!0),m=new We(!0),y=new We(!0),M=new We(!0),x=new We,D=new We,E=new We,T=new We,P=new $_,S=new We,_=new We,L=[],z=(j,J)=>{const{lat:R,lon:N}=Is(s,r,o,j.x,j.y,J);return this.projection.latLonToXZ(R,N)},U=[],k=t.layers.water,V=n?1:2;if(k)for(let j=0;j<k.length;j++){const J=k.feature(j);if(J.type===3)for(const R of el(J.loadGeometry())){const N=Mh(R.outer,J.extent,V),F=R.holes.map(q=>Mh(q,J.extent,V)),G=[N,...F].map(q=>q.map(Z=>z(Z,J.extent)));if(Rs(l,G,-.14),!n){const q=at=>at.x<=4||at.x>=J.extent-4||at.y<=4||at.y>=J.extent-4,Z=[];for(let at=0;at<N.length;at++){const it=N[at];if(q(it))Z.length>=2&&(un(c,Z,5.5,-.11),un(u,Z,1.9,-.045)),Z.length=0;else{const yt=z(it,J.extent);Z.push(yt),at%3===0&&U.length<180&&U.push(yt)}}Z.length>=2&&(un(c,Z,5.5,-.11),un(u,Z,1.9,-.045))}}}const H=(j,J,R=145)=>{const N=R*R;for(let F=0;F<U.length;F++){const G=U[F].x-j,q=U[F].z-J;if(G*G+q*q<N)return!0}return!1},K=t.layers.waterway;if(K)for(let j=0;j<K.length;j++){const J=K.feature(j);if(J.type===2)for(const R of J.loadGeometry())un(l,R.map(N=>z(N,J.extent)),6.5,-.12)}const Y=Is(s,r,o,.5,.5,1),ut=H_(Y.lat,Y.lon);e.biome=ut;const pt=[],bt=220,Xt=(j,J,R)=>{let N=!1;for(let F=0,G=R.length-1;F<R.length;G=F++){const q=R[F].x,Z=R[F].z,at=R[G].x,it=R[G].z;Z>J!=it>J&&j<(at-q)*(J-Z)/(it-Z+1e-9)+q&&(N=!N)}return N},ae=(j,J)=>{if(j)for(let R=0;R<j.length;R++){const N=j.feature(R);if(N.type===3&&!(J&&!J.has(N.properties.class)))for(const F of el(N.loadGeometry())){const G=[F.outer,...F.holes].map(q=>q.map(Z=>z(Z,N.extent)));if(Rs(h,G,.02),!n&&pt.length<bt&&G[0].length>=3){const q=G[0];let Z=1/0,at=-1/0,it=1/0,yt=-1/0;for(const Yt of q)Yt.x<Z&&(Z=Yt.x),Yt.x>at&&(at=Yt.x),Yt.z<it&&(it=Yt.z),Yt.z>yt&&(yt=Yt.z);const St=at-Z,fe=yt-it;if(Math.min(St,fe)>10){const Yt=St*fe,Vt=Math.min(24,Math.max(5,Math.floor(Yt/185)));let de=0;for(let qt=0;qt<Vt*10&&de<Vt&&pt.length<bt;qt++){const zt=bo(Z+qt*19.3,it+qt*37.1),Nt=bo(it+qt*23.7,Z+qt*41.9),Qt=Z+(.05+zt*.9)*St,Zt=it+(.05+Nt*.9)*fe;if(!Xt(Qt,Zt,q))continue;let we=!1;for(const pe of pt)if(Math.hypot(pe.x-Qt,pe.z-Zt)<6){we=!0;break}if(we)continue;const ve=H(Qt,Zt,130),Wt=_h(ut,"park",Nt,ve),ue=Wt==="palm"?.92+zt*.32:.96+zt*.56;pt.push({x:Qt,z:Zt,scale:ue*ut.parkScaleMult,seed:Nt,species:Wt}),de++}}}}}};ae(t.layers.park,null),ae(t.layers.landcover,new Set(["grass","wood","wetland"])),ae(t.layers.landuse,new Set(["park","cemetery","stadium","pitch","playground"]));const et=t.layers.transportation,mt=[],Tt=new Map,dt=(j,J,R,N,F,G,q,Z)=>{if(F<5.5)return;const at=`${Math.round(j/4.5)},${Math.round(J/4.5)}`;let it=Tt.get(at);it?(G>it.maxWidth&&(it.maxWidth=G),q>it.y&&(it.y=q)):(it={x:j,z:J,maxWidth:G,y:q,arms:[]},Tt.set(at,it)),it.arms.push({dx:R,dz:N,width:G,len:F,crosswalk:Z})},Ut=[],re=[];let Ot=0;if(et)for(let j=0;j<et.length;j++){const J=et.feature(j);if(J.type!==2)continue;const R=J.properties.class,N=W_[R];if(!N||J.properties.brunnel==="tunnel"||n&&N.tier==="local")continue;const F=Number(J.properties.layer)||0,G=J.properties.brunnel==="bridge"||F>=1,q=J.properties.ramp===1,Z=J.properties.oneway===1||J.properties.oneway===-1||q,at=J.properties.foot==="no",it=G?F>=2?.26:.16:0;for(const yt of J.loadGeometry()){if(yt.length<2)continue;const St=yt.map(Nt=>z(Nt,J.extent)),fe=Ot++;if(R==="path"||R==="track"){if(G||n)continue;let Nt=0;for(let Qt=0;Qt<St.length-1;Qt++)Nt+=Math.hypot(St[Qt+1].x-St[Qt].x,St[Qt+1].z-St[Qt].z);Nt>=10&&un(d,yh(St,1),N.width,.032);continue}let ne=!1;if(!n&&Z&&St.length>=3){let Nt=0,Qt=0;for(let Zt=0;Zt<St.length-1;Zt++){const we=St[Zt+1].x-St[Zt].x,ve=St[Zt+1].z-St[Zt].z,Wt=Math.hypot(we,ve);if(Qt+=Wt,Zt>0&&Wt>.5){const ue=St[Zt].x-St[Zt-1].x,pe=St[Zt].z-St[Zt-1].z,be=Math.hypot(ue,pe);if(be>.5){const Cn=Math.max(-1,Math.min(1,(we*ue+ve*pe)/(Wt*be)));Nt+=Math.acos(Cn)}}}Nt>.62&&Qt<160&&(ne=!0)}const Yt=!n&&St.length>=3?yh(St,q||Z?2:1):St;let Vt=N.width;q?Vt=R==="motorway"?7.2:6.6:Z&&(R==="motorway"?Vt=12.6:R==="trunk"?Vt=10.2:R==="primary"?Vt=8.4:R==="secondary"?Vt=7.6:R==="tertiary"&&(Vt=6.8));const de=!n&&!G&&!q&&!at&&!ne&&R!=="motorway"&&N.sidewalk>0;mt.push({pts:Yt,tier:N.tier}),!n&&!G&&!q&&!at&&!ne&&Vt>=8.2&&R!=="motorway"&&re.push({pts:Yt,width:Vt,polyId:fe});let qt=.09+it;if(N.tier==="highway"&&!q)qt=.21+it,de&&un(f,Yt,Vt+N.sidewalk*2,.04+it),n||un(g,Yt,Vt+N.curb,.17+it),Eo(Z?y:m,Yt,Vt,qt);else if(q)qt=.165+it,n||un(g,Yt,Vt+.9,.13+it),Eo(M,Yt,Vt,qt);else if(N.tier==="major"){qt=.15+it,de&&un(f,Yt,Vt+N.sidewalk*2,.04+it),n||un(g,Yt,Vt+N.curb,.11+it);const Nt=Z?Vt>=9.6?y:M:p;Eo(Nt,Yt,Vt,qt)}else qt=.09+it,de&&un(f,Yt,Vt+N.sidewalk*2,.036+it),N.curb>0&&un(g,Yt,Vt+N.curb,.065+it),Eo(v,Yt,Vt,qt);!n&&G&&R!=="service"&&(un(D,Yt,Vt+3.4,.228,!1),Y_(x,Yt,Vt,qt));const zt=N.crosswalk&&!q&&!at&&!ne;if(!n&&!G&&!q&&R!=="motorway"&&R!=="service")for(let Nt=0;Nt<St.length-1;Nt++){const Qt=St[Nt],Zt=St[Nt+1],we=Zt.x-Qt.x,ve=Zt.z-Qt.z,Wt=Math.hypot(we,ve);if(Wt<3)continue;const ue=we/Wt,pe=ve/Wt;dt(Qt.x,Qt.z,ue,pe,Wt,Vt,qt,zt),dt(Zt.x,Zt.z,-ue,-pe,Wt,Vt,qt,zt),Ut.push({ax:Qt.x,az:Qt.z,bx:Zt.x,bz:Zt.z,ux:ue,uz:pe,len:Wt,width:Vt,y:qt,crosswalk:zt,polyId:fe})}}}e.roads=mt;const le=48,ot=new Map;for(let j=0;j<Ut.length;j++){const J=Ut[j],R=Math.floor(Math.min(J.ax,J.bx)/le),N=Math.floor(Math.max(J.ax,J.bx)/le),F=Math.floor(Math.min(J.az,J.bz)/le),G=Math.floor(Math.max(J.az,J.bz)/le);for(let q=R;q<=N;q++)for(let Z=F;Z<=G;Z++){const at=`${q},${Z}`;let it=ot.get(at);it||(it=[],ot.set(at,it)),it.push(j)}}const st=new Set;for(const j of ot.values())for(let J=0;J<j.length;J++){const R=j[J],N=Ut[R];for(let F=J+1;F<j.length;F++){const G=j[F],q=Ut[G];if(N.polyId===q.polyId)continue;const Z=R<G?R*65536+G:G*65536+R;if(st.has(Z)||(st.add(Z),Math.abs(N.ux*q.uz-N.uz*q.ux)<.36))continue;const it=J_(N.ax,N.az,N.bx,N.bz,q.ax,q.az,q.bx,q.bz);if(!it)continue;const yt=Math.max(N.y,q.y),St=(1-it.t)*N.len,fe=it.t*N.len,ne=(1-it.u)*q.len,Yt=it.u*q.len;dt(it.x,it.z,N.ux,N.uz,St,N.width,yt,N.crosswalk),dt(it.x,it.z,-N.ux,-N.uz,fe,N.width,yt,N.crosswalk),dt(it.x,it.z,q.ux,q.uz,ne,q.width,yt,q.crosswalk),dt(it.x,it.z,-q.ux,-q.uz,Yt,q.width,yt,q.crosswalk)}}const C=[],Dt=[];for(const j of Tt.values()){if(j.arms.length<3)continue;const J=j.maxWidth*.6;ac(E,j.x,j.z,J,j.y+.016,14),j.maxWidth>=8.4&&Dt.length<80&&Dt.push({x:j.x,z:j.z,y:j.y+.025,radius:j.maxWidth*2.5});const R=[];for(const N of j.arms){if(!N.crosswalk||N.len<J+4)continue;const F=Math.atan2(N.dz,N.dx);let G=!1;for(const q of R){let Z=Math.abs(F-q);if(Z>Math.PI&&(Z=Math.PI*2-Z),Z<.58){G=!0;break}}if(!G&&(R.push(F),Z_(T,j.x,j.z,N.dx,N.dz,N.width,J+1.5,N.len,j.y+.032),j.maxWidth>=9&&R.length<=2&&C.length<110)){const q=-N.dz,Z=N.dx,at=j.x+N.dx*(J+1.1)-q*(N.width*.5+1.15),it=j.z+N.dz*(J+1.1)-Z*(N.width*.5+1.15),yt=Math.atan2(-(j.z-it),j.x-at);C.push({x:at,z:it,rotY:yt})}}}const ct=[],Et=t.layers.building;if(Et)for(let j=0;j<Et.length;j++){const J=Et.feature(j);if(!(J.type!==3||J.properties.hide_3d))for(const R of el(J.loadGeometry())){const N=[R.outer,...R.holes].map(zt=>zt.map(Nt=>z(Nt,J.extent))),F=N[0];if(F.length<3)continue;let G=1/0,q=-1/0,Z=1/0,at=-1/0;for(const zt of F)zt.x<G&&(G=zt.x),zt.x>q&&(q=zt.x),zt.z<Z&&(Z=zt.z),zt.z>at&&(at=zt.z);ct.push([G-1.5,q+1.5,Z-1.5,at+1.5]);const it=bo(F[0].x,F[0].z),yt=Number(J.properties.render_min_height)||0,St=Number(J.properties.render_height),fe=St>1?Math.min(4.2+Math.log1p(St)*4.4,24):5.2+it*4.8,ne=Math.max(yt+3,fe);if(n){Rs(S,N,ne);continue}const Yt=Math.min(ne*.5,11.5),Vt=-.78*Yt,de=-.52*Yt,qt=.172;for(let zt=0;zt<N.length;zt++){const Nt=N[zt];let Qt=0;for(let ve=0;ve<Nt.length;ve++){const Wt=Nt[ve],ue=Nt[(ve+1)%Nt.length];Qt+=Wt.x*ue.z-ue.x*Wt.z}const Zt=zt===0,we=Zt&&Qt<0||!Zt&&Qt>0;for(let ve=0;ve<Nt.length;ve++){const Wt=Nt[ve],ue=Nt[(ve+1)%Nt.length],pe=we?ue:Wt,be=we?Wt:ue,Cn=be.x-pe.x,_n=be.z-pe.z,gi=Math.hypot(Cn,_n);if(gi<.25)continue;const b=_n/gi,O=-Cn/gi;if(P.addWallQuad(pe.x,yt,pe.z,be.x,yt,be.z,ne,b,O,it),Zt){yt<1&&b*Vt+O*de>.01&&_.addQuad(pe.x,qt,pe.z,be.x,qt,be.z,be.x+Vt,qt,be.z+de,pe.x+Vt,qt,pe.z+de,0,1,0),L.push(pe.x,ne+.04,pe.z,be.x,ne+.04,be.z);const X=Nt[(ve-1+Nt.length)%Nt.length],$=Wt.x-X.x,B=Wt.z-X.z,lt=Math.hypot($,B);lt>.25&&((ue.x-Wt.x)*$+(ue.z-Wt.z)*B)/(gi*lt)<.82&&L.push(Wt.x,yt+.05,Wt.z,Wt.x,ne+.04,Wt.z)}}}if(yt<1){const zt=F.map(Nt=>({x:Nt.x+Vt,z:Nt.z+de}));Rs(_,[zt],qt)}if(Rs(S,N,ne),ne>=9.2&&F.length>=4&&N.length===1){let zt=1/0,Nt=-1/0,Qt=1/0,Zt=-1/0;for(const Wt of F)Wt.x<zt&&(zt=Wt.x),Wt.x>Nt&&(Nt=Wt.x),Wt.z<Qt&&(Qt=Wt.z),Wt.z>Zt&&(Zt=Wt.z);const we=Nt-zt,ve=Zt-Qt;if(we>14&&ve>14){const Wt=(zt+Nt)*.5,ue=(Qt+Zt)*.5,pe=Math.min(we*.22,8.5),be=Math.min(ve*.22,8.5),Cn=[{x:Wt-pe,z:ue-be},{x:Wt+pe,z:ue-be},{x:Wt+pe,z:ue+be},{x:Wt-pe,z:ue+be}];if(Cn.every(_n=>Xt(_n.x,_n.z,F))){const _n=ne+2+it*1.8,gi=-Math.max(.08,it*.92);for(let b=0;b<4;b++){const O=Cn[b],X=Cn[(b+1)%4],$=X.x-O.x,B=X.z-O.z,lt=Math.hypot($,B),vt=B/lt,Ct=-$/lt;P.addWallQuad(O.x,ne,O.z,X.x,ne,X.z,_n,vt,Ct,gi),L.push(O.x,_n+.04,O.z,X.x,_n+.04,X.z)}Rs(S,[Cn],_n)}}}}}const ft=n?0:180;let Bt=0;const Mt=Array.from(Tt.values()).filter(j=>j.arms.length>=3),A=(j,J)=>{for(let R=0;R<ct.length;R++){const N=ct[R];if(j>=N[0]&&j<=N[1]&&J>=N[2]&&J<=N[3])return!0}return!1},w=(j,J,R)=>{for(let N=0;N<Ut.length;N++){const F=Ut[N];if(F.polyId===R)continue;const G=Math.max(0,Math.min(1,((j-F.ax)*F.ux+(J-F.az)*F.uz)/F.len)),q=F.ax+F.ux*F.len*G,Z=F.az+F.uz*F.len*G,at=F.width*.5+1.3;if((j-q)*(j-q)+(J-Z)*(J-Z)<at*at)return!0}return!1};re.sort((j,J)=>J.width-j.width);const W=25;for(let j=0;j<re.length&&Bt<ft;j++){const J=re[j],R=J.width*.5+2.15;let N=12;for(let F=0;F<J.pts.length-1&&Bt<ft;F++){const G=J.pts[F],q=J.pts[F+1],Z=q.x-G.x,at=q.z-G.z,it=Math.hypot(Z,at);if(it<.5)continue;const yt=Z/it,St=at/it,fe=-St,ne=yt;for(;N<=it&&Bt<ft;){const Yt=G.x+yt*N,Vt=G.z+St*N;for(const de of[-1,1]){if(Bt>=ft)break;const qt=Yt+fe*R*de,zt=Vt+ne*R*de;let Nt=!1;for(let ue=0;ue<Mt.length;ue++){const pe=Mt[ue].x-qt,be=Mt[ue].z-zt;if(pe*pe+be*be<13.5*13.5){Nt=!0;break}}if(Nt||A(qt,zt)||w(qt,zt,J.polyId))continue;let Qt=!1;for(let ue=0;ue<pt.length;ue++){const pe=pt[ue].x-qt,be=pt[ue].z-zt;if(pe*pe+be*be<11.5*11.5){Qt=!0;break}}if(Qt)continue;const Zt=bo(qt*1.3,zt*1.7),we=H(qt,zt,145),ve=_h(ut,"street",Zt,we),Wt=ve==="palm"?.96+Zt*.28:ve==="pnwFir"?.82+Zt*.3:.68+Zt*.22;pt.push({x:qt,z:zt,scale:Wt*ut.streetScaleMult,seed:Zt,species:ve}),Bt++}N+=W}N-=it}}const Q=t.layers.transportation_name,nt=[];if(Q){const j=new Set,J={motorway:6,trunk:5,primary:4,secondary:3,tertiary:2,minor:1};for(let R=0;R<Q.length;R++){const N=Q.feature(R);if(N.type!==2)continue;const F=N.properties.class,G=(N.properties.name||N.properties.name_en||"").trim();if(!G||!X_.has(F))continue;const q=G.replace(/\bStreet\b/g,"St").replace(/\bAvenue\b/g,"Ave").replace(/\bBoulevard\b/g,"Blvd").replace(/\bDrive\b/g,"Dr").replace(/\bRoad\b/g,"Rd");for(const Z of N.loadGeometry()){if(Z.length<2)continue;const at=Z.map(fe=>z(fe,N.extent));let it=65;for(let fe=0;fe<at.length-1;fe++){const ne=at[fe],Yt=at[fe+1],Vt=Math.hypot(Yt.x-ne.x,Yt.z-ne.z);if(!(Vt<1)){for(;it<=Vt;){const de=it/Vt,qt=ne.x+(Yt.x-ne.x)*de,zt=ne.z+(Yt.z-ne.z)*de,Nt=`${q}|${Math.round(qt/110)},${Math.round(zt/110)}`;j.has(Nt)||(j.add(Nt),nt.push({name:q,x:qt,z:zt,priority:J[F]||1,isHighway:F==="motorway"||F==="trunk"})),it+=130}it-=Vt}}const yt=at[Math.floor(at.length/2)],St=`${q}|${Math.round(yt.x/110)},${Math.round(yt.z/110)}`;j.has(St)||(j.add(St),nt.push({name:q,x:yt.x,z:yt.z,priority:J[F]||1,isHighway:F==="motorway"||F==="trunk"}))}}}const tt=t.layers.poi;if(tt){const j=new Set,J={park:"#1e8e3e",railway:"#1a73e8",bus:"#1a73e8",cafe:"#e37400",restaurant:"#e37400",hospital:"#d93025",museum:"#12b5cb",attraction:"#12b5cb",lodging:"#ea4335"};let R=0;for(let N=0;N<tt.length&&R<18;N++){const F=tt.feature(N);if(F.type!==1)continue;const G=F.properties.class||"",q=J[G];if(!q||(Number(F.properties.rank)||99)>5)continue;const at=(F.properties.name||F.properties.name_en||"").trim();if(!at||at.length>26)continue;const it=F.loadGeometry();if(!it.length||!it[0].length)continue;const yt=z(it[0][0],F.extent),St=`${Math.round(yt.x/160)},${Math.round(yt.z/160)}`;j.has(St)||(j.add(St),nt.push({name:at,x:yt.x,z:yt.z,y:14,priority:2.5,isPoi:!0,poiColor:q}),R++)}}e.labels=nt;const It=new Ee,xt=new Ee,wt=new Ee,Kt=new Ee,rt=new Ee,At=new Ee,kt=new Ee;kt.visible=!1,a.add(It,xt,wt,Kt,rt,At,kt);const Pt=(j,J,R=a,N=0)=>{const F=j.build();if(!F)return null;const G=new Jt(F,J);return N!==0&&(G.renderOrder=N),R.add(G),G};if(Pt(l,this.materials.water,a,-60),Pt(c,this.materials.waterShore,It,-55),Pt(u,this.materials.seawall,It,-50),Pt(h,this.materials.park,a,-45),Pt(d,this.materials.parkPath,rt,-40),pt.length>0){const j=pt.filter(yt=>yt.species==="deciduous"),J=pt.filter(yt=>yt.species==="pnwFir"),R=pt.filter(yt=>yt.species==="cypress"||yt.species==="conifer"),N=pt.filter(yt=>yt.species==="palm"),F=pt.filter(yt=>yt.species==="desert"),q=(this.theme.isDark?ut.nightPalette:ut.dayPalette).map(yt=>new Rt(yt)),Z=new Ie,at=(yt,St,fe,ne,Yt=6.4)=>{if(!yt.length)return;const Vt=new Ts(St,this.materials.treeTrunk,yt.length),de=new Ts(fe,this.materials.treeCanopy,yt.length),qt=new Ts(this.sharedTreeGeos.shadow,this.materials.treeShadow,yt.length),zt=new Ts(ne,this.materials.treeCanopy,yt.length);Vt.userData.sharedGeo=!0,de.userData.sharedGeo=!0,qt.userData.sharedGeo=!0,zt.userData.sharedGeo=!0,qt.renderOrder=-20;for(let Nt=0;Nt<yt.length;Nt++){const{x:Qt,z:Zt,scale:we,seed:ve}=yt[Nt],Wt=ve*Math.PI*2,ue=q[Nt%q.length];Z.position.set(Qt,.048,Zt),Z.rotation.set(0,0,0),Z.scale.set(Yt*we,1,Yt*we),Z.updateMatrix(),qt.setMatrixAt(Nt,Z.matrix),Z.position.set(Qt,.04,Zt),Z.rotation.set(0,Wt,0),Z.scale.set(we,we,we),Z.updateMatrix(),Vt.setMatrixAt(Nt,Z.matrix),de.setMatrixAt(Nt,Z.matrix),zt.setMatrixAt(Nt,Z.matrix),de.setColorAt(Nt,ue),zt.setColorAt(Nt,ue)}Vt.instanceMatrix.needsUpdate=!0,de.instanceMatrix.needsUpdate=!0,qt.instanceMatrix.needsUpdate=!0,zt.instanceMatrix.needsUpdate=!0,de.instanceColor&&(de.instanceColor.needsUpdate=!0),zt.instanceColor&&(zt.instanceColor.needsUpdate=!0),e.treeInsts.push(de,zt),At.add(qt,Vt,de),kt.add(zt)},it=this.sharedTreeGeos.lod1;at(j,this.sharedTreeGeos.decTrunk,this.sharedTreeGeos.decCanopy,it.deciduous,6.4),at(J,this.sharedTreeGeos.firTrunk,this.sharedTreeGeos.firCanopy,it.pnwFir,5.4),at(R,this.sharedTreeGeos.conTrunk,this.sharedTreeGeos.conCanopy,it.cypress,5),at(N,this.sharedTreeGeos.palmTrunk,this.sharedTreeGeos.palmCanopy,it.palm,5.6),at(F,this.sharedTreeGeos.desertTrunk,this.sharedTreeGeos.desertCanopy,it.desert,6.2)}if(Pt(f,this.materials.sidewalk,xt,-35),Pt(g,this.materials.curb,xt,-30),Pt(v,this.materials.roadLocal,xt,0),Pt(p,this.materials.roadMajor,Kt,0),Pt(M,this.materials.roadRamp,Kt,0),Pt(E,this.materials.roadJunction,wt,0),Pt(m,this.materials.roadHighway,a,0),Pt(y,this.materials.roadOneway,a,0),Pt(T,this.materials.crosswalk,rt,1),Pt(D,this.materials.bridgeShadow,rt,2),Pt(x,this.materials.bridgeParapet,rt,0),C.length>0){const j=new Ts(this.sharedTreeGeos.streetLamp,this.materials.streetLamp,C.length);j.userData.sharedGeo=!0;const J=new Ie;for(let R=0;R<C.length;R++)J.position.set(C[R].x,.04,C[R].z),J.rotation.set(0,C[R].rotY,0),J.scale.set(1,1,1),J.updateMatrix(),j.setMatrixAt(R,J.matrix);j.instanceMatrix.needsUpdate=!0,rt.add(j)}if(Dt.length>0){const j=new Ts(this.sharedTreeGeos.shadow,this.materials.nightLampPool,Dt.length);j.userData.sharedGeo=!0,j.renderOrder=4;const J=new Ie;for(let R=0;R<Dt.length;R++){const N=Dt[R];J.position.set(N.x,N.y+.015,N.z),J.rotation.set(0,0,0),J.scale.set(N.radius,1,N.radius),J.updateMatrix(),j.setMatrixAt(R,J.matrix)}j.instanceMatrix.needsUpdate=!0,rt.add(j)}Pt(_,this.materials.buildingShadow,rt,3);const Lt=Pt(P,this.materials.buildingWall,a,5),ce=Pt(S,this.materials.buildingRoof,a,6);if(L.length>0){const j=new Ce;j.setAttribute("position",new se(L,3));const J=new mp(j,this.materials.buildingEdge);J.renderOrder=7,rt.add(J)}e.shoreDetailGroup=It,e.localRoadGroup=xt,e.junctionGroup=wt,e.arterialGroup=Kt,e.microGroup=rt,e.treeLod0Group=At,e.treeLod1Group=kt,e.buildingWallMesh=Lt,e.buildingRoofMesh=ce,e.group=a,this.group.add(a)}}class Q_{constructor(t){this.root=new Ee,this.puckGroup=new Ee,this.carGroup=new Ee,this.carChassis=new Ee,this.carGroup.add(this.carChassis),this.avatarMode="puck",this.wheels=[],this._buildPuck(),this._buildModernEv(),this.root.add(this.puckGroup),this.root.add(this.carGroup),this.carGroup.visible=!1,this.root.position.y=.52,t.add(this.root)}_buildPuck(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),n=e.createRadialGradient(64,64,18,64,64,62);n.addColorStop(0,"rgba(15, 23, 42, 0.34)"),n.addColorStop(.6,"rgba(15, 23, 42, 0.14)"),n.addColorStop(1,"rgba(15, 23, 42, 0)"),e.fillStyle=n,e.fillRect(0,0,128,128);const s=new Jt(new Hn(7.8,7.8),new he({map:new Zi(t),transparent:!0,depthWrite:!1}));s.rotation.x=-Math.PI/2,s.position.y=.04,s.renderOrder=8,this.puckGroup.add(s);const r=document.createElement("canvas");r.width=128,r.height=128;const o=r.getContext("2d"),a=o.createRadialGradient(64,120,6,64,120,114);a.addColorStop(0,"rgba(66, 133, 244, 0.34)"),a.addColorStop(.6,"rgba(66, 133, 244, 0.10)"),a.addColorStop(1,"rgba(66, 133, 244, 0)"),o.fillStyle=a,o.beginPath(),o.moveTo(64,120),o.arc(64,120,114,-Math.PI*.72,-Math.PI*.28),o.closePath(),o.fill();const l=new Jt(new Hn(14,14),new he({map:new Zi(r),transparent:!0,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.set(0,.06,-5.6),l.renderOrder=8,this.puckGroup.add(l);const c=new Ji(3.15,3.55,40);c.rotateX(-Math.PI/2);const u=new Jt(c,new he({color:3900150,transparent:!0,opacity:.24,side:qe,depthWrite:!1}));u.position.y=.08,u.renderOrder=8,this.puckGroup.add(u);const h=new bn(2.6,2.78,.44,40),d=new qi({color:16777215,roughness:.16,metalness:.08,clearcoat:1,clearcoatRoughness:.1}),f=new Jt(h,d);f.position.y=.26,f.renderOrder=9,this.puckGroup.add(f);const g=new Ji(2.58,2.8,40);g.rotateX(-Math.PI/2);const v=new Jt(g,new he({color:13358561,side:qe}));v.position.y=.49,this.puckGroup.add(v);const p=new ji;p.moveTo(0,1.85),p.lineTo(1.38,-1.25),p.lineTo(0,-.58),p.lineTo(-1.38,-1.25),p.closePath();const m=new Gs(p,{depth:.26,bevelEnabled:!0,bevelThickness:.07,bevelSize:.06,bevelSegments:3});m.rotateX(-Math.PI/2);const y=new qi({color:1733608,emissive:1733608,emissiveIntensity:.28,roughness:.16,metalness:.18,clearcoat:1,clearcoatRoughness:.08}),M=new Jt(m,y);M.position.set(0,.48,.22),M.renderOrder=10,this.puckGroup.add(M)}_buildModernEv(){const t=document.createElement("canvas");t.width=128,t.height=256;const e=t.getContext("2d"),n=e.createRadialGradient(64,128,12,64,128,60);n.addColorStop(0,"rgba(15, 23, 42, 0.45)"),n.addColorStop(.65,"rgba(15, 23, 42, 0.18)"),n.addColorStop(1,"rgba(15, 23, 42, 0)"),e.fillStyle=n,e.fillRect(0,0,128,256);const s=new Jt(new Hn(3.4,6.2),new he({map:new Zi(t),transparent:!0,depthWrite:!1}));s.rotation.x=-Math.PI/2,s.position.y=.05,this.carGroup.add(s);const r=new qi({color:16317180,roughness:.2,metalness:.12,clearcoat:.9,clearcoatRoughness:.1}),o=new qi({color:1976635,roughness:.08,metalness:.5,clearcoat:1}),a=new qo({color:3359061,roughness:.65}),l=new ji;l.moveTo(-2.15,.28),l.lineTo(-2.05,.62),l.lineTo(-1.15,.84),l.lineTo(-.35,1.38),l.lineTo(.85,1.38),l.lineTo(1.75,.96),l.lineTo(2.15,.82),l.lineTo(2.15,.3),l.closePath();const c=new Gs(l,{depth:1.76,bevelEnabled:!0,bevelThickness:.14,bevelSize:.1,bevelSegments:3});c.translate(0,0,-.88),c.rotateY(-Math.PI/2),this.carChassis.add(new Jt(c,r));const u=new ji;u.moveTo(-1.02,.84),u.lineTo(-.3,1.39),u.lineTo(.82,1.39),u.lineTo(1.56,.98),u.closePath();const h=new Gs(u,{depth:1.46,bevelEnabled:!0,bevelThickness:.08,bevelSize:.05,bevelSegments:2});h.translate(0,0,-.73),h.rotateY(-Math.PI/2),this.carChassis.add(new Jt(h,o));const d=new he({color:16777215});for(const p of[-.68,.68]){const m=new Jt(new Di(.42,.08,.08),d);m.position.set(p,.62,-2.22),this.carChassis.add(m)}this.tailMat=new he({color:15352629});const f=new Jt(new Di(1.72,.08,.08),this.tailMat);f.position.set(0,.78,2.24),this.carChassis.add(f);const g=new bn(.36,.36,.28,16);g.rotateZ(Math.PI/2);const v=[[-.95,.36,-1.25],[.95,.36,-1.25],[-.95,.36,1.25],[.95,.36,1.25]];for(const[p,m,y]of v){const M=new Jt(g,a);M.position.set(p,m,y),this.carGroup.add(M),this.wheels.push(M)}}setAvatarMode(t){this.avatarMode=t==="car"?"car":"puck",this.puckGroup.visible=this.avatarMode==="puck",this.carGroup.visible=this.avatarMode==="car"}update(t,e,n,s,r,o,a){if(this.root.position.x=t,this.root.position.z=e,this.root.rotation.y=-n,this.avatarMode==="car"){const l=s/.36*a;for(const u of this.wheels)u.rotation.x-=l;const c=r*Math.min(s/18,1)*.06;this.carChassis.rotation.z+=(c-this.carChassis.rotation.z)*Math.min(1,a*10),this.tailMat.color.setHex(o?16731458:14233637)}}}class tM{constructor(t,e){this.scene=t,this.theme=e,this.group=new Ee,this.scene.add(this.group),this.ribbonMat=new Qe({transparent:!0,depthWrite:!1,side:qe,uniforms:{uTime:{value:0},uProgressDist:{value:0},uFill:{value:new Rt(e.routeFill)},uCasing:{value:new Rt(e.routeCasing)},uChevron:{value:new Rt(e.routeChevron)}},vertexShader:`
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
      `}),this.ribbonMesh=null,this.jointMesh=null,this.turnMarkers=[],this.stopPins=[],this.candidatePins=[],this.pinGroup=null}applyTheme(t){this.theme=t,this.ribbonMat.uniforms.uFill.value.setHex(t.routeFill),this.ribbonMat.uniforms.uCasing.value.setHex(t.routeCasing),this.ribbonMat.uniforms.uChevron.value.setHex(t.routeChevron),this.jointMesh&&this.jointMesh.material.color.setHex(t.routeFill),this.pinGroup&&(this.pinGroup.userData.pinMat.color.setHex(t.pinColor),this.pinGroup.userData.dotMat.color.setHex(t.pinInner))}clearCandidatePins(){for(const t of this.candidatePins)this.group.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()});this.candidatePins=[]}setCandidatePins(t=[]){this.clearCandidatePins();for(const e of t){if(!Number.isFinite(e.x)||!Number.isFinite(e.z))continue;const n=this._createMiniPin(e.x,e.z,959977,.78);this.group.add(n),this.candidatePins.push(n)}}clear(){this.ribbonMesh&&(this.group.remove(this.ribbonMesh),this.ribbonMesh.geometry.dispose(),this.ribbonMesh=null),this.jointMesh&&(this.group.remove(this.jointMesh),this.jointMesh.geometry.dispose(),this.jointMesh.material.dispose(),this.jointMesh=null);for(const t of this.turnMarkers)this.group.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()});this.turnMarkers=[];for(const t of this.stopPins)this.group.remove(t),t.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose()});this.stopPins=[],this.clearCandidatePins(),this.pinGroup&&(this.group.remove(this.pinGroup),this.pinGroup.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose()}),this.pinGroup=null)}setRoute(t,e=[],n=[]){if(this.clear(),!t||t.length<2)return;this._buildRibbon(t),this._buildTurnArrows(e);for(const r of n)if(Number.isFinite(r.x)&&Number.isFinite(r.z)){const o=this._createMiniPin(r.x,r.z,16096779,.92);this.group.add(o),this.stopPins.push(o)}const s=t[t.length-1];this._buildGooglePin(s.x,s.z)}_createMiniPin(t,e,n,s=.85){const r=new Ee,o=new qi({color:n,roughness:.22,metalness:.08,clearcoat:.9,clearcoatRoughness:.14}),a=new qo({color:16777215,roughness:.3}),l=new Jt(new Ji(1.7*s,2.3*s,24),new he({color:n,transparent:!0,opacity:.5,side:qe,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.y=.45,r.add(l);const c=new Jt(new js(2.2*s,5.2*s,20),o);c.rotation.x=Math.PI,c.position.y=3.5*s,r.add(c);const u=new Jt(new Pr(2.55*s,20,16),o);u.position.y=6.9*s,r.add(u);const h=new Jt(new bn(.95*s,.95*s,5.2*s,16),a);return h.rotation.x=Math.PI/2,h.position.y=6.9*s,r.add(h),r.position.set(t,0,e),r.renderOrder=8,r}_smoothRoutePoints(t){if(t.length<3)return t;let e=t;for(let n=0;n<2&&!(e.length>420);n++){const s=[e[0]];for(let r=0;r<e.length-1;r++){const o=e[r],a=e[r+1],l=Math.hypot(a.x-o.x,a.z-o.z);if(l>45||l<1.5){r>0&&s.push(o);continue}r>0&&s.push({x:o.x*.75+a.x*.25,z:o.z*.75+a.z*.25}),r<e.length-2&&s.push({x:o.x*.25+a.x*.75,z:o.z*.25+a.z*.75})}s.push(e[e.length-1]),e=s}return e}_buildRibbon(t){const e=this._smoothRoutePoints(t),n=3.05,s=.46,r=[],o=[],a=[];let l=0;const c=[];for(let p=0;p<e.length;p++){let m=0,y=0;if(p>0){const x=e[p].x-e[p-1].x,D=e[p].z-e[p-1].z,E=Math.hypot(x,D)||1;m+=x/E,y+=D/E}if(p<e.length-1){const x=e[p+1].x-e[p].x,D=e[p+1].z-e[p].z,E=Math.hypot(x,D)||1;m+=x/E,y+=D/E}const M=Math.hypot(m,y)||1;c.push({nx:-y/M,nz:m/M})}for(let p=0;p<e.length;p++){p>0&&(l+=Math.hypot(e[p].x-e[p-1].x,e[p].z-e[p-1].z));const{nx:m,nz:y}=c[p],M=e[p];if(r.push(M.x-m*n,s,M.z-y*n),r.push(M.x+m*n,s,M.z+y*n),o.push(0,l,1,l),p<e.length-1){const x=p*2;a.push(x,x+1,x+2,x+1,x+3,x+2)}}const u=new Ce;u.setAttribute("position",new se(r,3)),u.setAttribute("uv",new se(o,2)),u.setIndex(a),this.ribbonMesh=new Jt(u,this.ribbonMat),this.ribbonMesh.renderOrder=6,this.group.add(this.ribbonMesh);const h=[],d=e[e.length-1],f=12,g=n*.78;for(let p=0;p<f;p++){const m=p/f*Math.PI*2,y=(p+1)/f*Math.PI*2;h.push(d.x,s-.01,d.z,d.x+Math.cos(y)*g,s-.01,d.z+Math.sin(y)*g,d.x+Math.cos(m)*g,s-.01,d.z+Math.sin(m)*g)}const v=new Ce;v.setAttribute("position",new se(h,3)),this.jointMesh=new Jt(v,new he({color:this.theme.routeFill,side:qe})),this.jointMesh.renderOrder=5,this.group.add(this.jointMesh)}_buildTurnArrows(t){for(const e of t){if(e.type==="depart"||e.type==="arrive")continue;const n=new Ee,s=new he({color:16777215,side:qe}),r=new Jt(new Oc(2.35,24),s);r.rotation.x=-Math.PI/2,r.position.y=.48,n.add(r);const o=new he({color:this.theme.routeCasing,side:qe}),a=new Jt(new Ji(2.3,2.7,24),o);a.rotation.x=-Math.PI/2,a.position.y=.485,n.add(a);const l=new ji;l.moveTo(0,1.38),l.lineTo(1.08,-.85),l.lineTo(0,-.35),l.lineTo(-1.08,-.85),l.closePath();const c=new kc(l);c.rotateX(-Math.PI/2);const u=new Jt(c,new he({color:this.theme.routeCasing,side:qe}));u.position.y=.5;const h=Number.isFinite(e.bearingAfter)?-(e.bearingAfter*Math.PI)/180:0;u.rotation.y=h,n.add(u);const d=new Ee,f=new ji;f.moveTo(0,1.75),f.lineTo(1.32,-1),f.lineTo(0,-.42),f.lineTo(-1.32,-1),f.closePath();const g=new Gs(f,{depth:.3,bevelEnabled:!0,bevelThickness:.07,bevelSize:.06,bevelSegments:2});g.rotateX(-Math.PI/2);const v=new qi({color:this.theme.routeFill,emissive:this.theme.routeFill,emissiveIntensity:.55,roughness:.18,metalness:.12,clearcoat:1,transparent:!0,opacity:.94}),p=new Jt(g,v);p.rotation.y=h,d.add(p),d.position.y=4.6,n.add(d);const m=new Jt(new bn(.11,.22,4.1,8),new he({color:this.theme.routeFill,transparent:!0,opacity:.28,depthWrite:!1}));m.position.y=2.4,n.add(m),n.userData={beaconGroup:d},n.position.set(e.x,0,e.z),n.renderOrder=7,this.group.add(n),this.turnMarkers.push(n)}}_buildGooglePin(t,e){const n=new Ee,s=document.createElement("canvas");s.width=64,s.height=64;const r=s.getContext("2d"),o=r.createRadialGradient(32,32,4,32,32,30);o.addColorStop(0,"rgba(15, 23, 42, 0.38)"),o.addColorStop(1,"rgba(15, 23, 42, 0)"),r.fillStyle=o,r.fillRect(0,0,64,64);const a=new Jt(new Hn(7.5,7.5),new he({map:new Zi(s),transparent:!0,depthWrite:!1}));a.rotation.x=-Math.PI/2,a.position.y=.42,n.add(a);const l=new he({color:this.theme.pinColor,transparent:!0,opacity:.55,side:qe,depthWrite:!1}),c=new Jt(new Ji(2.4,3.1,32),l);c.rotation.x=-Math.PI/2,c.position.y=.44,n.add(c);const u=new Ee,h=new qi({color:this.theme.pinColor,roughness:.22,metalness:.08,clearcoat:.85,clearcoatRoughness:.14}),d=new qo({color:this.theme.pinInner,roughness:.35}),f=new Jt(new js(2.8,6.4,24),h);f.rotation.x=Math.PI,f.position.y=4.2,u.add(f);const g=new Jt(new Pr(3.15,24,18),h);g.position.y=8.4,u.add(g);const v=new Jt(new bn(1.15,1.15,6.45,20),d);v.rotation.x=Math.PI/2,v.position.y=8.4,u.add(v),n.add(u),n.position.set(t,0,e),n.userData={pinBody:u,pinMat:h,dotMat:d,pulseRing:c,pulseMat:l},this.group.add(n),this.pinGroup=n}update(t,e=0){var n;this.ribbonMat.uniforms.uTime.value=t,this.ribbonMat.uniforms.uProgressDist.value=e;for(let s=0;s<this.turnMarkers.length;s++){const r=(n=this.turnMarkers[s].userData)==null?void 0:n.beaconGroup;r&&(r.position.y=4.55+Math.sin(t*2.8+s*1.1)*.42)}if(this.pinGroup){const{pinBody:s,pulseRing:r,pulseMat:o}=this.pinGroup.userData;if(s.position.y=Math.sin(t*2.4)*.65,s.rotation.y=t*.9,r&&o){const a=t*.55%1,l=1+a*2.4;r.scale.set(l,l,1),o.opacity=(1-a)*.5}}}}function eM(i){const t=i.maneuver||{},e=t.type||"continue",n=(t.modifier||"").replace(/_/g," "),s=i.name&&i.name.trim()?i.name.trim():"",r=s?` onto ${s}`:"";switch(e){case"depart":return s?`Head ${n||"forward"} on ${s}`:"Start route";case"arrive":return"Arrive at destination";case"turn":case"end of road":case"new name":case"continue":return n==="uturn"?`Make a U-turn${r}`:n==="straight"?`Continue straight${r}`:`Turn ${n||"ahead"}${r}`;case"merge":return`Merge ${n}${r}`.trim();case"on ramp":return`Take ramp ${n}${r}`.trim();case"off ramp":return`Exit ${n}${r}`.trim();case"fork":return`Keep ${n||"straight"}${r}`;case"roundabout":case"rotary":return`Enter roundabout${t.exit?`, exit ${t.exit}`:""}${r}`;default:return`${n?`Go ${n}`:"Continue"}${r}`}}class nM{constructor(t){this.projection=t,this.lat=37.7897,this.lon=-122.4014,this.x=0,this.z=0,this.heading=0,this.speedMps=0,this.steer=0,this.braking=!1,this.driveMode="auto",this.simSpeedMult=1.5,this.voiceEnabled=!1,this.gpsWatchId=null,this.gpsTarget=null,this.hasRealGps=!1,this.route=null,this.isNavigating=!1,this.routeProgressDist=0,this.activeStepIdx=0,this.arrived=!1,this.lastSpokenStep=-1,this.keys={up:!1,down:!1,left:!1,right:!1,brake:!1}}setPosition(t,e,n=0,s=!0){this.lat=t,this.lon=e,s&&this.projection.setOrigin(t,e);const r=this.projection.latLonToXZ(t,e);this.x=r.x,this.z=r.z,this.heading=n,this.speedMps=0,this.steer=0,this.braking=!1,this.gpsTarget=null}locateOnce(){return new Promise((t,e)=>{if(!navigator.geolocation){e(new Error("Geolocation not supported in this browser"));return}navigator.geolocation.getCurrentPosition(n=>{this.hasRealGps=!0,t({lat:n.coords.latitude,lon:n.coords.longitude,heading:Number.isFinite(n.coords.heading)?n.coords.heading*Math.PI/180:null,speedMps:Number.isFinite(n.coords.speed)?n.coords.speed:0,accuracy:n.coords.accuracy})},n=>e(n),{enableHighAccuracy:!0,timeout:9e3,maximumAge:5e3})})}startGpsWatch(t,e){if(this.stopGpsWatch(),!navigator.geolocation){e==null||e(new Error("Geolocation unavailable"));return}this.gpsWatchId=navigator.geolocation.watchPosition(n=>{if(this.hasRealGps=!0,this.driveMode!=="gps")return;const s={lat:n.coords.latitude,lon:n.coords.longitude,heading:Number.isFinite(n.coords.heading)?n.coords.heading*Math.PI/180:null,speedMps:Number.isFinite(n.coords.speed)?Math.max(0,n.coords.speed):0,accuracy:n.coords.accuracy},r=this.ingestGpsFix(s);t==null||t(s,r)},n=>e==null?void 0:e(n),{enableHighAccuracy:!0,maximumAge:1e3,timeout:1e4})}stopGpsWatch(){this.gpsWatchId!==null&&navigator.geolocation&&(navigator.geolocation.clearWatch(this.gpsWatchId),this.gpsWatchId=null),this.gpsTarget=null}ingestGpsFix({lat:t,lon:e,heading:n=null,speedMps:s=0,accuracy:r=10}){if(this.driveMode!=="gps")return{jumped:!1,ignored:!0};const o=this.lat,a=this.lon,l=si(o,a,t,e);if(l>2500)return this.setPosition(t,e,n??this.heading,!0),{jumped:!0};const c=this.projection.latLonToXZ(t,e);let u=n;return u===null&&l>2.5&&(u=Ka(o,a,t,e)),this.gpsTarget={lat:t,lon:e,x:c.x,z:c.z,heading:u??this.heading,speedMps:Number.isFinite(s)?s:0,accuracy:r},{jumped:!1}}async searchPlaces(t,e=null){const n=(t||"").trim();if(!n)return[];const s=.16,r=[(this.lon-s).toFixed(5),(this.lat+s).toFixed(5),(this.lon+s).toFixed(5),(this.lat-s).toFixed(5)].join(","),o=`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=7&viewbox=${encodeURIComponent(r)}&q=${encodeURIComponent(n)}`;try{const a=await fetch(o,{headers:{Accept:"application/json"}});if(!a.ok)throw new Error(`Search failed (${a.status})`);return(await a.json()).map(c=>{const u=parseFloat(c.lat),h=parseFloat(c.lon),d=(c.display_name||"").split(",").map(f=>f.trim());return{name:c.name||d[0]||n,subtitle:d.slice(1,3).join(", "),category:e||c.type||"place",lat:u,lon:h,distMeters:si(this.lat,this.lon,u,h)}})}catch{return this._offlinePlaceFallback(n,e)}}async searchAlongRoute(t,e=null){const n=(t||"").trim();if(!n||!this.route||this.route.points.length<2)return[];const s=this.route.points.filter(p=>p.cumDist>=Math.max(0,this.routeProgressDist-50)),r=s.length>=2?s:this.route.points;let o=1/0,a=-1/0,l=1/0,c=-1/0;for(const p of r)p.lat<o&&(o=p.lat),p.lat>a&&(a=p.lat),p.lon<l&&(l=p.lon),p.lon>c&&(c=p.lon);const u=.012,h=.015,d=[(l-h).toFixed(5),(a+u).toFixed(5),(c+h).toFixed(5),(o-u).toFixed(5)].join(","),f=`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=10&bounded=1&viewbox=${encodeURIComponent(d)}&q=${encodeURIComponent(n)}`;let g=[];try{const p=await fetch(f,{headers:{Accept:"application/json"}});if(!p.ok)throw new Error("Route corridor search failed");g=(await p.json()).map(y=>{const M=parseFloat(y.lat),x=parseFloat(y.lon),D=(y.display_name||"").split(",").map(E=>E.trim());return{name:y.name||D[0]||n,subtitle:D.slice(1,3).join(", "),category:e||y.type||"stop",lat:M,lon:x}})}catch{g=this._offlineAlongRouteFallback(n,e,r)}g.length||(g=this._offlineAlongRouteFallback(n,e,r));const v=g.map(p=>{const m=this.projection.latLonToXZ(p.lat,p.lon);let y=1/0,M=this.routeProgressDist;const x=Math.max(1,Math.floor(r.length/45));for(let T=0;T<r.length;T+=x){const P=r[T],S=Math.hypot(m.x-P.x,m.z-P.z);S<y&&(y=S,M=P.cumDist)}const D=Math.max(45,y*2.2),E=Math.max(1,Math.round(D/320));return{...p,x:m.x,z:m.z,distMeters:si(this.lat,this.lon,p.lat,p.lon),aheadMeters:Math.max(0,M-this.routeProgressDist),detourMeters:D,detourMins:E}});return v.sort((p,m)=>p.detourMeters*2.5+p.aheadMeters*.18-(m.detourMeters*2.5+m.aheadMeters*.18)),v.slice(0,6)}_offlinePlaceFallback(t,e){const n=(e||t).toLowerCase(),o=si(this.lat,this.lon,37.7897,-122.4014)<12e3?[{name:"Coit Tower",subtitle:"Telegraph Hill, San Francisco",category:"landmark",lat:37.8024,lon:-122.4058},{name:"Ferry Building",subtitle:"Embarcadero, San Francisco",category:"food",lat:37.7955,lon:-122.3937},{name:"Blue Bottle Coffee",subtitle:"66 Mint St, San Francisco",category:"coffee",lat:37.7924,lon:-122.4038},{name:"Sightglass Coffee",subtitle:"Sutter & Montgomery, San Francisco",category:"coffee",lat:37.7902,lon:-122.4026},{name:"Shell Gas Station",subtitle:"598 Bryant St, San Francisco",category:"gas",lat:37.7968,lon:-122.4041},{name:"Chevron Station",subtitle:"Broadway & Columbus, San Francisco",category:"gas",lat:37.7982,lon:-122.4064},{name:"Tesla Supercharger",subtitle:"Sutter Stockton Garage, SF",category:"ev",lat:37.7895,lon:-122.4071},{name:"ChargePoint Fast DC",subtitle:"Embarcadero Center, SF",category:"ev",lat:37.7946,lon:-122.3992},{name:"Sutter Stockton Garage",subtitle:"444 Stockton St, San Francisco",category:"parking",lat:37.7898,lon:-122.4072},{name:"Tartine Manufactory",subtitle:"Kearny & Post, San Francisco",category:"food",lat:37.7919,lon:-122.4045},{name:"Oracle Park",subtitle:"SoMa, San Francisco",category:"landmark",lat:37.7786,lon:-122.3893},{name:"Union Square",subtitle:"Downtown, San Francisco",category:"landmark",lat:37.7879,lon:-122.4075},{name:"Trader Joe’s Market",subtitle:"555 9th St, San Francisco",category:"grocery",lat:37.7941,lon:-122.4062}]:[{name:"Shell Gas Station",subtitle:"Open 24h · Quick access",category:"gas",lat:this.lat+.0045,lon:this.lon+.0022},{name:"Blue Bottle Coffee",subtitle:"Espresso & Bakery",category:"coffee",lat:this.lat+.0031,lon:this.lon-.0018},{name:"Tesla Supercharger",subtitle:"12 stalls available",category:"ev",lat:this.lat-.0042,lon:this.lon+.0034},{name:"Local Bistro & Grill",subtitle:"Casual Dining",category:"food",lat:this.lat+.0052,lon:this.lon-.0026},{name:"City Center Garage",subtitle:"Covered Parking",category:"parking",lat:this.lat-.0028,lon:this.lon-.0031},{name:"Fresh Market Grocery",subtitle:"Open until 10 PM",category:"grocery",lat:this.lat+.0061,lon:this.lon+.0041}],a=o.filter(c=>c.category.includes(n)||n.includes(c.category)||c.name.toLowerCase().includes(n)||c.subtitle.toLowerCase().includes(n));return(a.length?a:o.slice(0,6)).map(c=>({...c,distMeters:si(this.lat,this.lon,c.lat,c.lon)}))}_offlineAlongRouteFallback(t,e,n){const s=(e||t||"stop").toLowerCase(),r=d=>n[Math.min(n.length-1,Math.floor(n.length*d))],o=r(.32),a=r(.55),l=r(.74),c={gas:[{name:"Shell Express",subtitle:"Open 24h · Quick off-ramp",p:o,dLat:7e-4,dLon:5e-4},{name:"Chevron Fuel & Mart",subtitle:"Right side of route",p:a,dLat:-9e-4,dLon:8e-4},{name:"76 Station",subtitle:"Minimal detour",p:l,dLat:.0012,dLon:-9e-4}],coffee:[{name:"Blue Bottle Coffee",subtitle:"Specialty Espresso · Open now",p:o,dLat:6e-4,dLon:-5e-4},{name:"Philz Coffee",subtitle:"Hand-poured coffee",p:a,dLat:9e-4,dLon:7e-4},{name:"Starbucks Drive-Thru",subtitle:"Quick stop along route",p:l,dLat:-.0011,dLon:9e-4}],food:[{name:"Sweetgreen",subtitle:"Fresh Bowls · Quick pickup",p:o,dLat:5e-4,dLon:6e-4},{name:"Tartine Bakery & Cafe",subtitle:"Sandwiches & Pastries",p:a,dLat:-8e-4,dLon:7e-4},{name:"Mendocino Farms",subtitle:"Casual Dining",p:l,dLat:.001,dLon:-8e-4}],ev:[{name:"Tesla Supercharger (250 kW)",subtitle:"8 of 12 stalls available",p:o,dLat:8e-4,dLon:-6e-4},{name:"Electrify America DC Fast",subtitle:"350 kW · Right off route",p:a,dLat:-9e-4,dLon:8e-4},{name:"ChargePoint Express",subtitle:"Covered garage charging",p:l,dLat:.0012,dLon:9e-4}],parking:[{name:"Sutter Stockton Garage",subtitle:"Covered · Hourly parking",p:o,dLat:6e-4,dLon:-6e-4},{name:"Embarcadero Center Parking",subtitle:"EV + Accessible spaces",p:a,dLat:9e-4,dLon:8e-4},{name:"Public Plaza Lot",subtitle:"Near destination",p:l,dLat:-7e-4,dLon:6e-4}],grocery:[{name:"Trader Joe’s",subtitle:"Grocery & Snacks",p:o,dLat:7e-4,dLon:6e-4},{name:"Whole Foods Market",subtitle:"Prepared Foods & Coffee",p:a,dLat:-.001,dLon:9e-4},{name:"Corner Fresh Market",subtitle:"Quick pit-stop",p:l,dLat:8e-4,dLon:-8e-4}]},u=Object.keys(c).find(d=>s.includes(d));return(u?c[u]:[{name:`${t} (Along Route)`,subtitle:"Closest stop along corridor",p:o,dLat:6e-4,dLon:5e-4},{name:`${t} Express`,subtitle:"Mid-route stop",p:a,dLat:-9e-4,dLon:8e-4},{name:`${t} Plaza`,subtitle:"Near destination",p:l,dLat:.0011,dLon:-7e-4}]).map(d=>({name:d.name,subtitle:d.subtitle,category:u||"stop",lat:d.p.lat+d.dLat,lon:d.p.lon+d.dLon}))}async computeRoute(t,e,n="Destination",s=[],r={}){var M,x,D,E,T,P,S;const{autoStart:o=!1}=r,a=[{lat:this.lat,lon:this.lon,label:"Start"},...s.map(_=>({lat:_.lat,lon:_.lon,label:_.name||"Stop"})),{lat:t,lon:e,label:n}],c=`https://router.project-osrm.org/route/v1/driving/${a.map(_=>`${_.lon.toFixed(6)},${_.lat.toFixed(6)}`).join(";")}?overview=full&geometries=geojson&steps=true`;let u=null;try{const _=await fetch(c);_.ok&&(u=await _.json())}catch{u=null}if(!u||u.code!=="Ok"||!((M=u.routes)!=null&&M.length)){if(s.length===0){const _=[{file:"./offline/route_coit.json",lat:37.8024,lon:-122.4058},{file:"./offline/route_ferry.json",lat:37.7955,lon:-122.3937},{file:"./offline/route_oracle.json",lat:37.7786,lon:-122.3893}],z=si(this.lat,this.lon,37.7897,-122.4014)<350?_.find(U=>si(t,e,U.lat,U.lon)<450):null;if(z)try{const U=await fetch(z.file);U.ok&&(u=await U.json())}catch{u=null}}if(!u||u.code!=="Ok"||!((x=u.routes)!=null&&x.length)){const _=[],L=[];let z=0;for(let U=0;U<a.length-1;U++){const k=a[U],V=a[U+1],H=k.lat,K=V.lon,Y=si(k.lat,k.lon,H,K),ut=si(H,K,V.lat,V.lon),pt=Ka(k.lat,k.lon,H,K)*180/Math.PI,bt=Ka(H,K,V.lat,V.lon)*180/Math.PI,Xt=_r(pt*Math.PI/180,bt*Math.PI/180)>=0?"right":"left";U===0&&_.push([k.lon,k.lat]),_.push([K,H],[V.lon,V.lat]);const ae=(Y+ut)/11;z+=ae,L.push({steps:[{name:U===0?"Local Street":k.label,distance:Y,duration:Y/11,maneuver:{type:U===0?"depart":"continue",modifier:"straight",location:[k.lon,k.lat],bearing_after:pt}},{name:V.label,distance:ut,duration:ut/11,maneuver:{type:"turn",modifier:Xt,location:[K,H],bearing_after:bt}},{name:V.label,distance:0,duration:0,maneuver:{type:"arrive",location:[V.lon,V.lat],bearing_after:bt}}]})}u={code:"Ok",routes:[{duration:z,geometry:{coordinates:_},legs:L}]}}}const h=u.routes[0],d=h.geometry.coordinates,f=[];let g=0;for(let _=0;_<d.length;_++){const[L,z]=d[_],{x:U,z:k}=this.projection.latLonToXZ(z,L);_>0&&(g+=Math.hypot(U-f[_-1].x,k-f[_-1].z)),f.push({lat:z,lon:L,x:U,z:k,cumDist:g})}const v=h.legs||[],p=[];let m=0;for(let _=0;_<v.length;_++){const L=v[_].steps||[],z=_===v.length-1;for(const U of L){const k=((D=U.maneuver)==null?void 0:D.type)||"continue";if(_>0&&k==="depart")continue;const[V,H]=((E=U.maneuver)==null?void 0:E.location)||[this.lon,this.lat],{x:K,z:Y}=this.projection.latLonToXZ(H,V),ut=!z&&k==="arrive"?((T=s[_])==null?void 0:T.name)||"Stop":null;p.push({instruction:ut?`Stop at ${ut}`:eM(U),roadName:ut||U.name||"",type:ut?"stop":k,modifier:((P=U.maneuver)==null?void 0:P.modifier)||"",bearingAfter:(S=U.maneuver)==null?void 0:S.bearing_after,x:K,z:Y,lat:H,lon:V,routeDist:m,distance:U.distance||0,duration:U.duration||0}),m+=U.distance||0}}const y=s.map(_=>{const L=this.projection.latLonToXZ(_.lat,_.lon);return{name:_.name||"Stop",subtitle:_.subtitle||"",category:_.category||"stop",lat:_.lat,lon:_.lon,x:L.x,z:L.z}});return this.route={points:f,steps:p,stops:y,totalDist:g,totalDuration:h.duration||g/12,destLabel:n,destLat:t,destLon:e},this.routeProgressDist=0,this.activeStepIdx=p.length>1?1:0,this.arrived=!1,this.lastSpokenStep=-1,this.isNavigating=!!o,f.length>=2&&(this.driveMode==="auto"&&(this.x=f[0].x,this.z=f[0].z,this.lat=f[0].lat,this.lon=f[0].lon),this.heading=_o(f[1].x-f[0].x,f[1].z-f[0].z),this.speedMps=this.isNavigating&&this.driveMode==="auto"?4:0),this.route}startNavigation(){if(!this.route)return;this.isNavigating=!0,this.arrived=!1,this.driveMode==="auto"&&this.speedMps<2&&(this.speedMps=4);const t=this.route.steps[this.activeStepIdx];t&&this._speak(`Starting navigation to ${this.route.destLabel}. ${t.instruction}`)}getRemainingSteps(){return this.route?this.route.steps.slice(Math.max(1,this.activeStepIdx)).map(t=>({...t,distFromHere:Math.max(0,t.routeDist-this.routeProgressDist)})):[]}reprojectRoute(){if(!this.route)return;let t=0;for(let e=0;e<this.route.points.length;e++){const n=this.route.points[e],s=this.projection.latLonToXZ(n.lat,n.lon);n.x=s.x,n.z=s.z,e>0&&(t+=Math.hypot(n.x-this.route.points[e-1].x,n.z-this.route.points[e-1].z)),n.cumDist=t}for(const e of this.route.steps){const n=this.projection.latLonToXZ(e.lat,e.lon);e.x=n.x,e.z=n.z}for(const e of this.route.stops||[]){const n=this.projection.latLonToXZ(e.lat,e.lon);e.x=n.x,e.z=n.z}}clearRoute(){this.route=null,this.isNavigating=!1,this.routeProgressDist=0,this.activeStepIdx=0,this.arrived=!1}_sampleRouteAt(t){const e=this.route.points;if(t<=0){const u=e.length>1?_o(e[1].x-e[0].x,e[1].z-e[0].z):this.heading;return{x:e[0].x,z:e[0].z,heading:u}}const n=e[e.length-1];if(t>=n.cumDist){const u=e[Math.max(0,e.length-2)];return{x:n.x,z:n.z,heading:_o(n.x-u.x,n.z-u.z)}}let s=0,r=e.length-1;for(;s<r-1;){const u=s+r>>1;e[u].cumDist<=t?s=u:r=u}const o=e[s],a=e[r],l=Math.max(.001,a.cumDist-o.cumDist),c=(t-o.cumDist)/l;return{x:o.x+(a.x-o.x)*c,z:o.z+(a.z-o.z)*c,heading:_o(a.x-o.x,a.z-o.z)}}_projectOntoRoute(){if(!this.route||this.route.points.length<2)return null;const t=this.route.points;let e=1/0,n=0;for(let s=0;s<t.length-1;s++){const r=t[s],o=t[s+1],a=o.x-r.x,l=o.z-r.z,c=a*a+l*l;if(c<1e-4)continue;const u=Math.max(0,Math.min(1,((this.x-r.x)*a+(this.z-r.z)*l)/c)),h=r.x+a*u,d=r.z+l*u,f=(this.x-h)**2+(this.z-d)**2;f<e&&(e=f,n=r.cumDist+Math.sqrt(c)*u)}return{alongDist:n,offRouteMeters:Math.sqrt(e)}}_speak(t){if(!(!this.voiceEnabled||!("speechSynthesis"in window)))try{window.speechSynthesis.cancel();const e=new SpeechSynthesisUtterance(t);e.rate=1.05,window.speechSynthesis.speak(e)}catch{}}update(t){const e=Math.min(t,.1);this.driveMode==="auto"?this._updateAutoDrive(e):this.driveMode==="manual"?this._updateManualDrive(e):this.driveMode==="gps"&&this._updateGpsDrive(e);const n=this.projection.xzToLatLon(this.x,this.z);return this.lat=n.lat,this.lon=n.lon,this._computeHudState()}_updateAutoDrive(t){if(!this.route||!this.isNavigating||this.arrived){this.speedMps=Math.max(0,this.speedMps-12*t),this.steer*=.85,this.braking=this.speedMps>.5;return}const e=this._sampleRouteAt(this.routeProgressDist),n=this._sampleRouteAt(Math.min(this.route.totalDist,this.routeProgressDist+24)),s=Math.abs(_r(e.heading,n.heading)),r=this.route.totalDist-this.routeProgressDist;let o=16*this.simSpeedMult;s>.45?o=Math.min(o,8.5*this.simSpeedMult):s>.2&&(o=Math.min(o,12.5*this.simSpeedMult)),r<45&&(o=Math.min(o,Math.max(3,r/45*12))),this.braking=o<this.speedMps-1.5;const a=this.braking?14:9;this.speedMps+=Math.sign(o-this.speedMps)*Math.min(Math.abs(o-this.speedMps),a*t),this.routeProgressDist+=this.speedMps*t,this.routeProgressDist>=this.route.totalDist&&(this.routeProgressDist=this.route.totalDist,this.arrived=!0,this.speedMps=0,this.braking=!0,this._speak("You have arrived at your destination."));const l=this._sampleRouteAt(this.routeProgressDist),c=this._sampleRouteAt(Math.min(this.route.totalDist,this.routeProgressDist+8)),u=_r(this.heading,c.heading);this.steer=Math.max(-1,Math.min(1,u*2.4)),this.x=l.x,this.z=l.z,this.heading=ch(this.heading,c.heading,Math.min(1,t*8.5))}_updateManualDrive(t){let s=0;this.keys.up&&(s+=1),this.keys.down&&(s-=1),this.braking=this.keys.brake||s<0&&this.speedMps>.5,this.keys.brake?this.speedMps-=Math.sign(this.speedMps)*Math.min(Math.abs(this.speedMps),26*t):s>0?this.speedMps=Math.min(34,this.speedMps+14*t):s<0?this.speedMps=Math.max(-10,this.speedMps-16*t):this.speedMps-=Math.sign(this.speedMps)*Math.min(Math.abs(this.speedMps),5.5*t);let r=0;this.keys.left&&(r-=1),this.keys.right&&(r+=1),this.steer+=(r-this.steer)*Math.min(1,t*11);const a=1.95*Math.min(1,Math.abs(this.speedMps)/6)*(this.speedMps>=0?1:-1);if(this.heading+=this.steer*a*t,this.x+=Math.sin(this.heading)*this.speedMps*t,this.z-=Math.cos(this.heading)*this.speedMps*t,this.route){const l=this._projectOntoRoute();l&&(this.routeProgressDist=l.alongDist,this.route.totalDist-this.routeProgressDist<18&&(this.arrived=!0))}}_updateGpsDrive(t){if(!this.gpsTarget){this.speedMps*=.9,this.steer*=.9;return}const e=this.gpsTarget.x-this.x,n=this.gpsTarget.z-this.z,s=Math.min(1,t*5.5);this.x+=e*s,this.z+=n*s;const r=_r(this.heading,this.gpsTarget.heading);if(this.steer=Math.max(-1,Math.min(1,r*2)),this.heading=ch(this.heading,this.gpsTarget.heading,Math.min(1,t*6)),this.speedMps+=(this.gpsTarget.speedMps-this.speedMps)*Math.min(1,t*5),this.braking=!1,this.route){const o=this._projectOntoRoute();o&&(this.routeProgressDist=o.alongDist,this.route.totalDist-this.routeProgressDist<22&&(this.arrived=!0))}}_computeHudState(){if(!this.route)return{hasRoute:!1,speedMps:Math.abs(this.speedMps),heading:this.heading};const t=this.route.steps;let e=t.length-1;for(let c=1;c<t.length;c++)if(t[c].routeDist>this.routeProgressDist+6){e=c;break}this.activeStepIdx=e;const n=t[e]||t[t.length-1],s=Math.max(0,((n==null?void 0:n.routeDist)??this.route.totalDist)-this.routeProgressDist);this.isNavigating&&s<120&&e!==this.lastSpokenStep&&!this.arrived&&n&&(this.lastSpokenStep=e,this._speak(`In ${Math.round(s)} meters, ${n.instruction}`));const r=Math.max(0,this.route.totalDist-this.routeProgressDist),o=this.route.totalDist>0?r/this.route.totalDist:0,a=this.route.totalDuration*o,l=t[e+1]||null;return{hasRoute:!0,isNavigating:this.isNavigating,arrived:this.arrived,destLabel:this.route.destLabel,stops:this.route.stops||[],instruction:this.arrived?`Arrived at ${this.route.destLabel}`:(n==null?void 0:n.instruction)||"Follow route",roadName:(n==null?void 0:n.roadName)||"",maneuverType:this.arrived?"arrive":(n==null?void 0:n.type)||"continue",maneuverModifier:(n==null?void 0:n.modifier)||"",thenType:l&&!this.arrived?l.type:null,thenModifier:l&&!this.arrived?l.modifier:null,distToTurn:s,remainingDist:r,remainingSec:a,speedMps:Math.abs(this.speedMps),heading:this.heading}}}class iM{constructor(t){this.canvas=t,this.ctx=t.getContext("2d"),this._vec=new I,this._resize(),window.addEventListener("resize",()=>this._resize())}_resize(){const t=Math.min(window.devicePixelRatio||1,2);this.w=window.innerWidth,this.h=window.innerHeight,this.canvas.width=Math.round(this.w*t),this.canvas.height=Math.round(this.h*t),this.ctx.setTransform(t,0,0,t,0,0)}render(t,e,n,s,r,o=null,a=100){const l=this.ctx;l.clearRect(0,0,this.w,this.h),t.updateMatrixWorld();const c=[{x:0,y:0,w:Math.min(410,this.w*.44),h:155},{x:this.w-80,y:0,w:80,h:320},{x:0,y:this.h-105,w:96,h:105},{x:this.w*.5-220,y:this.h-92,w:440,h:92}],u=Math.max(420,Math.min(2800,a*2.2)),h=a>=1050?4:a>=480?3:1,d=[],f=(x,D=0,E=!1)=>{if(!E&&!x.isPoi&&(x.priority||1)<h)return;const T=Math.hypot(x.x-n,x.z-s);if(T<22||T>u||(this._vec.set(x.x,x.y??3,x.z),this._vec.project(t),this._vec.z<-1||this._vec.z>1))return;const P=(this._vec.x*.5+.5)*this.w,S=(-this._vec.y*.5+.5)*this.h;if(P<50||P>this.w-50||S<36||S>this.h-45)return;const _=((x.priority||1)+D)*1e3-T;d.push({item:x,sx:P,sy:S,dist:T,score:_})};if(o!=null&&o.steps){for(const x of o.steps)if(x.type==="arrive"&&o.destLabel)f({name:o.destLabel,x:x.x,z:x.z,y:12,priority:10,isDest:!0},0,!0);else if(x.roadName){const D=x.roadName.replace(/\bStreet\b/g,"St").replace(/\bAvenue\b/g,"Ave").replace(/\bBoulevard\b/g,"Blvd");f({name:D,x:x.x,z:x.z,y:4,priority:8},0,!0)}}if(e)for(const x of e)f(x);d.sort((x,D)=>D.score-x.score);const g="600 12px -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Google Sans', 'Segoe UI', Roboto, sans-serif";l.font=g,l.textAlign="center",l.textBaseline="middle";const v=new Set;let p=0,m=0;const y=10,M=4;for(const x of d){if(p>=y)break;if(x.item.isPoi&&m>=M||v.has(x.item.name))continue;const D=Math.ceil(l.measureText(x.item.name).width),E=!!(x.item.isPoi||x.item.isDest),T=E?12:11,P=E?14:0,S=D+T*2+P,_=25,L={x:x.sx-S*.5-10,y:x.sy-_*.5-8,w:S+20,h:_+16};let z=!1;for(const Y of c)if(L.x<Y.x+Y.w&&L.x+L.w>Y.x&&L.y<Y.y+Y.h&&L.y+L.h>Y.y){z=!0;break}if(z)continue;c.push(L),v.add(x.item.name),p++,x.item.isPoi&&m++;const U=x.dist>270?Math.max(.42,1-(x.dist-270)/150):.96;l.save(),l.globalAlpha=U;const k=x.sx-S*.5,V=x.sy-_*.5,H=_*.5;l.shadowColor=r.isDark?"rgba(0,0,0,0.52)":"rgba(24,34,48,0.22)",l.shadowBlur=9,l.shadowOffsetY=2,l.beginPath(),l.moveTo(k+H,V),l.lineTo(k+S-H,V),l.quadraticCurveTo(k+S,V,k+S,V+H),l.quadraticCurveTo(k+S,V+_,k+S-H,V+_),l.lineTo(k+H,V+_),l.quadraticCurveTo(k,V+_,k,V+H),l.quadraticCurveTo(k,V,k+H,V),l.closePath();const K=x.item.isHighway;l.fillStyle=K?r.labelHighwayBg:r.labelBg,l.fill(),l.shadowBlur=0,l.shadowOffsetY=0,l.strokeStyle=K?r.labelHighwayBorder:r.labelBorder,l.lineWidth=1,l.stroke(),E?(l.fillStyle=x.item.isDest?"#ea4335":x.item.poiColor||"#1a73e8",l.beginPath(),l.arc(k+12.5,x.sy,4.5,0,Math.PI*2),l.fill(),l.fillStyle=r.labelText,l.textAlign="left",l.fillText(x.item.name,k+21.5,x.sy+.5),l.textAlign="center"):(l.fillStyle=K?r.labelHighwayText:r.labelText,l.fillText(x.item.name,x.sx,x.sy+.5)),l.restore()}}}const Sh=[{z:14,radius:3,renderOrder:-90,minBytes:1e3,minAlt:780,maxAlt:1/0},{z:16,radius:2,renderOrder:-88,minBytes:1200,minAlt:0,maxAlt:2200},{z:18,radius:2,renderOrder:-86,minBytes:2800,minAlt:0,maxAlt:880},{z:19,radius:2,renderOrder:-84,minBytes:3e3,minAlt:0,maxAlt:360}];class sM{constructor(t,e,n=16){this.scene=t,this.projection=e,this.maxAnisotropy=Math.max(4,Math.min(16,n||16)),this.group=new Ee,this.group.visible=!1,this.scene.add(this.group),this.tierGroups=new Map;for(const s of Sh){const r=new Ee;this.group.add(r),this.tierGroups.set(s.z,r)}this.enabled=!1,this.tiles=new Map,this.lastCenterKeys=new Map}setEnabled(t){this.enabled=!!t,this.group.visible=this.enabled,this.enabled||this.lastCenterKeys.clear()}reset(){for(const t of this.tiles.values())this._disposeEntry(t);this.tiles.clear(),this.lastCenterKeys.clear()}_disposeEntry(t){var e;t.abortController&&t.abortController.abort(),t.mesh&&((this.tierGroups.get(t.z)||this.group).remove(t.mesh),t.mesh.geometry.dispose(),(e=t.mesh.material.map)==null||e.dispose(),t.mesh.material.dispose(),t.mesh=null)}updateAround(t,e,n=100){if(this.enabled)for(const s of Sh){const r=n>=s.minAlt&&n<=s.maxAlt,o=this.tierGroups.get(s.z);if(o&&(o.visible=r),!r)continue;const a=xd(t,e,s.z),l=`${s.z}/${a.x}/${a.y}`;if(l===this.lastCenterKeys.get(s.z))continue;this.lastCenterKeys.set(s.z,l);const c=[];for(let u=-s.radius;u<=s.radius;u++)for(let h=-s.radius;h<=s.radius;h++)c.push([u,h,u*u+h*h]);c.sort((u,h)=>u[2]-h[2]);for(const[u,h]of c){const d=a.x+u,f=a.y+h,g=`${s.z}/${d}/${f}`;this.tiles.has(g)||this._loadTile(s,d,f,g)}for(const[u,h]of this.tiles.entries()){if(h.z!==s.z)continue;Math.max(Math.abs(h.tx-a.x),Math.abs(h.ty-a.y))>s.radius+2&&(this._disposeEntry(h),this.tiles.delete(u))}}}async _loadTile(t,e,n,s){var p;const r=new AbortController,o={tx:e,ty:n,z:t.z,mesh:null,abortController:r};this.tiles.set(s,o);const a=Is(e,n,t.z,0,0,1),l=Is(e,n,t.z,1,1,1),c=this.projection.latLonToXZ(a.lat,a.lon),u=this.projection.latLonToXZ(l.lat,l.lon),h=Math.abs(u.x-c.x),d=Math.abs(u.z-c.z),f=(c.x+u.x)*.5,g=(c.z+u.z)*.5,v=`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${t.z}/${n}/${e}`;try{const m=await fetch(v,{mode:"cors",signal:r.signal});if(!m.ok||!this.tiles.has(s))return;const y=await m.blob();if(y.size<t.minBytes||!this.tiles.has(s))return;const M=await createImageBitmap(y);if(!this.tiles.has(s)){(p=M.close)==null||p.call(M);return}const x=new Ze(M);x.flipY=!1,x.wrapS=Yn,x.wrapT=Yn,x.colorSpace=nn,x.generateMipmaps=!0,x.minFilter=Ti,x.magFilter=On,x.anisotropy=this.maxAnisotropy,x.needsUpdate=!0;const D=t.z>=18?.06:.16,E=new Hn(h+D,d+D);E.rotateX(-Math.PI/2);const T=E.attributes.uv;for(let L=0;L<T.count;L++)T.setY(L,1-T.getY(L));T.needsUpdate=!0;const P=new he({map:x,toneMapped:!1,depthWrite:!1}),S=new Jt(E,P);S.position.set(f,0,g),S.renderOrder=t.renderOrder,(this.tierGroups.get(t.z)||this.group).add(S),o.mesh=S}catch{}}}const $i={sf:{lat:37.7897,lon:-122.4014,label:"San Francisco",destLat:37.8024,destLon:-122.4058,destName:"Coit Tower"},sfWaterfront:{lat:37.7959,lon:-122.3982,label:"Embarcadero, SF",destLat:37.7932,destLon:-122.3922,destName:"Ferry Building Waterfront"},sfBay:{lat:37.7916,lon:-122.3905,label:"Rincon Park & Bay",destLat:37.7966,destLon:-122.3955,destName:"Ferry Building Pier"},seattleInterchange:{lat:47.7346,lon:-122.3257,label:"I-5 & NE 145th St",destLat:47.7302,destLon:-122.3256,destName:"I-5 Southbound"},nyc:{lat:40.758,lon:-73.9855,label:"Manhattan",destLat:40.7484,destLon:-73.9857,destName:"Empire State Bldg"},miami:{lat:25.7781,lon:-80.1304,label:"Miami Beach",destLat:25.7907,destLon:-80.13,destName:"Lincoln Road"},tokyo:{lat:35.6595,lon:139.7004,label:"Shibuya, Tokyo",destLat:35.6762,destLon:139.6993,destName:"Meiji Jingu"},paris:{lat:48.8738,lon:2.295,label:"Paris",destLat:48.8584,destLon:2.2945,destName:"Eiffel Tower"}},Ur=[{id:"chase",label:"3D"},{id:"drone",label:"Top"},{id:"low",label:"Low"}],wh=[1,1.5,2.5,4],rM=.22,oM=22,lc=18e3,Vc="drive3d_recent_places_v1",jo={gas:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 20V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14M3 20h13M7 8h5v4H7zM15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0v-7l-3-3"/></svg>',coffee:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8zM6 2v3M10 2v3M14 2v3"/></svg>',food:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',ev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',parking:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',grocery:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"/></svg>',landmark:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',place:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',stop:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>'},aM=document.getElementById("viewport"),lM=document.getElementById("labels-canvas"),cM=document.getElementById("explore-bar"),Ed=document.getElementById("explore-search-trigger"),uM=document.getElementById("btn-locate"),hM=document.getElementById("search-sheet"),dM=document.getElementById("btn-search-back"),xn=document.getElementById("search-input"),Jo=document.getElementById("btn-search-clear"),Nr=document.getElementById("search-idle-body"),Or=document.getElementById("search-results-body"),To=document.getElementById("search-status"),cc=document.getElementById("search-results-list"),fM=document.getElementById("recent-section"),bh=document.getElementById("recent-list"),pM=document.getElementById("btn-clear-recents"),Eh=document.getElementById("suggested-list"),mM=document.getElementById("preview-header"),gM=document.getElementById("btn-preview-back"),xM=document.getElementById("preview-origin-label"),vM=document.getElementById("preview-dest-header"),_M=document.getElementById("btn-preview-stop-icon"),MM=document.getElementById("nav-banner-wrap"),Td=document.getElementById("btn-turn-card"),yM=document.getElementById("maneuver-icon"),SM=document.getElementById("maneuver-dist"),wM=document.getElementById("maneuver-road"),bM=document.getElementById("maneuver-sub"),Th=document.getElementById("then-pill"),EM=document.getElementById("then-icon"),TM=document.getElementById("steps-sheet"),AM=document.getElementById("btn-steps-close"),nl=document.getElementById("steps-list"),CM=document.getElementById("along-route-sheet"),RM=document.getElementById("btn-along-close"),pi=document.getElementById("along-input"),Br=document.getElementById("btn-along-clear"),Ao=document.getElementById("along-status"),Uo=document.getElementById("along-results-list"),uc=document.getElementById("btn-along-route"),hc=document.getElementById("btn-voice"),PM=document.getElementById("voice-icon-off"),LM=document.getElementById("voice-icon-on"),Ki=document.getElementById("btn-overview"),dc=document.getElementById("btn-layers"),Js=document.getElementById("btn-gps-fab"),DM=document.getElementById("btn-zoom-in"),IM=document.getElementById("btn-zoom-out"),FM=document.getElementById("layers-popover"),UM=document.getElementById("btn-layers-close"),Ad=document.getElementById("opt-map-standard"),Cd=document.getElementById("opt-map-satellite"),NM=document.getElementById("sim-speed-row"),Ah=document.getElementById("btn-sim-speed"),Ko=document.getElementById("gps-dot"),Wc=document.getElementById("location-label"),il=document.getElementById("fps-badge"),sl=document.getElementById("toast"),Rd=document.getElementById("btn-recenter"),OM=document.getElementById("speed-circle"),BM=document.getElementById("speed-value"),zM=document.getElementById("preview-sheet"),kM=document.getElementById("preview-dest-title"),GM=document.getElementById("preview-dest-sub"),Xc=document.getElementById("preview-eta"),qc=document.getElementById("preview-dist"),$c=document.getElementById("preview-arrival"),Ch=document.getElementById("preview-stops-row"),HM=document.getElementById("btn-start-nav"),VM=document.getElementById("btn-preview-add-stop"),WM=document.getElementById("btn-cancel-preview"),XM=document.getElementById("nav-trip-wrap"),qM=document.getElementById("nav-drawer"),$M=document.getElementById("drawer-stops-section"),YM=document.getElementById("drawer-stops-list"),ZM=document.getElementById("btn-drawer-custom-search"),jM=document.getElementById("btn-drawer-steps"),JM=document.getElementById("btn-drawer-overview"),KM=document.getElementById("btn-drawer-end"),Pd=document.getElementById("btn-trip-expand"),QM=document.getElementById("eta-value"),rl=document.getElementById("trip-stop-badge"),ty=document.getElementById("rem-dist-value"),ey=document.getElementById("arrival-clock"),Ld=document.getElementById("btn-end-nav"),ny=document.getElementById("wasd-hint"),iy=document.getElementById("attribution-text"),fc=new URLSearchParams(window.location.search),Oe=fc.get("snapshot");let $e="explore",sr="navigating",Fs=!1,Us=!1,Ai=!1,En=!1,Xe=[],zn=null,Yi=fc.get("theme")==="day"?"day":fc.get("theme")==="night"||Oe==="night"||Oe==="interchange"?"night":"day",te=vd[Yi],ca=Oe==="interchange"?2:0,ol=1,No="puck",oi=!1,Mr=1,Ks=1,kn=0,Gn=0,jn=0,Jn=0,Nn=0,Fn=0;const sy=window.innerWidth<=960||(navigator.maxTouchPoints||0)>0,je=new kv({antialias:!0,powerPreference:"high-performance"});je.setPixelRatio(Math.min(window.devicePixelRatio,sy?1.5:2));je.setSize(window.innerWidth,window.innerHeight);je.toneMapping=Oh;je.toneMappingExposure=te.isDark?1.24:1.22;je.outputColorSpace=nn;aM.appendChild(je.domElement);const Dd=je.getContext(),Rh=Dd.getExtension("WEBGL_debug_renderer_info"),ry=Rh?String(Dd.getParameter(Rh.UNMASKED_RENDERER_WEBGL)):"",Yc=/SwiftShader|llvmpipe|Software/i.test(ry);Yc&&je.setPixelRatio(1);const ze=new lp;ze.background=new Rt(te.fogColor);ze.fog=new Ic(te.fogColor,te.fogNear,te.fogFar);const ke=new wn(48,window.innerWidth/window.innerHeight,3.5,14e3),Ns=Wv(te);ze.add(Ns);const Oo=new Jp(te.hemiSky,te.hemiGround,te.hemiIntensity);ze.add(Oo);const is=new tm(te.sunColor,te.sunIntensity);is.position.set(...te.sunPos);ze.add(is);ze.add(is.target);const pc=new em(te.ambientColor,te.ambientIntensity);ze.add(pc);const Gr=new Vv($i.sf.lat,$i.sf.lon),ht=new nM(Gr),Tn=new K_(ze,Gr,te,()=>{});Oe&&(Tn.offlineOnly=!0);const ss=new sM(ze,Gr,je.capabilities.getMaxAnisotropy()),Id=new Q_(ze),an=new tM(ze,te),oy=new iM(lM);let Ph=null;function hn(i,t=2400){sl.textContent=i,sl.classList.remove("hidden"),clearTimeout(Ph),Ph=setTimeout(()=>sl.classList.add("hidden"),t)}function ua(i){return new Date(Date.now()+i*1e3).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}function Fd(){try{const i=localStorage.getItem(Vc),t=i?JSON.parse(i):[];return Array.isArray(t)?t.slice(0,4):[]}catch{return[]}}function ay(i){try{const t=Fd().filter(e=>e.name!==i.name);t.unshift({name:i.name,subtitle:i.subtitle||"",category:i.category||"place",lat:i.lat,lon:i.lon}),localStorage.setItem(Vc,JSON.stringify(t.slice(0,4)))}catch{}}function De(i){$e=i,document.body.dataset.uxState=i;const t=i==="explore",e=i==="search",n=i==="preview",s=i==="navigating",r=i==="along-route",o=s||r;cM.classList.toggle("hidden",!t),hM.classList.toggle("hidden",!e),mM.classList.toggle("hidden",!n),zM.classList.toggle("hidden",!n),MM.classList.toggle("hidden",!o),XM.classList.toggle("hidden",!o),CM.classList.toggle("hidden",!r),uc.classList.toggle("hidden",!o),hc.classList.toggle("hidden",!o),Ki.classList.toggle("hidden",!o),Js.classList.toggle("hidden",o),uc.classList.toggle("active",r),o||(cs(!1),us(!1)),r||(an.clearCandidatePins(),document.querySelectorAll(".along-cat-pill").forEach(a=>a.classList.remove("active"))),n?(En=!0,Ki.classList.add("active"),zr(!0)):s&&(En=!1,Ki.classList.remove("active"),zr(!1)),Xn()}function zr(i=!1){kn=0,Gn=0,jn=0,Jn=0,Nn=0,Fn=0,i&&(Ks=1)}function mi(i){Ai=!!i,FM.classList.toggle("hidden",!Ai),dc.classList.toggle("active",Ai),dc.setAttribute("aria-expanded",String(Ai))}function cs(i){Fs=!!i,TM.classList.toggle("hidden",!Fs),Td.setAttribute("aria-expanded",String(Fs)),Fs&&(hy(),$e==="along-route"&&De("navigating"))}function us(i){Us=!!i,qM.classList.toggle("hidden",!Us),Pd.setAttribute("aria-expanded",String(Us)),Us&&fa()}function Xn(){const t=Math.hypot(kn,Gn)>8||Math.abs(Nn)>.14||Math.abs(Fn)>.12||En&&($e==="navigating"||$e==="along-route");Rd.classList.toggle("hidden",!t)}function ha(i){Yi=i==="night"?"night":"day",te=vd[Yi],document.documentElement.setAttribute("data-theme",Yi),document.querySelectorAll("[data-theme-opt]").forEach(t=>{t.classList.toggle("active",t.dataset.themeOpt===Yi)}),je.toneMappingExposure=te.isDark?1.24:1.22,ze.background.setHex(te.fogColor),ze.fog.color.setHex(te.fogColor),ze.fog.near=te.fogNear,ze.fog.far=te.fogFar,Ns.material.uniforms.uTopColor.value.setHex(te.skyTop),Ns.material.uniforms.uHorizonColor.value.setHex(te.skyHorizon),Ns.material.uniforms.uSunDir.value.set(...te.sunPos).normalize(),Ns.material.uniforms.uIsDark.value=te.isDark?1:0,Oo.color.setHex(te.hemiSky),Oo.groundColor.setHex(te.hemiGround),Oo.intensity=te.hemiIntensity,is.color.setHex(te.sunColor),is.intensity=te.sunIntensity,pc.color.setHex(te.ambientColor),pc.intensity=te.ambientIntensity,Tn.applyTheme(te),an.applyTheme(te)}function Hr(i,t=!1){oi=!!i,Ad.classList.toggle("active",!oi),Cd.classList.toggle("active",oi),ss.setEnabled(oi),Tn.setSatelliteMode(oi),oi&&ss.updateAround(ht.lat,ht.lon),iy.textContent=oi?"© OpenStreetMap · OpenFreeMap · Esri Imagery · OSRM":"© OpenStreetMap · OpenFreeMap · OSRM",t||hn(oi?"Satellite Hybrid on":"3D Vector Map on",1800)}function da(i){const t=Ur.findIndex(e=>e.id===i);t<0||(ca=t,En=!1,Ki.classList.remove("active"),document.querySelectorAll("[data-cam-opt]").forEach(e=>{e.classList.toggle("active",e.dataset.camOpt===i)}),Xn())}function Ud(i){Ks=Math.max(rM,Math.min(oM,i))}function rs(i){Ud(Ks*i)}let Hs=null,Zc=!1,Lh=!1;function Nd(i){if(!i||ht.driveMode!=="gps")return;const t=ht.ingestGpsFix(i);t!=null&&t.ignored||(t!=null&&t.jumped&&(Tn.reset(),ss.reset(),ht.reprojectRoute(),ht.route&&an.setRoute(ht.route.points,ht.route.steps,ht.route.stops)),Ko.classList.add("live"),Js.classList.add("active"),Wc.textContent=`GPS · ${i.lat.toFixed(4)}, ${i.lon.toFixed(4)}`)}function ui(i,{explicit:t=!0}={}){t&&(Zc=!0),ht.driveMode=i,document.querySelectorAll("[data-mode]").forEach(e=>{e.classList.toggle("active",e.dataset.mode===i)}),NM.classList.toggle("hidden",i!=="auto"),ny.classList.toggle("hidden",i!=="manual"),i==="gps"?(Hs&&Nd(Hs),ht.startGpsWatch((e,n)=>{ht.driveMode==="gps"&&(n!=null&&n.jumped&&(Tn.reset(),ss.reset(),ht.reprojectRoute(),ht.route&&an.setRoute(ht.route.points,ht.route.steps,ht.route.stops)),Ko.classList.add("live"),Js.classList.add("active"),Wc.textContent=`GPS · ${e.lat.toFixed(4)}, ${e.lon.toFixed(4)}`)},()=>{Hs||hn("Live GPS unavailable; using Simulation mode",2800)})):(ht.stopGpsWatch(),Ko.classList.remove("live"),Js.classList.remove("active"))}function Od(i){No=i==="car"?"car":"puck",Id.setAvatarMode(No),document.querySelectorAll("[data-avatar-opt]").forEach(t=>{t.classList.toggle("active",t.dataset.avatarOpt===No)})}async function Ei(i,t,e="Destination",n="",s={}){var a;const{autoStart:r=!1,keepStops:o=!1}=s;o||(Xe=[]),zn={lat:i,lon:t,name:e,subtitle:n};try{const l=await ht.computeRoute(i,t,e,Xe,{autoStart:r});an.setRoute(l.points,l.steps,l.stops),vM.textContent=e,kM.textContent=e;const c=(a=l.steps.find(u=>u.roadName&&u.type!=="depart"))==null?void 0:a.roadName;GM.textContent=n||(c?`Fastest route · via ${c}`:"Fastest driving route"),Xc.textContent=la(l.totalDuration),qc.textContent=Ii(l.totalDist),$c.textContent=ua(l.totalDuration),fa(),De(r?"navigating":"preview"),gn=!1}catch(l){hn(l.message||"Could not compute route",3e3)}}function ly(){ht.route&&(ht.startNavigation(),De("navigating"),hn(`Navigating to ${ht.route.destLabel}`,2e3))}function Qs(i=!1){ht.clearRoute(),an.clear(),Xe=[],zn=null,En=!1,De("explore"),i||hn("Navigation ended",1800)}async function cy(i){if(!zn)return;if(Xe.some(s=>s.name===i.name&&Math.hypot(s.lat-i.lat,s.lon-i.lon)<2e-4)){hn(`${i.name} is already on your route`,2e3);return}Xe.push({name:i.name,subtitle:i.subtitle||"",category:i.category||"stop",lat:i.lat,lon:i.lon});const t=ht.isNavigating,e=await ht.computeRoute(zn.lat,zn.lon,zn.name,Xe,{autoStart:t});an.setRoute(e.points,e.steps,e.stops),Xc.textContent=la(e.totalDuration),qc.textContent=Ii(e.totalDist),$c.textContent=ua(e.totalDuration),fa(),De(t?"navigating":"preview");const n=i.detourMins?` (+${i.detourMins} min)`:"";hn(`Added stop: ${i.name}${n}`,2600)}async function uy(i){if(!zn||i<0||i>=Xe.length)return;const[t]=Xe.splice(i,1),e=ht.isNavigating,n=await ht.computeRoute(zn.lat,zn.lon,zn.name,Xe,{autoStart:e});an.setRoute(n.points,n.steps,n.stops),Xc.textContent=la(n.totalDuration),qc.textContent=Ii(n.totalDist),$c.textContent=ua(n.totalDuration),fa(),hn(`Removed stop: ${t.name}`,2e3)}function fa(){const i=t=>{t.innerHTML="";for(let e=0;e<Xe.length;e++){const n=Xe[e],s=document.createElement("span");s.className="stop-chip",s.innerHTML='<span></span><button class="stop-chip-remove" aria-label="Remove stop">×</button>',s.querySelector("span").textContent=`Stop: ${n.name}`,s.querySelector("button").addEventListener("click",r=>{r.stopPropagation(),uy(e)}),t.appendChild(s)}};i(Ch),Ch.classList.toggle("hidden",Xe.length===0),i(YM),$M.classList.toggle("hidden",Xe.length===0),Xe.length>0?(rl.textContent=Xe.length===1?`via ${Xe[0].name}`:`${Xe.length} stops`,rl.classList.remove("hidden")):rl.classList.add("hidden")}async function Qo(i,t,e,n=!1){ht.clearRoute(),an.clear(),Xe=[],zn=null,zr(!0),ht.setPosition(i,t,0,!0),Tn.reset(),ss.reset(),Tn.updateAround(i,t,ht.x,ht.z,100),ss.updateAround(i,t,100),Wc.textContent=e,xM.textContent=n?"Your GPS Location":e,!n&&ht.driveMode==="gps"&&ui("auto",{explicit:!0}),Ko.classList.toggle("live",n),Js.classList.toggle("active",n),De("explore")}async function pa(i=!1){if(Hs){const t=Hs,e=`${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}`;return await Qo(t.lat,t.lon,`GPS · ${e}`,!0),t.heading!==null&&Number.isFinite(t.heading)&&(ht.heading=t.heading),ui("gps",{explicit:!i}),i||hn("Centered on your GPS location",2400),!0}i||hn("Locating your GPS...",2e3);try{const t=await ht.locateOnce();if(i&&(Zc||ht.isNavigating))return!1;const e=`${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}`;return await Qo(t.lat,t.lon,`GPS · ${e}`,!0),t.heading!==null&&(ht.heading=t.heading),ui("gps",{explicit:!i}),hn("Centered on your GPS location",2400),!0}catch{return i||hn("GPS unavailable in this browser",2600),!1}}function mc(i,t,e=30){const n=(t||"").toLowerCase();return i==="arrive"?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>`:i==="stop"?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="7"/></svg>`:i==="roundabout"||i==="rotary"?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 20v-4M16 12h5m-3-3 3 3-3 3"/></svg>`:n.includes("uturn")?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20V9a5 5 0 0 0-10 0v6"/><path d="m4 12 3 3 3-3"/></svg>`:n.includes("right")?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20v-7a4 4 0 0 1 4-4h7"/><path d="m14 5 4 4-4 4"/></svg>`:n.includes("left")?`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20v-7a4 4 0 0 0-4-4H6"/><path d="m10 5-4 4 4 4"/></svg>`:`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5"/><path d="m7 10 5-5 5 5"/></svg>`}function hy(){const i=ht.getRemainingSteps();if(nl.innerHTML="",!i.length){nl.innerHTML='<div class="search-status">No upcoming turns</div>';return}for(const t of i){const e=document.createElement("div");e.className="step-row";const n=t.type==="stop";e.innerHTML=`
      <div class="step-icon ${n?"stop":""}">${mc(t.type,t.modifier,16)}</div>
      <div class="step-text"></div>
      <div class="step-dist"></div>
    `,e.querySelector(".step-text").textContent=t.instruction,e.querySelector(".step-dist").textContent=Ii(t.distFromHere),nl.appendChild(e)}}function gc(i,t){const e=document.createElement("button");e.className="place-row";const n=i.category||"place";return e.innerHTML=`
    <div class="place-badge ${n}">${jo[n]||jo.place}</div>
    <div class="place-info">
      <div class="place-name"></div>
      <div class="place-sub"></div>
    </div>
    <span class="place-dist"></span>
  `,e.querySelector(".place-name").textContent=i.name,e.querySelector(".place-sub").textContent=i.subtitle||`${i.lat.toFixed(4)}, ${i.lon.toFixed(4)}`,e.querySelector(".place-dist").textContent=Number.isFinite(i.distMeters)?Ii(i.distMeters):"",e.addEventListener("click",()=>t(i)),e}function Bd(){const i=Fd();bh.innerHTML="",fM.classList.toggle("hidden",i.length===0);for(const e of i)bh.appendChild(gc(e,ta));Eh.innerHTML="";const t=ht._offlinePlaceFallback("",null).slice(0,4);for(const e of t)Eh.appendChild(gc(e,ta))}function Vr(i="",t=null){mi(!1),De("search"),Bd(),xn.value=i,Jo.classList.toggle("hidden",!i),i?jc(i,t):(Nr.classList.remove("hidden"),Or.classList.add("hidden"),setTimeout(()=>xn.focus(),40))}let Dh=null;async function jc(i,t=null){const e=i.trim();if(!e){Nr.classList.remove("hidden"),Or.classList.add("hidden");return}Nr.classList.add("hidden"),Or.classList.remove("hidden"),To.textContent="Searching nearby...",To.classList.remove("hidden"),cc.innerHTML="";const n=await ht.searchPlaces(e,t);if(To.classList.toggle("hidden",n.length>0),!n.length){To.textContent=`No places found for "${e}"`;return}for(const s of n)cc.appendChild(gc(s,ta))}function ta(i){ay(i),xn.blur(),Ei(i.lat,i.lon,i.name,i.subtitle||"")}function rr(i="",t=null){ht.route&&(sr=$e==="preview"?"preview":"navigating",mi(!1),cs(!1),us(!1),De("along-route"),pi.value=i,Br.classList.toggle("hidden",!i),i||t?ea(i||t,t):ea("coffee","coffee"))}let Ih=null;async function ea(i,t=null){const e=(i||"").trim();if(document.querySelectorAll(".along-cat-pill").forEach(s=>{s.classList.toggle("active",!!t&&s.dataset.cat===t)}),!e){Uo.innerHTML="",an.clearCandidatePins();return}Ao.textContent=`Finding ${t||e} along your route...`,Ao.classList.remove("hidden"),Uo.innerHTML="";const n=await ht.searchAlongRoute(e,t);if(Ao.classList.toggle("hidden",n.length>0),!n.length){Ao.textContent=`No "${e}" found along your route`,an.clearCandidatePins();return}an.setCandidatePins(n);for(const s of n){const r=document.createElement("div");r.className="along-card";const o=s.category||"stop";r.innerHTML=`
      <div class="place-badge ${o}">${jo[o]||jo.stop}</div>
      <div class="along-card-info">
        <div class="along-card-name"></div>
        <div class="along-card-meta">
          <span class="detour-pill"></span>
          <span class="along-sub"></span>
        </div>
      </div>
      <button class="btn-add-stop">+ Add</button>
    `,r.querySelector(".along-card-name").textContent=s.name,r.querySelector(".detour-pill").textContent=`+${s.detourMins} min`,r.querySelector(".along-sub").textContent=`${Ii(s.aheadMeters)} ahead`,r.querySelector(".btn-add-stop").addEventListener("click",()=>cy(s)),Uo.appendChild(r)}}Ed.addEventListener("click",i=>{i.target.closest("#btn-locate")||Vr()});Ed.addEventListener("keydown",i=>{(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),Vr())});document.querySelectorAll(".cat-chip, .search-cat-tile").forEach(i=>{i.addEventListener("click",()=>{Vr(i.dataset.query,i.dataset.cat)})});dM.addEventListener("click",()=>{xn.blur(),De("explore")});Jo.addEventListener("click",()=>{xn.value="",Jo.classList.add("hidden"),Nr.classList.remove("hidden"),Or.classList.add("hidden"),xn.focus()});pM.addEventListener("click",()=>{localStorage.removeItem(Vc),Bd()});xn.addEventListener("input",()=>{const i=xn.value;if(Jo.classList.toggle("hidden",!i),clearTimeout(Dh),!i.trim()){Nr.classList.remove("hidden"),Or.classList.add("hidden");return}Dh=setTimeout(()=>jc(i),280)});xn.addEventListener("keydown",i=>{if(i.key==="Enter"){const t=cc.querySelector(".place-row");t?t.click():xn.value.trim()&&jc(xn.value)}else i.key==="Escape"&&(xn.blur(),De("explore"))});gM.addEventListener("click",()=>Qs(!0));WM.addEventListener("click",()=>Qs(!0));HM.addEventListener("click",ly);VM.addEventListener("click",()=>rr());_M.addEventListener("click",()=>rr());Td.addEventListener("click",()=>cs(!Fs));AM.addEventListener("click",()=>cs(!1));Pd.addEventListener("click",()=>us(!Us));Ld.addEventListener("click",()=>Qs(!1));KM.addEventListener("click",()=>Qs(!1));jM.addEventListener("click",()=>{us(!1),cs(!0)});JM.addEventListener("click",()=>{us(!1),Jc()});ZM.addEventListener("click",()=>{rr(),setTimeout(()=>pi.focus(),50)});document.querySelectorAll(".drawer-stop-btn[data-cat]").forEach(i=>{i.addEventListener("click",()=>rr(i.dataset.query,i.dataset.cat))});uc.addEventListener("click",()=>{$e==="along-route"?De(sr):rr()});RM.addEventListener("click",()=>De(sr));Br.addEventListener("click",()=>{pi.value="",Br.classList.add("hidden"),Uo.innerHTML="",an.clearCandidatePins(),pi.focus()});pi.addEventListener("input",()=>{const i=pi.value;Br.classList.toggle("hidden",!i),clearTimeout(Ih),Ih=setTimeout(()=>ea(i,null),280)});pi.addEventListener("keydown",i=>{i.key==="Escape"&&De(sr)});document.querySelectorAll(".along-cat-pill").forEach(i=>{i.addEventListener("click",()=>{pi.value="",Br.classList.add("hidden"),ea(i.dataset.query,i.dataset.cat)})});function Jc(){En=!En,Ki.classList.toggle("active",En),Nn=0,Fn=0,Xn()}Ki.addEventListener("click",Jc);hc.addEventListener("click",()=>{ht.voiceEnabled=!ht.voiceEnabled,PM.classList.toggle("hidden",ht.voiceEnabled),LM.classList.toggle("hidden",!ht.voiceEnabled),hc.classList.toggle("active",ht.voiceEnabled),hn(ht.voiceEnabled?"Voice guidance on":"Voice muted",1500)});dc.addEventListener("click",i=>{i.stopPropagation(),mi(!Ai)});UM.addEventListener("click",()=>mi(!1));Ad.addEventListener("click",()=>Hr(!1));Cd.addEventListener("click",()=>Hr(!0));document.querySelectorAll("[data-theme-opt]").forEach(i=>{i.addEventListener("click",()=>ha(i.dataset.themeOpt))});document.querySelectorAll("[data-cam-opt]").forEach(i=>{i.addEventListener("click",()=>da(i.dataset.camOpt))});document.querySelectorAll("[data-mode]").forEach(i=>{i.addEventListener("click",()=>ui(i.dataset.mode))});document.querySelectorAll("[data-avatar-opt]").forEach(i=>{i.addEventListener("click",()=>Od(i.dataset.avatarOpt))});Ah.addEventListener("click",()=>{ol=(ol+1)%wh.length,ht.simSpeedMult=wh[ol],Ah.textContent=`${ht.simSpeedMult}×`});document.querySelectorAll(".city-pill").forEach(i=>{i.addEventListener("click",async()=>{const t=i.dataset.city;if(mi(!1),t==="gps"){await pa(!1);return}const e=$i[t];e&&(await Qo(e.lat,e.lon,e.label,!1),hn(`Jumped to ${e.label}`,1800))})});uM.addEventListener("click",i=>{i.stopPropagation(),pa(!1)});Js.addEventListener("click",()=>pa(!1));DM.addEventListener("click",()=>rs(.64));IM.addEventListener("click",()=>rs(1.56));Rd.addEventListener("click",()=>{zr(!0),En&&$e!=="preview"&&(En=!1,Ki.classList.remove("active")),Xn()});document.addEventListener("click",i=>{Ai&&!i.target.closest("#layers-popover")&&!i.target.closest("#btn-layers")&&mi(!1)});window.addEventListener("keydown",i=>{if(document.activeElement===xn||document.activeElement===pi)return;const t=i.key.toLowerCase();if(t==="w"||i.key==="ArrowUp")ht.keys.up=!0,ht.driveMode!=="manual"&&ui("manual");else if(t==="s"||i.key==="ArrowDown")ht.keys.down=!0,ht.driveMode!=="manual"&&ui("manual");else if(t==="a"||i.key==="ArrowLeft")ht.keys.left=!0,ht.driveMode!=="manual"&&ui("manual");else if(t==="d"||i.key==="ArrowRight")ht.keys.right=!0,ht.driveMode!=="manual"&&ui("manual");else if(i.key===" ")ht.keys.brake=!0;else if(t==="c"){const e=Ur[(ca+1)%Ur.length].id;da(e)}else t==="t"?ha(Yi==="day"?"night":"day"):t==="m"?Hr(!oi):t==="o"&&ht.route?Jc():t==="v"?Od(No==="puck"?"car":"puck"):i.key==="+"||i.key==="="?rs(.68):i.key==="-"||i.key==="_"?rs(1.48):i.key==="0"?(zr(!0),Xn()):i.key==="Escape"&&(Ai?mi(!1):$e==="along-route"?De(sr):$e==="search"&&De("explore"))});window.addEventListener("keyup",i=>{const t=i.key.toLowerCase();t==="w"||i.key==="ArrowUp"?ht.keys.up=!1:t==="s"||i.key==="ArrowDown"?ht.keys.down=!1:t==="a"||i.key==="ArrowLeft"?ht.keys.left=!1:t==="d"||i.key==="ArrowRight"?ht.keys.right=!1:i.key===" "&&(ht.keys.brake=!1)});let hi=!1,zd="pan",Kc=0,Bo=0,zo=0,na=0;const Vn=new Map;let wr=null,br=null,Os=null,xc=!1;const Fh=new im,dy=new wi(new I(0,1,0),0);function vc(i,t){const e=new gt(i/window.innerWidth*2-1,-(t/window.innerHeight)*2+1);Fh.setFromCamera(e,ke);const n=new I;return!Fh.ray.intersectPlane(dy,n)||Math.hypot(n.x-ia.x,n.z-ia.z)>Math.max(2500,$n.y*14)?null:n}function kd(){const i=Math.hypot(kn,Gn);if(i>lc){const t=lc/i;kn*=t,Gn*=t,jn=0,Jn=0}}function Uh(i,t,e,n,s){const r=vc(i,t),o=vc(e,n);let a=0,l=0;if(r&&o){a=r.x-o.x,l=r.z-o.z;const c=Math.max(28,$n.y*.45),u=Math.hypot(a,l);u>c&&(a*=c/u,l*=c/u)}else{const c=ht.heading+Nn,u=Math.cos(c),h=Math.sin(c),d=Math.sin(c),f=-Math.cos(c),g=Math.max(.25,$n.y*.0024),v=-(e-i)*g,p=(n-t)*g;a=u*v+d*p,l=h*v+f*p}if(kn+=a,Gn+=l,kd(),s>.002){const c=a/s,u=l/s;jn=jn*.45+c*.55,Jn=Jn*.45+u*.55}Xn()}je.domElement.addEventListener("contextmenu",i=>i.preventDefault());je.domElement.addEventListener("wheel",i=>{i.preventDefault();const t=Math.max(-220,Math.min(220,i.deltaY));rs(Math.exp(t*.0018))},{passive:!1});je.domElement.addEventListener("dblclick",i=>{i.preventDefault(),rs(.56)});function Gd(){const i=Array.from(Vn.values());if(i.length<2)return null;const t=i[1].x-i[0].x,e=i[1].y-i[0].y;return{dist:Math.hypot(t,e),angle:Math.atan2(e,t),midX:(i[0].x+i[1].x)*.5,midY:(i[0].y+i[1].y)*.5}}je.domElement.addEventListener("pointerdown",i=>{if(Vn.set(i.pointerId,{x:i.clientX,y:i.clientY}),jn=0,Jn=0,Vn.size===2){const t=Gd();wr=t.dist,br=t.angle,Os={x:t.midX,y:t.midY},xc=!0,hi=!1;return}hi=!0,zd=i.button===2||i.shiftKey?"orbit":"pan",Kc=0,xc=!1,Bo=i.clientX,zo=i.clientY,na=performance.now()});window.addEventListener("pointermove",i=>{if(Vn.has(i.pointerId)&&Vn.set(i.pointerId,{x:i.clientX,y:i.clientY}),Vn.size>=2){const r=Gd();if(r&&wr&&r.dist>10&&rs(wr/r.dist),r&&br!==null){let o=r.angle-br;o>Math.PI&&(o-=Math.PI*2),o<-Math.PI&&(o+=Math.PI*2),Math.abs(o)<.45&&(Nn-=o)}r&&Os&&Uh(Os.x,Os.y,r.midX,r.midY,0),r&&(wr=r.dist,br=r.angle,Os={x:r.midX,y:r.midY}),Xn();return}if(!hi)return;const t=performance.now(),e=Math.max(.008,(t-na)/1e3);na=t;const n=i.clientX-Bo,s=i.clientY-zo;Kc+=Math.hypot(n,s),zd==="orbit"?(Nn-=n*.0055,Fn=Math.max(-.25,Math.min(.85,Fn+s*.0045)),Xn()):Uh(Bo,zo,i.clientX,i.clientY,e),Bo=i.clientX,zo=i.clientY});function Hd(i){if(Vn.delete(i.pointerId),Vn.size<2&&(wr=null,br=null,Os=null),!!hi&&(hi=!1,performance.now()-na>90&&(jn=0,Jn=0),!xc&&Kc<6&&i.target===je.domElement&&$e==="explore")){const t=vc(i.clientX,i.clientY);if(t){const e=Math.hypot(t.x-ht.x,t.z-ht.z);if(e>25&&e<lc){const{lat:n,lon:s}=Gr.xzToLatLon(t.x,t.z);Ei(n,s,"Dropped Pin",`${n.toFixed(4)}, ${s.toFixed(4)}`)}}}}window.addEventListener("pointerup",Hd);window.addEventListener("pointercancel",Hd);const $n=new I(0,38,44),ia=new I(0,0,-45);function fy(i,t=!1){if(!hi&&Vn.size===0)if(Math.hypot(jn,Jn)>.5){kn+=jn*i,Gn+=Jn*i,kd();const c=Math.pow(.04,i);jn*=c,Jn*=c,Xn()}else jn=0,Jn=0;const e=Math.hypot(kn,Gn)>4;!hi&&!e&&Math.abs(ht.speedMps)>1&&!En&&(Nn*=Math.pow(.22,i),Fn*=Math.pow(.22,i),Math.abs(Nn)<.02&&Math.abs(Fn)<.02&&Xn()),Mr=t?Ks:Mr+(Ks-Mr)*Math.min(1,i*9.5);const n=Mr,s=new I,r=new I;let o=48;if(En&&ht.route&&ht.route.points.length>=2){let c=1/0,u=-1/0,h=1/0,d=-1/0;for(const E of ht.route.points)E.x<c&&(c=E.x),E.x>u&&(u=E.x),E.z<h&&(h=E.z),E.z>d&&(d=E.z);const f=(c+u)*.5+kn,g=(h+d)*.5+Gn,v=Math.max(180,u-c),p=Math.max(220,d-h),m=Math.tan(46*Math.PI/360),y=p*1.72/(2*m),M=v*1.48/(2*m*Math.max(.45,ke.aspect)),x=Math.min(4800,Math.max(120,Math.max(260,y,M)*n)),D=x*(.24+Fn*.25);s.set(f+Math.sin(Nn)*D,x,g+Math.cos(Nn)*D+p*.14),r.set(f,0,g+p*.12),o=46}else{const c=Ur[ca].id,u=ht.heading+Nn,h=Math.sin(u),d=-Math.cos(u),f=Math.min(1,Math.abs(ht.speedMps)/28),g=!ht.route&&($e==="explore"||$e==="search"),v=ht.x+kn,p=ht.z+Gn;if(g&&c==="chase"){const m=Math.min(3600,(96+Fn*55)*n),y=Math.max(.22,.68-Math.min(.46,Math.log2(Math.max(1,n))*.14)),M=m*y,x=n>2.5?0:14*Math.min(1.4,n);s.set(v-h*M,m,p-d*M),r.set(v+h*x,0,p+d*x),o=46}else if(c==="chase"){const m=Math.min(3400,(30+f*6+Fn*34)*Math.pow(n,1.15)),y=Math.max(.28,1.18-Math.min(.88,Math.log2(Math.max(1,n))*.28)),M=m*y,x=e?0:(29+f*14)*Math.min(2,.58+.42*Math.min(n,2.5));s.set(v-h*M,m,p-d*M),r.set(v+h*x,n>3?0:2,p+d*x),o=47+f*4}else if(c==="drone"){const m=Math.min(4400,175*n),y=Math.min(m*.12,60);s.set(v-h*y,m,p-d*y),r.set(v,0,p),o=48}else{const m=Math.min(2800,(10.2+Fn*16)*Math.pow(n,1.25)),y=Math.min(m*1.75,18.5*Math.pow(n,1.15)),M=e?0:30*Math.min(2,.6+.4*Math.min(n,2.2));s.set(v-h*y,m,p-d*y),r.set(v+h*M,n>3?0:2,p+d*M),o=55}}const a=Math.max(1,s.y/88);ze.fog.near=te.fogNear*a,ze.fog.far=te.fogFar*Math.max(a,s.y/65),Tn.setFogRange(ze.fog.near,ze.fog.far);const l=t?1:hi||Vn.size>=2?.58:Math.min(1,i*7.5);$n.lerp(s,l),ia.lerp(r,t?1:hi||Vn.size>=2?.65:Math.min(1,i*9)),ke.position.copy($n),ke.lookAt(ia),Math.abs(ke.fov-o)>.05&&(ke.fov+=(o-ke.fov)*(t?1:Math.min(1,i*5)),ke.updateProjectionMatrix())}window.NavBridge={setGps(i){if(!(!i||!Number.isFinite(i.lat)||!Number.isFinite(i.lon))){if(Hs=i,!Lh&&!Zc&&!ht.isNavigating&&$e==="explore"){Lh=!0,ui("gps",{explicit:!1});return}ht.driveMode==="gps"&&Nd(i)}},setTheme(i){ha(i==="night"||i==="dark"?"night":"day")},setSatellite(i){Hr(!!i,!0)},setZoom(i){Ud(Number(i)||1)},setDestination(i,t,e){return Ei(i,t,e||"Destination","",{autoStart:!0})},cancelNavigation(){Qs(!0)},setCamera(i){da(i)},setPaused(i){var t;(t=window.__setPaused)==null||t.call(window,!!i)},async search(i,t=!1){const e=String(i||"").trim();if(!e)return!1;if(t){const n=await ht.searchPlaces(e,null);if(n.length>0)return ta(n[0]),!0}return Vr(e),!0},handleBack(){return Ai?(mi(!1),!0):Fs?(cs(!1),!0):Us?(us(!1),!0):$e==="along-route"?(an.clearCandidatePins(),De(sr),!0):$e==="search"?(De(ht.route?ht.isNavigating?"navigating":"preview":"explore"),!0):$e==="preview"?(Qs(!0),!0):!1}};function Vd(){const i=window.innerWidth,t=window.innerHeight;i<=0||t<=0||(ke.aspect=i/t,ke.updateProjectionMatrix(),je.setSize(i,t))}window.addEventListener("resize",Vd);let _c=performance.now(),al=0,Co=0,gn=!0,py=0,Er=!1;window.__setPaused=i=>{Er=!!i,Er||(Vd(),_c=performance.now(),requestAnimationFrame(sa))};function my(i){const t=Oe==="interchange"?1:2;if(Oe&&Tn._countLoadedTiles()>=t&&++py>=4){Er=!0,window.__snapshotReady=!0,document.body.dataset.snapshotReady="true";return}Er||(Yc||i>90?setTimeout(()=>{Er||requestAnimationFrame(sa)},160):requestAnimationFrame(sa))}function sa(i){const t=performance.now(),e=Math.max(.001,(i-_c)/1e3),n=Math.min(e,.1);_c=i;const s=i*.001;if(al++,Co+=e,Co>=.5){const v=Math.round(al/Co);Yc||Oe||v<12?il.classList.add("hidden"):(il.classList.remove("hidden"),il.textContent=`${v} fps`),al=0,Co=0}const r=ht.update(n);Id.update(ht.x,ht.z,ht.heading,ht.speedMps,ht.steer,ht.braking,n),an.update(s,ht.routeProgressDist),fy(n,gn),gn=!1;const o=ht.x+kn,a=ht.z+Gn,l=Gr.xzToLatLon(o,a),c=$n.y;Ns.position.set($n.x,0,$n.z),Tn.update(s),is.position.set(o+te.sunPos[0],te.sunPos[1],a+te.sunPos[2]),is.target.position.set(o,0,a);const u=Math.max(3,Math.min(80,c*.08)),h=Math.max(4500,c*18+3e3);(Math.abs(ke.near-u)/ke.near>.06||Math.abs(ke.far-h)/ke.far>.06)&&(ke.near=u,ke.far=h,ke.updateProjectionMatrix()),Tn.updateAround(l.lat,l.lon,o,a,c,$n.x,$n.z),ss.updateAround(l.lat,l.lon,c),je.render(ze,ke),oy.render(ke,Tn.getStreetLabels(),o,a,te,ht.route,c);const d=Math.round(r.speedMps*2.23694);BM.textContent=String(d);const f=$e==="navigating"||$e==="along-route"||d>0;if(OM.classList.toggle("hidden",!f),r.hasRoute&&r.isNavigating){const v=(r.roadName||r.destLabel||"").replace(/\bStreet\b/g,"St").replace(/\bAvenue\b/g,"Ave").replace(/\bBoulevard\b/g,"Blvd"),p=r.roadName?r.instruction.replace(new RegExp(`\\s+onto\\s+${r.roadName.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}$`,"i"),""):r.instruction;SM.textContent=r.arrived?"Arrived":Ii(r.distToTurn),wM.textContent=v,bM.textContent=p,yM.innerHTML=mc(r.maneuverType,r.maneuverModifier,34),r.thenType&&!r.arrived?(Th.classList.remove("hidden"),EM.innerHTML=mc(r.thenType,r.thenModifier,16)):Th.classList.add("hidden"),QM.textContent=r.arrived?"Arrived":la(r.remainingSec),ty.textContent=r.arrived?r.destLabel:Ii(r.remainingDist),ey.textContent=r.arrived?"Done":ua(r.remainingSec),Ld.textContent=r.arrived?"Done":"End"}const g=performance.now()-t;my(g)}async function gy(){var e;ha(Yi),da(Ur[ca].id);const i=Oe==="waterfront"?$i.sfWaterfront:Oe==="bay"?$i.sfBay:Oe==="interchange"?$i.seattleInterchange:$i.sf;if(await Qo(i.lat,i.lon,i.label,!1),Oe==="sat"&&Hr(!0,!0),requestAnimationFrame(sa),Oe){if(Oe==="ux-explore"){De("explore"),gn=!0;return}if(Oe==="ux-panzoom"){De("explore"),Ks=9,Mr=9,kn=340,Gn=-260,Xn(),gn=!0;return}if(Oe==="ux-search"){Vr(),gn=!0;return}if(Oe==="ux-preview"){await Ei(i.destLat,i.destLon,i.destName,"Telegraph Hill, San Francisco",{autoStart:!1}),gn=!0;return}if(Oe==="ux-along"){await Ei(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),rr("coffee","coffee"),gn=!0;return}if(Oe==="ux-layers"){De("explore"),mi(!0),gn=!0;return}if(Oe==="ux-steps"){await Ei(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),cs(!0),gn=!0;return}if(Oe==="ux-drawer"){await Ei(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),us(!0),gn=!0;return}await Ei(i.destLat,i.destLon,i.destName,"",{autoStart:!0}),gn=!0;return}let t=!1;try{(e=navigator.permissions)!=null&&e.query&&(t=(await navigator.permissions.query({name:"geolocation"})).state==="granted")}catch{t=!1}t&&await pa(!0),De("explore"),gn=!0}gy();
