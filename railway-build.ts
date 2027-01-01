var Hn=Object.create;var Nr=Object.defineProperty;var Gn=Object.getOwnPropertyDescriptor;var Vn=Object.getOwnPropertyNames;var Qn=Object.getPrototypeOf,Yn=Object.prototype.hasOwnProperty;var Xn=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(r){throw e=0,r}};var Zn=(t,e,r,o)=>{if(e&&typeof e=="object"||typeof e=="function")for(let n of Vn(e))!Yn.call(t,n)&&n!==r&&Nr(t,n,{get:()=>e[n],enumerable:!(o=Gn(e,n))||o.enumerable});return t};var es=(t,e,r)=>(r=t!=null?Hn(Qn(t)):{},Zn(e||!t||!t.__esModule?Nr(r,"default",{value:t,enumerable:!0}):r,t));var Co=Xn(X=>{"use strict";function Us(t){return t!==null?{comment:t,variations:[]}:{variations:[]}}function Fs(t,e,r,o,n){let s={move:t,variations:n};return e&&(s.suffix=e),r&&(s.nag=r),o!==null&&(s.comment=o),s}function zs(...t){let[e,...r]=t,o=e;for(let n of r)n!==null&&(o.variations=[n,...n.variations],n.variations=[],o=n);return e}function Ws(t,e){if(e.marker&&e.marker.comment){let r=e.root;for(;;){let o=r.variations[0];if(!o){r.comment=e.marker.comment;break}r=o}}return{headers:t,root:e.root,result:(e.marker&&e.marker.result)??void 0}}function Bs(t,e){function r(){this.constructor=t}r.prototype=e.prototype,t.prototype=new r}function Le(t,e,r,o){var n=Error.call(this,t);return Object.setPrototypeOf&&Object.setPrototypeOf(n,Le.prototype),n.expected=e,n.found=r,n.location=o,n.name="SyntaxError",n}Bs(Le,Error);function rr(t,e,r){return r=r||" ",t.length>e?t:(e-=t.length,r+=r.repeat(e),t+r.slice(0,e))}Le.prototype.format=function(t){var e="Error: "+this.message;if(this.location){var r=null,o;for(o=0;o<t.length;o++)if(t[o].source===this.location.source){r=t[o].text.split(/\r\n|\n|\r/g);break}var n=this.location.start,s=this.location.source&&typeof this.location.source.offset=="function"?this.location.source.offset(n):n,i=this.location.source+":"+s.line+":"+s.column;if(r){var c=this.location.end,l=rr("",s.line.toString().length," "),d=r[n.line-1],m=n.line===c.line?c.column:d.length+1,b=m-n.column||1;e+=`
 --> `+i+`
`+l+` |
`+s.line+" | "+d+`
`+l+" | "+rr("",n.column-1," ")+rr("",b,"^")}else e+=`
 at `+i}return e};Le.buildMessage=function(t,e){var r={literal:function(d){return'"'+n(d.text)+'"'},class:function(d){var m=d.parts.map(function(b){return Array.isArray(b)?s(b[0])+"-"+s(b[1]):s(b)});return"["+(d.inverted?"^":"")+m.join("")+"]"},any:function(){return"any character"},end:function(){return"end of input"},other:function(d){return d.description}};function o(d){return d.charCodeAt(0).toString(16).toUpperCase()}function n(d){return d.replace(/\\/g,"\\\\").replace(/"/g,'\\"').replace(/\0/g,"\\0").replace(/\t/g,"\\t").replace(/\n/g,"\\n").replace(/\r/g,"\\r").replace(/[\x00-\x0F]/g,function(m){return"\\x0"+o(m)}).replace(/[\x10-\x1F\x7F-\x9F]/g,function(m){return"\\x"+o(m)})}function s(d){return d.replace(/\\/g,"\\\\").replace(/\]/g,"\\]").replace(/\^/g,"\\^").replace(/-/g,"\\-").replace(/\0/g,"\\0").replace(/\t/g,"\\t").replace(/\n/g,"\\n").replace(/\r/g,"\\r").replace(/[\x00-\x0F]/g,function(m){return"\\x0"+o(m)}).replace(/[\x10-\x1F\x7F-\x9F]/g,function(m){return"\\x"+o(m)})}function i(d){return r[d.type](d)}function c(d){var m=d.map(i),b,a;if(m.sort(),m.length>0){for(b=1,a=1;b<m.length;b++)m[b-1]!==m[b]&&(m[a]=m[b],a++);m.length=a}switch(m.length){case 1:return m[0];case 2:return m[0]+" or "+m[1];default:return m.slice(0,-1).join(", ")+", or "+m[m.length-1]}}function l(d){return d?'"'+n(d)+'"':"end of input"}return"Expected "+c(t)+" but "+l(e)+" found."};function qs(t,e){e=e!==void 0?e:{};var r={},o=e.grammarSource,n={pgn:Er},s=Er,i="[",c='"',l="]",d=".",m="O-O-O",b="O-O",a="0-0-0",g="0-0",y="$",_="{",w="}",x=";",N="(",S=")",M="1-0",D="0-1",I="1/2-1/2",j="*",A=/^[a-zA-Z]/,F=/^[^"]/,U=/^[0-9]/,te=/^[.]/,T=/^[a-zA-Z1-8\-=]/,Z=/^[+#]/,re=/^[!?]/,oe=/^[^}]/,H=/^[^\r\n]/,ae=/^[ \t\r\n]/,k=ie("tag pair"),$=B("[",!1),K=B('"',!1),L=B("]",!1),se=ie("tag name"),at=le([["a","z"],["A","Z"]],!1,!1),ct=ie("tag value"),yr=le(['"'],!0,!1),Xo=ie("move number"),lt=le([["0","9"]],!1,!1),Zo=B(".",!1),br=le(["."],!1,!1),en=ie("standard algebraic notation"),tn=B("O-O-O",!1),rn=B("O-O",!1),on=B("0-0-0",!1),nn=B("0-0",!1),vr=le([["a","z"],["A","Z"],["1","8"],"-","="],!1,!1),sn=le(["+","#"],!1,!1),an=ie("suffix annotation"),_r=le(["!","?"],!1,!1),cn=ie("NAG"),ln=B("$",!1),fn=ie("brace comment"),un=B("{",!1),wr=le(["}"],!0,!1),hn=B("}",!1),pn=ie("rest of line comment"),dn=B(";",!1),xr=le(["\r",`
`],!0,!1),mn=ie("variation"),gn=B("(",!1),yn=B(")",!1),bn=ie("game termination marker"),vn=B("1-0",!1),_n=B("0-1",!1),wn=B("1/2-1/2",!1),xn=B("*",!1),Sn=ie("whitespace"),Sr=le([" ","	","\r",`
`],!1,!1),kn=function(f,h){return Ws(f,h)},An=function(f){return Object.fromEntries(f)},En=function(f,h){return[f,h]},Cn=function(f,h){return{root:f,marker:h}},Tn=function(f,h){return zs(Us(f),...h.flat())},Mn=function(f,h,p,C,O){return Fs(f,h,p,C,O)},In=function(f){return f},On=function(f){return f.replace(/[\r\n]+/g," ")},Nn=function(f){return f.trim()},$n=function(f){return f},Pn=function(f,h){return{result:f,comment:h}},u=e.peg$currPos|0,Ae=[{line:1,column:1}],ce=u,ft=e.peg$maxFailExpected||[],v=e.peg$silentFails|0,Ue;if(e.startRule){if(!(e.startRule in n))throw new Error(`Can't start parsing from rule "`+e.startRule+'".');s=n[e.startRule]}function B(f,h){return{type:"literal",text:f,ignoreCase:h}}function le(f,h,p){return{type:"class",parts:f,inverted:h,ignoreCase:p}}function Rn(){return{type:"end"}}function ie(f){return{type:"other",description:f}}function kr(f){var h=Ae[f],p;if(h)return h;if(f>=Ae.length)p=Ae.length-1;else for(p=f;!Ae[--p];);for(h=Ae[p],h={line:h.line,column:h.column};p<f;)t.charCodeAt(p)===10?(h.line++,h.column=1):h.column++,p++;return Ae[f]=h,h}function Ar(f,h,p){var C=kr(f),O=kr(h),J={source:o,start:{offset:f,line:C.line,column:C.column},end:{offset:h,line:O.line,column:O.column}};return J}function E(f){u<ce||(u>ce&&(ce=u,ft=[]),ft.push(f))}function Kn(f,h,p){return new Le(Le.buildMessage(f,h),f,h,p)}function Er(){var f,h,p;return f=u,h=Ln(),p=Jn(),f=kn(h,p),f}function Ln(){var f,h,p;for(f=u,h=[],p=Cr();p!==r;)h.push(p),p=Cr();return p=ee(),f=An(h),f}function Cr(){var f,h,p,C,O,J,_e;return v++,f=u,ee(),t.charCodeAt(u)===91?(h=i,u++):(h=r,v===0&&E($)),h!==r?(ee(),p=Dn(),p!==r?(ee(),t.charCodeAt(u)===34?(C=c,u++):(C=r,v===0&&E(K)),C!==r?(O=jn(),t.charCodeAt(u)===34?(J=c,u++):(J=r,v===0&&E(K)),J!==r?(ee(),t.charCodeAt(u)===93?(_e=l,u++):(_e=r,v===0&&E(L)),_e!==r?f=En(p,O):(u=f,f=r)):(u=f,f=r)):(u=f,f=r)):(u=f,f=r)):(u=f,f=r),v--,f===r&&v===0&&E(k),f}function Dn(){var f,h,p;if(v++,f=u,h=[],p=t.charAt(u),A.test(p)?u++:(p=r,v===0&&E(at)),p!==r)for(;p!==r;)h.push(p),p=t.charAt(u),A.test(p)?u++:(p=r,v===0&&E(at));else h=r;return h!==r?f=t.substring(f,u):f=h,v--,f===r&&(h=r,v===0&&E(se)),f}function jn(){var f,h,p;for(v++,f=u,h=[],p=t.charAt(u),F.test(p)?u++:(p=r,v===0&&E(yr));p!==r;)h.push(p),p=t.charAt(u),F.test(p)?u++:(p=r,v===0&&E(yr));return f=t.substring(f,u),v--,h=r,v===0&&E(ct),f}function Jn(){var f,h,p;return f=u,h=Tr(),ee(),p=qn(),p===r&&(p=null),ee(),f=Cn(h,p),f}function Tr(){var f,h,p,C;for(f=u,h=Mt(),h===r&&(h=null),p=[],C=Mr();C!==r;)p.push(C),C=Mr();return f=Tn(h,p),f}function Mr(){var f,h,p,C,O,J,_e,ut;if(f=u,ee(),Un(),ee(),h=Fn(),h!==r){for(p=zn(),p===r&&(p=null),C=[],O=Ir();O!==r;)C.push(O),O=Ir();for(O=ee(),J=Mt(),J===r&&(J=null),_e=[],ut=Or();ut!==r;)_e.push(ut),ut=Or();f=Mn(h,p,C,J,_e)}else u=f,f=r;return f}function Un(){var f,h,p,C,O,J;for(v++,f=u,h=[],p=t.charAt(u),U.test(p)?u++:(p=r,v===0&&E(lt));p!==r;)h.push(p),p=t.charAt(u),U.test(p)?u++:(p=r,v===0&&E(lt));if(t.charCodeAt(u)===46?(p=d,u++):(p=r,v===0&&E(Zo)),p!==r){for(C=ee(),O=[],J=t.charAt(u),te.test(J)?u++:(J=r,v===0&&E(br));J!==r;)O.push(J),J=t.charAt(u),te.test(J)?u++:(J=r,v===0&&E(br));h=[h,p,C,O],f=h}else u=f,f=r;return v--,f===r&&(h=r,v===0&&E(Xo)),f}function Fn(){var f,h,p,C,O,J;if(v++,f=u,h=u,t.substr(u,5)===m?(p=m,u+=5):(p=r,v===0&&E(tn)),p===r&&(t.substr(u,3)===b?(p=b,u+=3):(p=r,v===0&&E(rn)),p===r&&(t.substr(u,5)===a?(p=a,u+=5):(p=r,v===0&&E(on)),p===r&&(t.substr(u,3)===g?(p=g,u+=3):(p=r,v===0&&E(nn)),p===r))))if(p=u,C=t.charAt(u),A.test(C)?u++:(C=r,v===0&&E(at)),C!==r){if(O=[],J=t.charAt(u),T.test(J)?u++:(J=r,v===0&&E(vr)),J!==r)for(;J!==r;)O.push(J),J=t.charAt(u),T.test(J)?u++:(J=r,v===0&&E(vr));else O=r;O!==r?(C=[C,O],p=C):(u=p,p=r)}else u=p,p=r;return p!==r?(C=t.charAt(u),Z.test(C)?u++:(C=r,v===0&&E(sn)),C===r&&(C=null),p=[p,C],h=p):(u=h,h=r),h!==r?f=t.substring(f,u):f=h,v--,f===r&&(h=r,v===0&&E(en)),f}function zn(){var f,h,p;for(v++,f=u,h=[],p=t.charAt(u),re.test(p)?u++:(p=r,v===0&&E(_r));p!==r;)h.push(p),h.length>=2?p=r:(p=t.charAt(u),re.test(p)?u++:(p=r,v===0&&E(_r)));return h.length<1?(u=f,f=r):f=h,v--,f===r&&(h=r,v===0&&E(an)),f}function Ir(){var f,h,p,C,O;if(v++,f=u,ee(),t.charCodeAt(u)===36?(h=y,u++):(h=r,v===0&&E(ln)),h!==r){if(p=u,C=[],O=t.charAt(u),U.test(O)?u++:(O=r,v===0&&E(lt)),O!==r)for(;O!==r;)C.push(O),O=t.charAt(u),U.test(O)?u++:(O=r,v===0&&E(lt));else C=r;C!==r?p=t.substring(p,u):p=C,p!==r?f=In(p):(u=f,f=r)}else u=f,f=r;return v--,f===r&&v===0&&E(cn),f}function Mt(){var f;return f=Wn(),f===r&&(f=Bn()),f}function Wn(){var f,h,p,C,O;if(v++,f=u,t.charCodeAt(u)===123?(h=_,u++):(h=r,v===0&&E(un)),h!==r){for(p=u,C=[],O=t.charAt(u),oe.test(O)?u++:(O=r,v===0&&E(wr));O!==r;)C.push(O),O=t.charAt(u),oe.test(O)?u++:(O=r,v===0&&E(wr));p=t.substring(p,u),t.charCodeAt(u)===125?(C=w,u++):(C=r,v===0&&E(hn)),C!==r?f=On(p):(u=f,f=r)}else u=f,f=r;return v--,f===r&&(h=r,v===0&&E(fn)),f}function Bn(){var f,h,p,C,O;if(v++,f=u,t.charCodeAt(u)===59?(h=x,u++):(h=r,v===0&&E(dn)),h!==r){for(p=u,C=[],O=t.charAt(u),H.test(O)?u++:(O=r,v===0&&E(xr));O!==r;)C.push(O),O=t.charAt(u),H.test(O)?u++:(O=r,v===0&&E(xr));p=t.substring(p,u),f=Nn(p)}else u=f,f=r;return v--,f===r&&(h=r,v===0&&E(pn)),f}function Or(){var f,h,p,C;return v++,f=u,ee(),t.charCodeAt(u)===40?(h=N,u++):(h=r,v===0&&E(gn)),h!==r?(p=Tr(),p!==r?(ee(),t.charCodeAt(u)===41?(C=S,u++):(C=r,v===0&&E(yn)),C!==r?f=$n(p):(u=f,f=r)):(u=f,f=r)):(u=f,f=r),v--,f===r&&v===0&&E(mn),f}function qn(){var f,h,p;return v++,f=u,t.substr(u,3)===M?(h=M,u+=3):(h=r,v===0&&E(vn)),h===r&&(t.substr(u,3)===D?(h=D,u+=3):(h=r,v===0&&E(_n)),h===r&&(t.substr(u,7)===I?(h=I,u+=7):(h=r,v===0&&E(wn)),h===r&&(t.charCodeAt(u)===42?(h=j,u++):(h=r,v===0&&E(xn))))),h!==r?(ee(),p=Mt(),p===r&&(p=null),f=Pn(h,p)):(u=f,f=r),v--,f===r&&(h=r,v===0&&E(bn)),f}function ee(){var f,h;for(v++,f=[],h=t.charAt(u),ae.test(h)?u++:(h=r,v===0&&E(Sr));h!==r;)f.push(h),h=t.charAt(u),ae.test(h)?u++:(h=r,v===0&&E(Sr));return v--,h=r,v===0&&E(Sn),f}if(Ue=s(),e.peg$library)return{peg$result:Ue,peg$currPos:u,peg$FAILED:r,peg$maxFailExpected:ft,peg$maxFailPos:ce};if(Ue!==r&&u===t.length)return Ue;throw Ue!==r&&u<t.length&&E(Rn()),Kn(ft,ce<t.length?t.charAt(ce):null,ce<t.length?Ar(ce,ce+1):Ar(ce,ce))}var St=0xffffffffffffffffn;function or(t,e){return(t<<e|t>>64n-e)&0xffffffffffffffffn}function _o(t,e){return t*e&St}function ko(t){return function(){let e=BigInt(t&St),r=BigInt(t>>64n&St),o=_o(or(_o(e,5n),7n),9n);return r^=e,e=(or(e,24n)^r^r<<16n)&St,r=or(r,37n),t=r<<64n|e,o}}var Ct=ko(0xa187eb39cdcaed8f31c4b365b102e01en),Hs=Array.from({length:2},()=>Array.from({length:6},()=>Array.from({length:128},()=>Ct()))),Gs=Array.from({length:8},()=>Ct()),Vs=Array.from({length:16},()=>Ct()),nr=Ct(),Q="w",ne="b",z="p",At="n",rt="b",Ke="r",pe="q",W="k",kt="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",Se=class{color;from;to;piece;captured;promotion;flags;san;lan;before;after;constructor(e,r){let{color:o,piece:n,from:s,to:i,flags:c,captured:l,promotion:d}=r,m=q(s),b=q(i);this.color=o,this.piece=n,this.from=m,this.to=b,this.san=e._moveToSan(r,e._moves({legal:!0})),this.lan=m+b,this.before=e.fen(),e._makeMove(r),this.after=e.fen(),e._undoMove(),this.flags="";for(let a in R)R[a]&c&&(this.flags+=xe[a]);l&&(this.captured=l),d&&(this.promotion=d,this.lan+=d)}isCapture(){return this.flags.indexOf(xe.CAPTURE)>-1}isPromotion(){return this.flags.indexOf(xe.PROMOTION)>-1}isEnPassant(){return this.flags.indexOf(xe.EP_CAPTURE)>-1}isKingsideCastle(){return this.flags.indexOf(xe.KSIDE_CASTLE)>-1}isQueensideCastle(){return this.flags.indexOf(xe.QSIDE_CASTLE)>-1}isBigPawn(){return this.flags.indexOf(xe.BIG_PAWN)>-1}},V=-1,xe={NORMAL:"n",CAPTURE:"c",BIG_PAWN:"b",EP_CAPTURE:"e",PROMOTION:"p",KSIDE_CASTLE:"k",QSIDE_CASTLE:"q",NULL_MOVE:"-"},Qs=["a8","b8","c8","d8","e8","f8","g8","h8","a7","b7","c7","d7","e7","f7","g7","h7","a6","b6","c6","d6","e6","f6","g6","h6","a5","b5","c5","d5","e5","f5","g5","h5","a4","b4","c4","d4","e4","f4","g4","h4","a3","b3","c3","d3","e3","f3","g3","h3","a2","b2","c2","d2","e2","f2","g2","h2","a1","b1","c1","d1","e1","f1","g1","h1"],R={NORMAL:1,CAPTURE:2,BIG_PAWN:4,EP_CAPTURE:8,PROMOTION:16,KSIDE_CASTLE:32,QSIDE_CASTLE:64,NULL_MOVE:128},Et={Event:"?",Site:"?",Date:"????.??.??",Round:"?",White:"?",Black:"?",Result:"*"},Ys={WhiteTitle:null,BlackTitle:null,WhiteElo:null,BlackElo:null,WhiteUSCF:null,BlackUSCF:null,WhiteNA:null,BlackNA:null,WhiteType:null,BlackType:null,EventDate:null,EventSponsor:null,Section:null,Stage:null,Board:null,Opening:null,Variation:null,SubVariation:null,ECO:null,NIC:null,Time:null,UTCTime:null,UTCDate:null,TimeControl:null,SetUp:null,FEN:null,Termination:null,Annotator:null,Mode:null,PlyCount:null},Xs={...Et,...Ys},P={a8:0,b8:1,c8:2,d8:3,e8:4,f8:5,g8:6,h8:7,a7:16,b7:17,c7:18,d7:19,e7:20,f7:21,g7:22,h7:23,a6:32,b6:33,c6:34,d6:35,e6:36,f6:37,g6:38,h6:39,a5:48,b5:49,c5:50,d5:51,e5:52,f5:53,g5:54,h5:55,a4:64,b4:65,c4:66,d4:67,e4:68,f4:69,g4:70,h4:71,a3:80,b3:81,c3:82,d3:83,e3:84,f3:85,g3:86,h3:87,a2:96,b2:97,c2:98,d2:99,e2:100,f2:101,g2:102,h2:103,a1:112,b1:113,c1:114,d1:115,e1:116,f1:117,g1:118,h1:119},sr={b:[16,32,17,15],w:[-16,-32,-17,-15]},wo={n:[-18,-33,-31,-14,18,33,31,14],b:[-17,-15,17,15],r:[-16,1,16,-1],q:[-17,-16,-15,1,17,16,15,-1],k:[-17,-16,-15,1,17,16,15,-1]},Zs=[20,0,0,0,0,0,0,24,0,0,0,0,0,0,20,0,0,20,0,0,0,0,0,24,0,0,0,0,0,20,0,0,0,0,20,0,0,0,0,24,0,0,0,0,20,0,0,0,0,0,0,20,0,0,0,24,0,0,0,20,0,0,0,0,0,0,0,0,20,0,0,24,0,0,20,0,0,0,0,0,0,0,0,0,0,20,2,24,2,20,0,0,0,0,0,0,0,0,0,0,0,2,53,56,53,2,0,0,0,0,0,0,24,24,24,24,24,24,56,0,56,24,24,24,24,24,24,0,0,0,0,0,0,2,53,56,53,2,0,0,0,0,0,0,0,0,0,0,0,20,2,24,2,20,0,0,0,0,0,0,0,0,0,0,20,0,0,24,0,0,20,0,0,0,0,0,0,0,0,20,0,0,0,24,0,0,0,20,0,0,0,0,0,0,20,0,0,0,0,24,0,0,0,0,20,0,0,0,0,20,0,0,0,0,0,24,0,0,0,0,0,20,0,0,20,0,0,0,0,0,0,24,0,0,0,0,0,0,20],ei=[17,0,0,0,0,0,0,16,0,0,0,0,0,0,15,0,0,17,0,0,0,0,0,16,0,0,0,0,0,15,0,0,0,0,17,0,0,0,0,16,0,0,0,0,15,0,0,0,0,0,0,17,0,0,0,16,0,0,0,15,0,0,0,0,0,0,0,0,17,0,0,16,0,0,15,0,0,0,0,0,0,0,0,0,0,17,0,16,0,15,0,0,0,0,0,0,0,0,0,0,0,0,17,16,15,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0,-1,-1,-1,-1,-1,-1,-1,0,0,0,0,0,0,0,-15,-16,-17,0,0,0,0,0,0,0,0,0,0,0,0,-15,0,-16,0,-17,0,0,0,0,0,0,0,0,0,0,-15,0,0,-16,0,0,-17,0,0,0,0,0,0,0,0,-15,0,0,0,-16,0,0,0,-17,0,0,0,0,0,0,-15,0,0,0,0,-16,0,0,0,0,-17,0,0,0,0,-15,0,0,0,0,0,-16,0,0,0,0,0,-17,0,0,-15,0,0,0,0,0,0,-16,0,0,0,0,0,0,-17],ti={p:1,n:2,b:4,r:8,q:16,k:32},ri="pnbrqkPNBRQK",xo=[At,rt,Ke,pe],oi=7,ni=6,si=1,ii=0,xt={[W]:R.KSIDE_CASTLE,[pe]:R.QSIDE_CASTLE},be={w:[{square:P.a1,flag:R.QSIDE_CASTLE},{square:P.h1,flag:R.KSIDE_CASTLE}],b:[{square:P.a8,flag:R.QSIDE_CASTLE},{square:P.h8,flag:R.KSIDE_CASTLE}]},ai={b:si,w:ni},ir="--";function ke(t){return t>>4}function ot(t){return t&15}function Ao(t){return"0123456789".indexOf(t)!==-1}function q(t){let e=ot(t),r=ke(t);return"abcdefgh".substring(e,e+1)+"87654321".substring(r,r+1)}function tt(t){return t===Q?ne:Q}function Eo(t){let e=t.split(/\s+/);if(e.length!==6)return{ok:!1,error:"Invalid FEN: must contain six space-delimited fields"};let r=parseInt(e[5],10);if(isNaN(r)||r<=0)return{ok:!1,error:"Invalid FEN: move number must be a positive integer"};let o=parseInt(e[4],10);if(isNaN(o)||o<0)return{ok:!1,error:"Invalid FEN: half move counter number must be a non-negative integer"};if(!/^(-|[abcdefgh][36])$/.test(e[3]))return{ok:!1,error:"Invalid FEN: en-passant square is invalid"};if(/[^kKqQ-]/.test(e[2]))return{ok:!1,error:"Invalid FEN: castling availability is invalid"};if(!/^(w|b)$/.test(e[1]))return{ok:!1,error:"Invalid FEN: side-to-move is invalid"};let n=e[0].split("/");if(n.length!==8)return{ok:!1,error:"Invalid FEN: piece data does not contain 8 '/'-delimited rows"};for(let i=0;i<n.length;i++){let c=0,l=!1;for(let d=0;d<n[i].length;d++)if(Ao(n[i][d])){if(l)return{ok:!1,error:"Invalid FEN: piece data is invalid (consecutive number)"};c+=parseInt(n[i][d],10),l=!0}else{if(!/^[prnbqkPRNBQK]$/.test(n[i][d]))return{ok:!1,error:"Invalid FEN: piece data is invalid (invalid piece)"};c+=1,l=!1}if(c!==8)return{ok:!1,error:"Invalid FEN: piece data is invalid (too many squares in rank)"}}if(e[3][1]=="3"&&e[1]=="w"||e[3][1]=="6"&&e[1]=="b")return{ok:!1,error:"Invalid FEN: illegal en-passant square"};let s=[{color:"white",regex:/K/g},{color:"black",regex:/k/g}];for(let{color:i,regex:c}of s){if(!c.test(e[0]))return{ok:!1,error:`Invalid FEN: missing ${i} king`};if((e[0].match(c)||[]).length>1)return{ok:!1,error:`Invalid FEN: too many ${i} kings`}}return Array.from(n[0]+n[7]).some(i=>i.toUpperCase()==="P")?{ok:!1,error:"Invalid FEN: some pawns are on the edge rows"}:{ok:!0}}function ci(t,e){let r=t.from,o=t.to,n=t.piece,s=0,i=0,c=0;for(let l=0,d=e.length;l<d;l++){let m=e[l].from,b=e[l].to,a=e[l].piece;n===a&&r!==m&&o===b&&(s++,ke(r)===ke(m)&&i++,ot(r)===ot(m)&&c++)}return s>0?i>0&&c>0?q(r):c>0?q(r).charAt(1):q(r).charAt(0):""}function ve(t,e,r,o,n,s=void 0,i=R.NORMAL){let c=ke(o);if(n===z&&(c===oi||c===ii))for(let l=0;l<xo.length;l++){let d=xo[l];t.push({color:e,from:r,to:o,piece:n,captured:s,promotion:d,flags:i|R.PROMOTION})}else t.push({color:e,from:r,to:o,piece:n,captured:s,flags:i})}function So(t){let e=t.charAt(0);return e>="a"&&e<="h"?t.match(/[a-h]\d.*[a-h]\d/)?void 0:z:(e=e.toLowerCase(),e==="o"?W:e)}function ar(t){return t.replace(/=/,"").replace(/[+#]?[?!]*$/,"")}var cr=class{_board=new Array(128);_turn=Q;_header={};_kings={w:V,b:V};_epSquare=-1;_halfMoves=0;_moveNumber=0;_history=[];_comments={};_castling={w:0,b:0};_hash=0n;_positionCount=new Map;constructor(e=kt,{skipValidation:r=!1}={}){this.load(e,{skipValidation:r})}clear({preserveHeaders:e=!1}={}){this._board=new Array(128),this._kings={w:V,b:V},this._turn=Q,this._castling={w:0,b:0},this._epSquare=V,this._halfMoves=0,this._moveNumber=1,this._history=[],this._comments={},this._header=e?this._header:{...Xs},this._hash=this._computeHash(),this._positionCount=new Map,this._header.SetUp=null,this._header.FEN=null}load(e,{skipValidation:r=!1,preserveHeaders:o=!1}={}){let n=e.split(/\s+/);if(n.length>=2&&n.length<6){let c=["-","-","0","1"];e=n.concat(c.slice(-(6-n.length))).join(" ")}if(n=e.split(/\s+/),!r){let{ok:c,error:l}=Eo(e);if(!c)throw new Error(l)}let s=n[0],i=0;this.clear({preserveHeaders:o});for(let c=0;c<s.length;c++){let l=s.charAt(c);if(l==="/")i+=8;else if(Ao(l))i+=parseInt(l,10);else{let d=l<"a"?Q:ne;this._put({type:l.toLowerCase(),color:d},q(i)),i++}}this._turn=n[1],n[2].indexOf("K")>-1&&(this._castling.w|=R.KSIDE_CASTLE),n[2].indexOf("Q")>-1&&(this._castling.w|=R.QSIDE_CASTLE),n[2].indexOf("k")>-1&&(this._castling.b|=R.KSIDE_CASTLE),n[2].indexOf("q")>-1&&(this._castling.b|=R.QSIDE_CASTLE),this._epSquare=n[3]==="-"?V:P[n[3]],this._halfMoves=parseInt(n[4],10),this._moveNumber=parseInt(n[5],10),this._hash=this._computeHash(),this._updateSetup(e),this._incPositionCount()}fen({forceEnpassantSquare:e=!1}={}){let r=0,o="";for(let i=P.a8;i<=P.h1;i++){if(this._board[i]){r>0&&(o+=r,r=0);let{color:c,type:l}=this._board[i];o+=c===Q?l.toUpperCase():l.toLowerCase()}else r++;i+1&136&&(r>0&&(o+=r),i!==P.h1&&(o+="/"),r=0,i+=8)}let n="";this._castling[Q]&R.KSIDE_CASTLE&&(n+="K"),this._castling[Q]&R.QSIDE_CASTLE&&(n+="Q"),this._castling[ne]&R.KSIDE_CASTLE&&(n+="k"),this._castling[ne]&R.QSIDE_CASTLE&&(n+="q"),n=n||"-";let s="-";if(this._epSquare!==V)if(e)s=q(this._epSquare);else{let i=this._epSquare+(this._turn===Q?16:-16),c=[i+1,i-1];for(let l of c){if(l&136)continue;let d=this._turn;if(this._board[l]?.color===d&&this._board[l]?.type===z){this._makeMove({color:d,from:l,to:this._epSquare,piece:z,captured:z,flags:R.EP_CAPTURE});let m=!this._isKingAttacked(d);if(this._undoMove(),m){s=q(this._epSquare);break}}}}return[o,this._turn,n,s,this._halfMoves,this._moveNumber].join(" ")}_pieceKey(e){if(!this._board[e])return 0n;let{color:r,type:o}=this._board[e],n={w:0,b:1}[r],s={p:0,n:1,b:2,r:3,q:4,k:5}[o];return Hs[n][s][e]}_epKey(){return this._epSquare===V?0n:Gs[this._epSquare&7]}_castlingKey(){let e=this._castling.w>>5|this._castling.b>>3;return Vs[e]}_computeHash(){let e=0n;for(let r=P.a8;r<=P.h1;r++){if(r&136){r+=7;continue}this._board[r]&&(e^=this._pieceKey(r))}return e^=this._epKey(),e^=this._castlingKey(),this._turn==="b"&&(e^=nr),e}_updateSetup(e){this._history.length>0||(e!==kt?(this._header.SetUp="1",this._header.FEN=e):(this._header.SetUp=null,this._header.FEN=null))}reset(){this.load(kt)}get(e){return this._board[P[e]]}findPiece(e){let r=[];for(let o=P.a8;o<=P.h1;o++){if(o&136){o+=7;continue}!this._board[o]||this._board[o]?.color!==e.color||this._board[o].color===e.color&&this._board[o].type===e.type&&r.push(q(o))}return r}put({type:e,color:r},o){return this._put({type:e,color:r},o)?(this._updateCastlingRights(),this._updateEnPassantSquare(),this._updateSetup(this.fen()),!0):!1}_set(e,r){this._hash^=this._pieceKey(e),this._board[e]=r,this._hash^=this._pieceKey(e)}_put({type:e,color:r},o){if(ri.indexOf(e.toLowerCase())===-1||!(o in P))return!1;let n=P[o];if(e==W&&!(this._kings[r]==V||this._kings[r]==n))return!1;let s=this._board[n];return s&&s.type===W&&(this._kings[s.color]=V),this._set(n,{type:e,color:r}),e===W&&(this._kings[r]=n),!0}_clear(e){this._hash^=this._pieceKey(e),delete this._board[e]}remove(e){let r=this.get(e);return this._clear(P[e]),r&&r.type===W&&(this._kings[r.color]=V),this._updateCastlingRights(),this._updateEnPassantSquare(),this._updateSetup(this.fen()),r}_updateCastlingRights(){this._hash^=this._castlingKey();let e=this._board[P.e1]?.type===W&&this._board[P.e1]?.color===Q,r=this._board[P.e8]?.type===W&&this._board[P.e8]?.color===ne;(!e||this._board[P.a1]?.type!==Ke||this._board[P.a1]?.color!==Q)&&(this._castling.w&=-65),(!e||this._board[P.h1]?.type!==Ke||this._board[P.h1]?.color!==Q)&&(this._castling.w&=-33),(!r||this._board[P.a8]?.type!==Ke||this._board[P.a8]?.color!==ne)&&(this._castling.b&=-65),(!r||this._board[P.h8]?.type!==Ke||this._board[P.h8]?.color!==ne)&&(this._castling.b&=-33),this._hash^=this._castlingKey()}_updateEnPassantSquare(){if(this._epSquare===V)return;let e=this._epSquare+(this._turn===Q?-16:16),r=this._epSquare+(this._turn===Q?16:-16),o=[r+1,r-1];if(this._board[e]!==null||this._board[this._epSquare]!==null||this._board[r]?.color!==tt(this._turn)||this._board[r]?.type!==z){this._hash^=this._epKey(),this._epSquare=V;return}let n=s=>!(s&136)&&this._board[s]?.color===this._turn&&this._board[s]?.type===z;o.some(n)||(this._hash^=this._epKey(),this._epSquare=V)}_attacked(e,r,o){let n=[];for(let s=P.a8;s<=P.h1;s++){if(s&136){s+=7;continue}if(this._board[s]===void 0||this._board[s].color!==e)continue;let i=this._board[s],c=s-r;if(c===0)continue;let l=c+119;if(Zs[l]&ti[i.type]){if(i.type===z){if(c>0&&i.color===Q||c<=0&&i.color===ne)if(o)n.push(q(s));else return!0;continue}if(i.type==="n"||i.type==="k")if(o){n.push(q(s));continue}else return!0;let d=ei[l],m=s+d,b=!1;for(;m!==r;){if(this._board[m]!=null){b=!0;break}m+=d}if(!b)if(o){n.push(q(s));continue}else return!0}}return o?n:!1}attackers(e,r){return r?this._attacked(r,P[e],!0):this._attacked(this._turn,P[e],!0)}_isKingAttacked(e){let r=this._kings[e];return r===-1?!1:this._attacked(tt(e),r)}hash(){return this._hash.toString(16)}isAttacked(e,r){return this._attacked(r,P[e])}isCheck(){return this._isKingAttacked(this._turn)}inCheck(){return this.isCheck()}isCheckmate(){return this.isCheck()&&this._moves().length===0}isStalemate(){return!this.isCheck()&&this._moves().length===0}isInsufficientMaterial(){let e={b:0,n:0,r:0,q:0,k:0,p:0},r=[],o=0,n=0;for(let s=P.a8;s<=P.h1;s++){if(n=(n+1)%2,s&136){s+=7;continue}let i=this._board[s];i&&(e[i.type]=i.type in e?e[i.type]+1:1,i.type===rt&&r.push(n),o++)}if(o===2)return!0;if(o===3&&(e[rt]===1||e[At]===1))return!0;if(o===e[rt]+2){let s=0,i=r.length;for(let c=0;c<i;c++)s+=r[c];if(s===0||s===i)return!0}return!1}isThreefoldRepetition(){return this._getPositionCount(this._hash)>=3}isDrawByFiftyMoves(){return this._halfMoves>=100}isDraw(){return this.isDrawByFiftyMoves()||this.isStalemate()||this.isInsufficientMaterial()||this.isThreefoldRepetition()}isGameOver(){return this.isCheckmate()||this.isDraw()}moves({verbose:e=!1,square:r=void 0,piece:o=void 0}={}){let n=this._moves({square:r,piece:o});return e?n.map(s=>new Se(this,s)):n.map(s=>this._moveToSan(s,n))}_moves({legal:e=!0,piece:r=void 0,square:o=void 0}={}){let n=o?o.toLowerCase():void 0,s=r?.toLowerCase(),i=[],c=this._turn,l=tt(c),d=P.a8,m=P.h1,b=!1;if(n)if(n in P)d=m=P[n],b=!0;else return[];for(let g=d;g<=m;g++){if(g&136){g+=7;continue}if(!this._board[g]||this._board[g].color===l)continue;let{type:y}=this._board[g],_;if(y===z){if(s&&s!==y)continue;_=g+sr[c][0],this._board[_]||(ve(i,c,g,_,z),_=g+sr[c][1],ai[c]===ke(g)&&!this._board[_]&&ve(i,c,g,_,z,void 0,R.BIG_PAWN));for(let w=2;w<4;w++)_=g+sr[c][w],!(_&136)&&(this._board[_]?.color===l?ve(i,c,g,_,z,this._board[_].type,R.CAPTURE):_===this._epSquare&&ve(i,c,g,_,z,z,R.EP_CAPTURE))}else{if(s&&s!==y)continue;for(let w=0,x=wo[y].length;w<x;w++){let N=wo[y][w];for(_=g;_+=N,!(_&136);){if(!this._board[_])ve(i,c,g,_,y);else{if(this._board[_].color===c)break;ve(i,c,g,_,y,this._board[_].type,R.CAPTURE);break}if(y===At||y===W)break}}}}if((s===void 0||s===W)&&(!b||m===this._kings[c])){if(this._castling[c]&R.KSIDE_CASTLE){let g=this._kings[c],y=g+2;!this._board[g+1]&&!this._board[y]&&!this._attacked(l,this._kings[c])&&!this._attacked(l,g+1)&&!this._attacked(l,y)&&ve(i,c,this._kings[c],y,W,void 0,R.KSIDE_CASTLE)}if(this._castling[c]&R.QSIDE_CASTLE){let g=this._kings[c],y=g-2;!this._board[g-1]&&!this._board[g-2]&&!this._board[g-3]&&!this._attacked(l,this._kings[c])&&!this._attacked(l,g-1)&&!this._attacked(l,y)&&ve(i,c,this._kings[c],y,W,void 0,R.QSIDE_CASTLE)}}if(!e||this._kings[c]===-1)return i;let a=[];for(let g=0,y=i.length;g<y;g++)this._makeMove(i[g]),this._isKingAttacked(c)||a.push(i[g]),this._undoMove();return a}move(e,{strict:r=!1}={}){let o=null;if(typeof e=="string")o=this._moveFromSan(e,r);else if(e===null)o=this._moveFromSan(ir,r);else if(typeof e=="object"){let s=this._moves();for(let i=0,c=s.length;i<c;i++)if(e.from===q(s[i].from)&&e.to===q(s[i].to)&&(!("promotion"in s[i])||e.promotion===s[i].promotion)){o=s[i];break}}if(!o)throw typeof e=="string"?new Error(`Invalid move: ${e}`):new Error(`Invalid move: ${JSON.stringify(e)}`);if(this.isCheck()&&o.flags&R.NULL_MOVE)throw new Error("Null move not allowed when in check");let n=new Se(this,o);return this._makeMove(o),this._incPositionCount(),n}_push(e){this._history.push({move:e,kings:{b:this._kings.b,w:this._kings.w},turn:this._turn,castling:{b:this._castling.b,w:this._castling.w},epSquare:this._epSquare,halfMoves:this._halfMoves,moveNumber:this._moveNumber})}_movePiece(e,r){this._hash^=this._pieceKey(e),this._board[r]=this._board[e],delete this._board[e],this._hash^=this._pieceKey(r)}_makeMove(e){let r=this._turn,o=tt(r);if(this._push(e),e.flags&R.NULL_MOVE){r===ne&&this._moveNumber++,this._halfMoves++,this._turn=o,this._epSquare=V;return}if(this._hash^=this._epKey(),this._hash^=this._castlingKey(),e.captured&&(this._hash^=this._pieceKey(e.to)),this._movePiece(e.from,e.to),e.flags&R.EP_CAPTURE&&(this._turn===ne?this._clear(e.to-16):this._clear(e.to+16)),e.promotion&&(this._clear(e.to),this._set(e.to,{type:e.promotion,color:r})),this._board[e.to].type===W){if(this._kings[r]=e.to,e.flags&R.KSIDE_CASTLE){let n=e.to-1,s=e.to+1;this._movePiece(s,n)}else if(e.flags&R.QSIDE_CASTLE){let n=e.to+1,s=e.to-2;this._movePiece(s,n)}this._castling[r]=0}if(this._castling[r]){for(let n=0,s=be[r].length;n<s;n++)if(e.from===be[r][n].square&&this._castling[r]&be[r][n].flag){this._castling[r]^=be[r][n].flag;break}}if(this._castling[o]){for(let n=0,s=be[o].length;n<s;n++)if(e.to===be[o][n].square&&this._castling[o]&be[o][n].flag){this._castling[o]^=be[o][n].flag;break}}if(this._hash^=this._castlingKey(),e.flags&R.BIG_PAWN){let n;r===ne?n=e.to-16:n=e.to+16,!(e.to-1&136)&&this._board[e.to-1]?.type===z&&this._board[e.to-1]?.color===o||!(e.to+1&136)&&this._board[e.to+1]?.type===z&&this._board[e.to+1]?.color===o?(this._epSquare=n,this._hash^=this._epKey()):this._epSquare=V}else this._epSquare=V;e.piece===z?this._halfMoves=0:e.flags&(R.CAPTURE|R.EP_CAPTURE)?this._halfMoves=0:this._halfMoves++,r===ne&&this._moveNumber++,this._turn=o,this._hash^=nr}undo(){let e=this._hash,r=this._undoMove();if(r){let o=new Se(this,r);return this._decPositionCount(e),o}return null}_undoMove(){let e=this._history.pop();if(e===void 0)return null;this._hash^=this._epKey(),this._hash^=this._castlingKey();let r=e.move;this._kings=e.kings,this._turn=e.turn,this._castling=e.castling,this._epSquare=e.epSquare,this._halfMoves=e.halfMoves,this._moveNumber=e.moveNumber,this._hash^=this._epKey(),this._hash^=this._castlingKey(),this._hash^=nr;let o=this._turn,n=tt(o);if(r.flags&R.NULL_MOVE)return r;if(this._movePiece(r.to,r.from),r.piece&&(this._clear(r.from),this._set(r.from,{type:r.piece,color:o})),r.captured)if(r.flags&R.EP_CAPTURE){let s;o===ne?s=r.to-16:s=r.to+16,this._set(s,{type:z,color:n})}else this._set(r.to,{type:r.captured,color:n});if(r.flags&(R.KSIDE_CASTLE|R.QSIDE_CASTLE)){let s,i;r.flags&R.KSIDE_CASTLE?(s=r.to+1,i=r.to-1):(s=r.to-2,i=r.to+1),this._movePiece(i,s)}return r}pgn({newline:e=`
`,maxWidth:r=0}={}){let o=[],n=!1;for(let a in this._header)this._header[a]&&o.push(`[${a} "${this._header[a]}"]`+e),n=!0;n&&this._history.length&&o.push(e);let s=a=>{let g=this._comments[this.fen()];if(typeof g<"u"){let y=a.length>0?" ":"";a=`${a}${y}{${g}}`}return a},i=[];for(;this._history.length>0;)i.push(this._undoMove());let c=[],l="";for(i.length===0&&c.push(s(""));i.length>0;){l=s(l);let a=i.pop();if(!a)break;if(!this._history.length&&a.color==="b"){let g=`${this._moveNumber}. ...`;l=l?`${l} ${g}`:g}else a.color==="w"&&(l.length&&c.push(l),l=this._moveNumber+".");l=l+" "+this._moveToSan(a,this._moves({legal:!0})),this._makeMove(a)}if(l.length&&c.push(s(l)),c.push(this._header.Result||"*"),r===0)return o.join("")+c.join(" ");let d=function(){return o.length>0&&o[o.length-1]===" "?(o.pop(),!0):!1},m=function(a,g){for(let y of g.split(" "))if(y){if(a+y.length>r){for(;d();)a--;o.push(e),a=0}o.push(y),a+=y.length,o.push(" "),a++}return d()&&a--,a},b=0;for(let a=0;a<c.length;a++){if(b+c[a].length>r&&c[a].includes("{")){b=m(b,c[a]);continue}b+c[a].length>r&&a!==0?(o[o.length-1]===" "&&o.pop(),o.push(e),b=0):a!==0&&(o.push(" "),b++),o.push(c[a]),b+=c[a].length}return o.join("")}header(...e){for(let r=0;r<e.length;r+=2)typeof e[r]=="string"&&typeof e[r+1]=="string"&&(this._header[e[r]]=e[r+1]);return this._header}setHeader(e,r){return this._header[e]=r??Et[e]??null,this.getHeaders()}removeHeader(e){return e in this._header?(this._header[e]=Et[e]||null,!0):!1}getHeaders(){let e={};for(let[r,o]of Object.entries(this._header))o!==null&&(e[r]=o);return e}loadPgn(e,{strict:r=!1,newlineChar:o=`\r?
`}={}){o!==`\r?
`&&(e=e.replace(new RegExp(o,"g"),`
`));let n=qs(e);this.reset();let s=n.headers,i="";for(let d in s)d.toLowerCase()==="fen"&&(i=s[d]),this.header(d,s[d]);if(!r)i&&this.load(i,{preserveHeaders:!0});else if(s.SetUp==="1"){if(!("FEN"in s))throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");this.load(s.FEN,{preserveHeaders:!0})}let c=n.root;for(;c;){if(c.move){let d=this._moveFromSan(c.move,r);if(d==null)throw new Error(`Invalid move in PGN: ${c.move}`);this._makeMove(d),this._incPositionCount()}c.comment!==void 0&&(this._comments[this.fen()]=c.comment),c=c.variations[0]}let l=n.result;l&&Object.keys(this._header).length&&this._header.Result!==l&&this.setHeader("Result",l)}_moveToSan(e,r){let o="";if(e.flags&R.KSIDE_CASTLE)o="O-O";else if(e.flags&R.QSIDE_CASTLE)o="O-O-O";else{if(e.flags&R.NULL_MOVE)return ir;if(e.piece!==z){let n=ci(e,r);o+=e.piece.toUpperCase()+n}e.flags&(R.CAPTURE|R.EP_CAPTURE)&&(e.piece===z&&(o+=q(e.from)[0]),o+="x"),o+=q(e.to),e.promotion&&(o+="="+e.promotion.toUpperCase())}return this._makeMove(e),this.isCheck()&&(this.isCheckmate()?o+="#":o+="+"),this._undoMove(),o}_moveFromSan(e,r=!1){let o=ar(e);if(r||(o==="0-0"?o="O-O":o==="0-0-0"&&(o="O-O-O")),o==ir)return{color:this._turn,from:0,to:0,piece:"k",flags:R.NULL_MOVE};let n=So(o),s=this._moves({legal:!0,piece:n});for(let a=0,g=s.length;a<g;a++)if(o===ar(this._moveToSan(s[a],s)))return s[a];if(r)return null;let i,c,l,d,m,b=!1;if(c=o.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/),c?(i=c[1],l=c[2],d=c[3],m=c[4],l.length==1&&(b=!0)):(c=o.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/),c&&(i=c[1],l=c[2],d=c[3],m=c[4],l.length==1&&(b=!0))),n=So(o),s=this._moves({legal:!0,piece:i||n}),!d)return null;for(let a=0,g=s.length;a<g;a++)if(l){if((!i||i.toLowerCase()==s[a].piece)&&P[l]==s[a].from&&P[d]==s[a].to&&(!m||m.toLowerCase()==s[a].promotion))return s[a];if(b){let y=q(s[a].from);if((!i||i.toLowerCase()==s[a].piece)&&P[d]==s[a].to&&(l==y[0]||l==y[1])&&(!m||m.toLowerCase()==s[a].promotion))return s[a]}}else if(o===ar(this._moveToSan(s[a],s)).replace("x",""))return s[a];return null}ascii(){let e=`   +------------------------+
`;for(let r=P.a8;r<=P.h1;r++){if(ot(r)===0&&(e+=" "+"87654321"[ke(r)]+" |"),this._board[r]){let o=this._board[r].type,s=this._board[r].color===Q?o.toUpperCase():o.toLowerCase();e+=" "+s+" "}else e+=" . ";r+1&136&&(e+=`|
`,r+=8)}return e+=`   +------------------------+
`,e+="     a  b  c  d  e  f  g  h",e}perft(e){let r=this._moves({legal:!1}),o=0,n=this._turn;for(let s=0,i=r.length;s<i;s++)this._makeMove(r[s]),this._isKingAttacked(n)||(e-1>0?o+=this.perft(e-1):o++),this._undoMove();return o}setTurn(e){return this._turn==e?!1:(this.move("--"),!0)}turn(){return this._turn}board(){let e=[],r=[];for(let o=P.a8;o<=P.h1;o++)this._board[o]==null?r.push(null):r.push({square:q(o),type:this._board[o].type,color:this._board[o].color}),o+1&136&&(e.push(r),r=[],o+=8);return e}squareColor(e){if(e in P){let r=P[e];return(ke(r)+ot(r))%2===0?"light":"dark"}return null}history({verbose:e=!1}={}){let r=[],o=[];for(;this._history.length>0;)r.push(this._undoMove());for(;;){let n=r.pop();if(!n)break;e?o.push(new Se(this,n)):o.push(this._moveToSan(n,this._moves())),this._makeMove(n)}return o}_getPositionCount(e){return this._positionCount.get(e)??0}_incPositionCount(){this._positionCount.set(this._hash,(this._positionCount.get(this._hash)??0)+1)}_decPositionCount(e){let r=this._positionCount.get(e)??0;r===1?this._positionCount.delete(e):this._positionCount.set(e,r-1)}_pruneComments(){let e=[],r={},o=n=>{n in this._comments&&(r[n]=this._comments[n])};for(;this._history.length>0;)e.push(this._undoMove());for(o(this.fen());;){let n=e.pop();if(!n)break;this._makeMove(n),o(this.fen())}this._comments=r}getComment(){return this._comments[this.fen()]}setComment(e){this._comments[this.fen()]=e.replace("{","[").replace("}","]")}deleteComment(){return this.removeComment()}removeComment(){let e=this._comments[this.fen()];return delete this._comments[this.fen()],e}getComments(){return this._pruneComments(),Object.keys(this._comments).map(e=>({fen:e,comment:this._comments[e]}))}deleteComments(){return this.removeComments()}removeComments(){return this._pruneComments(),Object.keys(this._comments).map(e=>{let r=this._comments[e];return delete this._comments[e],{fen:e,comment:r}})}setCastlingRights(e,r){for(let n of[W,pe])r[n]!==void 0&&(r[n]?this._castling[e]|=xt[n]:this._castling[e]&=~xt[n]);this._updateCastlingRights();let o=this.getCastlingRights(e);return(r[W]===void 0||r[W]===o[W])&&(r[pe]===void 0||r[pe]===o[pe])}getCastlingRights(e){return{[W]:(this._castling[e]&xt[W])!==0,[pe]:(this._castling[e]&xt[pe])!==0}}moveNumber(){return this._moveNumber}};X.BISHOP=rt;X.BLACK=ne;X.Chess=cr;X.DEFAULT_POSITION=kt;X.KING=W;X.KNIGHT=At;X.Move=Se;X.PAWN=z;X.QUEEN=pe;X.ROOK=Ke;X.SEVEN_TAG_ROSTER=Et;X.SQUARES=Qs;X.WHITE=Q;X.validateFen=Eo;X.xoroshiro128=ko});import{randomUUID as It}from"node:crypto";var ts=36e5,ze=t=>Math.floor((t+198e5)/ts),Ee=t=>Math.floor(ze(t)/24),$r=["Harassment","Spam","Unsafe behaviour","Cheating"],Pr=t=>typeof t=="string"&&/^[a-f0-9-]{36}$/.test(t);function Fe(t,e,r=1){t[e]=(t[e]||0)+r}function rs(t){if(t.onStage)return"AB2 stage";if(!t.state)return"";let[e,,r]=t.state.pos;return e>630&&e<780&&r>360&&r<530?"Hostel & track":e>187&&e<350&&r>320&&r<435?"Girls\u2019 hostels":e>354&&e<471&&r>395&&r<440?"Football ground":e>357&&e<470&&r>=440&&r<510?"AB2":e>30&&e<156&&r>60&&r<175?"AB1":"Other areas"}function Rr(t=Date.now){let e=t(),r=new Map,o=new Map,n=new Map,s=new Map,i=[],c={},l={},d={},m={},b={},a=0,g=0,y=0,_=0,w=0,x=0,N=0,S=0,M=0,D=0;function I(k,$,K){if(!k.has($)){k.set($,{slot:$,visits:0,joins:0,peak:0,players:0});for(let L of k.keys())L<=$-K&&k.delete(L)}return k.get($)}function j(k,$){for(let K of[I(n,ze(k),24),I(s,Ee(k),30)])$&&K[$]++,K.peak=Math.max(K.peak,o.size)}function A(k,$,K=!1){let L=r.get(k);return L||(r.size>=5e4&&r.delete(r.keys().next().value),L={day:-1,hour:-1},r.set(k,L)),L.seen?K&&!L.returned&&Ee($)>L.first&&(w++,L.returned=!0):(L.seen=!0,_++),L.first??=Ee($),L}function F(k,$){let K=A(k.browser,$);K.day!==Ee($)&&(K.day=Ee($),I(s,K.day,30).players++),K.hour!==ze($)&&(K.hour=ze($),I(n,K.hour,24).players++)}function U(k){if(!k||!Pr(k.id))return!1;let $=t();if(k.kind==="visit"&&["Reddit","Direct","Other","Invite"].includes(k.source)&&["Mobile","Desktop"].includes(k.device)){let K=A(k.id,$,!0);if($-(K.visit??-1/0)<5e3)return!0;K.visit=$,K.source=k.source,j($,"visits"),Fe(m,k.source),Fe(b,k.device)}else if(k.kind==="solo")M++;else if(["Startup","Runtime","Connection"].includes(k.kind))Fe(c,k.kind);else return!1;return!0}function te(k,$){let K=t();k.browser=Pr($)?$:It(),k.ticket=It(),k.joined=K,o.set(k.ticket,k),x++,a=Math.max(a,o.size),A(k.browser,K,!0),j(K,"joins"),F(k,K),r.get(k.browser)?.source==="Reddit"&&D++}function T(k){o.delete(k.ticket)&&(g++,y+=t()-k.joined)}let Z=e;function re(k){let $=t();if(k>200&&N++,S=Math.max(S,Math.round(k-75)),!($-Z<1e4)){Z=$,j($);for(let K of o.values()){F(K,$);let L=rs(K);L&&Fe(l,L)}}}function oe(k,$,K){!$||k===$||!Number.isInteger(K)||!$r[K]||i.some(L=>L.from===k.ticket&&L.ticket===$.ticket)||(i.unshift({id:It(),from:k.ticket,ticket:$.ticket,at:t(),campus:k.number,name:$.name,reason:$r[K]}),i.length>100&&i.pop())}function H(k,$,K){let L=i.find(se=>se.id===k);if(!L||L.result||!["kick","dismiss"].includes($))return!1;if($==="kick"){let se=o.get(L.ticket);if(!se||!K(se.number,se.id))return!1}return L.result=$==="kick"?"Removed":"Dismissed",!0}function ae(){let k=t();j(k);for(let K of o.values())F(K,k);let $=(K,L,se)=>Array.from({length:se},(at,ct)=>K.get(L+ct-se+1)||{slot:L+ct-se+1,visits:0,joins:0,players:0,peak:0});return{since:e,now:k,online:o.size,peak:a,total:_,returning:w,joins:x,redditJoins:D,solo:M,finished:g,avg:g?Math.round(y/g/1e3):0,sources:m,devices:b,areas:l,activities:d,errors:c,missed:N,maxLag:S,heap:Math.round(process.memoryUsage().heapUsed/1048576),hours:$(n,ze(k),24),days:$(s,Ee(k),30),reports:i.map(({from:K,ticket:L,...se})=>({...se,connected:o.has(L)}))}}return{event:U,join:te,leave:T,tick:re,report:oe,moderate:H,snapshot:ae,activity:k=>Fe(d,k)}}import{randomUUID as co}from"node:crypto";var ht=new TextEncoder,pt=new TextDecoder,dt=new TextDecoder("utf-8",{fatal:!0}),ki=2**32;function Kr(...t){let e=t.reduce((n,{length:s})=>n+s,0),r=new Uint8Array(e),o=0;for(let n of t)r.set(n,o),o+=n.length;return r}var os=/[^\x00-\x7f]/;function Ce(t){if(typeof t=="string"&&t.length>=128){if(os.test(t))throw new TypeError("non-ASCII string encountered in encode()");return ht.encode(t)}let e=new Uint8Array(t.length);for(let r=0;r<t.length;r++){let o=t.charCodeAt(r);if(o>127)throw new TypeError("non-ASCII string encountered in encode()");e[r]=o}return e}function Lr(t,e=!1){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(t,{alphabet:e?"base64url":"base64"});if(e){if(t.includes("+")||t.includes("/"))throw new TypeError("Invalid base64url");t=t.replace(/-/g,"+").replace(/_/g,"/")}let r=atob(t),o=new Uint8Array(r.length);for(let n=0;n<r.length;n++)o[n]=r.charCodeAt(n);return o}var Y=class extends Error{static code="ERR_JOSE_GENERIC";code="ERR_JOSE_GENERIC";constructor(e,r){super(e,r),this.name=this.constructor.name,Error.captureStackTrace?.(this,this.constructor)}},ue=class extends Y{static code="ERR_JWT_CLAIM_VALIDATION_FAILED";code="ERR_JWT_CLAIM_VALIDATION_FAILED";claim;reason;payload;constructor(e,r,o="unspecified",n="unspecified"){super(e,{cause:{claim:o,reason:n,payload:r}}),this.claim=o,this.reason=n,this.payload=r}},We=class extends Y{static code="ERR_JWT_EXPIRED";code="ERR_JWT_EXPIRED";claim;reason;payload;constructor(e,r,o="unspecified",n="unspecified"){super(e,{cause:{claim:o,reason:n,payload:r}}),this.claim=o,this.reason=n,this.payload=r}},mt=class extends Y{static code="ERR_JOSE_ALG_NOT_ALLOWED";code="ERR_JOSE_ALG_NOT_ALLOWED"},fe=class extends Y{static code="ERR_JOSE_NOT_SUPPORTED";code="ERR_JOSE_NOT_SUPPORTED"};var G=class extends Y{static code="ERR_JWS_INVALID";code="ERR_JWS_INVALID"},we=class extends Y{static code="ERR_JWT_INVALID";code="ERR_JWT_INVALID"};var Te=class extends Y{static code="ERR_JWKS_INVALID";code="ERR_JWKS_INVALID"},Me=class extends Y{static code="ERR_JWKS_NO_MATCHING_KEY";code="ERR_JWKS_NO_MATCHING_KEY";constructor(e="no applicable key found in the JSON Web Key Set",r){super(e,r)}},gt=class extends Y{[Symbol.asyncIterator]=async function*(){};static code="ERR_JWKS_MULTIPLE_MATCHING_KEYS";code="ERR_JWKS_MULTIPLE_MATCHING_KEYS";constructor(e="multiple matching keys found in the JSON Web Key Set",r){super(e,r)}},Be=class extends Y{static code="ERR_JWKS_TIMEOUT";code="ERR_JWKS_TIMEOUT";constructor(e="request timed out",r){super(e,r)}},qe=class extends Y{static code="ERR_JWS_SIGNATURE_VERIFICATION_FAILED";code="ERR_JWS_SIGNATURE_VERIFICATION_FAILED";constructor(e="signature verification failed",r){super(e,r)}};var ns="The input to be decoded is not correctly encoded.";function He(t){try{return Lr(typeof t=="string"?t:pt.decode(t),!0)}catch(e){throw new TypeError(ns,{cause:e})}}function de(t){if(typeof t!="object"||t===null||Object.prototype.toString.call(t)!=="[object Object]")return!1;let e=Object.getPrototypeOf(t);return e===null||Object.getPrototypeOf(e)===null}function yt(t){return de(t)&&Array.isArray(t.keys)&&Array.from(t.keys).every(de)}function Dr(...t){let e=new Set;for(let r of t)if(r)for(let o of Object.keys(r)){if(e.has(o))return!1;e.add(o)}return!0}function Ot(t,e,r){try{return He(t)}catch(o){throw new r(`Failed to base64url decode the ${e}`,{cause:o})}}function jr(t,e,r){try{return Ce(t)}catch(o){throw new r(`The ${e} is not a valid base64url string`,{cause:o})}}function Jr(t,e,r){let o;try{o=JSON.parse(dt.decode(He(t)))}catch(n){throw new e(r,{cause:n})}if(!de(o))throw new e(r);return o}var Ur={__proto__:null,b64:!0};function Fr(t,e){if(e!==void 0&&(!Array.isArray(e)||e.some(r=>typeof r!="string")))throw new TypeError(`"${t}" option must be an array of strings`);return e===void 0?void 0:new Set(e)}function zr(t,e,r,o,n){if(n.crit!==void 0&&o?.crit===void 0)throw new t('"crit" (Critical) Header Parameter MUST be integrity protected');if(!o||o.crit===void 0)return[];if(!Array.isArray(o.crit)||o.crit.length===0||o.crit.some(i=>typeof i!="string"||i.length===0))throw new t('"crit" (Critical) Header Parameter MUST be an array of non-empty strings when present');let s=r===void 0?e:{__proto__:null,...r,...e};for(let i of o.crit){if(!(i in s))throw new fe(`Extension Header Parameter "${i}" is not recognized`);if(!Object.hasOwn(n,i)||n[i]===void 0)throw new t(`Extension Header Parameter "${i}" is missing`);if(s[i]&&(!Object.hasOwn(o,i)||o[i]===void 0))throw new t(`Extension Header Parameter "${i}" MUST be integrity protected`)}return o.crit}function Wr(t,e){if(e.includes("b64")){let r=t.b64;if(typeof r!="boolean")throw new G('The "b64" (base64url-encode payload) Header Parameter must be a boolean');return r}return!0}var ss=t=>t[Symbol.toStringTag],is=(t,e,r)=>{let{alg:o}=t;if(e.use!==void 0){let n=r==="sign"||r==="verify"?"sig":"enc";if(e.use!==n)throw new TypeError(`Invalid key for this operation, its "use" must be "${n}" when present`)}if(e.kty==="AKP"&&e.alg===void 0)throw new TypeError('missing "alg" (Algorithm) Parameter value');if(e.alg!==void 0&&e.alg!==o)throw new TypeError(`Invalid key for this operation, its "alg" must be "${o}" when present`);if(Array.isArray(e.key_ops)){let n=r==="encrypt"||r==="decrypt"?t.ops?.[r==="encrypt"?0:1]:r;if(n&&!e.key_ops.includes(n))throw new TypeError(`Invalid key for this operation, its "key_ops" must include "${n}" when present`)}};async function qr(t,e,r){let{alg:o,secret:n}=t,s=r==="decrypt"||r==="sign";if(n&&e instanceof Uint8Array)return e;let i,c;if(de(e)){if(i=ps(e),typeof i.kty!="string")throw Br(o,e,n);if(!(n?i.kty==="oct"&&typeof i.k=="string":i.kty!=="oct"&&(s?i.kty==="AKP"&&typeof i.priv=="string"||typeof i.d=="string":i.d===void 0&&i.priv===void 0)))throw new TypeError(n?'JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present':`JSON Web Key for this operation must be a ${s?"private":"public"} JWK`);if(is(t,i,r),i.kty==="oct")return He(i.k);if(!Object.isFrozen(e)){let{key_ops:m}=e;Array.isArray(m)&&Object.freeze(m),Object.freeze(e)}}else{if(!ls(e))throw Br(o,e,n);let m=n?"secret":s?"private":"public";if(e.type!==m&&(n||["secret","public","private"].includes(e.type)))throw new TypeError(`${ss(e)} instances must be of type "${m}" for the ${o} algorithm`);if(Hr(e))return e;if(c=e,c.type==="secret")return c.export()}Nt||=new WeakMap;let l=e,d=Nt.get(l);if(d?.[o])return d[o];if(d||Nt.set(l,d={}),c&&typeof c.toCryptoKey=="function"){let m=c.type==="public",b=as[c.asymmetricKeyDetails?.namedCurve],a=t.resolve?.({crv:b,asymmetricKeyType:c.asymmetricKeyType})??t.subtle;return d[o]=c.toCryptoKey(a,m,t.usages[m?0:1])}return i??=c.export({format:"jwk"}),i.alg=o,d[o]=await Pt(t,i)}var Nt,as={__proto__:null,prime256v1:"P-256",secp384r1:"P-384",secp521r1:"P-521"};var Hr=t=>{if(t?.[Symbol.toStringTag]==="CryptoKey")return!0;try{return t instanceof CryptoKey}catch{return!1}},cs=t=>t?.[Symbol.toStringTag]==="KeyObject",ls=t=>Hr(t)||cs(t);function fs(t,e,...r){if(r.length>2){let o=r.pop();t+=`one of type ${r.join(", ")}, or ${o}.`}else r.length===2?t+=`one of type ${r[0]} or ${r[1]}.`:t+=`of type ${r[0]}.`;return e==null?t+=` Received ${e}`:typeof e=="function"&&e.name?t+=` Received function ${e.name}`:typeof e=="object"&&e!=null&&e.constructor?.name&&(t+=` Received an instance of ${e.constructor.name}`),t}function Br(t,e,r){let o=["CryptoKey","KeyObject","JSON Web Key"];return r&&o.push("Uint8Array"),new TypeError(fs(`Key for the ${t} algorithm must be `,e,...o))}var bt=(t,e="algorithm.name")=>new TypeError(`CryptoKey does not support this operation, its ${e} must be ${t}`);function us(t,e){if(e&&!t.usages.includes(e))throw new TypeError(`CryptoKey does not support this operation, its usages must include ${e}.`)}function Gr(t,e){let{modulusLength:r}=e.algorithm;if(typeof r!="number"||r<2048)throw new TypeError(`${t} requires key modulusLength to be 2048 bits or larger`)}function hs(t,e,r){let o=t.algorithm;if(o.name!==e.name)throw bt(e.name);if(e.hash&&o.hash?.name!==e.hash)throw bt(e.hash,"algorithm.hash");if(e.namedCurve&&o.namedCurve!==e.namedCurve)throw bt(e.namedCurve,"algorithm.namedCurve");if(e.length!==void 0&&o.length!==e.length)throw bt(e.length,"algorithm.length");us(t,r)}function $t(t){return{__proto__:null,...t}}function ps(t){let e=$t(t);if(e.ext!==void 0&&typeof e.ext!="boolean")throw new TypeError('"ext" (Extractable) Parameter must be a boolean');if(e.key_ops!==void 0){let r=e.key_ops,o=Array.isArray(r)?[...r]:void 0;if(!o||o.some(n=>typeof n!="string")||new Set(o).size!==o.length)throw new TypeError('"key_ops" (Key Operations) Parameter must be an array of unique strings');e.key_ops=o}return e}async function Pt(t,e,r){if(!t.kty.includes(e.kty))throw new fe('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');let o=t.resolve?.({kty:e.kty,crv:e.crv})??t.subtle,n=!!(e.d||e.priv),s={...e,ext:r??e.ext};return s.kty!=="AKP"&&delete s.alg,delete s.use,crypto.subtle.importKey("jwk",s,o,s.ext??!n,e.key_ops??t.usages[n?1:0])}async function Vr(t,e,r,o=!1){return t instanceof Uint8Array&&(t=await crypto.subtle.importKey("raw",t,e,o,[r])),hs(t,e,r),t}function Qr(t){let e={__proto__:null};for(let r in t)e[r]={...t[r],alg:r};return e}var Ge=[["verify"],["sign"]];function Rt(t){let e={name:"HMAC",hash:`SHA-${t}`};return{kty:["oct"],secret:!0,subtle:e,signing:e,usages:Ge}}function Ie(t,e){let r={name:e?"RSA-PSS":"RSASSA-PKCS1-v1_5",hash:`SHA-${t}`};return{kty:["RSA"],subtle:r,signing:e?{...r,saltLength:e}:r,usages:Ge,minRsaBits:2048}}function Kt(t,e){return{kty:["EC"],crv:t,rawKeyFormats:["raw"],subtle:{name:"ECDSA",namedCurve:t},signing:{name:"ECDSA",hash:`SHA-${e}`},usages:Ge}}function Yr(){let t={name:"Ed25519"};return{kty:["OKP"],crv:"Ed25519",rawKeyFormats:["raw"],subtle:t,signing:t,usages:Ge}}function Lt(t){let e={name:`ML-DSA-${t}`};return{kty:["AKP"],rawKeyFormats:["raw-public","raw-seed"],subtle:e,signing:e,usages:Ge}}var Dt=Qr({HS256:Rt(256),HS384:Rt(384),HS512:Rt(512),RS256:Ie(256),RS384:Ie(384),RS512:Ie(512),PS256:Ie(256,32),PS384:Ie(384,48),PS512:Ie(512,64),ES256:Kt("P-256",256),ES384:Kt("P-384",384),ES512:Kt("P-521",512),EdDSA:Yr(),Ed25519:Yr(),"ML-DSA-44":Lt(44),"ML-DSA-65":Lt(65),"ML-DSA-87":Lt(87)});function Xr(t){let e=typeof t=="string"?Dt[t]:void 0;if(!e)throw new fe(`alg ${t} is not supported either by JOSE or your javascript runtime`);return e}function Zr(t){return[t&&Fr("algorithms",t.algorithms),t?.crit]}function ds(t){return t===void 0?{}:Jr(t,G,"JWS Protected Header is invalid")}function ms(t){try{return Ce(t)}catch(e){throw new G("JWS Compact Serialization payload must use only ASCII characters",{cause:e})}}async function gs(t,e,r,o,n){let{protected:s,header:i,payload:c}=t,l=n??ds(s);if(!Dr(l,i))throw new G("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");let d={...l,...i},m=Wr(l,zr(G,Ur,e[1],l,d)),{alg:b}=d;if(typeof b!="string"||!b)throw new G('JWS "alg" (Algorithm) Header Parameter missing or invalid');if(e[0]&&!e[0].has(b))throw new mt('"alg" (Algorithm) Header Parameter value not allowed');if(m){if(typeof c!="string")throw new G("JWS Payload must be a string")}else if(typeof c!="string"&&!(c instanceof Uint8Array))throw new G("JWS Payload must be a string or an Uint8Array instance");let a=m||typeof c!="string"?c:o(c),g=!1;typeof r=="function"&&(r=await r(structuredClone(l),structuredClone(t)),g=!0);let y=Xr(b),_=Kr(s!==void 0?Ce(s):new Uint8Array,Ce("."),typeof a=="string"?e[2]??=jr(a,"payload",G):a),w=Ot(t.signature,"signature",G),x=await qr(y,r,"verify"),N=await Vr(x,y.subtle,"verify");y.minRsaBits&&Gr(y.alg,N);let S=!1;try{S=await crypto.subtle.verify(y.signing,N,w,_)}catch(D){throw new qe(void 0,{cause:D})}if(!S)throw new qe;let M={payload:typeof a=="string"?Ot(a,"payload",G):a};return s!==void 0&&(M.protectedHeader=l),i!==void 0&&(M.unprotectedHeader=i),g?[{...M,key:x},m]:[M,m]}async function eo(t,e,r){if(t instanceof Uint8Array&&(t=pt.decode(t)),typeof t!="string")throw new G("Compact JWS must be a string or Uint8Array");let{0:o,1:n,2:s,length:i}=t.split(".");if(i!==3)throw new G("Invalid Compact JWS");return gs({payload:n,protected:o,signature:s},e,r,ms)}var ys=t=>Math.floor(t.getTime()/1e3),bs={s:1,m:60,h:3600,d:86400,w:604800,y:31557600},vs=/^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i,Oe="check_failed";function jt(){throw new TypeError("Invalid time period format")}function to(t){typeof t!="string"&&jt();let e=vs.exec(t);(!e||e[4]&&e[1])&&jt();let r=parseFloat(e[2]),o=Math.round(r*bs[e[3][0].toLowerCase()]);return Number.isFinite(o)||jt(),e[1]==="-"||e[4]?.toLowerCase()==="ago"?-o:o}function Jt(t,e){if(!Number.isFinite(e))throw new TypeError(`Invalid ${t} input`);return e}var ro=t=>{let e=t.toLowerCase();return t.includes("/")?e:`application/${e}`},_s=(t,e)=>{if(typeof e=="string")e=[e];else if(!Array.isArray(e))return!1;return typeof t=="string"?e.includes(t):Array.isArray(t)?e.some(r=>typeof r=="string"&&t.includes(r)):!1};function Ut(t,e,r=!1){let o=t[e];if(!(o===void 0&&!r)){if(typeof o!="number")throw new ue(`"${e}" claim must be a number`,t,e,"invalid");return o}}function Ft(t,e){throw new ue(`unexpected "${e}" claim value`,t,e,Oe)}function oo(t,e,r={}){let o;try{o=JSON.parse(dt.decode(e))}catch(N){throw new we("JWT Claims Set must be a top-level JSON object",{cause:N})}if(!de(o))throw new we("JWT Claims Set must be a top-level JSON object");let{typ:n}=r;if(n!==void 0&&(typeof t.typ!="string"||ro(t.typ)!==ro(n)))throw new ue('unexpected "typ" JWT header value',o,"typ",Oe);let{requiredClaims:s=[],issuer:i,subject:c,audience:l,maxTokenAge:d}=r,m=[...s];d!==void 0&&m.push("iat"),l!==void 0&&m.push("aud"),c!==void 0&&m.push("sub"),i!==void 0&&m.push("iss");for(let N of new Set(m.reverse()))if(!Object.hasOwn(o,N))throw new ue(`missing required "${N}" claim`,o,N,"missing");i!==void 0&&!(Array.isArray(i)?i:[i]).includes(o.iss)&&Ft(o,"iss"),c!==void 0&&o.sub!==c&&Ft(o,"sub"),l!==void 0&&!_s(o.aud,l)&&Ft(o,"aud");let{clockTolerance:b}=r,a=0;if(typeof b=="string")a=to(b);else if(b!==void 0){if(typeof b!="number")throw new TypeError("Invalid clockTolerance option type");a=b}if(Jt("clockTolerance option",a),a<0)throw new TypeError("Invalid clockTolerance option input");let{currentDate:g}=r,y=Jt("currentDate option",ys(g===void 0?new Date:g)),_=Ut(o,"iat",d!==void 0),w=Ut(o,"nbf");if(w!==void 0&&w>y+a)throw new ue('"nbf" claim timestamp check failed',o,"nbf",Oe);let x=Ut(o,"exp");if(x!==void 0&&x<=y-a)throw new We('"exp" claim timestamp check failed',o,"exp",Oe);if(d!==void 0){let N=y-_,S=Jt("maxTokenAge option",typeof d=="number"?d:to(d));if(S<0)throw new TypeError("Invalid maxTokenAge option input");if(N-a>S)throw new We('"iat" claim timestamp check failed (too far in the past)',o,"iat",Oe);if(N<-a)throw new ue('"iat" claim timestamp check failed (it should be in the past)',o,"iat",Oe)}return o}async function zt(t,e,r){let[o,n]=await eo(t,Zr(r),e);if(!n)throw new we("JWTs MUST NOT use unencoded payload");let s=oo(o.protectedHeader,o.payload,r);return{...o,payload:s}}function ws(t,e,r,o){let{kty:n,key_ops:s,ext:i,kid:c,alg:l,use:d,crv:m}=t;return(i===void 0||typeof i=="boolean")&&(s===void 0||Array.isArray(s)&&s.every((b,a)=>typeof b=="string"&&s.indexOf(b)===a)&&s.includes("verify"))&&e.kty.includes(n)&&(o===void 0||typeof o=="string"&&o===c)&&(l===void 0?n!=="AKP":r===l)&&(d===void 0||d==="sig")&&(!e.crv||m===e.crv)}async function no(t,e,r){let o=t.get(e)||t.set(e,{}).get(e),{alg:n}=r;if(o[n]===void 0){let s=Pt(r,e,!0).then(i=>{if(i.type!=="public")throw new Te("JSON Web Key Set members must be public keys");return o[n]=i,i}).catch(i=>{throw o[n]===s&&delete o[n],i});o[n]=s}return o[n]}function Wt(t){let e;try{e=structuredClone(t)}catch(n){throw new Te("JSON Web Key Set malformed",{cause:n})}if(!yt(e))throw new Te("JSON Web Key Set malformed");let r=e.keys.map(n=>{let s=$t(n);return Array.isArray(s.key_ops)&&(s.key_ops=[...s.key_ops]),s}),o=new WeakMap;return Object.defineProperty(async(n,s)=>{let{alg:i,kid:c}={...n,...s?.header},l=typeof i=="string"?Dt[i]:void 0;if(!l||l.secret)throw new fe('Unsupported "alg" value for a JSON Web Key Set');let d=e.keys.filter((a,g)=>ws(r[g],l,i,c)),{0:m,length:b}=d;if(!b)throw new Me;if(b!==1){let a=new gt;throw a[Symbol.asyncIterator]=async function*(){for(let g of d)try{yield await no(o,g,l)}catch{}},a}return no(o,m,l)},"jwks",{value:()=>structuredClone(e)})}function xs(){return typeof WebSocketPair<"u"||typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"||typeof EdgeRuntime<"u"&&EdgeRuntime==="vercel"}var Bt;(typeof navigator>"u"||!navigator.userAgent?.startsWith?.("Mozilla/5.0 "))&&(Bt="jose/v6.3.1");var io=Symbol();async function Ss(t,e,r,o=fetch){let n=await o(t,{method:"GET",signal:r,redirect:"manual",headers:e}).catch(s=>{throw s.name==="TimeoutError"?new Be(void 0,{cause:s}):s});if(n.status!==200)throw new Y("Expected 200 OK from the JSON Web Key Set HTTP response");try{return await n.json()}catch(s){throw r.aborted?new Be(void 0,{cause:s}):new Y("Failed to parse the JSON Web Key Set HTTP response as JSON",{cause:s})}}var ao=Symbol();function Ve(t,e){return Number.isFinite(t)&&Date.now()<t+e}function so(t,e,r){if(Number.isNaN(t))throw new TypeError(`"${r}" option must not be NaN`);if(typeof t=="number"&&t<0)throw new TypeError(`"${r}" option must not be negative`);return typeof t=="number"?t:e}function qt(t,e){if(!(t instanceof URL))throw new TypeError("url must be an instance of URL");let r=new URL(t.href).href,o=e??{},n=o.timeoutDuration;if(typeof n=="number"&&(!Number.isInteger(n)||n<0))throw new TypeError('"timeoutDuration" option must be a non-negative integer');let s=typeof n=="number"?n:5e3,i=so(o.cooldownDuration,3e4,"cooldownDuration"),c=so(o.cacheMaxAge,6e5,"cacheMaxAge"),l=new Headers(o.headers);Bt&&!l.has("User-Agent")&&l.set("User-Agent",Bt),l.has("accept")||l.set("accept","application/json, application/jwk-set+json");let d=o[io],m=o[ao],b,a,g=0,y=0,_;if(m&&typeof m=="object"){let{uat:x,jwks:N}=m;Ve(x,c)&&yt(N)&&(b=x,_=Wt(N))}let w=async()=>{if(a&&xs()&&(a=void 0),!a){let x=++g,N=a=Ss(r,l,AbortSignal.timeout(s),d).then(S=>{let M=Wt(S);if(x<=y)return;_=M;let D=Date.now();m&&(m.uat=D,m.jwks=S),b=D,y=x}).finally(()=>{a===N&&(a=void 0)})}await a};return Object.defineProperties(async(x,N)=>{(!_||!Ve(b,c))&&await w();try{return await _(x,N)}catch(S){if(S instanceof Me&&!Ve(b,i))return await w(),_(x,N);throw S}},{coolingDown:{get:()=>Ve(b,i),enumerable:!0},fresh:{get:()=>Ve(b,c),enumerable:!0},reload:{value:w,enumerable:!0},reloading:{get:()=>!!a,enumerable:!0},jwks:{value:()=>_?.jwks(),enumerable:!0}})}var lo="https://token.actions.githubusercontent.com",ks=qt(new URL(lo+"/.well-known/jwks")),fo="https://vitverse-campus-production.up.railway.app";async function As(t,e){let{payload:r}=await zt(t,ks,{issuer:lo,audience:fo+"/admin/"+e,algorithms:["RS256"],maxTokenAge:"3m"});return r.repository_id==="1520294323"&&r.actor_id==="181438137"&&r.repository_owner_id==="181438137"&&r.event_name==="workflow_dispatch"&&r.ref==="refs/heads/main"&&r.workflow_ref==="Flame7-7/VITVerse/.github/workflows/dashboard.yml@refs/heads/main"&&String(r.run_attempt)==="1"}function uo(t,e,r,o,n=As){let s=new Map,i={"cache-control":"private, no-store","referrer-policy":"no-referrer","x-content-type-options":"nosniff","content-security-policy":"default-src 'none';script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none';form-action 'none'"},c=0,l=0;return async function(m){let b=new URL(m.url).pathname,a=(M,D=200,I={})=>new Response(JSON.stringify(M),{status:D,headers:{...i,"content-type":"application/json",...I}}),g=()=>a(null,403),y=m.headers.get("origin"),_=m.method==="POST",w=Date.now();if(b==="/visit"){if(!_||y!==o||Number(m.headers.get("content-length")||9999)>240||(w>c&&(c=w+1e3,l=0),++l>100))return g();try{return t.event(await m.json())?a(!0):g()}catch{return g()}}if(!_&&m.method!=="GET")return g();if(!_&&(b==="/admin"||b==="/admin/"))return new Response(r,{headers:{...i,"content-type":"text/html; charset=utf-8"}});let x=m.headers.get("cookie")?.match(/(?:^|; *)__Host-vv=([a-f0-9-]+)/)?.[1],N=M=>"__Host-vv="+M+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+(M?43200:0),S=s.get(x);if(_&&b==="/admin/approve"){if(Number(m.headers.get("content-length")||999)>12)return g();let M=await m.text(),D=[...s.values()].find(I=>I.code===M&&!I.approved&&I.until>w);if(!D)return g();try{let I=m.headers.get("authorization");if(!I?.startsWith("Bearer ")||!await n(I.slice(7),M))return g()}catch{return g()}return D.approved=!0,D.until=w+432e5,a(!0)}if(_&&y!==fo)return g();if(b==="/admin/start"&&_){for(let[I,j]of s)j.until<=w&&s.delete(I);if(s.size>=200)return a(null,429);S&&s.delete(x);let M=co(),D=co().replaceAll("-","").slice(0,12).toUpperCase();return s.set(M,{code:D,until:w+6e5}),a({code:D},200,{"set-cookie":N(M)})}if(_&&b==="/admin/logout")return s.delete(x),a(!0,200,{"set-cookie":N("")});if(!S||S.until<w||!S.approved)return g();if(b==="/admin/stats"&&!_)return a(t.snapshot());if(b==="/admin/review"&&_&&Number(m.headers.get("content-length")||999)<140)try{let{id:M,action:D}=await m.json();return t.moderate(M,D,e)?a(!0):a(!1,409)}catch{return g()}return g()}}var ho=`<!doctype html>
<html lang="en">
  <meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>
    VITVerse \xB7 Campus analytics
  </title>
  <style>
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      background: #f1f5f4;
      color: #142836;
      font:
        15px/1.45 system-ui,
        sans-serif;
      font-variant-numeric: tabular-nums;
    }
    header {
      background: #102738;
      color: #fff;
    }
    main,
    header div {
      width: min(1140px, 92%);
      margin: auto;
    }
    header div,
    .row {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
    }
    header div {
      height: 70px;
    }
    header b {
      font-size: 23px;
      font-weight: 1000;
      letter-spacing: -1px;
      font-style: italic;
    }
    header span {
      color: #bcf76d;
    }
    header small {
      color: #c3d0d6;
      border-left: 1px solid #587080;
      padding-left: 15px;
      margin-left: 6px;
    }
    button,
    a,
    select {
      cursor: pointer;
      font: inherit;
      font-weight: 650;
      color: #113446;
      background: #e5f1ee;
      border: 0;
      padding: 10px 15px;
      border-radius: 10px;
      text-decoration: none;
    }
    button:hover,
    a:hover {
      filter: brightness(0.95);
    }
    .go,
    a {
      background: #bcf76d;
    }
    #out {
      margin-left: auto;
      color: white;
      background: #294456;
    }
    h1 {
      font-size: clamp(26px, 4vw, 38px);
      letter-spacing: -1.3px;
      margin: 0;
    }
    h2 {
      font-size: 18px;
      margin: 0 0 12px;
    }
    p,
    small {
      color: #546b76;
    }
    p {
      margin: 6px 0 16px;
    }
    main {
      padding: 30px 0 50px;
    }
    .grow {
      flex: 1;
    }
    .grid {
      display: grid;
      gap: 16px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin: 16px 0;
    }
    section {
      border-radius: 18px;
      padding: 22px;
      background: white;
      border: 1px solid #dce5e5;
    }
    #tiles {
      grid-template-columns: repeat(4, 1fr);
    }
    #tiles section:first-child {
      background: #14374a;
      color: #fff;
    }
    #tiles section:first-child small {
      color: #c4dedf;
    }
    #tiles section:first-child strong {
      color: #bcf76d;
    }
    strong {
      font-size: 32px;
      font-weight: 700;
      display: block;
      letter-spacing: -1px;
    }
    #login {
      max-width: 510px;
      margin: 6vh auto;
      padding: 32px;
    }
    #code {
      font: 700 24px monospace;
      letter-spacing: 2px;
      padding: 18px;
      background: #edf5f5;
      border-radius: 12px;
      margin-bottom: 10px;
      display: block;
      text-align: center;
    }
    #chart {
      display: flex;
      align-items: end;
      height: 190px;
      gap: 5px;
      margin: 28px 0 6px;
      border-bottom: 1px solid #b3c7c7;
      background: repeating-linear-gradient(to top, #eaf1f1 0 1px, transparent 1px 25%);
    }
    #chart button {
      position: relative;
      flex: 1;
      padding: 0;
      border-radius: 5px 5px 0 0;
      background: #138678;
      min-height: 3px;
      min-width: 0;
    }
    #chart button:last-child {
      background: #87bd3c;
    }
    #chart span {
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      font-size: 12px;
    }
    .bar {
      height: 6px;
      background: #e7eeef;
      border-radius: 8px;
      overflow: hidden;
      margin: 5px 0 12px;
    }
    .bar div {
      background: #268b81;
      height: 100%;
    }
    #reports article {
      padding: 12px 0;
      border-top: 1px solid #dce5e5;
      overflow-wrap: anywhere;
    }
    #reports button:last-child {
      color: #a63b2a;
      background: #ffebe2;
    }
    #msg {
      color: #9f3921;
    }
    #wait {
      margin-top: 14px;
    }
    #board .go {
      background: #14374a;
      color: white;
    }
    #login li {
      margin-bottom: 9px;
    }
    #login ol {
      padding-left: 20px;
    }
    select {
      font-size: 14px;
    }
    button:focus-visible,
    a:focus-visible {
      outline: 3px solid #fcab36;
    }
    [hidden] {
      display: none !important;
    }
    @media (max-width: 760px) {
      #tiles {
        grid-template-columns: 1fr 1fr;
      }
      .grid {
        grid-template-columns: 1fr;
        gap: 9px;
      }
      section {
        padding: 14px;
      }
      #chart {
        gap: 2px;
      }
      #chart span,
      header small {
        display: none;
      }
      #login {
        padding: 20px;
      }
      strong {
        font-size: 26px;
      }
      .row h1 {
        min-width: 100%;
      }
    }
  </style>
  <header>
    <div>
      <b>VIT<span>VERSE</span></b
      ><small>Campus analytics</small><button id="out" hidden>Sign out</button>
    </div>
  </header>
  <main>
    <section id="login" hidden>
      <h1>Campus analytics</h1>
      <p>Private dashboard for Flame7-7. Approve this browser with your GitHub account.</p>
      <button class="go" id="start">Get sign-in code</button>
      <div id="pair" hidden>
        <output id="code"></output>
        <div class="row">
          <button id="copy">Copy code</button
          ><a
            target="_blank"
            rel="noopener noreferrer"
            href="https://github.com/Flame7-7/VITVerse/actions/workflows/dashboard.yml"
            >Open GitHub \u2197</a
          >
        </div>
        <ol>
          <li>On GitHub choose <b>Run workflow</b> on <b>main</b>.</li>
          <li>Paste the code above and run the workflow. Only approve a code from your own browser.</li>
          <li>Return here. Your stats will load automatically.</li>
        </ol>
        <small id="wait">Waiting for approval \xB7 Code valid for 10 minutes</small>
      </div>
    </section>
    <div id="msg" role="status"></div>
    <div id="board" hidden>
      <div class="row">
        <h1 class="grow">Campus overview</h1>
        <button id="refresh">Refresh</button><button class="go" id="save">Export CSV \u2193</button>
      </div>
      <p id="stamp"></p>
      <div class="grid" id="tiles"></div>
      <section>
        <div class="row">
          <h2 class="grow">Traffic over time</h2>
          <select aria-label="Metric" id="metric">
            <option value="visits">Visits</option>
            <option value="players">Active browsers</option>
            <option value="joins">Public joins</option>
            <option value="peak">Peak online</option></select
          ><select id="period" aria-label="Time range">
            <option value="hours">24 hours</option>
            <option value="days">30 days</option>
          </select>
        </div>
        <div id="chart"></div>
        <div class="row">
          <small id="first"></small><b class="grow" id="point" style="text-align: center"></b
          ><small id="last"></small>
        </div>
      </section>
      <div class="grid">
        <section>
          <h2>Visit sources</h2>
          <div id="sources"></div>
        </section>
        <section>
          <h2>Devices</h2>
          <div id="devices"></div>
        </section>
        <section>
          <h2>Activity starts</h2>
          <div id="activities"></div>
        </section>
        <section>
          <h2>Campus hotspots</h2>
          <div id="areas"></div>
          <small>Share of outdoor samples taken every 10 seconds across the listed areas.</small>
        </section>
      </div>
      <section>
        <h2>Player reports</h2>
        <div id="reports"></div>
      </section>
      <div class="grid">
        <section>
          <h2>Server health</h2>
          <div id="health"></div>
        </section>
        <section>
          <h2>Client errors</h2>
          <div id="errors"></div>
        </section>
      </div>
      <small
        >Counts start at server startup and reset on redeploy or restart. A visitor is a browser ID, not a
        verified individual. Returning browsers visited on an earlier date in India. Online counts connected
        public sessions. Solo visits are included in traffic only. Device type is estimated. No chat messages
        or voice recordings are collected here.</small
      >
    </div>
  </main>
  <script>
    const $ = (id) => document.getElementById(id)
    const post = (url, data) => fetch('/admin/' + url, { method: 'POST', body: JSON.stringify(data || {}) })
    const el = (tag, text, root, cls = '') => {
      const e = document.createElement(tag)
      e.className = cls
      e.textContent = text
      root.append(e)
      return e
    }
    const fmt = (t) =>
      new Date(t).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    let data,
      waiting = 0,
      running = false
    $('start').onclick = async () => {
      try {
        const r = await post('start')
        if (!r.ok) throw Error()
        $('code').textContent = (await r.json()).code
        $('start').hidden = true
        $('pair').hidden = false
        waiting = Date.now() + 600000
        $('msg').textContent = ''
      } catch {
        $('msg').textContent = 'Could not start sign-in. Try again shortly.'
      }
    }
    $('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText($('code').textContent)
        $('copy').textContent = 'Copied'
      } catch {
        $('copy').textContent = 'Select code above'
      }
    }
    $('out').onclick = async () => {
      await post('logout')
      location.reload()
    }
    function chart() {
      const unit = $('period').value,
        m = $('metric').value,
        rows = data[unit],
        max = Math.max(1, ...rows.map((r) => r[m]))
      const label = (r) =>
        unit === 'hours'
          ? fmt(r.slot * 3600000 - 19800000)
          : new Date(r.slot * 86400000).toISOString().slice(0, 10)
      $('chart').replaceChildren()
      $('first').textContent = label(rows[0])
      $('last').textContent = label(rows.at(-1))
      $('point').textContent = ''
      for (const r of rows) {
        const b = el('button', '', $('chart'))
        b.style.height = (r[m] / max) * 88 + '%'
        b.title = label(r) + ' \xB7 ' + r[m]
        b.ariaLabel = b.title
        b.onclick = b.onmouseenter = b.onfocus = () => ($('point').textContent = b.title)
        if (r[m]) el('span', r[m], b)
      }
    }
    $('metric').onchange = $('period').onchange = chart
    function render(d) {
      $('stamp').textContent = 'Since ' + fmt(d.since) + ' IST \xB7 Updated ' + fmt(d.now) + ' \xB7 In memory'
      $('tiles').replaceChildren()
      for (const [name, v, h] of [
        ['Online now', d.online, 'Peak ' + d.peak],
        ['Visitors', d.total, d.returning + ' returning'],
        ['Active today', d.days.at(-1).players, 'Public browsers'],
        [
          'Avg. playtime',
          d.finished ? Math.floor(d.avg / 60) + 'm ' + (d.avg % 60) + 's' : '\u2014',
          d.finished + ' completed sessions',
        ],
        ['Visits', Object.values(d.sources).reduce((a, b) => a + b, 0), 'All sources'],
        ['Public joins', d.joins, 'Includes rejoins'],
        ['Reddit visits', d.sources.Reddit || 0, d.redditJoins + ' public joins'],
        ['Solo starts', d.solo, 'Explore solo'],
      ]) {
        const tile = el('section', '', $('tiles'))
        el('div', name, tile)
        el('strong', v, tile)
        el('small', h, tile)
      }
      chart()
      for (const id of ['sources', 'devices', 'activities', 'areas', 'errors']) {
        const list = Object.entries(d[id]).sort((a, b) => b[1] - a[1]),
          sum = list.reduce((a, b) => a + b[1], 0)
        const root = $(id)
        root.replaceChildren()
        if (!sum) el('small', id === 'errors' ? 'No client errors reported.' : 'No activity yet.', root)
        for (const [k, v] of list) {
          const row = el('div', '', root, 'row')
          el('div', k, row, 'grow')
          el('b', id === 'areas' ? Math.round((100 * v) / sum) + '%' : v, row)
          el('div', '', el('div', '', root, 'bar')).style.width = (v * 100) / sum + '%'
        }
      }
      $('health').textContent =
        d.heap + ' MB JS heap \xB7 ' + d.missed + ' ticks over 200 ms \xB7 ' + d.maxLag + ' ms max delay'
      const root = $('reports')
      root.replaceChildren()
      if (!d.reports.length) el('small', 'No reports received.', root)
      for (const r of d.reports) {
        const row = el('article', '', root, 'row')
        const info = el('div', '', row, 'grow')
        el('b', r.name + ' \xB7 ' + r.reason, info)
        el(
          'div',
          'Campus ' + r.campus + ' \xB7 ' + fmt(r.at) + ' \xB7 ' + (r.result || (r.connected ? 'Online' : 'Left')),
          info,
        )
        if (!r.result)
          for (const action of r.connected ? ['dismiss', 'kick'] : ['dismiss']) {
            el('button', action === 'dismiss' ? 'Dismiss' : 'Remove player', row).onclick = async () => {
              if (action === 'kick' && !confirm('Remove ' + r.name + ' from their current session?')) return
              const res = await post('review', { id: r.id, action })
              if (!res.ok) alert('This report or session is no longer available.')
              load()
            }
          }
      }
    }
    async function load() {
      if (running) return
      running = true
      try {
        const r = await fetch('/admin/stats')
        if (r.status === 403) {
          $('login').hidden = false
          $('board').hidden = $('out').hidden = true
          data = null
          if (waiting && Date.now() > waiting) {
            waiting = 0
            $('msg').textContent = 'Code expired. Please get a new one.'
            $('pair').hidden = true
            $('start').hidden = false
          }
          return
        }
        if (!r.ok) throw Error()
        data = await r.json()
        waiting = 0
        $('msg').textContent = ''
        $('login').hidden = true
        $('board').hidden = $('out').hidden = false
        $('pair').hidden = true
        $('start').hidden = false
        render(data)
      } catch {
        $('msg').textContent = 'Connection lost. Retrying\u2026'
      } finally {
        running = false
      }
    }
    $('save').onclick = () => {
      const rows = [['Period', 'Start IST', 'Visits', 'Active browsers', 'Joins', 'Peak']]
      for (const unit of ['days', 'hours'])
        for (const r of data[unit])
          rows.push([
            unit,
            new Date(r.slot * (unit === 'days' ? 86400000 : 3600000)).toISOString().slice(0, 16),
            r.visits,
            r.players,
            r.joins,
            r.peak,
          ])
      rows.push([], ['Category', 'Metric', 'Value'])
      for (const id of ['sources', 'devices', 'activities', 'areas', 'errors'])
        for (const [k, v] of Object.entries(data[id])) rows.push([id, k, v])
      for (const [k, v] of Object.entries(data)) if (typeof v === 'number') rows.push(['Summary', k, v])
      const a = document.createElement('a')
      a.href = URL.createObjectURL(
        new Blob([rows.map((r) => r.join(',')).join('\\r\\n')], { type: 'text/csv' }),
      )
      a.download = 'VITVerse-' + data.now + '.csv'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    }
    $('refresh').onclick = load
    load()
    setInterval(() => {
      if (!document.hidden && (waiting || data || $('msg').textContent)) load()
    }, 5000)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) load()
    })
  </script>
