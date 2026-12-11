/* ============================================================
   التطبيق: التنقل، الصفحات، الأسئلة، التقدم
   ============================================================ */
(function(){
  var KEY = 'ssforest.v1';
  var S = load();
  var app = document.getElementById('app');

  function load(){
    try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ans:d.ans||{}, known:d.known||{}, seen:d.seen||{} }; }
    catch(e){ return { ans:{}, known:{}, seen:{} }; }
  }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
  function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function esc(s){ return String(s); }
  function norm(s){
    return String(s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
      .replace(/[٠-٩]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[^\u0621-\u064Aa-z0-9]/g,'');
  }
  function normList(arr){ return (arr||[]).map(norm); }
  function hit(input, accepted){ var v = norm(input); if(!v) return false; return normList(accepted).some(function(a){ return a === v || (a.length>2 && v.indexOf(a)===0); }); }

  /* ---------- التقدم ---------- */
  function topicStats(t){
    var total = t.questions.length + 1;
    var done = 0;
    t.questions.forEach(function(_, i){ if (S.ans[t.id+':'+i]) done++; });
    if (S.ans[t.id+':blanks']) done++;
    return { done:done, total:total, pct: Math.round(done/total*100) };
  }
  function overall(){
    var d=0, tt=0;
    SS.topics.forEach(function(t){ var s=topicStats(t); d+=s.done; tt+=s.total; });
    return tt ? Math.round(d/tt*100) : 0;
  }
  function isDone(t){ return topicStats(t).pct >= 100; }
  function isStarted(t){ return topicStats(t).done > 0; }

  /* ---------- أيقونات المواضيع ---------- */
  var ART = {
    eco:'<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="1.2" opacity=".55"/></svg>',
    rain:'<svg viewBox="0 0 24 24" width="24" height="24"><path d="M7 15a4 4 0 0 1 .6-8 5 5 0 0 1 9.5 1.4A3.4 3.4 0 0 1 17 15z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 18l-1 3M13 18l-1 3M17 18l-1 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    med:'<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="17" cy="7" r="3.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 19h18M6 19v-4M12 19v-7M18 19v-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    risk:'<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3l9 16H3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9v4M12 16v.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  /* ---------- الصفحة الرئيسية ---------- */
  function home(){
    var pct = overall();
    var r = 34, c = 2*Math.PI*r;
    var cards = SS.topics.map(function(t){
      var s = topicStats(t);
      var cls = s.pct>=100 ? 'chip on' : (s.done>0 ? 'chip part' : 'chip');
      var lbl = s.pct>=100 ? 'تم' : (s.done>0 ? 'بدأت ' + ar(s.pct) + '٪' : 'لم تبدأ');
      return '<a class="card" href="#/t/'+t.id+'">' +
        '<span class="no">'+t.no+'</span>' +
        '<span class="ar">'+t.title+'</span>' +
        '<span class="ds">'+t.sub+'</span>' +
        '<span class="ct"><span class="'+cls+'">'+lbl+'</span>' +
        '<span class="mini">'+(ART[t.art]||'')+'</span></span>' +
        '</a>';
    }).join('');

    app.innerHTML =
      '<section class="hero">' +
        '<span class="kicker">الوحدة الثالثة · الدرس الأول</span>' +
        '<h1>نظم الغابات في إفريقيا</h1>' +
        '<p class="lead">الغابات المدارية المطيرة وغابات البحر المتوسط: شرح مبسّط، وتجارب تفاعلية تلمسها بيدك، وأسئلة تصحّح نفسها، وبطاقات حفظ تساعدك على المذاكرة قبل الامتحان.</p>' +
        '<div class="hero-row">' +
          '<div class="ring" aria-label="نسبة تقدمك">' +
            '<svg width="74" height="74" viewBox="0 0 74 74"><circle cx="37" cy="37" r="'+r+'" fill="none" stroke="#f2e8d3" stroke-width="7"/>' +
            '<circle cx="37" cy="37" r="'+r+'" fill="none" stroke="#c9a227" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-pct/100))+'"/></svg>' +
            '<b>'+ar(pct)+'٪</b>' +
          '</div>' +
          '<a class="btn go" href="#/t/eco">ابدأ الدرس</a>' +
          '<a class="btn ghost" href="#/exam">امتحان سريع</a>' +
        '</div>' +
      '</section>' +
      '<div class="how">' +
        '<div><b>١ · افهم</b><span>اقرأ الشرح القصير، واضغط على العناصر التفاعلية لتشاهد الفكرة بعينك.</span></div>' +
        '<div><b>٢ · احفظ</b><span>راجع المصطلحات وبطاقات الحفظ، وأكمل الفراغ في الخلاصة.</span></div>' +
        '<div><b>٣ · اختبر نفسك</b><span>أجب عن الأسئلة، واقرأ سبب الإجابة حتى لو كانت صحيحة.</span></div>' +
      '</div>' +
      '<div class="sec-h"><h2>موضوعات الدرس</h2><i></i><small>٤ موضوعات</small></div>' +
      '<div class="grid">'+cards+'</div>' +
      '<div class="sec-h"><h2>أدوات المراجعة</h2><i></i></div>' +
      '<div class="grid">' +
        '<a class="card" href="#/cards"><span class="ar">بطاقات الحفظ</span><span class="ds">بطاقات تُقلب بلمسة: السؤال من الأمام والإجابة من الخلف.</span><span class="ct"><span class="chip">'+ar(SS.topics.reduce(function(a,t){return a+t.cards.length;},0))+' بطاقة</span><span class="mini">'+ART.eco+'</span></span></a>' +
        '<a class="card" href="#/exam"><span class="ar">امتحان سريع</span><span class="ds">أسئلة من كل الدرس بنمط امتحان آخر العام، مع تصحيح وسبب لكل إجابة.</span><span class="ct"><span class="chip">'+ar(SS.exam.length)+' سؤالًا</span><span class="mini">'+ART.risk+'</span></span></a>' +
      '</div>' +
      '<div class="note">هذا الموقع مبني على صفحات درس «نظم الغابات في إفريقيا» من كتاب الدراسات الاجتماعية للصف الأول الإعدادي. تقدمك محفوظ على جهازك فقط، ولا يعمل الموقع إلا على هذا الجهاز.</div>';
  }

  /* ---------- صفحة الموضوع ---------- */
  function topic(id){
    var t = SS.topics.filter(function(x){ return x.id===id; })[0];
    if (!t){ location.hash = '#/'; return; }
    S.seen[id] = true; save();
    var idx = SS.topics.indexOf(t);
    var prev = SS.topics[idx-1], next = SS.topics[idx+1];

    var html = '';
    html += '<div class="topbar"><a class="back" href="#/">→ كل الموضوعات</a></div>';
    html += '<header class="t-h"><div class="en">الموضوع '+t.no+' · '+t.page+'</div><h1>'+t.title+'</h1><p class="aim"><b>الهدف: </b>'+t.aim+'</p></header>';

    html += '<div class="sec-h"><h2>الشرح</h2><i></i></div>';
    t.blocks.forEach(function(b){
      html += '<section class="block"><h3>'+b.h+'</h3>' + b.p.map(function(p){ return '<p>'+p+'</p>'; }).join('') + '</section>';
    });

    html += '<div class="sec-h"><h2>جرّب بنفسك</h2><i></i><small>تفاعلي</small></div>';
    html += '<div id="sim-1"></div>';
    if (id==='eco') html += '<div id="sim-2"></div>';
    if (id==='rain') html += '<div id="sim-2"></div>';
    if (id==='med'){ html += '<div id="sim-2"></div><div id="sim-3"></div><div id="sim-4"></div>'; }

    html += '<div class="sec-h"><h2>مصطلحات مهمة</h2><i></i><small>'+ar(t.terms.length)+' مصطلحات</small></div>';
    html += '<div class="terms">' + t.terms.map(function(x,i){
      return '<div class="term" data-i="'+i+'"><button type="button"><span class="ar">'+x.t+'</span><span class="ic">▾</span></button><div class="def">'+x.d+'</div></div>';
    }).join('') + '</div>';

    html += '<div class="sec-h"><h2>اختبر نفسك</h2><i></i><small id="qscore"></small></div>';
    html += '<div id="quiz"></div>';

    html += '<div class="sec-h"><h2>أكمل الفراغ</h2><i></i><small>مراجعة سريعة</small></div>';
    html += '<section class="block"><div id="blanks"></div></section>';

    html += '<div class="summary"><h3>خلاصة سريعة قبل الامتحان</h3><ul>' + t.summary.map(function(l){ return '<li>'+l+'</li>'; }).join('') + '</ul></div>';

    html += '<div class="tnav">' +
      (prev ? '<a href="#/t/'+prev.id+'">→ السابق: '+prev.title+'</a>' : '<a class="dis" href="#">→ السابق</a>') +
      '<a href="#/cards?t='+t.id+'">بطاقات هذا الموضوع</a>' +
      (next ? '<a href="#/t/'+next.id+'">التالي: '+next.title+' ←</a>' : '<a href="#/exam">امتحان شامل ←</a>') +
      '</div>';

    app.innerHTML = html;

    // العناصر التفاعلية
    var sim1 = document.getElementById('sim-1');
    var sim2 = document.getElementById('sim-2');
    var sim3 = document.getElementById('sim-3');
    var sim4 = document.getElementById('sim-4');
    function stage(host, cap, cls){
      var d = document.createElement('div'); d.className = 'sim';
      d.innerHTML = '<div class="cap"><b>'+cap+'</b><span>'+(cls||'')+'</span></div>';
      host.appendChild(d); return d;
    }
    if (id==='eco'){
      SS.widgets.sorteco(stage(sim1,'رتّب مكونات النظام البيئي','اضغط البطاقة ثم الصندوق'));
      SS.widgets.typeseco(stage(sim2,'أنواع النظم البيئية','اختر النوع'));
    }
    if (id==='rain'){
      SS.widgets.map(stage(sim1,'خريطة توزيع الغابات المدارية المطيرة','اضغط على المنطقة'),'rain');
      SS.widgets.canopy(stage(sim2,'لماذا لا يصل الضوء إلى أرض الغابة؟','حرّك الشريط'));
    }
    if (id==='med'){
      SS.widgets.map(stage(sim1,'خريطة توزيع غابات البحر المتوسط','اضغط على المنطقة'),'med');
      SS.widgets.climate(stage(sim2,'مقارنة المناخ','بدّل بين النظامين'));
      SS.widgets.tree(stage(sim3,'كيف تتكيف شجرة البحر المتوسط؟','اضغط ١ أو ٢'));
      SS.widgets.soil(stage(sim4,'ألوان التربة ومعانيها','اضغط على اللون'));
    }
    if (id==='risk'){
      SS.widgets.danger(stage(sim1,'الأخطار الأربعة','اضغط على كل خطر'));
    }

    // المصطلحات
    Array.prototype.forEach.call(app.querySelectorAll('.term'), function(n){
      n.querySelector('button').addEventListener('click', function(){ n.classList.toggle('open'); });
    });

    renderQuiz(document.getElementById('quiz'), t.questions, t.id, document.getElementById('qscore'));
    renderBlanks(document.getElementById('blanks'), t.blanks, t.id);
    window.scrollTo(0,0);
  }

  /* ---------- الأسئلة ---------- */
  function renderQuiz(host, questions, tid, scoreEl){
    host.innerHTML = '';
    var wrap = document.createElement('div');
    questions.forEach(function(q, i){
      var card = document.createElement('div');
      card.className = 'q';
      var key = tid+':'+i;
      var head = '<div class="qh"><span class="qn">'+ar(i+1)+'</span><span class="qt">'+q.q+'</span>'+(q.tag?'<span class="tag">'+q.tag+'</span>':'')+'</div>';
      var body = '';

      if (q.type === 'choose'){
        body = '<div class="opts">' + q.options.map(function(o, oi){
          return '<button type="button" class="opt" data-o="'+oi+'"><span class="l">'+'أبجد'[oi]+'</span><span>'+o+'</span></button>';
        }).join('') + '</div><div class="ans" style="display:none"></div>';
      } else if (q.type === 'tf'){
        body = '<div class="tf"><button type="button" data-v="1">صح</button><button type="button" data-v="0">غلط</button></div><div class="ans" style="display:none"></div>';
      } else if (q.type === 'complete'){
        body = '<div class="inp">' + q.answers.map(function(_, ai){
          return '<input type="text" data-a="'+ai+'" placeholder="الفراغ '+ar(ai+1)+'" autocomplete="off" aria-label="الفراغ '+ar(ai+1)+'">';
        }).join('') + '<button type="button" class="btn sm" data-check="1">تحقق</button></div><div class="ans" style="display:none"></div>';
      } else {
        body = '<div class="reveal"><button type="button" class="btn sm ghost" data-rev="1">أظهر الإجابة النموذجية</button></div><div class="ans" style="display:none"></div>';
      }
      card.innerHTML = head + body;
      wrap.appendChild(card);

      var ansBox = card.querySelector('.ans');
      function finish(ok, reasonHtml){
        ansBox.style.display = 'block';
        ansBox.className = 'ans ' + (ok ? 'ok' : 'no');
        ansBox.innerHTML = (ok ? '<b>إجابة صحيحة</b>' : '<b>راجع هذه النقطة</b>') + reasonHtml;
        S.ans[key] = { ok: ok };
        save(); updateScore();
      }

      if (q.type === 'choose'){
        var opts = card.querySelectorAll('.opt');
        Array.prototype.forEach.call(opts, function(b){
          b.addEventListener('click', function(){
            if (card.dataset.done) return;
            card.dataset.done = '1';
            var pick = +b.getAttribute('data-o');
            var ok = pick === q.answer;
            Array.prototype.forEach.call(opts, function(x){
              var oi = +x.getAttribute('data-o');
              if (oi === q.answer) x.classList.add('ok');
              else if (oi === pick) x.classList.add('no');
              x.disabled = true;
            });
            finish(ok, '<div>الإجابة الصحيحة: <b>' + q.options[q.answer] + '</b></div><div style="margin-top:4px">' + q.reason + '</div>');
          });
        });
      }
      if (q.type === 'tf'){
        var tbs = card.querySelectorAll('.tf button');
        Array.prototype.forEach.call(tbs, function(b){
          b.addEventListener('click', function(){
            if (card.dataset.done) return;
            card.dataset.done = '1';
            var v = b.getAttribute('data-v') === '1';
            var ok = v === q.answer;
            b.classList.add(ok ? 'ok' : 'no');
            if (!ok){ Array.prototype.forEach.call(tbs, function(x){ if ((x.getAttribute('data-v')==='1') === q.answer) x.classList.add('ok'); }); }
            finish(ok, '<div>الإجابة الصحيحة: <b>' + (q.answer ? 'صح' : 'غلط') + '</b></div><div style="margin-top:4px">' + q.reason + '</div>');
          });
        });
      }
      if (q.type === 'complete'){
        var chk = card.querySelector('[data-check]');
        chk.addEventListener('click', function(){
          if (card.dataset.done) return;
          var ins = card.querySelectorAll('input');
          var ok = true;
          Array.prototype.forEach.call(ins, function(inp, ai){
            var good = hit(inp.value, q.answers[ai]);
            inp.classList.toggle('ok', good); inp.classList.toggle('no', !good);
            if (!good) ok = false;
          });
          card.dataset.done = '1'; chk.disabled = true;
          finish(ok, '<div>الإجابة: <b>' + q.answers.map(function(a){ return a[0]; }).join(' / ') + '</b></div><div style="margin-top:4px">' + q.reason + '</div>');
        });
      }
      if (q.type === 'explain' || q.type === 'result'){
        var rv = card.querySelector('[data-rev]');
        rv.addEventListener('click', function(){
          ansBox.style.display = 'block';
          ansBox.className = 'ans';
          ansBox.innerHTML = '<b>الإجابة النموذجية</b><div>' + q.a + '</div>' +
            '<div style="display:flex;gap:7px;margin-top:9px;flex-wrap:wrap">' +
            '<button type="button" class="btn sm" data-self="1">عرفتها</button>' +
            '<button type="button" class="btn sm ghost" data-self="0">أراجعها</button></div>';
          rv.style.display = 'none';
          ansBox.querySelectorAll('[data-self]').forEach(function(b){
            b.addEventListener('click', function(){
              var ok = b.getAttribute('data-self') === '1';
              S.ans[key] = { ok: ok }; save(); updateScore();
              ansBox.querySelector('[data-self="1"]').parentNode.innerHTML = ok ? '<span style="font-size:12.5px;color:#1c7a4b">سُجلت: عرفتها ✓</span>' : '<span style="font-size:12.5px;color:#a8332b">سُجلت: تحتاج مراجعة</span>';
            });
          });
        });
      }
    });
    host.appendChild(wrap);

    function updateScore(){
      var done = 0, right = 0;
      questions.forEach(function(_, i){ var a = S.ans[tid+':'+i]; if (a){ done++; if (a.ok) right++; } });
      if (scoreEl) scoreEl.textContent = done ? ar(right) + ' صحيحة من ' + ar(done) + ' أجبتها' : 'لم تجب بعد';
    }
    updateScore();
  }

  /* ---------- أكمل الفراغ ---------- */
  function renderBlanks(host, data, tid){
    if (!data) return;
    var html = '<div class="blank">';
    var parts = data.text.split(/(\[\d+\])/);
    parts.forEach(function(p){
      var m = p.match(/^\[(\d+)\]$/);
      if (m) html += '<input type="text" data-i="'+(+m[1]-1)+'" aria-label="الفراغ '+ar(+m[1])+'" autocomplete="off"><span class="n">'+ar(+m[1])+'</span>';
      else html += p;
    });
    html += '</div><div class="inp" style="margin-top:12px"><button type="button" class="btn sm" id="bchk">تحقق من الإجابات</button><button type="button" class="btn sm ghost" id="bshow">أظهر الإجابات</button></div><div class="ans" id="bans" style="display:none"></div>';
    host.innerHTML = html;
    var ins = host.querySelectorAll('input');
    host.querySelector('#bchk').addEventListener('click', function(){
      var ok = 0;
      Array.prototype.forEach.call(ins, function(inp){
        var i = +inp.getAttribute('data-i');
        var good = hit(inp.value, data.answers[i]);
        inp.classList.toggle('ok', good); inp.classList.toggle('no', !good);
        if (good) ok++;
      });
      var box = host.querySelector('#bans');
      box.style.display = 'block'; box.className = 'ans ' + (ok===ins.length ? 'ok' : 'no');
      box.innerHTML = '<b>'+ar(ok)+' من '+ar(ins.length)+'</b>' + (ok===ins.length ? 'أحسنت، أتممت الملخص.' : 'راجع الفراغات الحمراء ثم أعد المحاولة.');
      S.ans[tid+':blanks'] = { ok: ok===ins.length }; save();
    });
    host.querySelector('#bshow').addEventListener('click', function(){
      var box = host.querySelector('#bans');
      box.style.display = 'block'; box.className = 'ans';
      box.innerHTML = '<b>الإجابات</b><div>' + data.answers.map(function(a, i){ return ar(i+1)+') '+a[0]; }).join(' — ') + '</div>';
    });
  }

  /* ---------- بطاقات الحفظ ---------- */
  var deckState = { list: [], i: 0 };
  function cardsPage(params){
    var only = params.t;
    var list = [];
    SS.topics.forEach(function(t){
      if (only && t.id !== only) return;
      t.cards.forEach(function(c){ list.push({ f:c.f, b:c.b, t:t.title, id:t.id }); });
    });
    deckState.list = list; deckState.i = 0;

    var filters = '<div class="pill-row">' +
      '<a class="chip '+(only?'':'on')+'" href="#/cards">الكل</a>' +
      SS.topics.map(function(t){ return '<a class="chip '+(only===t.id?'on':'')+'" href="#/cards?t='+t.id+'">'+t.title+'</a>'; }).join('') +
      '</div>';

    app.innerHTML =
      '<div class="topbar"><a class="back" href="#/">→ الرئيسية</a></div>' +
      '<header class="t-h"><div class="en">بطاقات الحفظ</div><h1>اقلب البطاقة… وتأكد أنك تعرف</h1><p class="aim">اقرأ السؤال، أجب في ذهنك، ثم اقلب البطاقة لتتأكد. ضع علامة على ما تعرفه لتراجعه لاحقًا.</p></header>' +
      filters +
      '<div class="deck"><div class="fcard" id="fc">' +
        '<div class="face front"><span class="fl">السؤال</span><span class="ft" id="fc-f"></span><span class="hint">اضغط لقلب البطاقة</span></div>' +
        '<div class="face back"><span class="fl">الإجابة</span><span class="fb" id="fc-b"></span></div>' +
      '</div></div>' +
      '<div class="deck-nav"><button class="btn sm ghost" id="pv">→ السابق</button><span class="sp"></span><span class="cnt" id="cnt"></span><span class="sp"></span><button class="btn sm" id="nx">التالي ←</button></div>' +
      '<div class="deck-nav"><button class="btn sm ghost" id="kn" style="flex:1">أعرفها ✓</button><button class="btn sm ghost" id="sh" style="flex:1">أعد الخلط</button></div>' +
      '<div class="note" id="known"></div>';

    var fc = document.getElementById('fc');
    function paint(){
      var c = deckState.list[deckState.i];
      if (!c) return;
      fc.classList.remove('flip');
      document.getElementById('fc-f').textContent = c.f;
      document.getElementById('fc-b').textContent = c.b;
      document.getElementById('cnt').textContent = ar(deckState.i+1) + ' / ' + ar(deckState.list.length) + ' · ' + c.t;
      var k = Object.keys(S.known).length;
      document.getElementById('known').textContent = k ? 'البطاقات التي أكدت معرفتها: ' + ar(k) + '. راجعها مرة أخيرة قبل الامتحان.' : 'لم تسجل أي بطاقة بعد. اضغط «أعرفها» بعد أن تتأكد من إجابتك.';
    }
    fc.addEventListener('click', function(){ fc.classList.toggle('flip'); });
    document.getElementById('nx').addEventListener('click', function(){ deckState.i = (deckState.i+1) % deckState.list.length; paint(); });
    document.getElementById('pv').addEventListener('click', function(){ deckState.i = (deckState.i-1+deckState.list.length) % deckState.list.length; paint(); });
    document.getElementById('kn').addEventListener('click', function(){
      var c = deckState.list[deckState.i];
      S.known[c.id+':'+c.f] = 1; save();
      deckState.i = (deckState.i+1) % deckState.list.length; paint();
    });
    document.getElementById('sh').addEventListener('click', function(){
      for (var i=deckState.list.length-1;i>0;i--){ var j = Math.floor(Math.random()*(i+1)); var x = deckState.list[i]; deckState.list[i]=deckState.list[j]; deckState.list[j]=x; }
      deckState.i = 0; paint();
    });
    paint();
    window.scrollTo(0,0);
  }

  /* ---------- الامتحان ---------- */
  function examPage(){
    app.innerHTML =
      '<div class="topbar"><a class="back" href="#/">→ الرئيسية</a></div>' +
      '<header class="t-h"><div class="en">امتحان سريع</div><h1>أسئلة على الدرس كله</h1><p class="aim">أجب عن الأسئلة، وستعرف النتيجة فورًا مع سبب كل إجابة. الأسئلة بنمط امتحان آخر العام: اختيار من متعدد، صح وغلط، أكمل، بم تفسر، وما النتائج المترتبة على.</p></header>' +
      '<div class="exam-head"><div class="score"><div><div class="big" id="ex-score">٠</div><div class="sm">إجابات صحيحة</div></div>' +
      '<div style="flex:1;min-width:120px"><div class="sm" id="ex-count">لم تجب بعد</div><div class="progressline"><i id="ex-bar" style="width:0%"></i></div></div></div></div>' +
      '<div id="exq"></div>' +
      '<div class="tnav"><a href="#/cards">بطاقات الحفظ</a><a href="#/">العودة للرئيسية</a></div>';

    var host = document.getElementById('exq');
    var tid = 'exam';
    renderQuiz(host, SS.exam, tid, null);
    function upd(){
      var done=0, right=0;
      SS.exam.forEach(function(_, i){ var a = S.ans[tid+':'+i]; if(a){ done++; if(a.ok) right++; } });
      document.getElementById('ex-score').textContent = ar(right);
      document.getElementById('ex-count').textContent = 'أجبت عن ' + ar(done) + ' من ' + ar(SS.exam.length);
      document.getElementById('ex-bar').style.width = Math.round(done/SS.exam.length*100) + '%';
    }
    upd();
    host.addEventListener('click', function(){ setTimeout(upd, 30); });
    window.scrollTo(0,0);
  }

  /* ---------- التوجيه ---------- */
  function parseHash(){
    var h = location.hash.replace(/^#\/?/, '');
    var qi = h.indexOf('?');
    var params = {};
    if (qi >= 0){
      h.slice(qi+1).split('&').forEach(function(p){ var kv = p.split('='); params[kv[0]] = decodeURIComponent(kv[1]||''); });
      h = h.slice(0, qi);
    }
    return { path: h, params: params };
  }
  function route(){
    var r = parseHash();
    var parts = r.path.split('/').filter(Boolean);
    var tab = 'home';
    if (parts[0] === 't'){ topic(parts[1]); tab = 'home'; }
    else if (parts[0] === 'cards'){ cardsPage(r.params); tab = 'cards'; }
    else if (parts[0] === 'exam'){ examPage(); tab = 'exam'; }
    else { home(); }
    Array.prototype.forEach.call(document.querySelectorAll('.tabbar a'), function(a){
      a.classList.toggle('on', a.getAttribute('data-tab') === tab);
    });
  }
  window.addEventListener('hashchange', route);
  route();
})();
