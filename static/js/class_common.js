/* 分类页面引入jQuery库
 * 此文件为分类面页面的公用函数
 * 时间 2011-12-15
 */
/* 静态资源根：按本 JS 的加载地址自动推算，兼容根目录页与任意深度的内页 */
var PAGE_STATIC = (function(){
    var s = (document.currentScript && document.currentScript.src) || '';
    if(!s){
        var a = document.getElementsByTagName('script');
        s = (a.length && a[a.length - 1].src) || '';
    }
    s = s.replace(/js\/[^\/]*$/, '');
    return s || 'static/';
})();
$(function(){  
    //搜索切换
    Page.SearchForm({
        tab : $('#JsearchTab').find('input'),
        form : {
            f : $('#JsearchForm').get(0),
            k : $('#JsearchKey').get(0),
            b : $('#JsearchBtn').get(0),
            l : $('#JsearchLogo').get(0)
        },
        data : Page.Soso
    });
    //设为首页
    var setHomeObj = $('#setHome1').get(0);
    $('#setHome1').click(function(){
        Page.SetHome(setHomeObj,window.location.href);
        return false;
    });
    $(window).scroll(function(){
        $(document).scrollTop()>0?$("#JgoTop").show():$("#JgoTop").hide();
    });
    Page.goTop();
    if($(document).scrollTop()<=0){
        $("#JgoTop").hide();
    }
});
//搜索表单
var Page = {};
Page.SearchForm = function(opt){
    if(!opt) opt={};
    var tArr = opt.tab,
        tLen = tArr.length,
        form = opt.form.f,
        key = opt.form.k,
        label = opt.form.l,
        btn = opt.form.b,
        data = opt.data,
        parCache = [];
    var hInput = form.getElementsByTagName('input'),
        len = hInput.length;
    for(var i=0;i<len;i++){
        if(hInput[i].type == 'hidden') parCache.push(hInput[i]);
    }
    var setForm = function(d){
        form.action = d.action;
        label.href = d.url;
        label.getElementsByTagName('img')[0].src = d.img[0];
        label.getElementsByTagName('img')[0].alt = d.img[1];
        key.name = d.name;
        btn.value = d.btn;
        if(parCache.length>0){
            for(var i=0;i<parCache.length;i++){
                var o = parCache[i];
                o.parentNode.removeChild(o);
            }
            parCache = [];
        }
        var _hPara;
        for(I in d.params){
            _hPara = document.createElement('input');
            _hPara.type = 'hidden';
            _hPara.name = I;
            _hPara.value = d.params[I];
            form.appendChild(_hPara);
            parCache.push(_hPara);
        }
    }
    //初始化
    for(var i=0;i<tLen;i++){
        var chk = tArr[i].getAttribute('checked');
        if(chk){
            setForm(data[tArr[i].getAttribute('rel')]);
        }
    }
    for(var i=0;i<tLen;i++){
        var tab = tArr[i];
        tab.onclick = function(){
            var rel = this.getAttribute('rel');
            setForm(data[rel]);
        }
    }
    btn.onclick = function(){
        if($.trim(key.value) == ''){
            window.open(label.getAttribute('href'));
            return false;
        }
    }
};
//数据配置 Data
Page.Soso = {
    bing: {
        action: "https://cn.bing.com/search",
        name: "q",
        url: "https://cn.bing.com/",
        img: [PAGE_STATIC + "images/bing/bing.png", "\u5fc5\u5e94"],
        btn: "\u641c\u7d22",
        params: {
            setlang: "zh-hans"
        }
    },
    so360: {
        action: "https://www.so.com/s",
        name: "q",
        url: "https://www.so.com/",
        img: [PAGE_STATIC + "images/so360/so360.png", "360"],
        btn: "\u641c\u7d22",
        params: {
        }
    },
    toutiao: {
        action: "https://so.toutiao.com/search",
        name: "keyword",
        url: "https://so.toutiao.com/",
        img: [PAGE_STATIC + "images/toutiao/toutiao.png", "\u5934\u6761"],
        btn: "\u641c\u7d22",
        params: {
        }
    },
    baidu: {
        action: "https://www.baidu.com/s",
        name: "wd",
        url: "https://www.baidu.com/",
        img: [PAGE_STATIC + "images/baidu/baidu.png", "\u767e\u5ea6"],
        btn: "\u641c\u7d22",
        params: {
        }
    },
    sogou: {
        action: "https://www.sogou.com/web",
        name: "query",
        url: "https://www.sogou.com/",
        img: [PAGE_STATIC + "images/sogou/sogou.png", "\u641c\u72d7"],
        btn: "\u641c\u7d22",
        params: {
        }
    },
    google: {
        action: "https://www.google.com/search",
        name: "q",
        url: "https://www.google.com/",
        img: [PAGE_STATIC + "images/google/google.png", "Google"],
        btn: "\u641c\u7d22",
        params: {
            hl: "zh-CN"
        }
    },
    yandex: {
        action: "https://yandex.com/search/",
        name: "text",
        url: "https://yandex.com/",
        img: [PAGE_STATIC + "images/yandex/yandex.png", "Yandex"],
        btn: "\u641c\u7d22",
        params: {
        }
    }
}
Page.SetHome = function(obj,hostname){
    if(!$.browser.msie){
        alert("\u60a8\u7684\u6d4f\u89c8\u5668\u4e0d\u652f\u6301\u81ea\u52a8\u8bbe\u7f6e\u4e3b\u9875\uff0c\u8bf7\u4f7f\u7528\u6d4f\u89c8\u5668\u83dc\u5355\u624b\u52a8\u8bbe\u7f6e\u3002")
        return;
    }
    var host = hostname;
    if(!host){
        host = window.location.href;
    }
    obj.style.behavior = 'url(#default#homepage)';
    obj.setHomePage(host);
}
Page.goTop = function(){
    $("#JgoTop a").click(function() {
        var doc = $(document).find("html,body");
        if (doc.filter(":animated").size()) {
            doc.stop()
        }
        doc.animate({
            scrollTop: 0
        },
        600);
        return false;
    });
}
 