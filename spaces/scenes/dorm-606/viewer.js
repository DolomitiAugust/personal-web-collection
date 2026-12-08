var om=Object.defineProperty;var Yl=(i,t,e)=>()=>{if(e)throw e[0];try{return i&&(t=i(i=0)),t}catch(n){throw e=[n],n}};var am=(i,t)=>{for(var e in t)om(i,e,{get:t[e],enumerable:!0})};function cm(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function lm(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ro(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Wf(){let i=Ro("canvas");return i.style.display="block",i}function tu(...i){let t="THREE."+i.shift();Br?Br("log",t,...i):console.log(t,...i)}function Xf(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Jt(...i){i=Xf(i);let t="THREE."+i.shift();if(Br)Br("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function jt(...i){i=Xf(i);let t="THREE."+i.shift();if(Br)Br("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Js(...i){let t=i.join(" ");t in Cd||(Cd[t]=!0,Jt(...i))}function qf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function or(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ln[i&255]+Ln[i>>8&255]+Ln[i>>16&255]+Ln[i>>24&255]+"-"+Ln[t&255]+Ln[t>>8&255]+"-"+Ln[t>>16&15|64]+Ln[t>>24&255]+"-"+Ln[e&63|128]+Ln[e>>8&255]+"-"+Ln[e>>16&255]+Ln[e>>24&255]+Ln[n&255]+Ln[n>>8&255]+Ln[n>>16&255]+Ln[n>>24&255]).toLowerCase()}function oe(i,t,e){return Math.max(t,Math.min(e,i))}function eu(i,t){return(i%t+t)%t}function hm(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function um(i,t,e){return i!==t?(e-i)/(t-i):0}function So(i,t,e){return(1-e)*i+e*t}function dm(i,t,e,n){return So(i,t,1-Math.exp(-e*n))}function fm(i,t=1){return t-Math.abs(eu(i,t*2)-t)}function pm(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function mm(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function gm(i,t){return i+Math.floor(Math.random()*(t-i+1))}function xm(i,t){return i+Math.random()*(t-i)}function _m(i){return i*(.5-Math.random())}function ym(i){i!==void 0&&(Id=i);let t=Id+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Mm(i){return i*bo}function vm(i){return i*zr}function bm(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Sm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function nu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Em(i,t,e,n,s){let r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),f=o((t-n)/2),d=r((n-t)/2),p=o((n-t)/2);switch(s){case"XYX":i.set(a*h,c*u,c*f,a*l);break;case"YZY":i.set(c*f,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*f,a*h,a*l);break;case"XZX":i.set(a*h,c*p,c*d,a*l);break;case"YXY":i.set(c*d,a*h,c*p,a*l);break;case"ZYZ":i.set(c*p,c*d,a*h,a*l);break;default:Jt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function iu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Zf(i,t){if(t.constructor===Float32Array)return i;let e=iu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Jf(i,t){if(t.constructor===Float32Array)return i;let e=iu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}function wm(){let i={enabled:!0,workingColorSpace:To,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ae&&(s.r=ss(s.r),s.g=ss(s.g),s.b=ss(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ae&&(s.r=Dr(s.r),s.g=Dr(s.g),s.b=Dr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===oi?Ao:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[To]:{primaries:t,whitePoint:n,transfer:Ao,toXYZ:Ld,fromXYZ:Dd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ve},outputColorSpaceConfig:{drawingBufferColorSpace:ve}},[ve]:{primaries:t,whitePoint:n,transfer:Ae,toXYZ:Ld,fromXYZ:Dd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ve}}}),i}function ss(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Dr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}function jl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Hr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Jt("Texture: Unable to serialize Texture."),{})}function eh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}function lh(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){qs.fromArray(i,r);let a=s.x*Math.abs(qs.x)+s.y*Math.abs(qs.y)+s.z*Math.abs(qs.z),c=t.dot(qs),l=e.dot(qs),h=n.dot(qs);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}function km(i,t,e,n,s,r,o,a){let c;if(t.side===wn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===Ns,a),c===null)return null;Ga.copy(a),Ga.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Ga);return l<e.near||l>e.far?null:{distance:l,point:Ga.clone(),object:i}}function Va(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Ba),i.getVertexPosition(c,za),i.getVertexPosition(l,Ha);let h=km(i,t,e,n,Ba,za,Ha,Wd);if(h){let u=new D;Es.getBarycoord(Wd,Ba,za,Ha,u),s&&(h.uv=Es.getInterpolatedAttribute(s,a,c,l,u,new ot)),r&&(h.uv1=Es.getInterpolatedAttribute(r,a,c,l,u,new ot)),o&&(h.normal=Es.getInterpolatedAttribute(o,a,c,l,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new D,materialIndex:0};Es.getNormal(Ba,za,Ha,f.normal),h.face=f,h.barycoord=u}return h}function Ya(i,t,e,n,s,r,o){let a=i.geometry.attributes.position;if(uc.fromBufferAttribute(a,s),dc.fromBufferAttribute(a,r),e.distanceSqToSegment(uc,dc,mh,Jd)>n)return;mh.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(mh);if(!(l<t.near||l>t.far))return{distance:l,point:Jd.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}function su(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,d=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}function tf(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function Wm(i,t){let e=1-i;return e*e*t}function Xm(i,t){return 2*(1-i)*i*t}function qm(i,t){return i*i*t}function Eo(i,t,e,n){return Wm(i,t)+Xm(i,e)+qm(i,n)}function Ym(i,t){let e=1-i;return e*e*e*t}function Zm(i,t){let e=1-i;return 3*e*e*i*t}function Jm(i,t){return 3*(1-i)*i*i*t}function Km(i,t){return i*i*i*t}function wo(i,t,e,n,s){return Ym(i,t)+Zm(i,e)+Jm(i,n)+Km(i,s)}function $m(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=$f(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=ng(i,t,r,e)),i.length>80*e){a=i[0],c=i[1];let h=a,u=c;for(let f=e;f<s;f+=e){let d=i[f],p=i[f+1];d<a&&(a=d),p<c&&(c=p),d>h&&(h=d),p>u&&(u=p)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return Go(r,o,e,a,c,l,0),o}function $f(i,t,e,n,s){let r;if(s===fg(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=ef(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=ef(o/n|0,i[o],i[o+1],r);return r&&Wr(r,r.next)&&(Wo(r),r=r.next),r}function Qs(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Wr(e,e.next)||We(e.prev,e,e.next)===0)){if(Wo(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Go(i,t,e,n,s,r,o){if(!i)return;!o&&r&&ag(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?Qm(i,n,s,r):jm(i)){t.push(c.i,i.i,l.i),Wo(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=tg(Qs(i),t),Go(i,t,e,n,s,r,2)):o===2&&eg(i,t,e,n,s,r):Go(Qs(i),t,e,n,s,r,1);break}}}function jm(i){let t=i.prev,e=i,n=i.next;if(We(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),f=Math.max(s,r,o),d=Math.max(a,c,l),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&vo(s,a,r,c,o,l,p.x,p.y)&&We(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Qm(i,t,e,n){let s=i.prev,r=i,o=i.next;if(We(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,f=o.y,d=Math.min(a,c,l),p=Math.min(h,u,f),x=Math.max(a,c,l),m=Math.max(h,u,f),g=Eh(d,p,t,e,n),_=Eh(x,m,t,e,n),v=i.prevZ,M=i.nextZ;for(;v&&v.z>=g&&M&&M.z<=_;){if(v.x>=d&&v.x<=x&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&vo(a,h,c,u,l,f,v.x,v.y)&&We(v.prev,v,v.next)>=0||(v=v.prevZ,M.x>=d&&M.x<=x&&M.y>=p&&M.y<=m&&M!==s&&M!==o&&vo(a,h,c,u,l,f,M.x,M.y)&&We(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;v&&v.z>=g;){if(v.x>=d&&v.x<=x&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&vo(a,h,c,u,l,f,v.x,v.y)&&We(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;M&&M.z<=_;){if(M.x>=d&&M.x<=x&&M.y>=p&&M.y<=m&&M!==s&&M!==o&&vo(a,h,c,u,l,f,M.x,M.y)&&We(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function tg(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Wr(n,s)&&Qf(n,e,e.next,s)&&Vo(n,s)&&Vo(s,n)&&(t.push(n.i,e.i,s.i),Wo(e),Wo(e.next),e=i=s),e=e.next}while(e!==i);return Qs(e)}function eg(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&hg(o,a)){let c=tp(o,a);o=Qs(o,o.next),c=Qs(c,c.next),Go(o,t,e,n,s,r,0),Go(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function ng(i,t,e,n){let s=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=$f(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(lg(l))}s.sort(ig);for(let r=0;r<s.length;r++)e=sg(s[r],e);return e}function ig(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function sg(i,t){let e=rg(i,t);if(!e)return t;let n=tp(e,i);return Qs(n,n.next),Qs(e,e.next)}function rg(i,t){let e=t,n=i.x,s=i.y,r=-1/0,o;if(Wr(i,e))return e;do{if(Wr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,o=e.x<e.next.x?e:e.next,u===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;e=o;do{if(n>=e.x&&e.x>=c&&n!==e.x&&jf(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);Vo(e,i)&&(u<h||u===h&&(e.x>o.x||e.x===o.x&&og(o,e)))&&(o=e,h=u)}e=e.next}while(e!==a);return o}function og(i,t){return We(i.prev,i,t.prev)<0&&We(t.next,i,i.next)<0}function ag(i,t,e,n){let s=i;do s.z===0&&(s.z=Eh(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,cg(s)}function cg(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function Eh(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function lg(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function jf(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function vo(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&jf(i,t,e,n,s,r,o,a)}function hg(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!ug(i,t)&&(Vo(i,t)&&Vo(t,i)&&dg(i,t)&&(We(i.prev,i,t.prev)||We(i,t.prev,t))||Wr(i,t)&&We(i.prev,i,i.next)>0&&We(t.prev,t,t.next)>0)}function We(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Wr(i,t){return i.x===t.x&&i.y===t.y}function Qf(i,t,e,n){let s=Ja(We(i,t,e)),r=Ja(We(i,t,n)),o=Ja(We(e,n,i)),a=Ja(We(e,n,t));return!!(s!==r&&o!==a||s===0&&Za(i,e,t)||r===0&&Za(i,n,t)||o===0&&Za(e,i,n)||a===0&&Za(e,t,n))}function Za(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Ja(i){return i>0?1:i<0?-1:0}function ug(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Qf(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Vo(i,t){return We(i.prev,i,i.next)<0?We(i,t,i.next)>=0&&We(i,i.prev,t)>=0:We(i,t,i.prev)<0||We(i,i.next,t)<0}function dg(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function tp(i,t){let e=wh(i.i,i.x,i.y),n=wh(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function ef(i,t,e,n){let s=wh(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Wo(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function wh(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function fg(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}function nf(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function sf(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}function mg(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}function gg(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}function ar(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(rf(s))s.isRenderTargetTexture?(Jt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(rf(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function On(i){let t={};for(let e=0;e<i.length;e++){let n=ar(i[e]);for(let s in n)t[s]=n[s]}return t}function rf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function xg(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function ru(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ge.workingColorSpace}function Ir(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Ka(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function ep(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Mg(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function vg(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=ep(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let c=Mg(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}function of(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function af(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}function cu(i,t,e,n){let s=Ig(n);switch(e){case Zh:return i*t;case kc:return i*t/s.components*s.byteLength;case Gc:return i*t/s.components*s.byteLength;case Us:return i*t*2/s.components*s.byteLength;case Vc:return i*t*2/s.components*s.byteLength;case Jh:return i*t*3/s.components*s.byteLength;case Tn:return i*t*4/s.components*s.byteLength;case Wc:return i*t*4/s.components*s.byteLength;case na:case ia:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case sa:case ra:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case qc:case Zc:return Math.max(i,16)*Math.max(t,8)/4;case Xc:case Yc:return Math.max(i,8)*Math.max(t,8)/2;case Jc:case Kc:case jc:case Qc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case $c:case oa:case tl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case el:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case nl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case il:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case sl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case rl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ol:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case al:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case cl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ll:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case hl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case ul:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case dl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case fl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case pl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ml:case gl:case xl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case _l:case yl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case aa:case Ml:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ig(i){switch(i){case Jn:case Wh:return{byteLength:1,components:1};case Qr:case Xh:case ri:return{byteLength:2,components:1};case zc:case Hc:return{byteLength:2,components:4};case Li:case Bc:case _i:return{byteLength:4,components:1};case qh:case Yh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}var Ls,Ds,df,Ph,ff,tr,pf,Jr,Ns,wn,le,er,Kr,Lh,Dh,Nh,mf,nr,gf,xf,_f,yf,Mf,vf,bf,Sf,Uh,Fh,Ef,wf,Tf,Af,Rf,Cf,If,Pf,Lf,ec,nc,ic,Nr,sc,rc,oc,ac,Nc,Df,Nf,Zi,Oh,Bh,zh,ea,Hh,kh,Gh,Vh,ir,$r,Uc,Fc,ln,pi,Ur,rn,Oc,sr,Re,jr,He,Jn,Wh,Xh,Qr,Bc,Li,_i,ri,zc,Hc,rr,qh,Yh,Zh,Jh,Tn,rs,hs,kc,Gc,Us,Vc,Wc,na,ia,sa,ra,Xc,qc,Yc,Zc,Jc,Kc,$c,jc,Qc,oa,tl,el,nl,il,sl,rl,ol,al,cl,ll,hl,ul,dl,fl,pl,ml,gl,xl,_l,yl,aa,Ml,Ks,Fr,Qa,Mh,vh,bh,Sh,Uf,ca,Ff,oi,ve,To,Ao,Ae,tc,Of,Bf,zf,Hf,Kh,kf,Gf,$h,jh,Vf,Qh,mi,Or,Cd,Br,Yf,Ii,Ln,Id,bo,zr,Ht,lu,ot,Wn,hu,D,Kl,Pd,uu,te,$l,Ld,Dd,ge,yr,Hr,Tm,os,Am,Ql,Un,du,Ue,cc,Xn,Co,lc,Dc,ue,Mr,Ai,Rm,Cm,ys,Ra,ti,Nd,Ud,Vi,Io,Im,Fd,vr,Qi,Ca,po,Pm,Lm,Od,Bd,zd,Hd,Dm,br,th,Pe,Xt,Nm,kr,Kf,Ms,Ia,qt,Dn,Wi,Ri,ts,nh,es,Sr,Er,kd,ih,sh,rh,oh,ah,ch,Es,Xi,ns,Ci,Pa,wr,Tr,Ar,vs,bs,Xs,mo,La,Da,qs,sn,Na,Um,cn,Po,Lo,ct,Fm,go,hh,as,Om,fi,uh,Rr,ei,xo,_n,Kt,dh,Bm,zm,Vn,Hm,Pi,is,fh,Ua,Fa,$s,Gr,Gd,Ys,Oa,Vd,Ba,za,Ha,ph,ka,Wd,Ga,It,yn,Do,Cr,Xd,Wa,qd,Gm,_o,yo,Yn,Zs,Vm,Xa,ws,Yd,hc,Ts,uc,dc,Zd,Mo,qa,mh,Jd,fc,Kd,$d,js,As,No,cs,ls,Uo,Fo,Be,Rs,Ze,ni,Vr,pc,jd,Qd,gh,xh,_h,Le,Oo,mc,Bo,gc,zo,Ho,ko,xc,_c,qi,Sn,Th,Gi,Zn,pg,gi,En,Xo,ii,Fn,Je,qo,vl,_g,yg,xi,yc,re,Yo,Zo,Mc,vc,Cs,bc,Sc,Ec,wc,si,Is,Tc,Ac,Rc,Jo,Ps,Cc,Ic,np,Pc,Xr,Ko,yh,cf,lf,$o,$a,ja,ki,jo,Ss,hf,uf,Nn,Ah,Yi,Qo,Rh,qr,Pr,Lr,Yr,Lc,ou,bg,au,Sg,Eg,wg,Tg,Ag,Rg,Cg,Ch,Te,Ob,Zr,fu,Ih,ta,pu=Yl(()=>{Ls={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Ds={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},df=0,Ph=1,ff=2,tr=1,pf=2,Jr=3,Ns=0,wn=1,le=2,er=0,Kr=1,Lh=2,Dh=3,Nh=4,mf=5,nr=100,gf=101,xf=102,_f=103,yf=104,Mf=200,vf=201,bf=202,Sf=203,Uh=204,Fh=205,Ef=206,wf=207,Tf=208,Af=209,Rf=210,Cf=211,If=212,Pf=213,Lf=214,ec=0,nc=1,ic=2,Nr=3,sc=4,rc=5,oc=6,ac=7,Nc=0,Df=1,Nf=2,Zi=0,Oh=1,Bh=2,zh=3,ea=4,Hh=5,kh=6,Gh=7,Vh=300,ir=301,$r=302,Uc=303,Fc=304,ln=1e3,pi=1001,Ur=1002,rn=1003,Oc=1004,sr=1005,Re=1006,jr=1007,He=1008,Jn=1009,Wh=1010,Xh=1011,Qr=1012,Bc=1013,Li=1014,_i=1015,ri=1016,zc=1017,Hc=1018,rr=1020,qh=35902,Yh=35899,Zh=1021,Jh=1022,Tn=1023,rs=1026,hs=1027,kc=1028,Gc=1029,Us=1030,Vc=1031,Wc=1033,na=33776,ia=33777,sa=33778,ra=33779,Xc=35840,qc=35841,Yc=35842,Zc=35843,Jc=36196,Kc=37492,$c=37496,jc=37488,Qc=37489,oa=37490,tl=37491,el=37808,nl=37809,il=37810,sl=37811,rl=37812,ol=37813,al=37814,cl=37815,ll=37816,hl=37817,ul=37818,dl=37819,fl=37820,pl=37821,ml=36492,gl=36494,xl=36495,_l=36283,yl=36284,aa=36285,Ml=36286,Ks=2300,Fr=2301,Qa=2302,Mh=2303,vh=2400,bh=2401,Sh=2402,Uf=3200,ca=0,Ff=1,oi="",ve="srgb",To="srgb-linear",Ao="linear",Ae="srgb",tc=7680,Of=519,Bf=512,zf=513,Hf=514,Kh=515,kf=516,Gf=517,$h=518,jh=519,Vf=35044,Qh="300 es",mi=2e3,Or=2001;Cd={},Br=null;Yf={[ec]:ec,[ic]:oc,[sc]:sc,[Nr]:rc,[nc]:nc,[oc]:ic,[ac]:ac,[rc]:Nr},Ii=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Id=1234567,bo=Math.PI/180,zr=180/Math.PI;Ht={DEG2RAD:bo,RAD2DEG:zr,generateUUID:or,clamp:oe,euclideanModulo:eu,mapLinear:hm,inverseLerp:um,lerp:So,damp:dm,pingpong:fm,smoothstep:pm,smootherstep:mm,randInt:gm,randFloat:xm,randFloatSpread:_m,seededRandom:ym,degToRad:Mm,radToDeg:vm,isPowerOfTwo:bm,ceilPowerOfTwo:Sm,floorPowerOfTwo:nu,setQuaternionFromProperEuler:Em,normalize:Jf,denormalize:Zf},lu=class lu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};lu.prototype.isVector2=!0;ot=lu,Wn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(u!==x||c!==f||l!==d||h!==p){let m=c*f+l*d+h*p+u*x;m<0&&(f=-f,d=-d,p=-p,x=-x,m=-m);let g=1-a;if(m<.9995){let _=Math.acos(m),v=Math.sin(_);g=Math.sin(g*_)/v,a=Math.sin(a*_)/v,c=c*g+f*a,l=l*g+d*a,h=h*g+p*a,u=u*g+x*a}else{c=c*g+f*a,l=l*g+d*a,h=h*g+p*a,u=u*g+x*a;let _=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=_,l*=_,h*=_,u*=_}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*u+c*d-l*f,t[e+1]=c*p+h*f+l*u-a*d,t[e+2]=l*p+h*d+a*f-c*u,t[e+3]=h*p-a*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),d=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"YZX":this._x=f*h*u+l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u-f*d*p;break;case"XZY":this._x=f*h*u-l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u+f*d*p;break;default:Jt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(oe(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},hu=class hu{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Pd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Pd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Kl.copy(this).projectOnVector(t),this.sub(Kl)}reflect(t){return this.sub(Kl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};hu.prototype.isVector3=!0;D=hu,Kl=new D,Pd=new Wn,uu=class uu{constructor(t,e,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],x=s[0],m=s[3],g=s[6],_=s[1],v=s[4],M=s[7],S=s[2],b=s[5],y=s[8];return r[0]=o*x+a*_+c*S,r[3]=o*m+a*v+c*b,r[6]=o*g+a*M+c*y,r[1]=l*x+h*_+u*S,r[4]=l*m+h*v+u*b,r[7]=l*g+h*M+u*y,r[2]=f*x+d*_+p*S,r[5]=f*m+d*v+p*b,r[8]=f*g+d*M+p*y,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,f=a*c-h*r,d=l*r-o*c,p=e*u+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(s*l-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=f*x,t[4]=(h*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return Js("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply($l.makeScale(t,e)),this}rotate(t){return Js("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply($l.makeRotation(-t)),this}translate(t,e){return Js("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply($l.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};uu.prototype.isMatrix3=!0;te=uu,$l=new te,Ld=new te().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Dd=new te().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ge=wm();Hr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{yr===void 0&&(yr=Ro("canvas")),yr.width=t.width,yr.height=t.height;let s=yr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=yr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ro("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ss(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ss(e[n]/255)*255):e[n]=ss(e[n]);return{data:e,width:t.width,height:t.height}}else return Jt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Tm=0,os=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Tm++}),this.uuid=or(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(jl(s[o].image)):r.push(jl(s[o]))}else r=jl(s);n.url=r}return e||(t.images[this.uuid]=n),n}};Am=0,Ql=new D,Un=class i extends Ii{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=pi,s=pi,r=Re,o=He,a=Tn,c=Jn,l=i.DEFAULT_ANISOTROPY,h=oi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Am++}),this.uuid=or(),this.name="",this.source=new os(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ot(0,0),this.repeat=new ot(1,1),this.center=new ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new te,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ql).x}get height(){return this.source.getSize(Ql).y}get depth(){return this.source.getSize(Ql).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Jt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Jt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Vh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ln:t.x=t.x-Math.floor(t.x);break;case pi:t.x=t.x<0?0:1;break;case Ur:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ln:t.y=t.y-Math.floor(t.y);break;case pi:t.y=t.y<0?0:1;break;case Ur:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Un.DEFAULT_IMAGE=null;Un.DEFAULT_MAPPING=Vh;Un.DEFAULT_ANISOTROPY=1;du=class du{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],p=c[9],x=c[2],m=c[6],g=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+m)<.1&&Math.abs(l+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,M=(d+1)/2,S=(g+1)/2,b=(h+f)/4,y=(u+x)/4,E=(p+m)/4;return v>M&&v>S?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=b/n,r=y/n):M>S?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=E/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=y/r,s=E/r),this.set(n,s,r,e),this}let _=Math.sqrt((m-p)*(m-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(u-x)/_,this.z=(f-h)/_,this.w=Math.acos((l+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this.w=oe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this.w=oe(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};du.prototype.isVector4=!0;Ue=du,cc=class extends Ii{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Re,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Ue(0,0,t,e),this.scissorTest=!1,this.viewport=new Ue(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Un({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Re,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new os(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xn=class extends cc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Co=class extends Un{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},lc=class extends Un{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},Dc=class Dc{constructor(t,e,n,s,r,o,a,c,l,h,u,f,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,u,f,d,p,x,m)}set(t,e,n,s,r,o,a,c,l,h,u,f,d,p,x,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Dc().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Mr.setFromMatrixColumn(t,0).length(),r=1/Mr.setFromMatrixColumn(t,1).length(),o=1/Mr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+p*l,e[5]=f-x*l,e[9]=-a*c,e[2]=x-f*l,e[6]=p+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*h,d=c*u,p=l*h,x=l*u;e[0]=f+x*a,e[4]=p*a-d,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=x+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*h,d=c*u,p=l*h,x=l*u;e[0]=f-x*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=x-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=c*h,e[4]=p*l-d,e[8]=f*l+x,e[1]=c*u,e[5]=x*l+f,e[9]=d*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,p=a*c,x=a*l;e[0]=c*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*c,d=o*l,p=a*c,x=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+x,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Rm,t,Cm)}lookAt(t,e,n){let s=this.elements;return ti.subVectors(t,e),ti.lengthSq()===0&&(ti.z=1),ti.normalize(),ys.crossVectors(n,ti),ys.lengthSq()===0&&(Math.abs(n.z)===1?ti.x+=1e-4:ti.z+=1e-4,ti.normalize(),ys.crossVectors(n,ti)),ys.normalize(),Ra.crossVectors(ti,ys),s[0]=ys.x,s[4]=Ra.x,s[8]=ti.x,s[1]=ys.y,s[5]=Ra.y,s[9]=ti.y,s[2]=ys.z,s[6]=Ra.z,s[10]=ti.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],x=n[6],m=n[10],g=n[14],_=n[3],v=n[7],M=n[11],S=n[15],b=s[0],y=s[4],E=s[8],L=s[12],R=s[1],A=s[5],C=s[9],N=s[13],I=s[2],B=s[6],H=s[10],k=s[14],st=s[3],W=s[7],j=s[11],J=s[15];return r[0]=o*b+a*R+c*I+l*st,r[4]=o*y+a*A+c*B+l*W,r[8]=o*E+a*C+c*H+l*j,r[12]=o*L+a*N+c*k+l*J,r[1]=h*b+u*R+f*I+d*st,r[5]=h*y+u*A+f*B+d*W,r[9]=h*E+u*C+f*H+d*j,r[13]=h*L+u*N+f*k+d*J,r[2]=p*b+x*R+m*I+g*st,r[6]=p*y+x*A+m*B+g*W,r[10]=p*E+x*C+m*H+g*j,r[14]=p*L+x*N+m*k+g*J,r[3]=_*b+v*R+M*I+S*st,r[7]=_*y+v*A+M*B+S*W,r[11]=_*E+v*C+M*H+S*j,r[15]=_*L+v*N+M*k+S*J,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],_=c*d-l*f,v=a*d-l*u,M=a*f-c*u,S=o*d-l*h,b=o*f-c*h,y=o*u-a*h;return e*(x*_-m*v+g*M)-n*(p*_-m*S+g*b)+s*(p*v-x*S+g*y)-r*(p*M-x*b+m*y)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],h=t[10];return e*(o*h-a*l)-n*(r*h-a*c)+s*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],_=e*a-n*o,v=e*c-s*o,M=e*l-r*o,S=n*c-s*a,b=n*l-r*a,y=s*l-r*c,E=h*x-u*p,L=h*m-f*p,R=h*g-d*p,A=u*m-f*x,C=u*g-d*x,N=f*g-d*m,I=_*N-v*C+M*A+S*R-b*L+y*E;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/I;return t[0]=(a*N-c*C+l*A)*B,t[1]=(s*C-n*N-r*A)*B,t[2]=(x*y-m*b+g*S)*B,t[3]=(f*b-u*y-d*S)*B,t[4]=(c*R-o*N-l*L)*B,t[5]=(e*N-s*R+r*L)*B,t[6]=(m*M-p*y-g*v)*B,t[7]=(h*y-f*M+d*v)*B,t[8]=(o*C-a*R+l*E)*B,t[9]=(n*R-e*C-r*E)*B,t[10]=(p*b-x*M+g*_)*B,t[11]=(u*M-h*b-d*_)*B,t[12]=(a*L-o*A-c*E)*B,t[13]=(e*A-n*L+s*E)*B,t[14]=(x*v-p*S-m*_)*B,t[15]=(h*S-u*v+f*_)*B,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,f=r*l,d=r*h,p=r*u,x=o*h,m=o*u,g=a*u,_=c*l,v=c*h,M=c*u,S=n.x,b=n.y,y=n.z;return s[0]=(1-(x+g))*S,s[1]=(d+M)*S,s[2]=(p-v)*S,s[3]=0,s[4]=(d-M)*b,s[5]=(1-(f+g))*b,s[6]=(m+_)*b,s[7]=0,s[8]=(p+v)*y,s[9]=(m-_)*y,s[10]=(1-(f+x))*y,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Mr.set(s[0],s[1],s[2]).length(),a=Mr.set(s[4],s[5],s[6]).length(),c=Mr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Ai.copy(this);let l=1/o,h=1/a,u=1/c;return Ai.elements[0]*=l,Ai.elements[1]*=l,Ai.elements[2]*=l,Ai.elements[4]*=h,Ai.elements[5]*=h,Ai.elements[6]*=h,Ai.elements[8]*=u,Ai.elements[9]*=u,Ai.elements[10]*=u,e.setFromRotationMatrix(Ai),n.x=o,n.y=a,n.z=c,this}makePerspective(t,e,n,s,r,o,a=mi,c=!1){let l=this.elements,h=2*r/(e-t),u=2*r/(n-s),f=(e+t)/(e-t),d=(n+s)/(n-s),p,x;if(c)p=r/(o-r),x=o*r/(o-r);else if(a===mi)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Or)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=mi,c=!1){let l=this.elements,h=2/(e-t),u=2/(n-s),f=-(e+t)/(e-t),d=-(n+s)/(n-s),p,x;if(c)p=1/(o-r),x=o/(o-r);else if(a===mi)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===Or)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Dc.prototype.isMatrix4=!0;ue=Dc,Mr=new D,Ai=new ue,Rm=new D(0,0,0),Cm=new D(1,1,1),ys=new D,Ra=new D,ti=new D,Nd=new ue,Ud=new Wn,Vi=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(oe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-oe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(oe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Jt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Nd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Nd,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ud.setFromEuler(this),this.setFromQuaternion(Ud,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Vi.DEFAULT_ORDER="XYZ";Io=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Im=0,Fd=new D,vr=new Wn,Qi=new ue,Ca=new D,po=new D,Pm=new D,Lm=new Wn,Od=new D(1,0,0),Bd=new D(0,1,0),zd=new D(0,0,1),Hd={type:"added"},Dm={type:"removed"},br={type:"childadded",child:null},th={type:"childremoved",child:null},Pe=class i extends Ii{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Im++}),this.uuid=or(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new D,e=new Vi,n=new Wn,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ue},normalMatrix:{value:new te}}),this.matrix=new ue,this.matrixWorld=new ue,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Io,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return vr.setFromAxisAngle(t,e),this.quaternion.multiply(vr),this}rotateOnWorldAxis(t,e){return vr.setFromAxisAngle(t,e),this.quaternion.premultiply(vr),this}rotateX(t){return this.rotateOnAxis(Od,t)}rotateY(t){return this.rotateOnAxis(Bd,t)}rotateZ(t){return this.rotateOnAxis(zd,t)}translateOnAxis(t,e){return Fd.copy(t).applyQuaternion(this.quaternion),this.position.add(Fd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Od,t)}translateY(t){return this.translateOnAxis(Bd,t)}translateZ(t){return this.translateOnAxis(zd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Qi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ca.copy(t):Ca.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),po.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qi.lookAt(po,Ca,this.up):Qi.lookAt(Ca,po,this.up),this.quaternion.setFromRotationMatrix(Qi),s&&(Qi.extractRotation(s.matrixWorld),vr.setFromRotationMatrix(Qi),this.quaternion.premultiply(vr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(jt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Hd),br.child=t,this.dispatchEvent(br),br.child=null):jt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Dm),th.child=t,this.dispatchEvent(th),th.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Qi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Qi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Qi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Hd),br.child=t,this.dispatchEvent(br),br.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(po,t,Pm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(po,Lm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Pe.DEFAULT_UP=new D(0,1,0);Pe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;Xt=class extends Pe{constructor(){super(),this.isGroup=!0,this.type="Group"}},Nm={type:"move"},kr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Xt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Xt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Xt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,n),g=this._getHandJoint(l,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;l.inputState.pinching&&f>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Nm)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Xt;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Kf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ms={h:0,s:0,l:0},Ia={h:0,s:0,l:0};qt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ve){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ge.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ge.workingColorSpace){return this.r=t,this.g=e,this.b=n,ge.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ge.workingColorSpace){if(t=eu(t,1),e=oe(e,0,1),n=oe(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=eh(o,r,t+1/3),this.g=eh(o,r,t),this.b=eh(o,r,t-1/3)}return ge.colorSpaceToWorking(this,s),this}setStyle(t,e=ve){function n(r){r!==void 0&&parseFloat(r)<1&&Jt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Jt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Jt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ve){let n=Kf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Jt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ss(t.r),this.g=ss(t.g),this.b=ss(t.b),this}copyLinearToSRGB(t){return this.r=Dr(t.r),this.g=Dr(t.g),this.b=Dr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ve){return ge.workingToColorSpace(Dn.copy(this),t),Math.round(oe(Dn.r*255,0,255))*65536+Math.round(oe(Dn.g*255,0,255))*256+Math.round(oe(Dn.b*255,0,255))}getHexString(t=ve){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ge.workingColorSpace){ge.workingToColorSpace(Dn.copy(this),e);let n=Dn.r,s=Dn.g,r=Dn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ge.workingColorSpace){return ge.workingToColorSpace(Dn.copy(this),e),t.r=Dn.r,t.g=Dn.g,t.b=Dn.b,t}getStyle(t=ve){ge.workingToColorSpace(Dn.copy(this),t);let e=Dn.r,n=Dn.g,s=Dn.b;return t!==ve?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ms),this.setHSL(Ms.h+t,Ms.s+e,Ms.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ms),t.getHSL(Ia);let n=So(Ms.h,Ia.h,e),s=So(Ms.s,Ia.s,e),r=So(Ms.l,Ia.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dn=new qt;qt.NAMES=Kf;Wi=class extends Pe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Vi,this.environmentIntensity=1,this.environmentRotation=new Vi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ri=new D,ts=new D,nh=new D,es=new D,Sr=new D,Er=new D,kd=new D,ih=new D,sh=new D,rh=new D,oh=new Ue,ah=new Ue,ch=new Ue,Es=class i{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ri.subVectors(t,e),s.cross(Ri);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ri.subVectors(s,e),ts.subVectors(n,e),nh.subVectors(t,e);let o=Ri.dot(Ri),a=Ri.dot(ts),c=Ri.dot(nh),l=ts.dot(ts),h=ts.dot(nh),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(l*c-a*h)*f,p=(o*h-a*c)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,es)===null?!1:es.x>=0&&es.y>=0&&es.x+es.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,es)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,es.x),c.addScaledVector(o,es.y),c.addScaledVector(a,es.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return oh.setScalar(0),ah.setScalar(0),ch.setScalar(0),oh.fromBufferAttribute(t,e),ah.fromBufferAttribute(t,n),ch.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(oh,r.x),o.addScaledVector(ah,r.y),o.addScaledVector(ch,r.z),o}static isFrontFacing(t,e,n,s){return Ri.subVectors(n,e),ts.subVectors(t,e),Ri.cross(ts).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ri.subVectors(this.c,this.b),ts.subVectors(this.a,this.b),Ri.cross(ts).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Sr.subVectors(s,n),Er.subVectors(r,n),ih.subVectors(t,n);let c=Sr.dot(ih),l=Er.dot(ih);if(c<=0&&l<=0)return e.copy(n);sh.subVectors(t,s);let h=Sr.dot(sh),u=Er.dot(sh);if(h>=0&&u<=h)return e.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),e.copy(n).addScaledVector(Sr,o);rh.subVectors(t,r);let d=Sr.dot(rh),p=Er.dot(rh);if(p>=0&&d<=p)return e.copy(r);let x=d*l-c*p;if(x<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(n).addScaledVector(Er,a);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return kd.subVectors(r,s),a=(u-h)/(u-h+(d-p)),e.copy(s).addScaledVector(kd,a);let g=1/(m+x+f);return o=x*g,a=f*g,e.copy(n).addScaledVector(Sr,o).addScaledVector(Er,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Xi=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ci.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ci.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ci.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ci):Ci.fromBufferAttribute(r,o),Ci.applyMatrix4(t.matrixWorld),this.expandByPoint(Ci);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Pa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Pa.copy(n.boundingBox)),Pa.applyMatrix4(t.matrixWorld),this.union(Pa)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ci),Ci.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(mo),La.subVectors(this.max,mo),wr.subVectors(t.a,mo),Tr.subVectors(t.b,mo),Ar.subVectors(t.c,mo),vs.subVectors(Tr,wr),bs.subVectors(Ar,Tr),Xs.subVectors(wr,Ar);let e=[0,-vs.z,vs.y,0,-bs.z,bs.y,0,-Xs.z,Xs.y,vs.z,0,-vs.x,bs.z,0,-bs.x,Xs.z,0,-Xs.x,-vs.y,vs.x,0,-bs.y,bs.x,0,-Xs.y,Xs.x,0];return!lh(e,wr,Tr,Ar,La)||(e=[1,0,0,0,1,0,0,0,1],!lh(e,wr,Tr,Ar,La))?!1:(Da.crossVectors(vs,bs),e=[Da.x,Da.y,Da.z],lh(e,wr,Tr,Ar,La))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ci).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ci).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ns[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ns[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ns[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ns[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ns[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ns[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ns[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ns[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ns),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ns=[new D,new D,new D,new D,new D,new D,new D,new D],Ci=new D,Pa=new Xi,wr=new D,Tr=new D,Ar=new D,vs=new D,bs=new D,Xs=new D,mo=new D,La=new D,Da=new D,qs=new D;sn=new D,Na=new ot,Um=0,cn=class extends Ii{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Um++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Vf,this.updateRanges=[],this.gpuType=_i,this.version=0,this._normalizationScale=t!==void 0?iu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Na.fromBufferAttribute(this,e),Na.applyMatrix3(t),this.setXY(e,Na.x,Na.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)sn.fromBufferAttribute(this,e),sn.applyMatrix3(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)sn.fromBufferAttribute(this,e),sn.applyMatrix4(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)sn.fromBufferAttribute(this,e),sn.applyNormalMatrix(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)sn.fromBufferAttribute(this,e),sn.transformDirection(t),this.setXYZ(e,sn.x,sn.y,sn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Zf(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Jf(t,this.array)}},Po=class extends cn{constructor(t,e,n){super(new Uint16Array(t),e,n)}},Lo=class extends cn{constructor(t,e,n){super(new Uint32Array(t),e,n)}},ct=class extends cn{constructor(t,e,n){super(new Float32Array(t),e,n)}},Fm=new Xi,go=new D,hh=new D,as=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Fm.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;go.subVectors(t,this.center);let e=go.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(go,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(hh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(go.copy(t.center).add(hh)),this.expandByPoint(go.copy(t.center).sub(hh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Om=0,fi=new ue,uh=new Pe,Rr=new D,ei=new Xi,xo=new Xi,_n=new D,Kt=class i extends Ii{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Om++}),this.uuid=or(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(cm(t)?Lo:Po)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new te().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return fi.makeRotationFromQuaternion(t),this.applyMatrix4(fi),this}rotateX(t){return fi.makeRotationX(t),this.applyMatrix4(fi),this}rotateY(t){return fi.makeRotationY(t),this.applyMatrix4(fi),this}rotateZ(t){return fi.makeRotationZ(t),this.applyMatrix4(fi),this}translate(t,e,n){return fi.makeTranslation(t,e,n),this.applyMatrix4(fi),this}scale(t,e,n){return fi.makeScale(t,e,n),this.applyMatrix4(fi),this}lookAt(t){return uh.lookAt(t),uh.updateMatrix(),this.applyMatrix4(uh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rr).negate(),this.translate(Rr.x,Rr.y,Rr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ct(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Jt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];ei.setFromBufferAttribute(r),this.morphTargetsRelative?(_n.addVectors(this.boundingBox.min,ei.min),this.boundingBox.expandByPoint(_n),_n.addVectors(this.boundingBox.max,ei.max),this.boundingBox.expandByPoint(_n)):(this.boundingBox.expandByPoint(ei.min),this.boundingBox.expandByPoint(ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&jt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new as);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(ei.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];xo.setFromBufferAttribute(a),this.morphTargetsRelative?(_n.addVectors(ei.min,xo.min),ei.expandByPoint(_n),_n.addVectors(ei.max,xo.max),ei.expandByPoint(_n)):(ei.expandByPoint(xo.min),ei.expandByPoint(xo.max))}ei.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)_n.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(_n));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)_n.fromBufferAttribute(a,l),c&&(Rr.fromBufferAttribute(t,l),_n.add(Rr)),s=Math.max(s,n.distanceToSquared(_n))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&jt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){jt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new cn(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let L=0;L<n.count;L++)a[L]=new D,c[L]=new D;let h=new D,u=new D,f=new D,d=new ot,p=new ot,x=new ot,m=new D,g=new D;function _(L,R,A){l[L]=l[R]=l[A]=1,h.fromBufferAttribute(n,L),u.fromBufferAttribute(n,R),f.fromBufferAttribute(n,A),d.fromBufferAttribute(r,L),p.fromBufferAttribute(r,R),x.fromBufferAttribute(r,A),u.sub(h),f.sub(h),p.sub(d),x.sub(d);let C=1/(p.x*x.y-x.x*p.y);isFinite(C)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(C),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(C),a[L].add(m),a[R].add(m),a[A].add(m),c[L].add(g),c[R].add(g),c[A].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let L=0,R=v.length;L<R;++L){let A=v[L],C=A.start,N=A.count;for(let I=C,B=C+N;I<B;I+=3)_(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let M=new D,S=new D,b=new D,y=new D;function E(L){b.fromBufferAttribute(s,L),y.copy(b);let R=a[L];M.copy(R),M.sub(b.multiplyScalar(b.dot(R))).normalize(),S.crossVectors(y,R);let C=S.dot(c[L])<0?-1:1;o.setXYZW(L,M.x,M.y,M.z,C)}for(let L=0,R=n.count;L<R;++L)l[L]&&E(L);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new cn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new D,r=new D,o=new D,a=new D,c=new D,l=new D,h=new D,u=new D;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)_n.fromBufferAttribute(t,e),_n.normalize(),t.setXYZ(e,_n.x,_n.y,_n.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),d=0,p=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?d=c[x]*a.data.stride+a.offset:d=c[x]*h;for(let g=0;g<h;g++)f[p++]=l[d++]}return new cn(f,h,u)}if(this.index===null)return Jt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},dh=new D,Bm=new D,zm=new te,Vn=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=dh.subVectors(n,e).cross(Bm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(dh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||zm.getNormalMatrix(t),s=this.coplanarPoint(dh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Hm=0,Pi=class extends Ii{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Hm++}),this.uuid=or(),this.name="",this.type="Material",this.blending=Kr,this.side=Ns,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Uh,this.blendDst=Fh,this.blendEquation=nr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qt(0,0,0),this.blendAlpha=0,this.depthFunc=Nr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Of,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=tc,this.stencilZFail=tc,this.stencilZPass=tc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Jt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Jt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new qt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Vn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ot().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ot().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},is=new D,fh=new D,Ua=new D,Fa=new D,$s=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,is)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=is.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(is.copy(this.origin).addScaledVector(this.direction,e),is.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){fh.copy(t).add(e).multiplyScalar(.5),Ua.copy(e).sub(t).normalize(),Fa.copy(this.origin).sub(fh);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Ua),a=Fa.dot(this.direction),c=-Fa.dot(Ua),l=Fa.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*c-a,f=o*a-c,p=r*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=p?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(fh).addScaledVector(Ua,f),d}intersectSphere(t,e){if(t.radius<0)return null;is.subVectors(t.center,this.origin);let n=is.dot(this.direction),s=is.dot(is)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,is)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,u=t.x-o.x,f=t.y-o.y,d=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=n.x-o.x,_=n.y-o.y,v=n.z-o.z,M=Math.abs(c),S=Math.abs(l),b=Math.abs(h),y,E,L,R,A,C,N,I,B,H,k,st;if(M>=S&&M>=b?(L=c,C=u,B=p,st=g,c>=0?(y=l,E=h,R=f,A=d,N=x,I=m,H=_,k=v):(y=h,E=l,R=d,A=f,N=m,I=x,H=v,k=_)):S>=b?(L=l,C=f,B=x,st=_,l>=0?(y=h,E=c,R=d,A=u,N=m,I=p,H=v,k=g):(y=c,E=h,R=u,A=d,N=p,I=m,H=g,k=v)):(L=h,C=d,B=m,st=v,h>=0?(y=c,E=l,R=u,A=f,N=p,I=x,H=g,k=_):(y=l,E=c,R=f,A=u,N=x,I=p,H=_,k=g)),L===0)return null;let W=y/L,j=E/L,J=1/L,gt=R-W*C,Bt=A-j*C,Z=N-W*B,dt=I-j*B,Rt=H-W*st,Gt=k-j*st,mt=Rt*dt-Gt*Z,Dt=gt*Gt-Bt*Rt,Me=Z*Bt-dt*gt;if(s){if(mt<0||Dt<0||Me<0)return null}else if((mt<0||Dt<0||Me<0)&&(mt>0||Dt>0||Me>0))return null;let Vt=mt+Dt+Me;if(Vt===0)return null;let ee=J*(mt*C+Dt*B+Me*st);return(Vt>0?ee<0:ee>0)?null:this.at(ee/Vt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Gr=class extends Pi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vi,this.combine=Nc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Gd=new ue,Ys=new $s,Oa=new as,Vd=new D,Ba=new D,za=new D,Ha=new D,ph=new D,ka=new D,Wd=new D,Ga=new D,It=class extends Pe{constructor(t=new Kt,e=new Gr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){ka.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],u=r[c];h!==0&&(ph.fromBufferAttribute(u,t),o?ka.addScaledVector(ph,h):ka.addScaledVector(ph.sub(e),h))}e.add(ka)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Oa.copy(n.boundingSphere),Oa.applyMatrix4(r),Ys.copy(t.ray).recast(t.near),!(Oa.containsPoint(Ys.origin)===!1&&(Ys.intersectSphere(Oa,Vd)===null||Ys.origin.distanceToSquared(Vd)>(t.far-t.near)**2))&&(Gd.copy(r).invert(),Ys.copy(t.ray).applyMatrix4(Gd),!(n.boundingBox!==null&&Ys.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ys)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],_=Math.max(m.start,d.start),v=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let M=_,S=v;M<S;M+=3){let b=a.getX(M),y=a.getX(M+1),E=a.getX(M+2);s=Va(this,g,t,n,l,h,u,b,y,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let _=a.getX(m),v=a.getX(m+1),M=a.getX(m+2);s=Va(this,o,t,n,l,h,u,_,v,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],_=Math.max(m.start,d.start),v=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let M=_,S=v;M<S;M+=3){let b=M,y=M+1,E=M+2;s=Va(this,g,t,n,l,h,u,b,y,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let _=m,v=m+1,M=m+2;s=Va(this,o,t,n,l,h,u,_,v,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};yn=class extends Un{constructor(t=null,e=1,n=1,s,r,o,a,c,l=rn,h=rn,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Do=class extends cn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Cr=new ue,Xd=new ue,Wa=[],qd=new Xi,Gm=new ue,_o=new It,yo=new as,Yn=class extends It{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Do(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Gm)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Xi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cr),qd.copy(t.boundingBox).applyMatrix4(Cr),this.boundingBox.union(qd)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new as),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cr),yo.copy(t.boundingSphere).applyMatrix4(Cr),this.boundingSphere.union(yo)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(_o.geometry=this.geometry,_o.material=this.material,_o.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yo.copy(this.boundingSphere),yo.applyMatrix4(n),t.ray.intersectsSphere(yo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Cr),Xd.multiplyMatrices(n,Cr),_o.matrixWorld=Xd,_o.raycast(t,Wa);for(let o=0,a=Wa.length;o<a;o++){let c=Wa[o];c.instanceId=r,c.object=this,e.push(c)}Wa.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Do(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new yn(new Float32Array(s*this.count),s,this.count,kc,_i));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Zs=new as,Vm=new ot(.5,.5),Xa=new D,ws=class{constructor(t=new Vn,e=new Vn,n=new Vn,s=new Vn,r=new Vn,o=new Vn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=mi,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],_=r[12],v=r[13],M=r[14],S=r[15];if(s[0].setComponents(l-o,d-h,g-p,S-_).normalize(),s[1].setComponents(l+o,d+h,g+p,S+_).normalize(),s[2].setComponents(l+a,d+u,g+x,S+v).normalize(),s[3].setComponents(l-a,d-u,g-x,S-v).normalize(),n)s[4].setComponents(c,f,m,M).normalize(),s[5].setComponents(l-c,d-f,g-m,S-M).normalize();else if(s[4].setComponents(l-c,d-f,g-m,S-M).normalize(),e===mi)s[5].setComponents(l+c,d+f,g+m,S+M).normalize();else if(e===Or)s[5].setComponents(c,f,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Zs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Zs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Zs)}intersectsSprite(t){Zs.center.set(0,0,0);let e=Vm.distanceTo(t.center);return Zs.radius=.7071067811865476+e,Zs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Zs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Xa.x=s.normal.x>0?t.max.x:t.min.x,Xa.y=s.normal.y>0?t.max.y:t.min.y,Xa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Xa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Yd=new ue,hc=class i{constructor(){this.coordinateSystem=mi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Yd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ws),n[s].setFromProjectionMatrix(Yd,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new ws),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}},Ts=class extends Pi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new qt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},uc=new D,dc=new D,Zd=new ue,Mo=new $s,qa=new as,mh=new D,Jd=new D,fc=class extends Pe{constructor(t=new Kt,e=new Ts){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)uc.fromBufferAttribute(e,s-1),dc.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=uc.distanceTo(dc);t.setAttribute("lineDistance",new ct(n,1))}else Jt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),qa.copy(n.boundingSphere),qa.applyMatrix4(s),qa.radius+=r,t.ray.intersectsSphere(qa)===!1)return;Zd.copy(s).invert(),Mo.copy(t.ray).applyMatrix4(Zd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let x=d,m=p-1;x<m;x+=l){let g=h.getX(x),_=h.getX(x+1),v=Ya(this,t,Mo,c,g,_,x);v&&e.push(v)}if(this.isLineLoop){let x=h.getX(p-1),m=h.getX(d),g=Ya(this,t,Mo,c,x,m,p-1);g&&e.push(g)}}else{let d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let x=d,m=p-1;x<m;x+=l){let g=Ya(this,t,Mo,c,x,x+1,x);g&&e.push(g)}if(this.isLineLoop){let x=Ya(this,t,Mo,c,p-1,d,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};Kd=new D,$d=new D,js=class extends fc{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Kd.fromBufferAttribute(e,s),$d.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Kd.distanceTo($d);t.setAttribute("lineDistance",new ct(n,1))}else Jt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},As=class extends Un{constructor(t=[],e,n,s,r,o,a,c,l,h,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isCompressedTexture=!0,this.image={width:e,height:n},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}},No=class extends Un{constructor(t=[],e=ir,n,s,r,o,a,c,l,h){super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},cs=class extends Un{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},ls=class extends Un{constructor(t,e,n=Li,s,r,o,a=rn,c=rn,l,h=rs,u=1){if(h!==rs&&h!==hs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new os(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Uo=class extends ls{constructor(t,e=Li,n=ir,s,r,o=rn,a=rn,c,l=rs){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Fo=class extends Un{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Be=class i extends Kt{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ct(l,3)),this.setAttribute("normal",new ct(h,3)),this.setAttribute("uv",new ct(u,2));function p(x,m,g,_,v,M,S,b,y,E,L){let R=M/y,A=S/E,C=M/2,N=S/2,I=b/2,B=y+1,H=E+1,k=0,st=0,W=new D;for(let j=0;j<H;j++){let J=j*A-N;for(let gt=0;gt<B;gt++){let Bt=gt*R-C;W[x]=Bt*_,W[m]=J*v,W[g]=I,l.push(W.x,W.y,W.z),W[x]=0,W[m]=0,W[g]=b>0?1:-1,h.push(W.x,W.y,W.z),u.push(gt/y),u.push(1-j/E),k+=1}}for(let j=0;j<E;j++)for(let J=0;J<y;J++){let gt=f+J+B*j,Bt=f+J+B*(j+1),Z=f+(J+1)+B*(j+1),dt=f+(J+1)+B*j;c.push(gt,Bt,dt),c.push(Bt,Z,dt),st+=6}a.addGroup(d,st,L),d+=st,f+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Rs=class i extends Kt{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new D,h=new ot;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=n+u/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ct(o,3)),this.setAttribute("normal",new ct(a,3)),this.setAttribute("uv",new ct(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Ze=class i extends Kt{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,x=[],m=n/2,g=0;_(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new ct(u,3)),this.setAttribute("normal",new ct(f,3)),this.setAttribute("uv",new ct(d,2));function _(){let M=new D,S=new D,b=0,y=(e-t)/n;for(let E=0;E<=r;E++){let L=[],R=E/r,A=R*(e-t)+t;for(let C=0;C<=s;C++){let N=C/s,I=N*c+a,B=Math.sin(I),H=Math.cos(I);S.x=A*B,S.y=-R*n+m,S.z=A*H,u.push(S.x,S.y,S.z),M.set(B,y,H).normalize(),f.push(M.x,M.y,M.z),d.push(N,1-R),L.push(p++)}x.push(L)}for(let E=0;E<s;E++)for(let L=0;L<r;L++){let R=x[L][E],A=x[L+1][E],C=x[L+1][E+1],N=x[L][E+1];(t>0||L!==0)&&(h.push(R,A,N),b+=3),(e>0||L!==r-1)&&(h.push(A,C,N),b+=3)}l.addGroup(g,b,0),g+=b}function v(M){let S=p,b=new ot,y=new D,E=0,L=M===!0?t:e,R=M===!0?1:-1;for(let C=1;C<=s;C++)u.push(0,m*R,0),f.push(0,R,0),d.push(.5,.5),p++;let A=p;for(let C=0;C<=s;C++){let I=C/s*c+a,B=Math.cos(I),H=Math.sin(I);y.x=L*H,y.y=m*R,y.z=L*B,u.push(y.x,y.y,y.z),f.push(0,R,0),b.x=B*.5+.5,b.y=H*.5*R+.5,d.push(b.x,b.y),p++}for(let C=0;C<s;C++){let N=S+C,I=A+C;M===!0?h.push(I,I+1,N):h.push(I+1,I,N),E+=3}l.addGroup(g,E,M===!0?1:2),g+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ni=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Jt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new ot:new D);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new D,s=[],r=[],o=[],a=new D,c=new ue;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new D)}r[0]=new D,o[0]=new D;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(oe(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,p))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(oe(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],d*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Vr=class extends ni{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new ot){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*h-d*u+this.aX,l=f*u+d*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},pc=class extends Vr{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};jd=new D,Qd=new D,gh=new su,xh=new su,_h=new su,Le=class extends ni{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Qd.subVectors(s[0],s[1]).add(s[0]),l=Qd);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(jd.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=jd),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),gh.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,p,x,m),xh.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,p,x,m),_h.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(gh.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),xh.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),_h.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(gh.calc(c),xh.calc(c),_h.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};Oo=class extends ni{constructor(t=new ot,e=new ot,n=new ot,s=new ot){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new ot){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(wo(t,s.x,r.x,o.x,a.x),wo(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},mc=class extends ni{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(wo(t,s.x,r.x,o.x,a.x),wo(t,s.y,r.y,o.y,a.y),wo(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Bo=class extends ni{constructor(t=new ot,e=new ot){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ot){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ot){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},gc=class extends ni{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},zo=class extends ni{constructor(t=new ot,e=new ot,n=new ot){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ot){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Eo(t,s.x,r.x,o.x),Eo(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ho=class extends ni{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Eo(t,s.x,r.x,o.x),Eo(t,s.y,r.y,o.y),Eo(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ko=class extends ni{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ot){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(tf(a,c.x,l.x,h.x,u.x),tf(a,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new ot().fromArray(s))}return this}},xc=Object.freeze({__proto__:null,ArcCurve:pc,CatmullRomCurve3:Le,CubicBezierCurve:Oo,CubicBezierCurve3:mc,EllipseCurve:Vr,LineCurve:Bo,LineCurve3:gc,QuadraticBezierCurve:zo,QuadraticBezierCurve3:Ho,SplineCurve:ko}),_c=class extends ni{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new xc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new xc[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},qi=class extends _c{constructor(t){super(),this.type="Path",this.currentPoint=new ot,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Bo(this.currentPoint.clone(),new ot(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new zo(this.currentPoint.clone(),new ot(t,e),new ot(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new Oo(this.currentPoint.clone(),new ot(t,e),new ot(n,s),new ot(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new ko(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){let l=new Vr(t,e,n,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Sn=class extends qi{constructor(t){super(t),this.uuid=or(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new qi().fromJSON(s))}return this}};Th=class{static triangulate(t,e,n=2){return $m(t,e,n)}},Gi=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];nf(t),sf(n,t);let o=t.length;e.forEach(nf);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,sf(n,e[c]);let a=Th.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};Zn=class i extends Kt{constructor(t=new Sn([new ot(.5,.5),new ot(-.5,.5),new ot(-.5,-.5),new ot(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){let l=t[a];o(l)}this.setAttribute("position",new ct(s,3)),this.setAttribute("uv",new ct(r,2)),this.computeVertexNormals();function o(a){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,_=e.UVGenerator!==void 0?e.UVGenerator:pg,v,M=!1,S,b,y,E;if(g){v=g.getSpacedPoints(h),M=!0,f=!1;let z=g.isCatmullRomCurve3?g.closed:!1;S=g.computeFrenetFrames(h,z),b=new D,y=new D,E=new D}f||(m=0,d=0,p=0,x=0);let L=a.extractPoints(l),R=L.shape,A=L.holes;if(!Gi.isClockWise(R)){R=R.reverse();for(let z=0,Y=A.length;z<Y;z++){let K=A[z];Gi.isClockWise(K)&&(A[z]=K.reverse())}}function N(z){let K=10000000000000001e-36,at=z[0];for(let rt=1;rt<=z.length;rt++){let Et=rt%z.length,nt=z[Et],wt=nt.x-at.x,Pt=nt.y-at.y,Lt=wt*wt+Pt*Pt,F=Math.max(Math.abs(nt.x),Math.abs(nt.y),Math.abs(at.x),Math.abs(at.y)),Se=K*F*F;if(Lt<=Se){z.splice(Et,1),rt--;continue}at=nt}}N(R),A.forEach(N);let I=A.length,B=R;for(let z=0;z<I;z++){let Y=A[z];R=R.concat(Y)}function H(z,Y,K){return Y||jt("ExtrudeGeometry: vec does not exist"),z.clone().addScaledVector(Y,K)}let k=R.length;function st(z,Y,K){let at,rt,Et,nt=z.x-Y.x,wt=z.y-Y.y,Pt=K.x-z.x,Lt=K.y-z.y,F=nt*nt+wt*wt,Se=nt*Lt-wt*Pt;if(Math.abs(Se)>Number.EPSILON){let ie=Math.sqrt(F),fe=Math.sqrt(Pt*Pt+Lt*Lt),ft=Y.x-wt/ie,ze=Y.y+nt/ie,Zt=K.x-Lt/fe,Qt=K.y+Pt/fe,P=((Zt-ft)*Lt-(Qt-ze)*Pt)/(nt*Lt-wt*Pt);at=ft+nt*P-z.x,rt=ze+wt*P-z.y;let w=at*at+rt*rt;if(w<=2)return new ot(at,rt);Et=Math.sqrt(w/2)}else{let ie=!1;nt>Number.EPSILON?Pt>Number.EPSILON&&(ie=!0):nt<-Number.EPSILON?Pt<-Number.EPSILON&&(ie=!0):Math.sign(wt)===Math.sign(Lt)&&(ie=!0),ie?(at=-wt,rt=nt,Et=Math.sqrt(F)):(at=nt,rt=wt,Et=Math.sqrt(F/2))}return new ot(at/Et,rt/Et)}let W=[];for(let z=0,Y=B.length,K=Y-1,at=z+1;z<Y;z++,K++,at++)K===Y&&(K=0),at===Y&&(at=0),W[z]=st(B[z],B[K],B[at]);let j=[],J,gt=W.concat();for(let z=0,Y=I;z<Y;z++){let K=A[z];J=[];for(let at=0,rt=K.length,Et=rt-1,nt=at+1;at<rt;at++,Et++,nt++)Et===rt&&(Et=0),nt===rt&&(nt=0),J[at]=st(K[at],K[Et],K[nt]);j.push(J),gt=gt.concat(J)}let Bt;if(m===0)Bt=Gi.triangulateShape(B,A);else{let z=[],Y=[];for(let K=0;K<m;K++){let at=K/m,rt=d*Math.cos(at*Math.PI/2),Et=p*Math.sin(at*Math.PI/2)+x;for(let nt=0,wt=B.length;nt<wt;nt++){let Pt=H(B[nt],W[nt],Et);Dt(Pt.x,Pt.y,-rt),at===0&&z.push(Pt)}for(let nt=0,wt=I;nt<wt;nt++){let Pt=A[nt];J=j[nt];let Lt=[];for(let F=0,Se=Pt.length;F<Se;F++){let ie=H(Pt[F],J[F],Et);Dt(ie.x,ie.y,-rt),at===0&&Lt.push(ie)}at===0&&Y.push(Lt)}}Bt=Gi.triangulateShape(z,Y)}let Z=Bt.length,dt=p+x;for(let z=0;z<k;z++){let Y=f?H(R[z],gt[z],dt):R[z];M?(y.copy(S.normals[0]).multiplyScalar(Y.x),b.copy(S.binormals[0]).multiplyScalar(Y.y),E.copy(v[0]).add(y).add(b),Dt(E.x,E.y,E.z)):Dt(Y.x,Y.y,0)}for(let z=1;z<=h;z++)for(let Y=0;Y<k;Y++){let K=f?H(R[Y],gt[Y],dt):R[Y];M?(y.copy(S.normals[z]).multiplyScalar(K.x),b.copy(S.binormals[z]).multiplyScalar(K.y),E.copy(v[z]).add(y).add(b),Dt(E.x,E.y,E.z)):Dt(K.x,K.y,u/h*z)}for(let z=m-1;z>=0;z--){let Y=z/m,K=d*Math.cos(Y*Math.PI/2),at=p*Math.sin(Y*Math.PI/2)+x;for(let rt=0,Et=B.length;rt<Et;rt++){let nt=H(B[rt],W[rt],at);Dt(nt.x,nt.y,u+K)}for(let rt=0,Et=A.length;rt<Et;rt++){let nt=A[rt];J=j[rt];for(let wt=0,Pt=nt.length;wt<Pt;wt++){let Lt=H(nt[wt],J[wt],at);M?Dt(Lt.x,Lt.y+v[h-1].y,v[h-1].x+K):Dt(Lt.x,Lt.y,u+K)}}}Rt(),Gt();function Rt(){let z=s.length/3;if(f){let Y=0,K=k*Y;for(let at=0;at<Z;at++){let rt=Bt[at];Me(rt[2]+K,rt[1]+K,rt[0]+K)}Y=h+m*2,K=k*Y;for(let at=0;at<Z;at++){let rt=Bt[at];Me(rt[0]+K,rt[1]+K,rt[2]+K)}}else{for(let Y=0;Y<Z;Y++){let K=Bt[Y];Me(K[2],K[1],K[0])}for(let Y=0;Y<Z;Y++){let K=Bt[Y];Me(K[0]+k*h,K[1]+k*h,K[2]+k*h)}}n.addGroup(z,s.length/3-z,0)}function Gt(){let z=s.length/3,Y=0;mt(B,Y),Y+=B.length;for(let K=0,at=A.length;K<at;K++){let rt=A[K];mt(rt,Y),Y+=rt.length}n.addGroup(z,s.length/3-z,1)}function mt(z,Y){let K=z.length;for(;--K>=0;){let at=K,rt=K-1;rt<0&&(rt=z.length-1);for(let Et=0,nt=h+m*2;Et<nt;Et++){let wt=k*Et,Pt=k*(Et+1),Lt=Y+at+wt,F=Y+rt+wt,Se=Y+rt+Pt,ie=Y+at+Pt;Vt(Lt,F,Se,ie)}}}function Dt(z,Y,K){c.push(z),c.push(Y),c.push(K)}function Me(z,Y,K){ee(z),ee(Y),ee(K);let at=s.length/3,rt=_.generateTopUV(n,s,at-3,at-2,at-1);ne(rt[0]),ne(rt[1]),ne(rt[2])}function Vt(z,Y,K,at){ee(z),ee(Y),ee(at),ee(Y),ee(K),ee(at);let rt=s.length/3,Et=_.generateSideWallUV(n,s,rt-6,rt-3,rt-2,rt-1);ne(Et[0]),ne(Et[1]),ne(Et[3]),ne(Et[1]),ne(Et[2]),ne(Et[3])}function ee(z){s.push(c[z*3+0]),s.push(c[z*3+1]),s.push(c[z*3+2])}function ne(z){r.push(z.x),r.push(z.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return mg(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new xc[s.type]().fromJSON(s)),new i(n,t.options)}},pg={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new ot(r,o),new ot(a,c),new ot(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],u=t[n*3+2],f=t[s*3],d=t[s*3+1],p=t[s*3+2],x=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new ot(o,1-c),new ot(l,1-u),new ot(f,1-p),new ot(x,1-g)]:[new ot(a,1-c),new ot(h,1-u),new ot(d,1-p),new ot(m,1-g)]}};gi=class i extends Kt{constructor(t=[new ot(0,-.5),new ot(.5,0),new ot(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=oe(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/e,u=new D,f=new ot,d=new D,p=new D,x=new D,m=0,g=0;for(let _=0;_<=t.length-1;_++)switch(_){case 0:m=t[_+1].x-t[_].x,g=t[_+1].y-t[_].y,d.x=g*1,d.y=-m,d.z=g*0,x.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:x.normalize(),c.push(x.x,x.y,x.z);break;default:m=t[_+1].x-t[_].x,g=t[_+1].y-t[_].y,d.x=g*1,d.y=-m,d.z=g*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),c.push(d.x,d.y,d.z),x.copy(p)}for(let _=0;_<=e;_++){let v=n+_*h*s,M=Math.sin(v),S=Math.cos(v);for(let b=0;b<=t.length-1;b++){u.x=t[b].x*M,u.y=t[b].y,u.z=t[b].x*S,o.push(u.x,u.y,u.z),f.x=_/e,f.y=b/(t.length-1),a.push(f.x,f.y);let y=c[3*b+0]*M,E=c[3*b+1],L=c[3*b+0]*S;l.push(y,E,L)}}for(let _=0;_<e;_++)for(let v=0;v<t.length-1;v++){let M=v+_*t.length,S=M,b=M+t.length,y=M+t.length+1,E=M+1;r.push(S,b,E),r.push(y,E,b)}this.setIndex(r),this.setAttribute("position",new ct(o,3)),this.setAttribute("uv",new ct(a,2)),this.setAttribute("normal",new ct(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}},En=class i extends Kt{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,f=e/c,d=[],p=[],x=[],m=[];for(let g=0;g<h;g++){let _=g*f-o;for(let v=0;v<l;v++){let M=v*u-r;p.push(M,-_,0),x.push(0,0,1),m.push(v/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let _=0;_<a;_++){let v=_+l*g,M=_+l*(g+1),S=_+1+l*(g+1),b=_+1+l*g;d.push(v,M,b),d.push(M,S,b)}this.setIndex(d),this.setAttribute("position",new ct(p,3)),this.setAttribute("normal",new ct(x,3)),this.setAttribute("uv",new ct(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Xo=class i extends Kt{constructor(t=new Sn([new ot(0,.5),new ot(-.5,-.5),new ot(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],o=[],a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new ct(s,3)),this.setAttribute("normal",new ct(r,3)),this.setAttribute("uv",new ct(o,2));function l(h){let u=s.length/3,f=h.extractPoints(e),d=f.shape,p=f.holes;Gi.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,g=p.length;m<g;m++){let _=p[m];Gi.isClockWise(_)===!0&&(p[m]=_.reverse())}let x=Gi.triangulateShape(d,p);for(let m=0,g=p.length;m<g;m++){let _=p[m];d=d.concat(_)}for(let m=0,g=d.length;m<g;m++){let _=d[m];s.push(_.x,_.y,0),r.push(0,0,1),o.push(_.x,_.y)}for(let m=0,g=x.length;m<g;m++){let _=x[m],v=_[0]+u,M=_[1]+u,S=_[2]+u;n.push(v,M,S),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return gg(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let o=e[t.shapes[s]];n.push(o)}return new i(n,t.curveSegments)}};ii=class i extends Kt{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new D,f=new D,d=[],p=[],x=[],m=[];for(let g=0;g<=n;g++){let _=[],v=g/n,M=o+v*a,S=t*Math.cos(M),b=Math.sqrt(t*t-S*S),y=0;g===0&&o===0?y=.5/e:g===n&&c===Math.PI&&(y=-.5/e);for(let E=0;E<=e;E++){let L=E/e,R=s+L*r;u.x=-b*Math.cos(R),u.y=S,u.z=b*Math.sin(R),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(L+y,1-v),_.push(l++)}h.push(_)}for(let g=0;g<n;g++)for(let _=0;_<e;_++){let v=h[g][_+1],M=h[g][_],S=h[g+1][_],b=h[g+1][_+1];(g!==0||o>0)&&d.push(v,M,b),(g!==n-1||c<Math.PI)&&d.push(M,S,b)}this.setIndex(d),this.setAttribute("position",new ct(p,3)),this.setAttribute("normal",new ct(x,3)),this.setAttribute("uv",new ct(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Fn=class i extends Kt{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],u=[],f=new D,d=new D,p=new D;for(let x=0;x<=n;x++){let m=o+x/n*a;for(let g=0;g<=s;g++){let _=g/s*r;d.x=(t+e*Math.cos(m))*Math.cos(_),d.y=(t+e*Math.cos(m))*Math.sin(_),d.z=e*Math.sin(m),l.push(d.x,d.y,d.z),f.x=t*Math.cos(_),f.y=t*Math.sin(_),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(g/s),u.push(x/n)}}for(let x=1;x<=n;x++)for(let m=1;m<=s;m++){let g=(s+1)*x+m-1,_=(s+1)*(x-1)+m-1,v=(s+1)*(x-1)+m,M=(s+1)*x+m;c.push(g,_,M),c.push(_,v,M)}this.setIndex(c),this.setAttribute("position",new ct(l,3)),this.setAttribute("normal",new ct(h,3)),this.setAttribute("uv",new ct(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Je=class i extends Kt{constructor(t=new Ho(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new D,c=new D,l=new ot,h=new D,u=[],f=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new ct(u,3)),this.setAttribute("normal",new ct(f,3)),this.setAttribute("uv",new ct(d,2));function x(){for(let v=0;v<e;v++)m(v);m(r===!1?e:0),_(),g()}function m(v){h=t.getPointAt(v/e,h);let M=o.normals[v],S=o.binormals[v];for(let b=0;b<=s;b++){let y=b/s*Math.PI*2,E=Math.sin(y),L=-Math.cos(y);c.x=L*M.x+E*S.x,c.y=L*M.y+E*S.y,c.z=L*M.z+E*S.z,c.normalize(),f.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,u.push(a.x,a.y,a.z)}}function g(){for(let v=1;v<=e;v++)for(let M=1;M<=s;M++){let S=(s+1)*(v-1)+(M-1),b=(s+1)*v+(M-1),y=(s+1)*v+M,E=(s+1)*(v-1)+M;p.push(S,b,E),p.push(b,y,E)}}function _(){for(let v=0;v<=e;v++)for(let M=0;M<=s;M++)l.x=v/e,l.y=M/s,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new xc[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},qo=class extends Pi{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new qt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}};vl={clone:ar,merge:On},_g=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,xi=class extends Pi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_g,this.fragmentShader=yg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ar(t.uniforms),this.uniformsGroups=xg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new qt().setHex(s.value);break;case"v2":this.uniforms[n].value=new ot().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Ue().fromArray(s.value);break;case"m3":this.uniforms[n].value=new te().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ue().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},yc=class extends xi{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},re=class extends Pi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new qt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ca,this.normalScale=new ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Yo=class extends re{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ot(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return oe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new qt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new qt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new qt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return Js('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){Js('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},Zo=class extends Pi{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ca,this.normalScale=new ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vi,this.combine=Nc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Mc=class extends Pi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Uf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},vc=class extends Pi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};Cs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},bc=class extends Cs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:vh,endingEnd:vh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case bh:r=t,a=2*e-n;break;case Sh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case bh:o=t,c=2*n-e;break;case Sh:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),x=p*p,m=x*p,g=-f*m+2*f*x-f*p,_=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*p+1,v=(-1-d)*m+(1.5+d)*x+.5*p,M=d*m-d*x;for(let S=0;S!==a;++S)r[S]=g*o[h+S]+_*o[l+S]+v*o[c+S]+M*o[u+S];return r}},Sc=class extends Cs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},Ec=class extends Cs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},wc=class extends Cs{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-e)/(s-e),x=1-p;for(let m=0;m!==a;++m)r[m]=o[l+m]*x+o[c+m]*p;return r}let f=a*2,d=t-1;for(let p=0;p!==a;++p){let x=o[l+p],m=o[c+p],g=d*f+p*2,_=u[g],v=u[g+1],M=t*f+p*2,S=h[M],b=h[M+1],y=vg(n,e,_,S,s);r[p]=ep(y,x,v,b,m)}return r}};si=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ir(e,this.TimeBufferType),this.values=Ir(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ir(t.times,Array),values:Ir(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Ka(t.settings)&&(n.settings={inTangents:Ir(t.settings.inTangents,Array),outTangents:Ir(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ec(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Sc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new bc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new wc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ks:e=this.InterpolantFactoryMethodDiscrete;break;case Fr:e=this.InterpolantFactoryMethodLinear;break;case Qa:e=this.InterpolantFactoryMethodSmooth;break;case Mh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Jt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ks;case this.InterpolantFactoryMethodLinear:return Fr;case this.InterpolantFactoryMethodSmooth:return Qa;case this.InterpolantFactoryMethodBezier:return Mh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Ka(this.settings)&&(of(this.settings.inTangents,t),of(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Ka(this.settings)&&(af(this.settings.inTangents,t),af(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(jt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(jt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){jt("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){jt("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&lm(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){jt("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Qa,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let x=e[u+p];if(x!==e[f+p]||x!==e[d+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Ka(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};si.prototype.ValueTypeName="";si.prototype.TimeBufferType=Float32Array;si.prototype.ValueBufferType=Float32Array;si.prototype.DefaultInterpolation=Fr;Is=class extends si{constructor(t,e,n){super(t,e,n)}};Is.prototype.ValueTypeName="bool";Is.prototype.ValueBufferType=Array;Is.prototype.DefaultInterpolation=Ks;Is.prototype.InterpolantFactoryMethodLinear=void 0;Is.prototype.InterpolantFactoryMethodSmooth=void 0;Tc=class extends si{constructor(t,e,n,s){super(t,e,n,s)}};Tc.prototype.ValueTypeName="color";Ac=class extends si{constructor(t,e,n,s){super(t,e,n,s)}};Ac.prototype.ValueTypeName="number";Rc=class extends Cs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)Wn.slerpFlat(r,0,o,l-a,o,l,c);return r}},Jo=class extends si{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Rc(this.times,this.values,this.getValueSize(),t)}};Jo.prototype.ValueTypeName="quaternion";Jo.prototype.InterpolantFactoryMethodSmooth=void 0;Ps=class extends si{constructor(t,e,n){super(t,e,n)}};Ps.prototype.ValueTypeName="string";Ps.prototype.ValueBufferType=Array;Ps.prototype.DefaultInterpolation=Ks;Ps.prototype.InterpolantFactoryMethodLinear=void 0;Ps.prototype.InterpolantFactoryMethodSmooth=void 0;Cc=class extends si{constructor(t,e,n,s){super(t,e,n,s)}};Cc.prototype.ValueTypeName="vector";Ic=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],p=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},np=new Ic,Pc=class{constructor(t){this.manager=t!==void 0?t:np,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Pc.DEFAULT_MATERIAL_NAME="__DEFAULT";Xr=class extends Pe{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new qt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Ko=class extends Xr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Pe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},yh=new ue,cf=new D,lf=new D,$o=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ot(512,512),this.mapType=Jn,this.map=null,this.mapPass=null,this.matrix=new ue,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ws,this._frameExtents=new ot(1,1),this._viewportCount=1,this._viewports=[new Ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;cf.setFromMatrixPosition(t.matrixWorld),e.position.copy(cf),lf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(lf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){yh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(yh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===Or||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(yh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},$a=new D,ja=new Wn,ki=new D,jo=class extends Pe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ue,this.projectionMatrix=new ue,this.projectionMatrixInverse=new ue,this.coordinateSystem=mi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose($a,ja,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose($a,ja,ki.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose($a,ja,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose($a,ja,ki.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ss=new D,hf=new ot,uf=new ot,Nn=class extends jo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=zr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(bo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return zr*2*Math.atan(Math.tan(bo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ss.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ss.x,Ss.y).multiplyScalar(-t/Ss.z),Ss.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ss.x,Ss.y).multiplyScalar(-t/Ss.z)}getViewSize(t,e){return this.getViewBounds(t,hf,uf),e.subVectors(uf,hf)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(bo*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ah=class extends $o{constructor(){super(new Nn(90,1,.5,500)),this.isPointLightShadow=!0}},Yi=class extends Xr{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Ah}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Qo=class extends jo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Rh=class extends $o{constructor(){super(new Qo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},qr=class extends Xr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Pe.DEFAULT_UP),this.updateMatrix(),this.target=new Pe,this.shadow=new Rh}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},Pr=-90,Lr=1,Yr=class extends Pe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Nn(Pr,Lr,t,e);s.layers=this.layers,this.add(s);let r=new Nn(Pr,Lr,t,e);r.layers=this.layers,this.add(r);let o=new Nn(Pr,Lr,t,e);o.layers=this.layers,this.add(o);let a=new Nn(Pr,Lr,t,e);a.layers=this.layers,this.add(a);let c=new Nn(Pr,Lr,t,e);c.layers=this.layers,this.add(c);let l=new Nn(Pr,Lr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===mi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Or)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Lc=class extends Nn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},ou="\\[\\]\\.:\\/",bg=new RegExp("["+ou+"]","g"),au="[^"+ou+"]",Sg="[^"+ou.replace("\\.","")+"]",Eg=/((?:WC+[\/:])*)/.source.replace("WC",au),wg=/(WCOD+)?/.source.replace("WCOD",Sg),Tg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",au),Ag=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",au),Rg=new RegExp("^"+Eg+wg+Tg+Ag+"$"),Cg=["material","materials","bones","map"],Ch=class{constructor(t,e,n){let s=n||Te.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Te=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(bg,"")}static parseTrackName(t){let e=Rg.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Cg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Jt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){jt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){jt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){jt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){jt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){jt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;jt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Te.Composite=Ch;Te.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Te.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Te.prototype.GetterByBindingType=[Te.prototype._getValue_direct,Te.prototype._getValue_array,Te.prototype._getValue_arrayElement,Te.prototype._getValue_toArray];Te.prototype.SetterByBindingTypeAndVersioning=[[Te.prototype._setValue_direct,Te.prototype._setValue_direct_setNeedsUpdate,Te.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_array,Te.prototype._setValue_array_setNeedsUpdate,Te.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_arrayElement,Te.prototype._setValue_arrayElement_setNeedsUpdate,Te.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_fromArray,Te.prototype._setValue_fromArray_setNeedsUpdate,Te.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];Ob=new Float32Array(1),Zr=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=oe(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(oe(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},fu=class fu{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};fu.prototype.isMatrix2=!0;Ih=fu,ta=class extends Ii{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Jt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187")});function Ep(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Pg(i){let t=new WeakMap;function e(a,c){let l=a.array,h=a.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let x=u[d];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}function d_(i,t,e,n,s,r){let o=new qt(0),a=s===!0?0:1,c,l,h=null,u=0,f=null;function d(_){let v=_.isScene===!0?_.background:null;if(v&&v.isTexture){let M=_.backgroundBlurriness>0;v=t.get(v,M)}return v}function p(_){let v=!1,M=d(_);M===null?m(o,a):M&&M.isColor&&(m(M,1),v=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||v)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(_,v){let M=d(v);M&&M.isCubeTexture?(l===void 0&&(l=new It(new Be(1,1,1),new xi({name:"BackgroundCubeMaterial",uniforms:ar(Ki.backgroundCube.uniforms),vertexShader:Ki.backgroundCube.vertexShader,fragmentShader:Ki.backgroundCube.fragmentShader,side:wn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,b,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=M,l.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(u_.makeRotationFromEuler(v.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(wp),l.material.toneMapped=ge.getTransfer(M.colorSpace)!==Ae,(h!==M||u!==M.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,f=i.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new It(new En(2,2),new xi({name:"BackgroundMaterial",uniforms:ar(Ki.background.uniforms),vertexShader:Ki.background.vertexShader,fragmentShader:Ki.background.fragmentShader,side:Ns,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=ge.getTransfer(M.colorSpace)!==Ae,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,f=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function m(_,v){_.getRGB(bl,ru(i)),e.buffers.color.setClear(bl.r,bl.g,bl.b,v,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,v=1){o.set(_),a=v,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(_){a=_,m(o,a)},render:p,addToRenderList:x,dispose:g}}function f_(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(A,C,N,I,B){let H=!1,k=u(A,I,N,C);r!==k&&(r=k,l(r.object)),H=d(A,I,N,B),H&&p(A,I,N,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,M(A,C,N,I),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function c(){return i.createVertexArray()}function l(A){return i.bindVertexArray(A)}function h(A){return i.deleteVertexArray(A)}function u(A,C,N,I){let B=I.wireframe===!0,H=n[C.id];H===void 0&&(H={},n[C.id]=H);let k=A.isInstancedMesh===!0?A.id:0,st=H[k];st===void 0&&(st={},H[k]=st);let W=st[N.id];W===void 0&&(W={},st[N.id]=W);let j=W[B];return j===void 0&&(j=f(c()),W[B]=j),j}function f(A){let C=[],N=[],I=[];for(let B=0;B<e;B++)C[B]=0,N[B]=0,I[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:N,attributeDivisors:I,object:A,attributes:{},index:null}}function d(A,C,N,I){let B=r.attributes,H=C.attributes,k=0,st=N.getAttributes();for(let W in st)if(st[W].location>=0){let J=B[W],gt=H[W];if(gt===void 0&&(W==="instanceMatrix"&&A.instanceMatrix&&(gt=A.instanceMatrix),W==="instanceColor"&&A.instanceColor&&(gt=A.instanceColor)),J===void 0||J.attribute!==gt||gt&&J.data!==gt.data)return!0;k++}return r.attributesNum!==k||r.index!==I}function p(A,C,N,I){let B={},H=C.attributes,k=0,st=N.getAttributes();for(let W in st)if(st[W].location>=0){let J=H[W];J===void 0&&(W==="instanceMatrix"&&A.instanceMatrix&&(J=A.instanceMatrix),W==="instanceColor"&&A.instanceColor&&(J=A.instanceColor));let gt={};gt.attribute=J,J&&J.data&&(gt.data=J.data),B[W]=gt,k++}r.attributes=B,r.attributesNum=k,r.index=I}function x(){let A=r.newAttributes;for(let C=0,N=A.length;C<N;C++)A[C]=0}function m(A){g(A,0)}function g(A,C){let N=r.newAttributes,I=r.enabledAttributes,B=r.attributeDivisors;N[A]=1,I[A]===0&&(i.enableVertexAttribArray(A),I[A]=1),B[A]!==C&&(i.vertexAttribDivisor(A,C),B[A]=C)}function _(){let A=r.newAttributes,C=r.enabledAttributes;for(let N=0,I=C.length;N<I;N++)C[N]!==A[N]&&(i.disableVertexAttribArray(N),C[N]=0)}function v(A,C,N,I,B,H,k){k===!0?i.vertexAttribIPointer(A,C,N,B,H):i.vertexAttribPointer(A,C,N,I,B,H)}function M(A,C,N,I){x();let B=I.attributes,H=N.getAttributes(),k=C.defaultAttributeValues;for(let st in H){let W=H[st];if(W.location>=0){let j=B[st];if(j===void 0&&(st==="instanceMatrix"&&A.instanceMatrix&&(j=A.instanceMatrix),st==="instanceColor"&&A.instanceColor&&(j=A.instanceColor)),j!==void 0){let J=j.normalized,gt=j.itemSize,Bt=t.get(j);if(Bt===void 0)continue;let Z=Bt.buffer,dt=Bt.type,Rt=Bt.bytesPerElement,Gt=dt===i.INT||dt===i.UNSIGNED_INT||j.gpuType===Bc;if(j.isInterleavedBufferAttribute){let mt=j.data,Dt=mt.isInterleavedBuffer===!0?mt.stride:mt.itemSize,Me=j.offset;if(mt.isInstancedInterleavedBuffer||mt.isInstancedBufferAttribute){for(let Vt=0;Vt<W.locationSize;Vt++)g(W.location+Vt,mt.meshPerAttribute);A.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=mt.meshPerAttribute*mt.count)}else for(let Vt=0;Vt<W.locationSize;Vt++)m(W.location+Vt);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Vt=0;Vt<W.locationSize;Vt++)v(W.location+Vt,gt/W.locationSize,dt,J,Dt*Rt,(Me+gt/W.locationSize*Vt)*Rt,Gt)}else{if(j.isInstancedBufferAttribute){for(let mt=0;mt<W.locationSize;mt++)g(W.location+mt,j.meshPerAttribute);A.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let mt=0;mt<W.locationSize;mt++)m(W.location+mt);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let mt=0;mt<W.locationSize;mt++)v(W.location+mt,gt/W.locationSize,dt,J,gt*Rt,gt/W.locationSize*mt*Rt,Gt)}}else if(k!==void 0){let J=k[st];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(W.location,J);break;case 3:i.vertexAttrib3fv(W.location,J);break;case 4:i.vertexAttrib4fv(W.location,J);break;default:i.vertexAttrib1fv(W.location,J)}}}}_()}function S(){L();for(let A in n){let C=n[A];for(let N in C){let I=C[N];for(let B in I){let H=I[B];for(let k in H)h(H[k].object),delete H[k];delete I[B]}}delete n[A]}}function b(A){if(n[A.id]===void 0)return;let C=n[A.id];for(let N in C){let I=C[N];for(let B in I){let H=I[B];for(let k in H)h(H[k].object),delete H[k];delete I[B]}}delete n[A.id]}function y(A){for(let C in n){let N=n[C];for(let I in N){let B=N[I];if(B[A.id]===void 0)continue;let H=B[A.id];for(let k in H)h(H[k].object),delete H[k];delete B[A.id]}}}function E(A){for(let C in n){let N=n[C],I=A.isInstancedMesh===!0?A.id:0,B=N[I];if(B!==void 0){for(let H in B){let k=B[H];for(let st in k)h(k[st].object),delete k[st];delete B[H]}delete N[I],Object.keys(N).length===0&&delete n[C]}}}function L(){R(),o=!0,r!==s&&(r=s,l(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:L,resetDefaultState:R,dispose:S,releaseStatesOfGeometry:b,releaseStatesOfObject:E,releaseStatesOfProgram:y,initAttributes:x,enableAttribute:m,disableUnusedAttributes:_}}function p_(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function o(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function a(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let f=0;for(let d=0;d<h;d++)f+=l[d];e.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function m_(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let y=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(y){return!(y!==Tn&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let E=y===ri&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(y!==Jn&&y!==_i&&!E&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(y){if(y==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(Jt("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Jt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Jt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:M,maxSamples:S,samples:b}}function g_(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Vn,a=new te,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,g=i.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):l();else{let _=r?0:n,v=_*4,M=g.clippingState||null;c.value=M,M=h(p,f,v,d);for(let S=0;S!==v;++S)M[S]=e[S];g.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=c.value,p!==!0||m===null){let g=d+x*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<g)&&(m=new Float32Array(g));for(let v=0,M=d;v!==x;++v,M+=4)o.copy(u[v]).applyMatrix4(_,a),o.normal.toArray(m,M),m[M+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}function sp(i,t,e){return new ua(i,{minFilter:He,generateMipmaps:t,type:ri,colorSpace:To,depthBuffer:e})}function da(i,t,e){return new xi({name:i,uniforms:t,vertexShader:he.cube_vert,fragmentShader:e,side:wn,blending:er,depthTest:!1,depthWrite:!1})}function b_(){return da("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Tp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function S_(){return da("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ap}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function E_(){return da("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${__}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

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

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function rp(){return da("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function op(){return da("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function w_(i){let t=new WeakMap,e=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Uc||d===Fc)if(t.has(f)){let p=t.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new ua(p.height);return x.fromEquirectangularTexture(i,f),t.set(f,x),f.addEventListener("dispose",l),a(x.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Uc||d===Fc,x=d===ir||d===$r;if(p||x){let m=e.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return n===null&&(n=new eo(i)),m=p?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{let _=f.image;return p&&_&&_.height>0||x&&_&&c(_)?(n===null&&(n=new eo(i)),m=p?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function a(f,d){return d===Uc?f.mapping=ir:d===Fc&&(f.mapping=$r),f}function c(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function l(f){let d=f.target;d.removeEventListener("dispose",l);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function T_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Js("WebGLRenderer: "+n+" extension not supported."),s}}}function A_(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let m in x)t.update(x[m],i.ARRAY_BUFFER)}function u(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let _=x!==null?x.array.length:m.array.length/3-1,v=m.count>=65535?Lo:Po,M=new v(Math.ceil(_/3)*6,1),S=M.array;if(x!==null){let y=x.array;g=x.version;for(let E=0,L=0;E<_;E+=3){let R=y[E+0],A=y[E+1],C=y[E+2];S[L++]=R,S[L++]=A,S[L++]=A,S[L++]=C,S[L++]=C,S[L++]=R}}else{g=m.version;for(let y=0,E=0;y<_;y+=3){let L=y+0,R=y+1,A=y+2;S[E++]=L,S[E++]=R,S[E++]=R,S[E++]=A,S[E++]=A,S[E++]=L}}M.version=g;let b=r.get(p);b&&t.remove(b),r.set(p,M)}function f(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in s){let x=s[p].deref();x!==void 0&&c(x)}}return{get:l,update:h,getWireframeAttribute:f,dispose:d}}function R_(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,f){i.drawElements(n,f,r,u*o),e.update(f,n,1)}function l(u,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,u*o,d),e.update(f,n,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];e.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function C_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:jt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function I_(i,t,e){let n=new WeakMap,s=new Ue;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let L=function(){y.dispose(),n.delete(a),a.removeEventListener("dispose",L)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),x===!0&&(v=3);let M=a.attributes.position.count*v,S=1;M>t.maxTextureSize&&(S=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let b=new Float32Array(M*S*4*u),y=new Co(b,M,S,u);y.type=_i,y.needsUpdate=!0;let E=v*4;for(let R=0;R<u;R++){let A=m[R],C=g[R],N=_[R],I=M*S*4*R;for(let B=0;B<A.count;B++){let H=B*E;d===!0&&(s.fromBufferAttribute(A,B),b[I+H+0]=s.x,b[I+H+1]=s.y,b[I+H+2]=s.z,b[I+H+3]=0),p===!0&&(s.fromBufferAttribute(C,B),b[I+H+4]=s.x,b[I+H+5]=s.y,b[I+H+6]=s.z,b[I+H+7]=0),x===!0&&(s.fromBufferAttribute(N,B),b[I+H+8]=s.x,b[I+H+9]=s.y,b[I+H+10]=s.z,b[I+H+11]=N.itemSize===4?s.w:1)}}f={count:u,texture:y,size:new ot(M,S)},n.set(a,f),a.addEventListener("dispose",L)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let p=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function P_(i,t,e,n,s){let r=new WeakMap;function o(l){let h=s.render.frame,u=l.geometry,f=t.get(l,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}function D_(i,t,e,n,s,r){let o=new Xn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new Kt;h.setAttribute("position",new ct([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ct([0,2,0,0,2,0],2));let u=new yc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new It(h,u),d=new Qo(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,_=null,v=[],M=!1;this.setSize=function(S,b){o.setSize(S,b),a!==null&&a.setSize(S,b),c!==null&&c.setSize(S,b);for(let y=0;y<v.length;y++){let E=v[y];E.setSize&&E.setSize(S,b)}},this.setEffects=function(S){v=S,M=v.length>0&&v[0].isRenderPass===!0;let b=o.width,y=o.height;v.length>0&&a===null&&(a=new Xn(b,y,{type:ri,depthBuffer:!1,stencilBuffer:!1}),c=new Xn(b,y,{type:ri,depthBuffer:!1,stencilBuffer:!1}));let E=s===!0&&v.some(L=>L.needsDepthTexture===!0);E!==(o.depthTexture!==null)&&(E===!0&&l===null&&(l=new ls(b,y),r===!0&&(l.format=hs,l.type=rr)),o.dispose(),o.depthTexture=E?l:null,o.resolveDepthBuffer=E,o.storeMultisampledDepthBuffer=E);for(let L=0;L<v.length;L++){let R=v[L];R.setSize&&R.setSize(b,y),E&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(l)}},this.begin=function(S,b){if(m||S.toneMapping===Zi&&v.length===0)return!1;if(_=b,b!==null){let y=b.width,E=b.height;(o.width!==y||o.height!==E)&&this.setSize(y,E)}return M===!1&&S.setRenderTarget(o),g=S.toneMapping,S.toneMapping=Zi,!0},this.hasRenderPass=function(){return M},this.end=function(S,b){S.toneMapping=g,m=!0;let y=o,E=a;for(let L=0;L<v.length;L++){let R=v[L];R.enabled!==!1&&(R.render(S,E,y,b),R.needsSwap!==!1&&(y=E,E=E===a?c:a))}if(p!==S.outputColorSpace||x!==S.toneMapping){p=S.outputColorSpace,x=S.toneMapping,u.defines={},ge.getTransfer(p)===Ae&&(u.defines.SRGB_TRANSFER="");let L=L_[x];L&&(u.defines[L]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=y.texture,S.setRenderTarget(_),S.render(f,d),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}function no(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=ap[s];if(r===void 0&&(r=new Float32Array(s),ap[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function hn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function un(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function wl(i,t){let e=cp[t];e===void 0&&(e=new Int32Array(t),cp[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function N_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function U_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(hn(e,t))return;i.uniform2fv(this.addr,t),un(e,t)}}function F_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(hn(e,t))return;i.uniform3fv(this.addr,t),un(e,t)}}function O_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(hn(e,t))return;i.uniform4fv(this.addr,t),un(e,t)}}function B_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(hn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),un(e,t)}else{if(hn(e,n))return;up.set(n),i.uniformMatrix2fv(this.addr,!1,up),un(e,n)}}function z_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(hn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),un(e,t)}else{if(hn(e,n))return;hp.set(n),i.uniformMatrix3fv(this.addr,!1,hp),un(e,n)}}function H_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(hn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),un(e,t)}else{if(hn(e,n))return;lp.set(n),i.uniformMatrix4fv(this.addr,!1,lp),un(e,n)}}function k_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function G_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(hn(e,t))return;i.uniform2iv(this.addr,t),un(e,t)}}function V_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(hn(e,t))return;i.uniform3iv(this.addr,t),un(e,t)}}function W_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(hn(e,t))return;i.uniform4iv(this.addr,t),un(e,t)}}function X_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function q_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(hn(e,t))return;i.uniform2uiv(this.addr,t),un(e,t)}}function Y_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(hn(e,t))return;i.uniform3uiv(this.addr,t),un(e,t)}}function Z_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(hn(e,t))return;i.uniform4uiv(this.addr,t),un(e,t)}}function Tl(i){return i.version===0&&(i.compareFunction=jh,i.needsUpdate=!0),i}function J_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Tl(Cp):r=Rp,e.setTexture2D(t||r,s)}function K_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Lp,s)}function $_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Tl(Ip):r=Dp,e.setTextureCube(t||r,s)}function j_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Pp,s)}function Q_(i){switch(i){case 5126:return N_;case 35664:return U_;case 35665:return F_;case 35666:return O_;case 35674:return B_;case 35675:return z_;case 35676:return H_;case 5124:case 35670:return k_;case 35667:case 35671:return G_;case 35668:case 35672:return V_;case 35669:case 35673:return W_;case 5125:return X_;case 36294:return q_;case 36295:return Y_;case 36296:return Z_;case 35678:case 36198:case 36298:case 36306:case 35682:return J_;case 35679:case 36299:case 36307:return K_;case 35680:case 36300:case 36308:case 36293:return $_;case 36289:case 36303:case 36311:case 36292:return j_}}function ty(i,t){i.uniform1fv(this.addr,t)}function ey(i,t){let e=no(t,this.size,2);i.uniform2fv(this.addr,e)}function ny(i,t){let e=no(t,this.size,3);i.uniform3fv(this.addr,e)}function iy(i,t){let e=no(t,this.size,4);i.uniform4fv(this.addr,e)}function sy(i,t){let e=no(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function ry(i,t){let e=no(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function oy(i,t){let e=no(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function ay(i,t){i.uniform1iv(this.addr,t)}function cy(i,t){i.uniform2iv(this.addr,t)}function ly(i,t){i.uniform3iv(this.addr,t)}function hy(i,t){i.uniform4iv(this.addr,t)}function uy(i,t){i.uniform1uiv(this.addr,t)}function dy(i,t){i.uniform2uiv(this.addr,t)}function fy(i,t){i.uniform3uiv(this.addr,t)}function py(i,t){i.uniform4uiv(this.addr,t)}function my(i,t,e){let n=this.cache,s=t.length,r=wl(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Tl(Cp):o=Rp;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function gy(i,t,e){let n=this.cache,s=t.length,r=wl(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Lp,r[o])}function xy(i,t,e){let n=this.cache,s=t.length,r=wl(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Tl(Ip):o=Dp;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function _y(i,t,e){let n=this.cache,s=t.length,r=wl(e,s);hn(n,r)||(i.uniform1iv(this.addr,r),un(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Pp,r[o])}function yy(i){switch(i){case 5126:return ty;case 35664:return ey;case 35665:return ny;case 35666:return iy;case 35674:return sy;case 35675:return ry;case 35676:return oy;case 5124:case 35670:return ay;case 35667:case 35671:return cy;case 35668:case 35672:return ly;case 35669:case 35673:return hy;case 5125:return uy;case 36294:return dy;case 36295:return fy;case 36296:return py;case 35678:case 36198:case 36298:case 36306:case 35682:return my;case 35679:case 36299:case 36307:return gy;case 35680:case 36300:case 36308:case 36293:return xy;case 36289:case 36303:case 36311:case 36292:return _y}}function dp(i,t){i.seq.push(t),i.map[t.id]=t}function My(i,t,e){let n=i.name,s=n.length;for(mu.lastIndex=0;;){let r=mu.exec(n),o=mu.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){dp(e,l===void 0?new xu(a,i,t):new _u(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new yu(a),dp(e,u)),e=u}}}function fp(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}function Sy(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}function Ey(i){ge._getMatrix(pp,ge.workingColorSpace,i);let t=`mat3( ${pp.elements.map(e=>e.toFixed(4))} )`;switch(ge.getTransfer(i)){case Ao:return[t,"LinearTransferOETF"];case Ae:return[t,"sRGBTransferOETF"];default:return Jt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function mp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Sy(i.getShaderSource(t),a)}else return r}function wy(i,t){let e=Ey(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}function Ay(i,t){let e=Ty[t];return e===void 0?(Jt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function Ry(){ge.getLuminanceCoefficients(Sl);let i=Sl.x.toFixed(4),t=Sl.y.toFixed(4),e=Sl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Cy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ha).join(`
`)}function Iy(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Py(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ha(i){return i!==""}function gp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function xp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}function Mu(i){return i.replace(Ly,Dy)}function Dy(i,t){let e=he[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Mu(e)}function _p(i){return i.replace(Ny,Uy)}function Uy(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function yp(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function Oy(i){return Fy[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function zy(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":By[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}function ky(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Hy[i.combine]||"ENVMAP_BLENDING_NONE"}function Gy(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=Oy(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=zy(e),u=ky(e),f=Cy(e),d=Iy(r),p=s.createProgram(),x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ha).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ha).join(`
`),m.length>0&&(m+=`
`)):(x=[yp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ha).join(`
`),m=[yp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Zi?"#define TONE_MAPPING":"",e.toneMapping!==Zi?he.tonemapping_pars_fragment:"",e.toneMapping!==Zi?Ay("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",he.colorspace_pars_fragment,wy("linearToOutputTexel",e.outputColorSpace),Ry(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ha).join(`
`)),o=Mu(o),o=gp(o,e),o=xp(o,e),a=Mu(a),a=gp(a,e),a=xp(a,e),o=_p(o),a=_p(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Qh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Qh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=g+x+o,v=g+m+a,M=fp(s,s.VERTEX_SHADER,_),S=fp(s,s.FRAGMENT_SHADER,v);s.attachShader(p,M),s.attachShader(p,S),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(R){if(i.debug.checkShaderErrors){let A=s.getProgramInfoLog(p)||"",C=s.getShaderInfoLog(M)||"",N=s.getShaderInfoLog(S)||"",I=A.trim(),B=C.trim(),H=N.trim(),k=!0,st=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,M,S);else{let W=mp(s,M,"vertex"),j=mp(s,S,"fragment");jt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+I+`
`+W+`
`+j)}else I!==""?Jt("WebGLProgram: Program Info Log:",I):(B===""||H==="")&&(st=!1);st&&(R.diagnostics={runnable:k,programLog:I,vertexShader:{log:B,prefix:x},fragmentShader:{log:H,prefix:m}})}s.deleteShader(M),s.deleteShader(S),y=new to(s,p),E=Py(s,p)}let y;this.getUniforms=function(){return y===void 0&&b(this),y};let E;this.getAttributes=function(){return E===void 0&&b(this),E};let L=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(p,vy)),L},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=by++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=S,this}function Wy(i){return i===Us||i===oa||i===aa}function Xy(i,t,e,n,s,r){let o=new Io,a=new vu,c=new Set,l=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(y){return c.add(y),y===0?"uv":`uv${y}`}function p(y,E,L,R,A,C){let N=R.fog,I=A.geometry,B=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?R.environment:null,H=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,k=t.get(y.envMap||B,H),st=f[y.type],W=n.precision;y.precision!==null&&(W=n.getMaxPrecision(y.precision),W!==y.precision&&Jt("WebGLProgram.getParameters:",y.precision,"not supported, using",W,"instead."));let j=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,J=j!==void 0?j.length:0,gt=0;I.morphAttributes.position!==void 0&&(gt=1),I.morphAttributes.normal!==void 0&&(gt=2),I.morphAttributes.color!==void 0&&(gt=3);let Bt,Z,dt,Rt;if(st){let Tt=Ki[st];Bt=Tt.vertexShader,Z=Tt.fragmentShader}else{Bt=y.vertexShader,Z=y.fragmentShader;let Tt=a.getVertexShaderStage(y),Ce=a.getFragmentShaderStage(y);a.update(y,Tt,Ce),dt=Tt.id,Rt=Ce.id}let Gt=i.getRenderTarget(),mt=i.state.buffers.depth.getReversed(),Dt=A.isInstancedMesh===!0,Me=A.isBatchedMesh===!0,Vt=!!y.map,ee=!!y.matcap,ne=!!k,z=ne&&k.isPMREMTexture===!0,Y=!!y.aoMap,K=!!y.lightMap,at=!!y.bumpMap&&y.wireframe===!1,rt=!!y.normalMap,Et=!!y.displacementMap,nt=!!y.emissiveMap,wt=!!y.metalnessMap,Pt=!!y.roughnessMap,Lt=y.anisotropy>0,F=y.clearcoat>0,Se=y.diffuseRoughness>0,ie=y.dispersion>0,fe=y.retroreflectivity>0,ft=y.iridescence>0,ze=y.sheen>0,Zt=y.transmission>0,Qt=Lt&&!!y.anisotropyMap,P=F&&!!y.clearcoatMap,w=F&&!!y.clearcoatNormalMap,V=F&&!!y.clearcoatRoughnessMap,ht=Se&&!!y.diffuseRoughnessMap,it=ft&&!!y.iridescenceMap,xt=ft&&!!y.iridescenceThicknessMap,bt=ze&&!!y.sheenColorMap,Q=ze&&!!y.sheenRoughnessMap,tt=!!y.specularMap,yt=!!y.specularColorMap,U=!!y.specularIntensityMap,et=Zt&&!!y.transmissionMap,$=Zt&&!!y.thicknessMap,Mt=!!y.gradientMap,pt=!!y.alphaMap,_t=y.alphaTest>0,Wt=!!y.alphaHash,ce=!!y.extensions,ut=Zi;y.toneMapped&&(Gt===null||Gt.isXRRenderTarget===!0)&&(ut=i.toneMapping);let Yt=z?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,ae={shaderID:st,shaderType:y.type,shaderName:y.name,vertexShader:Bt,fragmentShader:Z,defines:y.defines,customVertexShaderID:dt,customFragmentShaderID:Rt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:W,batching:Me,batchingColor:Me&&A._colorsTexture!==null,instancing:Dt,instancingColor:Dt&&A.instanceColor!==null,instancingMorph:Dt&&A.morphTexture!==null,outputColorSpace:Gt===null?i.outputColorSpace:Gt.isXRRenderTarget===!0?Gt.texture.colorSpace:ge.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:Vt,matcap:ee,envMap:ne,envMapMode:ne&&k.mapping,envMapPMREM:z,envMapMaxLod:z?Yt.length-1:null,envMapSize:z?Yt[0].width:null,aoMap:Y,lightMap:K,bumpMap:at,normalMap:rt,displacementMap:Et,emissiveMap:nt,normalMapObjectSpace:rt&&y.normalMapType===Ff,normalMapTangentSpace:rt&&y.normalMapType===ca,packedNormalMap:rt&&y.normalMapType===ca&&Wy(y.normalMap.format),metalnessMap:wt,roughnessMap:Pt,anisotropy:Lt,anisotropyMap:Qt,clearcoat:F,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:V,diffuseRoughness:Se,diffuseRoughnessMap:ht,dispersion:ie,retroreflection:fe,iridescence:ft,iridescenceMap:it,iridescenceThicknessMap:xt,sheen:ze,sheenColorMap:bt,sheenRoughnessMap:Q,specularMap:tt,specularColorMap:yt,specularIntensityMap:U,transmission:Zt,transmissionMap:et,thicknessMap:$,gradientMap:Mt,opaque:y.transparent===!1&&y.blending===Kr&&y.alphaToCoverage===!1,alphaMap:pt,alphaTest:_t,alphaHash:Wt,combine:y.combine,mapUv:Vt&&d(y.map.channel),aoMapUv:Y&&d(y.aoMap.channel),lightMapUv:K&&d(y.lightMap.channel),bumpMapUv:at&&d(y.bumpMap.channel),normalMapUv:rt&&d(y.normalMap.channel),displacementMapUv:Et&&d(y.displacementMap.channel),emissiveMapUv:nt&&d(y.emissiveMap.channel),metalnessMapUv:wt&&d(y.metalnessMap.channel),roughnessMapUv:Pt&&d(y.roughnessMap.channel),anisotropyMapUv:Qt&&d(y.anisotropyMap.channel),clearcoatMapUv:P&&d(y.clearcoatMap.channel),clearcoatNormalMapUv:w&&d(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&d(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ht&&d(y.diffuseRoughnessMap.channel),iridescenceMapUv:it&&d(y.iridescenceMap.channel),iridescenceThicknessMapUv:xt&&d(y.iridescenceThicknessMap.channel),sheenColorMapUv:bt&&d(y.sheenColorMap.channel),sheenRoughnessMapUv:Q&&d(y.sheenRoughnessMap.channel),specularMapUv:tt&&d(y.specularMap.channel),specularColorMapUv:yt&&d(y.specularColorMap.channel),specularIntensityMapUv:U&&d(y.specularIntensityMap.channel),transmissionMapUv:et&&d(y.transmissionMap.channel),thicknessMapUv:$&&d(y.thicknessMap.channel),alphaMapUv:pt&&d(y.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(rt||Lt),vertexNormals:!!I.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:A.isPoints===!0&&!!I.attributes.uv&&(Vt||pt),fog:!!N,useFog:y.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||I.attributes.normal===void 0&&rt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:mt,skinning:A.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:gt,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:C.filter(Tt=>Tt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:ut,decodeVideoTexture:Vt&&y.map.isVideoTexture===!0&&ge.getTransfer(y.map.colorSpace)===Ae,decodeVideoTextureEmissive:nt&&y.emissiveMap.isVideoTexture===!0&&ge.getTransfer(y.emissiveMap.colorSpace)===Ae,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===le,flipSided:y.side===wn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ce&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ce&&y.extensions.multiDraw===!0||Me)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return ae.vertexUv1s=c.has(1),ae.vertexUv2s=c.has(2),ae.vertexUv3s=c.has(3),c.clear(),ae}function x(y){let E=[];if(y.shaderID?E.push(y.shaderID):(E.push(y.customVertexShaderID),E.push(y.customFragmentShaderID)),y.defines!==void 0)for(let L in y.defines)E.push(L),E.push(y.defines[L]);return y.isRawShaderMaterial===!1&&(m(E,y),g(E,y),E.push(i.outputColorSpace)),E.push(y.customProgramCacheKey),E.join()}function m(y,E){y.push(E.precision),y.push(E.outputColorSpace),y.push(E.envMapMode),y.push(E.envMapPMREM),y.push(E.envMapMaxLod),y.push(E.envMapSize),y.push(E.mapUv),y.push(E.alphaMapUv),y.push(E.lightMapUv),y.push(E.aoMapUv),y.push(E.bumpMapUv),y.push(E.normalMapUv),y.push(E.displacementMapUv),y.push(E.emissiveMapUv),y.push(E.metalnessMapUv),y.push(E.roughnessMapUv),y.push(E.anisotropyMapUv),y.push(E.clearcoatMapUv),y.push(E.clearcoatNormalMapUv),y.push(E.clearcoatRoughnessMapUv),y.push(E.diffuseRoughnessMapUv),y.push(E.iridescenceMapUv),y.push(E.iridescenceThicknessMapUv),y.push(E.sheenColorMapUv),y.push(E.sheenRoughnessMapUv),y.push(E.specularMapUv),y.push(E.specularColorMapUv),y.push(E.specularIntensityMapUv),y.push(E.transmissionMapUv),y.push(E.thicknessMapUv),y.push(E.combine),y.push(E.fogExp2),y.push(E.sizeAttenuation),y.push(E.morphTargetsCount),y.push(E.numSunLights),y.push(E.numDirLights),y.push(E.numPointLights),y.push(E.numSpotLights),y.push(E.numSpotLightMaps),y.push(E.numHemiLights),y.push(E.numRectAreaLights),y.push(E.numSunLightShadows),y.push(E.numDirLightShadows),y.push(E.numPointLightShadows),y.push(E.numSpotLightShadows),y.push(E.numSpotLightShadowsWithMaps),y.push(E.numLightProbes),y.push(E.numLightProbeGrids),y.push(E.shadowMapType),y.push(E.toneMapping),y.push(E.numClippingPlanes),y.push(E.numClipIntersection),y.push(E.depthPacking)}function g(y,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.retroreflection&&o.enable(24),E.diffuseRoughness&&o.enable(25),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),E.packedNormalMap&&o.enable(22),E.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),E.numLightProbeGrids>0&&o.enable(22),E.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function _(y){let E=f[y.type],L;if(E){let R=Ki[E];L=vl.clone(R.uniforms)}else L=y.uniforms;return L}function v(y,E){let L=h.get(E);return L!==void 0?++L.usedTimes:(L=new Gy(i,E,y,s),l.push(L),h.set(E,L)),L}function M(y){if(--y.usedTimes===0){let E=l.indexOf(y);l[E]=l[l.length-1],l.pop(),h.delete(y.cacheKey),y.destroy()}}function S(y){a.remove(y)}function b(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:_,acquireProgram:v,releaseProgram:M,releaseShaderCache:S,programs:l,dispose:b}}function qy(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Yy(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Mp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function vp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,x,m,g){let _=i[t];return _===void 0?(_={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:g},i[t]=_):(_.id=f.id,_.object=f,_.geometry=d,_.material=p,_.materialVariant=o(f),_.groupOrder=x,_.renderOrder=f.renderOrder,_.z=m,_.group=g),t++,_}function c(f,d,p,x,m,g,_){_.reversedDepth===!0&&(m=-m);let v=a(f,d,p,x,m,g);p.transmission>0?n.push(v):p.transparent===!0?s.push(v):e.push(v)}function l(f,d,p,x,m,g){let _=a(f,d,p,x,m,g);p.transmission>0?n.unshift(_):p.transparent===!0?s.unshift(_):e.unshift(_)}function h(f,d){e.length>1&&e.sort(f||Yy),n.length>1&&n.sort(d||Mp),s.length>1&&s.sort(d||Mp)}function u(){for(let f=t,d=i.length;f<d;f++){let p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function Zy(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new vp,i.set(n,[o])):s>=r.length?(o=new vp,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Jy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new D,color:new qt};break;case"SpotLight":e={position:new D,direction:new D,color:new qt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new qt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new qt,groundColor:new qt};break;case"RectAreaLight":e={color:new qt,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Ky(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}function jy(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Qy(i){let t=new Jy,e=Ky(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);let s=new D,r=new ue,o=new ue;function a(l){let h=0,u=0,f=0;for(let C=0;C<9;C++)n.probe[C].set(0,0,0);let d=0,p=0,x=0,m=0,g=0,_=0,v=0,M=0,S=0,b=0,y=0,E=0,L=0,R=0;l.sort(jy);for(let C=0,N=l.length;C<N;C++){let I=l[C],B=I.color,H=I.intensity,k=I.distance,st=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Us?st=I.shadow.map.texture:st=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=B.r*H,u+=B.g*H,f+=B.b*H;else if(I.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(I.sh.coefficients[W],H);R++}else if(I.isSunLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,J=e.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),n.sunShadow[p]=J,n.sunShadowMap[p]=st;let gt=j.getViewportCount();for(let Bt=0;Bt<gt;Bt++)n.sunShadowMatrix[x+Bt]=j.getMatrix(Bt),n.sunShadowCascade[x+Bt]=j._cascadeData[Bt];x+=gt,p++}n.sun[d]=W,d++}else if(I.isDirectionalLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,J=e.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,n.directionalShadow[m]=J,n.directionalShadowMap[m]=st,n.directionalShadowMatrix[m]=I.shadow.matrix,S++}n.directional[m]=W,m++}else if(I.isSpotLight){let W=t.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(B).multiplyScalar(H),W.distance=k,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,n.spot[_]=W;let j=I.shadow;if(I.map&&(n.spotLightMap[E]=I.map,E++,j.updateMatrices(I),I.castShadow&&L++),n.spotLightMatrix[_]=j.matrix,I.castShadow){let J=e.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,n.spotShadow[_]=J,n.spotShadowMap[_]=st,y++}_++}else if(I.isRectAreaLight){let W=t.get(I);W.color.copy(B).multiplyScalar(H),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),n.rectArea[v]=W,v++}else if(I.isPointLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let j=I.shadow,J=e.get(I);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,J.shadowCameraNear=j.camera.near,J.shadowCameraFar=j.camera.far,n.pointShadow[g]=J,n.pointShadowMap[g]=st,n.pointShadowMatrix[g]=I.shadow.matrix,b++}n.point[g]=W,g++}else if(I.isHemisphereLight){let W=t.get(I);W.skyColor.copy(I.color).multiplyScalar(H),W.groundColor.copy(I.groundColor).multiplyScalar(H),n.hemi[M]=W,M++}}v>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let A=n.hash;(A.sunLength!==d||A.directionalLength!==m||A.pointLength!==g||A.spotLength!==_||A.rectAreaLength!==v||A.hemiLength!==M||A.numSunShadows!==p||A.numDirectionalShadows!==S||A.numPointShadows!==b||A.numSpotShadows!==y||A.numSpotMaps!==E||A.numLightProbes!==R)&&(n.sun.length=d,n.directional.length=m,n.spot.length=_,n.rectArea.length=v,n.point.length=g,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=y,n.spotShadowMap.length=y,n.spotLightMatrix.length=y+E-L,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=L,n.numLightProbes=R,A.sunLength=d,A.directionalLength=m,A.pointLength=g,A.spotLength=_,A.rectAreaLength=v,A.hemiLength=M,A.numSunShadows=p,A.numDirectionalShadows=S,A.numPointShadows=b,A.numSpotShadows=y,A.numSpotMaps=E,A.numLightProbes=R,n.version=$y++)}function c(l,h){let u=0,f=0,d=0,p=0,x=0,m=0,g=h.matrixWorldInverse;for(let _=0,v=l.length;_<v;_++){let M=l[_];if(M.isSunLight){let S=n.sun[u];S.direction.setFromMatrixPosition(M.matrixWorld),S.direction.transformDirection(g),u++}else if(M.isDirectionalLight){let S=n.directional[f];S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),f++}else if(M.isSpotLight){let S=n.spot[p];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),p++}else if(M.isRectAreaLight){let S=n.rectArea[x];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),S.halfWidth.set(M.width*.5,0,0),S.halfHeight.set(0,M.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),x++}else if(M.isPointLight){let S=n.point[d];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),d++}else if(M.isHemisphereLight){let S=n.hemi[m];S.direction.setFromMatrixPosition(M.matrixWorld),S.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:n}}function bp(i){let t=new Qy(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):e.push(u)}function a(u){n.push(u)}function c(){t.setup(e),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function l(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function tM(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new bp(i),t.set(s,[a])):r>=o.length?(a=new bp(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}function rM(i,t,e){let n=new ws,s=new ot,r=new ot,o=new Ue,a=new Mc,c=new vc,l={},h=e.maxTextureSize,u={[Ns]:wn,[wn]:Ns,[le]:le},f=new xi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ot},radius:{value:4}},vertexShader:eM,fragmentShader:nM}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Kt;p.setAttribute("position",new cn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new It(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=tr;let g=this.type;this.render=function(b,y,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===pf&&(Jt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=tr);let L=i.getRenderTarget(),R=i.getActiveCubeFace(),A=i.getActiveMipmapLevel(),C=i.state;C.setBlending(er),C.buffers.depth.getReversed()===!0?C.buffers.color.setClear(0,0,0,0):C.buffers.color.setClear(1,1,1,1),C.buffers.depth.setTest(!0),C.setScissorTest(!1);let N=g!==this.type;N&&y.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(B=>B.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,B=b.length;I<B;I++){let H=b[I],k=H.shadow;if(k===void 0){Jt("WebGLShadowMap:",H,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let st=k.getFrameExtents();s.multiply(st),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/st.x),s.x=r.x*st.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/st.y),s.y=r.y*st.y,k.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(k.camera._reversedDepth=W,k.map===null||N===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Jr){if(H.isPointLight){Jt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new Xn(s.x,s.y,{format:Us,type:ri,minFilter:Re,magFilter:Re,generateMipmaps:!1}),k.map.texture.name=H.name+".shadowMap",k.map.depthTexture=new ls(s.x,s.y,_i),k.map.depthTexture.name=H.name+".shadowMapDepth",k.map.depthTexture.format=rs,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=rn,k.map.depthTexture.magFilter=rn}else H.isPointLight?(k.map=new ua(s.x),k.map.depthTexture=new Uo(s.x,Li)):(k.map=new Xn(s.x,s.y),k.map.depthTexture=new ls(s.x,s.y,Li)),k.map.depthTexture.name=H.name+".shadowMap",k.map.depthTexture.format=rs,this.type===tr?(k.map.depthTexture.compareFunction=W?$h:Kh,k.map.depthTexture.minFilter=Re,k.map.depthTexture.magFilter=Re):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=rn,k.map.depthTexture.magFilter=rn);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==s.x||k.map.height!==s.y)&&k.map.setSize(s.x,s.y);let j=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();H.isPointLight!==!0&&k.updateMatrices(H,E);let J=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:E.layers;for(let gt=0;gt<j;gt++){let Bt=k.getCamera(gt);if(H.isPointLight){let Z=k.camera,dt=k.matrix,Rt=H.distance||Z.far;Rt!==Z.far&&(Z.far=Rt,Z.updateProjectionMatrix()),la.setFromMatrixPosition(H.matrixWorld),Z.position.copy(la),gu.copy(Z.position),gu.add(iM[gt]),Z.up.copy(sM[gt]),Z.lookAt(gu),Z.updateMatrixWorld(),dt.makeTranslation(-la.x,-la.y,-la.z),Sp.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),k._frustum.setFromProjectionMatrix(Sp,Z.coordinateSystem,Z.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)i.setRenderTarget(k.map,gt),i.clear();else{gt===0&&(i.setRenderTarget(k.map),i.clear());let Z=k.getViewport(gt);o.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),C.viewport(o)}n=k.getFrustum(gt),M(y,E,Bt,H,J,this.type)}k.isPointLightShadow!==!0&&this.type===Jr&&_(k,E),k.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(L,R,A)};function _(b,y){let E=t.update(x);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null?b.mapPass=new Xn(s.x,s.y,{format:Us,type:ri}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),f.uniforms.shadow_pass.value=b.map.depthTexture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(y,null,E,f,x,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(y,null,E,d,x,null)}function v(b,y,E,L){let R=null,A=E.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(A!==void 0)R=A;else if(R=E.isPointLight===!0?c:a,i.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let C=R.uuid,N=y.uuid,I=l[C];I===void 0&&(I={},l[C]=I);let B=I[N];B===void 0&&(B=R.clone(),I[N]=B,y.addEventListener("dispose",S)),R=B}if(R.visible=y.visible,R.wireframe=y.wireframe,L===Jr?R.side=y.shadowSide!==null?y.shadowSide:y.side:R.side=y.shadowSide!==null?y.shadowSide:u[y.side],R.alphaMap=y.alphaMap,R.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,R.map=y.map,R.clipShadows=y.clipShadows,R.clippingPlanes=y.clippingPlanes,R.clipIntersection=y.clipIntersection,R.displacementMap=y.displacementMap,R.displacementScale=y.displacementScale,R.displacementBias=y.displacementBias,R.wireframeLinewidth=y.wireframeLinewidth,R.linewidth=y.linewidth,E.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let C=i.properties.get(R);C.light=E}return R}function M(b,y,E,L,R,A){if(b.visible===!1)return;if(b.layers.test(R)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&A===Jr)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,b.matrixWorld);let I=t.update(b),B=b.material;if(Array.isArray(B)){let H=I.groups;for(let k=0,st=H.length;k<st;k++){let W=H[k],j=B[W.materialIndex];if(j&&j.visible){let J=v(b,j,L,A);b.onBeforeShadow(i,b,y,E,I,J,W),i.renderBufferDirect(E,null,I,J,b,W),b.onAfterShadow(i,b,y,E,I,J,W)}}}else if(B.visible){let H=v(b,B,L,A);b.onBeforeShadow(i,b,y,E,I,H,null),i.renderBufferDirect(E,null,I,H,b,null),b.onAfterShadow(i,b,y,E,I,H,null)}}let N=b.children;for(let I=0,B=N.length;I<B;I++)M(N[I],y,E,L,R,A)}function S(b){b.target.removeEventListener("dispose",S);for(let E in l){let L=l[E],R=b.target.uuid;R in L&&(L[R].dispose(),delete L[R])}}}function oM(i,t){function e(){let U=!1,et=new Ue,$=null,Mt=new Ue(0,0,0,0);return{setMask:function(pt){$!==pt&&!U&&(i.colorMask(pt,pt,pt,pt),$=pt)},setLocked:function(pt){U=pt},setClear:function(pt,_t,Wt,ce,ut){ut===!0&&(pt*=ce,_t*=ce,Wt*=ce),et.set(pt,_t,Wt,ce),Mt.equals(et)===!1&&(i.clearColor(pt,_t,Wt,ce),Mt.copy(et))},reset:function(){U=!1,$=null,Mt.set(-1,0,0,0)}}}function n(){let U=!1,et=!1,$=null,Mt=null,pt=null;return{setReversed:function(_t){if(et!==_t){let Wt=t.get("EXT_clip_control");_t?Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.ZERO_TO_ONE_EXT):Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.NEGATIVE_ONE_TO_ONE_EXT),et=_t;let ce=pt;pt=null,this.setClear(ce)}},getReversed:function(){return et},setTest:function(_t){_t?mt(i.DEPTH_TEST):Dt(i.DEPTH_TEST)},setMask:function(_t){$!==_t&&!U&&(i.depthMask(_t),$=_t)},setFunc:function(_t){if(et&&(_t=Yf[_t]),Mt!==_t){switch(_t){case ec:i.depthFunc(i.NEVER);break;case nc:i.depthFunc(i.ALWAYS);break;case ic:i.depthFunc(i.LESS);break;case Nr:i.depthFunc(i.LEQUAL);break;case sc:i.depthFunc(i.EQUAL);break;case rc:i.depthFunc(i.GEQUAL);break;case oc:i.depthFunc(i.GREATER);break;case ac:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Mt=_t}},setLocked:function(_t){U=_t},setClear:function(_t){pt!==_t&&(pt=_t,et&&(_t=1-_t),i.clearDepth(_t))},reset:function(){U=!1,$=null,Mt=null,pt=null,et=!1}}}function s(){let U=!1,et=null,$=null,Mt=null,pt=null,_t=null,Wt=null,ce=null,ut=null;return{setTest:function(Yt){U||(Yt?mt(i.STENCIL_TEST):Dt(i.STENCIL_TEST))},setMask:function(Yt){et!==Yt&&!U&&(i.stencilMask(Yt),et=Yt)},setFunc:function(Yt,ae,Tt){($!==Yt||Mt!==ae||pt!==Tt)&&(i.stencilFunc(Yt,ae,Tt),$=Yt,Mt=ae,pt=Tt)},setOp:function(Yt,ae,Tt){(_t!==Yt||Wt!==ae||ce!==Tt)&&(i.stencilOp(Yt,ae,Tt),_t=Yt,Wt=ae,ce=Tt)},setLocked:function(Yt){U=Yt},setClear:function(Yt){ut!==Yt&&(i.clearStencil(Yt),ut=Yt)},reset:function(){U=!1,et=null,$=null,Mt=null,pt=null,_t=null,Wt=null,ce=null,ut=null}}}let r=new e,o=new n,a=new s,c={},l=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],x=null,m=!1,g=null,_=null,v=null,M=null,S=null,b=null,y=null,E=new qt(0,0,0),L=0,R=!1,A=null,C=null,N=null,I=null,B=null,H=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,st=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(st=parseFloat(/^WebGL (\d)/.exec(W)[1]),k=st>=1):W.indexOf("OpenGL ES")!==-1&&(st=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),k=st>=2);let j=null,J={},gt=i.getParameter(i.SCISSOR_BOX),Bt=i.getParameter(i.VIEWPORT),Z=new Ue().fromArray(gt),dt=new Ue().fromArray(Bt);function Rt(U,et,$,Mt){let pt=new Uint8Array(4),_t=i.createTexture();i.bindTexture(U,_t),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Wt=0;Wt<$;Wt++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(et,0,i.RGBA,1,1,Mt,0,i.RGBA,i.UNSIGNED_BYTE,pt):i.texImage2D(et+Wt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pt);return _t}let Gt={};Gt[i.TEXTURE_2D]=Rt(i.TEXTURE_2D,i.TEXTURE_2D,1),Gt[i.TEXTURE_CUBE_MAP]=Rt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Gt[i.TEXTURE_2D_ARRAY]=Rt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Gt[i.TEXTURE_3D]=Rt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),mt(i.DEPTH_TEST),o.setFunc(Nr),at(!1),rt(Ph),mt(i.CULL_FACE),Y(er);function mt(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function Dt(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function Me(U,et){return f[U]!==et?(i.bindFramebuffer(U,et),f[U]=et,U===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=et),U===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=et),!0):!1}function Vt(U,et){let $=p,Mt=!1;if(U){$=d.get(et),$===void 0&&($=[],d.set(et,$));let pt=U.textures;if($.length!==pt.length||$[0]!==i.COLOR_ATTACHMENT0){for(let _t=0,Wt=pt.length;_t<Wt;_t++)$[_t]=i.COLOR_ATTACHMENT0+_t;$.length=pt.length,Mt=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,Mt=!0);Mt&&i.drawBuffers($)}function ee(U){return x!==U?(i.useProgram(U),x=U,!0):!1}let ne={[nr]:i.FUNC_ADD,[gf]:i.FUNC_SUBTRACT,[xf]:i.FUNC_REVERSE_SUBTRACT};ne[_f]=i.MIN,ne[yf]=i.MAX;let z={[Mf]:i.ZERO,[vf]:i.ONE,[bf]:i.SRC_COLOR,[Uh]:i.SRC_ALPHA,[Rf]:i.SRC_ALPHA_SATURATE,[Tf]:i.DST_COLOR,[Ef]:i.DST_ALPHA,[Sf]:i.ONE_MINUS_SRC_COLOR,[Fh]:i.ONE_MINUS_SRC_ALPHA,[Af]:i.ONE_MINUS_DST_COLOR,[wf]:i.ONE_MINUS_DST_ALPHA,[Cf]:i.CONSTANT_COLOR,[If]:i.ONE_MINUS_CONSTANT_COLOR,[Pf]:i.CONSTANT_ALPHA,[Lf]:i.ONE_MINUS_CONSTANT_ALPHA};function Y(U,et,$,Mt,pt,_t,Wt,ce,ut,Yt){if(U===er){m===!0&&(Dt(i.BLEND),m=!1);return}if(m===!1&&(mt(i.BLEND),m=!0),U!==mf){if(U!==g||Yt!==R){if((_!==nr||S!==nr)&&(i.blendEquation(i.FUNC_ADD),_=nr,S=nr),Yt)switch(U){case Kr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Lh:i.blendFunc(i.ONE,i.ONE);break;case Dh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Nh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:jt("WebGLState: Invalid blending: ",U);break}else switch(U){case Kr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Lh:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Dh:jt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Nh:jt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:jt("WebGLState: Invalid blending: ",U);break}v=null,M=null,b=null,y=null,E.set(0,0,0),L=0,g=U,R=Yt}return}pt=pt||et,_t=_t||$,Wt=Wt||Mt,(et!==_||pt!==S)&&(i.blendEquationSeparate(ne[et],ne[pt]),_=et,S=pt),($!==v||Mt!==M||_t!==b||Wt!==y)&&(i.blendFuncSeparate(z[$],z[Mt],z[_t],z[Wt]),v=$,M=Mt,b=_t,y=Wt),(ce.equals(E)===!1||ut!==L)&&(i.blendColor(ce.r,ce.g,ce.b,ut),E.copy(ce),L=ut),g=U,R=!1}function K(U,et){U.side===le?Dt(i.CULL_FACE):mt(i.CULL_FACE);let $=U.side===wn;et&&($=!$),at($),U.blending===Kr&&U.transparent===!1?Y(er):Y(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let Mt=U.stencilWrite;a.setTest(Mt),Mt&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),nt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?mt(i.SAMPLE_ALPHA_TO_COVERAGE):Dt(i.SAMPLE_ALPHA_TO_COVERAGE)}function at(U){A!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),A=U)}function rt(U){U!==df?(mt(i.CULL_FACE),U!==C&&(U===Ph?i.cullFace(i.BACK):U===ff?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Dt(i.CULL_FACE),C=U}function Et(U){U!==N&&(k&&i.lineWidth(U),N=U)}function nt(U,et,$){U?(mt(i.POLYGON_OFFSET_FILL),(I!==et||B!==$)&&(I=et,B=$,o.getReversed()&&(et=-et,$=-$),i.polygonOffset(et,$))):Dt(i.POLYGON_OFFSET_FILL)}function wt(U){U?mt(i.SCISSOR_TEST):Dt(i.SCISSOR_TEST)}function Pt(U){U===void 0&&(U=i.TEXTURE0+H-1),j!==U&&(i.activeTexture(U),j=U)}function Lt(U,et,$){$===void 0&&(j===null?$=i.TEXTURE0+H-1:$=j);let Mt=J[$];Mt===void 0&&(Mt={type:void 0,texture:void 0},J[$]=Mt),(Mt.type!==U||Mt.texture!==et)&&(j!==$&&(i.activeTexture($),j=$),i.bindTexture(U,et||Gt[U]),Mt.type=U,Mt.texture=et)}function F(){let U=J[j];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Se(){try{i.compressedTexImage2D(...arguments)}catch(U){jt("WebGLState:",U)}}function ie(){try{i.compressedTexImage3D(...arguments)}catch(U){jt("WebGLState:",U)}}function fe(){try{i.texSubImage2D(...arguments)}catch(U){jt("WebGLState:",U)}}function ft(){try{i.texSubImage3D(...arguments)}catch(U){jt("WebGLState:",U)}}function ze(){try{i.compressedTexSubImage2D(...arguments)}catch(U){jt("WebGLState:",U)}}function Zt(){try{i.compressedTexSubImage3D(...arguments)}catch(U){jt("WebGLState:",U)}}function Qt(){try{i.texStorage2D(...arguments)}catch(U){jt("WebGLState:",U)}}function P(){try{i.texStorage3D(...arguments)}catch(U){jt("WebGLState:",U)}}function w(){try{i.texImage2D(...arguments)}catch(U){jt("WebGLState:",U)}}function V(){try{i.texImage3D(...arguments)}catch(U){jt("WebGLState:",U)}}function ht(U){return u[U]!==void 0?u[U]:i.getParameter(U)}function it(U,et){u[U]!==et&&(i.pixelStorei(U,et),u[U]=et)}function xt(U){Z.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),Z.copy(U))}function bt(U){dt.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),dt.copy(U))}function Q(U,et){let $=l.get(et);$===void 0&&($=new WeakMap,l.set(et,$));let Mt=$.get(U);Mt===void 0&&(Mt=i.getUniformBlockIndex(et,U.name),i.uniformBlockBinding(et,Mt,Mt),$.set(U,Mt))}function tt(U,et,$){let pt=l.get(et).get(U);c[pt]!==$&&(i.bindBufferBase(i.UNIFORM_BUFFER,pt,$),c[pt]=$)}function yt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},j=null,J={},f={},c={},d=new WeakMap,p=[],x=null,m=!1,g=null,_=null,v=null,M=null,S=null,b=null,y=null,E=new qt(0,0,0),L=0,R=!1,A=null,C=null,N=null,I=null,B=null,Z.set(0,0,i.canvas.width,i.canvas.height),dt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:mt,disable:Dt,bindFramebuffer:Me,drawBuffers:Vt,useProgram:ee,setBlending:Y,setMaterial:K,setFlipSided:at,setCullFace:rt,setLineWidth:Et,setPolygonOffset:nt,setScissorTest:wt,activeTexture:Pt,bindTexture:Lt,unbindTexture:F,compressedTexImage2D:Se,compressedTexImage3D:ie,texImage2D:w,texImage3D:V,pixelStorei:it,getParameter:ht,updateUBOMapping:Q,uniformBlockBinding:tt,texStorage2D:Qt,texStorage3D:P,texSubImage2D:fe,texSubImage3D:ft,compressedTexSubImage2D:ze,compressedTexSubImage3D:Zt,scissor:xt,viewport:bt,reset:yt}}function aM(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ot,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(P=>p.delete(P)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,w){return m?new OffscreenCanvas(P,w):Ro("canvas")}function _(P,w,V){let ht=1,it=Qt(P);if((it.width>V||it.height>V)&&(ht=V/Math.max(it.width,it.height)),ht<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let xt=Math.floor(ht*it.width),bt=Math.floor(ht*it.height);f===void 0&&(f=g(xt,bt));let Q=w?g(xt,bt):f;return Q.width=xt,Q.height=bt,Q.getContext("2d").drawImage(P,0,0,xt,bt),Jt("WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+xt+"x"+bt+")."),Q}else return"data"in P&&Jt("WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),P;return P}function v(P){return P.generateMipmaps}function M(P){i.generateMipmap(P)}function S(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(P,w,V,ht,it,xt=!1){if(P!==null){if(i[P]!==void 0)return i[P];Jt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let bt;ht&&(bt=t.get("EXT_texture_norm16"),bt||Jt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=w;if(w===i.RED&&(V===i.FLOAT&&(Q=i.R32F),V===i.HALF_FLOAT&&(Q=i.R16F),V===i.UNSIGNED_BYTE&&(Q=i.R8),V===i.UNSIGNED_SHORT&&bt&&(Q=bt.R16_EXT),V===i.SHORT&&bt&&(Q=bt.R16_SNORM_EXT)),w===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.R8UI),V===i.UNSIGNED_SHORT&&(Q=i.R16UI),V===i.UNSIGNED_INT&&(Q=i.R32UI),V===i.BYTE&&(Q=i.R8I),V===i.SHORT&&(Q=i.R16I),V===i.INT&&(Q=i.R32I)),w===i.RG&&(V===i.FLOAT&&(Q=i.RG32F),V===i.HALF_FLOAT&&(Q=i.RG16F),V===i.UNSIGNED_BYTE&&(Q=i.RG8),V===i.UNSIGNED_SHORT&&bt&&(Q=bt.RG16_EXT),V===i.SHORT&&bt&&(Q=bt.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.RG8UI),V===i.UNSIGNED_SHORT&&(Q=i.RG16UI),V===i.UNSIGNED_INT&&(Q=i.RG32UI),V===i.BYTE&&(Q=i.RG8I),V===i.SHORT&&(Q=i.RG16I),V===i.INT&&(Q=i.RG32I)),w===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),V===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),V===i.UNSIGNED_INT&&(Q=i.RGB32UI),V===i.BYTE&&(Q=i.RGB8I),V===i.SHORT&&(Q=i.RGB16I),V===i.INT&&(Q=i.RGB32I)),w===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),V===i.UNSIGNED_INT&&(Q=i.RGBA32UI),V===i.BYTE&&(Q=i.RGBA8I),V===i.SHORT&&(Q=i.RGBA16I),V===i.INT&&(Q=i.RGBA32I)),w===i.RGB&&(V===i.UNSIGNED_SHORT&&bt&&(Q=bt.RGB16_EXT),V===i.SHORT&&bt&&(Q=bt.RGB16_SNORM_EXT),V===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&(Q=i.R11F_G11F_B10F)),w===i.RGBA){let tt=xt?Ao:ge.getTransfer(it);V===i.FLOAT&&(Q=i.RGBA32F),V===i.HALF_FLOAT&&(Q=i.RGBA16F),V===i.UNSIGNED_BYTE&&(Q=tt===Ae?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT&&bt&&(Q=bt.RGBA16_EXT),V===i.SHORT&&bt&&(Q=bt.RGBA16_SNORM_EXT),V===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Q}function y(P,w){let V;return P?w===null||w===Li||w===rr?V=i.DEPTH24_STENCIL8:w===_i?V=i.DEPTH32F_STENCIL8:w===Qr&&(V=i.DEPTH24_STENCIL8,Jt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Li||w===rr?V=i.DEPTH_COMPONENT24:w===_i?V=i.DEPTH_COMPONENT32F:w===Qr&&(V=i.DEPTH_COMPONENT16),V}function E(P,w){return v(P)===!0||P.isFramebufferTexture&&P.minFilter!==rn&&P.minFilter!==Re?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function L(P){let w=new WeakRef(P);n.get(P).__ref=w,p.add(w),x.register(P,w,w)}function R(P){let w=n.get(P).__ref;w!==void 0&&(p.delete(w),x.unregister(w))}function A(P){N(P.target)}function C(P){I(P.target)}function N(P){P.removeEventListener("dispose",A),R(P),H(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&u.delete(P)}function I(P){P.removeEventListener("dispose",C),R(P),st(P)}function B(){for(let P of p){let w=P.deref();w!==void 0&&(w.isRenderTarget===!0?I(w):N(w))}p.clear(),u.clear()}function H(P){let w=n.get(P);if(w.__webglInit===void 0)return;let V=P.source,ht=d.get(V);if(ht){let it=ht[w.__cacheKey];it.usedTimes--,it.usedTimes===0&&k(P),Object.keys(ht).length===0&&d.delete(V)}n.remove(P)}function k(P){let w=n.get(P);i.deleteTexture(w.__webglTexture);let V=P.source,ht=d.get(V);delete ht[w.__cacheKey],o.memory.textures--}function st(P){let w=n.get(P);w.__depthDisposeCallback&&w.__depthDisposeCallback();let V=P.depthTexture;if(V&&V.renderTarget===P&&N(V),P.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(w.__webglFramebuffer[it]))for(let xt=0;xt<w.__webglFramebuffer[it].length;xt++)i.deleteFramebuffer(w.__webglFramebuffer[it][xt]);else i.deleteFramebuffer(w.__webglFramebuffer[it]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[it])}else{if(Array.isArray(w.__webglFramebuffer))for(let it=0;it<w.__webglFramebuffer.length;it++)i.deleteFramebuffer(w.__webglFramebuffer[it]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let it=0;it<w.__webglColorRenderbuffer.length;it++)w.__webglColorRenderbuffer[it]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[it]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let ht=P.textures;for(let it=0,xt=ht.length;it<xt;it++){let bt=n.get(ht[it]);bt.__webglTexture&&(i.deleteTexture(bt.__webglTexture),o.memory.textures--),n.remove(ht[it])}n.remove(P)}let W=0;function j(){W=0}function J(){return W}function gt(P){W=P}function Bt(){let P=W;return P>=s.maxTextures&&Jt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,P}function Z(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function dt(P,w){let V=n.get(P);if(P.isVideoTexture&&ze(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&V.__version!==P.version){let ht=P.image;if(ht===null)Jt("WebGLRenderer: Texture marked for update but no image data found.");else if(ht.complete===!1)Jt("WebGLRenderer: Texture marked for update but image is incomplete");else{K(V,P,w);return}}else P.isExternalTexture&&(V.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+w)}function Rt(P,w){let V=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){K(V,P,w);return}else P.isExternalTexture&&(V.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+w)}function Gt(P,w){let V=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){K(V,P,w);return}e.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+w)}function mt(P,w){let V=n.get(P);if(P.version>0&&V.__version!==P.version){at(V,P,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+w)}let Dt={[ln]:i.REPEAT,[pi]:i.CLAMP_TO_EDGE,[Ur]:i.MIRRORED_REPEAT},Me={[rn]:i.NEAREST,[Oc]:i.NEAREST_MIPMAP_NEAREST,[sr]:i.NEAREST_MIPMAP_LINEAR,[Re]:i.LINEAR,[jr]:i.LINEAR_MIPMAP_NEAREST,[He]:i.LINEAR_MIPMAP_LINEAR},Vt={[Bf]:i.NEVER,[jh]:i.ALWAYS,[zf]:i.LESS,[Kh]:i.LEQUAL,[Hf]:i.EQUAL,[$h]:i.GEQUAL,[kf]:i.GREATER,[Gf]:i.NOTEQUAL};function ee(P,w){if(w.type===_i&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===Re||w.magFilter===jr||w.magFilter===sr||w.magFilter===He||w.minFilter===Re||w.minFilter===jr||w.minFilter===sr||w.minFilter===He)&&Jt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,Dt[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,Dt[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,Dt[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,Me[w.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,Me[w.minFilter]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,Vt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===rn||w.minFilter!==sr&&w.minFilter!==He||w.type===_i&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let V=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function ne(P,w){let V=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",A),L(w));let ht=w.source,it=d.get(ht);it===void 0&&(it={},d.set(ht,it));let xt=Z(w);if(xt!==P.__cacheKey){it[xt]===void 0&&(it[xt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,V=!0),it[xt].usedTimes++;let bt=it[P.__cacheKey];bt!==void 0&&(it[P.__cacheKey].usedTimes--,bt.usedTimes===0&&k(w)),P.__cacheKey=xt,P.__webglTexture=it[xt].texture}return V}function z(P,w,V){return Math.floor(Math.floor(P/V)/w)}function Y(P,w,V,ht){let xt=P.updateRanges;if(xt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,V,ht,w.data);else{xt.sort((U,et)=>U.start-et.start);let bt=0;for(let U=1;U<xt.length;U++){let et=xt[bt],$=xt[U],Mt=et.start+et.count,pt=z($.start,w.width,4),_t=z(et.start,w.width,4);$.start<=Mt+1&&pt===_t&&z($.start+$.count-1,w.width,4)===pt?et.count=Math.max(et.count,$.start+$.count-et.start):(++bt,xt[bt]=$)}xt.length=bt+1;let Q=e.getParameter(i.UNPACK_ROW_LENGTH),tt=e.getParameter(i.UNPACK_SKIP_PIXELS),yt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let U=0,et=xt.length;U<et;U++){let $=xt[U],Mt=Math.floor($.start/4),pt=Math.ceil($.count/4),_t=Mt%w.width,Wt=Math.floor(Mt/w.width),ce=pt,ut=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,_t),e.pixelStorei(i.UNPACK_SKIP_ROWS,Wt),e.texSubImage2D(i.TEXTURE_2D,0,_t,Wt,ce,ut,V,ht,w.data)}P.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,Q),e.pixelStorei(i.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(i.UNPACK_SKIP_ROWS,yt)}}function K(P,w,V){let ht=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(ht=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(ht=i.TEXTURE_3D);let it=ne(P,w),xt=w.source;e.bindTexture(ht,P.__webglTexture,i.TEXTURE0+V);let bt=n.get(xt);if(xt.version!==bt.__version||it===!0){if(e.activeTexture(i.TEXTURE0+V),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let ut=ge.getPrimaries(ge.workingColorSpace),Yt=w.colorSpace===oi?null:ge.getPrimaries(w.colorSpace),ae=w.colorSpace===oi||ut===Yt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ae)}e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let tt=_(w.image,!1,s.maxTextureSize);tt=Zt(w,tt);let yt=r.convert(w.format,w.colorSpace),U=r.convert(w.type),et=b(w.internalFormat,yt,U,w.normalized,w.colorSpace,w.isVideoTexture);ee(ht,w);let $,Mt=w.mipmaps,pt=w.isVideoTexture!==!0,_t=bt.__version===void 0||it===!0,Wt=xt.dataReady,ce=E(w,tt);if(w.isDepthTexture)et=y(w.format===hs,w.type),_t&&(pt?e.texStorage2D(i.TEXTURE_2D,1,et,tt.width,tt.height):e.texImage2D(i.TEXTURE_2D,0,et,tt.width,tt.height,0,yt,U,null));else if(w.isDataTexture)if(Mt.length>0){pt&&_t&&e.texStorage2D(i.TEXTURE_2D,ce,et,Mt[0].width,Mt[0].height);for(let ut=0,Yt=Mt.length;ut<Yt;ut++)$=Mt[ut],pt?Wt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,$.width,$.height,yt,U,$.data):e.texImage2D(i.TEXTURE_2D,ut,et,$.width,$.height,0,yt,U,$.data);w.generateMipmaps=!1}else pt?(_t&&e.texStorage2D(i.TEXTURE_2D,ce,et,tt.width,tt.height),Wt&&Y(w,tt,yt,U)):e.texImage2D(i.TEXTURE_2D,0,et,tt.width,tt.height,0,yt,U,tt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){pt&&_t&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ce,et,Mt[0].width,Mt[0].height,tt.depth);for(let ut=0,Yt=Mt.length;ut<Yt;ut++)if($=Mt[ut],w.format!==Tn)if(yt!==null)if(pt){if(Wt)if(w.layerUpdates.size>0){let ae=cu($.width,$.height,w.format,w.type);for(let Tt of w.layerUpdates){let Ce=$.data.subarray(Tt*ae/$.data.BYTES_PER_ELEMENT,(Tt+1)*ae/$.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,Tt,$.width,$.height,1,yt,Ce)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,$.width,$.height,tt.depth,yt,$.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,et,$.width,$.height,tt.depth,0,$.data,0,0);else Jt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pt?Wt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,$.width,$.height,tt.depth,yt,U,$.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,et,$.width,$.height,tt.depth,0,yt,U,$.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{pt&&_t&&e.texStorage2D(i.TEXTURE_2D,ce,et,Mt[0].width,Mt[0].height);for(let ut=0,Yt=Mt.length;ut<Yt;ut++)$=Mt[ut],w.format!==Tn?yt!==null?pt?Wt&&e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,$.width,$.height,yt,$.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,et,$.width,$.height,0,$.data):Jt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pt?Wt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,$.width,$.height,yt,U,$.data):e.texImage2D(i.TEXTURE_2D,ut,et,$.width,$.height,0,yt,U,$.data)}else if(w.isDataArrayTexture)if(pt){if(_t&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ce,et,tt.width,tt.height,tt.depth),Wt)if(w.layerUpdates.size>0){let ut=cu(tt.width,tt.height,w.format,w.type);for(let Yt of w.layerUpdates){let ae=tt.data.subarray(Yt*ut/tt.data.BYTES_PER_ELEMENT,(Yt+1)*ut/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Yt,tt.width,tt.height,1,yt,U,ae)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,yt,U,tt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,et,tt.width,tt.height,tt.depth,0,yt,U,tt.data);else if(w.isData3DTexture)pt?(_t&&e.texStorage3D(i.TEXTURE_3D,ce,et,tt.width,tt.height,tt.depth),Wt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,yt,U,tt.data)):e.texImage3D(i.TEXTURE_3D,0,et,tt.width,tt.height,tt.depth,0,yt,U,tt.data);else if(w.isFramebufferTexture){if(_t)if(pt)e.texStorage2D(i.TEXTURE_2D,ce,et,tt.width,tt.height);else{let ut=tt.width,Yt=tt.height;for(let ae=0;ae<ce;ae++)e.texImage2D(i.TEXTURE_2D,ae,et,ut,Yt,0,yt,U,null),ut>>=1,Yt>>=1}}else if(w.isHTMLTexture){if("texElementImage2D"in i){let ut=i.canvas;if(ut.hasAttribute("layoutsubtree")||ut.setAttribute("layoutsubtree","true"),tt.parentNode!==ut){ut.appendChild(tt),u.add(w),ut.onpaint=Yt=>{let ae=Yt.changedElements;for(let Tt of u)ae.includes(Tt.image)&&(Tt.needsUpdate=!0)},ut.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,tt);else{let ae=i.RGBA,Tt=i.RGBA,Ce=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ae,Tt,Ce,tt)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Mt.length>0){if(pt&&_t){let ut=Qt(Mt[0]);e.texStorage2D(i.TEXTURE_2D,ce,et,ut.width,ut.height)}for(let ut=0,Yt=Mt.length;ut<Yt;ut++)$=Mt[ut],pt?Wt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,yt,U,$):e.texImage2D(i.TEXTURE_2D,ut,et,yt,U,$);w.generateMipmaps=!1}else if(pt){if(_t){let ut=Qt(tt);e.texStorage2D(i.TEXTURE_2D,ce,et,ut.width,ut.height)}Wt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,yt,U,tt)}else e.texImage2D(i.TEXTURE_2D,0,et,yt,U,tt);v(w)&&w.mipmapsAutoUpdate===!0&&M(ht),bt.__version=xt.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function at(P,w,V){if(w.image.length!==6)return;let ht=ne(P,w),it=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+V);let xt=n.get(it);if(it.version!==xt.__version||ht===!0){e.activeTexture(i.TEXTURE0+V);let bt=ge.getPrimaries(ge.workingColorSpace),Q=w.colorSpace===oi?null:ge.getPrimaries(w.colorSpace),tt=w.colorSpace===oi||bt===Q?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let yt=w.isCompressedTexture||w.image[0].isCompressedTexture,U=w.image[0]&&w.image[0].isDataTexture,et=[];for(let Tt=0;Tt<6;Tt++)!yt&&!U?et[Tt]=_(w.image[Tt],!0,s.maxCubemapSize):et[Tt]=U?w.image[Tt].image:w.image[Tt],et[Tt]=Zt(w,et[Tt]);let $=et[0],Mt=r.convert(w.format,w.colorSpace),pt=r.convert(w.type),_t=b(w.internalFormat,Mt,pt,w.normalized,w.colorSpace),Wt=w.isVideoTexture!==!0,ce=xt.__version===void 0||ht===!0,ut=it.dataReady,Yt=E(w,$);ee(i.TEXTURE_CUBE_MAP,w);let ae;if(w.isDepthTexture){if(_t=y(w.format===hs,w.type),ce)if(Wt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,_t,$.width,$.height);else for(let Tt=0;Tt<6;Tt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,_t,$.width,$.height,0,Mt,pt,null)}else if(yt){Wt&&ce&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,_t,$.width,$.height);for(let Tt=0;Tt<6;Tt++){ae=et[Tt].mipmaps;for(let Ce=0;Ce<ae.length;Ce++){let gn=ae[Ce];w.format!==Tn?Mt!==null?Wt?ut&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce,0,0,gn.width,gn.height,Mt,gn.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce,_t,gn.width,gn.height,0,gn.data):Jt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce,0,0,gn.width,gn.height,Mt,pt,gn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce,_t,gn.width,gn.height,0,Mt,pt,gn.data)}}}else{if(ae=w.mipmaps,Wt&&ce){ae.length>0&&Yt++;let Tt=Qt(et[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,_t,Tt.width,Tt.height)}for(let Tt=0;Tt<6;Tt++)if(U){Wt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,et[Tt].width,et[Tt].height,Mt,pt,et[Tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,_t,et[Tt].width,et[Tt].height,0,Mt,pt,et[Tt].data);for(let Ce=0;Ce<ae.length;Ce++){let xs=ae[Ce].image[Tt].image;Wt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce+1,0,0,xs.width,xs.height,Mt,pt,xs.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce+1,_t,xs.width,xs.height,0,Mt,pt,xs.data)}}else{Wt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,Mt,pt,et[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,_t,Mt,pt,et[Tt]);for(let Ce=0;Ce<ae.length;Ce++){let gn=ae[Ce];Wt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce+1,0,0,Mt,pt,gn.image[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,Ce+1,_t,Mt,pt,gn.image[Tt])}}}v(w)&&w.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),xt.__version=it.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function rt(P,w,V,ht,it,xt){let bt=r.convert(V.format,V.colorSpace),Q=r.convert(V.type),tt=b(V.internalFormat,bt,Q,V.normalized,V.colorSpace),yt=n.get(w),U=n.get(V);if(U.__renderTarget=w,!yt.__hasExternalTextures){let et=Math.max(1,w.width>>xt),$=Math.max(1,w.height>>xt);it===i.TEXTURE_3D||it===i.TEXTURE_2D_ARRAY?e.texImage3D(it,xt,tt,et,$,w.depth,0,bt,Q,null):e.texImage2D(it,xt,tt,et,$,0,bt,Q,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),ft(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ht,it,U.__webglTexture,0,fe(w)):(it===i.TEXTURE_2D||it>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ht,it,U.__webglTexture,xt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Et(P,w,V){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){let ht=w.depthTexture,it=ht&&ht.isDepthTexture?ht.type:null,xt=y(w.stencilBuffer,it),bt=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ft(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,fe(w),xt,w.width,w.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,fe(w),xt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,xt,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,bt,i.RENDERBUFFER,P)}else{let ht=w.textures;for(let it=0;it<ht.length;it++){let xt=ht[it],bt=r.convert(xt.format,xt.colorSpace),Q=r.convert(xt.type),tt=b(xt.internalFormat,bt,Q,xt.normalized,xt.colorSpace);ft(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,fe(w),tt,w.width,w.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,fe(w),tt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,tt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function nt(P,w,V){let ht=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let it=n.get(w.depthTexture);it.__renderTarget=w;let xt=ht?w.depthTexture.image[0]:w.depthTexture.image;(!it.__webglTexture||xt.width!==w.width||xt.height!==w.height)&&(xt.width=w.width,xt.height=w.height,w.depthTexture.needsUpdate=!0),ht?mt(w.depthTexture,0):dt(w.depthTexture,0);let bt=it.__webglTexture,Q=fe(w),tt=ht?i.TEXTURE_CUBE_MAP_POSITIVE_X+V:i.TEXTURE_2D,yt=w.depthTexture.format===hs?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===rs)ft(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,yt,tt,bt,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,yt,tt,bt,0);else if(w.depthTexture.format===hs)ft(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,yt,tt,bt,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,yt,tt,bt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function wt(P){let w=n.get(P),V=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let ht=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),ht){let it=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,ht.removeEventListener("dispose",it)};ht.addEventListener("dispose",it),w.__depthDisposeCallback=it}w.__boundDepthTexture=ht}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(V)for(let ht=0;ht<6;ht++)nt(w.__webglFramebuffer[ht],P,ht);else P.texture.mipmaps.length>0?nt(w.__webglFramebuffer[0],P,0):nt(w.__webglFramebuffer,P,0);else if(V){w.__webglDepthbuffer=[];for(let ht=0;ht<6;ht++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[ht]),w.__webglDepthbuffer[ht]===void 0)w.__webglDepthbuffer[ht]=i.createRenderbuffer(),Et(w.__webglDepthbuffer[ht],P,!1);else{let it=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=w.__webglDepthbuffer[ht];i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,xt)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Et(w.__webglDepthbuffer,P,!1);else{let it=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,xt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Pt(P,w,V){let ht=n.get(P);w!==void 0&&rt(ht.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&wt(P)}function Lt(P){let w=P.texture,V=n.get(P),ht=n.get(w);P.addEventListener("dispose",C),L(P);let it=P.textures,xt=P.isWebGLCubeRenderTarget===!0,bt=it.length>1;if(bt||(ht.__webglTexture===void 0&&(ht.__webglTexture=i.createTexture()),ht.__version=w.version,o.memory.textures++),xt){V.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0){V.__webglFramebuffer[Q]=[];for(let tt=0;tt<w.mipmaps.length;tt++)V.__webglFramebuffer[Q][tt]=i.createFramebuffer()}else V.__webglFramebuffer[Q]=i.createFramebuffer()}else{if(w.mipmaps.length>0){V.__webglFramebuffer=[];for(let Q=0;Q<w.mipmaps.length;Q++)V.__webglFramebuffer[Q]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(bt)for(let Q=0,tt=it.length;Q<tt;Q++){let yt=n.get(it[Q]);yt.__webglTexture===void 0&&(yt.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&ft(P)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let Q=0;Q<it.length;Q++){let tt=it[Q];V.__webglColorRenderbuffer[Q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[Q]);let yt=r.convert(tt.format,tt.colorSpace),U=r.convert(tt.type),et=b(tt.internalFormat,yt,U,tt.normalized,tt.colorSpace,P.isXRRenderTarget===!0),$=fe(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,et,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,V.__webglColorRenderbuffer[Q])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),Et(V.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(xt){e.bindTexture(i.TEXTURE_CUBE_MAP,ht.__webglTexture),ee(i.TEXTURE_CUBE_MAP,w);for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0)for(let tt=0;tt<w.mipmaps.length;tt++)rt(V.__webglFramebuffer[Q][tt],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,tt);else rt(V.__webglFramebuffer[Q],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);v(w)?M(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(bt){for(let Q=0,tt=it.length;Q<tt;Q++){let yt=it[Q],U=n.get(yt),et=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(et=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(et,U.__webglTexture),ee(et,yt),rt(V.__webglFramebuffer,P,yt,i.COLOR_ATTACHMENT0+Q,et,0),v(yt)&&M(et)}e.unbindTexture()}else{let Q=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Q=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(Q,ht.__webglTexture),ee(Q,w),w.mipmaps.length>0)for(let tt=0;tt<w.mipmaps.length;tt++)rt(V.__webglFramebuffer[tt],P,w,i.COLOR_ATTACHMENT0,Q,tt);else rt(V.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,Q,0);v(w)?M(Q):w.mipmaps.length>0&&i.texParameteri(Q,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&wt(P)}function F(P){let w=P.textures;for(let V=0,ht=w.length;V<ht;V++){let it=w[V];if(v(it)&&it.mipmapsAutoUpdate===!0){let xt=S(P),bt=n.get(it).__webglTexture;e.bindTexture(xt,bt),M(xt),e.unbindTexture()}}}let Se=[];function ie(P){if(P.samples>0){if(ft(P)===!1){let w=P.textures,V=P.width,ht=P.height,it=i.COLOR_BUFFER_BIT,xt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,bt=n.get(P),Q=w.length>1;if(Q)for(let yt=0;yt<w.length;yt++)e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,bt.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let yt=0;yt<w.length;yt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(it|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(it|=i.STENCIL_BUFFER_BIT)),Q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,bt.__webglColorRenderbuffer[yt]);let U=n.get(w[yt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,U,0)}i.blitFramebuffer(0,0,V,ht,0,0,V,ht,it,i.NEAREST),c===!0&&(Se.length=0,Se.push(i.COLOR_ATTACHMENT0+yt),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Se.push(xt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Se))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Q)for(let yt=0;yt<w.length;yt++){e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,bt.__webglColorRenderbuffer[yt]);let U=n.get(w[yt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,U,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&c){let w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function fe(P){return Math.min(s.maxSamples,P.samples)}function ft(P){let w=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function ze(P){let w=o.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function Zt(P,w){let V=P.colorSpace,ht=P.format,it=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||V!==To&&V!==oi&&(ge.getTransfer(V)===Ae?(ht!==Tn||it!==Jn)&&Jt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):jt("WebGLTextures: Unsupported texture color space:",V)),w}function Qt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=Bt,this.resetTextureUnits=j,this.getTextureUnits=J,this.setTextureUnits=gt,this.setTexture2D=dt,this.setTexture2DArray=Rt,this.setTexture3D=Gt,this.setTextureCube=mt,this.rebindTextures=Pt,this.setupRenderTarget=Lt,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=ie,this.setupDepthRenderbuffer=wt,this.setupFrameBufferTexture=rt,this.useMultisampledRTT=ft,this.dispose=B}function cM(i,t){function e(n,s=oi){let r,o=ge.getTransfer(s);if(n===Jn)return i.UNSIGNED_BYTE;if(n===zc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Hc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===qh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Yh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Wh)return i.BYTE;if(n===Xh)return i.SHORT;if(n===Qr)return i.UNSIGNED_SHORT;if(n===Bc)return i.INT;if(n===Li)return i.UNSIGNED_INT;if(n===_i)return i.FLOAT;if(n===ri)return i.HALF_FLOAT;if(n===Zh)return i.ALPHA;if(n===Jh)return i.RGB;if(n===Tn)return i.RGBA;if(n===rs)return i.DEPTH_COMPONENT;if(n===hs)return i.DEPTH_STENCIL;if(n===kc)return i.RED;if(n===Gc)return i.RED_INTEGER;if(n===Us)return i.RG;if(n===Vc)return i.RG_INTEGER;if(n===Wc)return i.RGBA_INTEGER;if(n===na||n===ia||n===sa||n===ra)if(o===Ae)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===na)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===na)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ia)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ra)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Xc||n===qc||n===Yc||n===Zc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Xc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===qc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Yc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Zc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Jc||n===Kc||n===$c||n===jc||n===Qc||n===oa||n===tl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Jc||n===Kc)return o===Ae?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===$c)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===jc)return r.COMPRESSED_R11_EAC;if(n===Qc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===oa)return r.COMPRESSED_RG11_EAC;if(n===tl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===el||n===nl||n===il||n===sl||n===rl||n===ol||n===al||n===cl||n===ll||n===hl||n===ul||n===dl||n===fl||n===pl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===el)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===nl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===il)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===sl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===rl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ol)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===al)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===cl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ll)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===hl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ul)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===dl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===fl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===pl)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ml||n===gl||n===xl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ml)return o===Ae?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===gl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===xl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===_l||n===yl||n===aa||n===Ml)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===_l)return r.COMPRESSED_RED_RGTC1_EXT;if(n===yl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===aa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ml)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===rr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}function dM(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,ru(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,_,v,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,_,v):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===wn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===wn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let _=t.get(g),v=_.envMap,M=_.envMapRotation;v&&(m.envMap.value=v,m.envMapRotation.value.setFromMatrix4(uM.makeRotationFromEuler(M)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Np),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,_,v){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*_,m.scale.value=v*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,_){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===wn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let _=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function fM(i,t,e,n){let s={},r={};function o(_,v){let M=v.program;n.uniformBlockBinding(_,M,s[_.id])}function a(_,v){let M=s[_.id];M===void 0&&(p(_),M=c(_),s[_.id]=M,_.addEventListener("dispose",m));let S=v.program;n.updateUBOMapping(_,S);let b=t.render.frame;r[_.id]!==b&&(l(_),r[_.id]=b)}function c(_){let v=i.createBuffer(),M=_.__size,S=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,M,S),i.bindBuffer(i.UNIFORM_BUFFER,null),v}function l(_){let v=s[_.id],M=_.uniforms,S=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let b=0,y=M.length;b<y;b++){let E=M[b];if(Array.isArray(E))for(let L=0,R=E.length;L<R;L++)h(E[L],b,L,S);else h(E,b,0,S)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(_,v,M,S){if(f(_,v,M,S)===!0){let b=_.__offset,y=_.value;if(Array.isArray(y)){let E=0;for(let L=0;L<y.length;L++){let R=y[L],A=x(R,!0);u(R,_.__data,E),E+=A.storage/Float32Array.BYTES_PER_ELEMENT}}else u(y,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,_.__data)}}function u(_,v,M){typeof _=="number"||typeof _=="boolean"?v[M]=_:_.isMatrix3?(v[M]=_.elements[0],v[M+1]=_.elements[1],v[M+2]=_.elements[2],v[M+3]=0,v[M+4]=_.elements[3],v[M+5]=_.elements[4],v[M+6]=_.elements[5],v[M+7]=0,v[M+8]=_.elements[6],v[M+9]=_.elements[7],v[M+10]=_.elements[8],v[M+11]=0):ArrayBuffer.isView(_)?v.set(_.subarray(0,v.length-M),M):_.toArray(v,M)}function f(_,v,M,S){let b=_.value,y=v+"_"+M;if(Array.isArray(b)){S[y]===void 0&&(S[y]=[]);let E=S[y],L=!1;for(let R=0;R<b.length;R++)d(b[R],E,R)===!0&&(L=!0);return L}return d(b,S,y)}function d(_,v,M){if(v[M]===void 0)return typeof _=="number"||typeof _=="boolean"?v[M]=_:ArrayBuffer.isView(_)?v[M]=_.slice():v[M]=_.clone(),!0;{let S=v[M];if(typeof _=="number"||typeof _=="boolean"){if(S!==_)return v[M]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(S.equals(_)===!1)return S.copy(_),!0}}return!1}function p(_){let v=_.uniforms,M=0,S=16;for(let y=0,E=v.length;y<E;y++){let L=Array.isArray(v[y])?v[y]:[v[y]];for(let R=0,A=L.length;R<A;R++){let C=L[R],N=Array.isArray(C.value)?C.value:[C.value],I=Array.isArray(v[y])||Array.isArray(C.value),B=M;for(let k=0,st=N.length;k<st;k++){let W=N[k],j=x(W,I),J=M%S,gt=J%j.boundary,Bt=J+gt;M+=gt,Bt!==0&&S-Bt<j.storage&&(M+=S-Bt),k===0&&(B=M),M+=j.storage}let H=C.type==="int"?Int32Array:C.type==="uint"?Uint32Array:Float32Array;C.__data=new H((M-B)/Float32Array.BYTES_PER_ELEMENT),C.__offset=B}}let b=M%S;return b>0&&(M+=S-b),_.__size=M,_.__cache={},this}function x(_,v){let M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=16,M.storage=48):_.isMatrix4?(M.boundary=16,M.storage=64):_.isTexture?Jt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(M.boundary=16,M.storage=_.byteLength):Jt("WebGLRenderer: Unsupported uniform value type.",_),v===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(_){let v=_.target;v.removeEventListener("dispose",m),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function g(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:o,update:a,dispose:g}}function mM(){return Ji===null&&(Ji=new yn(pM,16,16,Us,ri),Ji.name="DFG_LUT",Ji.minFilter=Re,Ji.magFilter=Re,Ji.wrapS=pi,Ji.wrapT=pi,Ji.generateMipmaps=!1,Ji.needsUpdate=!0),Ji}var Lg,Dg,Ng,Ug,Fg,Og,Bg,zg,Hg,kg,Gg,Vg,Wg,Xg,qg,Yg,Zg,Jg,Kg,$g,jg,Qg,t1,e1,n1,i1,s1,r1,o1,a1,c1,l1,h1,u1,d1,f1,p1,m1,g1,x1,_1,y1,M1,v1,b1,S1,E1,w1,T1,A1,R1,C1,I1,P1,L1,D1,N1,U1,F1,O1,B1,z1,H1,k1,G1,V1,W1,X1,q1,Y1,Z1,J1,K1,$1,j1,Q1,tx,ex,nx,ix,sx,rx,ox,ax,cx,lx,hx,ux,dx,fx,px,mx,gx,xx,_x,yx,Mx,vx,bx,Sx,Ex,wx,Tx,Ax,Rx,Cx,Ix,Px,Lx,Dx,Nx,Ux,Fx,Ox,Bx,zx,Hx,kx,Gx,Vx,Wx,Xx,qx,Yx,Zx,Jx,Kx,$x,jx,Qx,t_,e_,n_,i_,s_,r_,o_,a_,c_,l_,h_,he,At,Ki,bl,u_,wp,ua,ip,x_,__,Tp,Ap,y_,M_,v_,eo,L_,Rp,Cp,Ip,Pp,Lp,Dp,ap,cp,lp,hp,up,xu,_u,yu,mu,to,vy,by,pp,Ty,Sl,Ly,Ny,Fy,By,Hy,Vy,vu,bu,$y,eM,nM,iM,sM,Sp,la,gu,lM,hM,Su,Eu,uM,Np,pM,Ji,El,dn=Yl(()=>{pu();pu();Lg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Dg=`#ifdef USE_ALPHAHASH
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
#endif`,Ng=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ug=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Fg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Og=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bg=`#ifdef USE_AOMAP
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
#endif`,zg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hg=`#ifdef USE_BATCHING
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
#endif`,kg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Gg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Vg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Wg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Xg=`#ifdef USE_IRIDESCENCE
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
#endif`,qg=`#ifdef USE_BUMPMAP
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
#endif`,Yg=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Zg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Jg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Kg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$g=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,jg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Qg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,t1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,e1=`#define PI 3.141592653589793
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
} // validated`,n1=`vec3 transformedNormal = objectNormal;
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
#endif`,i1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,s1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,r1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,o1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,a1="gl_FragColor = linearToOutputTexel( gl_FragColor );",c1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,l1=`#ifdef USE_ENVMAP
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
#endif`,h1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,u1=`#ifdef USE_ENVMAP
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
#endif`,d1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,f1=`#ifdef USE_ENVMAP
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
#endif`,p1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,m1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,g1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,x1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_1=`#ifdef USE_GRADIENTMAP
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
}`,y1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,M1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,v1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,b1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,S1=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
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
				#ifdef ENVMAP_TYPE_PMREM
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
#endif`,E1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,w1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,T1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,A1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,R1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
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
#endif`,C1=`uniform sampler2D dfgLUT;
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
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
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
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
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
}`,I1=`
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
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,P1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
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
#endif`,L1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,D1=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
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
#endif`,N1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,U1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,F1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,O1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,B1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,z1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,H1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,k1=`#if defined( USE_POINTS_UV )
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
#endif`,G1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,V1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,W1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,X1=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,q1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Y1=`#ifdef USE_MORPHTARGETS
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
#endif`,Z1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,J1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,K1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,$1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,j1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Q1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,tx=`#ifdef USE_NORMALMAP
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
#endif`,ex=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,nx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ix=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,sx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ox=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ax=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,cx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,hx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ux=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,dx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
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
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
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
#endif`,px=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,mx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,gx=`float getShadowMask() {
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
}`,xx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_x=`#ifdef USE_SKINNING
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
#endif`,yx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Mx=`#ifdef USE_SKINNING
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
#endif`,vx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,bx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Sx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ex=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,wx=`#ifdef USE_TRANSMISSION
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
#endif`,Tx=`#ifdef USE_TRANSMISSION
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
#endif`,Ax=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Rx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Cx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,Ix=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Px=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Lx=`uniform sampler2D t2D;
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
}`,Dx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Nx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ux=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ox=`#include <common>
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
}`,Bx=`#if DEPTH_PACKING == 3200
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
}`,zx=`#define DISTANCE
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
}`,Hx=`#define DISTANCE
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
}`,kx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Gx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vx=`uniform float scale;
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
}`,Wx=`uniform vec3 diffuse;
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
}`,Xx=`#include <common>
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
}`,qx=`uniform vec3 diffuse;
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
}`,Yx=`#define LAMBERT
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
}`,Zx=`#define LAMBERT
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
}`,Jx=`#define MATCAP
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
}`,Kx=`#define MATCAP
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
}`,$x=`#define NORMAL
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
}`,jx=`#define NORMAL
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
}`,Qx=`#define PHONG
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
}`,t_=`#define PHONG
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
}`,e_=`#define STANDARD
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
}`,n_=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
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
}`,i_=`#define TOON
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
}`,s_=`#define TOON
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
}`,r_=`uniform float size;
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
}`,o_=`uniform vec3 diffuse;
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
}`,a_=`#include <common>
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
}`,c_=`uniform vec3 color;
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
}`,l_=`uniform float rotation;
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
}`,h_=`uniform vec3 diffuse;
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
}`,he={alphahash_fragment:Lg,alphahash_pars_fragment:Dg,alphamap_fragment:Ng,alphamap_pars_fragment:Ug,alphatest_fragment:Fg,alphatest_pars_fragment:Og,aomap_fragment:Bg,aomap_pars_fragment:zg,batching_pars_vertex:Hg,batching_vertex:kg,begin_vertex:Gg,beginnormal_vertex:Vg,bsdfs:Wg,iridescence_fragment:Xg,bumpmap_pars_fragment:qg,clipping_planes_fragment:Yg,clipping_planes_pars_fragment:Zg,clipping_planes_pars_vertex:Jg,clipping_planes_vertex:Kg,color_fragment:$g,color_pars_fragment:jg,color_pars_vertex:Qg,color_vertex:t1,common:e1,defaultnormal_vertex:n1,displacementmap_pars_vertex:i1,displacementmap_vertex:s1,emissivemap_fragment:r1,emissivemap_pars_fragment:o1,colorspace_fragment:a1,colorspace_pars_fragment:c1,envmap_fragment:l1,envmap_common_pars_fragment:h1,envmap_pars_fragment:u1,envmap_pars_vertex:d1,envmap_physical_pars_fragment:S1,envmap_vertex:f1,fog_vertex:p1,fog_pars_vertex:m1,fog_fragment:g1,fog_pars_fragment:x1,gradientmap_pars_fragment:_1,lightmap_pars_fragment:y1,lights_lambert_fragment:M1,lights_lambert_pars_fragment:v1,lights_pars_begin:b1,lights_toon_fragment:E1,lights_toon_pars_fragment:w1,lights_phong_fragment:T1,lights_phong_pars_fragment:A1,lights_physical_fragment:R1,lights_physical_pars_fragment:C1,lights_fragment_begin:I1,lights_fragment_maps:P1,lights_fragment_end:L1,lightprobes_pars_fragment:D1,logdepthbuf_fragment:N1,logdepthbuf_pars_fragment:U1,logdepthbuf_pars_vertex:F1,logdepthbuf_vertex:O1,map_fragment:B1,map_pars_fragment:z1,map_particle_fragment:H1,map_particle_pars_fragment:k1,metalnessmap_fragment:G1,metalnessmap_pars_fragment:V1,morphinstance_vertex:W1,morphcolor_vertex:X1,morphnormal_vertex:q1,morphtarget_pars_vertex:Y1,morphtarget_vertex:Z1,normal_fragment_begin:J1,normal_fragment_maps:K1,normal_pars_fragment:$1,normal_pars_vertex:j1,normal_vertex:Q1,normalmap_pars_fragment:tx,clearcoat_normal_fragment_begin:ex,clearcoat_normal_fragment_maps:nx,clearcoat_pars_fragment:ix,iridescence_pars_fragment:sx,opaque_fragment:rx,packing:ox,premultiplied_alpha_fragment:ax,project_vertex:cx,dithering_fragment:lx,dithering_pars_fragment:hx,roughnessmap_fragment:ux,roughnessmap_pars_fragment:dx,shadowmap_pars_fragment:fx,shadowmap_pars_vertex:px,shadowmap_vertex:mx,shadowmask_pars_fragment:gx,skinbase_vertex:xx,skinning_pars_vertex:_x,skinning_vertex:yx,skinnormal_vertex:Mx,specularmap_fragment:vx,specularmap_pars_fragment:bx,tonemapping_fragment:Sx,tonemapping_pars_fragment:Ex,transmission_fragment:wx,transmission_pars_fragment:Tx,uv_pars_fragment:Ax,uv_pars_vertex:Rx,uv_vertex:Cx,worldpos_vertex:Ix,background_vert:Px,background_frag:Lx,backgroundCube_vert:Dx,backgroundCube_frag:Nx,cube_vert:Ux,cube_frag:Fx,depth_vert:Ox,depth_frag:Bx,distance_vert:zx,distance_frag:Hx,equirect_vert:kx,equirect_frag:Gx,linedashed_vert:Vx,linedashed_frag:Wx,meshbasic_vert:Xx,meshbasic_frag:qx,meshlambert_vert:Yx,meshlambert_frag:Zx,meshmatcap_vert:Jx,meshmatcap_frag:Kx,meshnormal_vert:$x,meshnormal_frag:jx,meshphong_vert:Qx,meshphong_frag:t_,meshphysical_vert:e_,meshphysical_frag:n_,meshtoon_vert:i_,meshtoon_frag:s_,points_vert:r_,points_frag:o_,shadow_vert:a_,shadow_frag:c_,sprite_vert:l_,sprite_frag:h_},At={common:{diffuse:{value:new qt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new te}},envmap:{envMap:{value:null},envMapRotation:{value:new te},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new te}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new te}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new te},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new te},normalScale:{value:new ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new te},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new te}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new te}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new te}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new qt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0},uvTransform:{value:new te}},sprite:{diffuse:{value:new qt(16777215)},opacity:{value:1},center:{value:new ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}}},Ki={basic:{uniforms:On([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:he.meshbasic_vert,fragmentShader:he.meshbasic_frag},lambert:{uniforms:On([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new qt(0)},envMapIntensity:{value:1}}]),vertexShader:he.meshlambert_vert,fragmentShader:he.meshlambert_frag},phong:{uniforms:On([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new qt(0)},specular:{value:new qt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:he.meshphong_vert,fragmentShader:he.meshphong_frag},standard:{uniforms:On([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new qt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:he.meshphysical_vert,fragmentShader:he.meshphysical_frag},toon:{uniforms:On([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new qt(0)}}]),vertexShader:he.meshtoon_vert,fragmentShader:he.meshtoon_frag},matcap:{uniforms:On([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:he.meshmatcap_vert,fragmentShader:he.meshmatcap_frag},points:{uniforms:On([At.points,At.fog]),vertexShader:he.points_vert,fragmentShader:he.points_frag},dashed:{uniforms:On([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:he.linedashed_vert,fragmentShader:he.linedashed_frag},depth:{uniforms:On([At.common,At.displacementmap]),vertexShader:he.depth_vert,fragmentShader:he.depth_frag},normal:{uniforms:On([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:he.meshnormal_vert,fragmentShader:he.meshnormal_frag},sprite:{uniforms:On([At.sprite,At.fog]),vertexShader:he.sprite_vert,fragmentShader:he.sprite_frag},background:{uniforms:{uvTransform:{value:new te},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:he.background_vert,fragmentShader:he.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new te}},vertexShader:he.backgroundCube_vert,fragmentShader:he.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:he.cube_vert,fragmentShader:he.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:he.equirect_vert,fragmentShader:he.equirect_frag},distance:{uniforms:On([At.common,At.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:he.distance_vert,fragmentShader:he.distance_frag},shadow:{uniforms:On([At.lights,At.fog,{color:{value:new qt(0)},opacity:{value:1}}]),vertexShader:he.shadow_vert,fragmentShader:he.shadow_frag}};Ki.physical={uniforms:On([Ki.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new te},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new te},clearcoatNormalScale:{value:new ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new te},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new te},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new te},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new te},sheen:{value:0},sheenColor:{value:new qt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new te},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new te},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new te},transmissionSamplerSize:{value:new ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new te},attenuationDistance:{value:0},attenuationColor:{value:new qt(0)},specularColor:{value:new qt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new te},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new te},anisotropyVector:{value:new ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new te}}]),vertexShader:he.meshphysical_vert,fragmentShader:he.meshphysical_frag};bl={r:0,b:0,g:0},u_=new ue,wp=new te;wp.set(-1,0,0,0,1,0,0,0,1);ua=class extends Xn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new No(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Be(5,5,5),r=new xi({name:"CubemapFromEquirect",uniforms:ar(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:wn,blending:er});r.uniforms.tEquirect.value=e;let o=new It(s,r),a=e.minFilter;return e.minFilter===He&&(e.minFilter=Re),new Yr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},ip=256,x_=3,__=20,Tp=256,Ap=16,y_=3,M_=new D,v_=new qt,eo=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Yr(1,10,null),this._boxMesh=new It(new Be(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=M_}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,p=c.autoClearStencil,x=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(t.background=c.getClearColor(v_));let m=new Yr(n,s,h);return m.position.copy(a),m.update(c,t),c.autoClear=u,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=op(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(ip,nu(t))}_fromTexture(t,e){t.mapping===ir||t.mapping===$r?this._setSize(t.image.length===0?ip:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=sp(t,!1,!1),n=Math.log2(t)-x_;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=sp(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===ir||t.mapping===$r?(this._cubemapMaterial===null&&(this._cubemapMaterial=op()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=rp()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=b_(),this._integrationMaterial=S_());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Ap);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-y_)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{let c=a>0?Math.log2(e)+.5*Math.log2(6/(Tp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=E_());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}};L_={[Oh]:"LINEAR_TONE_MAPPING",[Bh]:"REINHARD_TONE_MAPPING",[zh]:"CINEON_TONE_MAPPING",[ea]:"ACES_FILMIC_TONE_MAPPING",[kh]:"AGX_TONE_MAPPING",[Gh]:"NEUTRAL_TONE_MAPPING",[Hh]:"CUSTOM_TONE_MAPPING"};Rp=new Un,Cp=new ls(1,1),Ip=new Uo(1),Pp=new Co,Lp=new lc,Dp=new No,ap=[],cp=[],lp=new Float32Array(16),hp=new Float32Array(9),up=new Float32Array(4);xu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Q_(e.type)}},_u=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=yy(e.type)}},yu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},mu=/(\w+)(\])?(\[|\.)?/g;to=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);My(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};vy=37297,by=0;pp=new te;Ty={[Oh]:"Linear",[Bh]:"Reinhard",[zh]:"Cineon",[ea]:"ACESFilmic",[kh]:"AgX",[Gh]:"Neutral",[Hh]:"Custom"};Sl=new D;Ly=/^[ \t]*#include +<([\w\d./]+)>/gm;Ny=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;Fy={[tr]:"SHADOWMAP_TYPE_PCF",[Jr]:"SHADOWMAP_TYPE_VSM"};By={[$r]:"ENVMAP_MODE_REFRACTION"};Hy={[Nc]:"ENVMAP_BLENDING_MULTIPLY",[Df]:"ENVMAP_BLENDING_MIX",[Nf]:"ENVMAP_BLENDING_ADD"};Vy=0,vu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new bu(t),e.set(t,n)),n}},bu=class{constructor(t){this.id=Vy++,this.code=t,this.usedTimes=0}};$y=0;eM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,nM=`uniform sampler2D shadow_pass;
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
}`,iM=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],sM=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Sp=new ue,la=new D,gu=new D;lM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,hM=`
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

}`,Su=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Fo(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new xi({vertexShader:lM,fragmentShader:hM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new It(new En(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Eu=class extends Ii{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",m=new Su,g={},_=e.getContextAttributes(),v=null,M=null,S=[],b=[],y=new ot,E=null,L=null,R=new Nn;R.viewport=new Ue;let A=new Nn;A.viewport=new Ue;let C=[R,A],N=new Lc,I=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let dt=S[Z];return dt===void 0&&(dt=new kr,S[Z]=dt),dt.getTargetRaySpace()},this.getControllerGrip=function(Z){let dt=S[Z];return dt===void 0&&(dt=new kr,S[Z]=dt),dt.getGripSpace()},this.getHand=function(Z){let dt=S[Z];return dt===void 0&&(dt=new kr,S[Z]=dt),dt.getHandSpace()};function H(Z){let dt=b.indexOf(Z.inputSource);if(dt===-1)return;let Rt=S[dt];Rt!==void 0&&(Rt.update(Z.inputSource,Z.frame,l||o),Rt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function k(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",st);for(let Z=0;Z<S.length;Z++){let dt=b[Z];dt!==null&&(b[Z]=null,S[Z].disconnect(dt))}I=null,B=null,m.reset();for(let Z in g)delete g[Z];if(t.setRenderTarget(v),d=null,f=null,u=null,s=null,M=null,Bt.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(y.width,y.height,!1),L!==null){let Z=L.camera;Z.fov=L.fov,Z.zoom=L.zoom,Z.updateProjectionMatrix(),L=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Jt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,n.isPresenting===!0&&Jt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(v=t.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",k),s.addEventListener("inputsourceschange",st),_.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(y),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Rt=null,Gt=null,mt=null;_.depth&&(mt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Rt=_.stencil?hs:rs,Gt=_.stencil?rr:Li);let Dt={colorFormat:e.RGBA8,depthFormat:mt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Dt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),M=new Xn(f.textureWidth,f.textureHeight,{format:Tn,type:Jn,depthTexture:new ls(f.textureWidth,f.textureHeight,Gt,void 0,void 0,void 0,void 0,void 0,void 0,Rt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Rt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Rt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new Xn(d.framebufferWidth,d.framebufferHeight,{format:Tn,type:Jn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Bt.setContext(s),Bt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function st(Z){for(let dt=0;dt<Z.removed.length;dt++){let Rt=Z.removed[dt],Gt=b.indexOf(Rt);Gt>=0&&(b[Gt]=null,S[Gt].disconnect(Rt))}for(let dt=0;dt<Z.added.length;dt++){let Rt=Z.added[dt],Gt=b.indexOf(Rt);if(Gt===-1){for(let Dt=0;Dt<S.length;Dt++)if(Dt>=b.length){b.push(Rt),Gt=Dt;break}else if(b[Dt]===null){b[Dt]=Rt,Gt=Dt;break}if(Gt===-1)break}let mt=S[Gt];mt&&mt.connect(Rt)}}function W(Z,dt){dt===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(dt.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let dt=Z.near,Rt=Z.far;m.texture!==null&&(m.depthNear>0&&(dt=m.depthNear),m.depthFar>0&&(Rt=m.depthFar)),N.near=A.near=R.near=dt,N.far=A.far=R.far=Rt,(I!==N.near||B!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),I=N.near,B=N.far),N.layers.mask=Z.layers.mask|6,R.layers.mask=N.layers.mask&-5,A.layers.mask=N.layers.mask&-3;let Gt=Z.parent,mt=N.cameras;W(N,Gt);for(let Dt=0;Dt<mt.length;Dt++)W(mt[Dt],Gt);N.projectionMatrix.copy(R.projectionMatrix),N.projectionMatrixInverse.copy(R.projectionMatrixInverse),L===null&&Z.isPerspectiveCamera&&(L={camera:Z,fov:Z.fov,zoom:Z.zoom}),j(Z,N,Gt)};function j(Z,dt,Rt){Rt===null?Z.matrix.copy(dt.matrixWorld):(Z.matrix.copy(Rt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(dt.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(dt.projectionMatrix),Z.projectionMatrixInverse.copy(dt.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=zr*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(Z){c=Z,f!==null&&(f.fixedFoveation=Z),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(Z){return g[Z]};let J=null;function gt(Z,dt){if(h=dt.getViewerPose(l||o),p=dt,h!==null){let Rt=h.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let Gt=!1;Rt.length!==N.cameras.length&&(N.cameras.length=0,Gt=!0);for(let Vt=0;Vt<Rt.length;Vt++){let ee=Rt[Vt],ne=null;if(d!==null)ne=d.getViewport(ee);else{let Y=u.getViewSubImage(f,ee);ne=Y.viewport,Vt===0&&(t.setRenderTargetTextures(M,Y.colorTexture,Y.depthStencilTexture),t.setRenderTarget(M))}let z=C[Vt];z===void 0&&(z=new Nn,z.layers.enable(Vt),z.viewport=new Ue,C[Vt]=z),z.matrix.fromArray(ee.transform.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale),z.projectionMatrix.fromArray(ee.projectionMatrix),z.projectionMatrixInverse.copy(z.projectionMatrix).invert(),z.viewport.set(ne.x,ne.y,ne.width,ne.height),Vt===0&&(N.matrix.copy(z.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Gt===!0&&N.cameras.push(z)}let mt=s.enabledFeatures;if(mt&&mt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Vt=u.getDepthInformation(Rt[0]);Vt&&Vt.isValid&&Vt.texture&&m.init(Vt,s.renderState)}if(mt&&mt.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let Vt=0;Vt<Rt.length;Vt++){let ee=Rt[Vt].camera;if(ee){let ne=g[ee];ne||(ne=new Fo,g[ee]=ne);let z=u.getCameraImage(ee);ne.sourceTexture=z}}}}for(let Rt=0;Rt<S.length;Rt++){let Gt=b[Rt],mt=S[Rt];Gt!==null&&mt!==void 0&&mt.update(Gt,dt,l||o)}J&&J(Z,dt),dt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:dt}),p=null}let Bt=new Ep;Bt.setAnimationLoop(gt),this.setAnimationLoop=function(Z){J=Z},this.dispose=function(){}}},uM=new ue,Np=new te;Np.set(-1,0,0,0,1,0,0,0,1);pM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ji=null;El=class{constructor(t={}){let{canvas:e=Wf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Jn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=d,m=new Set([Wc,Vc,Gc]),g=new Set([Jn,Li,Qr,rr,zc,Hc]),_=new Uint32Array(4),v=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},S=null,b=null,y=[],E=[],L=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Zi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,A=!1,C=null,N=null,I=null,B=null;this._outputColorSpace=ve;let H=0,k=0,st=null,W=-1,j=null,J=new Ue,gt=new Ue,Bt=null,Z=new qt(0),dt=0,Rt=e.width,Gt=e.height,mt=1,Dt=null,Me=null,Vt=new Ue(0,0,Rt,Gt),ee=new Ue(0,0,Rt,Gt),ne=!1,z=new ws,Y=new hc,K=!1,at=!1,rt=new ue,Et=new D,nt=new Ue,wt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Pt=!1;function Lt(){return st===null?mt:1}let F=n;function Se(T,O){return e.getContext(T,O)}let ie,fe,ft,ze,Zt,Qt,P,w,V,ht,it,xt,bt,Q,tt,yt,U,et,$,Mt,pt,_t,Wt;try{let T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Yt,!1),e.addEventListener("webglcontextrestored",ae,!1),e.addEventListener("webglcontextcreationerror",Tt,!1),F===null){let O="webgl2";if(F=Se(O,T),F===null)throw Se(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ce()}catch(T){throw e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",ae,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),jt("WebGLRenderer: "+T.message),T}function ce(){ie=new T_(F),ie.init(),pt=new cM(F,ie),fe=new m_(F,ie,t,pt),ft=new oM(F,ie),fe.reversedDepthBuffer&&f&&ft.buffers.depth.setReversed(!0),N=F.createFramebuffer(),I=F.createFramebuffer(),B=F.createFramebuffer(),ze=new C_(F),Zt=new qy,Qt=new aM(F,ie,ft,Zt,fe,pt,ze),P=new w_(R),w=new Pg(F),_t=new f_(F,w),V=new A_(F,w,ze,_t),ht=new P_(F,V,w,_t,ze),et=new I_(F,fe,Qt),tt=new g_(Zt),it=new Xy(R,P,ie,fe,_t,tt),xt=new dM(R,Zt),bt=new Zy,Q=new tM(ie),U=new d_(R,P,ft,ht,p,c),yt=new rM(R,ht,fe),Wt=new fM(F,ze,fe,ft),$=new p_(F,ie,ze),Mt=new R_(F,ie,ze),ze.programs=it.programs,R.capabilities=fe,R.extensions=ie,R.properties=Zt,R.renderLists=bt,R.shadowMap=yt,R.state=ft,R.info=ze}x!==Jn&&(L=new D_(x,e.width,e.height,a,s,r));let ut=new Eu(R,F);this.xr=ut,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let T=ie.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=ie.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return mt},this.setPixelRatio=function(T){T!==void 0&&(mt=T,this.setSize(Rt,Gt,!1))},this.getSize=function(T){return T.set(Rt,Gt)},this.setSize=function(T,O,q=!0){if(ut.isPresenting){Jt("WebGLRenderer: Can't change size while VR device is presenting.");return}Rt=T,Gt=O,e.width=Math.floor(T*mt),e.height=Math.floor(O*mt),q===!0&&(e.style.width=T+"px",e.style.height=O+"px"),L!==null&&L.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(Rt*mt,Gt*mt).floor()},this.setDrawingBufferSize=function(T,O,q){Rt=T,Gt=O,mt=q,e.width=Math.floor(T*q),e.height=Math.floor(O*q),this.setViewport(0,0,T,O)},this.setEffects=function(T){if(x===Jn){jt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let O=0;O<T.length;O++)if(T[O].isOutputPass===!0){Jt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(J)},this.getViewport=function(T){return T.copy(Vt)},this.setViewport=function(T,O,q,G){T.isVector4?Vt.set(T.x,T.y,T.z,T.w):Vt.set(T,O,q,G),ft.viewport(J.copy(Vt).multiplyScalar(Lt()).round())},this.getScissor=function(T){return T.copy(ee)},this.setScissor=function(T,O,q,G){T.isVector4?ee.set(T.x,T.y,T.z,T.w):ee.set(T,O,q,G),ft.scissor(gt.copy(ee).multiplyScalar(Lt()).round())},this.getScissorTest=function(){return ne},this.setScissorTest=function(T){ft.setScissorTest(ne=T)},this.setOpaqueSort=function(T){Dt=T},this.setTransparentSort=function(T){Me=T},this.getClearColor=function(T){return T.copy(U.getClearColor())},this.setClearColor=function(){U.setClearColor(...arguments)},this.getClearAlpha=function(){return U.getClearAlpha()},this.setClearAlpha=function(){U.setClearAlpha(...arguments)},this.clear=function(T=!0,O=!0,q=!0){let G=0;if(T){let X=!1;if(st!==null){let St=st.texture.format;X=m.has(St)}if(X){let St=st.texture.type,Nt=g.has(St),vt=U.getClearColor(),Ct=U.getClearAlpha(),zt=vt.r,se=vt.g,pe=vt.b;Nt?(_[0]=zt,_[1]=se,_[2]=pe,_[3]=Ct,F.clearBufferuiv(F.COLOR,0,_)):(v[0]=zt,v[1]=se,v[2]=pe,v[3]=Ct,F.clearBufferiv(F.COLOR,0,v))}else G|=F.COLOR_BUFFER_BIT}O&&(G|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(G|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&F.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),C=T},this.dispose=function(){e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",ae,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),U.dispose(),bt.dispose(),Q.dispose(),Qt.dispose(),Zt.dispose(),P.dispose(),ht.dispose(),V.dispose(),_t.dispose(),Wt.dispose(),it.dispose(),ut.dispose(),ut.removeEventListener("sessionstart",yd),ut.removeEventListener("sessionend",Md),Gs.stop()};function Yt(T){T.preventDefault(),tu("WebGLRenderer: Context Lost."),A=!0}function ae(){tu("WebGLRenderer: Context Restored."),A=!1;let T=ze.autoReset,O=yt.enabled,q=yt.autoUpdate,G=yt.needsUpdate,X=yt.type;ce(),ze.autoReset=T,yt.enabled=O,yt.autoUpdate=q,yt.needsUpdate=G,yt.type=X}function Tt(T){jt("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ce(T){let O=T.target;O.removeEventListener("dispose",Ce),gn(O)}function gn(T){xs(T),Zt.remove(T)}function xs(T){let O=Zt.get(T).programs;O!==void 0&&(O.forEach(function(q){it.releaseProgram(q)}),T.isShaderMaterial&&it.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,q,G,X,St){O===null&&(O=wt);let Nt=X.isMesh&&X.matrixWorld.determinantAffine()<0,vt=im(T,O,q,G,X);ft.setMaterial(G,Nt);let Ct=q.index,zt=1;if(G.wireframe===!0){if(Ct=V.getWireframeAttribute(q),Ct===void 0)return;zt=2}let se=q.drawRange,pe=q.attributes.position,Ft=se.start*zt,me=(se.start+se.count)*zt;St!==null&&(Ft=Math.max(Ft,St.start*zt),me=Math.min(me,(St.start+St.count)*zt)),Ct!==null?(Ft=Math.max(Ft,0),me=Math.min(me,Ct.count)):pe!=null&&(Ft=Math.max(Ft,0),me=Math.min(me,pe.count));let nn=me-Ft;if(nn<0||nn===1/0)return;_t.setup(X,G,vt,q,Ct);let Fe,De=$;if(Ct!==null&&(Fe=w.get(Ct),De=Mt,De.setIndex(Fe)),X.isMesh)G.wireframe===!0?(ft.setLineWidth(G.wireframeLinewidth*Lt()),De.setMode(F.LINES)):De.setMode(F.TRIANGLES);else if(X.isLine){let In=G.linewidth;In===void 0&&(In=1),ft.setLineWidth(In*Lt()),X.isLineSegments?De.setMode(F.LINES):X.isLineLoop?De.setMode(F.LINE_LOOP):De.setMode(F.LINE_STRIP)}else X.isPoints?De.setMode(F.POINTS):X.isSprite&&De.setMode(F.TRIANGLES);if(X.isBatchedMesh)if(ie.get("WEBGL_multi_draw"))De.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{let In=X._multiDrawStarts,Ot=X._multiDrawCounts,Gn=X._multiDrawCount,Ee=Ct?w.get(Ct).bytesPerElement:1,Vs=Zt.get(G).currentProgram.getUniforms();for(let Pn=0;Pn<Gn;Pn++)Vs.setValue(F,"_gl_DrawID",Pn),De.render(In[Pn]/Ee,Ot[Pn])}else if(X.isInstancedMesh)De.renderInstances(Ft,nn,X.count);else if(q.isInstancedBufferGeometry){let In=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Ot=Math.min(q.instanceCount,In);De.renderInstances(Ft,nn,Ot)}else De.render(Ft,nn)};function _d(T,O,q,G){C!==null&&T.isNodeMaterial&&C.setObject(G,T),K===!0&&tt.setState(T,q,!1),T.transparent===!0&&T.side===le&&T.forceSinglePass===!1?(T.side=wn,T.needsUpdate=!0,fo(T,O,G),T.side=Ns,T.needsUpdate=!0,fo(T,O,G),T.side=le):fo(T,O,G)}this.compile=function(T,O,q=null){q===null&&(q=T),C!==null&&C.renderStart(T,O,q),b=Q.get(q),b.init(O),E.push(b),q.traverseVisible(function(X){X.isLight&&X.layers.test(O.layers)&&(b.pushLight(X),X.castShadow&&b.pushShadow(X))}),T!==q&&T.traverseVisible(function(X){X.isLight&&X.layers.test(O.layers)&&(b.pushLight(X),X.castShadow&&b.pushShadow(X))}),b.setupLights(),C!==null&&C.updateLights(b.state.lightsArray),at=this.localClippingEnabled,K=tt.init(this.clippingPlanes,at),K===!0&&tt.setGlobalState(this.clippingPlanes,O),C!==null&&yt.render(b.state.shadowsArray,q,O);let G=new Set;return T.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;let St=X.material;if(St)if(Array.isArray(St))for(let Nt=0;Nt<St.length;Nt++){let vt=St[Nt];_d(vt,q,O,X),G.add(vt)}else _d(St,q,O,X),G.add(St)}),b=E.pop(),C!==null&&C.renderEnd(),G},this.compileAsync=function(T,O,q=null){let G=this.compile(T,O,q);return new Promise(X=>{function St(){if(G.forEach(function(Nt){let Ct=Zt.get(Nt).currentProgram;(Ct===void 0||Ct.isReady())&&G.delete(Nt)}),G.size===0){X(T);return}setTimeout(St,10)}ie.get("KHR_parallel_shader_compile")!==null?St():setTimeout(St,10)})};let Xl=null;function em(T){Xl&&Xl(T)}function yd(){Gs.stop()}function Md(){Gs.start()}let Gs=new Ep;Gs.setAnimationLoop(em),typeof self<"u"&&Gs.setContext(self),this.setAnimationLoop=function(T){Xl=T,ut.setAnimationLoop(T),T===null?Gs.stop():Gs.start()},ut.addEventListener("sessionstart",yd),ut.addEventListener("sessionend",Md),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){jt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;C!==null&&C.renderStart(T,O);let q=ut.enabled===!0&&ut.isPresenting===!0,G=L!==null&&(st===null||q)&&L.begin(R,st);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),ut.enabled===!0&&ut.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(ut.cameraAutoUpdate===!0&&ut.updateCamera(O),O=ut.getCamera()),T.isScene===!0&&T.onBeforeRender(R,T,O,st),b=Q.get(T,E.length),b.init(O),b.state.textureUnits=Qt.getTextureUnits(),E.push(b),rt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?Y.setFromArrayCamera(O):z.setFromProjectionMatrix(rt,mi,O.reversedDepth),at=this.localClippingEnabled,K=tt.init(this.clippingPlanes,at),S=bt.get(T,y.length),S.init(),y.push(S),this.info.render.frame++,ut.enabled===!0&&ut.isPresenting===!0){let Nt=R.xr.getDepthSensingMesh();Nt!==null&&ql(Nt,O,-1/0,R.sortObjects)}ql(T,O,0,R.sortObjects),S.finish(),C!==null&&C.updateLights(b.state.lightsArray),R.sortObjects===!0&&S.sort(Dt,Me),Pt=ut.enabled===!1||ut.isPresenting===!1||ut.hasDepthSensing()===!1,Pt&&U.addToRenderList(S,T),this.info.autoReset===!0&&this.info.reset(),K===!0&&tt.beginShadows();let X=b.state.shadowsArray;if(yt.render(X,T,O),K===!0&&tt.endShadows(),(G&&L.hasRenderPass())===!1){let Nt=S.opaque,vt=S.transmissive;if(b.setupLights(),O.isArrayCamera){let Ct=O.cameras;if(vt.length>0)for(let zt=0,se=Ct.length;zt<se;zt++){let pe=Ct[zt];bd(Nt,vt,T,pe)}Pt&&U.render(T);for(let zt=0,se=Ct.length;zt<se;zt++){let pe=Ct[zt];vd(S,T,pe,pe.viewport)}}else vt.length>0&&bd(Nt,vt,T,O),Pt&&U.render(T),vd(S,T,O)}st!==null&&k===0&&(Qt.updateMultisampleRenderTarget(st),Qt.updateRenderTargetMipmap(st)),G&&L.end(R),T.isScene===!0&&T.onAfterRender(R,T,O),_t.resetDefaultState(),W=-1,j=null,E.pop(),E.length>0?(b=E[E.length-1],Qt.setTextureUnits(b.state.textureUnits),K===!0&&tt.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,y.pop(),y.length>0?S=y[y.length-1]:S=null,C!==null&&C.renderEnd()};function ql(T,O,q,G){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)q=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)b.pushLight(T),T.castShadow&&b.pushShadow(T);else if(T.isSprite){let Nt=O.isArrayCamera?Y:z;if(!T.frustumCulled||T.intersectsFrustum(Nt)){G&&nt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(rt);let vt=ht.update(T),Ct=T.material;Ct.visible&&S.push(T,vt,Ct,q,nt.z,null,O)}}else if(T.isMesh||T.isLine||T.isPoints){let Nt=O.isArrayCamera?Y:z;if(!T.frustumCulled||T.intersectsFrustum(Nt)){let vt=ht.update(T),Ct=T.material;if(G&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),nt.copy(T.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),nt.copy(vt.boundingSphere.center)),nt.applyMatrix4(T.matrixWorld).applyMatrix4(rt)),Array.isArray(Ct)){let zt=vt.groups;for(let se=0,pe=zt.length;se<pe;se++){let Ft=zt[se],me=Ct[Ft.materialIndex];me&&me.visible&&S.push(T,vt,me,q,nt.z,Ft,O)}}else Ct.visible&&S.push(T,vt,Ct,q,nt.z,null,O)}}}let St=T.children;for(let Nt=0,vt=St.length;Nt<vt;Nt++)ql(St[Nt],O,q,G)}function vd(T,O,q,G){let{opaque:X,transmissive:St,transparent:Nt}=T;b.setupLightsView(q),K===!0&&tt.setGlobalState(R.clippingPlanes,q),G&&ft.viewport(J.copy(G)),X.length>0&&Ta(X,O,q),St.length>0&&Ta(St,O,q),Nt.length>0&&Ta(Nt,O,q),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function bd(T,O,q,G){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[G.id]===void 0){let Ft=ie.has("EXT_color_buffer_half_float")||ie.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[G.id]=new Xn(1,1,{generateMipmaps:!0,type:Ft?ri:Jn,minFilter:He,samples:Math.max(4,fe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ge.workingColorSpace})}let St=b.state.transmissionRenderTarget[G.id],Nt=G.viewport||J;St.setSize(Nt.z*R.transmissionResolutionScale,Nt.w*R.transmissionResolutionScale);let vt=R.getRenderTarget(),Ct=R.getActiveCubeFace(),zt=R.getActiveMipmapLevel();R.setRenderTarget(St),R.getClearColor(Z),dt=R.getClearAlpha(),dt<1&&R.setClearColor(16777215,.5),R.clear(),Pt&&U.render(q);let se=R.toneMapping;R.toneMapping=Zi;let pe=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),b.setupLightsView(G),K===!0&&tt.setGlobalState(R.clippingPlanes,G),Ta(T,q,G),Qt.updateMultisampleRenderTarget(St),Qt.updateRenderTargetMipmap(St),ie.has("WEBGL_multisampled_render_to_texture")===!1){let Ft=!1;for(let me=0,nn=O.length;me<nn;me++){let Fe=O[me],{object:De,geometry:In,material:Ot,group:Gn}=Fe;if(Ot.side===le&&De.layers.test(G.layers)){let Ee=Ot.side;Ot.side=wn,Ot.needsUpdate=!0,Sd(De,q,G,In,Ot,Gn),Ot.side=Ee,Ot.needsUpdate=!0,Ft=!0}}Ft===!0&&(Qt.updateMultisampleRenderTarget(St),Qt.updateRenderTargetMipmap(St))}R.setRenderTarget(vt,Ct,zt),R.setClearColor(Z,dt),pe!==void 0&&(G.viewport=pe),R.toneMapping=se}function Ta(T,O,q){let G=O.isScene===!0?O.overrideMaterial:null;for(let X=0,St=T.length;X<St;X++){let Nt=T[X],{object:vt,geometry:Ct,group:zt}=Nt,se=Nt.material;se.allowOverride===!0&&G!==null&&(se=G),vt.layers.test(q.layers)&&Sd(vt,O,q,Ct,se,zt)}}function Sd(T,O,q,G,X,St){C!==null&&X.isNodeMaterial&&C.setObject(T,X),T.onBeforeRender(R,O,q,G,X,St),T.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),X.onBeforeRender(R,O,q,G,T,St),X.transparent===!0&&X.side===le&&X.forceSinglePass===!1?(X.side=wn,X.needsUpdate=!0,R.renderBufferDirect(q,O,G,X,T,St),X.side=Ns,X.needsUpdate=!0,R.renderBufferDirect(q,O,G,X,T,St),X.side=le):R.renderBufferDirect(q,O,G,X,T,St),T.onAfterRender(R,O,q,G,X,St)}function Ed(T){let O=0;for(let q of T)q.texture!==null&&O++;return O}function fo(T,O,q){O.isScene!==!0&&(O=wt);let G=Zt.get(T),X=b.state.lights,St=b.state.shadowsArray,Nt=X.state.version,vt=it.getParameters(T,X.state,St,O,q,b.state.lightProbeGridArray),Ct=it.getProgramCacheKey(vt),zt=G.programs;G.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?O.environment:null,G.fog=O.fog;let se=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;G.envMap=P.get(T.envMap||G.environment,se),G.envMapRotation=G.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,zt===void 0&&(T.addEventListener("dispose",Ce),zt=new Map,G.programs=zt,G.programVariants=new Map);let pe=zt.get(Ct);if(pe!==void 0){if(G.currentProgram===pe&&G.lightsStateVersion===Nt)return Td(T,vt),pe}else vt.uniforms=it.getUniforms(T),C!==null&&T.isNodeMaterial&&C.build(T,q,vt),T.onBeforeCompile(vt,R),pe=it.acquireProgram(vt,Ct),zt.set(Ct,pe),G.uniforms=vt.uniforms;let Ft=G.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ft.clippingPlanes=tt.uniform),Td(T,vt),G.needsLights=rm(T),G.lightsStateVersion=Nt,G.needsLights&&(Ft.ambientLightColor.value=X.state.ambient,Ft.lightProbe.value=X.state.probe,Ft.sunLights.value=X.state.sun,Ft.sunLightShadows.value=X.state.sunShadow,Ft.directionalLights.value=X.state.directional,Ft.directionalLightShadows.value=X.state.directionalShadow,Ft.spotLights.value=X.state.spot,Ft.spotLightShadows.value=X.state.spotShadow,Ft.rectAreaLights.value=X.state.rectArea,Ft.ltc_1.value=X.state.rectAreaLTC1,Ft.ltc_2.value=X.state.rectAreaLTC2,Ft.pointLights.value=X.state.point,Ft.pointLightShadows.value=X.state.pointShadow,Ft.hemisphereLights.value=X.state.hemi,Ft.sunShadowMatrix.value=X.state.sunShadowMatrix,Ft.sunShadowCascade.value=X.state.sunShadowCascade,Ft.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Ft.spotLightMatrix.value=X.state.spotLightMatrix,Ft.spotLightMap.value=X.state.spotLightMap,Ft.pointShadowMatrix.value=X.state.pointShadowMatrix),G.numLightProbeGrids=Ed(b.state.lightProbeGridArray),G.currentProgram=pe,G.uniformsList=null,pe}function nm(T,O,q,G,X){let St=Zt.get(T),Nt=St.currentProgram.id+","+G+","+X,vt=St.programVariants.get(Nt);return vt===void 0?(vt=fo(T,O,q),St.programVariants.set(Nt,vt)):(St.currentProgram=vt,St.uniformsList=null,St.outputColorSpace=G,St.toneMapping=X),vt}function wd(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=to.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function Td(T,O){let q=Zt.get(T);q.outputColorSpace=O.outputColorSpace,q.batching=O.batching,q.batchingColor=O.batchingColor,q.instancing=O.instancing,q.instancingColor=O.instancingColor,q.instancingMorph=O.instancingMorph,q.skinning=O.skinning,q.morphTargets=O.morphTargets,q.morphNormals=O.morphNormals,q.morphColors=O.morphColors,q.morphTargetsCount=O.morphTargetsCount,q.numClippingPlanes=O.numClippingPlanes,q.numIntersection=O.numClipIntersection,q.vertexAlphas=O.vertexAlphas,q.vertexTangents=O.vertexTangents,q.toneMapping=O.toneMapping}function im(T,O,q,G,X){O.isScene!==!0&&(O=wt),Qt.resetTextureUnits();let St=O.fog,Nt=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?O.environment:null,vt=st===null?R.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:ge.workingColorSpace,Ct=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,zt=P.get(G.envMap||Nt,Ct),se=G.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pe=!!q.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ft=!!q.morphAttributes.position,me=!!q.morphAttributes.normal,nn=!!q.morphAttributes.color,Fe=Zi;G.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(Fe=R.toneMapping);let De=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,In=De!==void 0?De.length:0,Ot=Zt.get(G),Gn=b.state.lights;if(K===!0&&(at===!0||T!==j)){let Ve=T===j&&G.id===W;tt.setState(G,T,Ve)}let Ee=!1,Vs=!1;G.version===Ot.__version?Ot.needsLights&&Ot.lightsStateVersion!==Gn.state.version||X.isBatchedMesh&&Ot.batching===!1||!X.isBatchedMesh&&Ot.batching===!0||X.isBatchedMesh&&Ot.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Ot.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Ot.instancing===!1||!X.isInstancedMesh&&Ot.instancing===!0||X.isSkinnedMesh&&Ot.skinning===!1||!X.isSkinnedMesh&&Ot.skinning===!0||X.isInstancedMesh&&Ot.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Ot.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Ot.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Ot.instancingMorph===!1&&X.morphTexture!==null||Ot.envMap!==zt||G.fog===!0&&Ot.fog!==St||Ot.numClippingPlanes!==void 0&&(Ot.numClippingPlanes!==tt.numPlanes||Ot.numIntersection!==tt.numIntersection)||Ot.vertexAlphas!==se||Ot.vertexTangents!==pe||Ot.morphTargets!==Ft||Ot.morphNormals!==me||Ot.morphColors!==nn||Ot.morphTargetsCount!==In||Ot.numLightProbeGrids!==Ed(b.state.lightProbeGridArray)?Ee=!0:(Ot.outputColorSpace!==vt||Ot.toneMapping!==Fe)&&(Vs=!0):(Ee=!0,Ot.__version=G.version);let Pn=Ot.currentProgram;(Ee===!0||Vs===!0)&&(Pn=Vs===!0?nm(G,O,X,vt,Fe):fo(G,O,X),C&&G.isNodeMaterial&&C.onUpdateProgram(G,Pn,Ot));let Aa=!1,_s=!1,Ws=!1,xe=Pn.getUniforms(),bn=Ot.uniforms;if(ft.useProgram(Pn.program)&&(Aa=!0,_s=!0,Ws=!0),G.id!==W&&(W=G.id,_s=!0),Aa||j!==T){ft.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),xe.setValue(F,"projectionMatrix",T.projectionMatrix),xe.setValue(F,"viewMatrix",T.matrixWorldInverse);let xn=xe.map.cameraPosition;xn!==void 0&&xn.setValue(F,Et.setFromMatrixPosition(T.matrixWorld)),fe.logarithmicDepthBuffer&&xe.setValue(F,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&xe.setValue(F,"isOrthographic",T.isOrthographicCamera===!0),j!==T&&(j=T,_s=!0,Ws=!0)}if(Ot.needsLights&&(Gn.state.sunShadowMap.length>0&&xe.setValue(F,"sunShadowMap",Gn.state.sunShadowMap,Qt),Gn.state.directionalShadowMap.length>0&&xe.setValue(F,"directionalShadowMap",Gn.state.directionalShadowMap,Qt),Gn.state.spotShadowMap.length>0&&xe.setValue(F,"spotShadowMap",Gn.state.spotShadowMap,Qt),Gn.state.pointShadowMap.length>0&&xe.setValue(F,"pointShadowMap",Gn.state.pointShadowMap,Qt)),X.isSkinnedMesh){xe.setOptional(F,X,"bindMatrix"),xe.setOptional(F,X,"bindMatrixInverse");let Ve=X.skeleton;Ve&&(Ve.boneTexture===null&&Ve.computeBoneTexture(),xe.setValue(F,"boneTexture",Ve.boneTexture,Qt))}X.isBatchedMesh&&(xe.setOptional(F,X,"batchingTexture"),xe.setValue(F,"batchingTexture",X._matricesTexture,Qt),xe.setOptional(F,X,"batchingIdTexture"),xe.setValue(F,"batchingIdTexture",X._indirectTexture,Qt),xe.setOptional(F,X,"batchingColorTexture"),X._colorsTexture!==null&&xe.setValue(F,"batchingColorTexture",X._colorsTexture,Qt));let Ti=q.morphAttributes;if((Ti.position!==void 0||Ti.normal!==void 0||Ti.color!==void 0)&&et.update(X,q,Pn),(_s||Ot.receiveShadow!==X.receiveShadow)&&(Ot.receiveShadow=X.receiveShadow,xe.setValue(F,"receiveShadow",X.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&O.environment!==null&&(bn.envMapIntensity.value=O.environmentIntensity),bn.dfgLUT!==void 0&&(bn.dfgLUT.value=mM()),_s){if(xe.setValue(F,"toneMappingExposure",R.toneMappingExposure),Ot.needsLights&&sm(bn,Ws),St&&G.fog===!0&&xt.refreshFogUniforms(bn,St),xt.refreshMaterialUniforms(bn,G,mt,Gt,b.state.transmissionRenderTarget[T.id]),Ot.needsLights&&Ot.numLightProbeGrids>0){let Ve=M,xn=0;for(let ji of b.state.lightProbeGridArray)ji.texture!==null&&(Ve.textures[xn]=ji.texture,Ve.min[xn]=ji.boundingBox.min,Ve.max[xn]=ji.boundingBox.max,Ve.resolution[xn]=ji.resolution,xn++);for(let ji in Ve)Ve[ji].length=xn;bn.probesSH.value=Ve.textures,bn.probesMin.value=Ve.min,bn.probesMax.value=Ve.max,bn.probesResolution.value=Ve.resolution}to.upload(F,wd(Ot),bn,Qt)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(to.upload(F,wd(Ot),bn,Qt),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&xe.setValue(F,"center",X.center),xe.setValue(F,"modelViewMatrix",X.modelViewMatrix),xe.setValue(F,"normalMatrix",X.normalMatrix),xe.setValue(F,"modelMatrix",X.matrixWorld),G.uniformsGroups!==void 0){let Ve=G.uniformsGroups;for(let xn=0,ji=Ve.length;xn<ji;xn++){let Rd=Ve[xn];Wt.update(Rd,Pn),Wt.bind(Rd,Pn)}}return Pn}function sm(T,O){T.ambientLightColor.needsUpdate=O,T.lightProbe.needsUpdate=O,T.sunLights.needsUpdate=O,T.sunLightShadows.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function rm(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return st},this.setRenderTargetTextures=function(T,O,q){let G=Zt.get(T);G.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),Zt.get(T.texture).__webglTexture=O,Zt.get(T.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:q,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,O){let q=Zt.get(T);q.__webglFramebuffer=O,q.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,q=0){st=T,H=O,k=q;let G=null,X=!1,St=!1;if(T){let vt=Zt.get(T);if(vt.__useDefaultFramebuffer!==void 0){ft.bindFramebuffer(F.FRAMEBUFFER,vt.__webglFramebuffer),J.copy(T.viewport),gt.copy(T.scissor),Bt=T.scissorTest,ft.viewport(J),ft.scissor(gt),ft.setScissorTest(Bt),W=-1;return}else if(vt.__webglFramebuffer===void 0)Qt.setupRenderTarget(T);else if(vt.__hasExternalTextures)Qt.rebindTextures(T,Zt.get(T.texture).__webglTexture,Zt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let se=T.depthTexture;if(vt.__boundDepthTexture!==se){if(se!==null&&Zt.has(se)&&(T.width!==se.image.width||T.height!==se.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Qt.setupDepthRenderbuffer(T)}}let Ct=T.texture;(Ct.isData3DTexture||Ct.isDataArrayTexture||Ct.isCompressedArrayTexture)&&(St=!0);let zt=Zt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(zt[O])?G=zt[O][q]:G=zt[O],X=!0):T.samples>0&&Qt.useMultisampledRTT(T)===!1?G=Zt.get(T).__webglMultisampledFramebuffer:Array.isArray(zt)?G=zt[q]:G=zt,J.copy(T.viewport),gt.copy(T.scissor),Bt=T.scissorTest}else J.copy(Vt).multiplyScalar(mt).floor(),gt.copy(ee).multiplyScalar(mt).floor(),Bt=ne;if(q!==0&&(G=N),ft.bindFramebuffer(F.FRAMEBUFFER,G)&&ft.drawBuffers(T,G),ft.viewport(J),ft.scissor(gt),ft.setScissorTest(Bt),X){let vt=Zt.get(T.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+O,vt.__webglTexture,q)}else if(St){let vt=O;for(let Ct=0;Ct<T.textures.length;Ct++){let zt=Zt.get(T.textures[Ct]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Ct,zt.__webglTexture,q,vt)}}else if(T!==null&&q!==0){let vt=Zt.get(T.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,vt.__webglTexture,q)}W=-1};function Ad(T){let O=Zt.get(T);return(O.__readFormat!==T.format||O.__readType!==T.type)&&(O.__readFormat=T.format,O.__readType=T.type,O.__formatReadable=fe.textureFormatReadable(T.format),O.__typeReadable=fe.textureTypeReadable(T.type)),O}this.readRenderTargetPixels=function(T,O,q,G,X,St,Nt,vt=0){if(!(T&&T.isWebGLRenderTarget)){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Zt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Nt!==void 0&&(Ct=Ct[Nt],Array.isArray(Ct)&&(Ct=Ct[0])),Ct){ft.bindFramebuffer(F.FRAMEBUFFER,Ct);try{let zt=T.textures[vt],se=zt.format,pe=zt.type;T.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+vt);let Ft=Ad(zt);if(Ft.__formatReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ft.__typeReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-G&&q>=0&&q<=T.height-X&&F.readPixels(O,q,G,X,pt.convert(se),pt.convert(pe),St)}finally{let zt=st!==null?Zt.get(st).__webglFramebuffer:null;ft.bindFramebuffer(F.FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(T,O,q,G,X,St,Nt,vt=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=Zt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Nt!==void 0&&(Ct=Ct[Nt],Array.isArray(Ct)&&(Ct=Ct[0])),Ct)if(O>=0&&O<=T.width-G&&q>=0&&q<=T.height-X){ft.bindFramebuffer(F.FRAMEBUFFER,Ct);let zt=T.textures[vt],se=zt.format,pe=zt.type;T.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+vt);let Ft=Ad(zt);if(Ft.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ft.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let me=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,me),F.bufferData(F.PIXEL_PACK_BUFFER,St.byteLength,F.STREAM_READ),F.readPixels(O,q,G,X,pt.convert(se),pt.convert(pe),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let nn=st!==null?Zt.get(st).__webglFramebuffer:null;ft.bindFramebuffer(F.FRAMEBUFFER,nn);let Fe=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await qf(F,Fe,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,me),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,St),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(me),F.deleteSync(Fe),St}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,O=null,q=0){let G=Math.pow(2,-q),X=Math.floor(T.image.width*G),St=Math.floor(T.image.height*G),Nt=O!==null?O.x:0,vt=O!==null?O.y:0;Qt.setTexture2D(T,0),F.copyTexSubImage2D(F.TEXTURE_2D,q,0,0,Nt,vt,X,St),ft.unbindTexture()},this.copyTextureToTexture=function(T,O,q=null,G=null,X=0,St=0){let Nt,vt,Ct,zt,se,pe,Ft,me,nn,Fe=T.isCompressedTexture?T.mipmaps[St]:T.image;if(q!==null)Nt=q.max.x-q.min.x,vt=q.max.y-q.min.y,Ct=q.isBox3?q.max.z-q.min.z:1,zt=q.min.x,se=q.min.y,pe=q.isBox3?q.min.z:0;else{let xe=Math.pow(2,-X);Nt=Math.floor(Fe.width*xe),vt=Math.floor(Fe.height*xe),T.isDataArrayTexture?Ct=Fe.depth:T.isData3DTexture?Ct=Math.floor(Fe.depth*xe):Ct=1,zt=0,se=0,pe=0}G!==null?(Ft=G.x,me=G.y,nn=G.z):(Ft=0,me=0,nn=0);let De=pt.convert(O.format),In=pt.convert(O.type),Ot;O.isData3DTexture?(Qt.setTexture3D(O,0),Ot=F.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Qt.setTexture2DArray(O,0),Ot=F.TEXTURE_2D_ARRAY):(Qt.setTexture2D(O,0),Ot=F.TEXTURE_2D),ft.activeTexture(F.TEXTURE0),ft.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,O.flipY),ft.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ft.pixelStorei(F.UNPACK_ALIGNMENT,O.unpackAlignment);let Gn=ft.getParameter(F.UNPACK_ROW_LENGTH),Ee=ft.getParameter(F.UNPACK_IMAGE_HEIGHT),Vs=ft.getParameter(F.UNPACK_SKIP_PIXELS),Pn=ft.getParameter(F.UNPACK_SKIP_ROWS),Aa=ft.getParameter(F.UNPACK_SKIP_IMAGES);ft.pixelStorei(F.UNPACK_ROW_LENGTH,Fe.width),ft.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Fe.height),ft.pixelStorei(F.UNPACK_SKIP_PIXELS,zt),ft.pixelStorei(F.UNPACK_SKIP_ROWS,se),ft.pixelStorei(F.UNPACK_SKIP_IMAGES,pe);let _s=T.isDataArrayTexture||T.isData3DTexture,Ws=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let xe=Zt.get(T),bn=Zt.get(O),Ti=Zt.get(xe.__renderTarget),Ve=Zt.get(bn.__renderTarget);ft.bindFramebuffer(F.READ_FRAMEBUFFER,Ti.__webglFramebuffer),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,Ve.__webglFramebuffer);for(let xn=0;xn<Ct;xn++)_s&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Zt.get(T).__webglTexture,X,pe+xn),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Zt.get(O).__webglTexture,St,nn+xn)),F.blitFramebuffer(zt,se,zt+Nt,se+vt,Ft,me,Ft+Nt,me+vt,F.DEPTH_BUFFER_BIT,F.NEAREST);ft.bindFramebuffer(F.READ_FRAMEBUFFER,null),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(X!==0||T.isRenderTargetTexture||Zt.has(T)){let xe=Zt.get(T),bn=Zt.get(O);ft.bindFramebuffer(F.READ_FRAMEBUFFER,I),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let Ti=0;Ti<Ct;Ti++)_s?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,xe.__webglTexture,X,pe+Ti):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,xe.__webglTexture,X),Ws?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,bn.__webglTexture,St,nn+Ti):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,bn.__webglTexture,St),X!==0?F.blitFramebuffer(zt,se,zt+Nt,se+vt,Ft,me,Ft+Nt,me+vt,F.COLOR_BUFFER_BIT,F.NEAREST):Ws?F.copyTexSubImage3D(Ot,St,Ft,me,nn+Ti,zt,se,Nt,vt):F.copyTexSubImage2D(Ot,St,Ft,me,zt,se,Nt,vt);ft.bindFramebuffer(F.READ_FRAMEBUFFER,null),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Ws?T.isDataTexture||T.isData3DTexture?F.texSubImage3D(Ot,St,Ft,me,nn,Nt,vt,Ct,De,In,Fe.data):O.isCompressedArrayTexture?F.compressedTexSubImage3D(Ot,St,Ft,me,nn,Nt,vt,Ct,De,Fe.data):F.texSubImage3D(Ot,St,Ft,me,nn,Nt,vt,Ct,De,In,Fe):T.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,St,Ft,me,Nt,vt,De,In,Fe.data):T.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,St,Ft,me,Fe.width,Fe.height,De,Fe.data):F.texSubImage2D(F.TEXTURE_2D,St,Ft,me,Nt,vt,De,In,Fe);ft.pixelStorei(F.UNPACK_ROW_LENGTH,Gn),ft.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Ee),ft.pixelStorei(F.UNPACK_SKIP_PIXELS,Vs),ft.pixelStorei(F.UNPACK_SKIP_ROWS,Pn),ft.pixelStorei(F.UNPACK_SKIP_IMAGES,Aa),St===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&F.generateMipmap(Ot),ft.unbindTexture()},this.initRenderTarget=function(T){Zt.get(T).__webglFramebuffer===void 0&&Qt.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Qt.setTextureCube(T,0):T.isData3DTexture?Qt.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Qt.setTexture2DArray(T,0):Qt.setTexture2D(T,0),ft.unbindTexture()},this.resetState=function(){H=0,k=0,st=null,ft.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ge._getDrawingBufferColorSpace(t),e.unpackColorSpace=ge._getUnpackColorSpace()}}});var $0={};am($0,{GLTFExporter:()=>_r});function gs(i,t){return i.length===t.length&&i.every(function(e,n){return e===t[n]})}function Eb(i){return new TextEncoder().encode(i).buffer}function wb(i){return gs(i.elements,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}function Tb(i,t,e){let n={min:new Array(i.itemSize).fill(Number.POSITIVE_INFINITY),max:new Array(i.itemSize).fill(Number.NEGATIVE_INFINITY)};for(let s=t;s<t+e;s++)for(let r=0;r<i.itemSize;r++){let o;i.itemSize>4?o=i.array[s*i.itemSize+r]:(r===0?o=i.getX(s):r===1?o=i.getY(s):r===2?o=i.getZ(s):r===3&&(o=i.getW(s)),i.normalized===!0&&(o=Ht.normalize(o,i.array))),n.min[r]=Math.min(n.min[r],o),n.max[r]=Math.max(n.max[r],o)}return n}function K0(i){return Math.ceil(i/4)*4}function Qu(i,t=0){let e=K0(i.byteLength);if(e!==i.byteLength){let n=new Uint8Array(e);if(n.set(new Uint8Array(i)),t!==0)for(let s=i.byteLength;s<e;s++)n[s]=t;return n.buffer}return i}function td(){return typeof document>"u"&&typeof OffscreenCanvas<"u"?new OffscreenCanvas(1,1):document.createElement("canvas")}function Ab(i,t){if(typeof OffscreenCanvas<"u"&&i instanceof OffscreenCanvas){let e;return t==="image/jpeg"?e=.92:t==="image/webp"&&(e=.8),i.convertToBlob({type:t,quality:e})}else return new Promise(e=>i.toBlob(e,t))}var q0,_r,de,ju,di,Y0,yb,Z0,Mb,vb,J0,bb,Sb,ed,nd,id,sd,rd,od,ad,cd,ld,hd,ud,dd,fd,pd,md,j0=Yl(()=>{dn();q0={POSITION:["byte","byte normalized","unsigned byte","unsigned byte normalized","short","short normalized","unsigned short","unsigned short normalized"],NORMAL:["byte normalized","short normalized"],TANGENT:["byte normalized","short normalized"],TEXCOORD:["byte","byte normalized","unsigned byte","short","short normalized","unsigned short"]},_r=class{constructor(){this.textureUtils=null,this.pluginCallbacks=[],this.register(function(t){return new nd(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new cd(t)}),this.register(function(t){return new ld(t)}),this.register(function(t){return new hd(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new od(t)}),this.register(function(t){return new ud(t)}),this.register(function(t){return new dd(t)}),this.register(function(t){return new fd(t)}),this.register(function(t){return new pd(t)}),this.register(function(t){return new md(t)})}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}setTextureUtils(t){return this.textureUtils=t,this}parse(t,e,n,s){let r=new ed,o=[];for(let a=0,c=this.pluginCallbacks.length;a<c;a++)o.push(this.pluginCallbacks[a](r));r.setPlugins(o),r.setTextureUtils(this.textureUtils),r.writeAsync(t,e,s).catch(n)}parseAsync(t,e){let n=this;return new Promise(function(s,r){n.parse(t,s,r,e)})}},de={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,BYTE:5120,UNSIGNED_BYTE:5121,SHORT:5122,UNSIGNED_SHORT:5123,INT:5124,UNSIGNED_INT:5125,FLOAT:5126,ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,NEAREST:9728,LINEAR:9729,NEAREST_MIPMAP_NEAREST:9984,LINEAR_MIPMAP_NEAREST:9985,NEAREST_MIPMAP_LINEAR:9986,LINEAR_MIPMAP_LINEAR:9987,CLAMP_TO_EDGE:33071,MIRRORED_REPEAT:33648,REPEAT:10497},ju="KHR_mesh_quantization",di={};di[rn]=de.NEAREST;di[Oc]=de.NEAREST_MIPMAP_NEAREST;di[sr]=de.NEAREST_MIPMAP_LINEAR;di[Re]=de.LINEAR;di[jr]=de.LINEAR_MIPMAP_NEAREST;di[He]=de.LINEAR_MIPMAP_LINEAR;di[pi]=de.CLAMP_TO_EDGE;di[ln]=de.REPEAT;di[Ur]=de.MIRRORED_REPEAT;Y0={scale:"scale",position:"translation",quaternion:"rotation",morphTargetInfluences:"weights"},yb=new qt,Z0=12,Mb=1179937895,vb=2,J0=8,bb=1313821514,Sb=5130562;ed=class{constructor(){this.plugins=[],this.options={},this.pending=[],this.buffers=[],this.byteOffset=0,this.buffers=[],this.nodeMap=new Map,this.skins=[],this.extensionsUsed={},this.extensionsRequired={},this.uids=new Map,this.uid=0,this.json={asset:{version:"2.0",generator:"THREE.GLTFExporter r187"}},this.cache={meshes:new Map,attributes:new Map,attributesNormalized:new Map,materials:new Map,textures:new Map,images:new Map,normalMaps:new Map},this.textureUtils=null}setPlugins(t){this.plugins=t}setTextureUtils(t){this.textureUtils=t}async writeAsync(t,e,n={}){this.options=Object.assign({binary:!1,trs:!1,onlyVisible:!0,maxTextureSize:1/0,animations:[],includeCustomExtensions:!1,copyright:null},n),this.options.animations.length>0&&(this.options.trs=!0),await this.processInputAsync(t),await Promise.all(this.pending);let s=this,r=s.buffers,o=s.json;n=s.options;let a=s.extensionsUsed,c=s.extensionsRequired,l=new Blob(r,{type:"application/octet-stream"}),h=Object.keys(a),u=Object.keys(c);if(h.length>0&&(o.extensionsUsed=h),u.length>0&&(o.extensionsRequired=u),o.buffers&&o.buffers.length>0&&(o.buffers[0].byteLength=l.size),n.copyright&&(o.asset.copyright=n.copyright),n.binary===!0){let f=new FileReader;f.readAsArrayBuffer(l),f.onloadend=function(){let d=Qu(f.result),p=new DataView(new ArrayBuffer(J0));p.setUint32(0,d.byteLength,!0),p.setUint32(4,Sb,!0);let x=Qu(Eb(JSON.stringify(o)),32),m=new DataView(new ArrayBuffer(J0));m.setUint32(0,x.byteLength,!0),m.setUint32(4,bb,!0);let g=new ArrayBuffer(Z0),_=new DataView(g);_.setUint32(0,Mb,!0),_.setUint32(4,vb,!0);let v=Z0+m.byteLength+x.byteLength+p.byteLength+d.byteLength;_.setUint32(8,v,!0);let M=new Blob([g,m,x,p,d],{type:"application/octet-stream"}),S=new FileReader;S.readAsArrayBuffer(M),S.onloadend=function(){e(S.result)}}}else if(o.buffers&&o.buffers.length>0){let f=new FileReader;f.readAsDataURL(l),f.onloadend=function(){let d=f.result;o.buffers[0].uri=d,e(o)}}else e(o)}serializeUserData(t,e){if(Object.keys(t.userData).length===0)return;let n=this.options,s=this.extensionsUsed;try{let r=JSON.parse(JSON.stringify(t.userData));if(n.includeCustomExtensions&&r.gltfExtensions){e.extensions===void 0&&(e.extensions={});for(let o in r.gltfExtensions)e.extensions[o]=r.gltfExtensions[o],s[o]=!0;delete r.gltfExtensions}Object.keys(r).length>0&&(e.extras=r)}catch(r){console.warn("THREE.GLTFExporter: userData of '"+t.name+"' won't be serialized because of JSON.stringify error - "+r.message)}}getUID(t,e=!1){if(this.uids.has(t)===!1){let s=new Map;s.set(!0,this.uid++),s.set(!1,this.uid++),this.uids.set(t,s)}return this.uids.get(t).get(e)}isNormalizedNormalAttribute(t){if(this.cache.attributesNormalized.has(t))return!1;let n=new D;for(let s=0,r=t.count;s<r;s++)if(Math.abs(n.fromBufferAttribute(t,s).length()-1)>5e-4)return!1;return!0}createNormalizedNormalAttribute(t){let e=this.cache;if(e.attributesNormalized.has(t))return e.attributesNormalized.get(t);let n=t.clone(),s=new D;for(let r=0,o=n.count;r<o;r++)s.fromBufferAttribute(n,r),s.x===0&&s.y===0&&s.z===0?s.setX(1):s.normalize(),n.setXYZ(r,s.x,s.y,s.z);return e.attributesNormalized.set(t,n),n}applyTextureTransform(t,e){let n=!1,s={};(e.offset.x!==0||e.offset.y!==0)&&(s.offset=e.offset.toArray(),n=!0),e.rotation!==0&&(s.rotation=e.rotation,n=!0),(e.repeat.x!==1||e.repeat.y!==1)&&(s.scale=e.repeat.toArray(),n=!0),n&&(t.extensions=t.extensions||{},t.extensions.KHR_texture_transform=s,this.extensionsUsed.KHR_texture_transform=!0)}async buildMetalRoughTextureAsync(t,e){if(t===e)return t;function n(d){return d.colorSpace===ve?function(x){return x<.04045?x*.0773993808:Math.pow(x*.9478672986+.0521327014,2.4)}:function(x){return x}}t instanceof As&&(t=await this.decompressTextureAsync(t)),e instanceof As&&(e=await this.decompressTextureAsync(e));let s=t?t.image:null,r=e?e.image:null,o=Math.max(s?s.width:0,r?r.width:0),a=Math.max(s?s.height:0,r?r.height:0),c=td();c.width=o,c.height=a;let l=c.getContext("2d",{willReadFrequently:!0});l.fillStyle="#00ffff",l.fillRect(0,0,o,a);let h=l.getImageData(0,0,o,a);if(s){l.drawImage(s,0,0,o,a);let d=n(t),p=l.getImageData(0,0,o,a).data;for(let x=2;x<p.length;x+=4)h.data[x]=d(p[x]/256)*256}if(r){l.drawImage(r,0,0,o,a);let d=n(e),p=l.getImageData(0,0,o,a).data;for(let x=1;x<p.length;x+=4)h.data[x]=d(p[x]/256)*256}l.putImageData(h,0,0);let f=(t||e).clone();return f.source=new os(c),f.colorSpace=oi,f.channel=(t||e).channel,t&&e&&t.channel!==e.channel&&console.warn("THREE.GLTFExporter: UV channels for metalnessMap and roughnessMap textures must match."),console.warn("THREE.GLTFExporter: Merged metalnessMap and roughnessMap textures."),f}async buildNormalMapTextureAsync(t,e,n){t instanceof As&&(t=await this.decompressTextureAsync(t));let s=t.image,r=td();r.width=s.width,r.height=s.height;let o=r.getContext("2d",{willReadFrequently:!0});o.drawImage(s,0,0,r.width,r.height);let a=o.getImageData(0,0,r.width,r.height),c=a.data;for(let h=0;h<c.length;h+=4)e&&(c[h+0]=255-c[h+0]),n&&(c[h+1]=255-c[h+1]);o.putImageData(a,0,0);let l=t.clone();return l.source=new os(r),l}async decompressTextureAsync(t,e=1/0){if(this.textureUtils===null)throw new Error("THREE.GLTFExporter: setTextureUtils() must be called to process compressed textures.");return await this.textureUtils.decompress(t,e)}processBuffer(t){let e=this.json,n=this.buffers;return e.buffers||(e.buffers=[{byteLength:0}]),n.push(t),0}processBufferView(t,e,n,s,r){let o=this.json;o.bufferViews||(o.bufferViews=[]);let a;switch(e){case de.BYTE:case de.UNSIGNED_BYTE:a=1;break;case de.SHORT:case de.UNSIGNED_SHORT:a=2;break;default:a=4}let c=t.itemSize*a;r===de.ARRAY_BUFFER&&(c=Math.ceil(c/4)*4);let l=K0(s*c),h=new DataView(new ArrayBuffer(l)),u=0;for(let p=n;p<n+s;p++){for(let x=0;x<t.itemSize;x++){let m;t.itemSize>4?m=t.array[p*t.itemSize+x]:(x===0?m=t.getX(p):x===1?m=t.getY(p):x===2?m=t.getZ(p):x===3&&(m=t.getW(p)),t.normalized===!0&&(m=Ht.normalize(m,t.array))),e===de.FLOAT?h.setFloat32(u,m,!0):e===de.INT?h.setInt32(u,m,!0):e===de.UNSIGNED_INT?h.setUint32(u,m,!0):e===de.SHORT?h.setInt16(u,m,!0):e===de.UNSIGNED_SHORT?h.setUint16(u,m,!0):e===de.BYTE?h.setInt8(u,m):e===de.UNSIGNED_BYTE&&h.setUint8(u,m),u+=a}u%c!==0&&(u+=c-u%c)}let f={buffer:this.processBuffer(h.buffer),byteOffset:this.byteOffset,byteLength:l};return r!==void 0&&(f.target=r),r===de.ARRAY_BUFFER&&(f.byteStride=c),this.byteOffset+=l,o.bufferViews.push(f),{id:o.bufferViews.length-1,byteLength:0}}processBufferViewImage(t){let e=this,n=e.json;return n.bufferViews||(n.bufferViews=[]),new Promise(function(s){let r=new FileReader;r.readAsArrayBuffer(t),r.onloadend=function(){let o=Qu(r.result),a={buffer:e.processBuffer(o),byteOffset:e.byteOffset,byteLength:o.byteLength};e.byteOffset+=o.byteLength,s(n.bufferViews.push(a)-1)}})}processAccessor(t,e,n,s){let r=this.json,o={1:"SCALAR",2:"VEC2",3:"VEC3",4:"VEC4",9:"MAT3",16:"MAT4"},a;if(t.array.constructor===Float32Array)a=de.FLOAT;else if(t.array.constructor===Int32Array)a=de.INT;else if(t.array.constructor===Uint32Array)a=de.UNSIGNED_INT;else if(t.array.constructor===Int16Array)a=de.SHORT;else if(t.array.constructor===Uint16Array)a=de.UNSIGNED_SHORT;else if(t.array.constructor===Int8Array)a=de.BYTE;else if(t.array.constructor===Uint8Array)a=de.UNSIGNED_BYTE;else throw new Error("THREE.GLTFExporter: Unsupported bufferAttribute component type: "+t.array.constructor.name);if(n===void 0&&(n=0),(s===void 0||s===1/0)&&(s=t.count),s===0)return null;let c=Tb(t,n,s),l;e!==void 0&&(l=t===e.index?de.ELEMENT_ARRAY_BUFFER:de.ARRAY_BUFFER);let h=this.processBufferView(t,a,n,s,l),u={bufferView:h.id,byteOffset:h.byteOffset,componentType:a,count:s,max:c.max,min:c.min,type:o[t.itemSize]};return t.normalized===!0&&(u.normalized=!0),r.accessors||(r.accessors=[]),r.accessors.push(u)-1}processImage(t,e,n,s="image/png"){if(t!==null){let r=this,o=r.cache,a=r.json,c=r.options,l=r.pending;o.images.has(t)||o.images.set(t,{});let h=o.images.get(t),u=s+":flipY/"+n.toString();if(h[u]!==void 0)return h[u];a.images||(a.images=[]);let f={mimeType:s},d=td();d.width=Math.min(t.width,c.maxTextureSize),d.height=Math.min(t.height,c.maxTextureSize);let p=d.getContext("2d",{willReadFrequently:!0});if(n===!0&&(p.translate(0,d.height),p.scale(1,-1)),t.data!==void 0){e!==Tn&&console.error("GLTFExporter: Only RGBAFormat is supported.",e),(t.width>c.maxTextureSize||t.height>c.maxTextureSize)&&console.warn("GLTFExporter: Image size is bigger than maxTextureSize",t);let m=new Uint8ClampedArray(t.height*t.width*4);for(let g=0;g<m.length;g+=4)m[g+0]=t.data[g+0],m[g+1]=t.data[g+1],m[g+2]=t.data[g+2],m[g+3]=t.data[g+3];p.putImageData(new ImageData(m,t.width,t.height),0,0)}else if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap||typeof OffscreenCanvas<"u"&&t instanceof OffscreenCanvas)p.drawImage(t,0,0,d.width,d.height);else throw new Error("THREE.GLTFExporter: Invalid image type. Use HTMLImageElement, HTMLCanvasElement, ImageBitmap or OffscreenCanvas.");c.binary===!0?l.push(Ab(d,s).then(m=>r.processBufferViewImage(m)).then(m=>{f.bufferView=m})):f.uri=Hr.getDataURL(d,s);let x=a.images.push(f)-1;return h[u]=x,x}else throw new Error("THREE.GLTFExporter: No valid image data found. Unable to process texture.")}processSampler(t){let e=this.json;e.samplers||(e.samplers=[]);let n={magFilter:di[t.magFilter],minFilter:di[t.minFilter],wrapS:di[t.wrapS],wrapT:di[t.wrapT]};return e.samplers.push(n)-1}async processTextureAsync(t){let n=this.options,s=this.cache,r=this.json;if(s.textures.has(t))return s.textures.get(t);r.textures||(r.textures=[]),t instanceof As&&(t=await this.decompressTextureAsync(t,n.maxTextureSize));let o=t.userData.mimeType,a=this.processImage(t.image,t.format,t.flipY,o),c={sampler:this.processSampler(t)};o==="image/webp"?(c.extensions=c.extensions||{},c.extensions.EXT_texture_webp={source:a},this.extensionsUsed.EXT_texture_webp=!0,this.extensionsRequired.EXT_texture_webp=!0):c.source=a,t.name&&(c.name=t.name),await this._invokeAllAsync(async function(h){h.writeTexture&&await h.writeTexture(t,c)});let l=r.textures.push(c)-1;return s.textures.set(t,l),l}async processMaterialAsync(t,e){let n=this.cache,s=this.json,r=e!==void 0&&e.hasAttribute("tangent"),o=t.normalMap?t.uuid+":"+r:t.uuid;if(n.materials.has(o))return n.materials.get(o);if(t.isShaderMaterial)return console.warn("GLTFExporter: THREE.ShaderMaterial not supported."),null;s.materials||(s.materials=[]);let a={pbrMetallicRoughness:{}};t.isMeshStandardMaterial!==!0&&t.isMeshBasicMaterial!==!0&&console.warn("GLTFExporter: Use MeshStandardMaterial or MeshBasicMaterial for best results.");let c=t.color.toArray().concat([t.opacity]);if(gs(c,[1,1,1,1])||(a.pbrMetallicRoughness.baseColorFactor=c),t.isMeshStandardMaterial?(a.pbrMetallicRoughness.metallicFactor=t.metalness,a.pbrMetallicRoughness.roughnessFactor=t.roughness):(a.pbrMetallicRoughness.metallicFactor=0,a.pbrMetallicRoughness.roughnessFactor=1),t.metalnessMap||t.roughnessMap){let h=await this.buildMetalRoughTextureAsync(t.metalnessMap,t.roughnessMap),u={index:await this.processTextureAsync(h),texCoord:h.channel};this.applyTextureTransform(u,h),a.pbrMetallicRoughness.metallicRoughnessTexture=u}if(t.map){let h={index:await this.processTextureAsync(t.map),texCoord:t.map.channel};this.applyTextureTransform(h,t.map),a.pbrMetallicRoughness.baseColorTexture=h}if(t.emissive){let h=t.emissive;if(Math.max(h.r,h.g,h.b)>0&&(a.emissiveFactor=t.emissive.toArray()),t.emissiveMap){let f={index:await this.processTextureAsync(t.emissiveMap),texCoord:t.emissiveMap.channel};this.applyTextureTransform(f,t.emissiveMap),a.emissiveTexture=f}}if(t.normalMap){let h=t.normalScale,u=h.x<0,f=r?h.y<0:h.y>0,d=t.normalMap;if(u||f){n.normalMaps.has(t.normalMap)===!1&&n.normalMaps.set(t.normalMap,{});let x=n.normalMaps.get(t.normalMap),m=`${u}:${f}`;x[m]===void 0&&(x[m]=await this.buildNormalMapTextureAsync(t.normalMap,u,f)),d=x[m]}let p={index:await this.processTextureAsync(d),texCoord:t.normalMap.channel};Math.abs(h.x)!==1&&(p.scale=Math.abs(h.x)),this.applyTextureTransform(p,t.normalMap),a.normalTexture=p}if(t.aoMap){let h={index:await this.processTextureAsync(t.aoMap),texCoord:t.aoMap.channel};t.aoMapIntensity!==1&&(h.strength=t.aoMapIntensity),this.applyTextureTransform(h,t.aoMap),a.occlusionTexture=h}t.transparent?a.alphaMode="BLEND":t.alphaTest>0&&(a.alphaMode="MASK",a.alphaCutoff=t.alphaTest),t.side===le&&(a.doubleSided=!0),t.name!==""&&(a.name=t.name),this.serializeUserData(t,a),await this._invokeAllAsync(async function(h){h.writeMaterialAsync&&await h.writeMaterialAsync(t,a)});let l=s.materials.push(a)-1;return n.materials.set(o,l),l}async processMeshAsync(t){let e=this.cache,n=this.json,s=[t.geometry.uuid];if(Array.isArray(t.material))for(let M=0,S=t.material.length;M<S;M++)s.push(t.material[M].uuid);else s.push(t.material.uuid);let r=s.join(":");if(e.meshes.has(r))return e.meshes.get(r);let o=t.geometry,a;t.isLineSegments?a=de.LINES:t.isLineLoop?a=de.LINE_LOOP:t.isLine?a=de.LINE_STRIP:t.isPoints?a=de.POINTS:a=t.material.wireframe?de.LINES:de.TRIANGLES;let c={},l={},h=[],u=[],f={uv:"TEXCOORD_0",uv1:"TEXCOORD_1",uv2:"TEXCOORD_2",uv3:"TEXCOORD_3",color:"COLOR_0",skinWeight:"WEIGHTS_0",skinIndex:"JOINTS_0"},d=o.getAttribute("normal");d!==void 0&&!this.isNormalizedNormalAttribute(d)&&(console.warn("THREE.GLTFExporter: Creating normalized normal attribute from the non-normalized one."),o.setAttribute("normal",this.createNormalizedNormalAttribute(d)));let p=null;for(let M in o.attributes){if(M.slice(0,5)==="morph")continue;let S=o.attributes[M];if(M=f[M]||M.toUpperCase(),!/^(POSITION|NORMAL|TANGENT|TEXCOORD_\d+|COLOR_\d+|JOINTS_\d+|WEIGHTS_\d+)$/.test(M)&&!M.startsWith("_")&&(M="_"+M),e.attributes.has(this.getUID(S))){l[M]=e.attributes.get(this.getUID(S));continue}p=null;let y=S.array;M==="JOINTS_0"&&!(y instanceof Uint16Array)&&!(y instanceof Uint8Array)?(console.warn('GLTFExporter: Attribute "skinIndex" converted to type UNSIGNED_SHORT.'),p=_r.Utils.toTypedBufferAttribute(S,Uint16Array)):(y instanceof Uint32Array||y instanceof Int32Array)&&!M.startsWith("_")&&(console.warn(`GLTFExporter: Attribute "${M}" converted to type FLOAT.`),p=_r.Utils.toTypedBufferAttribute(S,Float32Array));let E=this.processAccessor(p||S,o);E!==null&&(M.startsWith("_")||this.detectMeshQuantization(M,S),l[M]=E,e.attributes.set(this.getUID(S),E))}if(d!==void 0&&o.setAttribute("normal",d),Object.keys(l).length===0)return null;if(t.morphTargetInfluences!==void 0&&t.morphTargetInfluences.length>0){let M=[],S=[],b={};if(t.morphTargetDictionary!==void 0)for(let y in t.morphTargetDictionary)b[t.morphTargetDictionary[y]]=y;for(let y=0;y<t.morphTargetInfluences.length;++y){let E={},L=!1;for(let R in o.morphAttributes){if(R!=="position"&&R!=="normal"){L||(console.warn("GLTFExporter: Only POSITION and NORMAL morph are supported."),L=!0);continue}let A=o.morphAttributes[R][y],C=R.toUpperCase(),N=o.attributes[R];if(e.attributes.has(this.getUID(A,!0))){E[C]=e.attributes.get(this.getUID(A,!0));continue}let I=A.clone();if(!o.morphTargetsRelative)for(let B=0,H=A.count;B<H;B++)for(let k=0;k<A.itemSize;k++)k===0&&I.setX(B,A.getX(B)-N.getX(B)),k===1&&I.setY(B,A.getY(B)-N.getY(B)),k===2&&I.setZ(B,A.getZ(B)-N.getZ(B)),k===3&&I.setW(B,A.getW(B)-N.getW(B));E[C]=this.processAccessor(I,o),e.attributes.set(this.getUID(N,!0),E[C])}u.push(E),M.push(t.morphTargetInfluences[y]),t.morphTargetDictionary!==void 0&&S.push(b[y])}c.weights=M,S.length>0&&(c.extras={},c.extras.targetNames=S)}let x=Array.isArray(t.material);if(x&&o.groups.length===0)return null;let m=!1;if(x&&o.index===null){let M=[];for(let S=0,b=o.attributes.position.count;S<b;S++)M[S]=S;o.setIndex(M),m=!0}let g=x?t.material:[t.material],_=x?o.groups:[{materialIndex:0,start:void 0,count:void 0}];for(let M=0,S=_.length;M<S;M++){let b={mode:a,attributes:l};if(this.serializeUserData(o,b),u.length>0&&(b.targets=u),o.index!==null){let E=this.getUID(o.index);(_[M].start!==void 0||_[M].count!==void 0)&&(E+=":"+_[M].start+":"+_[M].count),e.attributes.has(E)?b.indices=e.attributes.get(E):(b.indices=this.processAccessor(o.index,o,_[M].start,_[M].count),e.attributes.set(E,b.indices)),b.indices===null&&delete b.indices}let y=await this.processMaterialAsync(g[_[M].materialIndex],o);y!==null&&(b.material=y),h.push(b)}m===!0&&o.setIndex(null),c.primitives=h,n.meshes||(n.meshes=[]),await this._invokeAllAsync(function(M){M.writeMesh&&M.writeMesh(t,c)});let v=n.meshes.push(c)-1;return e.meshes.set(r,v),v}detectMeshQuantization(t,e){if(this.extensionsUsed[ju])return;let n;switch(e.array.constructor){case Int8Array:n="byte";break;case Uint8Array:n="unsigned byte";break;case Int16Array:n="short";break;case Uint16Array:n="unsigned short";break;default:return}e.normalized&&(n+=" normalized");let s=t.split("_",1)[0];q0[s]&&q0[s].includes(n)&&(this.extensionsUsed[ju]=!0,this.extensionsRequired[ju]=!0)}processCamera(t){let e=this.json;e.cameras||(e.cameras=[]);let n=t.isOrthographicCamera,s={type:n?"orthographic":"perspective"};return n?s.orthographic={xmag:t.right,ymag:t.top,zfar:t.far<=0?.001:t.far,znear:t.near<0?0:t.near}:s.perspective={aspectRatio:t.aspect,yfov:Ht.degToRad(t.fov),zfar:t.far<=0?.001:t.far,znear:t.near<0?0:t.near},t.name!==""&&(s.name=t.type),e.cameras.push(s)-1}processAnimation(t,e){let n=this.json,s=this.nodeMap;n.animations||(n.animations=[]),t=_r.Utils.mergeMorphTargetTracks(t.clone(),e);let r=t.tracks,o=[],a=[];for(let l=0;l<r.length;++l){let h=r[l],u=Te.parseTrackName(h.name),f=Te.findNode(e,u.nodeName),d=Y0[u.propertyName];if(u.objectName==="bones"&&(f.isSkinnedMesh===!0?f=f.skeleton.getBoneByName(u.objectIndex):f=void 0),!f||!d){console.warn('THREE.GLTFExporter: Could not export animation track "%s".',h.name);continue}let p=1,x=h.values.length/h.times.length;d===Y0.morphTargetInfluences&&(x/=f.morphTargetInfluences.length);let m;h.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline===!0?(m="CUBICSPLINE",x/=3):h.getInterpolation()===Ks?m="STEP":m="LINEAR",a.push({input:this.processAccessor(new cn(h.times,p)),output:this.processAccessor(new cn(h.values,x)),interpolation:m}),o.push({sampler:a.length-1,target:{node:s.get(f),path:d}})}let c={name:t.name||"clip_"+n.animations.length,samplers:a,channels:o};return this.serializeUserData(t,c),n.animations.push(c),n.animations.length-1}processSkin(t){let e=this.json,n=this.nodeMap,s=e.nodes[n.get(t)],r=t.skeleton;if(r===void 0)return null;let o=t.skeleton.bones[0];if(o===void 0)return null;let a=[],c=new Float32Array(r.bones.length*16),l=new ue;for(let u=0;u<r.bones.length;++u)a.push(n.get(r.bones[u])),l.copy(r.boneInverses[u]),l.multiply(t.bindMatrix).toArray(c,u*16);return e.skins===void 0&&(e.skins=[]),e.skins.push({inverseBindMatrices:this.processAccessor(new cn(c,16)),joints:a,skeleton:n.get(o)}),s.skin=e.skins.length-1}async processNodeAsync(t){let e=this.json,n=this.options,s=this.nodeMap;if(e.nodes||(e.nodes=[]),t.pivot!==null)return await this._processNodeWithPivotAsync(t);let r={};if(n.trs){let a=t.quaternion.toArray(),c=t.position.toArray(),l=t.scale.toArray();gs(a,[0,0,0,1])||(r.rotation=a),gs(c,[0,0,0])||(r.translation=c),gs(l,[1,1,1])||(r.scale=l)}else t.matrixAutoUpdate&&t.updateMatrix(),wb(t.matrix)===!1&&(r.matrix=t.matrix.elements);if(t.name!==""&&(r.name=String(t.name)),this.serializeUserData(t,r),t.isMesh||t.isLine||t.isPoints){let a=await this.processMeshAsync(t);a!==null&&(r.mesh=a)}else t.isCamera&&(r.camera=this.processCamera(t));t.isSkinnedMesh&&this.skins.push(t);let o=e.nodes.push(r)-1;if(s.set(t,o),t.children.length>0){let a=[];for(let c=0,l=t.children.length;c<l;c++){let h=t.children[c];if(h.visible||n.onlyVisible===!1){let u=await this.processNodeAsync(h);u!==null&&a.push(u)}}a.length>0&&(r.children=a)}return await this._invokeAllAsync(function(a){a.writeNode&&a.writeNode(t,r)}),o}async _processNodeWithPivotAsync(t){let e=this.json,n=this.options,s=this.nodeMap,r=t.pivot,o={},a=t.quaternion.toArray(),c=[t.position.x+r.x,t.position.y+r.y,t.position.z+r.z],l=t.scale.toArray();gs(a,[0,0,0,1])||(o.rotation=a),gs(c,[0,0,0])||(o.translation=c),gs(l,[1,1,1])||(o.scale=l),o.extras={pivot:r.toArray()},t.name!==""&&(o.name=String(t.name)),this.serializeUserData(t,o);let h=e.nodes.push(o)-1;s.set(t,h);let u={},f=[-r.x,-r.y,-r.z];if(gs(f,[0,0,0])||(u.translation=f),t.isMesh||t.isLine||t.isPoints){let x=await this.processMeshAsync(t);x!==null&&(u.mesh=x)}else t.isCamera&&(u.camera=this.processCamera(t));t.isSkinnedMesh&&this.skins.push(t);let p=[e.nodes.push(u)-1];if(t.children.length>0){let x=[];for(let m=0,g=t.children.length;m<g;m++){let _=t.children[m];if(_.visible||n.onlyVisible===!1){let v=await this.processNodeAsync(_);v!==null&&x.push(v)}}x.length>0&&(u.children=x)}return o.children=p,await this._invokeAllAsync(function(x){x.writeNode&&x.writeNode(t,o)}),h}async processSceneAsync(t){let e=this.json,n=this.options;e.scenes||(e.scenes=[],e.scene=0);let s={};t.name!==""&&(s.name=t.name),e.scenes.push(s);let r=[];for(let o=0,a=t.children.length;o<a;o++){let c=t.children[o];if(c.visible||n.onlyVisible===!1){let l=await this.processNodeAsync(c);l!==null&&r.push(l)}}r.length>0&&(s.nodes=r),this.serializeUserData(t,s)}async processObjectsAsync(t){let e=new Wi;e.name="AuxScene";for(let n=0;n<t.length;n++)e.children.push(t[n]);await this.processSceneAsync(e)}async processInputAsync(t){let e=this.options;t=t instanceof Array?t:[t],await this._invokeAllAsync(function(s){s.beforeParse&&s.beforeParse(t)});let n=[];for(let s=0;s<t.length;s++)t[s]instanceof Wi?await this.processSceneAsync(t[s]):n.push(t[s]);n.length>0&&await this.processObjectsAsync(n);for(let s=0;s<this.skins.length;++s)this.processSkin(this.skins[s]);if(t.length===1)for(let s=0;s<e.animations.length;++s)this.processAnimation(e.animations[s],t[0]);else for(let s=0;s<t.length;s++){let r=e.animations[s]||[];for(let o=0;o<r.length;++o)this.processAnimation(r[o],t[s])}await this._invokeAllAsync(function(s){s.afterParse&&s.afterParse(t)})}async _invokeAllAsync(t){for(let e=0,n=this.plugins.length;e<n;e++)await t(this.plugins[e])}},nd=class{constructor(t){this.writer=t,this.name="KHR_lights_punctual"}writeNode(t,e){if(!t.isLight)return;if(!t.isDirectionalLight&&!t.isPointLight&&!t.isSpotLight){console.warn("THREE.GLTFExporter: Only directional, point, and spot lights are supported.",t);return}let n=this.writer,s=n.json,r=n.extensionsUsed,o={};t.name&&(o.name=t.name),o.color=t.color.toArray(),o.intensity=t.intensity,t.isDirectionalLight?o.type="directional":t.isPointLight?(o.type="point",t.distance>0&&(o.range=t.distance)):t.isSpotLight&&(o.type="spot",t.distance>0&&(o.range=t.distance),o.spot={},o.spot.innerConeAngle=(1-t.penumbra)*t.angle,o.spot.outerConeAngle=t.angle),t.decay!==void 0&&t.decay!==2&&console.warn("THREE.GLTFExporter: Light decay may be lost. glTF is physically-based, and expects light.decay=2."),t.target&&(t.target.parent!==t||t.target.position.x!==0||t.target.position.y!==0||t.target.position.z!==-1)&&console.warn("THREE.GLTFExporter: Light direction may be lost. For best results, make light.target a child of the light with position 0,0,-1."),r[this.name]||(s.extensions=s.extensions||{},s.extensions[this.name]={lights:[]},r[this.name]=!0);let a=s.extensions[this.name].lights;a.push(o),e.extensions=e.extensions||{},e.extensions[this.name]={light:a.length-1}}},id=class{constructor(t){this.writer=t,this.name="KHR_materials_unlit"}async writeMaterialAsync(t,e){if(!t.isMeshBasicMaterial)return;let s=this.writer.extensionsUsed;e.extensions=e.extensions||{},e.extensions[this.name]={},s[this.name]=!0,e.pbrMetallicRoughness.metallicFactor=0,e.pbrMetallicRoughness.roughnessFactor=.9}},sd=class{constructor(t){this.writer=t,this.name="KHR_materials_clearcoat"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.clearcoat===0)return;let n=this.writer,s=n.extensionsUsed,r={};if(r.clearcoatFactor=t.clearcoat,t.clearcoatMap){let o={index:await n.processTextureAsync(t.clearcoatMap),texCoord:t.clearcoatMap.channel};n.applyTextureTransform(o,t.clearcoatMap),r.clearcoatTexture=o}if(r.clearcoatRoughnessFactor=t.clearcoatRoughness,t.clearcoatRoughnessMap){let o={index:await n.processTextureAsync(t.clearcoatRoughnessMap),texCoord:t.clearcoatRoughnessMap.channel};n.applyTextureTransform(o,t.clearcoatRoughnessMap),r.clearcoatRoughnessTexture=o}if(t.clearcoatNormalMap){let o={index:await n.processTextureAsync(t.clearcoatNormalMap),texCoord:t.clearcoatNormalMap.channel};t.clearcoatNormalScale.x!==1&&(o.scale=t.clearcoatNormalScale.x),n.applyTextureTransform(o,t.clearcoatNormalMap),r.clearcoatNormalTexture=o}e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},rd=class{constructor(t){this.writer=t,this.name="KHR_materials_dispersion"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.dispersion===0)return;let s=this.writer.extensionsUsed,r={};r.dispersion=t.dispersion,e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},od=class{constructor(t){this.writer=t,this.name="KHR_materials_iridescence"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.iridescence===0)return;let n=this.writer,s=n.extensionsUsed,r={};if(r.iridescenceFactor=t.iridescence,t.iridescenceMap){let o={index:await n.processTextureAsync(t.iridescenceMap),texCoord:t.iridescenceMap.channel};n.applyTextureTransform(o,t.iridescenceMap),r.iridescenceTexture=o}if(r.iridescenceIor=t.iridescenceIOR,r.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,r.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,t.iridescenceThicknessMap){let o={index:await n.processTextureAsync(t.iridescenceThicknessMap),texCoord:t.iridescenceThicknessMap.channel};n.applyTextureTransform(o,t.iridescenceThicknessMap),r.iridescenceThicknessTexture=o}e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},ad=class{constructor(t){this.writer=t,this.name="KHR_materials_transmission"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.transmission===0)return;let n=this.writer,s=n.extensionsUsed,r={};if(r.transmissionFactor=t.transmission,t.transmissionMap){let o={index:await n.processTextureAsync(t.transmissionMap),texCoord:t.transmissionMap.channel};n.applyTextureTransform(o,t.transmissionMap),r.transmissionTexture=o}e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},cd=class{constructor(t){this.writer=t,this.name="KHR_materials_volume"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.transmission===0)return;let n=this.writer,s=n.extensionsUsed,r={};if(r.thicknessFactor=t.thickness,t.thicknessMap){let o={index:await n.processTextureAsync(t.thicknessMap),texCoord:t.thicknessMap.channel};n.applyTextureTransform(o,t.thicknessMap),r.thicknessTexture=o}t.attenuationDistance!==1/0&&(r.attenuationDistance=t.attenuationDistance),r.attenuationColor=t.attenuationColor.toArray(),e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},ld=class{constructor(t){this.writer=t,this.name="KHR_materials_ior"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.ior===1.5)return;let s=this.writer.extensionsUsed,r={};r.ior=t.ior,e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},hd=class{constructor(t){this.writer=t,this.name="KHR_materials_specular"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.specularIntensity===1&&t.specularColor.equals(yb)&&!t.specularIntensityMap&&!t.specularColorMap)return;let n=this.writer,s=n.extensionsUsed,r={};if(t.specularIntensityMap){let o={index:await n.processTextureAsync(t.specularIntensityMap),texCoord:t.specularIntensityMap.channel};n.applyTextureTransform(o,t.specularIntensityMap),r.specularTexture=o}if(t.specularColorMap){let o={index:await n.processTextureAsync(t.specularColorMap),texCoord:t.specularColorMap.channel};n.applyTextureTransform(o,t.specularColorMap),r.specularColorTexture=o}r.specularFactor=t.specularIntensity,r.specularColorFactor=t.specularColor.toArray(),e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},ud=class{constructor(t){this.writer=t,this.name="KHR_materials_sheen"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.sheen==0)return;let n=this.writer,s=n.extensionsUsed,r={};if(t.sheenRoughnessMap){let o={index:await n.processTextureAsync(t.sheenRoughnessMap),texCoord:t.sheenRoughnessMap.channel};n.applyTextureTransform(o,t.sheenRoughnessMap),r.sheenRoughnessTexture=o}if(t.sheenColorMap){let o={index:await n.processTextureAsync(t.sheenColorMap),texCoord:t.sheenColorMap.channel};n.applyTextureTransform(o,t.sheenColorMap),r.sheenColorTexture=o}r.sheenRoughnessFactor=t.sheenRoughness,r.sheenColorFactor=t.sheenColor.toArray(),e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},dd=class{constructor(t){this.writer=t,this.name="KHR_materials_anisotropy"}async writeMaterialAsync(t,e){if(!t.isMeshPhysicalMaterial||t.anisotropy==0)return;let n=this.writer,s=n.extensionsUsed,r={};if(t.anisotropyMap){let o={index:await n.processTextureAsync(t.anisotropyMap)};n.applyTextureTransform(o,t.anisotropyMap),r.anisotropyTexture=o}r.anisotropyStrength=t.anisotropy,r.anisotropyRotation=t.anisotropyRotation,e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},fd=class{constructor(t){this.writer=t,this.name="KHR_materials_emissive_strength"}async writeMaterialAsync(t,e){if(!t.isMeshStandardMaterial||t.emissiveIntensity===1)return;let s=this.writer.extensionsUsed,r={};r.emissiveStrength=t.emissiveIntensity,e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},pd=class{constructor(t){this.writer=t,this.name="EXT_materials_bump"}async writeMaterialAsync(t,e){if(!t.isMeshStandardMaterial||t.bumpScale===1&&!t.bumpMap)return;let n=this.writer,s=n.extensionsUsed,r={};if(t.bumpMap){let o={index:await n.processTextureAsync(t.bumpMap),texCoord:t.bumpMap.channel};n.applyTextureTransform(o,t.bumpMap),r.bumpTexture=o}r.bumpFactor=t.bumpScale,e.extensions=e.extensions||{},e.extensions[this.name]=r,s[this.name]=!0}},md=class{constructor(t){this.writer=t,this.name="EXT_mesh_gpu_instancing"}writeNode(t,e){if(!t.isInstancedMesh)return;let n=this.writer,s=t,r=new Float32Array(s.count*3),o=new Float32Array(s.count*4),a=new Float32Array(s.count*3),c=new ue,l=new D,h=new Wn,u=new D;for(let d=0;d<s.count;d++)s.getMatrixAt(d,c),c.decompose(l,h,u),l.toArray(r,d*3),h.toArray(o,d*4),u.toArray(a,d*3);let f={TRANSLATION:n.processAccessor(new cn(r,3)),ROTATION:n.processAccessor(new cn(o,4)),SCALE:n.processAccessor(new cn(a,3))};s.instanceColor&&(f._COLOR_0=n.processAccessor(s.instanceColor)),e.extensions=e.extensions||{},e.extensions[this.name]={attributes:f},n.extensionsUsed[this.name]=!0,n.extensionsRequired[this.name]=!0}};_r.Utils={insertKeyframe:function(i,t){let n=i.getValueSize(),s=new i.TimeBufferType(i.times.length+1),r=new i.ValueBufferType(i.values.length+n),o=i.createInterpolant(new i.ValueBufferType(n)),a;if(i.times.length===0){s[0]=t;for(let c=0;c<n;c++)r[c]=0;a=0}else if(t<i.times[0]){if(Math.abs(i.times[0]-t)<.001)return 0;s[0]=t,s.set(i.times,1),r.set(o.evaluate(t),0),r.set(i.values,n),a=0}else if(t>i.times[i.times.length-1]){if(Math.abs(i.times[i.times.length-1]-t)<.001)return i.times.length-1;s[s.length-1]=t,s.set(i.times,0),r.set(i.values,0),r.set(o.evaluate(t),i.values.length),a=s.length-1}else for(let c=0;c<i.times.length;c++){if(Math.abs(i.times[c]-t)<.001)return c;if(i.times[c]<t&&i.times[c+1]>t){s.set(i.times.slice(0,c+1),0),s[c+1]=t,s.set(i.times.slice(c+1),c+2),r.set(i.values.slice(0,(c+1)*n),0),r.set(o.evaluate(t),(c+1)*n),r.set(i.values.slice((c+1)*n),(c+2)*n),a=c+1;break}}return i.times=s,i.values=r,a},mergeMorphTargetTracks:function(i,t){let e=[],n={},s=i.tracks;for(let r=0;r<s.length;++r){let o=s[r],a=Te.parseTrackName(o.name),c=Te.findNode(t,a.nodeName);if(a.propertyName!=="morphTargetInfluences"||a.propertyIndex===void 0){e.push(o);continue}if(o.createInterpolant!==o.InterpolantFactoryMethodDiscrete&&o.createInterpolant!==o.InterpolantFactoryMethodLinear){if(o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline)throw new Error("THREE.GLTFExporter: Cannot merge tracks with glTF CUBICSPLINE interpolation.");console.warn("THREE.GLTFExporter: Morph target interpolation mode not yet supported. Using LINEAR instead."),o=o.clone(),o.setInterpolation(Fr)}let l=c.morphTargetInfluences.length,h=c.morphTargetDictionary[a.propertyIndex];if(h===void 0)throw new Error("THREE.GLTFExporter: Morph target name not found: "+a.propertyIndex);let u;if(n[c.uuid]===void 0){u=o.clone();let d=new u.ValueBufferType(l*u.times.length);for(let p=0;p<u.times.length;p++)d[p*l+h]=u.values[p];u.name=(a.nodeName||"")+".morphTargetInfluences",u.values=d,n[c.uuid]=u,e.push(u);continue}let f=o.createInterpolant(new o.ValueBufferType(1));u=n[c.uuid];for(let d=0;d<u.times.length;d++)u.values[d*l+h]=f.evaluate(u.times[d]);for(let d=0;d<o.times.length;d++){let p=this.insertKeyframe(u,o.times[d]);u.values[p*l+h]=o.values[d]}}return i.tracks=e,i},toTypedBufferAttribute:function(i,t){let e=new cn(new t(i.count*i.itemSize),i.itemSize,!1);if(!i.normalized&&!i.isInterleavedBufferAttribute)return e.array.set(i.array),e;for(let n=0,s=i.count;n<s;n++)for(let r=0;r<i.itemSize;r++)e.setComponent(n,r,i.getComponent(n,r));return e}}});var Zl=.7219999999999998,Jl=-77*Math.PI/180,Ne={start:2.68,end:3.44,hingeX:-.478,hingeZ:2.698,width:Zl,angle:Jl,tipX:-.478+Zl*Math.sin(Jl),tipZ:2.698+Zl*Math.cos(Jl)};dn();dn();var Up={type:"change"},Au={type:"start"},Op={type:"end"},Al=new $s,Fp=new Vn,gM=Math.cos(70*Ht.DEG2RAD),fn=new D,Kn=2*Math.PI,we={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Tu=1e-6,Rl=class extends ta{constructor(t,e=null){super(t,e),this.state=we.NONE,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ls.ROTATE,MIDDLE:Ls.DOLLY,RIGHT:Ls.PAN},this.touches={ONE:Ds.ROTATE,TWO:Ds.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new D,this._lastQuaternion=new Wn,this._lastTargetPosition=new D,this._quat=new Wn().setFromUnitVectors(t.up,new D(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Zr,this._sphericalDelta=new Zr,this._scale=1,this._panOffset=new D,this._rotateStart=new ot,this._rotateEnd=new ot,this._rotateDelta=new ot,this._panStart=new ot,this._panEnd=new ot,this._panDelta=new ot,this._dollyStart=new ot,this._dollyEnd=new ot,this._dollyDelta=new ot,this._dollyDirection=new D,this._mouse=new ot,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=_M.bind(this),this._onPointerDown=xM.bind(this),this._onPointerUp=yM.bind(this),this._onContextMenu=TM.bind(this),this._onMouseWheel=bM.bind(this),this._onKeyDown=SM.bind(this),this._onTouchStart=EM.bind(this),this._onTouchMove=wM.bind(this),this._onMouseDown=MM.bind(this),this._onMouseMove=vM.bind(this),this._interceptControlDown=AM.bind(this),this._interceptControlUp=RM.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=we.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Up),this.update(),this.state=we.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;fn.copy(e).sub(this.target),fn.applyQuaternion(this._quat),this._spherical.setFromVector3(fn),this.autoRotate&&this.state===we.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Kn:n>Math.PI&&(n-=Kn),s<-Math.PI?s+=Kn:s>Math.PI&&(s-=Kn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(fn.setFromSpherical(this._spherical),fn.applyQuaternion(this._quatInverse),e.copy(this.target).add(fn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=fn.length();o=this._clampDistance(a*this._scale);let c=a-o;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let a=new D(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new D(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),o=fn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Al.origin.copy(this.object.position),Al.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Al.direction))<gM?this.object.lookAt(this.target):(Fp.setFromNormalAndCoplanarPoint(this.object.up,this.target),Al.intersectPlane(Fp,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Tu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Tu||this._lastTargetPosition.distanceToSquared(this.target)>Tu?(this.dispatchEvent(Up),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Kn/60*this.autoRotateSpeed*t:Kn/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){fn.setFromMatrixColumn(e,0),fn.multiplyScalar(-t),this._panOffset.add(fn)}_panUp(t,e){this.screenSpacePanning===!0?fn.setFromMatrixColumn(e,1):(fn.setFromMatrixColumn(e,0),fn.crossVectors(this.object.up,fn)),fn.multiplyScalar(t),this._panOffset.add(fn)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;fn.copy(s).sub(this.target);let r=fn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Kn*this._rotateDelta.x/e.clientHeight),this._rotateUp(Kn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Kn*this._rotateDelta.x/e.clientHeight),this._rotateUp(Kn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new ot,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function xM(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function _M(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function yM(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Op),this.state=we.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function MM(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Ls.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=we.DOLLY;break;case Ls.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=we.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=we.ROTATE}break;case Ls.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=we.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=we.PAN}break;default:this.state=we.NONE}this.state!==we.NONE&&this.dispatchEvent(Au)}function vM(i){switch(this.state){case we.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case we.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case we.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function bM(i){this.enabled===!1||this.enableZoom===!1||this.state!==we.NONE||(i.preventDefault(),this.dispatchEvent(Au),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Op))}function SM(i){this.enabled!==!1&&this._handleKeyDown(i)}function EM(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ds.ROTATE:if(this.enableRotate===!1){this.state=we.NONE;break}this._handleTouchStartRotate(i),this.state=we.TOUCH_ROTATE;break;case Ds.PAN:if(this.enablePan===!1){this.state=we.NONE;break}this._handleTouchStartPan(i),this.state=we.TOUCH_PAN;break;default:this.state=we.NONE}break;case 2:switch(this.touches.TWO){case Ds.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=we.TOUCH_DOLLY_PAN;break;case Ds.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=we.TOUCH_DOLLY_ROTATE;break;default:this.state=we.NONE}break;default:this.state=we.NONE}this.state!==we.NONE&&this.dispatchEvent(Au)}function wM(i){switch(this._trackPointer(i),this.state){case we.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case we.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case we.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case we.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=we.NONE}}function TM(i){this.enabled!==!1&&i.preventDefault()}function AM(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function RM(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}dn();var Cl=class extends Wi{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let t=new Be;t.deleteAttribute("uv");let e=new re({side:wn}),n=new re,s=new Yi(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new It(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new Yn(t,n,6),a=new Pe;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let c=new It(t,io(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new It(t,io(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let h=new It(t,io(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new It(t,io(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let f=new It(t,io(20));f.position.set(3.235,11.486,-12.541),f.scale.set(2.5,2,.1),this.add(f);let d=new It(t,io(100));d.position.set(0,20,0),d.scale.set(1,.1,1),this.add(d)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function io(i){return new Zo({color:0,emissive:16777215,emissiveIntensity:i})}dn();dn();function Bp(i){let t=i?256:128,e=i?512:256,n=new Uint8Array(t*e*4),s=11293,r=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;for(let a=0;a<e;a++)for(let c=0;c<t;c++){let l=c/t,h=a/e,u=2*Math.PI,f;if(i){let p=Math.cos(u*(l-.22))*.5+.5,x=.043*Math.sin(u*h)+.016*Math.sin(u*(2*h+l)),m=l+x*p+.0035*Math.sin(u*(3*l+h)),g=u*(15*m+.2*Math.sin(u*(2*m-h))),_=Math.pow(.5+.5*Math.cos(g),8),v=Math.cos(u*(2*l-h))*Math.sin(u*(l+h)),M=r();f=239+5.3*v+4.7*Math.sin(u*m*3)-13*_+2.4*Math.sin(u*(73*m+h))+(M-.5)*5-(M>.985?10:0)}else f=243+5*Math.cos(u*c/4)*Math.cos(u*a/4)+6*(r()-.5);let d=(c+t*a)*4;n[d]=Math.round(f),n[d+1]=Math.round(f-(i?1.5:0)),n[d+2]=Math.round(f-(i?4:0)),n[d+3]=255}let o=new yn(n,t,e,Tn);return o.name=i?"Maple veneer":"Woven textile",o.colorSpace=ve,o.wrapS=o.wrapT=ln,o.magFilter=Re,o.minFilter=He,o.generateMipmaps=!0,o.needsUpdate=!0,o}var cr=Bp(!0),Il=Bp(!1);dn();dn();var fa=new D;function Mi(i,t,e,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;fa.copy(t),fa[n]=0,fa.normalize();let l=.5*o/(o+a),h=1-fa.angleTo(i)/c;return Math.sign(fa[e])===1?h*l:a/(o+a)+l+l*(1-h)}var Fs=class i extends Be{constructor(t=1,e=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let c=new D,l=new D,h=new D(t,e,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=u.length/6,x=new D,m=.5/o;for(let g=0,_=0;g<u.length;g+=3,_+=2)switch(c.fromArray(u,g),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),u[g+0]=h.x*Math.sign(c.x)+l.x*r,u[g+1]=h.y*Math.sign(c.y)+l.y*r,u[g+2]=h.z*Math.sign(c.z)+l.z*r,f[g+0]=l.x,f[g+1]=l.y,f[g+2]=l.z,Math.floor(g/p)){case 0:x.set(1,0,0),d[_+0]=Mi(x,l,"z","y",r,n),d[_+1]=1-Mi(x,l,"y","z",r,e);break;case 1:x.set(-1,0,0),d[_+0]=1-Mi(x,l,"z","y",r,n),d[_+1]=1-Mi(x,l,"y","z",r,e);break;case 2:x.set(0,1,0),d[_+0]=1-Mi(x,l,"x","z",r,t),d[_+1]=Mi(x,l,"z","x",r,n);break;case 3:x.set(0,-1,0),d[_+0]=1-Mi(x,l,"x","z",r,t),d[_+1]=1-Mi(x,l,"z","x",r,n);break;case 4:x.set(0,0,1),d[_+0]=1-Mi(x,l,"x","y",r,t),d[_+1]=1-Mi(x,l,"y","x",r,e);break;case 5:x.set(0,0,-1),d[_+0]=Mi(x,l,"x","y",r,t),d[_+1]=1-Mi(x,l,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};dn();var lr=(i,t,e,n=0)=>new re({name:i,color:t,roughness:e,metalness:n});function CM(){let i=lr("Corridor enamel room plate",16777215,.53);if(typeof document>"u")return i.color.setHex(3225912),i;let t=document.createElement("canvas");t.width=t.height=256;let e=t.getContext("2d");e.fillStyle="#303638",e.fillRect(0,0,256,256),e.fillStyle="#f1efe4",e.font="500 117px Arial, sans-serif",e.textAlign="center",e.fillText("606",128,166),e.lineWidth=5,e.strokeStyle="#95ad47",e.fillStyle="#95ad47",e.beginPath();for(let n=0;n<6;n++){let s=(n+.5)*Math.PI/3,r=68+32*Math.cos(s),o=202+32*Math.sin(s);n===0?e.moveTo(r,o):e.lineTo(r,o)}e.closePath(),e.stroke(),e.fillRect(98,203,108,15);for(let n=0;n<3;n++)e.beginPath(),e.arc(55+n*12,197,4,0,Math.PI*2),e.fill();return e.fillRect(54,205,27,7),i.map=new cs(t),i.map.name="Drawn corridor plate",i.map.colorSpace=ve,i}function zp(i,t,e,n,s,r,o,a){let c=new Xt;c.name="Recessed corridor entrance",i.add(c);let l=e.plaster,h=n-.36,u=n-.075,f=s/2+.055,d=lr("Grey enamel corridor frame",10266016,.48,.16),p=lr("Corridor reveal paint",11778993,.74),x=lr("Corridor charcoal floor tile",6446936,.56),m=lr("Dark aluminium corridor sash",3159863,.44,.45),g=lr("Corridor glazing gasket",2304553,.86),_=lr("Smoked corridor glazing",4278599,.2,.28),v=(nt,wt,Pt,Lt,F,Se,ie,fe)=>{let ft=t(c,nt,Pt-wt,F-Lt,ie-Se,(wt+Pt)/2,(F+Lt)/2,(Se+ie)/2);return fe&&(ft.name=fe),ft},{left:M,right:S,top:b}=o,{x0:y,x1:E,y0:L,y1:R}=a;for(let[nt,wt,Pt,Lt]of[[-f,y,0,r],[y,E,0,L],[y,E,R,r],[E,M,0,r],[M,S,b,r],[S,f,0,r]])v(l,nt,wt,Pt,Lt,h,u);for(let nt of[M,S])v(p,nt-.006,nt+.006,0,b,h,u),v(d,nt-.031,nt+.031,0,b,h-.015,h+.01);v(p,M,S,b-.008,b+.008,h,u),v(d,M-.031,S+.031,b-.018,b+.048,h-.015,h+.01),v(x,M,S,-.018,.001,h-.018,n-.031,"Inset stone threshold"),v(e.steel,M,S,-.006,.002,h-.022,h-.017);for(let nt=0;nt<6;nt++){let wt=-f+nt*2*f/6,Pt=wt+2*f/6;v(x,wt+.0015,Pt-.0015,-.05,-.007,h-.46,h)}for(let[nt,wt]of[[-f,M-.031],[S+.031,f]])v(x,nt,wt,0,.073,h-.009,h);let A=.055,C=.095,N=(nt,wt,Pt,Lt,F)=>[[nt,Pt,F],[wt,Pt,F],[wt,Lt,F],[nt,Lt,F]],I=N(y,E,L,R,h-6e-4),B=N(y+A,E-A,L+A,R-A,h+C),H=[],k=[];for(let nt=0;nt<4;nt++){let wt=(nt+1)%4,Pt=H.length/3;H.push(...I[nt],...B[nt],...I[wt],...B[wt]),k.push(Pt,Pt+1,Pt+2,Pt+2,Pt+1,Pt+3)}let st=new Kt;st.setAttribute("position",new ct(H,3)),st.setIndex(k),st.computeVertexNormals();let W=p.clone();W.side=le;let j=new It(st,W);c.add(j);let J=y+A,gt=E-A,Bt=L+A,Z=R-A,dt=h+C,Rt=.036;function Gt(nt,wt,Pt,Lt,F){for(let[Se,ie,fe,ft]of[[J+Lt,J+Lt+nt,Bt+Lt,Z-Lt],[gt-Lt-nt,gt-Lt,Bt+Lt,Z-Lt],[J+Lt+nt,gt-Lt-nt,Bt+Lt,Bt+Lt+nt],[J+Lt+nt,gt-Lt-nt,Z-Lt-nt,Z-Lt]])v(F,Se,ie,fe,ft,wt,wt+Pt)}Gt(Rt,dt,.033,0,m),Gt(.015,dt+.014,.023,Rt,m),Gt(.008,dt+.025,.012,Rt+.015,g);let mt=Rt+.021;v(_,J+mt,gt-mt,Bt+mt,Z-mt,dt+.032,dt+.041,"Dark horizontal corridor window");for(let nt of[y,E])v(p,nt-.005,nt+.005,L,R,dt+.032,n-.001);for(let nt of[L,R])v(p,y,E,nt-.005,nt+.005,dt+.032,n-.001);let Dt=.035;for(let[nt,wt,Pt,Lt]of[[y,y+Dt,L,R],[E-Dt,E,L,R],[y+Dt,E-Dt,L,L+Dt],[y+Dt,E-Dt,R-Dt,R]])v(m,nt,wt,Pt,Lt,u,n+.005);let Me=M-.112,Vt=L-.08,ee=h-.013;v(m,Me-.076,Me+.076,Vt-.078,Vt+.078,ee,h);let ne=new It(new En(.147,.15),CM());ne.name="Room plate below corridor window",ne.position.set(Me,Vt,ee-8e-4),ne.rotation.y=Math.PI,c.add(ne);let z=o.x-o.width/2+.066,Y=.981,K=n-.0405,at=new It(new Ze(.021,.021,.006,24),e.steel);at.rotation.x=Math.PI/2,at.position.set(z,Y,K-.003),c.add(at);let rt=new Le([[0,0,-.002],[0,0,-.028],[.01,-.001,-.044],[.044,-.003,-.048],[.08,0,-.044],[.094,.004,-.035]].map(nt=>new D(...nt))),Et=new It(new Je(rt,20,.007,10,!1),e.steel);Et.position.set(z,Y,K),Et.name="Curved corridor door lever",c.add(Et)}dn();var Di=3.12,$e=2.85,Ke=-2.82,pn=1.62,pa=pn-Ke,Os=(pn+Ke)/2,Pu=new Be(1,1,1),IM=new Ze(1,1,1,20);function Xe(i,t=.78,e=0){return new re({color:i,roughness:t,metalness:e})}var Ru=new Map;function Iu(i,t,e=0){let n=Math.imul(i+73,374761393)^Math.imul(t+29,668265263)^e;return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296}function Cu(i,t,e,n){let s=Math.floor(i*e),r=Math.floor(t*e),o=i*e-s,a=t*e-r;o=o*o*(3-2*o),a=a*a*(3-2*a);let c=(u,f)=>Iu(u%e,f%e,n),l=Ht.lerp(c(s,r),c(s+1,r),o),h=Ht.lerp(c(s,r+1),c(s+1,r+1),o);return Ht.lerp(l,h,a)}function PM(i){if(Ru.has(i))return Ru.get(i);let t=i==="granite"?256:128,e=t*t,n=new Uint8ClampedArray(e*4),s=new Uint8ClampedArray(e*4),r=new Float32Array(e);for(let c=0;c<t;c++)for(let l=0;l<t;l++){let h=l/t,u=c/t,f=c*t+l,d=Iu(l,c,19),p=Cu(h,u,4,83),x=Cu(h,u,16,41),m,g;if(i==="granite"){let _=Cu(h,u,74,103),v=Math.max(0,(_-.62)*2.3);m=37+p*17+x*13+72*v+44*Math.max(0,d-.8)+(d-.5)*16,g=v*.33+d*.07}else if(i==="woven"||i==="brocade"){let _=Math.cos(l*Math.PI/2),v=Math.cos(c*Math.PI/2);if(g=((Math.floor(l/2)+Math.floor(c/2))%2?_+.42*v:v+.42*_)*.27+d*.11,m=229+g*29+(p-.5)*14+(d-.5)*7,i==="brocade"){let S=Math.PI*2,b=Math.sin(S*h+.95*Math.sin(S*u)),y=Math.exp(-100*(b-.28*Math.cos(S*2*u))**2),E=Math.exp(-18*(Math.sin(S*h+.85*Math.sin(S*u))**2+.45*Math.cos(S*2*u+.6*Math.sin(S*h))**2)),L=y*.52+E;m+=L*19-2.5,g+=L*.14}}else if(i==="brushed")g=(Iu(0,c,90)-.5)*.24+d*.08,m=236+g*65+(d-.5)*6;else if(i==="plaster")g=.25*x+.32*d+.09*p,m=247+(p-.5)*8+(x-.5)*4+(d-.5)*8;else{let _=i==="outdoorTile";g=d*(_?.17:.08)+x*.2,m=(_?231:246)+(p-.5)*(_?30:9)+(x-.5)*(_?17:7)+(d-.5)*(_?12:5)}n.set([m,m,m,255],f*4),r[f]=g}for(let c=0;c<t;c++)for(let l=0;l<t;l++){let h=c*t+l,u=r[c*t+(l+1)%t]-r[c*t+(l+t-1)%t],f=r[(c+1)%t*t+l]-r[(c+t-1)%t*t+l],d=1/Math.hypot(u,f,1);s.set([127.5-127.5*u*d,127.5+127.5*f*d,127.5+127.5*d,255],h*4)}let o=(c,l)=>{let h;if(typeof document<"u"){let u=document.createElement("canvas");u.width=u.height=t,u.getContext("2d").putImageData(new ImageData(c,t,t),0,0),h=new cs(u)}else h=new yn(new Uint8Array(c.buffer),t,t),h.generateMipmaps=!0;return h.wrapS=h.wrapT=ln,h.minFilter=He,h.magFilter=Re,h.colorSpace=l?ve:oi,h.name=i+(l?" albedo":" normal"),h.needsUpdate=!0,h},a=[o(n,!0),o(s,!1)];return Ru.set(i,a),a}function An(i,t,e,n,s){let[r,o]=PM(t);i.map=r.clone(),i.normalMap=o.clone();for(let a of[i.map,i.normalMap])a.repeat.set(e,n),a.needsUpdate=!0;return i.normalScale.set(s,s),i}var kt={plaster:Xe(15329248),ceiling:Xe(14934492),grout:Xe(10066316),stone:Xe(12434609),tile:Xe(16777215,.32),frame:Xe(8884364,.55,.16),door:Xe(10463656,.58,.05),shadow:Xe(5134165),steel:Xe(9870231,.36,.55),enamel:Xe(15065800,.6,.12),ivory:Xe(14145226),conduit:Xe(13092538),blade:Xe(11843229,.54,.12),darkAluminum:Xe(3225397,.45,.42),glass:new re({color:11587283,transparent:!0,opacity:.13,roughness:.16,metalness:.12,depthWrite:!1}),acCover:Xe(15000796,.43),acSlat:Xe(12040880,.53),wrapped:Xe(12036994,.74),binding:Xe(13221270,.66),vent:Xe(5396817),curtain:new re({color:14144445,roughness:.88,metalness:0,side:le,vertexColors:!0}),diffuser:new re({color:16119017,roughness:.35,emissive:16776424,emissiveIntensity:.55})};An(kt.plaster,"plaster",9,6,.21);An(kt.tile,"porcelain",1,1,.11);An(kt.steel,"brushed",1.5,2,.17);An(kt.curtain,"woven",5,12,.15);function $t(i,t,e,n,s,r,o,a){let c=new It(Pu,t);return c.scale.set(e,n,s),c.position.set(r,o,a),c.receiveShadow=!0,i.add(c),c}function Ni(i,t,e,n,s,r,o){let a=new It(IM,t);return a.scale.set(e,n,e),a.position.set(s,r,o),i.add(a),a}function ma(i,t,e,n,s,r){let o=new Xt;if(o.position.set(t,e,n),o.rotation.y=s,i.add(o),$t(o,kt.acSlat,.088,.088,.011,0,0,0),$t(o,kt.ivory,.084,.084,.009,0,0,.008),r)for(let[a,c,l]of[[0,.005,0],[-.013,-.01,-.48],[.013,-.01,.48],[-.011,.024,0],[.011,.024,0]]){let h=$t(o,kt.shadow,.004,.014,.0015,a,c,.0134);h.rotation.z=l}else{$t(o,kt.acSlat,.063,.052,.003,0,0,.014);let a=$t(o,kt.acCover,.058,.047,.006,0,0,.017);a.rotation.x=-.1}}function LM(i){$t(i,kt.grout,Di+.1,.09,pa+.05,0,-.062,Os-.025);let t=[],e=.6,n=.003;for(let a=-3;a<3;a++){let c=Math.max(-Di/2,a*e-.07),l=Math.min(Di/2,(a+1)*e-.07);for(let h=Math.floor((Ke-.04)/e);h<Math.ceil((pn-.04)/e);h++){let u=Math.max(Ke,h*e+.04),f=Math.min(pn,(h+1)*e+.04);t.push([c,l,u,f])}}let s=new Yn(Pu,kt.tile,t.length),r=new Pe,o=new qt;t.forEach(([a,c,l,h],u)=>{r.scale.set(c-a-n,.018,h-l-n),r.position.set((a+c)/2,-.009,(l+h)/2),r.updateMatrix(),s.setMatrixAt(u,r.matrix),o.setHex(14802899).multiplyScalar(.985+u*7%9*.003),s.setColorAt(u,o)}),s.receiveShadow=!0,i.add(s)}function DM(i){let r=.32800000000000007,o=.81+.87/2+.047,a=(h,u)=>(h+u)/2,c={x0:-.94,x1:.21,y0:1.62,y1:2.13},l=Di/2+.055;for(let[h,u,f,d]of[[-l,c.x0,0,$e],[c.x0,c.x1,0,c.y0],[c.x0,c.x1,c.y1,$e],[c.x1,r,0,$e],[o,l,0,$e]])$t(i,kt.plaster,u-h,d-f,.075,a(h,u),a(f,d),Ke-.0375);for(let[h,u]of[[-l,r],[o,l]])$t(i,kt.stone,u-h,.065,.018,a(h,u),.0325,Ke+.009);$t(i,kt.plaster,o-r,$e-2.08-.047,.075,.81,a($e,2.08+.047),Ke-.0375);for(let h of[-1,1])$t(i,kt.frame,.047,2.08,.083,.81+h*(.87+.047)/2,2.08/2,Ke-.018);$t(i,kt.frame,.87+2*.047,.047,.083,.81,2.08+.047/2,Ke-.018);for(let h of[-1,1])$t(i,kt.shadow,.009,2.08,.022,.81+h*(.87-.009)/2,2.08/2,Ke-.043);$t(i,kt.shadow,.87,.01,.022,.81,2.08-.005,Ke-.043),$t(i,kt.door,.87-.012,2.08-.016,.033,.81,2.08/2-.002,Ke-.024),$t(i,kt.steel,.032,.122,.009,r+.111,.961,Ke-.003),$t(i,kt.steel,.016,.019,.042,r+.111,.981,Ke+.021),$t(i,kt.steel,.083,.015,.017,r+.145,.981,Ke+.04);for(let h of[.27,1.02,1.78])Ni(i,kt.steel,.006,.075,.81+.87/2-.003,h,Ke+.007);zp(i,$t,kt,Ke,Di,$e,{left:r,right:o,top:2.08+.047,x:.81,width:.87},c),$t(i,kt.conduit,.014,.49,.017,-.27,$e-.245,Ke+.009),$t(i,kt.ivory,.103,.102,.038,-.27,$e-.49,Ke+.02),$t(i,kt.ivory,.068,.108,.026,.35,$e-.51,Ke+.015),$t(i,kt.shadow,.021,.009,.003,.35,$e-.515,Ke+.029),ma(i,.34,1.115,Ke+.006,0,!1)}function NM(i){let t=new Xt;t.position.set(.035,2.46,pn-.106),i.add(t);let e=new Sn;e.moveTo(-.405,-.119),e.lineTo(.405,-.119),e.quadraticCurveTo(.428,-.119,.428,-.095),e.lineTo(.428,.094),e.quadraticCurveTo(.428,.12,.401,.12),e.lineTo(-.401,.12),e.quadraticCurveTo(-.428,.12,-.428,.094),e.lineTo(-.428,-.095),e.quadraticCurveTo(-.428,-.119,-.405,-.119);let n=new Zn(e,{depth:.15,bevelEnabled:!0,bevelThickness:.017,bevelSize:.016,bevelSegments:3,curveSegments:5});n.translate(0,0,-.075);let s=new It(n,kt.acCover);s.receiveShadow=!0,t.add(s),$t(t,kt.vent,.726,.038,.013,0,-.091,-.092);let r=$t(t,kt.acSlat,.711,.012,.035,0,-.103,-.098);r.rotation.x=-.28,$t(t,kt.ivory,.728,.05,.009,0,-.05,-.094),$t(t,kt.acSlat,.718,.006,.005,0,-.077,-.098);let o=new Yn(Pu,kt.acSlat,15),a=new Pe;for(let p=0;p<15;p++)a.position.set(-.318+.0455*p,-.087,-.102),a.scale.set(.004,.017,.015),a.rotation.y=.32,a.updateMatrix(),o.setMatrixAt(p,a.matrix);t.add(o),$t(t,kt.ivory,.04,.006,.002,-.005,.012,-.094);let c=(p,x,m)=>{let g=new Le(p.map(([_,v,M])=>new D(_,v,pn+M)));return i.add(new It(new Je(g,32,x,12,!1),m)),g},l=c([[-.365,2.38,-.072],[-.54,2.365,-.064],[-.73,2.32,-.06],[-.92,2.265,-.052],[-1.02,2.236,-.042],[-1.066,2.225,.011]],.031,kt.wrapped),h=Ni(i,kt.acCover,.063,.013,-1.062,2.225,pn-.005);h.rotation.x=Math.PI/2;let u=new Yn(new Fn(.0312,.0016,5,18),kt.binding,24),f=new Pe,d=new D(0,0,1);for(let p=0;p<u.count;p++){let x=(p+.5)/u.count;f.position.copy(l.getPointAt(x)),f.quaternion.setFromUnitVectors(d,l.getTangentAt(x)),f.rotateY(.12),f.updateMatrix(),u.setMatrixAt(p,f.matrix)}i.add(u),ma(i,-.526,2.091,pn-.006,Math.PI,!0),c([[-.373,2.39,-.097],[-.484,2.352,-.1],[-.481,2.11,-.1],[-.466,1.875,-.087],[-.422,1.628,-.075],[-.509,1.588,-.068],[-.596,1.727,-.063],[-.548,1.956,-.061],[-.526,2.085,-.049]],.0058,kt.conduit),ma(i,-.61,1.095,pn-.006,Math.PI,!1)}function UM(i,t,e){let s=e;$t(i,kt.ivory,s- -.44,.018,.023,(-.44+s)/2,t+.026,pn-.06);function r(a,c,l,h){let u=h?e-.493:Ht.lerp(.135+.057*c,.863+.022*c,l),f=h?e-.009:Ht.lerp(.64,.447,l),d=h?4.8:5.25,p=Math.PI*2*(a*d+.11*Math.sin(3.4*c+3*a)+.055*Math.sin(9*a-1.2*c)),x=Math.cos(p),m=f-u*(1-a),g=.5-.5*Math.cos(2*Math.PI*(2.6*a+.08*Math.sin(6*a))),_=t+.004-(h?.041:.086)*g,v=.092+.01*Math.sin(10.4*a+.5)+.004*x,M=Ht.lerp(_,v,c),S=h?.019:Ht.lerp(.02,.036,l),b=pn-(h?.062:.13)-S*(1+.22*c)*x-.008*Math.sin(5.1*c+2.3*a);return[m,M,b]}function o(a){let h=[],u=[],f=[],d=[],p=[];for(let g=0;g<=23;++g){let _=g/23;for(let v=0;v<=96;++v){let M=v/96;h.push(...r(M,_,0,a)),a||u.push(...r(M,_,1,!1)),d.push(M,1-_);let S=!a&&M<.046,b=Ht.smoothstep(_,.945,.977),y=(.91+.055*Math.cos(Math.PI*2*M*(a?4.8:5.25)))*(1-.32*b)*(S?.83:1);if(f.push(y,y,y),g<23&&v<96){let E=g*97+v;p.push(E,E+96+1,E+1,E+1,E+96+1,E+96+2)}}}let x=new Kt;if(x.setAttribute("position",new ct(h,3)),x.setAttribute("uv",new ct(d,2)),x.setAttribute("color",new ct(f,3)),x.setIndex(p),x.computeVertexNormals(),!a){let g=new Kt;g.setIndex(p),g.setAttribute("position",new ct(u,3)),g.computeVertexNormals(),x.morphAttributes.position=[g.attributes.position],x.morphAttributes.normal=[g.attributes.normal]}let m=new It(x,kt.curtain);m.name=a?"Pale curtain behind the fixed window":"Balcony door curtain",m.receiveShadow=!0,i.add(m)}o(!1),o(!0)}function FM(i,t,e,n,s,r){let o=new Xt;o.name="Fixed balcony screen window",i.add(o);let a=(t+e)/2,c=e-t,l=.036,h=pn+.048;for(let g of[t+l/2,e-l/2])$t(o,s,l,n,.063,g,n/2,h);let u=c-2*l,f=.73,d=1.54;for(let[g,_]of[[.034,.068],[f,.068],[d,.029],[n-.025,.05]])$t(o,s,u,_,.058,a,g,h);let p=new Uint8Array(4096*4);for(let g=0;g<64;++g)for(let _=0;_<64;++_){let v=4*(g*64+_),M=_%8,S=g%8,b=M<2,y=S<2,E=b?185:161;p.set([E,E,E,b&&y?245:b||y?207:0],v)}let x=new yn(p,64,64);x.name="Woven insect-screen wires",x.colorSpace=ve,x.wrapS=x.wrapT=ln,x.generateMipmaps=!0,x.minFilter=He,x.magFilter=Re,x.needsUpdate=!0;let m=new re({color:6777444,map:x,transparent:!0,opacity:.82,depthWrite:!1,roughness:.95,side:le});m.name="Balcony insect screen";for(let[g,_,v]of[[.068,f-.034,"Lower fixed balcony pane"],[f+.034,d-.0145,"Central balcony flyscreen"],[d+.0145,n-.05,"Upper balcony flyscreen"]]){let M=_-g,S=(g+_)/2,b=$t(o,kt.glass,u,M,.005,a,S,h-.014);b.receiveShadow=!1,b.name=v;for(let R of[-1,1])$t(o,r,.009,M,.013,a+R*(u-.009)/2,S,h+.011);for(let R of[-1,1])$t(o,r,u-.018,.009,.013,a,S+R*(M-.009)/2,h+.011);if(g<f)continue;let y=new En(u-.013,M-.013),E=y.attributes.uv;for(let R=0;R<E.count;++R)E.setXY(R,E.getX(R)*u*22,E.getY(R)*M*22);let L=new It(y,m);L.name=v+" mesh",L.position.set(a,S,h+.012),o.add(L)}}function OM(i){let s=Di/2+.055,r=.88/2+.042,o=r+.724,a=Xe(5462357,.49,.34),c=Xe(2501416,.76),l=Xe(2566696,.44,.36),h=Xe(6843494,.35,.48);for(let[b,y]of[[-s,-r],[o,s]])$t(i,kt.plaster,y-b,$e,.068,(b+y)/2,$e/2,pn+.034),$t(i,kt.stone,y-b,.065,.018,(b+y)/2,.0325,pn-.009);let u=o+r,f=(o-r)/2;$t(i,kt.plaster,u,$e-2.13-.042,.068,f,($e+2.13+.042)/2,pn+.034),$t(i,a,u,.042,.075,f,2.13+.042/2,pn+.031);for(let b of[-1,1])$t(i,a,.042,2.13,.071,b*(.88+.042)/2,2.13/2,pn+.028);$t(i,a,.88,.021,.093,0,.0105,pn+.026);let d=new Xt;d.name="Outward-open glass balcony door",d.position.set(-.88/2+.003,.022,pn+.052),d.rotation.y=-Math.PI*.34,i.add(d);let p=.88-.011,x=2.13-.029,m=.069;for(let b of[m/2,p-m/2])$t(d,a,m,x,.039,b,x/2,0);for(let[b,y]of[[.047,.094],[x-.033,.066]])$t(d,a,p-2*m,y,.039,p/2,b,0);let g=p-2*m,_=x-.16,v=.094+_/2;for(let b of[m+.005,p-m-.005])$t(d,c,.01,_,.02,b,v,0);for(let b of[.099,x-.071])$t(d,c,g-.02,.01,.02,p/2,b,0);let M=$t(d,kt.glass,g-.016,_-.016,.006,p/2,v,0);M.name="Full-height balcony door glass",M.receiveShadow=!1;for(let b of[.2,1.04,1.9]){for(let[E,L]of[[-.026,.045],[.021,.041]])Ni(d,l,.009,L,-.004,b+E,.023);for(let E of[-.049,.045])Ni(d,h,.0095,.004,-.004,b+E,.023);$t(d,a,.033,.045,.006,.013,b+.02,.02)}let S=p-.037;for(let b of[-1,1]){$t(d,l,.03,.119,.011,S,.841,b*.025);for(let A of[.796,.888]){let C=Ni(d,h,.0033,.002,S,A,b*.032);C.rotation.x=Math.PI/2}let y=Ni(d,l,.015,.034,S,.855,b*.045);y.rotation.x=Math.PI/2;let E=[[S,.855,.046],[S-.003,.855,.061],[S-.019,.857,.07],[S-.077,.864,.068],[S-.097,.863,.06]],L=new Le(E.map(([A,C,N])=>new D(A,C,N*b))),R=new It(new Je(L,18,.0085,9),l);R.name=b===1?"Exterior black balcony lever":"Interior black balcony lever",d.add(R)}FM(i,r,o,2.13,a,c),UM(i,2.13,o),NM(i)}function BM(i){let t=new Xt;t.position.set(.045,$e,Os+.15),i.add(t),Ni(t,kt.enamel,.083,.051,0,-.026,0);let e=new It(new Ze(.071,.045,.18,24),kt.enamel);e.position.y=-.139,t.add(e),Ni(t,kt.enamel,.051,.09,0,-.245,0);let n=new Le([new D(-.057,-.083,0),new D(-.105,-.135,.014),new D(-.088,-.222,.03),new D(-.046,-.215,.024)]);t.add(new It(new Je(n,14,.003,5,!1),kt.ivory));let s=new Xt;s.position.set(0,-.315,.006),s.rotation.z=-.11,t.add(s),Ni(s,kt.enamel,.045,.09,0,.008,0);let r=new Sn;r.moveTo(.022,-.011),r.quadraticCurveTo(.115,-.034,.195,-.013),r.quadraticCurveTo(.222,.025,.179,.065),r.quadraticCurveTo(.113,.078,.038,.018),r.closePath();let o=new Xo(r,8);o.rotateX(-Math.PI/2),kt.blade.side=le;let a=new Yn(o,kt.blade,3),c=new Pe;for(let p=0;p<3;p++)c.rotation.set(0,p*Math.PI*2/3,.045),c.updateMatrix(),a.setMatrixAt(p,c.matrix);s.add(a);let l=[],h=(p,x,m)=>[p*Math.cos(m),x,p*Math.sin(m)],u=(p,x)=>l.push(...p,...x);function f(p,x){for(let m=0;m<72;m++)u(h(p,x,2*Math.PI*m/72),h(p,x,2*Math.PI*(m+1)/72))}for(let p of[-1,1]){f(.231,p*.017),f(.208,p*.032),f(.132,p*.047);for(let x=0;x<36;x++){let m=x*2*Math.PI/36,g=h(.231,p*.017,m),_=h(.208,p*.032,m);u(g,_),u(_,h(.041,p*.058,m+.07)),p===1&&u(g,h(.231,-.017,m))}}let d=new Kt;d.setAttribute("position",new ct(l,3)),s.add(new js(d,new Ts({color:10856087}))),Ni(s,kt.enamel,.044,.014,0,-.059,0)}function Hp(){let i=new Xt,t=new Xt,e=new Xt,n=new Xt,s=new Xt,r=new Xt;i.add(t,e,n,s,r),i.name="Room shell",t.name="Left wall",e.name="Right wall",n.name="Door wall",s.name="Balcony door wall and air conditioner",r.name="Ceiling and fixtures",LM(i);for(let[o,a]of[[t,-1],[e,1]])$t(o,kt.plaster,.055,$e,pa,a*(Di/2+.0275),$e/2,Os),$t(o,kt.stone,.018,.065,pa,a*(Di/2-.009),.0325,Os);DM(n),ma(t,-Di/2+.006,.94,-1.92,Math.PI/2,!0),ma(e,Di/2-.006,.95,-1.88,-Math.PI/2,!0),OM(s),$t(r,kt.ceiling,Di+.11,.065,pa,0,$e+.0325,Os),$t(r,kt.conduit,.016,.015,pa,-.27,$e-.008,Os);for(let o of[Os-1.09,Os+1.1]){$t(r,kt.ivory,.081,.036,.91,.02,$e-.018,o);let a=Ni(r,kt.diffuser,.018,.865,.02,$e-.045,o);a.rotation.x=Math.PI/2}return BM(r),{group:i,leftWall:t,rightWall:e,backWall:n,frontWall:s,ceiling:r}}var Lu=Math.PI*2,Pl=i=>new D(...i),hr=Ht.lerp,Mn=(i,t=.72,e=0)=>new re({color:i,roughness:t,metalness:e,side:le});function Ll(i,t,e,n=0,s=0,r=0){let o=new It(t,e);return o.position.set(n,s,r),o.castShadow=o.receiveShadow=!0,i.add(o),o}function us(i,t,e,n,s=18){let r=new Le(e.map(Pl));return Ll(i,new Je(r,s,n,5,!1),t)}function ai(i,t,e,n,s){return Ll(i,new Fs(...n,3,s),t,...e)}function Bs(i,t,e,n,s,r){let o=new En(1,1,e,n),a=o.attributes.position;for(let l=0;l<=n;++l)for(let h=0;h<=e;++h)a.setXYZ(l*(e+1)+h,...s(h/e,1-l/n));o.computeVertexNormals();let c=Ll(i,o,t);return c.name=r,c}function zM(){let t=new Uint8Array(1024);for(let s=0;s<16;++s)for(let r=0;r<16;++r){let o=(s*16+r)*4,a=(r+s)%4===0,c=(r-s+16)%4===0,l=a?240:c?221:196,h=r%8===3&&s%8===4;t.set([l,l-2,l-5,h?0:255],o)}let e=new yn(t,16,16);e.colorSpace=ve,e.wrapS=e.wrapT=ln,e.repeat.set(62,78),e.generateMipmaps=!0,e.magFilter=Re,e.minFilter=He,e.needsUpdate=!0;let n=Mn("#99958d",.92);return n.map=e,n.alphaTest=.35,n}function Vp(i,t,e,n,s){let o=e-t,a=Mn("#e3d9c6",.75),c=Mn("#ada38c"),l=Mn("#c5c5bc",.32,.48),h=An(Mn("#9d9b91"),"woven",7,7,.14);function u(C,N){let I=(J,gt)=>Math.exp(-((C-J)*(C-J))/(gt*gt)),B=.028*(1-N),H=.062*I(.14+B,.059)-.039*I(.21+B,.032)+.053*I(.28+.033*N,.051)-.025*I(.34+.038*N,.029)+.026*I(.41+.02*N,.068)-.012*I(.51,.056)+.01*I(.72-.026*N,.16),k=(N-.075-.2*(.97-C))/.031,st=.022*Math.exp(-k*k)*I(.78,.22),W=.005*Math.sin(30*C+.6*N)*Math.sin(Math.PI*C),j=n-.016-(.67+.33*Math.sin(Math.PI*N))*(H+W)-.012*Math.sin(Math.PI*N)-st;return[t+o*C,hr(.428+.025*Math.sin(Lu*C+.3),s-.07,N),j]}let f=ai(i,Mn("#c5cdc2"),[t+o*.51,.477,n+.055],[o*.89,.077,.21],.033);f.name="Mattress behind the mesh",Bs(i,zM(),68,33,u,"Grey zippered mesh bed end"),Bs(i,h,177,10,(C,N)=>{let I=s-.206-.027*Math.sin(3.2*C)+.01*Math.sin(7*C)+.0025*Math.cos(Lu*53*C);return[t-.012+(o+.019)*C,hr(I,s+.015-.012*Math.sin(Math.PI*C),N),n-.047-.012*(1-N)-.006*Math.sin(4*Math.PI*C+.8*N)]},"Grey bed-end valance");let d=.074,p=.043,x=.964,m=.969,g=[],_=(C,N)=>{let I=u(C,N);return I[2]-=.009,I};for(let C=0;C<=12;++C)g.push(_(p,hr(m,.11,C/12)));for(let C=1;C<=9;++C){let N=hr(Math.PI,Math.PI*1.5,C/9);g.push(_(p+d+d*Math.cos(N),.11+.085*Math.sin(N)))}for(let C=1;C<=18;++C)g.push(_(hr(p+d,x-d,C/18),.025));for(let C=1;C<=9;++C){let N=hr(Math.PI*1.5,Lu,C/9);g.push(_(x-d+d*Math.cos(N),.11+.085*Math.sin(N)))}for(let C=1;C<=12;++C)g.push(_(x,hr(.11,m,C/12)));let v=new Le(g.map(Pl)),M=(C,N)=>{let I=v.getPointAt(C),B=v.getTangentAt(C),H=N/Math.hypot(B.x,B.y);return[I.x-B.y*H,I.y+B.x*H,I.z-.0015*(1-Math.min(1,Math.abs(N)/.012))]};Bs(i,a,112,4,(C,N)=>M(C,(N-.5)*.024),"Cream zipper binding");let S=g.map(([C,N,I])=>[C,N,I-.0033]);us(i,c,S,.0021,112).name="Ivory zipper piping";let b=[];for(let C of[-.008,.008]){let N=Math.floor(v.getLength()/.008);for(let I=0;I<N;I++)for(let B of[I/N,(I+.55)/N]){let H=M(B,C);b.push(H[0],H[1],H[2]-.0016)}}let y=new Kt;y.setAttribute("position",new ct(b,3));let E=new js(y,new Ts({color:"#a69c86"}));E.name="Twin backstitch rows",i.add(E);let[L,R,A]=_(x,.22);ai(i,l,[L,R,A-.007],[.014,.024,.011],.003),us(i,a,[[L,R-.006,A-.01],[L-.009,R-.025,A-.024],[L-.019,R-.035,A-.025],[L-.006,R-.024,A-.015]],.0022,14)}function HM(i,t){let e=ai(i,t.shell,[0,.39,0],[.425,.63,.264],.048);e.name="Upright ribbed grey suitcase";for(let n=-3;n<=3;n++)ai(i,t.rib,[n*.047,.383,.132],[.016,.464-.011*Math.abs(n),.01],.004);for(let n of[-.212,.212])for(let s of[.015,.04,.065])ai(i,t.rib,[n,.386,s],[.01,.432,.011],.004);for(let n of[-.027,-.015]){let s=[[-.159,.709,n],[.157,.709,n],[.202,.69,n],[.214,.649,n],[.214,.13,n],[.196,.092,n],[.156,.074,n],[-.155,.074,n],[-.197,.089,n],[-.213,.128,n],[-.213,.651,n],[-.199,.686,n],[-.159,.709,n]];us(i,t.trim,s,.004,65)}for(let n of[-.16,.16])for(let s of[-.085,.085]){ai(i,t.trim,[n,.078,s],[.046,.049,.04],.009);for(let r of[-.013,.013]){let o=Ll(i,new Ze(.03,.03,.016,16),t.trim,n+r,.032,s);o.rotation.z=Math.PI/2}}ai(i,t.trim,[.162,.193,-.132],[.025,.055,.008],.004),us(i,t.trim,[[-.075,.704,.015],[-.065,.736,.015],[.065,.736,.015],[.075,.704,.015]],.009,16)}function kp(i,t,e,n,s){let r=[0,1,2].map(a=>new Le(e.map(c=>Pl(c[a])),!1,"centripetal")),o=(a,c)=>{let l=r.map(g=>g.getPoint(c)),h=Math.max(0,1-2*a),u=Math.max(0,2*a-1),f=1-h-u,d=l[0].multiplyScalar(h).addScaledVector(l[1],f).addScaledVector(l[2],u),p=Math.PI*a,x=(Math.sin(24*a+3.1*c+s)+.42*Math.sin(45*a-3.8*c+s))*.007*Math.sin(p),m=Ht.smoothstep(c,.47,.78);return d.y+=(1-.68*m)*x,d.z-=m*x,d.toArray()};return Bs(i,t,48,36,o,n),o}function Gp(i,t,e,n,s){let r=[0,1].map(h=>new Le(n.map(u=>Pl(u[h])))),o=(h,u)=>{let f=r[0].getPoint(u).lerp(r[1].getPoint(u),h),d=Math.sin(Math.PI*h)*(.004+.004*Math.sin(11.2*u+2*h)**2),p=.003*Math.sin(27*u+2.8*h)*Math.sin(Math.PI*h);return f.y+=d+p,f.z-=d*.7,f.toArray()};Bs(i,t,14,30,o,s);let a=Array.from({length:11},(h,u)=>o(u/10,1));us(i,e,a,.0022,16),Bs(i,e,14,2,(h,u)=>{let[f,d,p]=o(h,1);return[f,d-.009*u,p+.004*u]},"Flattened cuff turned under");let l=Array.from({length:19},(h,u)=>o(.045,u/18));us(i,e,l,.0015,27)}function kM(i,t){let e=kp(i,t.coatDark,[[[-.208,.654,.088],[-.039,.687,.115],[.153,.674,.119]],[[-.201,.696,.075],[-.024,.716,.088],[.178,.704,.074]],[[-.213,.698,-.022],[-.03,.734,.002],[.172,.713,-.046]],[[-.216,.657,-.105],[-.025,.711,-.106],[.179,.681,-.125]],[[-.21,.571,-.149],[-.015,.642,-.146],[.16,.618,-.149]],[[-.198,.416,-.151],[.004,.446,-.153],[.145,.526,-.153]],[[-.174,.316,-.157],[-.045,.27,-.158],[.117,.412,-.153]]],"Dark jacket beneath outer coat",.6),n=kp(i,t.coat,[[[-.181,.688,.118],[.024,.711,.133],[.179,.671,.116]],[[-.2,.713,.074],[.011,.743,.079],[.206,.694,.09]],[[-.212,.718,-.031],[.032,.755,.007],[.22,.678,.005]],[[-.206,.712,-.084],[.067,.73,-.094],[.23,.635,-.066]],[[-.171,.684,-.133],[.075,.672,-.146],[.234,.598,-.101]],[[-.094,.624,-.154],[.104,.535,-.161],[.221,.507,-.139]],[[-.06,.585,-.162],[.116,.456,-.16],[.222,.428,-.146]]],"Olive coat draped over luggage",2.8);for(let[r,o]of[[n,t.seam],[e,t.coatDark]]){let a=Array.from({length:29},(c,l)=>r(l/28,1));us(i,o,a,.002,32)}let s=Array.from({length:25},(r,o)=>n(0,o/24));us(i,t.seam,s,.002,32),Gp(i,t.coat,t.seam,[[[.172,.736,.048],[.135,.746,.115]],[[.085,.762,-.023],[.045,.758,.051]],[[-.041,.748,-.056],[-.087,.742,.018]],[[-.14,.727,-.107],[-.194,.723,-.047]],[[-.152,.672,-.14],[-.201,.678,-.123]],[[-.105,.629,-.155],[-.169,.606,-.153]],[[-.083,.591,-.161],[-.142,.571,-.156]]],"Sleeve bent across the top of the case"),Gp(i,t.coat,t.seam,[[[.123,.744,.061],[.113,.744,-.055]],[[.193,.718,.071],[.197,.723,-.036]],[[.222,.65,.061],[.229,.653,-.035]],[[.236,.566,.036],[.235,.552,-.057]],[[.228,.506,-.01],[.228,.483,-.095]],[[.215,.487,-.085],[.211,.449,-.138]],[[.177,.479,-.143],[.18,.431,-.155]]],"Sleeve hanging across the suitcase corner")}function GM(i,t,e,n,s,r){let o=Mn("#91765a"),a=Mn("#dfd9c7"),c=new Xt;c.position.set(t,0,e),c.rotation.y=.06,i.add(c),c.name="Open bedside carton";let l=.005;ai(c,o,[0,.022,0],[n-.005,.009,r-.005],.001);for(let h of[-1,1]){ai(c,a,[h*(n-l)/2,s/2,0],[l,s,r],.001),ai(c,a,[0,s/2,h*(r-l)/2],[n,s,l],.001);let u=ai(c,o,[0,s+.028,h*(r/2+.01)],[n-.004,.06,l],.001);u.rotation.x=h*.38}ai(c,Mn("#718369"),[.014,.093,-r/2-.0015],[.085,.022,.0014],5e-4)}function VM(i,t,e){let n=Mn("#bbab92"),s=Mn("#a99577"),r=new Xt;r.position.set(t,0,e),r.rotation.y=.14,i.add(r);let o=.147,a=.108,c=.257;for(let l of[-1,1])Bs(r,n,18,12,(h,u)=>[(h-.5)*(o+.027*u),u*(c+.009*Math.sin(5*h)),l*(a*(.34+.16*u)+.004*Math.cos(7*h+u))],"Paper shopping bag"),Bs(r,n,12,10,(h,u)=>[l*((o+.027*u)*.5-.019*(1-Math.abs(2*h-1))*u),u*(c-.014*Math.sin(Math.PI*h)),(h-.5)*a*(.68+.32*u)],"Paper bag gusset"),us(r,s,[[-.034,c,l*.048],[-.035,.302,l*.05],[-.011,.324,l*.052],[.016,.324,l*.052],[.035,.3,l*.05],[.034,c,l*.048]],.0032)}function Wp(i){let t={shell:Mn("#676763",.57),rib:Mn("#70706a",.6),trim:Mn("#2c2e2d"),seam:Mn("#464841"),coat:An(Mn("#4d5046",.94),"woven",5,5,.17),coatDark:An(Mn("#262726",.98),"woven",6,6,.17)},e=new Xt;e.name="Desk-side bed luggage",e.position.set(.904,0,-1.137),e.rotation.y=-.115,i.add(e),HM(e,t),kM(e,t),GM(i,.543,-1.097,.174,.298,.213),VM(i,1.249,-1.108);let n=ai(i,Mn("#bca481"),[1.478,.295,-1.113],[.017,.583,.227],.002);n.rotation.z=.095,n.name="Wood board resting against the wall"}var bi=1.2,Rn=-.9,Qe=.55,ci=1.53,Cn=1.47,ur=Math.PI*2,WM=new Be(1,1,1),XM=new ii(1,16,10),qM=new Ze(1,1,1,12);function ds(i,t,e,n,s,r,o,a){let c=new It(WM,t);return c.position.set(e,n,s),c.scale.set(r,o,a),c.castShadow=!0,c.receiveShadow=!0,i.add(c),c}function Fl(i,t,e,n,s,r,o,a){let c=new It(XM,t);return c.position.set(e,n,s),c.scale.set(r,o,a),c.castShadow=!0,c.receiveShadow=!0,i.add(c),c}function vi(i,t,e,n,s,r=1,o=0){let a=[],c=[],l=[],h=[];for(let d=0;d<=n;d++)for(let p=0;p<=e;p++){let x=p/e,m=d/n,[g,_,v,M=1]=s(x,m);if(a.push(g,_,v),c.push(M,M,M),l.push(o+x*r,m),d<n&&p<e){let S=d*(e+1)+p;h.push(S,S+1,S+e+1,S+1,S+e+2,S+e+1)}}let u=new Kt;u.setAttribute("position",new ct(a,3)),u.setAttribute("color",new ct(c,3)),u.setAttribute("uv",new ct(l,2)),u.setIndex(h),u.computeVertexNormals();let f=new It(u,t);return f.castShadow=!0,f.receiveShadow=!0,i.add(f),f}function Uu(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0,i/4294967296)}function Xp(i,t,e,n,s,r=0){i.fillStyle=s,i.beginPath();for(let o=0;o<10;o++){let a=r-Math.PI/2+o*Math.PI/5,c=n*(o%2?.46:1),l=t+Math.cos(a)*c,h=e+Math.sin(a)*c;o===0?i.moveTo(l,h):i.lineTo(l,h)}i.closePath(),i.fill()}function Du(i,t,e,n,s=0){let r=[];for(let a=0;a<10;a++){let c=s-Math.PI/2+a*Math.PI/5,l=a%2?.56*n:n;r.push([t+Math.cos(c)*l,e+Math.sin(c)*l])}i.beginPath(),r.forEach(([a,c],l)=>l?i.lineTo(a,c):i.moveTo(a,c)),i.closePath();let o=i.createLinearGradient(t-.45*n,e-n,t+.56*n,e+n);o.addColorStop(0,"#fff3ad"),o.addColorStop(.52,"#f2d356"),o.addColorStop(1,"#d4a638"),i.fillStyle=o,i.fill(),i.beginPath(),i.moveTo(...r[0]),i.lineTo(...r[1]),i.lineTo(...r[2]),i.lineTo(t-.09*n,e-.06*n),i.closePath(),i.fillStyle="rgba(255,249,201,.52)",i.fill()}function YM(i,t,e,n){i.save(),i.translate(t,e),i.scale(n,n);let s=(l,h)=>{i.fillStyle=h,i.fill(new Path2D(l))};s("M-12 32 C-25 18 -47 -19 -44 -45 C-43 -59 -36 -66 -25 -61 C-17 -59 -13 -52 -15 -48 C-20 -45 -28 -55 -32 -50 C-39 -41 -29 -16 -18 2 L-4 24Z","#d9d8cd");let r=i.createLinearGradient(-20,0,21,-4);r.addColorStop(0,"#d3d3c8"),r.addColorStop(.37,"#f1f1e5"),r.addColorStop(.77,"#faf9e9"),r.addColorStop(1,"#dedfd2"),s("M-18 25 Q-22 3 -15 -18 L-9 -37 Q-17 -53 -15 -70 L-1 -64 Q5 -67 11 -63 L18 -69 Q21 -61 18 -53 Q25 -44 17 -35 L11 -29 Q11 -16 18 2 Q21 16 14 35 L13 65 Q8 59 3 41 Q-2 34 -4 43 L-6 55 Q-14 51 -18 25Z",r),s("M-13 -66 L-6 -61 L-12 -57Z M12 -59 L16 -64 L15 -56Z","#beaea0"),i.strokeStyle="#414443",i.lineCap="round",i.lineWidth=1.15;for(let[l,h,u,f,d,p]of[[-4,-47,-2,-43,0,-46],[8,-48,10,-45,12,-49],[3,-40,5,-39,6,-42],[3,-40,2,-38,0,-39]])i.beginPath(),i.moveTo(l,h),i.quadraticCurveTo(u,f,d,p),i.stroke();s("M2 -43 L7 -44 L4 -40Z","#4b4643"),i.lineWidth=.75;for(let[l,h,u,f]of[[-4,-40,-13,-43],[-4,-38,-13,-38],[11,-42,18,-45],[11,-39,20,-40]])i.beginPath(),i.moveTo(l,h),i.lineTo(u,f),i.stroke();Du(i,22,-7,31,.18),s("M-7 -23 Q-1 -17 5 -9 Q15 -2 29 -2 Q36 -3 34 1 Q31 6 22 5 Q9 4 -1 -2 Q-8 -9 -11 -15Z","#e7e7d9"),i.save(),i.translate(49,14);let o=new Path2D("M2 9 Q0 7 1 4 Q3 1 17 1 L31 2 Q37 2 37 5 L36 9 L33 9 Q33 13 37 18 Q42 23 42 32 L42 64 Q42 68 39 69 Q22 72 0 69 Q-4 69 -4 65 L-4 33 Q-4 24 1 19 Q6 12 5 9Z");i.save(),i.clip(o);let a=i.createLinearGradient(-4,0,42,0);a.addColorStop(0,"rgba(203,211,198,.54)"),a.addColorStop(.14,"rgba(176,195,185,.25)"),a.addColorStop(.48,"rgba(226,232,212,.17)"),a.addColorStop(.87,"rgba(178,194,183,.33)"),a.addColorStop(1,"rgba(226,227,205,.63)"),i.fillStyle=a,i.fillRect(-6,0,50,74);let c=Uu(1213);for(let l=0;l<28;l++){let h=-3+c()*46,u=43+c()*29;Xp(i,h,u,3+c()*4,["#ead16c","#eddaa0","#d4b463","#f8ebbd","#d9c393"][l%5],c())}for(let[l,h,u]of[[5,29,3.7],[16,18,3.2],[30,13,2.7],[29,35,4.2]])Xp(i,l,h,u,"#f6e5a3",.12);i.restore(),i.lineWidth=1,i.strokeStyle="rgba(221,225,211,.72)",i.stroke(o),i.strokeStyle="#c5cbb9",i.beginPath(),i.ellipse(19,5,17.1,3.3,.015,0,ur),i.stroke(),i.strokeStyle="rgba(249,248,221,.62)",i.beginPath(),i.moveTo(0,31),i.quadraticCurveTo(-1,46,0,61),i.stroke(),i.restore(),i.restore()}function qp(i,t){let e=new cs(i);return e.wrapS=ln,e.anisotropy=4,t&&(e.colorSpace=ve),e}function Yp(i){if(typeof document>"u")return{};let t=i==="night",e=t?640:1120,n=t?744:618,s=()=>{let g=document.createElement("canvas");return g.width=e,g.height=n,g},r=s(),o=s(),a=r.getContext("2d"),c=o.getContext("2d");if(!a||!c)return{};let l=Uu(t?741:623),h=a.createImageData(e,n),u=c.createImageData(e,n);for(let g=0;g<n;g++)for(let _=0;_<e;_++){let v=(g*e+_)*4,M=l(),S=(_&1?-.4:.4)+(g%3===0?.5:-.2),b=1.15*Math.sin(_*.016+Math.sin(g*.014))+.68*Math.sin(_*.048+g*.011),y=S*1.15+(M-.5)*4.3+b;h.data[v]=(t?19:31)+y,h.data[v+1]=31+y,h.data[v+2]=(t?39:32)+y;let E=128+S*2+(M-.5)*6;u.data[v]=u.data[v+1]=u.data[v+2]=E,u.data[v+3]=h.data[v+3]=255}if(a.putImageData(h,0,0),c.putImageData(u,0,0),t){for(let g=0;g<44;g++){let _=l()*e,v=12+l()*(n-24),M=2.3+l()**2*6.9;g%3?Du(a,_,v,M,l()*.7):(a.fillStyle="#d7deca",a.beginPath(),a.moveTo(_,v-M*.78),a.quadraticCurveTo(_+.3*M,v-.1*M,_+.59*M,v),a.lineTo(_,v+.88*M),a.lineTo(_-.52*M,v+.12*M),a.closePath(),a.fill())}for(let[g,_,v,M]of[[.06,.39,14,-.13],[.24,.23,16,.19],[.4,.53,13,-.2],[.58,.31,17,.06],[.76,.72,15,-.05],[.91,.43,19,.14]]){let S=g*e,b=_*n;a.lineWidth=1.15,a.strokeStyle="rgba(200,208,191,.63)",a.beginPath(),a.moveTo(S-2,0),a.bezierCurveTo(S+1,b*.32,S-2,b*.67,S,b),a.stroke(),Du(a,S,b+v*.35,v,M)}YM(a,.465*e,.747*n,1.59)}let f=(g,_,v,M,S,b,y,E)=>{g.beginPath(),g.moveTo(v,M),g.bezierCurveTo(v+S*.33,M+b*.18+y,v+S*.68,M+b*.8-y*.25,v+S,M+b),g.strokeStyle=_,g.lineWidth=E,g.lineCap="round",g.stroke()},d=t?32:185;for(let g=0;g<d;g++){let _=l()*e,v=l()*n,M=(.017+l()**1.55*.16)*e,S=(l()-.45)*M*.75,b=(l()-.5)*M*.22,y=t?.038:.05+l()*.065,E=.5+l()**2*1.9,L=a.createLinearGradient(_,v,_+M,v+S);L.addColorStop(0,"rgba(0,0,0,0)"),L.addColorStop(.33,"rgba(0,0,0,"+y+")"),L.addColorStop(.72,"rgba(0,0,0,"+y*.65+")"),L.addColorStop(1,"rgba(0,0,0,0)");let R=a.createLinearGradient(_,v,_+M,v+S);R.addColorStop(0,"rgba(207,209,206,0)"),R.addColorStop(.43,"rgba(207,209,206,"+y*.66+")"),R.addColorStop(1,"rgba(207,209,206,0)"),f(a,L,_,v,M,S,b,E*2.1),f(a,R,_,v-1.5,M,S,b,E),t||(f(c,"#777777",_,v,M,S,b,E*2.3),f(c,"#868686",_,v-1.1,M,S,b,E*.85))}if(!t)for(let[g,_]of Qp)for(let[v,M,S,b]of[[a,"rgba(155,156,151,.19)",-1.4,2.1],[a,"rgba(2,2,4,.30)",2,3.8],[c,"#8f8f8f",-1,2.4]]){v.strokeStyle=M,v.lineWidth=b,v.beginPath();for(let y=0;y<=112;y++){let E=y/112,L=(1-t0(E,g,_))*n+S;y===0?v.moveTo(0,L):v.lineTo(E*e,L)}v.stroke()}let p=c.getImageData(0,0,e,n).data,x=c.createImageData(e,n),m=t?.005:.012;for(let g=0;g<n;g++)for(let _=0;_<e;_++){let v=4*(g*e+_),M=m*(p[4*(g*e+(_+e-1)%e)]-p[4*(g*e+(_+1)%e)]),S=m*(p[4*(Math.min(n-1,g+1)*e+_)]-p[4*(Math.max(0,g-1)*e+_)]),b=1/Math.hypot(M,S,1);x.data[v]=127.5*(1+M*b),x.data[v+1]=127.5*(1+S*b),x.data[v+2]=127.5*(1+b),x.data[v+3]=255}return c.putImageData(x,0,0),{map:qp(r,!0),normalMap:qp(o,!1)}}function so(i,t={},e="plain"){let n=e==="black",s=e==="blue";return new Yo({color:t.map?16777215:i,...t,side:le,vertexColors:!0,roughness:n?.6:s?.7:.79,metalness:0,sheen:n?.34:s?.19:.14,sheenColor:n?"#687174":s?"#687981":"#d5ccbc",sheenRoughness:n?.55:.76,specularIntensity:n?.4:.36})}var Fu=[[.026,.015,.008,-.006],[.14,.035,.021,.017],[.205,.014,.013,-.035],[.303,.032,.022,.013],[.37,.01,.027,.016],[.491,.025,.009,-.026],[.559,.047,.025,.018],[.615,.013,.013,-.011],[.73,.022,.03,-.012],[.818,.037,.018,.025],[.89,.017,.012,-.021],[.972,.021,.024,-.01]],Nu=[[.03,.024,.019,.009],[.124,.043,.023,-.012],[.206,.023,.012,.022],[.324,.051,.02,-.023],[.437,.028,.018,.029],[.491,.018,.009,.014],[.61,.037,.026,-.019],[.734,.053,.02,.008],[.842,.022,.014,-.019],[.923,.035,.021,.017]],tn=i=>Math.exp(-i*i);function Ul(i,t,e){let n=0;for(let[s,r,o,a]of e){let c=e===Fu,l=s+a*(1-t)+(c?.014:.007)*Math.sin(5.7*t+s*19)*Math.sin(Math.PI*t),h=(i-l)/r,u=c?.35+.65*Math.sin(s*19+t*2.05)**2:.69+.31*Math.sin(s*3+t*2.2)**2;Math.abs(h)<3.2&&(n+=o*(Math.exp(-h*h)-.57*tn((h+1.04)/.65))*u)}return n}function oo(i,t){let e=1;for(;e<t.length-1&&i>t[e];)e++;let n=Ht.clamp((i-t[e-1])/(t[e]-t[e-1]),0,1);return 4*n*(1-n)}var xa=[0,.107,.247,.367,.535,.664,.822,.932,1],ZM=(()=>{let i=Uu(59),t=[];for(let e=0;e<48;e++)t.push([i(),.15+i()*.83,(i()-.44)*2.75,.024+i()*.061,.0017+i()*.0029]);return t})(),Qp=[[.22,.8],[.48,2.4],[.735,4.1]];function t0(i,t,e){return t+.022*Math.sin(6*i+e)+.013*Math.sin(19*i+e)+.008*Math.sin(43*i+.8*e)}function Zp(i,t,e,n=0){let s=Rn+.023,r=bi-(i?.027:.055),o=Ht.lerp(s,r,t),a=1-e,c=Ul(t,e,i?Nu:Fu),l=Math.exp(-a*12),h=.005*l*Math.sin(t*295+2*Math.cos(46*t))*Math.sin(27*t+.3)**2,u=i?.006*Math.sin(24*t+2.1*e):.009*Math.sin(15*t+2*e)*Math.sin(3.2*e+9*t),f=0;if(!i){for(let[g,_]of Qp){let v=(e-t0(t,g,_))/.02,M=.012+.014*Math.sin(8*t+_)**2;f+=M*(tn(v)-.59*tn((v+.98)/.75))}for(let[g,_,v,M]of[[.13,.76,.52,.08],[.21,.63,-.44,.12],[.33,.42,.61,.11],[.43,.19,-.65,.12],[.56,.69,.5,.15],[.76,.48,-.83,.11],[.83,.34,.72,.09],[.91,.86,-.41,.1]]){let S=(t-g)/M,b=(e-_-(t-g)*v)/.024;Math.abs(S)<2.3&&Math.abs(b)<3.2&&(f+=.009*Math.exp(-S*S)*(Math.exp(-b*b)-.55*tn((b+1.1)/.7)))}for(let[g,_,v,M,S]of ZM){let b=(t-g)/M,y=(e-_-(t-g)*v)/.012;Math.abs(b)<2.3&&Math.abs(y)<3&&(f+=S*tn(b)*(tn(y)-.45*tn((y+.95)/.72)))}}let d=Qe-.009-c-h-u-f-n+(i?.021*e**5-.049*(1-Ht.smoothstep(e,0,.16)):0),p=.371-.15*tn((t-.027)/.13)-.032*tn((t-.27)/.15)+.0028*Math.cos(233*t),x=(i?.335:p)+.021*Math.sin(4.6*Math.PI*t+.8)+.016*Math.sin(10.7*t+.7)**2-.39*c,m=Cn+.002-(i?.028:.018)*oo(t,xa)+.003*Math.sin(152*t)*l-(i?0:.02*Math.sin(Math.PI*t)**2);return[d,Ht.lerp(x,m,e),o,.91-1.08*c+.033*e]}function JM(i,t,e){if(t){let s=vi(i,e,134,30,(r,o)=>Zp(!0,r,o),2.06,-.09);s.name="Printed navy side curtain";return}let n=[[0,.354,0],[.343,.706,.003],[.696,1,.007]];for(let[s,r,o]of n){let a=(c,l)=>{let h=Ht.lerp(s,r,c),u=Zp(!1,h,l,o);return u[0]-=.004*tn((1-c)/.028)*(.72+.28*Math.sin(l*8+h*29)),u};vi(i,e,58,51,a,r-s,s).name="Overlapping blackout panel",r<1&&vi(i,e,2,51,(c,l)=>{let h=a(1,l);return h[0]+=.014*c,h[2]-=.006*c,h[3]*=.8,h},.004,r-.004)}}function Dl(i,t,e){let n=oo(i,xa),s=Math.sin(Math.PI*t),r=Math.sin(Math.PI*i),o=Cn+.016-(e?.077:.043)*s*(.37+.63*r);e&&(o-=.056*t*t*n+.015*(1-t)*(1-t)*n);for(let[a,c,l]of[[.06,.2,.013],[.3,-.15,.01],[.64,.16,.014],[.91,-.22,.015]]){let h=a+c*(1-t),u=(i-h)/(.016+.019*(1-t));o+=l*tn(u)*s*(.45+.55*t)}return o+.0028*Math.sin(23*i+t*7)*s}function KM(i,t,e){let n=t?e.grayCanopy:e.darkCanopy,s=Rn-.012,r=bi+.008;if(vi(i,n,94,30,(o,a)=>[Ht.lerp(Qe-.025,ci,a),Dl(o,a,t),Ht.lerp(s,r,o),.95-.045*Math.sin(Math.PI*a)*oo(o,xa)]),t){let o=[[.023,.033,.036,.018],[.074,.012,.021,-.007],[.19,.019,.007,.008],[.347,.045,.01,-.029],[.49,.014,.014,.021],[.62,.042,.02,-.017],[.755,.023,.031,.013],[.824,.011,.012,-.013],[.97,.04,.018,.01]];vi(i,n,184,12,(a,c)=>{let l=Ht.lerp(s,r,a),h=Ul(a,c,o),u=Dl(a,0,!0),f=.097+.098*tn((a-.018)/.073)+.048*tn((a-.46)/.2)+.06*tn((a-.87)/.1),d=.0028*(1-Math.cos(ur*90*a));return[Qe-.025-(1-c)*(.014+h)-.007*Math.sin(Math.PI*c),u-(1-c)*(f+.3*h+d),l,.95+.04*c-.6*h]})}for(let[o,a]of[[s,-1],[r,1]]){if(!t&&a<0){Vp(i,Qe,ci,Rn,Cn);continue}let c=(ci-Qe)/1,l=t?e.blueCurtain:n;vi(i,l,66,29,(h,u)=>{let f=Ht.lerp(Qe+.006,ci-.004,h),d=Ul(h,u,t?Nu:Fu)*(t?.7:.25),p=o+a*((t?.021-.031*u**5:.01)+d),x=(t?.326:.389)+.023*Math.sin(4.5*h+.8)-.3*d,m=t?Dl(a===1?1:0,h,!0)-.043-.018*oo(h,[0,.21,.41,.64,.8,1]):Cn-.005-.011*oo(h,[0,.21,.41,.64,.8,1]);return[f,Ht.lerp(x,m,u),p,.91+.038*u-.8*d]},t?c*a:.46,t?a===1?.03:1.02:.34),vi(i,n,94,10,(h,u)=>{let f=Ht.lerp(Qe-.025,ci,h),d=Dl(a===1?1:0,h,t),p=t?.08+.094*tn((h-.045)/.14)+.036*tn((h-.46)/.24)+.032*tn((h-.95)/.16):.17+.018*tn((h-.52)/.32),x=Ul(h,u,Nu)*.7,m=o+a*(.006+(1-u)*(.018+x)+.007*Math.sin(Math.PI*u));return[f,d-(1-u)*(p+.003*(1-Math.cos(ur*45*h))),m,.92+.065*u]})}if(!t){for(let[f,d]of[[s,s+.09],[r-.13,r]])vi(i,n,10,10,(p,x)=>{let m=Ht.lerp(f,d,p);return[Qe+.013+.004*Math.sin(9*p+x),Ht.lerp(.39,Cn+.005,x),m,.86+.09*x]});let o=(f,d)=>{let p=.083+.165*d,x=Qe-.018+f*p,m=Cn+.012+.068*tn((f-.71)/.36)-.025*f,g=Ht.lerp(1.14+.18*f,m,d),_=.025*tn((f-.19-.14*d)/.16)-.009*tn((f-.68+.1*d)/.12),v=s-.056-_-.012*(1-f)*(1-d);return[x,g,v,.84+.12*d-.7*_]};vi(i,e.blackCurtain,42,23,o,.13,.66),vi(i,e.patch,10,8,(f,d)=>{let p=o(.61+.29*f,.28+.18*d);return p[2]-=.0016,p}).name="Sewn eyelet patch";let[a,c,l]=o(.8,.377),h=new It(new Fn(.0079,.0024,7,24),e.metal);h.position.set(a,c,l-.0039),i.add(h);let u=new It(new Rs(.0061,20),e.blackCurtain);u.rotation.y=Math.PI,u.position.set(a,c,l-.0032),i.add(u)}}function ga(i,t,e,n,s,r,o,a){let c=new It(qM,t);c.position.set(e,n,s),c.scale.set(r,o,r),a==="x"&&(c.rotation.z=Math.PI/2),a==="z"&&(c.rotation.x=Math.PI/2),c.castShadow=!0,c.receiveShadow=!0,i.add(c)}function $M(i,t,e){let n=[];for(let[a,c]of xa.entries()){let l=Ht.lerp(Rn+.018,bi-.018,c);a%2===0&&n.push([Qe+.003,Cn+.006,l,0]),e&&n.push([ci-.024,Cn+.023,l,0])}for(let a of[Rn+.01,bi-.012])for(let c of[0,.24,.52,.77,1])n.push([Ht.lerp(Qe+.006,ci-.026,c),Cn+.008,a,Math.PI/2]);let s=new Fn(.014,.0023,6,18),r=new Yn(s,t,n.length),o=new Pe;n.forEach(([a,c,l,h],u)=>{o.position.set(a,c,l),o.rotation.set(.08*Math.sin(u*1.7),h,.09*Math.cos(2.3*u)),o.scale.set(1,1.18,1),o.updateMatrix(),r.setMatrixAt(u,o.matrix)}),r.castShadow=!0,i.add(r)}function Jp(i,t,e,n,s,r,o){vi(i,t,2,9,(a,c)=>{let l=1-c,h=l*2.8+o;return[e+l*.014*Math.sin(h)+(a-.5)*.01*Math.cos(h),n-r*l,s+l*.014*Math.cos(h)+(a-.5)*.01*Math.sin(h),.93+.07*c]})}function ro(i,t,e,n){let s=new Le(e.map(o=>new D(...o))),r=new It(new Je(s,8,n,5,!1),t);return r.castShadow=!0,i.add(r),r}function Nl(i,t,e,n,s=0){let r=new Sn,o=-.133-s,a=.13+s,c=.05+s;r.moveTo(o,-.009),r.bezierCurveTo(o,-c*.8,-.106,-c,-.073,-c),r.bezierCurveTo(-.004,-c,.018,-.71*c,.058,-.8*c),r.bezierCurveTo(.107,-c*.92,a,-c*.75,a,-.008),r.bezierCurveTo(a,c*.65,.114,c*.84,.071,c*.89),r.bezierCurveTo(.04,c*.88,.007,c*.77,-.038,c*.93),r.bezierCurveTo(-.092,c*1.16,o,c*.9,o,-.009),r.closePath();let l=new Zn(r,{depth:n,steps:1,bevelEnabled:!0,bevelThickness:.0017,bevelSize:.0017,bevelSegments:2,curveSegments:10});l.rotateX(Math.PI/2);let h=new It(l,t);h.position.y=e,h.castShadow=!0,h.receiveShadow=!0,i.add(h)}function Kp(i,t,e,n){let s=[],r=[];e.forEach(([l,h,u],f)=>{for(let d=0;d<=18;d++){let p=d*Math.PI/18;if(s.push(l,n+u*Math.sin(p)**.8,h*Math.cos(p)),f<e.length-1&&d<18){let x=f*19+d;r.push(x,x+18+1,x+1,x+1,x+18+1,x+18+2)}}});let a=new Kt;a.setAttribute("position",new ct(s,3)),a.setIndex(r),a.computeVertexNormals();let c=new It(a,t);c.castShadow=!0,c.receiveShadow=!0,i.add(c)}function $p(i,t,e){let s=[[.067,.058,.045],[.031,.046,.047],[-.03,.052,.047],[-.008,.036,.047],[.035,.037,.046],[.073,.052,.043]].flatMap(([o,a,c])=>[o,a,e*c]),r=new Kt;r.setAttribute("position",new ct(s,3)),r.setIndex([0,1,5,1,4,5,1,2,4,2,3,4]),r.computeVertexNormals(),i.add(new It(r,t))}function jM(i,t){let e=[[.07,.067,.044,.034],[.073,.065,.045,.055],[.076,.06,.043,.083],[.076,.056,.042,.092],[.075,.051,.038,.096],[.074,.043,.031,.089],[.074,.039,.028,.067],[.074,.032,.023,.047]],n=32,s=[],r=[];for(let c=0;c<e.length;c++){let[l,h,u,f]=e[c];for(let d=0;d<n;d++){let p=ur*d/n,x=Math.cos(p),m=c===0?0:.01*x;if(s.push(l+h*x,f+m,u*Math.sin(p)),c+1<e.length){let g=c*n+d,_=c*n+(d+1)%n;r.push(g,g+n,_,_,g+n,_+n)}}}let o=new Kt;o.setAttribute("position",new ct(s,3)),o.setIndex(r),o.addGroup(0,5*n*6,0),o.addGroup(5*n*6,2*n*6,1),o.computeVertexNormals();let a=new It(o,[t.shoe,t.inner]);a.name="Padded black heel and recessed collar",a.castShadow=a.receiveShadow=!0,i.add(a),Fl(i,t.inner,.074,.049,0,.036,.004,.026)}function QM(i,t){for(let[e,n]of[[.73,-.19],[.82,.07]]){let s=new Xt;s.position.set(.458,0,Rn+(bi-Rn)*e),s.rotation.y=n,i.add(s),Nl(s,t.rubber,.013,.01),Nl(s,t.slipper,.022,.009),Fl(s,t.footbed,.044,.023,0,.078,.008,.037);for(let r of[-1,1])for(let o=-2;o<=2;o++){let a=.044+o*.02,c=.025*(1-.11*Math.abs(o));ro(s,t.tread,[[a-r*.014,.028,-c],[a,.032,0],[a+r*.014,.028,c]],9e-4)}Kp(s,t.slipper,[[-.132,.018,.009],[-.119,.039,.027],[-.093,.046,.043],[-.056,.047,.051],[-.027,.043,.05]],.023),ro(s,t.tread,[[-.028,.024,-.043],[-.028,.059,-.029],[-.028,.073,0],[-.028,.059,.029],[-.028,.024,.043]],.0023)}for(let[e,n]of[[.164,1.24],[.331,-1.3]]){let s=new Xt;s.position.set(.422,0,Rn+(bi-Rn)*e),s.rotation.y=n,i.add(s),Nl(s,t.shoe,.014,.011,.001),Nl(s,t.sole,.029,.015),s.name="Two-tone running shoe",Kp(s,t.trainerUpper,[[-.131,.014,.004],[-.119,.038,.017],[-.096,.049,.029],[-.064,.05,.034],[-.041,.048,.038],[-.017,.047,.046],[.012,.045,.052],[.04,.043,.05]],.032),jM(s,t);let r=Fl(s,t.meshToe,-.006,.079,0,.054,.009,.027);r.rotation.z=.33;for(let o of[-1,1]){let a=[[-.056,.056,.031],[-.037,.067,.029],[-.012,.075,.027],[.017,.084,.027],[.038,.082,.032]];ro(s,t.shoe,a.map(([l,h,u])=>[l,h,o*u]),.005);let c=[[-.113,.05,.029],[-.094,.055,.038],[-.071,.054,.044],[-.044,.052,.045]];ro(s,t.sole,c.map(([l,h,u])=>[l,h,o*u]),.0012)}for(let o=0;o<4;o++){let a=-.045+o*.018,c=.064+o*.0055;ro(s,t.lace,[[a,c,-.025],[a+.005,c+.008,-.012],[a+.014,c+.006,.016],[a+.015,c+.001,.024]],.0018),ro(s,t.lace,[[a,c,.024],[a+.008,c+.009,0],[a+.014,c+.002,-.023]],.0017)}$p(s,t.shoe,-1),$p(s,t.shoe,1)}}function jp(i,t,e){let n=new Xt,s=t===1;n.name=s?"Bed \u2014 navy star curtain":"Bed \u2014 black curtain",n.scale.x=t;let r=bi-Rn,o=(bi+Rn)/2,a=(Qe+ci)/2;ds(n,e.darkWood,a,.301,o,.985,.13,r),ds(n,e.mattress,a,.405,o,.96,.09,r-.04);let c=s?.152:.06,l=.378-c,h=c+l/2;ds(n,e.wood,Qe,h,o,.046,l,r+.025),ds(n,e.edge,Qe-.006,.387,o,.063,.031,r+.034);for(let f of[Rn+.013,bi-.013]){ds(n,e.wood,a,h,f,1.005,l,.038);for(let p of[Qe+.035,ci-.045])ds(n,e.darkWood,p,.161,f,.061,.316,.067),ga(n,e.metal,p,.94,f,.012,1.075,"y");let d=f<o?Rn+.01:bi-.012;ga(n,e.metal,a,Cn+.005,d,.007,.98,"x")}if(ga(n,e.metal,Qe+.003,Cn+.004,o,.0068,r,"z"),ga(n,e.metal,ci-.024,Cn+.023,o,.007,r,"z"),$M(n,e.metal,s),s){for(let f of[Rn-.018,bi+.015])ga(n,e.metal,Qe-.015,.934,f,.0103,1.083,"y"),Fl(n,e.metal,Qe-.015,Cn+.015,f,.017,.019,.017),Jp(n,e.grayCanopy,Qe-.04,Cn-.072,f+.022,.087,.5);Jp(n,e.grayCanopy,Qe-.04,Cn-.078,Rn+.105,.073,1.1)}for(let f of[.34,.67]){let d=Rn+r*f;ds(n,e.seam,Qe-.024,h,d,.002,l-.008,.004)}JM(n,s,s?e.blueCurtain:e.blackCurtain),KM(n,s,e);let u=vi(n,s?e.navyLining:e.darkCanopy,46,10,(f,d)=>{let p=Ht.lerp(Rn-.006,bi+.004,f),x=Math.sin(ur*(5.3*f+.12*Math.sin(4.2*f)+.06*(1-d))),m=ci-.003+.008*x*Math.sin(Math.PI*f),g=.387+.018*Math.sin(ur*1.65*f)+.008*x,_=s?Cn+.014-.076*oo(f,xa):Cn+.007+.003*Math.cos(ur*5.2*f);return[m,Ht.lerp(g,_,d),p,.87+.085*d+.026*x]});u.name="Plain wall-side curtain lining",ds(n,e.wood,ci-.012,h,o,.03,l,r+.02),ds(n,e.edge,ci-.012,.387,o,.038,.029,r+.024),s||(QM(n,e),Wp(n)),i.add(n)}function e0(){let i=new Xt;i.name="Curtained beds";let t=s=>new re({color:s,roughness:.79}),e=cr.clone();e.rotation=Math.PI/2,e.repeat.set(1.1,.7),e.needsUpdate=!0;let n={wood:new re({color:"#d1bd9f",map:e,roughness:.64}),edge:t("#dfc49b"),darkWood:t("#87725c"),mattress:t("#c7c2b1"),seam:t("#8a7b67"),metal:t("#dedfd8"),rubber:t("#797970"),slipper:t("#a7a599"),footbed:t("#868579"),tread:t("#969588"),inner:t("#191b1a"),sole:t("#d1d0c4"),shoe:t("#222729"),meshToe:t("#242829"),lace:t("#4d5150"),trainerUpper:t("#dbdace"),patch:so("#c7ae75"),blueCurtain:so("#131f27",Yp("night"),"blue"),blackCurtain:so("#1f1f20",Yp("black"),"black"),grayCanopy:An(so("#c6c5b6"),"woven",12,6,.2),darkCanopy:An(so("#9a9b94"),"woven",12,6,.16),navyLining:so("#1b2a32")};return jp(i,-1,n),jp(i,1,n),i}dn();dn();var _a=2*Math.PI;function Ou(i,t,e,n){let s=[],r=[];for(let[l,h]of e.entries())if(s.push(...h[0],...h[1]),l){let u=2*l-2;r.push(u,u+1,u+2,u+2,u+1,u+3)}let o=Array.from(r),a=s.length/3;s.push(...s.slice());for(let l=0;l<o.length;l+=3)r.push(a+o[l],a+o[l+2],a+o[l+1]);let c=new Kt;return c.setAttribute("position",new ct(s,3)),c.setIndex(r),c.computeVertexNormals(),t.mesh(i,c,n)}function Ol(i,t,e,n,s,r){return t.mesh(i,new Fn(e,s,5,42),r,0,0,n)}function n0(i,t,e,n,s,r,o){let{group:a,box:c,oval:l,can:h,mesh:u}=t,f=a(i,e,n,s,o?-.14:.1),d=o?"#b4b89a":"#858787",p=o?"#b4bd8f":"#54595b",x=o?"#b3be7c":"#8b9391",m=r*.22;l(f,0,.009,0,r*.68,.01,r*.37,d),c(f,0,m+.009,-.006,r*.22,.05,.02,d);let g=a(f,0,r+m,0);g.rotation.x=-.085;let _=-r*.21;Ol(g,t,r*.977,_,r*.032,d),Ol(g,t,r*.987,r*.125,r*.038,d),l(g,0,0,_,r*.245,r*.245,r*.22,p);for(let S=0;S<16;S++){let b=_a*S/16,y=Math.cos(b),E=Math.sin(b);t.rod(g,[r*.23*y,r*.23*E,_-r*.13],[r*.966*y,r*.966*E,_],r*.012,p),t.rod(g,[r*.979*y,r*.979*E,_],[r*.989*y,r*.989*E,r*.13],r*.015,d)}for(let S of[-1,1]){let b=S*r;t.cable(f,[[S*r*.4,.014,0],[S*r*.7,.019,0],[b,.045,0],[b,r+m,0]],r*.038,d,14);let y=h(g,b,0,0,r*.065,r*.09,p);y.rotation.z=Math.PI/2}for(let S=0;S<5;S++){let b=[];for(let y=0;y<=9;y++){let E=y/9,L=r*(.14+.7*E),R=_a*S/5+E*.75,A=.12+.39*Math.sin(Math.PI*E*.86);b.push([R-A,R+A].map((C,N)=>[L*Math.cos(C),L*Math.sin(C),r*(.12+.065*Math.sin(E*Math.PI)+N*.043)]))}Ou(g,t,b,x)}for(let S of o?[.59,.97]:[.48,.73,.95,1])Ol(g,t,r*S,r*(.34-.13*S*S),r*(S>.94?.026:.012),S>.96?d:p);let v=o?17:30;for(let S=0;S<v;S++){let b=[];for(let y=0;y<=8;y++){let E=y/8,L=r*(.14+.82*E),R=S*_a/v+.4*Math.sin(Math.PI*E*.85),A=Math.min(.043,.011*r/L);b.push([R-A,R+A].map(C=>[L*Math.cos(C),L*Math.sin(C),r*(.34-.13*E*E)]))}Ou(g,t,b,p)}let M=h(g,0,0,r*.34,r*.16,r*.057,o?d:"#414649");M.rotation.x=Math.PI/2,u(g,new Rs(r*.07,12),o?"#b8bd9e":"#a1a4a1",0,0,r*.374)}function tv(i,t,e,n,s){let r=t.group(i,e,n,s,-.05);t.roundBlock(r,0,.021,0,.116,.042,.081,.007,"#a5c9c6");for(let o=0;o<4;o++)t.box(r,0,.008+o*.006,.041,.102,.002,.0015,"paper");t.oval(r,0,.043,0,.034,.0016,.007,"#657e7c"),Ou(r,t,[[[-.026,.044,-.004],[.024,.044,.003]],[[-.032,.058,-.002],[.025,.067,.001]],[[-.043,.08,-.006],[.013,.077,-.002]],[[-.049,.083,-.004],[-.01,.084,-.004]]],"paper")}function ev(i,t){n0(i,t,-.327,1.1325,-.15,.101,!1),n0(i,t,-.148,1.1325,-.17,.062,!0),tv(i,t,-.364,1.1325,-.008);let{group:n,box:s,bottle:r,roundBlock:o,can:a,rod:c,oval:l}=t,h=n(i,.076,1.1325,-.162,.045);o(h,0,.069,0,.068,.138,.045,.011,"white"),s(h,0,.065,.024,.05,.044,.002,"#628398"),a(h,0,.145,0,.018,.015,"#43668a"),a(h,0,.157,0,.007,.013,"white"),o(h,.01,.166,0,.032,.008,.012,.003,"white");let u=n(i,.181,1.1325,-.158,-.08);r(u,0,0,0,.022,.143,"#c5c9b0","#99ae6c"),c(u,[0,.14,0],[.002,.166,0],.005,"#a5b380");for(let[p,x,m,g,_,v,M]of[[-.046,-.136,.018,.125,"#343536","#303333","#727370"],[.248,-.139,.019,.108,"#e2deca","#d0c9b4","#b8b09d"],[.302,-.135,.021,.115,"#bbb4a0","#a6977c","#918569"],[.044,-.047,.025,.101,"#e3ddd0","#af554c","#b89282"],[.117,-.05,.02,.095,"#dcded7","#d4d6c9","#83a0ac"],[.277,-.038,.024,.086,"#4d4944","#383431","#dccfbb"],[.365,-.04,.026,.093,"#45423f","#343537","#d7c6b9"],[-.086,-.041,.016,.039,"#a5af7c","white","#7d985c"]])r(i,p,1.1325,x,m,g,_,v),a(i,p,1.1325+g*.43,x,m*1.004,g*.32,M);let f=n(i,.353,1.1325,-.174,-.1);a(f,0,.009,0,.013,.018,"#384357"),o(f,0,.064,0,.042,.094,.021,.009,"#344454"),s(f,0,.114,0,.049,.006,.021,"#2a3645"),l(i,-.19,1.1325+.026,-.029,.042,.027,.027,"white"),o(i,.209,1.1325+.019,.006,.055,.038,.048,.005,"#bdaab1"),o(i,.149,1.1325+.016,.004,.054,.032,.043,.006,"charcoal"),o(i,.046,1.1325+.008,.003,.104,.014,.04,.006,"linen");let d=n(i,-.241,1.1325+.01,-.03,-.2);for(let[p,x]of["linen","white","grey"].entries())o(d,p*.004,.006+p*.009,0,.087-p*.008,.009,.048,.004,x);t.box(i,0,1.378,-.1,.39,.011,.031,"white"),t.cable(i,[[-.192,1.377,-.104],[-.33,1.364,-.103],[-.434,1.344,-.112],[-.433,1.224,-.113],[-.433,1.106,-.034],[-.412,1.101,-.019],[-.408,1.17,-.023]],.0021,"white",28),o(i,-.434,1.223,-.109,.014,.04,.009,.004,"white")}var Bu=new re({color:13294549,roughness:.22,metalness:.03,transparent:!0,opacity:.32,depthWrite:!1});Bu.name="Clear reusable bottle";var nv=new re({name:"Bottle water and meniscus",color:12440782,roughness:.12,transparent:!0,opacity:.19,depthWrite:!1}),iv=new re({name:"Desk spectacle lenses",color:13097172,side:le,transparent:!0,opacity:.13,roughness:.16,depthWrite:!1});function sv(i,t,e,n,s){let r=t.group(i,e,n,s),o=[[.003,.002],[.024,.002],[.029,.007],[.03,.014],[.03,.162],[.029,.173],[.025,.183],[.018,.19],[.017,.195],[.017,.213],[.015,.216],[.0135,.214],[.014,.192],[.024,.181],[.027,.168],[.027,.013],[.022,.009]],a=new gi(o.map(([l,h])=>new ot(l,h)),32);r.add(new It(a,Bu));let c=new It(new Ze(.0268,.0268,.089,32),nv);c.position.y=.056,r.add(c);for(let l=0;l<4;l++){let h=new It(new Fn(.0173,.0011,6,32),Bu);h.position.y=.196+l*.0047,h.rotation.x=Math.PI/2,h.rotation.y=.025,r.add(h)}t.cable(r,[[.017,.191,0],[.03,.189,.003],[.035,.169,.007],[.036,.122,.01],[.032,.105,.01],[.024,.109,.006],[.019,.145,.004]],.0014,"linen",20)}function rv(i,t,e,n,s){let r=t.group(i,e,n,s,-.2);r.rotation.x=-.13;for(let o of[-1,1]){let a=[];for(let l=0;l<=36;l++){let h=l*_a/36;a.push([o*.027+.0235*Math.cos(h),.015+.013*Math.sin(h),.007*Math.sin(h)])}let c=new It(new Rs(1,40),iv);c.scale.set(.0232,.0146,1),c.rotation.x=Math.atan2(.007,.013),c.position.set(o*.027,.015,0),r.add(c),t.oval(r,o*.05,.017,-.001,.0026,.0024,.003,"silver"),t.cable(r,a,.0014,"#676562",38),t.cable(r,[[o*.05,.019,0],[o*.056,.019,-.014],[o*.055,.012,-.072],[o*.051,.007,-.103],[o*.048,.002,-.11]],.0014,"#464446",16),t.oval(r,o*.005,.014,-.002,.002,.003,.0015,"#bdb8a8")}t.cable(r,[[-.005,.018,0],[-.003,.02,-.001],[.003,.02,-.001],[.005,.018,0]],.0013,"silver",7)}function ov(i,t){let{box:e,group:n,roundBlock:s,cable:r,rod:o,oval:a}=t,c=.786,l=n(i,.01,c+.006,-.189,-.04);l.rotation.x=-.18,s(l,0,.076,0,.215,.151,.009,.009,"graphite"),s(l,0,.076,.005,.203,.139,.002,.006,"#25292d"),e(l,0,.126,.0063,.196,.033,7e-4,"#272c2e"),a(l,0,.146,.006,.0018,.0018,.001,"graphite");let h=n(i,.006,c,-.214);for(let g of[-.056,.056])o(h,[g,0,-.022],[g,.09,.021],.0028,"graphite");let u=n(i,.182,c,.015,.024);s(u,0,.006,0,.327,.01,.201,.006,"silver"),s(u,0,.013,0,.327,.007,.201,.006,"#3c3b3e"),e(u,0,.01,.101,.301,.0018,.001,"#383739"),e(u,0,.0105,.102,.045,.003,.0015,"graphite");for(let g of[-1,1])o(u,[g*.085,.01,-.101],[g*.137,.01,-.101],.0045,"graphite");let f=n(i,.243,c,-.148,-.17);a(f,0,.01,0,.033,.012,.048,"#ae8580"),a(f,0,.018,-.003,.033,.018,.047,"#dfb2aa"),r(f,[[0,.031,-.031],[0,.035,-.02],[5e-4,.036,-.009]],8e-4,"#a37b79",8),a(f,0,.034,-.012,.0031,.0028,.008,"#b78e89"),sv(i,t,-.373,c,.055);let d=n(i,-.297,c,-.145,-.07);s(d,0,.011,0,.166,.022,.056,.009,"white");for(let g of[-.059,-.024,.014,.054])for(let _ of[-1,1])e(d,g+_*.004,.0232,.006,.002,.0014,.008,"graphite");for(let g of[-.048,.036])s(d,g,.035,-.001,.028,.037,.027,.004,"black");let p=c+.003;for(let[g,_,v]of[[[[-.342,.831,-.134],[-.333,.837,-.117],[-.303,.811,-.085],[-.254,p,.092],[-.137,p,.164],[-.105,p,.101],[-.216,p,.052],[-.144,p,-.122]],"black",.0027],[[[-.267,.835,-.146],[-.232,.823,-.119],[-.159,p,-.098],[-.072,p,-.067],[-.002,p,-.055],[.042,p,-.079]],"graphite",.0024],[[[-.084,.812,-.191],[-.131,p,-.149],[-.197,p,-.062],[-.17,p,.075],[-.248,p,.135],[-.306,p,.1],[-.218,p,.038]],"#777d80",.0018]])r(i,g,v,_,32);let x=n(i,-.225,c+.001,.11,.13);e(x,0,.001,0,.135,.0018,.085,"paper"),e(x,.003,.0028,.002,.126,.0016,.083,"white").rotation.y=-.075;let m=n(i,-.053,c+.001,.106,-.06);s(m,0,.037,0,.046,.073,.036,.002,"#e4dfcd"),e(m,0,.07,5e-4,.047,.006,.037,"#697e63"),e(m,0,.027,.0185,.039,.014,.0011,"#b39a6f"),o(m,[.005,.073,0],[.013,.115,.003],.0018,"white"),rv(i,t,.314,c+.002,.203)}function av(i,t,e,n,s,r,o,a){let c=t.group(i,e,0,n,s);t.oval(c,0,.022,-.001,.043,.017,.103,a),t.oval(c,0,.038,-.012,.041,.026,.096,r),t.oval(c,0,.054,.032,.039,.041,.059,r),t.oval(c,0,.085,.038,.025,.006,.033,"charcoal"),t.oval(c,0,.058,.08,.029,.022,.012,o),t.roundBlock(c,0,.066,.086,.022,.017,.006,.003,o);for(let l=0;l<3;l++){let h=-.034+l*.012,u=.059+l*.0046;for(let f of[-1,1])t.rod(c,[f*.017,u,h],[-f*.014,u+.004,h+.01],.002,"linen",5)}for(let l of[-1,1])t.cable(c,[[l*.032,.05,.061],[l*.04,.047,.034],[l*.041,.052,-.004],[l*.037,.047,-.045]],.0023,o,9)}function cv(i,t){let e=t.group(i,-.607,0,.036),n=[[0,.009],[.064,.009],[.075,.016],[.089,.242],[.089,.25],[.082,.253],[.079,.245],[.063,.022],[0,.022]];t.mesh(e,new gi(n.map(r=>new ot(...r)),22),"graphite");let s=Ol(e,t,.086,0,.004,"#3d4040");s.rotation.x=Math.PI/2,s.position.y=.245,t.oval(e,0,.225,0,.071,.015,.071,"#414242");for(let[r,o]of["paper","#80916a","#ba966a","white"].entries())t.roundBlock(e,-.037+r*.022,.239,.024*Math.sin(r*2),.052,.017,.035,.006,o).rotation.set(.23*r,.7*r,.27*r)}function lv(i,t){let e=[],n=[],s=[],o=[[.453,.75],[.456,.93],[.466,1],[.478,1.015],[.489,.97],[.496,.81],[.501,.48]];for(let[l,[h,u]]of o.entries())for(let f=0;f<56;f++){let d=_a*f/56,p=Math.cos(d),x=Math.sin(d),m=.199*u*Math.sign(p)*Math.pow(Math.abs(p),.58),g=.19*u*Math.sign(x)*Math.pow(Math.abs(x),.58),_=h+.002*(l/o.length)*Math.cos(2*d);if(e.push(m,_,g),s.push(m*5,g*5),l){let v=(l-1)*56+f,M=(l-1)*56+(f+1)%56,S=l*56+f,b=l*56+(f+1)%56;n.push(v,S,M,M,S,b)}}let a=(o.length-1)*56;for(let l=1;l<55;l++)n.push(a,a+l+1,a+l,0,l,l+1);let c=new Kt;c.setAttribute("position",new ct(e,3)),c.setAttribute("uv",new ct(s,2)),c.setIndex(n),c.computeVertexNormals(),t.mesh(i,c,"beige")}function i0(i,t,e,n,s,r,o){let a=[[-.148,.652],[-.166,.75],[-.19,.812],[-.211,.817],[-.226,.806],[-.243,.753],[-.256,.817-o*.35],[-.268,.817-o*.67],[-.275,.817-o]],c=18,l=[],h=[],u=[];for(let[m,[g,_]]of a.entries()){let v=m/(a.length-1);for(let M=0;M<=c;M++){let S=M/c,b=(S-.5)*2,y=e+(S-.5)*n*(.8+.2*v)+.011*Math.sin(v*3+s),E=.011*Math.sin(b*8+s+.9*v)+.004*Math.cos(13*b-v);if(l.push(y,_-.01*b*b+.009*Math.sin(4*b+s)*v,g+E),u.push(S,v*2),m&&M){let L=(m-1)*(c+1)+M-1,R=L+1,A=m*(c+1)+M-1,C=A+1;h.push(L,R,A,R,C,A)}}}let f=h.slice(),d=l.length/3;l.push(...l.slice()),u.push(...u.slice());for(let m=0;m<f.length;m+=3)h.push(f[m]+d,f[m+2]+d,f[m+1]+d);let p=new Kt;p.setAttribute("position",new ct(l,3)),p.setAttribute("uv",new ct(u,2)),p.setIndex(h),p.computeVertexNormals(),t.mesh(i,p,r);let x=[];for(let m=0;m<=c;m+=2){let g=((a.length-1)*(c+1)+m)*3;x.push([l[g],l[g+1]+.009,l[g+2]-8e-4])}t.cable(i,x,.0015,r,18)}function hv(i,t){let e=t.group(i,.7,0,-1.44,Math.PI/2-.16),n="#898c89";for(let a of[-.172,.172]){for(let l of[-.158,.158]){let h=t.group(e,a,.22,l);h.rotation.x=l<0?-.043:.055,t.box(h,0,0,0,.024,.427,.027,n),t.box(h,0,-.209,0,.025,.012,.028,"graphite")}let c=t.box(e,a,.608,-.178,.025,.391,.026,n);c.rotation.x=-.115,t.box(e,a,.424,0,.019,.024,.348,n)}for(let a of[-.155,.155])t.box(e,0,.424,a,.35,.023,.022,n);let s=t.roundBlock(e,0,.442,0,.388,.025,.367,.008,"board");s.rotation.z=.004,lv(e,t);let r=t.roundBlock(e,0,.711,-.197,.335,.186,.021,.01,"board");r.rotation.x=-.115;for(let a of[-.154,.154]){let c=t.can(e,a,.761,-.214,.004,.005,"silver");c.rotation.x=Math.PI/2}let o=t.group(e,.059,.38,-.285,-.07);t.clothVolume(o,[[.048,0,.08,.033,0],[.011,.002,.109,.043,0],[-.114,.007,.121,.052,-.006],[-.187,.017,.113,.05,-.008],[-.226,.017,.085,.038,.004]],"iron",2.7,.2);for(let a of[-.042,.137])t.cable(e,[[a,.385,-.28],[a+.009,.561,-.267],[a-.015,.786,-.223],[a-.021,.801,-.195],[a-.03,.595,-.184]],.0064,"ink",17);i0(e,t,-.075,.205,.7,"#b3aabc",.439),i0(e,t,.046,.184,2.1,"cotton",.365),t.foldedCloth(e,.125,.718,-.254,.074,.271,.16,"cotton",.65)}function s0(i,t,e){let n=e.can(i,0,.691,.274,.013,.006,"silver");n.rotation.x=Math.PI/2;let s=e.can(i,0,.691,.278,.008,.002,"graphite");s.rotation.x=Math.PI/2,e.box(i,0,.691,.28,.002,.006,.001,"black"),ev(i,e),ov(i,e);for(let[o,a,c,l,h,u]of[[-.348,-.104,-.03,"linen","#b19443","sole"],[-.149,-.112,.036,"grey","#878d8b","linen"],[-.272,.141,-.08,"charcoal","#505256","white"]])for(let f of[-1,1])av(i,e,o+f*.048,a+f*.005,c+f*.02,l,h,u);cv(i,e);let r=e.group(i,-.485,1.735,-.09,Math.PI/2+.05);e.rod(r,[0,.031,-.005],[0,.019,.031],.004,"silver"),e.garment(r,"iron",.756,"coat",1.82),hv(t,e)}dn();function uv(){let t=new Uint8Array(16384),e=r=>(r=Math.max(0,Math.min(1,r)),r*r*(3-2*r)),n=r=>1-e((Math.abs(r-Math.round(r))-.13)/.11);for(let r=0;r<64;r++)for(let o=0;o<64;o++){let a=(o+.5)/64,c=(r+.5)/64,l=n(a+c),h=n(a-c),u=1-(1-l)*(1-h),f=Math.round(53+14*l+4*h),d=(r*64+o)*4;t.set([f,f+2,f+3,Math.round(255*(.22+.75*u))],d)}let s=new yn(t,64,64);return s.name="Diamond office mesh",s.colorSpace=ve,s.wrapS=s.wrapT=ln,s.magFilter=Re,s.minFilter=He,s.anisotropy=4,s.generateMipmaps=!0,s.needsUpdate=!0,new re({name:"Left office chair open weave",map:s,transparent:!0,depthWrite:!1,side:le,forceSinglePass:!0,roughness:.94})}function dv(i,{cable:t}){let e=(l,h)=>{let u=2*l-1,f=.176+.047*Math.sin(Math.PI*(.07+.88*h)),d=(.018*h**3+.012*(1-h)**4)*Math.abs(u)**5;return[u*f,.46+.438*h-d*h+d*(1-h),-.175-.07*h+.036*u*u+.019*Math.sin(h*Math.PI*2)]},n=[],s=[],r=[];for(let l=0;l<=20;l++)for(let h=0;h<=18;h++){let u=h/18,f=l/20;if(n.push(...e(u,f)),s.push(u*40,f*40),h<18&&l<20){let d=l*19+h;r.push(d,d+1,d+18+1,d+1,d+18+2,d+18+1)}}let c=new Kt;c.setAttribute("position",new ct(n,3)),c.setAttribute("uv",new ct(s,2)),c.setIndex(r),c.computeVertexNormals(),i.add(new It(c,uv()));for(let l of[0,1])t(i,Array.from({length:11},(h,u)=>e(l,u/10)),.007,"graphite",18);for(let l of[0,1])t(i,Array.from({length:11},(h,u)=>e(u/10,l)),.007,"graphite",18)}function dr(i,t,e,n,s,r,o=!1){let a=[],c=[],l=[];for(let f=0;f<=e;f++)for(let d=0;d<=t;d++){let p=d/t,x=f/e;if(a.push(...n(p,x)),c.push(p,x),f===e||d===t)continue;let m=f*(t+1)+d,g=m+1,_=m+t+1,v=_+1;l.push(...o?[m,_,g,g,_,v]:[m,g,_,g,v,_])}let h=new Kt;if(h.setAttribute("position",new ct(a,3)),h.setAttribute("uv",new ct(c,2)),h.setIndex(l),h.computeVertexNormals(),typeof s=="string")return r.mesh(i,h,s);let u=new It(h,s);return i.add(u),u}function fv(i,t){let{cable:e,oval:n}=t;function s(a,c){let l=2*a-1,h=Math.max(0,(c-.67)/.33),u=Math.sin(13*a+2.2*c)+.35*Math.sin(29*a-2*c),f=.484+.031*Math.sin(Math.PI*c)+.011*u-.155*h*h,d=-.1+.46*c-.133*h+.015*Math.cos(7*a+.7)*c;return[.01+l*(.134+.033*Math.sin(2.4*c))-.038*c,f,d]}dr(i,26,16,s,"ink",t,!0);let r=Array.from({length:20},(a,c)=>s(c/19,.983));e(i,r,.0018,"iron",26),n(i,.073,.49,-.039,.112,.031,.079,"iron"),dr(i,8,15,(a,c)=>{let l=2*a-1;return[.155-.232*c+.012*l,.51+.014*Math.sin(Math.PI*c)+.008*Math.cos(Math.PI*l)-.013*c,.08-.111*c+l*(.035+.018*c)]},"charcoal",t,!0)}function pv(i,t){let{group:e,roundBlock:n,box:s,cable:r}=t,o=e(i,-.1,.5,-.01,-.1);o.rotation.x=-.38,o.rotation.z=.13;let a=new re({name:"Office chair pouch \xB7 folded clear film",color:"#d4e2de",roughness:.23,transparent:!0,opacity:.26,depthWrite:!1,side:le,forceSinglePass:!0}),c=(h,u)=>{let f=2*h-1,d=Math.sin(Math.PI*h),p=.004*Math.cos(13*h+u*8)*Math.sin(Math.PI*u);return[f*(.086+.005*u)+.005*Math.sin(4*u),.176*u+.002*Math.cos(11*h),.003+d*(.022+.003*Math.sin(7*u))*(1-.8*u**6)+p]},l=(h,u)=>{let[f,d,p]=c(h,u);return[f,d,-p*.5]};dr(o,12,9,c,a,t),dr(o,12,9,l,a,t,!0);for(let h of[0,1])dr(o,2,9,(u,f)=>{let d=c(h,f),p=l(h,f);return[d[0]+.002*Math.sin(Math.PI*u),d[1],d[2]*(1-u)+p[2]*u]},a,t),r(o,Array.from({length:7},(u,f)=>c(h,f/6)),9e-4,"#a6b0ad",9);for(let h of[.92,.968])r(o,Array.from({length:9},(u,f)=>c(f/8,h)),9e-4,"#bdc9c5",10);n(o,0,.109,.003,.131,.081,.022,.009,"iron").rotation.z=.09,s(o,.026,.11,.017,.021,.012,.001,"paper").rotation.z=.09;for(let h=0;h<3;h++){let u=Array.from({length:18},(f,d)=>{let p=d/17*2*Math.PI;return[-.015+.034*Math.cos(p)+.004*h,.04+.019*Math.sin(p)-.002*h,.012+h*.002]});r(o,u,.0018,"cotton",19)}}function l0(i,t){let{group:e,roundBlock:n,rod:s,can:r,cable:o}=t,a=e(i,-1.01,0,-1.82,1.03),c="#d7dbd4",l="#292b2b";r(a,0,.21,0,.027,.27,"silver"),r(a,0,.277,0,.038,.134,"charcoal"),r(a,0,.102,0,.05,.065,c);for(let u=0;u<5;u++){let f=e(a,0,0,0,u*2*Math.PI/5+.18);o(f,[[0,.116,0],[0,.105,.083],[0,.085,.171],[0,.064,.247]],.016,c,12),s(f,[0,.065,.243],[0,.034,.249],.012,c);for(let d of[-1,1]){let p=r(f,d*.012,.028,.25,.026,.017,l);p.rotation.z=Math.PI/2;let x=r(f,d*.022,.028,.25,.013,.003,c);x.rotation.z=Math.PI/2}}n(a,0,.402,-.002,.356,.043,.35,.028,c);let h=n(a,0,.443,0,.4,.063,.4,.035,"iron");h.scale.y=.94;for(let u of[-1,1]){o(a,[[u*.157,.4,.061],[u*.202,.431,.045],[u*.217,.542,-.053],[u*.219,.595,-.066]],.012,c);let f=e(a,u*.219,.597,-.065);f.rotation.x=u<0?-1.19:-.03,n(f,0,0,.083,.044,.021,.19,.01,c);let d=r(a,u*.219,.595,-.066,.013,.042,c);d.rotation.z=Math.PI/2,o(a,[[u*.134,.4,-.081],[u*.171,.451,-.199],[u*.159,.55,-.208],[u*.118,.644,-.224]],.013,c)}dv(a,t),fv(a,t),pv(a,t)}function r0(i,t,e,n,s,r,o){let{group:a,cable:c,rod:l}=o,h=a(i,t,e,n);c(h,[[0,.016,0],[.015,.029,0],[.024,.018,0],[.015,0,0],[0,-.019,0],[0,-.033,0]],.0035,r,15);for(let u of[-1,1])c(h,[[0,-.031,0],[u*s*.15,-.04,0],[u*s*.44,-.087,0],[u*s*.5,-.098,0],[u*s*.48,-.107,0]],.0035,r,12);return l(h,[-s/2,-.107,0],[s/2,-.107,0],.0035,r),h}function o0(i,t,e,n,s){let{can:r,rod:o,box:a}=s,c=e*.456,l=-e,h=.052;for(let u of[-.67*.31,.67*.31]){let f=r(t,l*.042,u,-.02,.015,.01,"silver");f.rotation.x=Math.PI/2;let d=l*.029,p=-.026,x=c+Math.cos(n)*d+Math.sin(n)*p,m=h-Math.sin(n)*d+Math.cos(n)*p,g=1.747+u,_=e*.442;a(i,_,g,.013,.009,.039,.057,"silver");for(let v of[-.008,.008]){let M=[e*.421,g+v,.043];o(i,[x,g+v,m],M,.0047,"silver"),o(i,M,[_,g+v,.017],.0047,"silver")}o(i,[e*.421,g-.013,.043],[e*.421,g+.013,.043],.004,"graphite");for(let v of[-.01,.01]){let M=r(t,l*.046,u+v,-.026,.0038,.0022,"graphite");M.rotation.x=Math.PI/2}}}function a0(i,t,e,n,s){let{roundBlock:r,cable:o}=s,a=Math.sign(n);r(i,t,e+.014,a*.014,.032,.041,.006,.004,"#c2bfb4"),o(i,[[t,e+.026,a*.017],[t,e+.004,a*.021],[t,e-.003,n],[t,e+.012,n+a*.004]],.0029,"silver",10)}function mv(i,t){let{cable:e}=t;function n(s,r,o){let a=2*s-1,c=o?.285:.315,l=.0025*(Math.sin(s*13)+.5*Math.cos(29*s))*r,h=.0068*Math.sin(12*s+r*1.2)+.0025*Math.cos(27*s-r*3);return[a*(.096+.006*r)+.004*Math.sin(r*4),-.107-c*r+l,(o?-.008:.008)+r*h+.004*r*r]}for(let s of[!0,!1]){let r=(o,a)=>n(o,a,s);dr(i,28,13,r,"rose",t,!s);for(let o of[.948,.971])e(i,Array.from({length:16},(a,c)=>r(c/15,o)),.0011,"#b69485",20)}dr(i,24,6,(s,r)=>[(s*2-1)*.096,-.107+.008*Math.sin(Math.PI*r),-.008*Math.cos(Math.PI*r)],"rose",t,!0)}function gv(i,t){let{group:e,box:n,roundBlock:s,rod:r,woodDoor:o,bottle:a,book:c}=t,l=o(i,-.456,1.747,.052,.448,.67,-1.41),h=r0(l,.235,.221,-.044,.246,"#879493",t);a0(l,.25,.242,-.044,t),o0(i,l,-1,-1.41,t),mv(h,t);let u=o(i,.456,1.747,.052,.448,.67,1.31);r0(u,-.226,.008,.054,.217,"#ac758c",t),a0(u,-.211,.029,.054,t),o0(i,u,1,1.31,t);for(let d of[-.391,.391])for(let p of[-.235,-.004])r(i,[d,1.418,p],[d,1.724,p],.0054,"silver");for(let d of[-.251,.011])n(i,0,1.722,d,.808,.016,.012,"white");for(let d of[-.4,.4])n(i,d,1.722,-.12,.011,.016,.262,"white");for(let d=0;d<16;d++)n(i,-.377+d*.05,1.724,-.12,.012,.009,.25,"white");for(let[d,p]of[.024,.039,.022,.027,.025].entries())c(i,-.339+d*.041,1.414,-.108,p,.226+d%3*.026,.151,["paper","plum","paper","binding","linen"][d],d<2?-.038:.016);n(i,-.103,1.421,-.055,.106,.006,.109,"linen");for(let d of[-.137,-.082])n(i,d,1.473,-.004,.012,.11,.007,"linen");s(i,-.109,1.526,-.004,.066,.016,.007,.005,"linen"),s(i,.254,1.453,-.093,.179,.075,.122,.01,"linen"),n(i,.248,1.492,-.09,.078,.002,.011,"graphite");let f=n(i,.244,1.51,-.087,.056,.045,.002,"paper");f.rotation.z=.28;for(let[d,p]of["blue","paper","binding","paper"].entries()){let x=e(i,-.159+d%2*.023,1.742+d*.023,-.157,(d-1)*.044);n(x,0,0,0,.307,.018,.151,"paper");for(let m of[-1,1])n(x,0,m*.01,0,.314,.003,.155,p)}s(i,-.09,1.87,-.187,.223,.108,.094,.006,"charcoal");for(let[d,p,x]of[[-.285,-.005,.094],[-.174,-.003,.113]])a(i,d,1.733,p,.025,x,"white","white"),n(i,d,1.767,p+.024,.02,.037,.003,"linen");for(let[d,p]of["plum","cotton","olive"].entries()){let x=s(i,.211+d%2*.029,1.75+d*.032,-.108,.217-d*.013,.039,.132,.015,p);x.rotation.z=(d-1)*.061}}function xv(i,t){let{group:e,rod:n,cable:s,foldedCloth:r}=t,o=e(i,.493,1.43,-.118,Math.PI*.5),a=0,c=0,l=.085,h=.112;for(let[d,p]of[[.005,"charcoal"],[.002,"binding"]]){let x=Array.from({length:33},(m,g)=>{let _=g*Math.PI/16;return[a+(l+(d===.002?.004:0))*Math.cos(_),c+h*Math.sin(_),d===.002?.001:0]});s(o,x,d,p,40)}for(let d=-7;d<=7;d++){let p=d/8,x=Math.sqrt(1-p*p);n(o,[l*p,-h*x,0],[l*p,h*x,0],65e-5,"#b0ad38",5),n(o,[-l*x,h*p,0],[l*x,h*p,0],65e-5,"#b0ad38",5)}n(o,[0,-.107,0],[0,-.267,0],.0027,"silver"),n(o,[0,-.255,0],[0,-.34,0],.006,"charcoal");for(let d of[-.115,.115])s(o,[[d,-.17,-.03],[d,-.193,-.02],[d,-.184,-.003]],.0027,"silver",9);let u=e(i,.503,1.12,-.123,Math.PI/2);s(u,[[0,.014,0],[0,.055,0],[.009,.068,0],[.019,.062,0],[.017,.052,0]],.003,"silver",11),s(u,[[-.149,-.047,0],[-.094,-.009,0],[0,.01,0],[.097,-.008,0],[.148,-.047,0]],.004,"olive");for(let[d,p,x,m,g]of[[-.106,.037,.081,.21,"blue"],[-.048,.021,.07,.22,"cotton"],[.019,.01,.093,.32,"ochre"],[.096,.029,.082,.22,"pale"]])c0(u,d,-p,t),r(u,d,-p-.028,0,x,m,.12,g,1+d*11);let f=e(i,.514,.52,-.145,Math.PI/2);n(f,[-.132,0,0],[.13,0,0],.005,"side");for(let[d,p]of["iron","cotton","tweed","graphite"].entries()){let x=-.101+d*.064;c0(f,x,0,t),r(f,x,-.028,0,.047,.126+.025*(d%2),d*.06,p,d+1)}}function c0(i,t,e,n){let{rod:s,box:r}=n;s(i,[t,e+.003,0],[t,e-.016,0],.002,"silver");for(let o of[-1,1]){let a=r(i,t,e-.023,o*.0024,.009,.015,.0028,"silver");a.rotation.x=o*.11}s(i,[t-.006,e-.019,0],[t+.006,e-.019,0],.0023,"graphite")}function _v(i,t){let{group:e,roundBlock:n,box:s}=t,r=e(i,.05,.795,.104,-.035);n(r,0,0,0,.447,.012,.142,.006,"graphite");let o=.0185,a=.018,c="#353739",l="#a4aaa6";function h(d,p,x,m=!1){let g=d+x/2,_=-.058+p*.022;n(r,g,.008,_,x-.0024,.0049,a,.0026,c),m&&s(r,g-x*.17,.0109,_-.002,.0034,7e-4,9e-4,l)}let u=[...Array(12).fill(1)],f=[[1,1,1,1,1,1,1,1,1,1,1,1,1.65],[1.4,...u],[1.6,...Array(10).fill(1),1.85],[2,...Array(9).fill(1),2.6],[1.3,1.15,1.15,5.35,1.25,1.25,1.4]];for(let d=0;d<13;d++)h(-.213+d*.0194,0,.0165,d%2===0);f.forEach((d,p)=>{let x=-.215;for(let[m,g]of d.entries())h(x,p+1,o*g,p<4&&m%3!==1),x+=o*g});for(let[d,p]of[[1,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2],[1,4],[0,5],[1,5],[2,5]])h(.053+d*.017,p,.016);for(let d=0;d<6;d++)for(let p=0;p<4;p++)d===5&&p===1||h(.124+p*.022,d,d===5&&p===0?.041:.019,!0)}function yv(i,t){let{group:e,roundBlock:n,box:s,oval:r,rod:o,can:a,cable:c}=t,l=e(i,-.213,.787,-.147,-.13);r(l,0,.009,0,.078,.009,.06,"white"),a(l,0,.066,0,.022,.112,"white");let h=n(l,0,.213,-.005,.018,.219,.018,.006,"white");h.rotation.x=-.055;let u=r(l,.015,.32,.008,.06,.074,.017,"white");u.rotation.y=.33,r(l,.018,.32,-.005,.05,.066,.004,"warm").rotation.y=.33;let f=new Yi(16757093,.94,1.05,2);f.position.set(-.185,1.102,-.16),i.add(f);let d=e(i,.099,.787,-.141,-.018);for(let m of[-1,1]){let g=e(d,m*.063,0,m*.002,m*.015);n(g,0,.036,0,.127,.067,.147,.012,"cotton");for(let _ of[-1,1])s(g,_*.05,.068,0,.009,.002,.124,"moss"),s(g,_*.05,.036,.072,.009,.054,.002,"moss"),c(g,[[_*.056,.059,.07],[_*.037,.045,.074],[_*.027,.035,.074],[_*.054,.017,.07]],.0012,"linen",10);for(let _=0;_<3;_++){let v=.021+_*.009;c(g,[[-.036,v,.074],[-.006,v+.003,.075],[.03,v-.001,.074]],9e-4,"linen",8)}}n(d,0,.076,-.006,.233,.013,.158,.005,"graphite"),a(d,0,.115,-.028,.028,.079,"graphite");let p=e(d,.011,.273,-.033);p.rotation.x=-.045,n(p,0,0,0,.482,.28,.025,.006,"charcoal"),s(p,0,.002,.014,.463,.254,.004,"screen"),s(p,.197,-.132,.014,.006,.0013,.002,"silver"),o(i,[-.45,1.26,-.118],[-.366,1.26,-.118],.009,"white");let x=e(i,-.37,1.246,-.119,.9);c(x,[[-.068,-.06,0],[-.069,.003,0],[-.051,.059,0],[0,.08,0],[.052,.054,0],[.071,-.006,0],[.067,-.06,0]],.008,"graphite",24),c(x,[[-.046,.051,0],[-.021,.065,0],[.009,.065,0],[.043,.047,0]],.0085,"ink",14);for(let m of[-1,1]){r(x,m*.064,-.062,0,.018,.042,.034,"charcoal");let g=t.mesh(x,new Fn(.026,.0065,8,30),"iron",m*.049,-.062,0);g.rotation.y=Math.PI/2,g.scale.set(.93,1.26,1),r(x,m*.054,-.062,0,.005,.027,.022,"ink"),c(x,[[m*.069,-.007,0],[m*.078,-.026,-.011],[m*.077,-.05,-.019],[m*.075,-.062,-.015]],.0035,"graphite",12);let _=a(x,m*.081,-.06,-.013,.004,.004,"silver");_.rotation.z=Math.PI/2}}function Mv(i,t){let{group:e,box:n,can:s,cable:r,roundBlock:o,rod:a}=t;yv(i,t),_v(i,t),r(i,[[.087,.875,-.175],[.203,.8,-.147],[.169,.791,-.039],[-.106,.792,.011],[-.185,.792,-.017],[-.192,.801,-.143]],.0025,"charcoal",30),r(i,[[-.171,1.417,-.04],[-.222,1.291,.062],[-.229,.985,.114],[-.254,.803,.238],[-.26,.724,.306],[-.255,.506,.322]],.0023,"black",28),r(i,[[-.144,.797,.105],[-.201,.793,.143],[-.221,.792,.207],[-.249,.794,.27],[-.249,.752,.302]],.0018,"#983e3f",18);let c=e(i,-.443,1.01,-.086,Math.PI/2);o(c,0,0,0,.076,.041,.006,.003,"linen");for(let p of[-.022,.013])for(let x of[-1,1])n(c,p+x*.0035,.003,.0038,.0018,.006,.0014,"graphite");o(c,.055,0,0,.027,.031,.006,.004,"cotton"),n(c,.055,-.001,.004,.014,.018,.003,"linen");let l=e(i,-.09,.799,.208,.22);o(l,0,0,0,.082,.009,.051,.008,"pale");for(let p=0;p<3;p++)n(l,0,.005,-.012+p*.011,.07,.0014,.002,"white");for(let p of[-1,1])r(l,[[p*.038,.002,-.016],[p*.052,.008,-.007],[p*.056,.005,.017],[p*.035,.002,.017]],.0012,"white",10);let h=e(i,.349,.794,.16,.15);a(h,[0,0,-.062],[0,0,.047],.0031,"#b34945"),a(h,[0,0,.044],[0,0,.057],.0021,"silver"),o(i,.047,.79,.244,.067,.003,.043,.002,"paper").rotation.y=-.19,o(i,-.341,.809,-.13,.065,.044,.061,.014,"tweed"),s(i,-.292,.796,-.045,.013,.016,"olive");let u=s(i,0,.704,.268,.011,.006,"silver");u.rotation.x=Math.PI/2,n(i,0,.704,.272,.0018,.008,.002,"charcoal");let f=s(i,-.048,.82,-.278,.028,.007,"linen");f.rotation.x=Math.PI/2;let d=s(i,-.048,.82,-.273,.022,.005,"graphite");d.rotation.x=Math.PI/2}function h0(i,t){gv(i,t),xv(i,t),Mv(i,t)}var f0={drawer:"#cab597",maple:"#c8ad84",side:"#bda380",grain:"#baa17e",edge:"#d7c29e",recess:"#a58d70",board:"#cdbc99",charcoal:"#292a2b",graphite:"#414244",silver:"#979b96",black:"#252526",denim:"#3e4b60",blue:"#788ca6",clay:"#936c5c",plum:"#664152",plumEdge:"#4c3241",ink:"#282630",olive:"#747565",white:"#dddccf",linen:"#c5c2ac",pale:"#aebac5",moss:"#789632",warm:"#ffdc98",glass:"#9aaba3",screen:"#25292a"},ya=(i,t,e)=>new D(i,t,e),vv=new Be(1,1,1),bv=ya(0,1,0),p0={iron:"#25272a",ink:"#303138",faded:"#62616c",cotton:"#d4d1c3",grey:"#b2b3ae",beige:"#aaa18a",navy:"#404759",straw:"#be9b69"},m0=new Set(["maple","side","edge","recess","board","drawer"]),Sv=new Set([...Object.keys(p0),"plum","plumEdge","denim","pale","linen","ochre","rose","tweed"]);Object.assign(f0,{ochre:"#e3b547",rose:"#c6937e",tweed:"#94999a",paper:"#efebd9",binding:"#93674d",sole:"#b5ac96"});function Ev(i){let t=new re({color:f0[i]||p0[i]||i,roughness:i==="silver"?.42:.84,metalness:i==="silver"?.4:.03,...i==="warm"?{emissive:16758099,emissiveIntensity:.78}:{},...m0.has(i)?{map:cr,roughness:.61}:Sv.has(i)?{map:Il,roughness:.96}:{}});return t.name=i,t}var zu=new Map;function $i(i,t,e,n=0,s=0,r=0){zu.has(e)||zu.set(e,Ev(e));let o=new It(t,zu.get(e));return o.position.set(n,s,r),i.add(o),o}function Fi(i,t,e,n,s=0){let r=new Xt;return r.position.set(t,e,n),r.rotation.y=s,i.add(r),r}function Bn(i,t,e,n,s,r,o,a){let c=$i(i,vv,a,t,e,n);return c.scale.set(s,r,o),c}function Ui(i,t,e,n,s,r=7){let o=ya(...e).sub(ya(...t)),a=$i(i,new Ze(n,n,o.length(),r),s);return a.position.copy(ya(...t)).addScaledVector(o,.5),a.quaternion.setFromUnitVectors(bv,o.normalize()),a}function Ma(i,t,e,n,s,r,o){return $i(i,new Ze(s,s*.96,r,12),o,t,e,n)}function zs(i,t,e,n,s=14){let r=new Le(t.map(o=>ya(...o)));return $i(i,new Je(r,s,e,5,!1),n)}function g0(i,t,e,n,s,r,o,a){let c=$i(i,new ii(1,16,10),a,t,e,n);return c.scale.set(s,r,o),c}function fs(i,t,e,n,s,r,o,a,c){let l=new Sn,h=-s/2,u=-r/2,f=s/2,d=r/2;l.moveTo(h+a,u),l.lineTo(f-a,u),l.quadraticCurveTo(f,u,f,u+a),l.lineTo(f,d-a),l.quadraticCurveTo(f,d,f-a,d),l.lineTo(h+a,d),l.quadraticCurveTo(h,d,h,d-a),l.lineTo(h,u+a),l.quadraticCurveTo(h,u,h+a,u);let p=Math.min(.012,a*.22,o*.15),x=new Zn(l,{depth:o-2*p,bevelEnabled:!0,bevelSize:p,bevelThickness:p,bevelSegments:1,curveSegments:3});return x.translate(0,0,-o/2+p),$i(i,x,c,t,e,n)}function u0(i,t){let e=new Sn;e.moveTo(-.315,.02),e.lineTo(.29,.02),e.lineTo(.29,.82),e.quadraticCurveTo(.29,1.12,.04,1.39),e.lineTo(.04,2.1),e.lineTo(-.315,2.1),e.closePath();let n=new Zn(e,{depth:.024,bevelEnabled:!0,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:9});n.rotateY(-Math.PI/2),$i(i,n,"side",t+.0135)}var wv=new re({name:"Brushed cabinet pulls",color:12106937,metalness:.67,roughness:.32});function Gu(i,t,e,n,s,r,o){let a=Fi(i,t,e,n,o),c=t<0?1:-1;fs(a,c*s/2,0,0,s,r,.022,.005,"maple");for(let d of[-r*.31,r*.31])Bn(a,c*.032,d,-.014,.048,.025,.009,"silver"),Ui(a,[c*.012,d-.018,-.021],[c*.012,d+.018,-.021],.006,"silver");let l=c*(s-.047),h=-r*.32,u=new Le([[-.055,.01],[-.054,.022],[-.047,.034],[-.033,.038],[.032,.038],[.047,.035],[.054,.025],[.055,.01]].map(([d,p])=>new D(0,d,p))),f=new It(new Je(u,24,.0067,10,!1),wv);return f.position.set(l,h,0),f.scale.x=1.28,a.add(f),a}function Tv(i,t,e,n,s,r,o,a="silver"){let c=[[0,0],[s*.9,0],[s,.012],[s,r*.7],[s*.88,r*.78],[s*.48,r*.84],[s*.47,r*.92],[0,r*.92]];$i(i,new gi(c.map(([l,h])=>new ot(l,h)),16),o,t,e,n),Ma(i,t,e+r*.96,n,s*.52,r*.1,a)}function Av(i,t,e,n,s,r,o,a,c=0){let l=Fi(i,t,e,n);l.rotation.z=c,Bn(l,0,r/2,0,s-.004,r-.005,o-.009,"paper");for(let h of[-1,1])Bn(l,h*s/2,r/2,0,.003,r,o,a);fs(l,0,r/2,o/2,s,r,.006,.002,a);for(let h of[.21,.76,.8])Bn(l,0,r*h,o/2+.004,s*.6,.0014,.001,"linen")}function Rv(i,t){let e=Fi(i,t?.015:0,2.12,-.1,t?-.04:.045),n=t?.85:.82,s=t?.285:.38,r=.38,o=t?"charcoal":"pale",a=t?"black":"graphite";fs(e,0,.016+s/2,0,n,s,r,.045,o);for(let c=0;c<10;c++){let l=-n*.41+c*n*.091;fs(e,l,.02+s*.35,r/2+.004,.012,s*.48,.009,.005,o),fs(e,l,.02+s*.8,r/2+.004,.012,s*.29,.009,.005,o),Bn(e,l,s+.023,0,.012,.007,r*.77,o)}Bn(e,0,.016+s*.58,r/2+.009,n-.015,.023,.013,a);for(let c of[-n/2,n/2]){Bn(e,c,.016+s*.58,0,.016,.023,r,a);for(let l of[-.12,.12])Ma(e,c*.85,.012,l,.028,.028,"black")}fs(e,0,.016+s*.43,r/2+.015,.16,.023,.014,.006,a);for(let c of[-.22,.22])Bn(e,c,.016+s*.57,r/2+.022,.025,.035,.009,"silver"),Bn(e,c,.016+s*.56,r/2+.028,.014,.015,.005,a);for(let c of[-.091,.091])Ui(e,[c,s+.022,-.09],[c,s+.039,-.09],.006,"silver");if(Ui(e,[-.091,s+.039,-.09],[.091,s+.039,-.09],.0085,a),!t){let c=Fi(e,-.012,s+.09,0,-.065);fs(c,0,0,0,.88,.115,.38,.05,"plum");for(let l of[-.21,.21])Bn(c,l,.068,0,.025,.009,.36,"plumEdge"),zs(c,[[l,.06,.18],[l*.94,-.045,.214],[l*.8,-.162,.228],[l*.66,-.21,.215]],.011,"plumEdge");Ui(c,[-.139,-.21,.215],[.139,-.21,.215],.011,"plumEdge"),zs(c,[[-.37,.041,.18],[-.2,.05,.204],[0,.044,.204],[.19,.057,.202],[.376,.022,.181]],.003,"plumEdge");for(let l of[-1,1])g0(c,l*.37,.012,-.025,.078,.057,.14,"plum")}}var Hu={group:Fi,box:Bn,rod:Ui,can:Ma,cable:zs,oval:g0,roundBlock:fs,woodDoor:Gu,bottle:Tv,book:Av,mesh:$i,foldedCloth:x0,clothVolume:fr,garment:_0};function Cv(i,t){Bn(i,0,(.037+2.1)/2,-.296,.91,2.063,.024,"recess");let o=new En(.91,2.063,28,84),a=o.getAttribute("position"),c=o.getAttribute("uv"),l=[],h=t?[.765,1.4,2.1]:[.765,1.12,1.4,2.1];for(let d=0;d<a.count;d++){let p=a.getX(d),x=a.getY(d)+2.063/2+.037,m=Math.max(0,.91/2-Math.abs(p)),g=h.find(y=>y>=x)??2.1,_=Math.max(.037,...h.filter(y=>y<x)),v=.18*Math.exp(-m/.065),M=.36*Math.exp(-(g-x)/.1),S=.1*Math.exp(-(x-_)/.037),b=(x<.765?.71:1)*(1-v)*(1-M)*(1-S);l.push(b,b,b),c.setXY(d,(p+.91/2)*1.15,x*.69)}o.setAttribute("color",new ct(l,3));let u=new re({name:"Maple cabinet back",map:cr,color:12099712,roughness:.75,vertexColors:!0}),f=new It(o,u);f.position.set(0,(.037+2.1)/2,-.283),i.add(f)}function d0(i,t){let e=Fi(i,t?-1.074:1.237,0,t?-2.495:-1.413,t?0:-Math.PI/2);u0(e,-.465),u0(e,.465),Cv(e,t),fs(e,0,.765,0,.92,.04,.57,.012,"maple"),Bn(e,0,.689,.236,.915,.125,.053,"drawer"),Bn(e,0,.766,.292,.91,.033,.014,"edge");for(let n of t?[1.4,2.1]:[1.12,1.4,2.1])Bn(e,0,n,-.13,.923,.025,.345,"maple"),Bn(e,0,n,.044,.925,.026,.007,"edge");t?(h0(e,Hu),l0(i,Hu)):(Gu(e,-.456,1.747,.052,.449,.67,0),Gu(e,.456,1.747,.052,.449,.67,0),s0(e,i,Hu)),Rv(e,t)}function fr(i,t,e,n=0,s=1){let r=[],o=[],a=[],l=Math.abs(t.at(-1)[0]-t[0][0]);t.forEach(([f,d,p,x,m],g)=>{let _=g/(t.length-1);for(let v=0;v<24;v++){let M=2*Math.PI*v/24,S=Math.cos(M),b=Math.sin(M),y=.27*Math.sin(S*12+n+_*.9)+.13*Math.cos(M*3-n),E=g===t.length-1?s*Math.min(.021,l*.035)*Math.sin(3*M+n):0;if(r.push(d+S*p*(1+.035*Math.sin(n+2*M)),f+E,m+b*x*(1+y)+Math.min(x*.27,.006)*Math.sin(14*S+n+_)),a.push(v/24*2,_*l*2.4),g>0){let L=(g-1)*24+v,R=(g-1)*24+(v+1)%24,A=g*24+v,C=g*24+(v+1)%24;o.push(L,R,A,R,C,A)}}});let h=(t.length-1)*24;for(let f=1;f<23;f++)o.push(0,f+1,f,h,h+f,h+f+1);let u=new Kt;u.setAttribute("position",new ct(r,3)),u.setAttribute("uv",new ct(a,2)),u.setIndex(o),u.computeVertexNormals(),$i(i,u,e)}function x0(i,t,e,n,s,r,o,a,c){let l=Fi(i,t,e,n,o),u=a==="tweed"||a==="ochre"?[.12,.32,.45,.5,.52]:[.46,.48,.5,.51,.46],f=[0,.1,.37,.71,1].map((d,p)=>[-d*r,.022*Math.sin(d*2+c),s*u[p],.017+.015*d,.017*d*Math.sin(c)]);if(fr(l,f,a,c),a==="tweed"||a==="rose")for(let d of[-1,1]){let p=f.map(([x,m,g,_,v])=>[m+d*g*.76,x,v+_*.78]);zs(l,p,.0018,a==="tweed"?"white":"linen",14)}}function _0(i,t,e,n,s){if(n==="trousers"){fr(i,[[0,0,.126,.041,0],[-.08*e,.004,.136,.049,0],[-.16*e,0,.139,.048,.006],[-.235*e,.002,.131,.043,.005]],t,s,0);for(let l of[-1,1]){let h=l*.016*Math.sin(s+1);fr(i,[[-.205*e,l*.063,.062,.026,0],[-.42*e,l*.071,.063,.036,.005],[-.66*e,l*.066+h,.056,.031,-.011],[-.83*e,l*.073+h,.054,.025,.014],[-e,l*.083+h,.048,.022,.003]],t,s+l*1.2)}return}if(n==="towel"){x0(i,0,0,0,.293,e,0,t,s);return}let r=n==="tee",o=r?.149:.154,a=[[0,0,.047,.024,0],[-.047*e,.002,o*.78,.035,0],[-.12*e,0,o,.05,.003],[-.32*e,-.004,.148,.057,0],[-.53*e,.003,.131,.045,-.004],[-.77*e,.008,.136,.053,.006],[-e,.01,.144,.047,.012]];fr(i,a,t,s);for(let l of[-1,1]){let h=e*(r?.37:.84),u=r?.065:.015;fr(i,[[-.065*e,l*(o-.029),.042,.035,.006],[-.16*e,l*o,.052,.041,.006],[-h*.68,l*(o+.024),.045,.042,.016],[-h*.84,l*(o+u),.033,.035,.035],[-h,l*(o+u-.009),r?.039:.028,.027,.045]],t,s+.9*l)}let c=t==="cotton"?"linen":t==="iron"?"graphite":t;if(zs(i,[[-.06,-.019,.026],[-.039,-.044,.038],[0,-.06,.039],[.041,-.044,.038],[.058,-.019,.027]],.005,c),!r){zs(i,[[.001,-.06,.04],[.002,-.17*e,.059],[-.004,-.5*e,.054],[.012,-.76*e,.061],[.015,-.99*e,.058]],.0025,c);for(let l of[-1,1])zs(i,[[l*.102,-e*.63,.043],[l*.087,-e*.7,.057],[l*.083,-e*.76,.062]],.0031,c)}}function Iv(i){let t=Fi(i,-.101,0,-2.51),e=.013,n=.488;for(let o of[-n,n]){Ui(t,[o,.04,0],[o,2,0],e+.004,"charcoal"),Ui(t,[o,.055,-.18],[o,.055,.18],e,"charcoal");for(let a of[-.15,.15])Ma(t,o,.026,a,.025,.04,"black");Ma(t,o,2.008,0,.025,.031,"graphite")}for(let o of[1.944,.995])Ui(t,[-n,o,0],[n,o,0],e,"graphite",10);Ui(t,[-n,.105,0],[n,.105,0],e*.85,"charcoal"),[[["iron",.87],["ink",.67],["cotton",.58],["iron",.75],["navy",.7],["straw",.49],["grey",.58]],[["iron",.81],["olive",.72],["beige",.76],["ink",.7],["cotton",.65],["pale",.6],["navy",.71]]].forEach((o,a)=>{let c=a===0?1.944:.995;o.forEach(([l,h],u)=>{let f=-.392+u*.129,d=(u%3-1)*.036,p=.82+Math.sin(u*3.42+a)*.23,x=Fi(t,f,c,d,p);Ui(x,[0,.017,-.018],[0,-.062,.004],.004,"silver",5);for(let _ of[-1,1])Ui(x,[0,-.059,.004],[_*.151,-.12,.004],.0045,u%2?"graphite":"silver",5);let m=Fi(t,f,c-.077,d,p);m.rotation.z=.06*Math.sin(u*5+a);let g=(a?["trousers","trousers","trousers","coat","tee","tee","coat"]:["coat","tee","tee","coat","coat","towel","towel"])[u];_0(m,l,h,g,u+a)})});let r=Fi(i,-.55,0,-2.1,-.29);fr(r,[[.344,.01,.117,.048,0],[.315,.012,.137,.057,.003],[.224,.002,.157,.076,.009],[.127,-.008,.151,.075,0],[.035,-.003,.126,.06,.007]],"moss",.6,.23);for(let o of[-.036,.04])zs(r,[[-.078,.333,o],[-.073,.402,o],[-.038,.452,o],[.014,.461,o],[.064,.418,o],[.077,.34,o]],.0067,"olive",18)}function ku(i,t){i.updateMatrixWorld(!0);let e=new Map,n=[];i.traverse(r=>{if(r.isLight){let p=r.clone();r.getWorldPosition(p.position),n.push(p);return}if(!r.isMesh)return;let o=r.geometry.clone();o.applyMatrix4(r.matrixWorld),e.has(r.material)||e.set(r.material,{p:[],n:[],uv:[],indices:[],colors:[]});let a=e.get(r.material);if(r.material.vertexColors){let p=o.getAttribute("color");for(let x=0;x<p.count;x++)a.colors.push(p.getX(x),p.getY(x),p.getZ(x))}let c=a.p.length/3,l=o.getIndex(),h=l?l.count:o.getAttribute("position").count;for(let p=0;p<h;p++)a.indices.push(c+(l?l.getX(p):p));for(let[p,x]of[["p","position"],["n","normal"]]){let m=o.getAttribute(x).array;for(let g=0;g<m.length;g++)a[p].push(m[g])}let u=o.getAttribute("position"),f=o.getAttribute("normal"),d=o.getAttribute("uv");for(let p=0;p<u.count;p++)if(m0.has(r.material.name)||!d){let x=Math.abs(f.getX(p)),m=Math.abs(f.getY(p)),g=Math.abs(f.getZ(p)),_=u.getX(p),v=u.getY(p),M=u.getZ(p);m>x&&m>g?a.uv.push(_*1.24,M*.86):r.material.name==="drawer"?a.uv.push(v*1.84,(x>g?M:_)*.78):a.uv.push((x>g?M:_)*1.84,v*.78)}else a.uv.push(d.getX(p),d.getY(p));o.dispose()});let s=new Xt;s.name=t;for(let[r,{p:o,n:a,uv:c,indices:l,colors:h}]of e){let u=new Kt;u.setAttribute("position",new ct(o,3)),u.setAttribute("normal",new ct(a,3)),u.setAttribute("uv",new ct(c,2)),h.length&&u.setAttribute("color",new ct(h,3)),u.setIndex(l),u.computeBoundingSphere();let f=new It(u,r);f.castShadow=!0,f.receiveShadow=!0,s.add(f)}for(let r of n)s.add(r);return s}function y0(){let i=new Xt,t=new Xt,e=new Xt;d0(i,!0),d0(t,!1),Iv(e);let n=new Xt;return n.name="Study desks and laundry",n.add(ku(i,"Open desk at the rear wall"),ku(t,"Desk beside the blue bed"),ku(e,"Clothes rack")),n}dn();dn();var va=class i extends It{constructor(t,e={}){super(t),this.isReflector=!0,this.type="Reflector",this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let n=this,s=e.color!==void 0?new qt(e.color):new qt(8355711),r=e.textureWidth||512,o=e.textureHeight||512,a=e.clipBias||0,c=e.shader||i.ReflectorShader,l=e.multisample!==void 0?e.multisample:4,h=new Vn,u=new D,f=new D,d=new D,p=new ue,x=new D(0,0,-1),m=new Ue,g=new D,_=new D,v=new Ue,M=new ue,S=new Xn(r,o,{samples:l,type:ri}),b=new xi({name:c.name!==void 0?c.name:"unspecified",uniforms:vl.clone(c.uniforms),fragmentShader:c.fragmentShader,vertexShader:c.vertexShader});b.uniforms.tDiffuse.value=S.texture,b.uniforms.color.value=s,b.uniforms.textureMatrix.value=M,this.material=b,this.onBeforeRender=function(y,E,L){let R=this.getReflectionCamera(L);if(f.setFromMatrixPosition(n.matrixWorld),d.setFromMatrixPosition(L.matrixWorld),p.extractRotation(n.matrixWorld),u.set(0,0,1),u.applyMatrix4(p),g.subVectors(f,d),g.dot(u)>0===!0&&this.forceUpdate===!1)return;g.reflect(u).negate(),g.add(f),p.extractRotation(L.matrixWorld),x.set(0,0,-1),x.applyMatrix4(p),x.add(d),_.subVectors(f,x),_.reflect(u).negate(),_.add(f),R.position.copy(g),R.up.set(0,1,0),R.up.applyMatrix4(p),R.up.reflect(u),R.lookAt(_),R.far=L.far,R.updateMatrixWorld(),R.projectionMatrix.copy(L.projectionMatrix),R.projectionMatrix.elements[8]*=-1,R.projectionMatrix.elements[12]*=-1,M.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),M.multiply(R.projectionMatrix),M.multiply(R.matrixWorldInverse),M.multiply(n.matrixWorld),h.setFromNormalAndCoplanarPoint(u,f),h.applyMatrix4(R.matrixWorldInverse),m.set(h.normal.x,h.normal.y,h.normal.z,h.constant);let C=R.projectionMatrix;R.isOrthographicCamera?(v.x=(Math.sign(m.x)+C.elements[8])/C.elements[0],v.y=(Math.sign(m.y)+C.elements[9])/C.elements[5],v.z=-L.far,v.w=1):(v.x=(Math.sign(m.x)+C.elements[8])/C.elements[0],v.y=(Math.sign(m.y)+C.elements[9])/C.elements[5],v.z=-1,v.w=(1+C.elements[10])/C.elements[14]),m.multiplyScalar(2/m.dot(v)),C.elements[2]=m.x,C.elements[6]=m.y,R.isOrthographicCamera?(C.elements[10]=m.z-a,C.elements[14]=m.w-1):(C.elements[10]=m.z+1-a,C.elements[14]=m.w),n.visible=!1;let N=y.getRenderTarget(),I=y.xr.enabled,B=y.shadowMap.autoUpdate;y.xr.enabled=!1,y.shadowMap.autoUpdate=!1,y.setRenderTarget(S),y.state.buffers.depth.setMask(!0),y.autoClear===!1&&y.clear(),y.render(E,R),y.xr.enabled=I,y.shadowMap.autoUpdate=B,y.setRenderTarget(N);let H=L.viewport;H!==void 0&&y.state.viewport(H),n.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return S},this.dispose=function(){S.dispose(),n.material.dispose()},this.getReflectionCamera=function(y){let E=this._reflectionCameras.get(y);return E===void 0&&(E=y.clone(),this._reflectionCameras.set(y,E)),E}}};va.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};dn();var Xu=-.014,Pv=new Be(1,1,1),Lv=new ii(1,16,10),Hs=Math.PI*2,S0=(i,t,e)=>new D(i,t,e);function on(i,t,e=.75,n={}){return new re({name:i,color:t,roughness:e,...n})}var _e={stool:on("Stool edge \xB7 maple veneer","#b49972",.65,{map:cr}),steel:on("Stool square tube \xB7 grey enamel","#92928b",.47,{metalness:.28}),rubber:on("Stool foot and shoe rubber","#373836"),kraft:on("Open corrugated carton","#aa8763",.91),kraftEdge:on("Corrugated fold edge","#80674d",.93),tape:on("Amber packing tape","#cf9855",.35),film:on("Fine stretch-wrap laps","#d8dedb",.25,{transparent:!0,opacity:.19,depthWrite:!1,side:le}),cream:on("Cream laundry tub","#e4ddc8",.33,{vertexColors:!0}),sage:on("Celadon washbowl","#c9c5ad",.38,{vertexColors:!0}),pink:on("Fluted dusty-pink washbowl","#cbb5a6",.36,{vertexColors:!0}),lilac:on("Mauve shallow washing dish","#bc91a6",.37,{vertexColors:!0}),sack:on("Translucent gathered shopping film","#e0ded7",.3,{side:le,transparent:!0,opacity:.33,depthWrite:!1}),mint:on("Pale mint crumpled film","#c7d8c1",.48,{side:le}),blush:on("Rose wrapper film","#d59d9e",.4,{side:le}),red:on("Red bundle in the clear bag","#bd534c",.5),dark:on("Grey trainer upper","#444547",.86),orange:on("Orange trainer collar piping","#dc6950",.83),sole:on("Trainer light grey sole","#c2bdad",.67)},qu={};for(let[i,t]of Object.entries({slate:"#747887",blue:"#747a91",denim:"#636676",dove:"#a5a198",linen:"#d3cfc2",olive:"#68674f",grey:"#777773",white:"#e4e1d5"}))qu[i]=on("Laundry textile \xB7 "+i,t,.94,{map:Il,side:le});function Ei(i,t,e=0,n=0,s=0,r=0){let o=new Xt;return o.name=t,o.position.set(e,n,s),o.rotation.y=r,i.add(o),o}function ba(i,t,e,n=0,s=0,r=0){let o=new It(t,e);return o.position.set(n,s,r),o.receiveShadow=!0,o.castShadow=!e.transparent,i.add(o),o}function $n(i,t,e,n,s,r,o,a){let c=ba(i,Pv,t,e,n,s);return c.scale.set(r,o,a),c}function Bl(i,t,e,n,s,r,o,a){let c=ba(i,Lv,t,e,n,s);return c.scale.set(r,o,a),c}function Vu(i,t,e,n,s=14){let r=new Le(e.map(o=>S0(...o)));return ba(i,new Je(r,s,n,5,!1),t)}function pr(i,t,e,n,s,r=!1){let o=[],a=[],c=[],l=[];for(let u=0;u<=n;u++)for(let f=0;f<=e;f++){let d=f/e,p=u/n,[x,m,g,_]=s(d,p,u);if(o.push(x,m,g),a.push(d,p),_!==void 0&&l.push(_,_,_),f===e||u===n)continue;let v=u*(e+1)+f,M=v+1,S=v+e+1,b=S+1;c.push(...r?[v,S,M,M,S,b]:[v,M,S,M,b,S])}let h=new Kt;return h.setIndex(c),h.setAttribute("position",new ct(o,3)),h.setAttribute("uv",new ct(a,2)),l.length&&h.setAttribute("color",new ct(l,3)),h.computeVertexNormals(),ba(i,h,t)}function zl(i,t,e,n,s,r,o,a,c,l=0,h=!1){let u=Ei(i,t,n,s,r),f=[[.015,0,0],[.64,0,0],[.72,.04,.4],[.79,.19,1],[.95,.86,1],[.965,.93,.32],[1,.944,0],[1.023,.962,0],[1.027,.982,0],[1.013,1,0],[.987,1.004,0],[.966,.982,0],[.944,.937,0],[.913,.865,0],[.745,.19,0],[.692,.091,0],[.645,.071,0],[.014,.071,0]];return pr(u,e,l?112:56,f.length-1,(p,x,m)=>{let[g,_,v]=f[m],M=Hs*p,S=l?.012*v*(.5+.5*Math.cos(l*M)):0,b=h&&m>=5&&m<=12?.055*Math.pow(Math.abs(Math.cos(M)),14)*Math.sin((m-5)*Math.PI/7):0,y=g+S+b,E=m>12?.8+.2*_:1;return[Math.cos(M)*y*o,c*_,Math.sin(M)*y*a,E]},!0),u}function Si(i,t,e,n,s,r,o,a,c,l){let h=Ei(i,"Folded wet fabric",e,n,s,c);return pr(h,qu[t],18,13,(u,f)=>{let d=2*u-1,p=2*f-1,x=Math.sin(Math.PI*u)*Math.sin(Math.PI*f),m=Math.cos(d*9.6+p*2.8+l)+.42*Math.sin(p*12-d*3+l),g=r*(d*.5+.07*Math.sin(4*f+l)*x)*(1-.17*p*p),_=o*(p*.5+.05*Math.sin(d*6+l))*(1-.12*d*d);return[g,a*(.15+.7*x+.22*m*(.17+.83*x)),_]},!0)}function Dv(i){let t=zl(i,"Floor \xB7 sage bowl with overflowing blue laundry",_e.sage,1.118,Xu,2.363,.171,.168,.133);Si(t,"denim",.007,.049,.015,.219,.216,.074,.22,.41),Si(t,"slate",.025,.086,-.032,.179,.119,.067,-.58,1.6),Si(t,"blue",.023,.097,.05,.121,.119,.071,.93,1.25);let e=new Le([[.025,.099,0],[-.052,.11,0],[-.109,.138,0],[-.154,.146,0],[-.178,.129,0],[-.196,.068,0],[-.202,.024,0]].map(s=>S0(...s)));pr(t,qu.blue,17,24,(s,r)=>{let o=e.getPoint(r),a=2*s-1;return[o.x+.005*Math.cos(12*s+r),o.y+.01*Math.cos(15*s+r*2),-.017+a*(.056+.018*r)+.008*Math.sin(r*6)]},!0);let n=zl(i,"Floor \xB7 ribbed pink bowl",_e.pink,1.141,Xu,2.701,.151,.151,.143,32);Si(n,"dove",-.011,.027,-.009,.16,.131,.056,-.44,.69),Si(n,"linen",.012,.044,.007,.131,.08,.051,.55,2.43)}function M0(i,t,e,n){let s=Ei(i,"Orange-lined trainer",t,0,e,n),r=(h,u)=>{let f=Math.cos(h),d=Math.sin(h),p=.045*(.91-.08*f+.15*Math.cos((f+.25)*3.2));return[u*d*p,u*f*.114]},o=[[.96,0],[1,.007],[1,.016],[.98,.024]];pr(s,_e.sole,30,3,(h,u,f)=>{let d=Hs*h,[p,x]=r(d,o[f][0]);return[p,o[f][1]+.005*Math.pow(Math.max(0,-Math.cos(d)),5),x]});let a=[[.98,0],[.94,.33],[.77,.67],[.48,.88],[.03,1]];pr(s,_e.dark,32,4,(h,u,f)=>{let d=Hs*h,p=Math.cos(d),[x,m]=r(d,a[f][0]);return[x,.023+a[f][1]*(.036+.009*p),m+a[f][1]*.011]}),Bl(s,_e.dark,0,.057,.057,.034,.022,.04);let c=Array.from({length:27},(h,u)=>{let f=Hs*u/26;return[.029*Math.cos(f),.078+.005*Math.sin(f),.057+.036*Math.sin(f)]});Vu(s,_e.orange,c,.0037,28),Bl(s,_e.rubber,0,.077,.057,.026,.0018,.032);let l=Bl(s,_e.dark,0,.068,.016,.022,.006,.032);l.rotation.x=-.3;for(let h=0;h<3;h++){let u=-.001-.016*h;Vu(s,_e.sole,[[-.018,.064-.004*h,u-.005],[0,.068-.004*h,u],[.018,.064-.004*h,u+.006]],.0016,5)}for(let h of[-1,1])Vu(s,_e.sole,[[h*.035,.039,.07],[h*.037,.047,.037],[h*.038,.046,.007],[h*.04,.038,-.032]],.0027,9)}function Nv(i){let t=Ei(i,"Open narrow corrugated carton beside stool",.449,0,2,-.032),e=.174,n=.337,s=.298,r=.004;$n(t,_e.kraft,0,.003,0,e,.006,n);for(let l of[-1,1]){$n(t,_e.kraft,l*(e-r)/2,s/2,0,r,s,n),$n(t,_e.kraft,0,s/2,l*(n-r)/2,e,s,r);let h=Ei(t,"Creased end flap",0,s,l*n/2);h.rotation.x=l*(l<0?.42:.66),$n(h,_e.kraft,0,.024,0,e-.003,.048,.003),$n(h,_e.kraftEdge,0,.048,0,e-.003,.0015,.003)}let o=Ei(t,"Folded long flap",-e/2,s,0);o.rotation.z=.48,$n(o,_e.kraft,0,.019,0,.003,.038,n-.005);let a=Ei(t,"Recycled bottle inside open box",-.008,.179,-.014,-.07);a.rotation.x=.68;let c=[[0,0],[.024,0],[.032,.019],[.029,.036],[.031,.073],[.026,.098],[.014,.107],[.012,.125],[0,.126]];ba(a,new gi(c.map(l=>new ot(...l)),18),_e.dark);for(let l=0;l<6;l++)$n(t,_e.kraftEdge,-.025+l*.006,.091,.171,.0018,.028,.001)}function E0(i){let n=new Uint8Array(122880),s=i?19:71,r=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296,o=(c,l,h,u,f,d)=>c>=h&&c<=u&&l>=f&&l<=d;for(let c=0;c<192;c++)for(let l=0;l<160;l++){let h=l/159,u=c/191,f=(c*160+l)*4,d=i?[191,138,70]:[105,106,105];if(i){let _=Math.abs(h-.34)<.035*(1-Math.max(0,(.6-u)/.08))&&u>.52&&u<.6,v=o(h,u,.337,.344,.5,.54)||o(h,u,.321,.36,.495,.501),M=o(h,u,.64,.65,.51,.57)||u>=.57&&u<.605&&Math.abs(h-.645)<(.606-u)*.6,S=o(h,u,.21,.77,.806,.814)||o(h,u,.25,.72,.771,.777);(_||v||M||S)&&(d=[219,208,171])}else{o(h,u,.18,.81,.3,.79)&&(d=[90,95,97]);let v=Math.abs(Math.sqrt(((h-.51)/.27)**2+((u-.51)/.19)**2)-.78)<.045,M=o(h,u,.222,.35,.683,.701)||o(h,u,.222,.4,.644,.652);(v||M)&&(d=[155,157,146])}let p=u*28+.75*Math.sin(h*10+u*8)+.3*Math.sin(h*24+u*7),x=Math.pow(Math.max(0,Math.cos(Hs*p)),7)*(.3+.7*Math.sin((h+.06)*Math.PI)**2),m=Math.pow(Math.max(0,Math.cos(Hs*(u*48+.32*h+.23*Math.sin(h*22)))),10),g=10*x+4*m+5*(r()-.5);for(let _=0;_<3;_++)n[f+_]=Math.max(0,Math.min(255,Math.round(d[_]+g)));n[f+3]=255}let a=new yn(n,160,192);return a.colorSpace=ve,a.name=i?"Printed amber carton with wrap creases":"Grey printed carton beneath film",a.minFilter=He,a.magFilter=Re,a.generateMipmaps=!0,a.needsUpdate=!0,on(a.name,"#ffffff",.52,{map:a})}var v0=E0(!0),b0=E0(!1);function Uv(i){let r=Ei(i,"Orange-grey shipping carton in stretch film",0,.438,0);$n(r,[b0,b0,_e.tape,_e.kraft,v0,v0],0,.458/2,0,.387,.458,.387),$n(r,_e.tape,0,.458+7e-4,0,.044,.0012,.387-.002);let o=.387/2+8e-4,a=.387/2+8e-4,c=[[-o,-a],[o,-a],[o,a],[-o,a],[-o,-a]];for(let l=0;l<5;l++){let h=.051+.074*l;pr(r,_e.film,24,1,(u,f)=>{let d=u*4,p=Math.min(3,Math.floor(d)),x=d-p,[m,g]=c[p],[_,v]=c[p+1],M=.014*Math.sin(Hs*u+l*.65)+.0025*Math.sin(19*u+2*l),S=.005+.003*Math.sin(u*9+l);return[m+(_-m)*x,h+M+f*S,g+(v-g)*x]})}return .438+.458+.0013}function Fv(i){let t=Ei(i,"Grey-legged stool supporting wrapped carton",.785,0,1.966);$n(t,_e.stool,0,.428,0,.424,.02,.424);for(let o of[-1,1])for(let a of[-1,1]){let c=o*.183,l=a*.182;$n(t,_e.steel,c,.213,l,.018,.418,.018),$n(t,_e.rubber,c,.004,l,.02,.008,.02)}for(let o of[-1,1])$n(t,_e.steel,o*.183,.403,0,.015,.028,.368),$n(t,_e.steel,0,.403,o*.182,.368,.028,.015);M0(t,-.066,.041,.056),M0(t,.046,.01,-.103);let s=Uv(t),r=zl(t,"Large cream wash tub with turned lip",_e.cream,0,s,0,.216,.202,.183,0,!0);Si(r,"grey",-.027,.048,.004,.206,.159,.06,-.38,.6),Si(r,"dove",.039,.065,-.003,.126,.095,.06,.53,2.2)}function Wu(i,t,e,n,s,r,o,a,c,l,h){let u=Ei(i,t,n,s,r,l);return pr(u,e,37,10,(f,d)=>{let p=Hs*f,x=Math.sin(7*p+h+3*d)+.35*Math.cos(13*p-2*d),g=.62+.48*Math.sin(Math.PI*d)-.23*d+.076*x;return[o*(Math.cos(p)*g+.12*d),c*(d+.13*d**3*Math.sin(3*p+h)+.035*d*Math.cos(7*p+h)),a*(Math.sin(p)*g+.18*d)]},!0),u}function Ov(i){let e=zl(i,"Counter \xB7 pink shallow basin with olive and pale clothes",_e.lilac,1.329,.865,2.098,.15,.148,.08);Si(e,"grey",-.001,.043,.006,.205,.171,.057,-.2,1.15),Si(e,"olive",.031,.084,.019,.185,.185,.074,.53,1.94),Si(e,"white",-.028,.096,-.024,.193,.076,.048,-.29,2.75),Si(e,"linen",-.038,.09,.044,.104,.063,.043,.7,.65),Wu(i,"Crumpled pink wrapper behind dish",_e.blush,1.409,.865,1.953,.067,.044,.102,.43,1.17),Wu(i,"Mint carry bag beside shallow dish",_e.mint,1.146,.865,2.115,.06,.084,.092,-.33,2.22);let n=Wu(i,"Clear bag containing red laundry",_e.sack,1.181,.865,2.355,.069,.061,.114,.14,1.2);Bl(n,_e.red,.006,.039,.005,.051,.038,.042).rotation.z=.35,Si(n,"linen",.005,.066,-.006,.068,.052,.025,.2,.52)}function w0(i){let t=Ei(i,"Balcony laundry storage"),e=Ei(t,"Door-end storage",0,Xu,0);Fv(e),Nv(e),Dv(t),Ov(t)}var Oi=-.46,an=1.56,Yu=1.62,li=3.72,ao=2.68,C0=.865,Ju=.24,Bv=new Be(1,1,1),jn=(i,t,e)=>new D(i,t,e),zv=jn(0,1,0),be=(i,t=.75,e=0)=>new re({color:i,roughness:t,metalness:e}),lt={plaster:be("#968c7e"),soffit:be("#d9d7cc"),concrete:be("#8c8e88"),tile:[be("#c7c8c4",.55),be("#cdceca",.54),be("#c9ccca",.53)],mortar:be("#818381"),trim:be("#aeb3ae"),granite:be("#e9ebea",.25),ceramic:be("#f4f1e6",.19),drain:be("#a8afaf",.27,.64),chrome:be("#c1c6c3",.27,.64),cavity:be("#333936",.74),gasket:be("#575852",.81),rail:be("#424644",.5,.48),slat:be("#967c63"),warm:be("#e5d69f"),cotton:be("#ddd9c7"),greyTowel:be("#b4b3ac"),dark:be("#494954"),green:be("#cadbb9",.36),indigo:be("#515f8d"),ice:be("#67adbc",.44),basinInside:be("#f1eee0",.18),charcoal:be("#222426",.21),creamCup:be("#c5bba9",.45),bristles:be("#81ccc2",.7),cobalt:be("#354781",.34),glass:new re({color:"#6d7d8a",metalness:.09,roughness:.23,transparent:!0,opacity:.72}),pink:be("#b8888c",.49),wireBlue:be("#54889d",.46,.15),enamel:be("#e8e6dd",.47),capGreen:new re({color:"#afd5ad",roughness:.18,transparent:!0,opacity:.56,depthWrite:!1}),tubeBlue:be("#99aaba",.52)};lt.basinInside.vertexColors=!0;An(lt.plaster,"plaster",7,5,.26);An(lt.granite,"granite",3.5,3.5,.24);An(lt.chrome,"brushed",1.5,2,.2);for(let i of lt.tile)An(i,"outdoorTile",1,1,.23);for(let i of[lt.greyTowel,lt.cotton,lt.dark,lt.warm])An(i,"woven",3,7,.32),i.side=le;function qn(i,t,e,n=0,s=0,r=0){let o=new It(t,e);return o.position.set(n,s,r),o.receiveShadow=!0,o.castShadow=!0,i.add(o),o}function je(i,t,e,n,s,r,o,a){if(t===lt.granite){let l=new Be(r,o,a),h=l.attributes.uv,u=l.attributes.position,f=l.attributes.normal;for(let d=0;d<h.count;d++){let p=Math.abs(f.getX(d))>.8?u.getZ(d)+s:u.getX(d)+e,x=Math.abs(f.getY(d))>.8?u.getZ(d)+s:u.getY(d)+n;h.setXY(d,p,x)}return qn(i,l,t,e,n,s)}let c=qn(i,Bv,t,e,n,s);return c.scale.set(r,o,a),c}function hi(i,t,e,n,s,r=9){let o=jn(...n).sub(jn(...e)),a=jn(...e).addScaledVector(o,.5),c=qn(i,new Ze(s,s,o.length(),r),t);return c.position.copy(a),c.quaternion.setFromUnitVectors(zv,o.normalize()),c}function qe(i,t,e,n,s,r,o=1,a=1,c=36){let l=new gi(r.map(([u,f])=>new ot(u,f)),c),h=qn(i,l,t,e,n,s);return h.scale.set(o,1,a),h}function mr(i,t,e,n,s=14){let r=new Le(e.map(o=>jn(...o)));return qn(i,new Je(r,s,n,7,!1),t)}function ks(i,t,e,n,s,r,o,a,c){return qn(i,new Fs(r,o,a,2,c),t,e,n,s)}function Qn(i,t,e=0,n=0,s=0){let r=new Xt;return r.name=t,r.position.set(e,n,s),i.add(r),r}function Hv(i,t,e){let n=an-Oi,s=li-Yu,r=(Oi+an)/2,o=(Yu+li)/2;je(i,lt.mortar,r,-.076,o,n+.045,.102,s);let a=.49;for(let m=0;m<Math.ceil(n/a);m++)for(let g=0;g<Math.ceil(s/a);g++){let _=Oi+m*a,v=Math.min(_+a,an),M=Yu+g*a,S=Math.min(M+a,li);je(i,lt.tile[(m*5+g*7)%3],(_+v)/2,-.022,(M+S)/2,v-_-.003,.016,S-M-.003)}je(t,lt.plaster,an+.031,ao/2,o,.062,ao,s),je(t,lt.concrete,an-.007,.035,o,.014,.092,s),je(e,lt.soffit,r,ao+.033,o,n+.07,.066,s+.025),je(e,lt.plaster,r,ao-.085,li-.09,n,.17,.2);let c=1.69,l=C0+Ju-.002,h=1.9105,u=h-l,f=(h+l)/2;je(t,lt.gasket,an-.006,f,2.71,.012,u+.009,c+.009);let d=new va(new En(c,u),{color:14146518,textureWidth:512,textureHeight:384,clipBias:.002,multisample:0}),p=new qt(13228249),x=d.onBeforeRender;d.onBeforeRender=function(m,g,..._){let v=g.background;g.background=v||p;try{x.call(this,m,g,..._)}finally{g.background=v}},d.name="Mirror",d.rotation.y=-Math.PI/2,d.position.set(an-.016,f,2.71),t.add(d),Xv(t,l,h);for(let m of[2.71-c/2,2.71+c/2])je(t,lt.trim,an-.013,f,m,.006,u,.003);for(let m of[l+.065,h-.065])for(let g of[1.91,3.51])hi(t,lt.gasket,[an-.017,m,g],[an-.022,m,g],.009,18),hi(t,lt.drain,[an-.022,m,g],[an-.024,m,g],.006,18)}function kv(i,t,e,n){qe(i,lt.ceramic,t,e,n,[[.12,-.153],[.34,-.149],[.65,-.122],[.91,-.065],[1.028,-.002],[1.047,.005],[1.052,.01],[1.043,.015],[1.012,.018],[.985,.015]],.142,.211,72);let a=[],c=[],l=[],h=[];function u(b,y){let E=-.137+.152*Math.pow(y/.985,2.1);a.push(.142*y*Math.cos(b),E,.211*y*Math.sin(b)),c.push(b/(Math.PI*2)+.5,y);let L=Math.pow(Math.max(0,.5+.5*Math.cos(b-1.9)),3),R=.68+.32*Math.sin(b*51+y*71)*Math.cos(y*44-b*38),A=L*Math.exp(-Math.pow((y-.69)/.32,2))*R,C=.52*Math.exp(-Math.pow((y-.91)/.055,2))*(.5+.5*Math.cos(b+1.6)),N=.82+.18*y*y;return l.push(N*(1-.018*A-.075*C),N*(1-.19*A-.13*C),N*(1-.41*A-.3*C)),a.length/3-1}let f=.072,d=.787,p=.875,x=[-Math.PI,-f,f,Math.PI],m=[.12,d,p,.985];for(let b=0;b<3;b++)for(let y=0;y<3;y++){if(b===1&&y===1)continue;let E=b===1?8:60,L=y===0?25:y===1?7:9,R=a.length/3;for(let A=0;A<=L;A++)for(let C=0;C<=E;C++)if(u(Ht.lerp(x[b],x[b+1],C/E),Ht.lerp(m[y],m[y+1],A/L)),C<E&&A<L){let N=R+A*(E+1)+C,I=N+1,B=N+E+1;h.push(N,I,B,I,B+1,B)}}let g=(d+p)/2,_=(p-d)/2,v=[];for(let b=0;b<40;b++){let y=Math.PI*2*b/40,E=Math.cos(y),L=Math.sin(y),R=1/Math.max(Math.abs(E),Math.abs(L)),A=u(f*E*R,g+_*L*R),C=u(f*.84*E,g+_*.65*L);v.push([A,C])}for(let b=0;b<v.length;b++){let[y,E]=v[b],[L,R]=v[(b+1)%v.length];h.push(y,L,E,E,L,R)}let M=new Kt;M.setAttribute("position",new ct(a,3)),M.setAttribute("color",new ct(l,3)),M.setAttribute("uv",new ct(c,2)),M.setIndex(h),M.computeVertexNormals(),qn(i,M,lt.basinInside,t,e,n).name="Undermount oval washbasin",qn(i,new ii(1,16,9),lt.cavity,t+.142*g+.006,e-.031,n).scale.set(.0055,.014,.021),qe(i,lt.drain,t,e-.136,n,[[.014,0],[.025,.002],[.027,.004],[.024,.005],[.015,.005]],1,1,36).name="Recessed basin waste",qe(i,lt.cavity,t,e-.135,n,[[.015,0],[0,0]],1,1,24);for(let b of[-.006,.006])hi(i,lt.drain,[t-.012,e-.132,n+b],[t+.012,e-.132,n+b],.0014,6)}function Gv(i,t,e,n){let s=Qn(i,"Single-lever basin mixer",t,e,n);qe(s,lt.chrome,0,0,0,[[.026,0],[.027,.004],[.026,.008],[.019,.012],[.018,.115],[.016,.122],[0,.122]],1,1,32);let r=ks(s,lt.chrome,-.049,.094,0,.115,.024,.037,.006);r.rotation.z=.095,hi(s,lt.gasket,[-.097,.083,0],[-.097,.077,0],.01,16),hi(s,lt.drain,[-.097,.077,0],[-.097,.075,0],.0075,16),hi(s,lt.chrome,[0,.116,0],[0,.128,0],.012,22),ks(s,lt.chrome,-.018,.13,0,.067,.009,.024,.004).rotation.z=.066}function Vv(i,t,e,n){let s=Qn(i,"Slim mint bottle with rounded cap",t,e,n),r=qe(s,lt.green,0,0,0,[[0,0],[.022,0],[.028,.002],[.033,.006],[.036,.012],[.037,.021],[.0375,.035],[.037,.066],[.036,.097],[.0355,.131],[.037,.158],[.0388,.178],[.039,.189],[.0384,.199],[.0364,.209],[.0331,.218],[.0285,.227],[.024,.234],[.021,.24],[.02,.245],[.02,.249],[.018,.251],[0,.251]],.9,1.03,40),o=r.geometry.attributes.position;for(let c=0;c<o.count;c++){let l=o.getY(c)/.251,h=Math.atan2(o.getX(c),o.getZ(c)),u=Math.pow(Math.sin(Math.PI*l),2)*Math.cos(h*2+l*4.1);o.setX(c,o.getX(c)*(1+.055*u)),o.setZ(c,o.getZ(c)*(1-.038*u))}r.geometry.computeVertexNormals(),qe(s,lt.green,0,.247,0,[[.018,0],[.02,.001],[.02,.005],[.018,.007],[.012,.008],[.012,.015],[.01,.018],[0,.018]],1,1,32);let a=qe(s,lt.capGreen,0,.252,0,[[.019,0],[.0205,.002],[.021,.008],[.0208,.015],[.019,.023],[.016,.029],[.011,.0335],[.006,.036],[0,.037]],1,1,44);a.name="Translucent pale green dome cap"}function Zu(i,t,e,n,s,r,o){qe(i,lt.enamel,t,e,n,[[.014,0],[.014,.012],[.013,.017]],1,1,20),qe(i,s,t,e,n,[[.012,.013],[.017,.021],[.021,o*.5],[.024,o-.006],[.024,o-.002],[0,o]],.57,1,26),ks(i,r,t-.0115,e+o*.48,n,.002,.027,.023,8e-4),je(i,s,t,e+o,n,.013,.003,.049)}function Wv(i,t,e,n){let s=[],r=[],o=[];for(let h=0;h<=10;h++)for(let u=0;u<=21;u++){let f=u/21,d=h/10,p=Math.sin(f*15+d*2.8);if(s.push((f-.5)*.128+.012*Math.sin(d*5),.006+.012*(1+p)*Math.sin(Math.PI*d)+.003*d,(d-.5)*.068+.011*Math.sin(f*8)),r.push(f,d),u<21&&h<10){let x=h*22+u;o.push(x,x+21+1,x+1,x+1,x+21+1,x+21+2)}}let l=new Kt;l.setAttribute("position",new ct(s,3)),l.setAttribute("uv",new ct(r,2)),l.setIndex(o),l.computeVertexNormals(),qn(i,l,lt.cotton,t,e,n).name="Counter wiping cloth"}function I0(i){return()=>(i=Math.imul(1664525,i)+1013904223>>>0,i/4294967296)}function P0(i,t,e,n,s,r,o){let a=[],c=[],l=[],h=[];for(let[p,x,m,g,_,v]of n){let M=a.length/3;for(let[S,b]of s)for(let y=0;y<14;y++){let E=y*Math.PI*2/14,L=1+.13*Math.sin(3*E+_)+.12*Math.sin(5*E-_*.5),R=p+Math.cos(E)*m*S*L,A=x+Math.sin(E)*g*S*L;a.push(...r(R,A)),c.push(...o(R,A)),l.push(1,1,1,b*v*(.86+.14*Math.cos(E+_)))}for(let S=0;S<s.length-1;S++)for(let b=0;b<14;b++){let y=M+S*14+b,E=M+S*14+(b+1)%14;h.push(y,E,y+14,E,E+14,y+14)}}let f=new Kt;f.setAttribute("position",new ct(a,3)),f.setAttribute("uv",new ct(c,2)),f.setAttribute("color",new ct(l,4)),f.setIndex(h),f.computeVertexNormals();let d=qn(i,f,e);return d.name=t,d.castShadow=!1,d.receiveShadow=!1,d.renderOrder=2,d}function Xv(i,t,e){let n=I0(1741),s=[];for(let o=0;o<330;o++){let a=1.9+1.64*Math.pow(n(),.55),c=t+.012+(e-t-.04)*Math.pow(n(),1.5),l=9e-4+.0031*Math.pow(n(),3);s.push([a,c,l,l*(1+n()*.65),n()*7,.42+.56*n()])}let r=new Gr({color:14868951,transparent:!0,depthWrite:!1,vertexColors:!0,side:le});P0(i,"Dried spray on balcony mirror",r,s,[[.001,.05],[.61,.045],[.79,.23],[1,0]],(o,a)=>[an-.0176,a,o],(o,a)=>[o,a])}function qv(i,t,e,n,s,r){let o=I0(6117),a=[];for(let l=0;l<230;l++){let h=1.025+o()*.48,u=2.7+o()*.83,f=.002+.021*Math.pow(o(),3),d=f*(.65+o()*.8),p=f*(1+o()*.6);Math.pow((h-e)/(.137+1.3*d),2)+Math.pow((u-n)/(.202+1.3*p),2)<1||h-d*1.25<1.014||h+d*1.25>1.518||a.push([h,u,d,p,o()*9,.55+o()*.44])}for(let l=0;l<110;l++){let h=o()*Math.PI*2;if(Math.sin(h)>.2&&o()<.58)continue;let u=.005+.021*o(),f=e+(.137+u)*Math.cos(h),d=n+(.202+u)*Math.sin(h),p=.002+.005*o();a.push([f,d,p,p*1.4,o()*8,.75])}let c=lt.granite.clone();c.name="Wet polished black stone",c.color.set("#6f7475"),c.roughness=.075,c.vertexColors=!0,c.transparent=!0,c.depthWrite=!1,c.side=le,P0(i,"Wet stone around the tap and cups",c,a,[[.001,.86],[.58,.83],[.86,.62],[1,0]],(l,h)=>[l,t+55e-5,h],(l,h)=>[h-r,l-s])}function Yv(i,t,e,n){let s=Qn(i,"Corrugated silver hose to floor"),r=1.343,o=n+.211,a=new Le([jn(t,e,n),jn(t+.001,e-.081,n),jn(t+.008,.39,n+.046),jn(t+.045,.184,n+.131),jn(r,.073,o-.011),jn(r,.028,o)]),c=a.getLength(),l=Math.round(c/.009),h=l*4,u=14,f=a.computeFrenetFrames(h,!1),d=[],p=[],x=[];for(let g=0;g<=h;g++){let _=g/h,v=a.getPointAt(_),M=.0168+.0024*Math.cos(_*Math.PI*2*l);for(let S=0;S<=u;S++){let b=S*Math.PI*2/u,y=v.clone().addScaledVector(f.normals[g],M*Math.cos(b)).addScaledVector(f.binormals[g],M*Math.sin(b));if(d.push(y.x,y.y,y.z),p.push(S/u,_),g<h&&S<u){let E=g*(u+1)+S;x.push(E,E+1,E+u+1,E+1,E+u+2,E+u+1)}}}let m=new Kt;m.setIndex(x),m.setAttribute("position",new ct(d,3)),m.setAttribute("uv",new ct(p,2)),m.computeVertexNormals(),qn(s,m,lt.drain),qe(s,lt.ceramic,r,-.014,o,[[.037,0],[.037,.012],[.033,.017],[.03,.018]],1,1,32),qe(s,lt.chrome,r,.003,o,[[.03,0],[.03,.01],[.025,.014],[.024,.03],[.021,.031]],1,1,32),qe(s,lt.enamel,t,e-.037,n,[[.022,0],[.025,.005],[.025,.026],[.021,.035]],1,1,28)}function Zv(i,t,e,n){let s=Qn(i,"Perforated steel tea infuser in screw lid",t,e,n);qe(s,lt.charcoal,0,0,0,[[0,0],[.035,0],[.037,.004],[.037,.017],[.034,.02],[.031,.02],[.03,.007],[0,.007]],1,1,36);let r=.013,o=.046,a=21,c=7,l=[],h=[],u=[];function f(x,m){let g=.0275-.006*m+.0018*Math.sin(Math.PI*m);l.push(g*Math.cos(x),r+m*o,g*Math.sin(x)),h.push(x/(Math.PI*2),m)}for(let x=0;x<c;x++)for(let m=0;m<a;m++){let g=l.length/3;for(let _ of[!0,!1])for(let v=0;v<8;v++){let M=v*Math.PI/4,S=Math.cos(M),b=Math.sin(M),y=_?.5/Math.max(Math.abs(S),Math.abs(b)):.266;f((m+.5+S*y)*Math.PI*2/a,(x+.5+b*y)/c)}for(let _=0;_<8;_++){let v=g+_,M=g+(_+1)%8;u.push(v,v+8,M,M,v+8,M+8)}}let d=new Kt;d.setIndex(u),d.setAttribute("position",new ct(l,3)),d.setAttribute("uv",new ct(h,2)),d.computeVertexNormals();let p=lt.drain.clone();p.side=le,p.name="Perforated brushed steel",qn(s,d,p),qe(s,lt.drain,0,r+o,0,[[.0216,0],[.021,.002],[.015,.003],[0,.003]],1,1,28)}function T0(i,t,e,n,s){let r=Qn(i,s?"White toothbrush laid across smoky cup":"Upright mint-tipped toothbrush",t,e,n);qe(r,lt.enamel,0,0,0,[[0,0],[.009,0],[.011,.004],[.0108,.067],[.0096,.097],[.005,.114],[.0035,.125],[.0028,.16],[.0028,.168],[0,.17]],1,1,22),ks(r,lt.enamel,0,.165,0,.0075,.019,.0055,.0024);for(let o=0;o<6;o++){let a=o===0||o===3?lt.tubeBlue:lt.bristles;ks(r,a,-.0034,.158+o*.0027,0,.0045,.0024,.006,9e-4)}s?r.rotation.x=-1.46:(r.rotation.z=-.074,r.rotation.x=-.047)}function Jv(i,t,e,n){let s=Qn(i,"Waisted cobalt toiletry bottle",t,e,n);qe(s,lt.cobalt,0,0,0,[[0,0],[.034,0],[.036,.005],[.037,.016],[.032,.102],[.023,.156],[.022,.216],[.024,.221],[0,.222]],.84,1,32),qe(s,lt.cobalt,0,.222,0,[[.024,0],[.025,.003],[.025,.014],[.023,.022],[0,.023]],.84,1,32),ks(s,lt.indigo,-.002,.245,.003,.03,.004,.031,.0017);for(let r=0;r<6;r++){let o=r===0?.017:r>3?.009:.013;je(s,lt.ice,-.024,.052+.0073*r,0,.001,.0012,o)}}function Kv(i,t){let e=Qn(i,"Black open travel mug",1.215,t,2.265);qe(e,lt.charcoal,0,0,0,[[0,0],[.029,0],[.034,.005],[.035,.127],[.032,.132],[.032,.149],[.03,.15],[.028,.147],[.029,.028],[0,.024]],1,1,32);for(let c of[.135,.141])qe(e,lt.charcoal,0,c,0,[[.032,0],[.034,.001],[.034,.003],[.032,.004]],1,1,28);mr(e,lt.charcoal,[[0,.112,.032],[0,.105,.047],[0,.077,.052],[0,.035,.045],[0,.034,.032]],.004,20),Zv(i,1.128,t,2.262);let n=Qn(i,"Dark cylindrical item beside red bag",1.057,t+.017,2.366),s=qe(n,lt.charcoal,0,0,0,[[0,-.064],[.014,-.064],[.017,-.057],[.017,.052],[.014,.061],[.011,.062],[0,.062]],1,1,22);s.rotation.x=Math.PI/2,n.rotation.y=-.16;let r=Qn(i,"Beige handled toothbrush cup",1.437,t,2.478);qe(r,lt.creamCup,0,0,0,[[0,0],[.026,0],[.029,.003],[.034,.099],[.033,.103],[.03,.103],[.027,.009],[0,.009]],1,1,28),mr(r,lt.creamCup,[[-.023,.079,-.017],[-.041,.077,-.029],[-.042,.039,-.03],[-.034,.021,-.023],[-.02,.024,-.016]],.004,21),T0(r,0,.01,0,!1),Vv(i,1.435,t,2.586),Zu(i,1.251,t,2.598,lt.enamel,lt.ice,.143),Zu(i,1.45,t,2.71,lt.pink,lt.enamel,.131),Zu(i,1.317,t,2.765,lt.enamel,lt.tubeBlue,.139);let o=Qn(i,"White and aquamarine Y-shaped razor",1.263,t+.005,2.683);ks(o,lt.enamel,-.017,.002,0,.057,.009,.018,.004);for(let c of[-1,1])mr(o,lt.ice,[[.003,.003,0],[.016,.005,c*.011],[.03,.008,c*.017]],.003,10);ks(o,lt.ice,.032,.009,0,.012,.008,.042,.0035),je(o,lt.drain,.035,.013,0,.005,.001,.033);let a=Qn(i,"Smoky blue rinsing cup",1.403,t,2.85);qe(a,lt.glass,0,0,0,[[0,0],[.024,0],[.028,.003],[.034,.089],[.034,.093],[.031,.093],[.031,.088],[.025,.009],[0,.009]],1,1,28),T0(i,1.403,t+.094,2.936,!0),Jv(i,1.454,t,2.958),Wv(i,1.471,t,2.525)}function $v(i){let n=C0,s=1.265,r=3.115,o=new Sn;o.moveTo(-.842,-.271),o.lineTo(.842,-.271),o.lineTo(.842,.271),o.lineTo(-.842,.271),o.closePath();let a=new qi;a.absellipse(r-2.745,s-1.283,.202,.137,0,Math.PI*2,!0,0),o.holes.push(a);let c=new Zn(o,{depth:.036,bevelEnabled:!1,curveSegments:26});c.applyMatrix4(new ue().makeBasis(jn(0,0,1),jn(1,0,0),jn(0,1,0))),qn(i,c,lt.granite,1.283,n-.036,2.745),je(i,lt.granite,1.029,n-.089,2.745,.029,.167,1.681),je(i,lt.granite,1.539,n+(Ju-.006)/2,2.745,.024,Ju+.006,1.682).name="Black stone backsplash";for(let h of[2.745-.824,2.745+.824])je(i,lt.granite,1.283,n-.087,h,.535,.167,.031),hi(i,lt.chrome,[1.47,n-.075,h],[1.5,n-.28,h],.01);let l=n-.044;kv(i,s,l,r),Gv(i,1.468,n,r),Yv(i,s,l-.14,r),qv(i,n,s,r,1.283,2.745),Kv(i,n),w0(i)}function A0(i,t,e,n,s,r,o,a,c=0){let l=[],h=[],u=[];for(let m=0;m<2;m++)for(let g=0;g<=14;g++)for(let _=0;_<=40;_++){let v=_/40,M=g/14,S=v*a*2*Math.PI+c,b=n-M*(o-(m?.06:0))+.024*Math.cos(2*Math.PI*v)*M+.009*Math.sin(S)*M,y=e+(v-.5)*r*(.83+.17*M)+.01*Math.sin(M*3+c),E=s+.014*Math.sin(S+.22*Math.sin(M*6+v*2))*(.55+M)+.012*(m?1:-1)+M*.013;if(l.push(y,b,E),h.push(v,1-M),_<40&&g<14){let L=m*615+g*41+_,R=L+1,A=L+40+1;m?u.push(L,A,R,R,A,A+1):u.push(L,R,A,R,A+1,A)}}for(let m=0;m<40;m++)u.push(m,m+615,m+1,m+1,m+615,m+615+1);let x=new Kt;return x.setAttribute("position",new ct(l,3)),x.setAttribute("uv",new ct(h,2)),x.setIndex(u),x.computeVertexNormals(),qn(i,x,t)}function L0(i,t,e,n,s,r){let o=[],a=[],c=[],l=[];for(let f=0;f<=s;f++)for(let d=0;d<=n;d++){let p=d/n,x=f/s,[m,g,_,v=1]=r(p,x,f);if(o.push(m,g,_),a.push(p,1-x),c.push(v,v,v),d<n&&f<s){let M=f*(n+1)+d,S=M+1,b=M+n+1;l.push(M,S,b,S,b+1,b)}}let h=new Kt;h.setIndex(l),h.setAttribute("position",new ct(o,3)),h.setAttribute("uv",new ct(a,2)),h.setAttribute("color",new ct(c,3)),h.computeVertexNormals();let u=e.clone();return u.vertexColors=!0,Object.assign(qn(i,h,u),{name:t})}function R0(i,t,e,n,s,r,o,a,c){let l=Qn(i,c,t,0,e),h=2.155;mr(l,o,[[0,2.332,-.023],[0,2.354,-.016],[0,2.36,.002],[0,2.349,.018],[0,2.327,.017],[0,2.309,.004],[0,2.278,0]],.0025,20);let u=n/2+.013;mr(l,o,[[0,2.279,0],[-.026,2.256,0],[-u+.026,h+.032,0],[-u,h+.015,0],[-u+.007,h+.001,0],[-u+.033,h,0]],.0028,23),mr(l,o,[[0,2.279,0],[.026,2.256,0],[u-.026,h+.032,0],[u,h+.015,0],[u-.007,h+.001,0],[u-.033,h,0]],.0028,23),hi(l,o,[-u+.032,h,0],[u-.032,h,0],.0028,7);let f=36,d=8,p=r===lt.cotton;L0(l,"Folded towel with woven end bands",r,36,2*f+d,(x,m,g)=>{let _,v,M=0,S=g>f+d;if(g<f)_=1-g/f,v=-.005;else if(S)_=(g-f-d)/f,v=.005;else{let I=Math.PI*(g-f)/d;_=0,v=-.005*Math.cos(I),M=.005*Math.sin(I)}let b=x*Math.PI*2*3.3+a,y=_*(S?1:.89),E=.011*Math.sin(b+_*.6)*_+.004*Math.sin(x*24+a)*_,L=(x-.5)*n*(1+.032*_)+.006*Math.sin(_*2+a)*_,R=h+M-s*y+(.012*Math.sin(x*5+a)+.008*Math.sin(b))*_,A=v*(1+2*_)+E+.004*Math.sin(b)*_,C=p?_>.95?.91:1:_>.8&&_<.85||_>.89&&_<.94?.81:1,N=1-.046*(.5+.5*Math.cos(x*18*Math.PI));return[L,R,A,C*(p?N:1)]})}function jv(i){let t=Qn(i,"Ceiling suspended drying rail"),e=3.265,n=2.34;hi(t,lt.chrome,[Oi+.102,n,e],[an-.087,n,e],.013,24);for(let f of[Oi+.31,an-.33])qe(t,lt.chrome,f,ao-.017,e,[[.01,0],[.026,.006],[.032,.01],[.032,.017]],1,1,24),hi(t,lt.chrome,[f,n+.005,e],[f,ao-.016,e],.008,14),hi(t,lt.drain,[f-.013,n,e],[f+.013,n,e],.015,20);R0(t,.604,e,.354,.813,lt.cotton,lt.wireBlue,.58,"Blue hanger and ribbed ivory towel"),R0(t,.194,e,.392,.897,lt.greyTowel,lt.enamel,1.82,"White hanger and grey bath towel");let s=Qn(i,"Slotted aluminium curtain track"),r=3.585,o=(Oi+an)/2,a=an-Oi-.1;je(s,lt.trim,o,2.503,r,a,.014,.027);for(let f of[-.0115,.0115])je(s,lt.trim,o,2.491,r+f,a,.015,.004),je(s,lt.chrome,o,2.485,r+f*.78,a,.003,.008);for(let f of[-1,1])je(s,lt.enamel,o+f*(a/2-.006),2.495,r,.012,.026,.031);let c=1.195,l=.41,h=2.432,u=8;for(let f=0;f<=u;f++){let d=c+l*(f/u-.5);je(s,lt.enamel,d,2.484,r,.015,.011,.008),mr(s,lt.enamel,[[d,2.484,r],[d,2.463,r],[d,2.435,r-.006],[d+.01,2.427,r-.006],[d+.012,2.444,r-.008]],.0027,12)}L0(s,"Gathered cream curtain",lt.warm,72,25,(f,d)=>{let p=f*Math.PI*2*u,x=c+(f-.5)*l*(1+.2*d)+.013*d,m=h-2.17*d-.008*(1-Math.cos(p))*(1-d)+.014*Math.sin(p*.5)*d,g=r-.006-.023*(1-Math.cos(p+.19*d*Math.sin(f*8)))-.015*d,_=d>.955?.91:1;return[x,m,g,_]})}function Qv(i){let t=(Oi+an)/2,e=an-Oi;je(i,lt.concrete,t,.06,li-.065,e+.015,.164,.145),je(i,lt.trim,t,.15,li-.065,e+.028,.023,.158);for(let n of[.2,1.17])hi(i,lt.rail,[Oi+.015,n,li-.061],[an-.02,n,li-.061],n>1?.017:.008);for(let n=0;n<=16;n++){let s=Oi+.026+(e-.052)*n/16;hi(i,lt.rail,[s,.161,li-.061],[s,1.17,li-.061],n===0||n===16?.012:.0065,7)}for(let n=0;n<6;n++)je(i,lt.slat,.955+.112*n,1.304,li-.033,.035,2.284,.047);jv(i),A0(i,lt.dark,.18,1.17,li-.068,.105,.34,2,.41),A0(i,lt.greyTowel,-.3,1.17,li-.068,.15,.25,2,1.14)}function D0(){let i=new Xt,t=new Xt,e=new Xt;return i.name="Balcony",t.name="Sink wall and mirror",e.name="Balcony roof",i.add(t,e),Hv(i,t,e),$v(i),Qv(i),{group:i,sinkWall:t,ceiling:e}}dn();var en=-1.56,mn=-.46,Ge=1.62,Ie=3.72,zn=2.62,{start:ps,end:ms}=Ne,co=2.025,gr=-1.01,lo=2.2,O0=new Be(1,1,1),tb=new Ze(1,1,1,16),eb=new ii(1,18,12),nb=new D(0,1,0),ho=(i,t,e)=>new D(i,t,e),ke=(i,t=.66,e=0)=>new re({color:i,roughness:t,metalness:e}),Ut={wall:ke("#cac5b4"),joint:ke("#aba99f"),wallTile:ke("#e6e2d4",.37),floorJoint:ke("#777b77"),floorTile:ke("#acafaa",.57),base:ke("#3e4140"),porcelain:ke("#eeeee6",.25),inner:ke("#d7d9cf",.23),water:ke("#646b64",.2),chrome:ke("#aaafab",.23,.63),steel:ke("#767d78",.39,.46),white:ke("#e4e5dd",.44),lightGray:ke("#b5bab3"),black:ke("#393d3d",.54),occlusion:ke("#343937"),screen:ke("#a4aea6",.38),plastic:ke("#b7b2a0"),hook:ke("#f5f1db",.44),ochre:ke("#cfac5b"),bin:ke("#a3a8a5",.52),roof:ke("#d1d1c7",.65),vent:ke("#c8bea0",.68)};Ut.screen.transparent=!0;Ut.screen.opacity=.91;function ib(){let t=new Uint8Array(36864),e=31383,n=()=>(e=Math.imul(1664525,e)+1013904223>>>0,e/4294967296),s=Array.from({length:100},n);for(let o=0;o<96;o++)for(let a=0;a<96;a++){let c=a/96*10,l=o/96*10,h=Math.floor(c),u=Math.floor(l),f=c-h,d=l-u,p=f*f*(3-2*f),x=d*d*(3-2*d),m=(M,S)=>s[(u+S)%10*10+(h+M)%10],g=Ht.lerp(Ht.lerp(m(0,0),m(1,0),p),Ht.lerp(m(0,1),m(1,1),p),x),_=Math.round(231+16*g+7*n()),v=4*(o*96+a);t.set([_,_,_,255],v)}let r=new yn(t,96,96,Tn);return r.wrapS=r.wrapT=ln,r.magFilter=Re,r.minFilter=He,r.generateMipmaps=!0,r.needsUpdate=!0,r}Ut.floorTile.map=ib();function Bi(i,t,e,n,s,r){let o=new It(t,e);return o.position.set(n,s,r),o.castShadow=!0,o.receiveShadow=!0,i.add(o),o}function Oe(i,t,e,n,s,r,o,a){let c=Bi(i,O0,t,e,n,s);return c.scale.set(r,o,a),c}function N0(i,t,e,n,s,r,o,a,c){return Bi(i,new Fs(r,o,a,3,c),t,e,n,s)}function Ku(i,t,e,n,s,r,o,a){let c=Bi(i,eb,t,e,n,s);return c.scale.set(r,o,a),c}function Hn(i,t,e,n,s){let r=ho(...e),o=ho(...n).sub(r),a=r.addScaledVector(o,.5),c=Bi(i,tb,t,a.x,a.y,a.z);return c.scale.set(s,o.length(),s),c.quaternion.setFromUnitVectors(nb,o.normalize()),c}function Hl(i,t,e,n){let s=new Le(e.map(r=>ho(...r)));return Bi(i,new Je(s,36,n,8,!1),t,0,0,0)}function uo(i,t,e){if(!e.length)return;let n=new Yn(O0,t,e.length),s=new Pe;e.forEach(([r,o,a,c,l,h,u],f)=>{s.position.set(r,o,a),s.scale.set(c,l,h),s.updateMatrix(),n.setMatrixAt(f,s.matrix),u!==void 0&&n.setColorAt(f,new qt().setScalar(u))}),n.receiveShadow=!0,n.castShadow=!0,i.add(n)}function U0(i,t,e,n){let s=gr-.236,r=gr+.236,o=lo-.346,a=lo+.346;return t<=s||i>=r||n<=o||e>=a?[[i,t,e,n]]:[[i,Math.min(t,s),e,n],[Math.max(i,r),t,e,n],[Math.max(i,s),Math.min(t,r),e,Math.min(n,o)],[Math.max(i,s),Math.min(t,r),Math.max(e,a),n]].filter(([c,l,h,u])=>l>c&&u>h)}function sb(i){let t=(s,r,o,a)=>s.map(([c,l,h,u])=>[(c+l)/2,r,(h+u)/2,l-c,o,u-h,a]);uo(i,Ut.floorJoint,t(U0(en,mn,Ge,Ie),-.074,.105));let e=[],n=.365;for(let s=0;en+s*n<mn;s++)for(let r=0;Ge+r*n<Ie;r++){let o=en+s*n+.002,a=Math.min(mn,en+(s+1)*n)-.002,c=Ge+r*n+.002,l=Math.min(Ie,Ge+(r+1)*n)-.002;a>o&&l>c&&e.push(...t(U0(o,a,c,l),-.024,.014,.89+(7*s+11*r)%9*.012))}uo(i,Ut.floorTile,e)}function F0(i,t){let e=t==="x",n=e?Ge:en,s=e?Ie:mn;e?Oe(i,Ut.joint,en-.032,zn/2,(n+s)/2,.064,zn,s-n+.043):Oe(i,Ut.joint,(n+s)/2,zn/2,Ie+.032,s-n+.055,zn,.064);let r=[];for(let o=0;n+o*.59<s;o++)for(let a=0;a*.42<zn;a++){let c=n+o*.59+.0012,l=Math.min(s,n+(o+1)*.59)-.0012,h=a*.42+.0012,u=Math.min(zn,(a+1)*.42)-.0012,f=l-c,d=u-h,p=(l+c)/2,x=(u+h)/2,m=.968+(3*o+a*5)%4*.009;f>0&&d>0&&r.push(e?[en+.002,x,p,.008,d,f,m]:[p,x,Ie-.002,f,d,.008,m])}uo(i,Ut.wallTile,r),e?Oe(i,Ut.base,en+.009,.041,(n+s)/2,.018,.108,s-n):Oe(i,Ut.base,(n+s)/2,.041,Ie-.009,s-n,.108,.018)}var kn={near:1.75,far:2.38,sill:1.52,head:1.97};function rb(i){let t=new Xt;t.name="Bathroom partition louvre beside balcony door",t.position.set(mn,(kn.sill+kn.head)/2,(kn.near+kn.far)/2),i.add(t);let e=kn.far-kn.near,n=kn.head-kn.sill,s=ke("#454c4e",.51,.28),r=ke("#343b3d",.66);for(let h of[-1,1])Oe(t,s,0,0,h*(e-.03)/2,.078,n,.03),Oe(t,r,-.002,0,h*(e-.067)/2,.036,n-.044,.009);for(let h of[-1,1])Oe(t,s,0,h*(n-.028)/2,0,.078,.028,e);let o=[],a=[],c=[[-.029,.025],[-.022,.026],[.025,-.015],[.032,-.015],[.032,-.02],[.022,-.021],[-.029,.019]];for(let h=0;h<7;h++){let u=-n/2+.051+h*(n-.099)/6,f=o.length/3,d=c.length;for(let p of[-1,1])for(let[x,m]of c)o.push(x,u+m,p*(e-.064)/2);for(let p=0;p<d;p++){let x=(p+1)%d;a.push(f+p,f+x,f+p+d,f+x,f+x+d,f+p+d)}}let l=new Kt;l.setAttribute("position",new ct(o,3)),l.setIndex(a),l.computeVertexNormals(),s.side=le,Bi(t,l,s,0,0,0).name="Angled bathroom vent blades"}function ob(i){let t=(ps+ms)/2,e=2.35,n=.084,s=new Sn;s.moveTo(Ge,0),s.lineTo(ps,0),s.lineTo(ps,co),s.lineTo(ms,co),s.lineTo(ms,0),s.lineTo(Ie,0),s.lineTo(Ie,zn),s.lineTo(Ge,zn),s.closePath();let r=new qi;r.absarc(t,e,n,0,2*Math.PI,!0),s.holes.push(r);let o=new qi;o.moveTo(kn.near,kn.sill),o.lineTo(kn.near,kn.head),o.lineTo(kn.far,kn.head),o.lineTo(kn.far,kn.sill),o.closePath(),s.holes.push(o);let a=new Zn(s,{depth:.065,curveSegments:24,bevelEnabled:!1});a.applyMatrix4(new ue().makeBasis(ho(0,0,1),ho(0,1,0),ho(-1,0,0))),Bi(i,a,Ut.wall,mn+.031,0,0),rb(i);for(let[f,d]of[[Ge,ps],[ms,Ie]])Oe(i,Ut.base,mn-.039,.041,(f+d)/2,.014,.108,d-f);for(let f of[mn+.036,mn-.039]){let d=Bi(i,new Fn(n+.004,.008,7,32),Ut.white,f,e,t);d.rotation.y=Math.PI/2;for(let p=-2;p<=2;p++){let x=p*.025,m=2*Math.sqrt(n*n-x*x);Oe(i,Ut.lightGray,f,e+x,t,.017,.006,m).rotation.z=-.17}}for(let f of[ps,ms])Oe(i,Ut.black,mn,co/2,f,.085,co,.031);Oe(i,Ut.black,mn,co,(ps+ms)/2,.086,.037,ms-ps+.034),Oe(i,Ut.steel,mn,-.005,(ps+ms)/2,.083,.018,ms-ps);let c=new Xt;c.name="Inward-opening bathroom door",c.position.set(Ne.hingeX,0,Ne.hingeZ),c.rotation.y=Ne.angle,i.add(c);let l=Ne.width,h=co-.038,u=.041;for(let f of[u/2,l-u/2])Oe(c,Ut.black,0,h/2,f,.035,h,u);for(let f of[u/2,.658,h-u/2])Oe(c,Ut.black,0,f,l/2,.037,u,l);Oe(c,Ut.screen,0,(h+.66)/2,l/2,.013,h-.705,l-2*u),Oe(c,Ut.occlusion,0,.343,l/2,.012,.587,l-2*u);for(let f=0;f<12;f++)Oe(c,Ut.black,0,.083+.046*f,l/2,.026,.033,l-.077).rotation.z=-.33;for(let f of[-1,1])Oe(c,Ut.black,f*.024,.977,l-.076,.021,.103,.035),Hn(c,Ut.black,[f*.024,1,l-.075],[f*.061,1,l-.075],.008),Hn(c,Ut.black,[f*.06,1,l-.075],[f*.06,1,l-.17],.009)}function ab(i){let e=[],n=[],s=[[.245,.362,-.018,0,.16],[.245,.362,-.002,0,.16],[.239,.355,.011,0,.17],[.151,.297,.014,0,.29],[.119,.278,.019,-.001,.62],[.111,.265,.009,-.005,.79],[.103,.245,-.024,-.012,.85],[.084,.19,-.061,-.037,.89],[.06,.102,-.092,-.082,.96],[.041,.047,-.111,-.116,1],[.032,.033,-.116,-.12,1]];for(let x=0;x<s.length;x++){let[m,g,_,v,M]=s[x];for(let S=0;S<72;S++){let b=2*Math.PI*S/72,y=Math.cos(b),E=Math.sin(b);if(e.push(m*Math.sign(y)*Math.abs(y)**M,_,v+g*Math.sign(E)*Math.abs(E)**M),x+1<s.length){let L=x*72+S,R=x*72+(S+1)%72;n.push(L,L+72,R,R,L+72,R+72)}}}let r=new Kt;r.setAttribute("position",new ct(e,3)),r.setIndex(n),r.computeVertexNormals(),Bi(i,r,Ut.porcelain,gr,0,lo),Hn(i,Ut.water,[gr,-.124,lo-.12],[gr,-.114,lo-.12],.036);let o=[];for(let x of[-1,1])for(let m=0;m<11;m++)o.push([gr+x*.174,.016,lo-.228+m*.045,.084,.006,.01]);uo(i,Ut.inner,o);let a=gr+.04,c=Ge+.12;N0(i,Ut.porcelain,a,.661,c,.39,.36,.158,.052),N0(i,Ut.white,a,.846,c-.004,.391,.044,.161,.019),Ku(i,Ut.chrome,a+.09,.871,c-.003,.017,.004,.012),Hn(i,Ut.white,[a,.49,c],[a,.015,c],.022);let l=a-.273,h=.263;Hn(i,Ut.chrome,[l,h,Ge],[l,h,Ge+.066],.012),Oe(i,Ut.steel,l,h+.015,Ge+.064,.056,.014,.019),Hl(i,Ut.steel,[[l,h,Ge+.059],[l+.041,h-.02,Ge+.066],[a-.119,.194,c-.038],[a-.089,.23,c-.04],[a-.09,.483,c-.04]],.0065);let u=en+.18,f=Ge+.23,d=new Ze(.1,.081,.267,22,1,!0);Bi(i,d,Ut.bin,u,.129,f);let p=Bi(i,new Fn(.096,.005,6,22),Ut.lightGray,u,.264,f);p.rotation.x=Math.PI/2,Ku(i,Ut.white,u,.243,f,.091,.01,.091)}function cb(i){let e=Ie-.073,n=.91;for(let l of[-.065,.065])Hn(i,Ut.chrome,[-1.12+l,n,Ie-.005],[-1.12+l,n,e],.022),Hn(i,Ut.chrome,[-1.12+l,n,Ie-.003],[-1.12+l,n,Ie-.017],.031);Hn(i,Ut.chrome,[-1.12-.086,n,e],[-1.12+.092,n,e],.026),Hl(i,Ut.chrome,[[-1.12+.068,n+.017,e],[-1.12+.092,n+.026,e-.018],[-1.12+.127,n,e-.031],[-1.12+.146,n-.061,e-.022]],.008),Hn(i,Ut.chrome,[-1.12,n,e],[-1.12,n-.032,e-.054],.012);let s=[-1.12-.115,1.748,Ie-.078],r=[-1.12-.065,1.925,Ie-.166];Hn(i,Ut.chrome,[s[0],s[1],Ie-.004],s,.016),Hn(i,Ut.white,[-1.12-.118,1.704,Ie-.06],r,.019);let o=[r[0]+.008,r[1]-.021,r[2]-.037];Hn(i,Ut.white,r,o,.046),Hn(i,Ut.lightGray,o,[o[0]+.001,o[1]-.003,o[2]-.004],.041),Hl(i,Ut.steel,[[-1.12-.122,1.7,Ie-.06],[-1.12-.13,1.43,Ie-.083],[-1.12-.11,1.07,Ie-.112],[-1.12-.048,.59,Ie-.154],[-1.12+.019,.51,Ie-.118],[-1.12+.04,.625,Ie-.091],[-1.12+.035,.875,e]],.006);let a=en+.19,c=Ie-.2;Oe(i,Ut.steel,a,-.0135,c,.109,.007,.109);for(let l=-3;l<=3;l++)Oe(i,Ut.occlusion,a+l*.012,-.0087,c,.005,.003,.077)}function lb(i,t){let e=Ge+.07,n=1.64;for(let s of[en+.2,mn-.17])Hn(i,Ut.chrome,[s,n,Ge],[s,n,e],.014),Hn(i,Ut.chrome,[s,n,Ge+.002],[s,n,Ge+.015],.028);Hn(i,Ut.chrome,[en+.19,n,e],[mn-.165,n,e],.01);for(let[s,r]of[[2.72,Ut.hook],[2.55,Ut.hook],[2.38,Ut.ochre]])Ku(t,r,en+.013,1.73,s,.012,.035,.026),Hl(t,Ut.chrome,[[en+.017,1.72,s],[en+.033,1.708,s],[en+.046,1.72,s]],.0038)}function hb(i){let t=(en+mn)/2,e=(Ge+Ie)/2;Oe(i,Ut.roof,t,zn+.032,e,mn-en+.077,.064,Ie-Ge+.07);let n=[];for(let a=Ge+.36;a<Ie;a+=.36)n.push([t,zn-.003,a,mn-en,.004,.004]);n.push([t,zn-.003,e,.004,.004,Ie-Ge]),uo(i,Ut.joint,n);let s=t+.05,r=2.43;Oe(i,Ut.vent,s,zn-.022,r,.27,.043,.27),Oe(i,Ut.occlusion,s,zn-.047,r,.217,.009,.217);let o=[];for(let a=0;a<6;a++){let c=.208-.028*a,l=.008;for(let h of[-1,1])o.push([s+h*c/2,zn-.054,r,l,.011,c+l]),o.push([s,zn-.054,r+h*c/2,c,.011,l])}uo(i,Ut.vent,o),Oe(i,Ut.vent,s,zn-.055,r,.043,.012,.043)}function B0(){let i=new Xt,t=new Xt,e=new Xt,n=new Xt,s=new Xt;return i.name="Bathroom",t.name="Bathroom partition and ajar door",e.name="Bathroom outside wall",n.name="Bathroom shower-end wall",s.name="Bathroom ceiling and extractor",i.add(t,e,n,s),sb(i),F0(e,"x"),F0(n,"z"),ob(t),hb(s),Oe(i,Ut.base,(en+mn)/2,.041,Ge+.008,mn-en,.108,.016),ab(i),cb(i),lb(i,e),{group:i,partition:t,outerWall:e,frontWall:n,ceiling:s}}dn();var ub=1.58,xr=.105,db=1.25,z0={KeyW:"forward",ArrowUp:"forward",KeyS:"back",ArrowDown:"back",KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right"},H0=["forward","back","left","right"],fb=[[-1.56,-.49,-.9,1.2],[.49,1.56,-.9,1.2],[1.1,1.31,-2.12,-1.93],[-1.46,-.46,-1.35,-.91],[-1.55,-.59,-2.81,-2.19],[.94,1.55,-1.89,-.933],[-1.55,-1.42,-2.2,-1.99],[-.78,-.54,-2.2,-1.99],[-1.25,-.77,-2.06,-1.58],[.46,.94,-1.68,-1.2],[-.61,.41,-2.71,-2.31],[-.71,-.39,-2.21,-1.99],[-1.56,-.4,1.6,1.69],[.4,1.56,1.6,1.69],[-.5,-.42,1.62,Ne.start],[-.5,-.42,Ne.end,3.72],[1.01,1.56,1.9,3.59],[.57,1.01,1.75,2.18],[.36,.54,1.83,2.17],[.95,1.01,2.2,2.53],[-1.25,-.77,1.8,2.54]],pb=[[-.437,1.672,-.018,2.433],[Ne.hingeX,Ne.hingeZ,Ne.tipX,Ne.tipZ]];function kl(i,t){if(i<-1.56+xr||i>1.56-xr||t<-2.82+xr||t>3.65-xr)return!1;for(let[e,n,s,r]of fb){let o=i-Ht.clamp(i,e,n),a=t-Ht.clamp(t,s,r);if(o*o+a*a<xr*xr)return!1}for(let[e,n,s,r]of pb){let o=s-e,a=r-n,c=Ht.clamp(((i-e)*o+(t-n)*a)/(o*o+a*a),0,1),l=i-e-c*o,h=t-n-c*a;if(l*l+h*h<(xr+.019)**2)return!1}return!0}function mb(i){if(kl(i.x,i.z))return[i.x,i.z];for(let t=.05;t<=.45;t+=.05)for(let e=0;e<16;e++){let n=e*Math.PI/8,s=i.x+t*Math.cos(n),r=i.z+t*Math.sin(n);if(kl(s,r))return[s,r]}return[.08,.94]}function k0({canvas:i,camera:t,onMove:e,onExit:n}){let s=document.querySelector("#walk-pad"),r=new Set,o=new Map,a=null,c=null,l=0,h=0,u="",f="",d="";function p(){t.rotation.set(h,-l,0,"YXZ"),t.updateMatrixWorld()}function x(A,C,N){let I=Math.hypot(A,C);if(!I||!(N>0))return;let B=(Math.cos(l)*A+Math.sin(l)*C)*N/I,H=(Math.sin(l)*A-Math.cos(l)*C)*N/I,k=Math.ceil(N/.03),st=t.position;for(let W=0;W<k;W++)kl(st.x+B/k,st.z)&&(st.x+=B/k),kl(st.x,st.z+H/k)&&(st.z+=H/k);t.updateMatrixWorld()}function m(){r.clear(),c&&(i.hasPointerCapture(c.id)&&i.releasePointerCapture(c.id),c=null);for(let[A,{button:C}]of o)C.hasPointerCapture(A)&&C.releasePointerCapture(A);o.clear(),a&&(i.style.cursor="grab")}function g(){a&&(a.abort(),a=null,m(),i.style.cursor=u,i.style.touchAction=f,s&&(s.style.touchAction=d))}function _(A){if(A.code==="Escape"){A.preventDefault(),g(),n();return}!Object.hasOwn(z0,A.code)||A.altKey||A.ctrlKey||A.metaKey||A.target?.closest?.("input,textarea,select,[contenteditable=true]")||(A.preventDefault(),r.has(A.code)||(r.add(A.code),e()))}function v(A){r.delete(A.code)&&(A.preventDefault(),e())}function M(A){c||A.button!==0||(A.preventDefault(),i.focus({preventScroll:!0}),i.setPointerCapture(A.pointerId),c={id:A.pointerId,x:A.clientX,y:A.clientY},i.style.cursor="grabbing")}function S(A){if(!c||c.id!==A.pointerId)return;let C=2.45/Math.max(320,i.clientHeight);l+=(A.clientX-c.x)*C,h=Ht.clamp(h-(A.clientY-c.y)*C,-1.38,1.38),c.x=A.clientX,c.y=A.clientY,p(),e()}function b(A){c?.id===A.pointerId&&(c=null,i.style.cursor="grab")}function y(A){let C=A.target.closest?.("[data-step]");!C||!H0.includes(C.dataset.step)||A.button!==0||(A.preventDefault(),C.setPointerCapture(A.pointerId),o.set(A.pointerId,{direction:C.dataset.step,button:C,stepped:!1}),e())}function E(A){let C=o.get(A.pointerId);if(C){if(o.delete(A.pointerId),A.type==="pointerup"&&!C.stepped&&!r.size&&!o.size){let N=C.direction;x(+(N==="right")-+(N==="left"),+(N==="forward")-+(N==="back"),.075)}e()}}function L(A,C){g();let N=A.y>.15&&A.y<2.68&&Math.abs(A.x)<1.8&&A.z>-3&&A.z<3.9,[I,B]=N?mb(A):[.08,.94];t.position.set(I,ub,B);let H=C.x-A.x,k=C.y-A.y,st=C.z-A.z,W=Math.hypot(H,st);l=N&&W>.001?Math.atan2(H,-st):0,h=N&&W>.001?Ht.clamp(Math.atan2(k,W),-1.38,1.38):0,p(),u=i.style.cursor,f=i.style.touchAction,i.style.cursor="grab",i.style.touchAction="none",a=new AbortController;let j={signal:a.signal};window.addEventListener("keydown",_,j),window.addEventListener("keyup",v,j),window.addEventListener("blur",m,j),document.addEventListener("visibilitychange",()=>{document.hidden&&m()},j),i.addEventListener("pointerdown",M,j),i.addEventListener("pointermove",S,j);for(let J of["pointerup","pointercancel","lostpointercapture"])i.addEventListener(J,b,j);if(s){d=s.style.touchAction,s.style.touchAction="none",s.addEventListener("pointerdown",y,j);for(let J of["pointerup","pointercancel","lostpointercapture"])s.addEventListener(J,E,j);s.addEventListener("click",J=>{let gt=J.target.closest?.("[data-step]")?.dataset.step;J.detail!==0||!H0.includes(gt)||(x(+(gt==="right")-+(gt==="left"),+(gt==="forward")-+(gt==="back"),.14),e())},j)}e()}function R(A){if(!a||!r.size&&!o.size)return!1;let C=new Set([...r].map(H=>z0[H]));for(let{direction:H}of o.values())C.add(H);let N=Number(C.has("right"))-Number(C.has("left")),I=Number(C.has("forward"))-Number(C.has("back"));if(!N&&!I)return!1;let B=Number.isFinite(A)?Ht.clamp(A,0,.09):0;if(B>0)for(let H of o.values())H.stepped=!0;return x(N,I,db*B),!0}return{start:L,stop:g,step:R,get active(){return!!a}}}var Ea=256,wa=136,vn=33.5,Sa="#f7f4ec",$u="#273b50",ui="#66788a",G0="#9ca8ad",gb="#b44730",W0=new WeakMap,zi=i=>Ea/2+(i-.45)*vn,Hi=i=>wa/2-i*vn,V0=(i,t,e)=>Math.max(t,Math.min(e,i));function xb(i,t){function e(a,c,l,h,u=1,f=$u){i.beginPath(),i.moveTo(zi(c),Hi(a)),i.lineTo(zi(h),Hi(l)),i.lineWidth=u,i.strokeStyle=f,i.stroke()}function n(a,c,l,h,u,f=.7,d=ui){let p=zi(c),x=Hi(l),m=(h-c)*vn,g=(l-a)*vn;u&&(i.fillStyle=u,i.fillRect(p,x,m,g)),i.lineWidth=f,i.strokeStyle=d,i.strokeRect(p,x,m,g)}function s(a,c,l,h,u){i.beginPath(),i.ellipse(zi(c),Hi(a),h*vn,l*vn,0,0,Math.PI*2),u&&(i.fillStyle=u,i.fill()),i.lineWidth=.65,i.strokeStyle=ui,i.stroke()}function r(a,c){let u=zi(-.9),f=zi(1.2),d=Hi(c),p=Hi(a);n(a,-.9,c,1.2,"#e7e9e4",.85),i.save(),i.beginPath(),i.rect(u+.55,d+.55,f-u-1.1,p-d-1.1),i.clip(),i.beginPath();for(let x=u-(p-d);x<f;x+=4.5)i.moveTo(x,p),i.lineTo(x+p-d,d);i.strokeStyle="#b6c1c2",i.lineWidth=.45,i.stroke(),i.restore();for(let x of[-.9+.065,1.2-.065])e(a,x,c,x,.55,ui)}function o(a,c,l,h,u){let f=zi(h)-zi(c),d=Hi(l)-Hi(a),p=Math.hypot(f,d),x=Math.atan2(d,f),m=Math.atan2(Math.sin(x-u),Math.cos(x-u));i.save(),i.setLineDash([1.6,1.3]),i.lineWidth=.55,i.strokeStyle=ui,i.beginPath(),i.arc(zi(c),Hi(a),p,u,u+m,m<0),i.stroke(),i.restore(),e(a,c,l,h,1.05,$u),i.fillStyle=$u,i.beginPath(),i.arc(zi(c),Hi(a),1.05,0,Math.PI*2),i.fill()}i.lineCap="butt",i.lineJoin="miter",r(-1.53,-.55),r(.55,1.53),n(-1.54,-2.78,-.61,-2.19,"#e6e2d7"),e(-1.54,-2.43,-.61,-2.43,.55,G0),i.save(),i.translate(zi(-1.82),Hi(-1.01)),i.rotate(-1.03),i.strokeStyle=ui,i.lineWidth=.6,i.strokeRect(-.195*vn,-.2*vn,.39*vn,.4*vn),i.lineWidth=1.1,i.beginPath(),i.moveTo(-.19*vn,-.2*vn),i.lineTo(-.19*vn,.2*vn),i.stroke(),i.restore(),n(.95,-1.891,1.54,-.933,"#e6e2d7"),e(1.2,-1.891,1.2,-.933,.55,G0),n(.5,-1.64,.9,-1.24,null,.6),e(.51,-1.64,.51,-1.24,1.1,ui),e(-.585,-2.51,.385,-2.51,.8,ui);for(let a of[-.585,.385])e(a,-2.67,a,-2.35,.65,ui);n(-1.12,-1.27,-.69,-1.005,"#e0e2da",.55),n(1.025,1.94,1.54,3.55,"#e6e8e3"),s(1.265,3.115,.137,.202,Sa),e(1.47,3.115,1.35,3.115,.75),n(.573,1.754,.997,2.178,null,.48),s(.785,1.966,.216,.202,Sa),n(.362,1.832,.536,2.169,"#e6e2d7",.55),s(1.118,2.363,.171,.168,null),s(1.141,2.701,.151,.151,null),n(-1.246,1.854,-.774,2.546,"#eeefea",.58),s(-1.01,2.2,.127,.265,Sa),n(-1.13,1.683,-.83,1.8,null,.5),e(1.56,-2.82,1.56,3.72,2),e(-1.56,-2.82,-1.56,3.72,2),e(-1.56,-2.82,.375,-2.82,2),e(1.245,-2.82,1.56,-2.82,2),e(.375,-2.82,1.245,-2.82,.85,ui);for(let a of[.328,1.292])e(a,-3.18,a,-2.82,.7,ui);e(-1.56,-3.18,.328,-3.18,1,ui),e(1.292,-3.18,1.56,-3.18,1,ui),e(-1.56,1.62,-.44,1.62,2),e(.44,1.62,.482,1.62,2),e(1.206,1.62,1.56,1.62,2),e(-.46,1.62,-.46,Ne.start,1.7),e(-.46,Ne.end,-.46,3.72,1.7),e(-1.56,3.72,-.46,3.72,2);for(let a of[3.68,3.74])e(-.46,a,1.56,a,.58);for(let a=0;a<=7;a++){let c=-.46+a*2.02/7;e(c,3.66,c,3.76,.8)}for(let a of[1.606,1.645])e(.482,a,1.206,a,.55,ui);t?e(-.437,1.672,.432,1.672,1.05):o(-.437,1.672,-.018,2.433,-Math.PI/2),o(Ne.hingeX,Ne.hingeZ,Ne.tipX,Ne.tipZ,0)}function _b(i,t,e,n,s){let r=document.createElement("canvas");r.width=Math.round(t*n),r.height=Math.round(e*n);let o=r.getContext("2d"),a=Math.min(t/Ea,e/wa),c=(t-Ea*a)/2,l=(e-wa*a)/2;o.setTransform(n,0,0,n,0,0),o.fillStyle=Sa,o.fillRect(0,0,t,e),o.translate(c,l),o.scale(a,a),xb(o,s);let h={back:r,w:t,h:e,dpr:n,zoom:a,left:c,top:l,doorClosed:s};return W0.set(i,h),h}function X0(i,t,e,n=!1){let s=i.clientWidth,r=i.clientHeight;if(!(s>0&&r>0))return;let o=Math.min(window.devicePixelRatio||1,2.5),a=W0.get(i);(!a||a.w!==s||a.h!==r||a.dpr!==o||a.doorClosed!==n)&&(a=_b(i,s,r,o,n),i.width!==a.back.width&&(i.width=a.back.width),i.height!==a.back.height&&(i.height=a.back.height));let c=i.getContext("2d");c.setTransform(1,0,0,1,0,0),c.drawImage(a.back,0,0),c.setTransform(o*a.zoom,0,0,o*a.zoom,o*a.left,o*a.top);let l=(t.z-.45)*vn,h=-t.x*vn,u=Math.max(1,Math.abs(l)/(3.4*vn),Math.abs(h)/(1.75*vn));l=V0(Ea/2+l/u,8,Ea-8),h=V0(wa/2+h/u,8,wa-8),c.save(),c.translate(l,h),Math.hypot(e.x,e.z)>.04?(c.rotate(Math.atan2(-e.x,e.z)),c.fillStyle="rgba(180,71,48,.14)",c.beginPath(),c.moveTo(0,0),c.arc(0,0,12,-.46,.46),c.closePath(),c.fill(),c.beginPath(),c.moveTo(5.2,0),c.lineTo(-3.4,-3.4),c.lineTo(-2.1,0),c.lineTo(-3.4,3.4),c.closePath()):(c.beginPath(),c.arc(0,0,2.9,0,Math.PI*2)),c.lineWidth=1.8,c.strokeStyle=Sa,c.stroke(),c.fillStyle=gb,c.fill(),c.restore()}var Rb={notebook:'<path d="M3 4h8c2 0 3 1 3 2v15c-1-2-2-2-4-2H3z M14 6c0-1 1-2 3-2h5v15h-5c-1 0-2 0-3 2 M6 8h4 M6 11h4"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5"/>',arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',chevron:'<path d="m5 9 7 6 7-6"/>',pencil:'<path d="m4 16 12-12 4 4L8 20l-5 1z M14 6l4 4"/>',external:'<path d="M6 18 18 6 M7 6h11v11"/>',walk:'<circle cx="14" cy="4" r="2"/><path d="m7 13 2-4 4-1 2 4 4 1 M12 9l-2 7-4 5 M10 16l5 1 2 5"/>',plus:'<path d="M12 5v14 M5 12h14"/>',minus:'<path d="M5 12h14"/>',reset:'<path d="M4 11a8 8 0 1 1 2 6 M4 5v6h6"/>',expand:'<path d="M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5"/>',drag:'<path d="M8 13V7a1.4 1.4 0 0 1 2.8 0v5-8a1.4 1.4 0 0 1 2.8 0v8-6a1.4 1.4 0 0 1 2.8 0v6-3a1.4 1.4 0 0 1 2.8 0v5c0 4-2 7-6 7-3 0-4-1-6-4l-3-4a1.6 1.6 0 0 1 2.3-2z"/>'};function Cb(i){return'<svg aria-hidden="true" viewBox="0 0 24 24">'+Rb[i]+"</svg>"}document.querySelectorAll("[data-icon]").forEach(i=>{i.innerHTML=Cb(i.dataset.icon)});var Ye=[{id:"overview",name:"\u7A7A\u95F4\u603B\u89C8",eye:[-6,6.7,5.8],look:[0,.8,.43],fov:38},{id:"aisle",name:"\u4E2D\u592E\u8FC7\u9053",eye:[-.02,1.58,1.39],look:[0,1.26,-2.35],fov:77,inside:!0},{id:"left",name:"\u5DE6\u4FA7\u4E66\u684C",eye:[-.45,1.34,-.96],look:[-1.07,1.16,-2.47],fov:66,minHorizontalFov:49,inside:!0},{id:"right",name:"\u53F3\u4FA7\u4E66\u684C",eye:[-.18,1.22,-1.45],look:[1.23,1.12,-1.41],fov:73,minHorizontalFov:52,inside:!0},{id:"bed-end",name:"\u9ED1\u5E18\u5E8A\u5C3E",eye:[.27,1.43,-2.05],look:[-.97,.78,-.53],fov:61,minHorizontalFov:52,inside:!0},{id:"glass",name:"\u9762\u5411\u9633\u53F0",eye:[.02,1.54,-1.37],look:[0,1.34,1.68],fov:73,inside:!0},{id:"balcony",location:"\u9633\u53F0\u89C6\u89D2",name:"\u9633\u53F0\u6D17\u6F31\u533A",eye:[.21,1.51,2.12],look:[1.04,1.07,3.04],fov:82,inside:!0},{id:"balcony-return",location:"\u9633\u53F0\u89C6\u89D2",name:"\u9633\u53F0\u56DE\u671B",eye:[.23,1.29,3.19],look:[.31,1.065,1.63],fov:82,minHorizontalFov:65,inside:!0},{id:"vanity",location:"\u9633\u53F0\u89C6\u89D2",name:"\u6D17\u624B\u53F0\u8FD1\u770B",eye:[.29,1.34,2.89],look:[1.32,.88,2.91],fov:49,minHorizontalFov:63,inside:!0},{id:"bath",name:"\u536B\u751F\u95F4",eye:[.09,1.55,3.09],look:[-1.08,1.24,3.4],fov:81,inside:!0},{id:"entrance",location:"\u8D70\u5ECA\u89C6\u89D2",name:"\u8D70\u5ECA\u4FA7\u5165\u53E3",eye:[.02,1.35,-4.69],look:[.13,1.16,-3.18],fov:73,minHorizontalFov:73,exterior:!0},{id:"plan",name:"\u4FEF\u770B\u5E03\u5C40",eye:[0,10.9,.46],look:[0,.2,.45],fov:39}],Ib={overview:"\u4E24\u5F20\u5E8A\u6CBF\u8FC7\u9053\u76F8\u5BF9\u6446\u653E\u3002\u7070\u95E8\u4E00\u7AEF\u662F\u4E66\u684C\uFF0C\u53E6\u4E00\u7AEF\u7684\u73BB\u7483\u95E8\u901A\u5411\u9633\u53F0\u3002",aisle:"\u4ECE\u9633\u53F0\u4E00\u7AEF\u770B\u5411\u7070\u95E8\uFF0C\u9ED1\u5E18\u5E8A\u4E0E\u661F\u7EB9\u5E8A\u5206\u5217\u8FC7\u9053\u4E24\u4FA7\u3002",entrance:"\u4ECE\u8D70\u5ECA\u770B\uFF0C\u7070\u95E8\u9000\u5728\u5DE6\u4FA7\u7684\u95E8\u6D1E\u91CC\uFF0C\u5F2F\u628A\u624B\u9760\u95E8\u6247\u53F3\u8FB9\u3002\u53F3\u4FA7\u7684\u6DF1\u8272\u6A2A\u7A97\u5D4C\u5728\u5916\u5899\u4E2D\uFF0C\u95E8\u724C\u4F4D\u4E8E\u7A97\u7684\u5DE6\u4E0B\u65B9\u3002",plan:"\u4FEF\u770B\u80FD\u8FA8\u8BA4\u4E24\u5F20\u4E66\u684C\u7684\u671D\u5411\u3002\u53F3\u684C\u987A\u7740\u957F\u5899\uFF0C\u5DE6\u684C\u80CC\u9760\u7070\u95E8\u6240\u5728\u7684\u5899\u3002",left:"\u4E24\u6247\u67DC\u95E8\u655E\u5F00\uFF0C\u7C89\u6BDB\u5DFE\u642D\u5728\u5DE6\u95E8\u8863\u67B6\u4E0A\u3002\u67DC\u5185\u7684\u767D\u8272\u5C42\u67B6\u9694\u51FA\u4E0A\u4E0B\u4E24\u5C42\uFF0C\u663E\u793A\u5668\u5E95\u5EA7\u4E0B\u57AB\u7740\u7EFF\u767D\u5305\u88C5\u3002",right:"\u53F3\u684C\u9760\u7740\u84DD\u5E18\u5E8A\u3002\u5927\u5C0F\u4E24\u53F0\u98CE\u6247\u5E76\u6392\u7ACB\u5728\u6401\u677F\u5DE6\u7AEF\u3002\u5408\u76D6\u7B14\u8BB0\u672C\u540E\u9732\u51FA\u7C89\u8272\u9F20\u6807\uFF0C\u900F\u660E\u6C34\u74F6\u548C\u773C\u955C\u5206\u5C45\u684C\u9762\u4E24\u4FA7\u3002","bed-end":"\u9ED1\u5E03\u7684\u6A2A\u6298\u75D5\u5EF6\u4F38\u5230\u5E8A\u4FA7\uFF0C\u4E0B\u7F18\u76D6\u4F4F\u4E00\u90E8\u5206\u6728\u677F\u3002\u7070\u7EB1\u4E00\u4FA7\u677E\u3001\u4E00\u4FA7\u7D27\uFF0C\u6D45\u8272\u5305\u8FB9\u4E00\u76F4\u7ED5\u5230\u5E8A\u811A\u3002",glass:"\u4ECE\u4E24\u5E8A\u4E4B\u95F4\u671B\u5411\u9633\u53F0\uFF0C\u73BB\u7483\u95E8\u5411\u5916\u6253\u5F00\uFF0C\u95E8\u540E\u7684\u6D45\u8272\u5E18\u53EF\u4EE5\u6536\u62E2\u3002",balcony:"\u9762\u671D\u680F\u6746\uFF0C\u5DE6\u624B\u7684\u957F\u955C\u6CBF\u9ED1\u77F3\u53F0\u9762\u5EF6\u4F38\u3002\u4E24\u6839\u540A\u6746\u652F\u6491\u667E\u8863\u6746\uFF0C\u9760\u7A97\u8FD8\u6709\u4E00\u6761\u72EC\u7ACB\u7684\u5E18\u8F68\u3002","balcony-return":"\u4ECE\u680F\u6746\u8FB9\u56DE\u770B\uFF0C\u73BB\u7483\u95E8\u5728\u5DE6\uFF0C\u5E26\u6A2A\u6863\u7684\u7EB1\u7A97\u5728\u53F3\u3002\u767D\u8272\u6D17\u8863\u76C6\u653E\u5728\u6A59\u8272\u7BB1\u5B50\u4E0A\uFF0C\u7BB1\u5B50\u4E0B\u9762\u662F\u65B9\u817F\u51F3\u3002",vanity:"\u955C\u524D\u6709\u4E24\u628A\u7535\u52A8\u7259\u5237\uFF0C\u4E00\u628A\u7ACB\u5728\u7C73\u8272\u676F\u91CC\uFF0C\u4E00\u628A\u6A2A\u6401\u5728\u84DD\u7070\u8272\u676F\u4E0A\u3002\u53F0\u9762\u4E0B\u7684\u4E24\u4E2A\u6D45\u76C6\u6536\u7740\u8863\u7269\uFF0C\u94F6\u8272\u6392\u6C34\u8F6F\u7BA1\u5F2F\u5411\u5730\u9762\u3002",bath:"\u536B\u751F\u95F4\u5165\u53E3\u9760\u5916\u680F\u6746\uFF0C\u95E8\u5411\u91CC\u5F00\uFF0C\u7ED9\u9633\u53F0\u4E00\u4FA7\u7559\u51FA\u901A\u9053\u3002"},Pb=["overview","aisle","plan","left","bed-end","right","glass","balcony","bath","entrance","balcony-return","vanity"],Lb=[{id:"left",letter:"A",point:[-1.07,1.73,-2.49],offset:[-48,-29]},{id:"bed-end",letter:"B",point:[-.89,.71,-1.14],offset:[-55,35]},{id:"right",letter:"C",point:[1.22,1.75,-1.41],offset:[41,-29]},{id:"balcony",letter:"D",point:[1.265,.865,3.115],offset:[-41,30]},{id:"entrance",letter:"E",point:[.81,2.02,-3.18],offset:[48,-37]},{id:"balcony-return",letter:"F",point:[.4,1.56,1.645],offset:[-43,-35]}],ye=i=>document.getElementById(i),Gl=ye("stage"),wi=ye("model"),Vl=Ye.map(i=>{let t=document.createElement("button");return t.className="view-button",t.textContent=i.name,t.setAttribute("aria-pressed","false"),t});Pb.forEach(i=>ye("views").append(Vl[Ye.findIndex(t=>t.id===i)]));var xd=ye("plan-pane"),Wl=matchMedia("(max-width:730px)");function Q0(){xd.open=!Wl.matches}Q0();Wl.addEventListener("change",Q0);matchMedia("(pointer: coarse)").matches&&(ye("gesture").lastElementChild.textContent="\u5355\u6307\u65CB\u8F6C \xB7 \u53CC\u6307\u7F29\u653E\u6216\u5E73\u79FB");var Db=matchMedia("(prefers-reduced-motion: reduce)").matches;document.fullscreenEnabled||(ye("fullscreen").hidden=!0);function tm(){Gl.classList.add("unavailable"),ye("fallback").hidden=!1,Vl.forEach(i=>{i.disabled=!0}),ye("mode-name").textContent="\u6A21\u578B\u9884\u89C8",document.querySelector(".drawing-key").hidden=!0,ye("gesture").hidden=!0,ye("door-toggle").hidden=!0,xd.hidden=!0}var gd;try{gd=new El({canvas:wi,antialias:!0,alpha:!0,powerPreference:"high-performance"})}catch{tm()}gd&&Nb(gd);function Nb(i){let t=new Wi;i.setClearColor(15856363,0);let e=Hp(),n=e.frontWall.getObjectByName("Outward-open glass balcony door"),s=e.frontWall.getObjectByName("Balcony door curtain"),r=n.rotation.y,o=ye("door-toggle"),a=!1;function c(z){n.rotation.y=z?0:r,s.morphTargetInfluences[0]=z?1:0}function l(z){a=z,c(z),o.textContent=z?"\u6253\u5F00\u73BB\u7483\u95E8":"\u5408\u4E0A\u73BB\u7483\u95E8"}o.addEventListener("click",()=>{l(!a),H()});let h=D0(),u=B0(),f=new Xt;f.name="Dormitory",f.add(e.group,e0(),y0(),h.group,u.group),t.add(f);let d=new Xt,p=new re({color:12830142,roughness:.86}),x=new re({color:4673620,roughness:.6});function m(z,Y,K,at,rt,Et,nt){let wt=new It(new Be(rt,nt,Math.hypot(K-z,at-Y)),Et);wt.position.set((z+K)/2,nt/2,(Y+at)/2),wt.rotation.y=Math.atan2(K-z,at-Y),wt.receiveShadow=!0,d.add(wt)}m(-.46,1.62,-.46,Ne.start,.053,p,.28),m(-.46,Ne.end,-.46,3.72,.053,p,.28),m(Ne.hingeX,Ne.hingeZ,Ne.tipX,Ne.tipZ,.032,x,.26),t.add(d),i.outputColorSpace=ve,i.toneMapping=ea,i.toneMappingExposure=1.08,i.shadowMap.enabled=!0,i.shadowMap.type=tr,i.setPixelRatio(Math.min(devicePixelRatio||1,1.8));let g=new eo(i),_=new Cl,v=g.fromScene(_,.045);t.environment=v.texture,t.environmentIntensity=.25,_.dispose(),g.dispose();let M=new Ko(16776175,11841186,1.95),S=new qr(16773594,2.1);S.position.set(3,8,4),S.castShadow=!0;let b=S.shadow;b.mapSize.set(2048,2048),Object.assign(b.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:.15,far:19}),b.camera.updateProjectionMatrix(),b.normalBias=.012,b.bias=-15e-5;let y=new qr(14872575,.63);y.position.set(-4,3,-2);let E=new Yi(16775916,11,8,2);E.position.set(0,2.51,.32);let L=new Yi(16774627,4.8,3.2,2);L.position.set(-1,2.37,2.68),t.add(M,S,y,E,L);let R=new It(new En(180,180),new qo({color:4609097,opacity:.14}));R.rotation.x=-Math.PI/2,R.position.y=-.145,R.receiveShadow=!0,t.add(R);let A=new Nn(37,1,.025,110),C=new Rl(A,wi);C.maxPolarAngle=Math.PI*.493,C.minDistance=.17,C.maxDistance=25,C.enableDamping=!0,C.dampingFactor=.12,C.listenToKeyEvents(wi);let N=0,I=null,B=0;function H(){B||(B=requestAnimationFrame(Vt))}C.addEventListener("change",H),C.addEventListener("start",()=>{I=null,wi.focus({preventScroll:!0}),H()});function k(z){let Y=Ye[z],K=new D(...Y.eye),at=new D(...Y.look);if(!Y.inside&&!Y.exterior){let Et=K.clone().sub(at).normalize(),nt=new D().crossVectors(new D(0,1,0),Et).normalize(),wt=new D().crossVectors(Et,nt),Pt=Math.tan(Ht.degToRad(Y.fov/2)),Lt=0;for(let F of[-1.64,1.64])for(let Se of[-.13,2.89])for(let ie of[-2.9,3.79]){let fe=new D(F,Se,ie).sub(at),ft=Math.abs(fe.dot(nt))/A.aspect,ze=Math.abs(fe.dot(wt));Lt=Math.max(Lt,fe.dot(Et)+1.12*Math.max(ft,ze)/Pt)}K.copy(at).addScaledVector(Et,Lt)}let rt=Y.id==="bath"&&A.aspect<.85?102:Y.fov;if(Y.minHorizontalFov){let Et=Math.tan(Ht.degToRad(Y.minHorizontalFov/2)),nt=2*Ht.radToDeg(Math.atan(Et/A.aspect));rt=Math.max(rt,Math.min(110,nt))}return{eye:K,look:at,fov:rt}}let st=ye("gesture").lastElementChild.textContent,W=k0({canvas:wi,camera:A,onMove:H,onExit:()=>J(N,!1)});function j(z){C.enabled=!z,ye("walk-toggle").setAttribute("aria-pressed",String(z)),ye("walk-toggle").lastElementChild.textContent=z?"\u9000\u51FA\u8D70\u52A8":"\u81EA\u7531\u8D70\u52A8",ye("walk-pad").hidden=!z,ye("gesture").lastElementChild.textContent=z?"\u62D6\u52A8\u73AF\u89C6 \xB7 \u65B9\u5411\u952E\u6216\u4E0B\u65B9\u6309\u94AE\u8D70\u52A8":st,ye("zoom-in").disabled=ye("zoom-out").disabled=z}ye("walk-toggle").onclick=()=>{if(W.active){J(N,!1);return}I=null,l(!1),o.hidden=!0;let z=Ye[N];z.inside||(z=Ye[1]);let Y=new D(...z.eye),K=new D(...z.look);j(!0),A.fov=78,A.updateProjectionMatrix(),W.start(Y,K),ye("view-name").textContent="\u81EA\u7531\u8D70\u52A8",ye("mode-name").textContent="\u7B2C\u4E00\u4EBA\u79F0",ye("view-note").textContent="\u6CBF\u8FC7\u9053\u8D70\u52A8\u65F6\uFF0C\u5E73\u9762\u7D22\u5F15\u4E2D\u7684\u7EA2\u8272\u7BAD\u5934\u4F1A\u8DDF\u968F\u89C2\u5BDF\u4F4D\u7F6E\u4E0E\u671D\u5411\u3002",H()};function J(z,Y=!0){W.active&&W.stop(),j(!1),N=z,l(Ye[z].id==="balcony-return"),o.hidden=!["balcony-return","glass"].includes(Ye[z].id);let K=k(z);Vl.forEach((rt,Et)=>rt.setAttribute("aria-pressed",String(Et===z))),ye("view-name").textContent=Ye[z].name;let at=Ye[z];ye("mode-name").textContent=at.location||(at.inside?"\u5BA4\u5185\u89C6\u89D2":at.id==="plan"?"\u5E73\u9762\u4FEF\u89C6":"\u5256\u5207\u89C6\u56FE"),ye("view-note").textContent=Ib[Ye[z].id],C.maxPolarAngle=Ye[z].inside||Ye[z].exterior?Math.PI*.91:Math.PI*.493,C.enableDamping=!1,C.update(),C.enableDamping=!0,Y&&!Db?I={from:A.position.clone(),focus:C.target.clone(),fov:A.fov,dest:K,at:performance.now()}:(I=null,A.position.copy(K.eye),C.target.copy(K.look),A.fov=K.fov,A.updateProjectionMatrix(),C.update()),H()}function gt(z,Y=!1){let K=Ye.findIndex(at=>at.id===z);K<0||(history.replaceState(null,"","#"+z),J(K),Y&&ye("drawing").scrollIntoView({block:"start"}))}Vl.forEach((z,Y)=>z.addEventListener("click",()=>gt(Ye[Y].id,Wl.matches))),document.querySelectorAll("[data-view-link]").forEach(z=>{z.addEventListener("click",Y=>{Y.ctrlKey||Y.metaKey||Y.shiftKey||Y.altKey||(Y.preventDefault(),gt(z.dataset.viewLink,!0),wi.focus({preventScroll:!0}))})});function Bt(z){I=null;let Y=A.position.clone().sub(C.target);Y.setLength(Ht.clamp(Y.length()*z,C.minDistance,C.maxDistance)),A.position.copy(C.target).add(Y),C.update(),H()}ye("zoom-in").onclick=()=>Bt(.8),ye("zoom-out").onclick=()=>Bt(1.25),ye("reset").onclick=()=>J(N),ye("fullscreen").onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await Gl.requestFullscreen()}catch{}};let Z=ye("plan"),dt=new D;xd.addEventListener("toggle",H);let Rt=ye("annotations"),Gt=Lb.map(z=>{let Y=document.createElement("span");Y.className="leader",Y.setAttribute("aria-hidden","true");let K=document.createElement("button");K.className="marker",K.textContent=z.letter;let at="\u67E5\u770B"+Ye.find(rt=>rt.id===z.id).name;return K.title=at,K.setAttribute("aria-label",at),K.onclick=()=>gt(z.id),Rt.append(Y,K),{...z,anchor:new D(...z.point),leader:Y,button:K}}),mt=new D;function Dt(){let z=Ye[N].id==="overview"&&!W.active&&!I;if(Rt.hidden=!z,document.querySelector(".drawing-key").hidden=!z,!z)return;let Y=wi.clientWidth,K=wi.clientHeight;for(let{anchor:at,button:rt,leader:Et,offset:nt}of Gt){mt.copy(at).project(A);let wt=(mt.x+1)*Y/2,Pt=(1-mt.y)*K/2;if(rt.hidden=Et.hidden=mt.z<-1||mt.z>1||wt<5||wt>Y-5||Pt<5||Pt>K-5,rt.hidden)continue;let Lt=Wl.matches?.64:1,F=Ht.clamp(wt+nt[0]*Lt,14,Y-14),Se=Ht.clamp(Pt+nt[1]*Lt,14,K-14);rt.style.left=F+"px",rt.style.top=Se+"px",Et.style.left=wt+"px",Et.style.top=Pt+"px",Et.style.width=Math.hypot(F-wt,Se-Pt)+"px",Et.style.transform="rotate("+Math.atan2(Se-Pt,F-wt)+"rad)"}}let Me=0;function Vt(z){B=0;let Y=Math.min(.05,(z-Me)/1e3);if(Me=z,I){let nt=Math.min(1,(z-I.at)/550),wt=nt*nt*(3-2*nt);A.position.lerpVectors(I.from,I.dest.eye,wt),C.target.lerpVectors(I.focus,I.dest.look,wt),A.fov=Ht.lerp(I.fov,I.dest.fov,wt),A.updateProjectionMatrix(),nt===1?I=null:H()}W.active?W.step(Y)&&H():C.update();let{x:K,y:at,z:rt}=A.position,Et=at>3.05;e.leftWall.visible=K>-1.66,e.rightWall.visible=K<1.66,e.backWall.visible=rt>-2.92||Ye[N].exterior&&!W.active,e.frontWall.visible=!Et,e.ceiling.visible=at<2.75&&Math.abs(K)<1.65&&rt<1.65&&rt>-2.88,h.ceiling.visible=at<2.65&&K>-.48&&K<1.6&&rt>1.6&&rt<3.76,h.sinkWall.visible=K<1.63,u.ceiling.visible=at<2.6&&rt>1.6&&rt<3.76&&K<.05&&K>-1.6,u.partition.visible=!Et&&K>-1.57,d.visible=Et,u.outerWall.visible=K>-1.62,u.frontWall.visible=rt<3.77,Ye[N].id==="plan"&&Et&&(e.leftWall.visible=e.rightWall.visible=e.backWall.visible=!1,h.sinkWall.visible=u.outerWall.visible=u.frontWall.visible=!1),i.render(t,A),A.getWorldDirection(dt),X0(Z,A.position,dt,a),Dt(),Gl.dataset.ready="true"}let ee=()=>{let z=wi.clientWidth,Y=wi.clientHeight;if(!(z&&Y))return;let K=A.aspect;if(A.aspect=z/Y,A.updateProjectionMatrix(),i.setSize(z,Y,!1),!W.active&&Math.abs(A.aspect-K)>.03){if(!Ye[N].inside&&!Ye[N].exterior)J(N,!1);else if(Ye[N].minHorizontalFov||Ye[N].id==="bath"){let at=k(N).fov;I?I.dest.fov=at:(A.fov=at,A.updateProjectionMatrix())}}H()};function ne(){let z=Ye.findIndex(Y=>"#"+Y.id===location.hash);z>=0?(J(z,!1),ye("drawing").scrollIntoView({block:"start"})):location.hash||J(0,!1)}ee(),J(0,!1),ne(),window.addEventListener("hashchange",ne),new ResizeObserver(ee).observe(Gl),wi.addEventListener("webglcontextlost",z=>{z.preventDefault(),tm()}),wi.addEventListener("webglcontextrestored",()=>location.reload()),new URLSearchParams(location.search).has("export")&&(window.exportDormModel=async()=>{let{GLTFExporter:z}=await Promise.resolve().then(()=>(j0(),$0));c(!1);let Y=[];f.traverse(Et=>{Et.material?.isShaderMaterial&&(Y.push([Et,Et.material]),Et.material=new re({color:11912388,metalness:.78,roughness:.12}))});let K;try{K=await new z().parseAsync(f,{binary:!0,onlyVisible:!1,maxTextureSize:2048})}finally{c(a);for(let[Et,nt]of Y)Et.material.dispose(),Et.material=nt}let at=URL.createObjectURL(new Blob([K],{type:"model/gltf-binary"})),rt=document.createElement("a");rt.href=at,rt.download="dorm-room.glb",rt.click(),setTimeout(()=>URL.revokeObjectURL(at),1e4)})}
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
