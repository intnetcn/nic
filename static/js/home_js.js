if(!Ylmf){var Ylmf={};}
if(!Ylmf.M)Ylmf.M={};if(!Ylmf.D)Ylmf.D={};Ylmf.C={$ID:function(id){return"string"==typeof id?document.getElementById(id):id;},Browser:(function(ua){var b={msie:/msie/.test(ua)&&!/opera/.test(ua),opera:/opera/.test(ua),safari:/webkit/.test(ua)&&!/chrome/.test(ua),firefox:/firefox/.test(ua),chrome:/chrome/.test(ua)};var vMark="";for(var i in b){if(b[i]){vMark="safari"==i?"version":i;break;}}
b.version=vMark&&RegExp("(?:"+vMark+")[\\/: ]([\\d.]+)").test(ua)?RegExp.$1:"0";b.ie=b.msie;b.ie6=b.msie&&parseInt(b.version,10)==6;b.ie7=b.msie&&parseInt(b.version,10)==7;b.ie8=b.msie&&parseInt(b.version,10)==8;b.ie9=b.msie&&parseInt(b.version,10)==9;return b;})(window.navigator.userAgent.toLowerCase()),Event:(function(){var addEvent,removeEvent,guid=1,storage=function(element,type,handler){if(!handler.$$guid)handler.$$guid=guid++;if(!element.events)element.events={};var handlers=element.events[type];if(!handlers){handlers=element.events[type]={};if(element["on"+type]){handlers[0]=element["on"+type];}}};if(window.addEventListener){var fix={"mouseenter":"mouseover","mouseleave":"mouseout"};addEvent=function(element,type,handler){if(type in fix){storage(element,type,handler);var fixhandler=element.events[type][handler.$$guid]=function(event){var related=event.relatedTarget;if(!related||(element!=related&&!(element.compareDocumentPosition(related)&16))){handler.call(this,event);}};element.addEventListener(fix[type],fixhandler,false);}
else{element.addEventListener(type,handler,false);};};removeEvent=function(element,type,handler){if(type in fix){if(element.events&&element.events[type]){element.removeEventListener(fix[type],element.events[type][handler.$$guid],false);delete element.events[type][handler.$$guid];}}
else{element.removeEventListener(type,handler,false);};};}
else{addEvent=function(element,type,handler){storage(element,type,handler);element.events[type][handler.$$guid]=handler;element["on"+type]=handleEvent;};removeEvent=function(element,type,handler){if(element.events&&element.events[type]){delete element.events[type][handler.$$guid];}};function handleEvent(){var returnValue=true,event=fixEvent();var handlers=this.events[event.type];for(var i in handlers){this.$$handleEvent=handlers[i];if(this.$$handleEvent(event)===false){returnValue=false;}}
return returnValue;};};var D={getScrollTop:function(node){var doc=node?node.ownerDocument:document;return doc.documentElement.scrollTop||doc.body.scrollTop;},getScrollLeft:function(node){var doc=node?node.ownerDocument:document;return doc.documentElement.scrollLeft||doc.body.scrollLeft;}}
function fixEvent(event){if(event)return event;event=window.event;event.pageX=event.clientX+D.getScrollLeft(event.srcElement);event.pageY=event.clientY+D.getScrollTop(event.srcElement);event.target=event.srcElement;event.stopPropagation=stopPropagation;event.preventDefault=preventDefault;var relatedTarget={"mouseout":event.toElement,"mouseover":event.fromElement}[event.type];if(relatedTarget){event.relatedTarget=relatedTarget;}
return event;};function stopPropagation(){this.cancelBubble=true;};function preventDefault(){this.returnValue=false;};return{"addEvent":addEvent,"removeEvent":removeEvent};})(),TplFormat:function(_,B){if(arguments.length>1){var F=Ylmf.C.TplFormat,H=/([.*+?^=!:${}()|[\]\/\\])/g,C=(F.left_delimiter||"{").replace(H,"\\$1"),A=(F.right_delimiter||"}").replace(H,"\\$1"),E=F._r1||(F._r1=new RegExp("#"+C+"([^"+C+A+"]+)"+A,"g")),G=F._r2||(F._r2=new RegExp("#"+C+"(\\d+)"+A,"g"));if(typeof(B)=="object")return _.replace(E,function(_,A){var $=B[A];if(typeof $=="function")$=$(A);return typeof($)=="undefined"?"":$;});else if(typeof(B)!="undefined"){var D=Array.prototype.slice.call(arguments,1),$=D.length;return _.replace(G,function(A,_){_=parseInt(_,10);return(_>=$)?A:D[_];})}}
return _;},Trim:function(str){str=str.replace(/(^\u3000+)|(\u3000+$)/g,"");str=str.replace(/(^ +)|( +$)/g,"");return str;},Cookie:{set:function(name,value,expires,path,domain){if(typeof expires=="undefined"){expires=new Date(new Date().getTime()+1000*3600*24*365);}
document.cookie=name+"="+escape(value)+((expires)?"; expires="+expires.toGMTString():"")+((path)?"; path="+path:"; path=/")+((domain)?";domain="+domain:"");},get:function(name){var arr=document.cookie.match(new RegExp("(^| )"+name+"=([^;]*)(;|$)"));if(arr!=null){return unescape(arr[2]);}
return null;},clear:function(name,path,domain){if(this.get(name)){document.cookie=name+"="+((path)?"; path="+path:"; path=/")+((domain)?"; domain="+domain:"")+";expires=Fri, 02-Jan-1970 00:00:00 GMT";}}},Ajax:function(url,callback){var xhr;if(typeof XMLHttpRequest!=='undefined')xhr=new XMLHttpRequest();else{var versions=["Microsoft.XmlHttp","MSXML2.XmlHttp","MSXML2.XmlHttp.3.0","MSXML2.XmlHttp.4.0","MSXML2.XmlHttp.5.0"];for(var i=0,len=versions.length;i<len;i++){try{xhr=new ActiveXObject(versions[i]);break;}
catch(e){}}}
xhr.onreadystatechange=ensureReadiness;function ensureReadiness(){if(xhr.readyState<4){return;}
if(xhr.status!==200){return;}
if(xhr.readyState===4){callback(xhr);}}
xhr.open('GET',url,true);xhr.send('');},GetFocus:function(el){var txt=el.createTextRange();txt.moveStart('character',el.value.length);txt.collapse(true);txt.select();},DomReady:function(fn){if(!Ylmf.C.Browser.ie){document.addEventListener("DOMContentLoaded",fn,false);}
else{window.setTimeout(fn,0);}}}
if(Ylmf.C.Browser.ie6){try{document.execCommand("BackgroundImageCache",false,true);}
catch(e){}};
;Ylmf.D.Sear={bing:{action:"https://cn.bing.com/search",name:"q",btn:"搜索一下",img:["static/images/bing/bing.png","必应"],url:"https://cn.bing.com/",params:{setlang:"zh-hans"}},so360:{action:"https://www.so.com/s",name:"q",btn:"搜索一下",img:["static/images/so360/so360.png","360搜索"],url:"https://www.so.com/",params:{}},toutiao:{action:"https://so.toutiao.com/search",name:"keyword",btn:"搜索一下",img:["static/images/toutiao/toutiao.png","头条搜索"],url:"https://so.toutiao.com/",params:{}},baidu:{action:"https://www.baidu.com/s",name:"wd",btn:"搜索一下",img:["static/images/baidu/baidu.png","百度"],url:"https://www.baidu.com/",params:{}},sogou:{action:"https://www.sogou.com/web",name:"query",btn:"搜索一下",img:["static/images/sogou/sogou.png","搜狗搜索"],url:"https://www.sogou.com/",params:{}},google:{action:"https://www.google.com/search",name:"q",btn:"搜索一下",img:["static/images/google/google.png","Google"],url:"https://www.google.com/",params:{hl:"zh-CN"}},yandex:{action:"https://yandex.com/search/",name:"text",btn:"搜索一下",img:["static/images/yandex/yandex.png","Yandex"],url:"https://yandex.com/",params:{}}}
;Ylmf.M.Calendar=(function(){var lunarInfo=[0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x055c0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04bd7,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63];var Gan=new Array("甲","乙","丙","丁","戊","己","庚","辛","壬","癸");var Zhi=new Array("子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥");var now=new Date();var SY=now.getFullYear();var SM=now.getMonth();var SD=now.getDate();function cyclical(num){return(Gan[num%10]+Zhi[num%12])}
function lYearDays(y){var i,sum=348;for(i=0x8000;i>0x8;i>>=1)
sum+=(lunarInfo[y-1900]&i)?1:0;return(sum+leapDays(y))}
function leapDays(y){if(leapMonth(y))
return((lunarInfo[y-1900]&0x10000)?30:29);else
return(0)}
function leapMonth(y){return(lunarInfo[y-1900]&0xf)}
function monthDays(y,m){return(lunarInfo[y-1900]&(0x10000>>m))?30:29}
function Lunar(objDate){var i,leap=0,temp=0;var baseDate=new Date(1900,0,31);var offset=(objDate-baseDate)/86400000;this.dayCyl=offset+40;this.monCyl=14;for(i=1900;i<2050&&offset>0;i++){temp=lYearDays(i);offset-=temp;this.monCyl+=12}
if(offset<0){offset+=temp;i--;this.monCyl-=12}
this.year=i;this.yearCyl=i-1864;leap=leapMonth(i);this.isLeap=false;for(i=1;i<13&&offset>0;i++){if(leap>0&&i==(leap+1)&&this.isLeap==false){--i;this.isLeap=true;temp=leapDays(this.year)}
else{temp=monthDays(this.year,i)}
if(this.isLeap==true&&i==(leap+1)){this.isLeap=false}
offset-=temp;if(this.isLeap==false){this.monCyl++}}
if(offset==0&&leap>0&&i==leap+1){if(this.isLeap){this.isLeap=false}
else{this.isLeap=true;--i;--this.monCyl}}
if(offset<0){offset+=temp;--i;--this.monCyl}
this.month=i;this.day=offset+1}
function cDay(m,d){var nStr1=['日','一','二','三','四','五','六','七','八','九','十'];var nStr2=['初','十','廿','卅'];var s;if(m>10){s='十'+nStr1[m-10]}
else{s=nStr1[m]}
if(s=='一'){s='正';}
s+='月';switch(d){case 10:s+='初十';break;case 20:s+='二十';break;case 30:s+='三十';break;default:s+=nStr2[Math.floor(d/10)];s+=nStr1[parseInt(d%10)]}
return(s)}
function solarDay2(){var lDObj=new Lunar(new Date(SY,SM,SD));var tt=cDay(lDObj.month,lDObj.day);return(tt)}
function showToday(tpl){var weekStr="日一二三四五六";var template=tpl;var day=Ylmf.C.TplFormat(template,{YY:SY,MM:SM+1,DD:SD,week:weekStr.charAt(now.getDay())});return day;}
function showdate(){SD=SD+1;var m=SM<9?('0'+(SM+1)):SM+1;var d=SD+1<10?('0'+SD):SD;return(SY+'-'+m+'-'+d);}
function cncal(tpl){var template=tpl;var cacal=Ylmf.C.TplFormat(template,{cnday:solarDay2()});return cacal;}
return{day:showToday,cnday:cncal,date:showdate}})();
;Ylmf.M.SearchForm=function(opt){if(!opt)opt={};var tArr=opt.tab,form=opt.form.f,key=opt.form.k,label=opt.form.l,btn=opt.form.b,pix=opt.keyprefix,data=opt.data,active=opt.active||'active',parCache=[];var hInput=form.getElementsByTagName('input'),len=hInput.length;for(var i=0;i<len;i++){if(hInput[i].type=='hidden')parCache.push(hInput[i]);}
var setForm=function(d){form.action=d.action;label.href=d.url;label.getElementsByTagName('img')[0].src=d.img[0];label.getElementsByTagName('img')[0].alt=d.img[1];key.name=d.name;btn.value=d.btn;if(parCache.length>0){for(var i=0;i<parCache.length;i++){var o=parCache[i];o.parentNode.removeChild(o);}
parCache=[];}
var _hPara;for(I in d.params){_hPara=document.createElement('input');_hPara.type='hidden';_hPara.name=I;_hPara.value=d.params[I];form.appendChild(_hPara);parCache.push(_hPara);}
key.focus();}
key.onfocus=function(){if(Ylmf.C.Browser.ie){Ylmf.C.GetFocus(this);}}
var setCurr=function(elem){for(var i=0;i<tArr.length;i++){tArr[i].className='';}
elem.className=active;}
var cBox=Ylmf.C.$ID(pix),cArr=cBox?cBox.getElementsByTagName('div'):[];var keyShow=function(elem){var elem=Ylmf.C.$ID(pix+'_'+elem);for(var i=0;i<cArr.length;i++){cArr[i].style.display='none';}
if(elem){elem.style.display='';}}
for(var i=0;i<tArr.length;i++){var tab=tArr[i];tab.onclick=function(){var rel=this.getAttribute('rel');setForm(data[rel]);setCurr(this);keyShow(rel);}}
btn.onclick=function(){if(Ylmf.C.Trim(key.value)==''){window.open(label.getAttribute('href'));return false;}}};Ylmf.M.Taber=function(opt){if(!opt)opt={};var tArr=opt.tab,active=opt.active||'active',delay=opt.delay||300,cArr=[],timer;for(var i=0;i<tArr.length;i++){var rel=tArr[i].getAttribute('rel');cArr.push(Ylmf.C.$ID(rel));}
var conShow=function(elem){var elem=Ylmf.C.$ID(elem);for(var i=0;i<cArr.length;i++){cArr[i].style.display='none';}
elem.style.display='block';}
var setCurr=function(elem){for(var i=0;i<tArr.length;i++){tArr[i].className='';}
elem.className=active;}
for(var i=0;i<tArr.length;i++){var tab=tArr[i];tab.onclick=function(){if(timer)window.clearTimeout(timer);conShow(this.getAttribute('rel'));setCurr(this);}
tab.onmouseover=function(){var that=this;if(timer)window.clearTimeout(timer);timer=window.setTimeout(function(){conShow(that.getAttribute('rel'));setCurr(that);},delay);}
tab.onmouseout=function(){if(timer)window.clearTimeout(timer);}}}
;Ylmf.M.SetHome=function(obj,hostname){if(!Ylmf.C.Browser.ie){alert("您的浏览器不支持自动设置主页，请使用浏览器菜单手动设置。")
return;}
var host=hostname;if(!host){host=window.location.href;}
obj.style.behavior='url(#default#homepage)';obj.setHomePage(host);}
;Ylmf.M.DateFormat=function(format,day){var day=day||0;var that=new Date(new Date().getTime()+(3600*24*1000)*day);var o={"M+":that.getMonth()+1,"d+":that.getDate(),"h+":that.getHours(),"m+":that.getMinutes(),"s+":that.getSeconds(),"q+":Math.floor((that.getMonth()+3)/3),"S":that.getMilliseconds()}
if(/(y+)/.test(format)){format=format.replace(RegExp.$1,(that.getFullYear()+"").substr(4-RegExp.$1.length));}
for(var k in o){if(new RegExp("("+k+")").test(format)){format=format.replace(RegExp.$1,RegExp.$1.length==1?o[k]:("00"+o[k]).substr((""+o[k]).length));}}
return format;}
;Ylmf.M.SubDrop=function(opt){if(!opt)opt={};var oArr=opt.arr,timer=opt.timer||200,activeContent,hideState=true,delayInterval;var hide=function(){if(hideState&&activeContent){activeContent.style.display='none';}}
for(var i=0;i<oArr.length;i++){var el=oArr[i];el.onmouseover=function(){hide();var box=this.parentNode.getElementsByTagName('div')[0];if(!box){return;}delayInterval=window.setTimeout(function(){box.style.display='block';},timer);activeContent=box;hideState=false;if(!box.onmouseover){box.onmouseover=function(){hideState=false;}
box.onmouseout=function(){hideState=true;window.setTimeout(hide,timer);}}}
el.onmouseout=function(){hideState=true;window.setTimeout(hide,timer);if(delayInterval!=undefined){window.clearTimeout(delayInterval);}}}}
;Ylmf.M.Hover=function(opt){if(!opt)opt={};var arr=opt.arr,hover=opt.cls||'hover';for(var i=0;i<arr.length;i++){arr[i].onmouseover=function(){this.className+=' '+hover;}
arr[i].onmouseout=function(){this.className=this.className.replace(new RegExp(' '+hover+'\\b'),'');}}}
;Ylmf.C.DomReady(function(){var setArr=['setHome1','setHome2'];for(var i=0;i<setArr.length;i++){var obj=Ylmf.C.$ID(setArr[i]);if(obj){obj.onclick=function(){Ylmf.M.SetHome(this,window.location.href);return false;}}}
var dayTpl='#{MM}月#{DD}日 周#{week}';var cnTpl='#{cnday}';Ylmf.C.$ID('JcanDay').innerHTML=Ylmf.M.Calendar.day(dayTpl);Ylmf.C.$ID('JcanDay1').innerHTML=Ylmf.M.Calendar.cnday(cnTpl);Ylmf.M.SearchForm({tab:Ylmf.C.$ID('JsearchTab').getElementsByTagName('li'),form:{f:Ylmf.C.$ID('JsearchForm'),k:Ylmf.C.$ID('JsearchKey'),b:Ylmf.C.$ID('JsearchBtn'),l:Ylmf.C.$ID('JsearchLogo')},data:Ylmf.D.Sear,keyprefix:'sw',active:'current'});Ylmf.M.SubDrop({arr:Ylmf.C.$ID('topsite').getElementsByTagName('em')});var _mon=false,_mBtn=Ylmf.C.$ID('JmoreSear'),_mList=Ylmf.C.$ID('JmoreSearList');if(_mBtn&&_mList){_mBtn.onclick=function(){var s=_mList.style.display;_mList.style.display=(s!='none')?'none':'block';_mon=true;_mBtn.onmouseover=function(){_mon=true;};_mBtn.onmouseout=function(){_mon=false;};};Ylmf.C.Event.addEvent(document,'click',function(){if(!_mon){_mList.style.display='none';}});}
if(Ylmf.C.Browser.ie6){Ylmf.M.Hover({arr:Ylmf.C.$ID('JspecTool').getElementsByTagName('li'),cls:'hover'});}});