</html>
`;import{randomUUID as bi}from"node:crypto";var he={x:584,z:677,angle:Math.PI},vt={x:1011,z:551,angle:-.08},Cs=he.z-12,Ts=7,ba=(he.z-Cs)*.7-Ts/2-2,Qt=[[244,575],[500,546],[1086,576]];function Ms(t){let[e,r,o]=Qt,[[n,s],[i,c]]=t<r[0]?[e,r]:[r,o];return s+(c-s)*(t-n)/(i-n)}var $e={x:he.x*.7,z:418.25,length:64,width:32,border:2},me={x:986,z:626,angle:-.051,straight:57,radius:29,lane:4.5},mo={right:-23,forward:24},Is=6;var Yt=he.x*.7,_t=he.z*.7,Os=t=>Ms(t/.7)*.7+6+Is/2,Qe=t=>[t,Os(t)],Ns=Qt[1][0]*.7,po=vt.x*.7+4.5*Math.sin(vt.angle),Ht=Yt-49.5;var Gt=[Yt+35,_t+24],va=[Yt+30.75,_t+7],$s=838,Ps=[646,746],Rs=_t+5.6,Ne={start:Qe(Qt[0][0]*.7),bend:Qe(Ns),crossing:Qe(865*.7-6),blockTurn:Qe(po),blockDoor:[po,vt.z*.7+4.5*Math.cos(vt.angle)],west:Qe(Ht),westEnd:[Ht,_t+46],stairTurn:[Ht,Rs]},Vt=t=>t.map(([e,r])=>[e*.7,r*.7]),_a=[[Ne.start,Ne.bend,Ne.crossing],[Ne.west,Ne.westEnd],Vt([[3,348],[4,379]]),[...Vt([[5,458],[8,568],[15,583],[85,596],[145,607]]),Ne.start],Vt([[Gt[0]/.7,Gt[1]/.7],[643,Gt[1]/.7],[649,769],[660,774],[728,766],[785,749],[$s-5,Ps[1]]])];var{sin:xa,cos:Sa,PI:ka}=Math;var yo=he.angle,Pe=Math.cos(yo),Re=Math.sin(yo),go=.96;function wt(t){let{right:e,forward:r}=mo,o=he.x*t+e*Pe+r*Re,n=he.z*t+r*Pe-e*Re;return{x:o,z:n,point(s,i){return[o+s*Pe+i*Re,n+i*Pe-s*Re]},onStage(s){let i=s.x-o,c=s.z-n;return s.y>=go-.02&&s.y<go+2.35&&Math.abs(i*Pe-c*Re)<=9.36&&Math.abs(c*Pe+i*Re)<=6.36}}}var Ks=[[247,434],[258,430],[269,434]],Ze=[],Ls=wt(.7),ge=me.radius-me.lane/2,Ye=me.straight/2;for(let t of[1,-1])for(let[e,r]of[[0,-ge],[Ye,-ge],[Ye+ge*.707,-ge*.707],[Ye+ge,0],[Ye+ge*.707,ge*.707],[Ye,ge]]){let o=Math.cos(me.angle),n=Math.sin(me.angle);Ze.push([me.x*.7+t*(e*o+r*n),me.z*.7+t*(r*o-e*n)])}var Ds=(t,e)=>Number.isInteger(t)&&t>=0&&t<=e;var js=(t,e)=>Array.isArray(t)&&t.length===e,bo={team:9,queue:0,start:0,leave:0,festival:1,group:3,cancel:0,lap:1,dance:1,room:81},er=t=>js(t,2)&&typeof t[0]=="string"&&Object.hasOwn(bo,t[0])&&Ds(t[1],bo[t[0]]);var Zt=()=>Math.floor((Date.now()+3*864e5+198e5)/6048e5);function tr(){return{week:Zt(),points:Array(10).fill(0)}}var Xt=(t,e)=>Math.hypot(t[0]-e[0],t[2]-e[1]),Xe=t=>t&&t.pos[0]>=-59&&t.pos[0]<=807&&t.pos[2]>=-11&&t.pos[2]<=641&&t.pos[1]>=-.15&&t.pos[1]<6&&!["fly","glide","pedal","scoot","bike","scooter"].includes(t.action),Js=t=>[1,3,2,5,6,8,7,4][Math.floor(t/5e3)%8];function vo(t=tr(),e=()=>performance.now()){let r=new Map,o=new Set,n=new Set,s=new Set,i=0,c=0,l=0,d=0,m=0,b=0,a=0,g=0,y=null,_=0;function w(I,j){i=I,c=j+9e3}function x(I,j){o.delete(I)&&(n.delete(I),(i===1||i===2)&&(I===l||o.size<2?w(5,j):n.size===o.size-1&&w(3,j)))}function N(I){let j=e();for(let A of r.keys())I.has(A)||(x(A,j),s.delete(A),r.delete(A),y===A&&(y=null));for(let A of I.keys())r.has(A)||r.set(A,{id:A,week:Zt(),team:10,points:0,gate:0,best:0,mask:0,room:0,dance:0,won:0})}function S(I,j){I.team!==10&&(t.points[I.team]+=j,I.points+=j)}function M(I,j){if(!er(j))return;let A=r.get(I),F=e(),[U,te]=j;if(A){if(U==="team"&&!A.points&&!A.gate&&!A.dance&&(A.team=te),U==="room"&&(A.room=te),U==="queue"&&!i&&o.add(I),U==="leave"&&x(I,F),U==="start"&&!i&&o.has(I)&&o.size>=2){i=1,c=F+3e4,l=[...o][d++%o.size];for(let T of o){let Z=r.get(T);Z.prev=null,Z.gate=Z.dance=0,s.delete(T)}}if(U==="festival"&&F>=g){g=F+3e5,a=te;for(let T of r.values())T.mask=0}U==="cancel"&&s.delete(I),!((i===1||i===2)&&o.has(I))&&(U==="group"&&((!s.size||F>=b+45e3)&&(m=te,b=F,s.clear()),m===te&&!A.dance&&!A.gate&&s.add(I)),(U==="lap"||U==="dance")&&s.delete(I),U==="lap"&&(A.gate=te,A.race=F,A.split=F,A.dance=0),U==="dance"&&(A.dance=te,A.turn=-1,A.gate=0))}}function D(I,j=0){let A=Math.floor(e()),F=Zt();t.week!==F&&(t.week=F,t.points.fill(0)),j>_&&r.has(y)&&(S(r.get(y),3),y=null),_=j,A-b>=45e3&&s.clear(),i&&A>=c&&(i===1?(i=2,c=A+15e4):i===2?w(4,A):(i=0,o.clear(),n.clear(),c=0));let U=I(l);for(let T of r.values()){let Z=T.id,re=I(Z);if(T.week!==F&&(T.week=F,T.points=0),!re)continue;let oe=re.pos;if((i===1||i===2)&&o.has(Z)&&!n.has(Z)&&A>(i===1?c-27500:0)){let H=T.prev;!Xe(re)||H&&Xt(oe,[H[0],H[2]])>6+22*(A-T.when)/1e3?x(Z,A):i===2&&Z!==l&&U&&Xe(U)&&Math.hypot(...oe.slice(0,3).map((ae,k)=>ae-U.pos[k]))<2.65&&(n.add(Z),n.size===o.size-1&&w(3,A)),T.prev=oe,T.when=A}if(T.gate){let H=Ze[T.gate%Ze.length];if(A-T.race>18e4||A-T.race>2e3&&!Xe(re))T.gate=0;else if(Xe(re)&&oe[1]<1&&Xt(oe,H)<4.1){let ae=Ze[T.gate-1];if(A-T.split<(Math.hypot(ae[0]-H[0],ae[1]-H[1])-8.2)/21)T.gate=0;else if(T.gate===Ze.length){let $=Math.floor(A-T.race);T.best=Math.min(T.best||$,$),S(T,$<21e3?5:3),T.gate=0}else T.split=A,T.gate++}}if(T.dance){let H=Math.floor(A/5e3);T.turn!==H&&A%5e3>900&&re.action==="dance"&&re.move===Js(A)&&re.club&&Ls.onStage({x:oe[0],y:oe[1],z:oe[2]})&&(T.turn=H,++T.dance===6&&(T.dance=0,T.won++,S(T,4)))}g>A&&Xe(re)&&Ks.forEach((H,ae)=>{Xt(oe,H)<4.7&&(T.mask|=1<<ae)})}let te=Array.from(r.values(),T=>[T.id,T.team,T.points,T.gate,T.best,T.mask,T.room,T.dance,T.won]);return[A,[...t.points],te,[i,Math.max(0,Math.round(c-A)),l,[...o],[...n]],[m,Math.max(0,Math.min(45e3,Math.floor(A-b))),[...s]],[a,Math.max(0,Math.round(g-A))],F]}return{roster:N,command:M,tick:D,kick(I){y=I}}}var nt=es(Co(),1),To=new WeakMap,Mo=()=>[nt.DEFAULT_POSITION,""],Io=t=>typeof t=="string"&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(t);function Oo(t,e){let r=To.get(t)??new nt.Chess(t.pieces[0]),o=r.moves({square:e.slice(0,2),verbose:!0}).find(n=>n.lan===e);return o?(r.move(o),To.set(t,r),t.pieces=[r.fen(),e],r.isCheckmate()?t.win=t.turn:r.isDraw()&&(t.win=4),t.turn=1-t.turn,!0):!1}var lr=(t,e)=>Number.isInteger(t)&&t>=0&&t<=e;var li=t=>lr(t,Number.MAX_SAFE_INTEGER);function fr(t){return Array.isArray(t)&&t.length===4&&lr(t[0],2)&&li(t[1])&&["sit","leave","start","roll","play","again"].includes(t[2])&&(t[2]==="play"&&t[0]===2?Io(t[3]):lr(t[3],t[2]==="play"?t[0]?3:8:0))}function De(t,e=[],r=0){return{rev:r,seats:e,turn:0,started:!1,win:-1,die:0,last:0,pieces:t===2?Mo():Array(t?16:9).fill(0)}}var fi=["012","345","678","036","147","258","048","246"],ui=(t,e)=>fi.some(r=>[...r].every(o=>t[o]===e));var No=(t,e)=>(t*13+e-1)%52,hi=t=>t%13===0||t%13===8;function $o(t){return[0,1,2,3].filter(e=>{let r=t.pieces[t.turn*4+e];return t.die&&(r?r+t.die<=57:t.die===6)})}function Po(t){t.die!==6&&(t.turn=(t.turn+1)%t.seats.length),t.die=0}function pi(t,e,r,o){if(e==="roll"&&!t.die)return t.last=t.die=o(),$o(t).length||Po(t),!0;if(e!=="play"||!$o(t).includes(r))return!1;let n=t.turn*4,s=t.pieces[n+r]=t.pieces[n+r]?t.pieces[n+r]+t.die:1,i=No(t.turn,s);return s<52&&!hi(i)&&t.pieces.forEach((c,l)=>{let d=Math.floor(l/4);d!==t.turn&&c>0&&c<52&&No(d,c)===i&&(t.pieces[l]=0)}),t.pieces.slice(n,n+4).every(c=>c===57)&&(t.win=t.turn),Po(t),!0}function ur(t,e,r,o=()=>1+Math.floor(Math.random()*6)){if(!fr(r)||!t[r[0]])return!1;let[n,s,i,c]=r,l=t[n],d=l.seats.indexOf(e);if(i==="leave")return d<0?!1:(t[n]=De(n,l.seats.filter(m=>m!==e),l.rev+1),!0);if(i==="sit"){if(l.started||l.seats.length>=(n===1?4:2)||t.some(m=>m.seats.includes(e)))return!1;l.seats.push(e),l.started=n!==1&&l.seats.length===2}else{if(d<0||l.rev!==s)return!1;if(i==="start"&&!l.started&&l.seats.length>=2&&d===0)l.started=!0;else{if(i==="again"&&(l.win!==-1||!n&&d===0&&l.started))return t[n]=De(n,l.seats,l.rev+1),t[n].started=!0,!0;if(!l.started||l.win!==-1||d!==l.turn)return!1;if(n===2){if(i!=="play"||!Oo(l,c))return!1}else if(n){if(!pi(l,i,c,o))return!1}else{if(i!=="play"||l.pieces[c])return!1;l.pieces[c]=d+1,ui(l.pieces,d+1)?l.win=d:l.pieces.every(Boolean)&&(l.win=4),l.turn=1-d}}}return l.rev++,!0}var Ro={skin:{label:"Skin tone",choices:["Porcelain","Sand","Honey","Almond","Sienna","Espresso"],colors:[16766390,15577476,14259552,12087627,9326645,6371111]},hair:{label:"Hairstyle",choices:["Sweep","Curls","Ponytail","Crop","Twin buns","Bob","Headphones"]},tint:{label:"Hair color",choices:["Ink","Chestnut","Copper","Ash","Berry","Denim"],colors:[2366499,5320998,10307888,12892335,11946100,3360887]},top:{label:"Hoodie",choices:["Blue","Mango","Rose","Mint","Black","Lilac","Cloud","Scarlet"],colors:[3562996,16757760,16532077,1230474,1646123,9988331,15197145,13382716]},pants:{label:"Trousers",choices:["Indigo","Graphite","Khaki","Olive"],colors:[3360098,2369077,11967097,5464142]},bag:{label:"Backpack",choices:["Navy","Clay","Sage","No bag"],colors:[3228772,10898739,5337441,null]},glasses:{label:"Eyewear",choices:["None","Round","Sunshades"]}},hr=Object.keys(Ro);var Ko=["Stop","Bounce","Shuffle","Wave","Spin","Disco","Sway","High step","Robot","Bhangra","Baraat","Jhatka","Garba","Giddha","Kuthu"],di={wave:"Say hi",clap:"Clap",salute:"Salute",cheer:"Cheer",namaste:"Namaste",highFive:"High five",handshake:"Handshake",portrait:"Team pose",bump:"Fist bump"},Lo=new Set(["idle","walk","run","jump","fall","fly","glide","sit","dance","bike","pedal","scooter","scoot",...Object.keys(di)]);function Do(t){if(!Array.isArray(t)||t.length!==hr.length)return!1;for(let e=0;e<hr.length;e++)if(!Number.isInteger(t[e])||t[e]<0||t[e]>=Ro[hr[e]].choices.length)return!1;return!0}var st=(t,e)=>Number.isInteger(t)&&t>=0&&t<=e,mi=t=>Number.isFinite(t)&&t>=0&&t<=Number.MAX_SAFE_INTEGER,pr=t=>typeof t=="boolean",gi=t=>pr(t)||t==="listen";var jo=["pos","action","look","move","club","playing","sound","time"];function Jo(t){if(!t||typeof t!="object"||Object.getPrototypeOf(t)!==Object.prototype)return null;let e=Object.keys(t);if(e.length===1)switch(e[0]){case"life":return er(t.life)?{type:"life",value:t.life}:null;case"shot":return Number.isFinite(t.shot)&&Math.abs(t.shot)<=2*Math.PI?{type:"shot",yaw:t.shot}:null;case"ping":return mi(t.ping)?{type:"ping",stamp:t.ping}:null;case"order":return fr(t.order)?{type:"order",order:t.order}:null;case"song":return st(t.song,1)?{type:"song",song:t.song}:null;case"chat":return typeof t.chat=="string"&&t.chat.trim().length>0&&t.chat.length<=150&&!/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/u.test(t.chat)?{type:"chat",text:t.chat}:null;case"voice":return gi(t.voice)?{type:"voice",ready:t.voice}:null;case"move":return st(t.move,8)?{type:"square",square:t.move}:null;case"reset":return t.reset===!0?{type:"reset"}:null;default:return null}if(e.length!==jo.length||!jo.every(m=>Object.hasOwn(t,m)))return null;let{pos:r,action:o,look:n,move:s,club:i,playing:c,sound:l,time:d}=t;if(!Array.isArray(r)||r.length!==4)return null;for(let m=0;m<4;m++)if(!Number.isFinite(r[m])||Math.abs(r[m])>=1e4)return null;return Math.abs(r[3])>Math.PI*2||!Do(n)||!Lo.has(o)||!st(s,Ko.length-1)||o==="dance"!=s>0||!pr(i)||!pr(c)||!st(l,2)||!Number.isFinite(d)||d<0||l!==2&&d>=33?null:{type:"state",pos:[r[0],r[1],r[2],r[3]],action:o,look:[...n],move:s,club:i,playing:c,sound:l,time:d}}var it=64,Uo=t=>st(t,29),Fo=t=>typeof t=="string"&&t.length<=18&&t.trim()===t&&/^[\p{L}\p{N}][\p{L}\p{N}\p{M} _-]*$/u.test(t);function zo(t,e){let r=new Set(Array.from(e,n=>n.name.toLowerCase())),o=t;for(let n=2;r.has(o.toLowerCase());n++){let s="-"+n;o=t.slice(0,18-s.length).replace(/[\ud800-\udbff]$/,"").trimEnd()+s}return o}function Wo(){let t=new Map;return(e,r)=>{let o={life:80,ping:500,shot:250,state:25,chat:700,report:3e3,voice:0,order:0,song:1e3,reset:800,square:100}[e];return o===void 0||r-(t.get(e)??-1/0)<o?!1:(t.set(e,r),!0)}}var dr=$e.length/2,Bo=$e.width/2,je=.27;function mr(){return{x:0,z:0,vx:0,vz:0,scores:[0,0],pause:0,cooldown:0}}function qo(t,e,r){return!e||t.pause||t.cooldown||Math.abs(e[1])>.55||!Number.isFinite(r)||Math.hypot(e[0]-$e.x-t.x,e[2]-$e.z-t.z)>2.7?!1:(t.vx=-22*Math.sin(r),t.vz=-22*Math.cos(r),t.cooldown=.32,!0)}function Ho(t,e){if(t.cooldown=Math.max(0,t.cooldown-e),t.pause){t.pause=Math.max(0,t.pause-e),t.pause||Object.assign(t,mr(),{scores:t.scores});return}let r=Math.hypot(t.vx,t.vz);if(!r)return;let o=Math.max(0,r-6*e);t.x+=t.vx*e*(1+o/r)/2,t.z+=t.vz*e*(1+o/r)/2,t.vx*=o/r,t.vz*=o/r,Math.abs(t.z)>Bo-je&&(t.z=Math.sign(t.z)*(Bo-je),t.vz*=-.66),Math.abs(t.x)>=dr-je&&(Math.abs(t.z)<3.25-je-.075?Math.abs(t.x)>=dr+je&&(t.scores[+(t.x<0)]++,t.pause=1.75,t.vx=t.vz=0):(t.x=Math.sign(t.x)*(dr-je),t.vx*=-.66))}var Tt=t=>(t%32+32)%32,yi=(t,e)=>Tt(t-e+16)-16;function Go(t){let e=t(),r=0,o=!0,n=0,s=!1;function i(){return Tt(r+(o?(t()-e)/1e3:0))}function c(l,d,m){n=l,r=Tt(d),o=m,e=t(),s=!0}return{time:i,set:c,sync(l,d){let m=Tt(l.time+(l.playing?d:0)),b=yi(m,i()),a=!s||n!==l.sound||o!==l.playing||!l.playing||Math.abs(b)>.24;c(l.sound,a?m:i()+b*.14,l.playing)},get playing(){return o},get track(){return n}}}var vi=wt(.7);function Je(t,e){if(t.readyState===1){if(t.bufferedAmount>262144)return t.terminate();t.send(typeof e=="string"?e:JSON.stringify(e))}}function Vo(t){let e=new Map,r=tr();function o(){let a=0;for(let g of e.values())a+=g.people.size;for(let g of e.values())n(g,{online:a})}function n(a,g,y){let _=JSON.stringify(g);for(let w of a.people.values())w!==y&&Je(w.ws,_)}function s(a){a.life.roster(a.people),a.nextLife=0;let g=Array.from(a.people.values(),({id:y,name:_,voice:w,address:x})=>({id:y,name:_,voice:w,address:w?x:null}));for(let y of a.people.values())Je(y.ws,{roster:y.voice?g:g.map(_=>({..._,address:null})),you:y.id}),Je(y.ws,{boards:a.boards})}function i(a,g,y,_){let w=y||1;if(y&&!e.has(w)&&w!==1)return a.close(4004);if(!y)for(;e.get(w)?.people.size===30;)w++;if(w>it||e.get(w)?.people.size===30)return a.close(4003);e.has(w)||e.set(w,{people:new Map,life:vo(r),boards:[De(0),De(1),De(2)],ball:mr(),music:Go(()=>performance.now()),nextSong:0,nextPause:0});let x=e.get(w),N=0;for(;x.people.has(N);)N++;let S={ws:a,id:N,name:zo(g,x.people.values()),voice:!1,address:bi(),room:x,number:w,allow:Wo()};return x.people.set(N,S),t?.join(S,_),x.nextFull=0,Je(a,{campus:w,endpoint:S.address}),s(x),o(),S}function c(a,g){let{room:y,id:_}=a,w=performance.now();if(Object.keys(g).length===1&&typeof g.pause=="boolean"){w>=y.nextPause&&a.onStage&&w-a.last<1e3&&(y.music.set(y.music.track,y.music.time(),!g.pause),y.nextPause=w+300);return}if(Array.isArray(g.report)&&g.report.length===2&&Object.keys(g).length===1){a.allow("report",w)&&t?.report(a,y.people.get(g.report[0]),g.report[1]);return}let x=Jo(g);if(!(!x||!a.allow(x.type,w)))switch(x.type){case"life":y.life.command(_,x.value),y.nextLife=0;break;case"state":{let{type:N,...S}=x,M=JSON.stringify([S.pos,S.action,S.look,S.move,S.club]);a.changed=a.changed||M!==a.poseKey,a.poseKey=M,a.state=S,a.last=w;let[D,I,j]=S.pos;a.onStage=S.club&&vi.onStage({x:D,y:I,z:j});break}case"chat":n(y,{from:_,data:{chat:x.text}},a);break;case"voice":a.voice!==x.ready&&(a.voice=x.ready,s(y));break;case"order":{let N=x.order[0],S=y.boards[N].started;ur(y.boards,_,x.order)&&(y.boards[N].started&&(!S||x.order[2]==="again")&&t?.activity(["Tic-tac-toe","Ludo","Chess"][N]),n(y,{boards:y.boards}))}break;case"shot":w-a.last<500&&qo(y.ball,a.state.pos,x.yaw)&&y.life.kick(_);break;case"song":a.onStage&&w-a.last<1e3&&(y.request={player:a,song:x.song});break;case"ping":Je(a.ws,{echo:x.stamp,server:w})}}function l(a){let g,y=0,_=performance.now(),w=setTimeout(()=>a.terminate(),1e4);a.alive=!0,a.on("pong",()=>a.alive=!0),a.on("error",()=>a.terminate()),a.on("message",(x,N)=>{if(a.readyState!==1)return;if(performance.now()-_>1e3&&(y=0,_=performance.now()),N||++y>55)return a.close(1008);let S;try{S=JSON.parse(x.toString())}catch{return a.close(1007)}if(!S||Object.getPrototypeOf(S)!==Object.prototype)return a.close(1008);if(g)c(g,S);else{if(!(Object.keys(S).length===2||Object.keys(S).length===3&&typeof S.browser=="string"&&/^[a-f0-9-]{36}$/.test(S.browser))||!Fo(S.hello)||!Number.isInteger(S.target)||S.target<0||S.target>it)return a.close(1008);clearTimeout(w),g=i(a,S.hello,S.target,S.browser)}}),a.on("close",()=>{if(clearTimeout(w),!g)return;let{room:x,id:N}=g;t?.leave(g),x.people.delete(N);for(let S of x.boards.keys())ur(x.boards,N,[S,0,"leave",0]);x.people.size?(![...x.people.values()].some(S=>S.onStage)&&!x.music.playing&&x.music.set(x.music.track,x.music.time(),!0),s(x)):e.delete(g.number),o()})}let d=performance.now(),m=setInterval(()=>{let a=performance.now(),g=Math.min((a-d)/1e3,.15);t?.tick(a-d),d=a;for(let y of e.values()){let{ball:_,music:w}=y;for(let M=0;M<3;M++)Ho(_,g/3);if(a>=y.nextLife){let M=y.life.tick(I=>y.people.get(I)?.state,_.scores[0]+_.scores[1]),D=[M[3][0]>0,M[4][2].length>0,M[5][1]>0];D.forEach((I,j)=>{I&&!y.liveEvents?.[j]&&t?.activity(["Hide & seek","Group moves","Festivals"][j])}),y.liveEvents=D,n(y,{activities:M}),y.nextLife=a+200}let x=[],N=a>=y.nextFull;N&&(y.nextFull=a+375);let S;for(let M of y.people.values())M.state&&(S??=M,(N||M.changed)&&x.push({id:M.id,state:M.state}),M.changed=!1);if(!x.length&&S&&x.push({id:S.id,state:S.state}),!!x.length){if(y.request&&a>=y.nextSong){let{player:M,song:D}=y.request;y.request=null,y.people.get(M.id)===M&&M.onStage&&(w.set(D,0,!0),y.nextSong=a+1200)}!w.playing&&![...y.people.values()].some(M=>M.onStage)&&w.set(w.track,w.time(),!0),n(y,{frame:x,sent:a,ball:[_.x,_.z,..._.scores,!!_.pause],music:[w.track,w.time(),w.playing]})}}},75);return{connect:l,kickPlayer:(a,g)=>{let y=e.get(a)?.people.get(g);return!Uo(g)||!y?!1:(Je(y.ws,{kicked:!0}),y.ws.close(4001),!0)},stop:()=>clearInterval(m)}}var gr="https://vitverse-campus-interiors.foggypretzel1024.chatgpt.site",Qo=Rr(),Yo=Vo(Qo),_i=uo(Qo,Yo.kickPlayer,ho,gr);Bun.serve({port:Number(Bun.env.PORT||8080),hostname:"0.0.0.0",fetch(t,e){let r=new URL(t.url).pathname;if(r.startsWith("/admin")||r==="/visit")return _i(t);if(r==="/healthz")return new Response("ok");if(r==="/")return Response.redirect(gr,302);if(r!=="/campus"||t.headers.get("origin")!==gr)return new Response("Forbidden",{status:403});if(e.pendingWebSockets>=30*it+30)return new Response("Busy",{status:503});if(!e.upgrade(t,{data:{events:{}}}))return new Response("WebSocket required",{status:426})},websocket:{maxPayloadLength:2048,backpressureLimit:262144,closeOnBackpressureLimit:!0,idleTimeout:60,sendPings:!0,open(t){Yo.connect({get readyState(){return t.readyState},get bufferedAmount(){return t.getBufferedAmount()},on(e,r){t.data.events[e]=r},send(e){t.sendText(e)},close(e){t.close(e)},terminate(){t.terminate()}})},message(t,e){t.data.events.message(e,typeof e!="string")},close(t){t.data.events.close?.()}}});
/*! Bundled license information:

chess.js/dist/cjs/chess.js:
  (**
   * @license
   * Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
   * All rights reserved.
   *
   * Redistribution and use in source and binary forms, with or without
   * modification, are permitted provided that the following conditions are met:
   *
   * 1. Redistributions of source code must retain the above copyright notice,
   *    this list of conditions and the following disclaimer.
   * 2. Redistributions in binary form must reproduce the above copyright notice,
   *    this list of conditions and the following disclaimer in the documentation
   *    and/or other materials provided with the distribution.
   *
   * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
   * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
   * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
   * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
   * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
   * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
   * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
   * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
   * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
   * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
   * POSSIBILITY OF SUCH DAMAGE.
   *)
*/
