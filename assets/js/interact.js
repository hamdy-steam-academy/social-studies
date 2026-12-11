/* ============================================================
   العناصر التفاعلية
   ============================================================ */
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs){
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function $(s, r){ return (r||document).querySelector(s); }
  function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  /* ---------- خريطة إفريقيا ---------- */
  var Z = {
    rain: [
      [[9,4],[16,5],[25,4],[29,0],[27,-6],[22,-9],[15,-7],[11,-3]],
      [[-3.5,7],[-0.5,8],[3,6.5],[4,4.5],[0,4],[-3,5]],
      [[47,-14],[50,-16],[49.5,-21],[46.5,-22],[46,-17]]
    ],
    med: [
      [[-9,33],[-5,35.5],[3,36.8],[10,36.5],[11,33.5],[20,32],[25,31.5],[32,31],[32,29.5],[25,29.5],[15,30.5],[8,32],[0,33],[-6,31.5]],
      [[17.5,-31.5],[19,-34.4],[23,-34.6],[26,-33.8],[25,-31.5],[21,-30.8]]
    ]
  };
  function px(lon){ return 12 + (lon+20)*4.1; }
  function py(lat){ return 10 + (44-lat)*4.1; }
  function poly(pts){ return 'M' + pts.map(function(p){ return px(p[0]).toFixed(1)+' '+py(p[1]).toFixed(1); }).join(' L') + ' Z'; }

  var ZONES = {
    rain: { name:'الغابات المدارية المطيرة', color:'#2f7d57',
      rows:[['الموقع','بين دائرتي عرض ١٠° شمالًا و١٠° جنوبًا'],
            ['أين في إفريقيا؟','شمال حوض نهر الكونغو وسط القارة، وساحل غانا غربها، والجزء الشرقي من مدغشقر'],
            ['المناخ','أمطار غزيرة وحرارة مرتفعة طوال العام ⇒ مدى حراري سنوي منخفض'],
            ['النبات','كثيف متشابك الأغصان + نباتات متسلقة وطفيلية'],
            ['الحيوان','قردة وتماسيح ونمور وأفاعي وحشرات مثل النمل الأبيض']] },
    med: { name:'غابات البحر المتوسط', color:'#c9a227',
      rows:[['الموقع','بين دائرتي عرض ٣٠° و٤٥° شمالًا وجنوبًا'],
            ['أين في إفريقيا؟','طول الساحل الشمالي الغربي للقارة، ومنطقة الكاب في أقصى جنوب غربها'],
            ['المناخ','صيف حار جاف، شتاء دافئ ممطر، والأمطار تقل كلما اتجهنا شرقًا'],
            ['النبات','دائم الخضرة ٥–٢٠ مترًا، جذور عميقة وأوراق شمعية صغيرة'],
            ['الحيوان','أغنام وماعز وثعالب وذئاب وطيور وقوارض']] }
  };

  SS.widgets = SS.widgets || {};

  SS.widgets.map = function(host, focus){
    var w = 332, h = 356;
    var s = svgEl('svg', {viewBox:'0 0 '+w+' '+h, role:'img', 'aria-label':'خريطة توزيع نظم الغابات في إفريقيا'});
    s.appendChild(svgEl('defs', {}));
    var defs = s.firstChild;
    defs.innerHTML = '<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2033"/><stop offset="1" stop-color="#08161f"/></linearGradient>' +
                     '<linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c3853"/><stop offset="1" stop-color="#152b41"/></linearGradient>';

    s.appendChild(svgEl('rect', {x:0,y:0,width:w,height:h,fill:'url(#sea)'}));

    // خطوط العرض
    var late = [];
    [[23.5,'مدار السرطان'],[0,'دائرة الاستواء'],[-23.5,'مدار الجدي']].forEach(function(g){
      var y = py(g[0]);
      s.appendChild(svgEl('line', {x1:6,y1:y,x2:w-4,y2:y,stroke:'#5d7f9e','stroke-width':'0.8','stroke-dasharray':'4 4',opacity:'.9'}));
      var t = svgEl('text', {x:6,y:y-3,'text-anchor':'end',class:'maplab g',style:'direction:rtl'});
      t.textContent = g[1]; late.push(t);
    });

    // القارة
    (SS.AFRICA_LAND||[]).forEach(function(d){
      s.appendChild(svgEl('path', {d:d, fill:'url(#land)', stroke:'#41637f','stroke-width':'0.9','stroke-linejoin':'round'}));
    });

    // المناطق
    function zonePath(pts, zone, active){
      var p = svgEl('path', {d:poly(pts), fill:ZONES[zone].color, opacity: active?'0.78':'0.28',
        stroke:ZONES[zone].color, 'stroke-width':'0.9', class:'mapzone', 'data-zone':zone, tabindex:'0', role:'button'});
      p.setAttribute('aria-label', ZONES[zone].name);
      s.appendChild(p);
      return p;
    }
    Z.rain.forEach(function(z){ zonePath(z,'rain', focus==='rain'); });
    Z.med.forEach(function(z){ zonePath(z,'med', focus==='med'); });

    // علامات
    var marks = [
      ['حوض نهر الكونغو', 19, -1, 'rain'],
      ['ساحل غانا', -1, 6.5, 'rain'],
      ['مدغشقر', 48.5, -19, 'rain'],
      ['منطقة الكاب', 22, -33, 'med'],
      ['الساحل الشمالي الغربي', -2, 33.5, 'med']
    ];
    marks.forEach(function(m){
      var g = svgEl('g', {class:'mapzone','data-zone':m[3], tabindex:'0', role:'button'});
      g.setAttribute('aria-label', m[0]);
      g.appendChild(svgEl('circle', {cx:px(m[1]), cy:py(m[2]), r:'3.1', fill:'#f4e4b6', stroke:'#0b1a2b','stroke-width':'1'}));
      s.appendChild(g);
    });

    // تسميات المحيطات والبحار
    function lab(txt, lon, lat, cls, rot){
      var t = svgEl('text', {x:px(lon), y:py(lat), class:'maplab '+(cls||'')});
      if (rot) t.setAttribute('transform','rotate('+rot+' '+px(lon)+' '+py(lat)+')');
      t.textContent = txt; s.appendChild(t); return t;
    }
    lab('البحر المتوسط', 6, 37.6, 'big');
    lab('المحيط الأطلنطي', -6, -29, 'big', 0);
    lab('المحيط الهندي', 49, -10, 'big', 66);
    lab('أوروبا', 10, 41);
    lab('آسيا', 38, 36);
    lab('حوض نهر الكونغو', 20, -4.5, 'b');
    lab('ساحل غانا', -1, 9.4, 'b');
    lab('مدغشقر', 48.5, -25.5, 'b');
    lab('منطقة الكاب', 24.5, -36.6, 'b');
    late.forEach(function(n){ s.appendChild(n); });

    host.appendChild(s);

    // لوحة المعلومات
    var panel = document.createElement('div');
    panel.className = 'panel';
    host.appendChild(panel);

    function show(zone){
      var z = ZONES[zone]; if(!z) return;
      panel.innerHTML = '<h4>'+z.name+'</h4>' + z.rows.map(function(r){
        return '<div><span class="k">'+r[0]+':</span> '+r[1]+'</div>';
      }).join('');
      Array.prototype.forEach.call(s.querySelectorAll('.mapzone'), function(n){
        n.classList.toggle('sel', n.getAttribute('data-zone')===zone);
      });
    }
    Array.prototype.forEach.call(s.querySelectorAll('.mapzone'), function(n){
      n.addEventListener('click', function(){ show(n.getAttribute('data-zone')); });
      n.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); show(n.getAttribute('data-zone')); } });
    });
    show(focus==='med' ? 'med' : 'rain');
  };

  /* ---------- غابة: كثافة الأشجار والضوء ---------- */
  SS.widgets.canopy = function(host){
    var w = 330, h = 210;
    var s = svgEl('svg', {viewBox:'0 0 '+w+' '+h, role:'img', 'aria-label':'مقطع في الغابة المدارية المطيرة'});
    var defs = svgEl('defs', {}); defs.innerHTML = '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2135"/><stop offset="1" stop-color="#123049"/></linearGradient>';
    s.appendChild(defs);
    s.appendChild(svgEl('rect',{x:0,y:0,width:w,height:h,fill:'url(#sky)'}));
    s.appendChild(svgEl('rect',{x:0,y:h-38,width:w,height:38,fill:'#2a2116'}));
    s.appendChild(svgEl('line',{x1:0,y1:h-38,x2:w,y2:h-38,stroke:'#4a3a25','stroke-width':'1.2'}));

    // الشمس
    var sun = svgEl('g', {});
    sun.appendChild(svgEl('circle',{cx:44,cy:32,r:14,fill:'#f0c95a',opacity:'.95'}));
    for (var i=0;i<8;i++){
      var a = i*Math.PI/4;
      sun.appendChild(svgEl('line',{x1:44+Math.cos(a)*18,y1:32+Math.sin(a)*18,x2:44+Math.cos(a)*25,y2:32+Math.sin(a)*25,stroke:'#f0c95a','stroke-width':'1.6',opacity:'.7'}));
    }
    s.appendChild(sun);

    var beams = svgEl('g',{});
    s.appendChild(beams);
    var trees = svgEl('g',{});
    s.appendChild(trees);
    var climb = svgEl('g',{});
    s.appendChild(climb);

    var groundLight = svgEl('rect',{x:0,y:h-38,width:w,height:38,fill:'#f0c95a',opacity:'0'});
    s.appendChild(groundLight);
    var label = svgEl('text',{x:w/2,y:h-12,'text-anchor':'middle',class:'maplab',style:'font-size:8px'});
    label.textContent = 'أرض الغابة';
    s.appendChild(label);

    host.appendChild(s);

    var ctrl = document.createElement('div');
    ctrl.className = 'ctrl';
    ctrl.innerHTML = '<label>كثافة الأشجار <b id="dens-v">٧٠٪</b></label><input type="range" id="dens" min="20" max="100" value="70" step="5" aria-label="كثافة الأشجار">';
    host.appendChild(ctrl);
    var ro = document.createElement('div');
    ro.className = 'readout';
    ro.innerHTML = '<div class="ro"><span>الضوء الواصل إلى الأرض</span><b id="light-v">٣٠٪</b></div>' +
                   '<div class="ro"><span>حالة الغابة</span><b id="state-v" style="font-size:12.5px">كثيفة</b></div>';
    host.appendChild(ro);
    var note = document.createElement('div');
    note.className = 'panel';
    host.appendChild(note);

    function draw(v){
      trees.innerHTML = ''; beams.innerHTML = ''; climb.innerHTML = '';
      var n = Math.round(3 + v/13);
      var canopy = 0.55 + v/200;
      var light = Math.max(0, Math.round(100 - v*0.95));
      for (var i=0;i<n;i++){
        var x = 18 + i*(w-36)/(n-1 || 1);
        var th = 62 + (i%3)*10;
        var g = svgEl('g',{});
        g.appendChild(svgEl('rect',{x:x-3.2,y:h-38-th,width:6.4,height:th,fill:'#3c2d1c',rx:'1.5'}));
        g.appendChild(svgEl('ellipse',{cx:x,cy:h-38-th,rx:26*canopy+10,ry:20*canopy+7,fill:'#1f6a45',opacity:'.95'}));
        g.appendChild(svgEl('ellipse',{cx:x-9,cy:h-38-th-8,rx:16*canopy+6,ry:13*canopy+5,fill:'#2b8054',opacity:'.9'}));
        trees.appendChild(g);
      }
      // أشعة الشمس
      for (var j=0;j<5;j++){
        var bx = 34 + j*26;
        beams.appendChild(svgEl('line',{x1:bx,y1:44,x2:bx+8,y2:h-40,stroke:'#f0c95a','stroke-width':'1.4',opacity:String(0.06+light/380)}));
      }
      // نباتات متسلقة عند الكثافة العالية
      if (v >= 55){
        for (var k=0;k<3;k++){
          var cx = 60 + k*95;
          climb.appendChild(svgEl('path',{d:'M'+cx+' '+(h-38)+' q 10 -40 -4 -70',stroke:'#79b98e','stroke-width':'1.6',fill:'none'}));
          climb.appendChild(svgEl('path',{d:'M'+(cx+22)+' '+(h-38)+' q -12 -34 4 -58',stroke:'#79b98e','stroke-width':'1.4',fill:'none'}));
        }
      }
      groundLight.setAttribute('opacity', String(light/220));
      $('#dens-v', ctrl).textContent = ar(v)+'٪';
      $('#light-v', ro).textContent = ar(light)+'٪';
      var st = v>=70 ? 'كثيفة جدًا' : (v>=50 ? 'كثيفة' : 'مفتوحة');
      $('#state-v', ro).textContent = st;
      if (v >= 55){
        note.innerHTML = '<h4>الضوء لا يصل إلى أرض الغابة</h4><div>لأن الأشجار كثيفة ومتشابكة الأغصان، لذلك تكثر <b style="color:#e3c66d">النباتات المتسلقة</b> التي تصعد على الأشجار بحثًا عن الضوء، و<b style="color:#e3c66d">النباتات الطفيلية</b> التي تعيش على غيرها.</div>';
      } else {
        note.innerHTML = '<h4>غابة أقل كثافة</h4><div>يصل الضوء إلى الأرض فتقل الحاجة إلى النباتات المتسلقة والطفيلية. وهذا يوضح لماذا ترتبط كثافة الأشجار بتنوع النبات في الغابة.</div>';
      }
    }
    $('#dens', ctrl).addEventListener('input', function(e){ draw(+e.target.value); });
    draw(70);
  };

  /* ---------- مقارنة المناخ ---------- */
  SS.widgets.climate = function(host){
    var DATA = {
      rain: { name:'الغابات المدارية المطيرة', rain:[10,10,10,10,10,10,10,10,10,10,10,10], temp:[9,9,9,9,9,9,9,9,9,9,9,9],
        lines:['أمطار غزيرة طوال العام','حرارة مرتفعة طوال العام','مدى حراري سنوي منخفض','رطوبة نسبية مرتفعة لكثرة التبخر','ضغط جوي منخفض ورياح ساكنة نسبيًا'] },
      med: { name:'غابات البحر المتوسط', rain:[8,7,6,4,2,1,0,0,1,3,6,8], temp:[6,7,9,11,13,14,14,14,12,9,7,6],
        lines:['صيف حار وجاف','شتاء دافئ وممطر','الأمطار تقل كلما اتجهنا شرقًا','الشتاء هو فصل النمو الحقيقي للنباتات'] }
    };
    var seg = document.createElement('div');
    seg.className = 'seg';
    seg.innerHTML = '<button data-k="rain" class="on">الغابات المدارية المطيرة</button><button data-k="med">غابات البحر المتوسط</button>';
    host.appendChild(seg);

    var stage = document.createElement('div');
    stage.className = 'stage';
    stage.style.marginTop = '10px';
    host.appendChild(stage);

    var legend = document.createElement('div');
    legend.id = 'cl-legend';
    legend.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:#9fb3c8;margin-top:8px';
    host.appendChild(legend);
    var note = document.createElement('div');
    note.style.cssText = 'font-size:11px;line-height:1.6;color:#8fa6bd;margin-top:6px';
    note.textContent = 'نمط تخطيطي: يوضح شكل توزيع الأمطار والحرارة على شهور السنة، وليس أرقامًا مقاسة.';
    host.appendChild(note);
    var panel = document.createElement('div');
    panel.className = 'panel';
    host.appendChild(panel);

    var M = ['ي','ف','م','أ','م','ن','ل','غ','س','ك','ب','د'];
    function draw(k){
      var d = DATA[k], w = 330, h = 168, pad = 16, base = h-26, top = 18;
      var s = svgEl('svg',{viewBox:'0 0 '+w+' '+h, role:'img','aria-label':'رسم مقارنة المناخ'});
      s.appendChild(svgEl('rect',{x:0,y:0,width:w,height:h,fill:'#08111c'}));
      // خطوط أفقية
      for (var g=0; g<4; g++){
        var y = top + g*(base-top)/3;
        s.appendChild(svgEl('line',{x1:pad,y1:y,x2:w-pad,y2:y,stroke:'#1b3049','stroke-width':'1'}));
      }
      var bw = (w-pad*2)/12;
      // أعمدة الأمطار
      d.rain.forEach(function(v,i){
        var bh = (v/10)*(base-top);
        s.appendChild(svgEl('rect',{x:pad+i*bw+2.5,y:base-bh,width:bw-5,height:bh,fill:'#3f8fc4',opacity:'.85',rx:'2'}));
      });
      // خط الحرارة
      var pts = d.temp.map(function(v,i){
        var x = pad+i*bw+bw/2, y = base - (v/15)*(base-top);
        return [x,y];
      });
      s.appendChild(svgEl('polyline',{points:pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' '),fill:'none',stroke:'#e3c66d','stroke-width':'2','stroke-linejoin':'round'}));
      pts.forEach(function(p){ s.appendChild(svgEl('circle',{cx:p[0],cy:p[1],r:'1.9',fill:'#e3c66d'})); });
      // الشهور
      M.forEach(function(m,i){
        var t = svgEl('text',{x:pad+i*bw+bw/2,y:h-9,'text-anchor':'middle',class:'maplab',style:'font-size:7px'});
        t.textContent = m; s.appendChild(t);
      });
      // مفتاح
      var lg = svgEl('text',{x:pad,y:12,class:'maplab',style:'font-size:7px'});
      lg.textContent = ''; s.appendChild(lg);
      // مفتاح الرسم أسفل الصفحة
      stage.innerHTML = ''; stage.appendChild(s);
      var lg = document.getElementById('cl-legend');
      if (lg) lg.innerHTML = '<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:10px;height:10px;background:#3f8fc4;display:inline-block;border-radius:2px"></i>الأمطار</span><span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:2px;background:#e3c66d;display:inline-block"></i>الحرارة</span><span>الشهور من يناير إلى ديسمبر</span>';

      panel.innerHTML = '<h4>'+d.name+'</h4><ul>' + d.lines.map(function(l){ return '<li>'+l+'</li>'; }).join('') + '</ul>';
      Array.prototype.forEach.call(seg.children, function(b){ b.classList.toggle('on', b.getAttribute('data-k')===k); });
    }
    seg.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return;
      draw(b.getAttribute('data-k'));
    });
    draw('rain');
  };

  /* ---------- تكيّف شجرة البحر المتوسط ---------- */
  SS.widgets.tree = function(host){
    var w = 330, h = 220;
    var s = svgEl('svg',{viewBox:'0 0 '+w+' '+h, role:'img','aria-label':'تكيّف أشجار البحر المتوسط'});
    s.appendChild(svgEl('rect',{x:0,y:0,width:w,height:h,fill:'#0b2033'}));
    s.appendChild(svgEl('rect',{x:0,y:h-58,width:w,height:58,fill:'#3a2a1a'}));
    s.appendChild(svgEl('line',{x1:0,y1:h-58,x2:w,y2:h-58,stroke:'#5a4529','stroke-width':'1.4'}));
    // جذور عميقة
    var roots = svgEl('g',{});
    [[-1,-14],[-1,16],[0,-30],[0,32]].forEach(function(r,i){
      roots.appendChild(svgEl('path',{d:'M165 '+(h-58)+' q '+(r[0]*10+i*3)+' 30 '+(r[1])+' 52',stroke:'#8a6a3f','stroke-width':'2.4',fill:'none','stroke-linecap':'round'}));
    });
    s.appendChild(roots);
    // الجذع
    s.appendChild(svgEl('path',{d:'M160 '+(h-58)+' l3 -62 h6 l3 62 z',fill:'#7a5c34'}));
    // التاج
    s.appendChild(svgEl('ellipse',{cx:166,cy:78,rx:62,ry:30,fill:'#2f7d57'}));
    s.appendChild(svgEl('ellipse',{cx:120,cy:92,rx:30,ry:18,fill:'#2b8054'}));
    s.appendChild(svgEl('ellipse',{cx:212,cy:92,rx:30,ry:18,fill:'#2b8054'}));
    s.appendChild(svgEl('text',{x:166,y:44,'text-anchor':'middle',class:'maplab',style:'font-size:8px'}).cloneNode(false));
    var cap = svgEl('text',{x:166,y:44,'text-anchor':'middle',class:'maplab',style:'font-size:8px'});
    cap.textContent = 'تاج مظلي الشكل'; s.appendChild(cap);
    // نقاط تفاعل
    function spot(x,y,label,n){
      var g = svgEl('g',{class:'mapzone',tabindex:'0',role:'button'});
      g.appendChild(svgEl('circle',{cx:x,cy:y,r:'11',fill:'#c9a227',opacity:'.92'}));
      var t = svgEl('text',{x:x,y:y+3.6,'text-anchor':'middle',style:'font-size:10px;fill:#101c2b;font-weight:700'});
      t.textContent = n; g.appendChild(t);
      g.setAttribute('aria-label', label);
      g.addEventListener('click', function(){ show(label); });
      g.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); show(label);} });
      s.appendChild(g);
    }
    spot(240,70,'leaf','١');
    spot(196,h-30,'root','٢');
    host.appendChild(s);

    var panel = document.createElement('div');
    panel.className = 'panel';
    host.appendChild(panel);
    var INFO = {
      leaf: ['الأوراق صغيرة ومغطاة بطبقة شمعية','لتقليل الفاقد بالنتح في الصيف الحار الجاف، فتحتفظ الشجرة بالماء. وهي دائمة الخضرة طوال العام لأنها تتكيف مع الظروف المناخية.'],
      root: ['الجذور عميقة','تصل إلى الماء في عمق التربة، فتستطيع الشجرة أن تعيش في فصل الصيف الجاف عندما تقل الأمطار.']
    };
    function show(k){
      var d = INFO[k]; if(!d) return;
      panel.innerHTML = '<h4>'+d[0]+'</h4><div>'+d[1]+'</div>';
    }
    show('leaf');
  };

  /* ---------- ألوان التربة ---------- */
  SS.widgets.soil = function(host){
    var SOILS = [
      {c:'#241d17', n:'سوداء', d:'تربة خصبة لارتفاع نسبة المواد العضوية المتحللة.'},
      {c:'#a8452c', n:'حمراء', d:'غنية بأكسيد الحديد، ولهذا يكون لونها أحمر.'},
      {c:'#7a5a34', n:'بنية', d:'ترتفع بها نسبة المواد العضوية غير مكتملة التحلل.'},
      {c:'#ddd6c4', n:'بيضاء', d:'ترتفع بها نسبة السيليكا والمواد الجيرية.'}
    ];
    var wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:10px';
    var panel = document.createElement('div');
    panel.className = 'panel';
    SOILS.forEach(function(s, i){
      var b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'border:1.5px solid #2b435e;border-radius:10px;padding:7px 3px;background:#0f1e2e;color:#cfdbe8;font-size:11.5px;cursor:pointer;font-family:inherit;line-height:1.4';
      b.innerHTML = '<span style="display:block;height:26px;border-radius:6px;background:'+s.c+';margin-bottom:5px"></span>'+s.n;
      b.addEventListener('click', function(){
        Array.prototype.forEach.call(wrap.children, function(x){ x.style.borderColor = '#2b435e'; });
        b.style.borderColor = '#e3c66d';
        panel.innerHTML = '<h4>تربة '+s.n+'</h4><div>'+s.d+'</div>';
      });
      wrap.appendChild(b);
    });
    host.appendChild(wrap);
    host.appendChild(panel);
    panel.innerHTML = '<h4>لماذا تختلف ألوان التربة؟</h4><div>يختلف لون التربة تبعًا لمكوناتها المعدنية والعضوية وظروف تكوينها. اضغط على أي لون لتعرف سببه.</div>';
  };

  /* ---------- ترتيب مكونات النظام البيئي ---------- */
  SS.widgets.sorteco = function(host){
    var ITEMS = [
      {t:'نباتات', k:'live'}, {t:'حيوانات', k:'live'}, {t:'فطريات وبكتيريا', k:'live'},
      {t:'مياه', k:'dead'}, {t:'حرارة', k:'dead'}, {t:'أمطار', k:'dead'}, {t:'رياح', k:'dead'},
      {t:'رطوبة', k:'dead'}, {t:'تربة', k:'dead'}, {t:'تضاريس', k:'dead'}, {t:'صخور', k:'dead'}
    ];
    var pool = document.createElement('div'); pool.className = 'pool';
    var bins = document.createElement('div'); bins.className = 'bins';
    bins.innerHTML = '<div class="bin" data-k="live"><h4>مكونات حية</h4><div class="items"></div></div>' +
                     '<div class="bin" data-k="dead"><h4>مكونات غير حية</h4><div class="items"></div></div>';
    var actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
    actions.innerHTML = '<button class="btn sm" id="chk" style="background:#c9a227;border-color:#c9a227">تحقق</button><button class="btn sm ghost" id="rst" style="color:#9fb3c8;border-color:#2b435e">إعادة</button>';
    var msg = document.createElement('div');
    msg.className = 'panel';
    msg.innerHTML = '<h4>كيف تلعب؟</h4><div>اضغط على أي بطاقة لتحديدها، ثم اضغط على الصندوق الذي تظنه صحيحًا. اضغط «تحقق» لترى النتيجة.</div>';

    host.appendChild(pool); host.appendChild(bins); host.appendChild(actions); host.appendChild(msg);

    var sel = null, placed = {};
    function makeChip(it, i){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pchip'; b.textContent = it.t; b.setAttribute('data-i', i);
      b.addEventListener('click', function(e){
        e.stopPropagation();
        if (b.parentNode.classList.contains('items')){ // إرجاع
          pool.appendChild(b); delete placed[i]; b.className = 'pchip'; return;
        }
        Array.prototype.forEach.call(pool.children, function(c){ c.classList.remove('sel'); });
        b.classList.add('sel'); sel = b;
      });
      return b;
    }
    ITEMS.forEach(function(it,i){ pool.appendChild(makeChip(it,i)); });

    bins.addEventListener('click', function(e){
      var bin = e.target.closest('.bin'); if(!bin || !sel) return;
      bin.querySelector('.items').appendChild(sel);
      placed[sel.getAttribute('data-i')] = bin.getAttribute('data-k');
      sel.classList.remove('sel'); sel = null;
    });

    actions.addEventListener('click', function(e){
      if (e.target.id === 'rst'){
        Object.keys(placed).forEach(function(){});
        Array.prototype.slice.call(bins.querySelectorAll('.pchip')).forEach(function(c){ pool.appendChild(c); c.className = 'pchip'; });
        placed = {}; msg.innerHTML = '<h4>من جديد</h4><div>رتّب البطاقات من جديد.</div>'; return;
      }
      if (e.target.id === 'chk'){
        var ok = 0, tot = ITEMS.length, unanswered = 0;
        Array.prototype.forEach.call(bins.querySelectorAll('.pchip'), function(c){
          var i = +c.getAttribute('data-i');
          var k = placed[i];
          if (!k){ unanswered++; return; }
          if (k === ITEMS[i].k){ c.className = 'pchip ok'; ok++; }
          else c.className = 'pchip no';
        });
        unanswered = pool.querySelectorAll('.pchip').length;
        msg.innerHTML = '<h4>النتيجة: '+ar(ok)+' من '+ar(tot)+'</h4><div>' +
          (unanswered ? 'بقيت '+ar(unanswered)+' بطاقة في المنتصف. ' : '') +
          (ok === tot ? 'ممتاز! كل المكونات في مكانها: الحية هي النباتات والحيوانات والكائنات الدقيقة، وغير الحية هي المياه وعناصر المناخ والتربة والتضاريس.' :
           'البطاقات الحمراء في المكان الخطأ. تذكر: الحية كائنات تنمو وتتنفس، وغير الحية عناصر لا حياة فيها مثل المياه والمناخ والتربة.') + '</div>';
      }
    });
  };

  /* ---------- أنواع النظم البيئية ---------- */
  SS.widgets.typeseco = function(host){
    var TYPES = {
      land: {n:'نظم أرضية (برية)', items:['الغابات','الحشائش','الصحاري']},
      water: {n:'نظم مائية', items:['نظم المياه العذبة','نظم المياه المالحة']},
      human: {n:'نظم بشرية', items:['المناطق العمرانية','الأراضي الزراعية']}
    };
    var seg = document.createElement('div');
    seg.className = 'seg';
    seg.innerHTML = '<button data-k="land" class="on">أرضية</button><button data-k="water">مائية</button><button data-k="human">بشرية</button>';
    host.appendChild(seg);
    var panel = document.createElement('div');
    panel.className = 'panel';
    host.appendChild(panel);
    function draw(k){
      var t = TYPES[k];
      panel.innerHTML = '<h4>'+t.n+'</h4><ul>' + t.items.map(function(x){ return '<li>'+x+'</li>'; }).join('') + '</ul>';
      Array.prototype.forEach.call(seg.children, function(b){ b.classList.toggle('on', b.getAttribute('data-k')===k); });
    }
    seg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(b) draw(b.getAttribute('data-k')); });
    draw('land');
  };

  /* ---------- الأخطار ---------- */
  SS.widgets.danger = function(host){
    var D = [
      {t:'إزالة الغابات', c:'قطع الأشجار لبيع أخشابها واستخدامها وقودًا، وتحويل أرض الغابة إلى أرض زراعية.', r:'سجلت إفريقيا أعلى معدل خسارة في مساحة الغابات على مستوى العالم.'},
      {t:'الحرائق', c:'تحدث غالبًا بسبب التغير المناخي مثل ارتفاع درجة الحرارة.', r:'بلغت مساحات الغابات المحترقة في إفريقيا (٢٠٠١–٢٠١٨) أكثر من ثلثي المساحات المحترقة في العالم.'},
      {t:'الجفاف', c:'قلة سقوط الأمطار في بعض السنوات، وتتعرض له غابات البحر المتوسط في إفريقيا.', r:'زيادة موت الأشجار وتدهور التربة.'},
      {t:'الانقراض', c:'التغير المناخي والصيد الجائر والتوسع الزراعي والعمراني.', r:'تتعرض أنواع كثيرة من الحيوانات لخطر الانقراض، فيختل النظام البيئي.'}
    ];
    var wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid;gap:8px;margin-top:10px';
    D.forEach(function(d,i){
      var box = document.createElement('div');
      box.style.cssText = 'background:#0f1e2e;border:1px solid #2b435e;border-radius:11px;overflow:hidden';
      var b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'width:100%;display:flex;align-items:center;gap:9px;background:none;border:0;padding:10px 12px;color:#e6eef6;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer;text-align:right';
      b.innerHTML = '<span style="flex:0 0 22px;height:22px;border-radius:50%;background:#c9a227;color:#101c2b;display:grid;place-items:center;font-size:11px">'+ar(i+1)+'</span><span style="flex:1">'+d.t+'</span><span style="color:#8fa4b9;font-size:11px">اضغط</span>';
      var body = document.createElement('div');
      body.style.cssText = 'display:none;padding:0 12px 11px;font-size:12.5px;line-height:1.8;color:#cfdbe8';
      body.innerHTML = '<div><b style="color:#e3c66d">السبب: </b>'+d.c+'</div><div style="margin-top:4px"><b style="color:#e3c66d">النتيجة: </b>'+d.r+'</div>';
      b.addEventListener('click', function(){ body.style.display = body.style.display==='none' ? 'block' : 'none'; });
      box.appendChild(b); box.appendChild(body);
      wrap.appendChild(box);
    });
    host.appendChild(wrap);
    var stats = document.createElement('div');
    stats.className = 'readout';
    stats.innerHTML = '<div class="ro"><span>الانبعاثات الحرارية</span><b style="font-size:12.5px">أقل القارات</b></div>' +
                      '<div class="ro"><span>التعرض للتغير المناخي</span><b style="font-size:12.5px">أكثر القارات</b></div>';
    host.appendChild(stats);
  };
})();
