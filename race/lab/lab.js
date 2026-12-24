/* مشترك بين إطار المعلم وإطار الطالب في قسم «ألعاب 3D المباشرة» */
(function () {
  "use strict";
  var VER = "5";
  var LAB = window.LAB = { ver: VER };

  /* ===== سجل الألعاب. f الملف، iv زمن التحديث، pts موضع النقاط في اللقطة، set إعدادات اللعبة ===== */
  LAB.games = {
    obstacle: { t: "سباق العقبات 3D", i: "🏃", d: "يركض الطالب ويتفادى العقبات ثواني محددة، ثم يجيب سؤاله ليكمل. الصحيحة ركضة جديدة، والخطأ يوقفه 3 ثوانٍ. الأسرع وصولًا يفوز.", f: "games/obstacle-v4.js", g3: 1, iv: 450, pts: 1, min: 2,
      set: { t: "مدة الركض بعد كل إجابة", o: [[3, "3 ثوانٍ"], [5, "5 ثوانٍ"], [8, "8 ثوانٍ"], [10, "10 ثوانٍ"], [15, "15 ثانية"]], v: 5 } },
    kba: { t: "مغامرة الكيبورد 3D", i: "⌨️", d: "يركض الطالب ويقفز بين المنصات فوق الحمم، ويفتح 10 بوابات بالإجابات الصحيحة. أول من يصل يفوز.", f: "games/kba-v3.js", g3: 1, iv: 500, pts: 7, min: 1,
      set: { t: "مدة السباق", o: [[300, "5 دقائق"], [480, "8 دقائق"], [720, "12 دقيقة"]], v: 480 } },
    chr: { t: "الكراسي الموسيقية", i: "🪑", d: "تعمل الموسيقى ثم تتوقف ويظهر سؤال للجميع. أسرع من يجيب صحيحًا يحجز كرسيًا، ومن يبقى بلا كرسي يخرج.", f: "games/chr-v3.js", g3: 0, iv: 400, pts: 2, min: 2,
      set: { t: "يخرج طالب لكل", o: [[2, "2 من المتسابقين"], [3, "3 متسابقين"], [4, "4 متسابقين"], [6, "6 متسابقين"], [10, "10 متسابقين"]], v: 4 } },
    sparktag: { t: "لمسة الفلاش والشرارة 3D", i: "⚡", d: "سؤال للجميع: الصحيح يسرّع عدّاءك، والأسرع يكسب أكثر. وإذا كانت الشرارة معك وأجبت صحيحًا تختار زميلًا تلمسه وتكسب 5 نقاط.", f: "games/sparktag-v2.js", g3: 1, iv: 450, pts: 3, min: 2 },
    bmb: { t: "قنبلة المنصة", i: "💣", d: "القنبلة على المنصة مع طالب عشوائي: يجيب صحيحًا ليمرّرها لزميله، والخطأ يقصّر الفتيل. من تنفجر عنده يخرج، ويفوز من يبقى.", f: "games/bmb-v1.js", g3: 0, iv: 400, pts: 2, min: 2,
      set: { t: "مدة فتيل كل قنبلة", o: [[15, "15 ثانية تقريبًا"], [25, "25 ثانية تقريبًا"], [40, "40 ثانية تقريبًا"], [60, "60 ثانية تقريبًا"]], v: 25 } },
    cwh: { t: "صناديق وعجلة", i: "🎁", d: "يُنادى طالب ليختار صندوقًا ويجيب عن سؤاله، ثم تدور العجلة لتختار التالي حتى يلعب الجميع.", f: "games/cwh-v1.js", g3: 0, iv: 400, pts: 2, min: 2 },
    /* oq: مواضع السؤال والنتيجة والمركز والنقاط في حالة كل طالب، مع نصوص العرض البسيط */
    maze: { t: "سباق المتاهة المفقودة 3D", i: "🌿", d: "يمشي الطالب في المتاهة ويبحث عن المخرج الذهبي. كل بوابة تُفتح بإجابة صحيحة، والخطأ يوقفه 3 ثوانٍ. الأسرع خروجًا يفوز.", f: "games/maze-v1.js", g3: 1, iv: 450, pts: 1, min: 2,
      set: { t: "بعد وصول الأول تستمر", o: [[20, "20 ثانية"], [60, "دقيقة"], [120, "دقيقتين"], [300, "5 دقائق"]], v: 120 },
      oq: { q: 4, r: 5, f: 6, p: 7, a: "أجب لتفتح البوابة", ok: "انفتحت البوابة 🔓", w: "لاعبك يمشي إلى البوابة التالية…", t: function (w) { return "🌿 " + Math.round((w[11] || 0) / 10) + "%"; } } },
    isle: { t: "جزيرة الكنز 3D", i: "🏝️", d: "يستكشف الطالب الجزيرة وينتقل بين المحطات. كل محطة سؤال، وبعدها يصل إلى الكنز. الأسرع وصولًا يفوز.", f: "games/isle-v1.js", g3: 1, iv: 450, pts: 1, min: 2,
      set: { t: "بعد وصول الأول تستمر", o: [[20, "20 ثانية"], [60, "دقيقة"], [120, "دقيقتين"], [300, "5 دقائق"]], v: 120 },
      oq: { q: 4, r: 5, f: 6, p: 7, a: "أجب لتكمل إلى الكنز", ok: "انطلق إلى المحطة التالية", w: "لاعبك يمشي إلى المحطة التالية…", t: function (w) { return "🏝️ " + Math.round((w[11] || 0) / 10) + "%"; } } },
    heroes: { t: "ميدان الأبطال 3D", i: "⚔️", d: "ساحة كرات: يتحرك الطالب ويرمي على زملائه والأهداف (+10 لكل إصابة). درعه يحتاج إجابة صحيحة ليتجدد. الأكثر نقاطًا يفوز.", f: "games/heroes-v1.js", g3: 1, iv: 400, pts: 1, min: 2,
      set: { t: "مدة الجولة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 },
      oq: { q: 5, r: 6, f: 0, p: 7, a: "أجب لتجدد درعك", ok: "عاد درعك 🛡️", w: "بطلك في الميدان…", t: function (w) { return "🛡️ " + (w[4] & 3) + " • 🎯 " + (w[8] || 0); } } },
    ludo: { t: "لودو الأبطال 3D", i: "🎲", d: "كل إجابة صحيحة رمية نرد. الستة تعطي رمية إضافية، ومن تقف على مربعه يعود إلى البداية. أول من يصل المركز يفوز.", f: "games/ludo-v1.js", g3: 1, iv: 500, pts: 1, min: 2,
      set: { t: "بعد وصول الأول تستمر", o: [[20, "20 ثانية"], [60, "دقيقة"], [120, "دقيقتين"], [300, "5 دقائق"]], v: 120 },
      oq: { q: 3, r: 4, f: 5, p: 6, a: "أجب لترمي النرد", ok: "النرد يدور 🎲", w: "النرد والقطع تتحرك…", t: function (w) { return "🎲 الخطوة " + (w[1] || 0) + (w[9] ? " • آخر رمية " + w[9] : ""); } } },
    bbk: { t: "تحدي البلوكات", i: "🧩", d: "كل طالب على جهازه: يضع القطع ويفجّر الصفوف والأعمدة الممتلئة. بعد كل ثلاث قطع سؤال، والصحيح يعطيه قطعًا جديدة. الأعلى نقاطًا يفوز.", f: "games/bbk-v1.js", g3: 0, iv: 700, pts: 1, min: 1,
      set: { t: "مدة اللعبة", o: [[180, "3 دقائق"], [300, "5 دقائق"], [480, "8 دقائق"], [600, "10 دقائق"]], v: 300 } },
    /* سؤال واحد للجميع: ask، w دالة الفتح، cap المقاعد، sz أحجام الملعب، or ترتيب الفوز من اللقطة، re يعاد البناء عند تغيّر الأسماء */
    gemwar: { t: "حرب الجواهر ومكعبات الطاقة 3D", i: "💎", d: "سؤال للجميع: الصحيح يجمع الجواهر، والأسرع يجمع أكثر، والقدرات تزيد الغنيمة. الأكثر جواهر يفوز.", f: "games/gemwar-v1.js", x: ["games/kit-v1.js"], w: "gwOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 1], cap: 8, sz: [3, 5, 8], min: 1 },
    hexbridge: { t: "بناء جسر السداسيات 3D", i: "🌉", d: "كل إجابة صحيحة تضيف بلاطة إلى جسرك نحو جزيرة الكأس، ولا أحد يُقصى.", f: "games/five-v1.js", x: ["games/kit-v1.js"], w: "hbOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 2], cap: 8, sz: [3, 5, 8], min: 1 },
    platforms: { t: "قفزة المنصات العائمة 3D", i: "🏝️", d: "قفزة لكل إجابة صحيحة نحو جزيرة الكنز، ولا أحد يُقصى.", f: "games/five-v1.js", x: ["games/kit-v1.js"], w: "fpOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, sz: [2, 3, 4, 5, 6, 7, 8], min: 1 },
    hurdleplat: { t: "سباق الحواجز والمنصات 3D", i: "🚧", d: "اقفز الحواجز والمنصات بالإجابات الصحيحة حتى خط النهاية.", f: "games/five-v1.js", x: ["games/kit-v1.js"], w: "hvOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, sz: [3, 5, 8], min: 1 },
    towerclimb: { t: "تسلق البرج الزجاجي 3D", i: "🏙️", d: "كل إجابة صحيحة تصعدك في البرج نحو القمة، مع درع وقفزة خيط.", f: "games/five-v1.js", x: ["games/kit-v1.js"], w: "twOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, sz: [3, 5, 8], min: 1 },
    skyswing: { t: "التأرجح بين ناطحات السحاب 3D", i: "🪢", d: "تأرجح بخيط ضوئي من برج إلى برج حتى خط النهاية.", f: "games/five-v1.js", x: ["games/kit-v1.js"], w: "swOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, sz: [3, 5, 8], min: 1 },
    webheroes: { t: "أبطال الشباك المتأرجحة 3D", i: "🦸", d: "يطلق بطلك خيط الشبكة ويتأرجح بين الأسطح نحو برج الكأس. أسئلة الإحماء تشحن الشباك.", f: "games/webheroes-v1.js", x: ["games/kit-v1.js"], w: "whOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [2, 1], cap: 8, sz: [3, 5, 8], re: 1, min: 1 },
    paperwind: { t: "السفن الورقية والرياح 3D", i: "⛵", d: "إجاباتك تدفع سفينتك الورقية نحو جزيرة المنارة. أسئلة الإحماء تشحن الرياح.", f: "games/paperwind-v1.js", x: ["games/kit-v1.js"], w: "psOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [2, 1], cap: 8, sz: [3, 5, 8], re: 1, min: 1 },
    island: { t: "جسور ومنزلقات الجزيرة 3D", i: "🎲", d: "أجب ليُرمى النرد، واصعد الجسور وتجنب المنزلقات حتى المربع 100.", f: "games/island-v1.js", x: ["games/kit-v1.js"], w: "islOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 2], cap: 4, sz: [2, 3, 4], turn: 1, min: 1 },
    subchase: { t: "مطاردة الغواصات 3D", i: "🚢", d: "أجب وانطلق بغواصتك في المحيط الكريستالي نحو المنارة الذهبية.", f: "games/subchase-v1.js", x: ["games/kit-v1.js"], w: "scOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, min: 1 },
    skybike: { t: "الدراجات فوق الجسور المعلقة 3D", i: "🚲", d: "أجب وانطلق بدراجتك فوق الجسور نحو خط النهاية.", f: "games/skybike-v1.js", x: ["games/kit-v1.js"], w: "skbOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, min: 1 },
    sandboard: { t: "التزلج على الكثبان 3D", i: "🏜️", d: "أجب وتزلج على الرمال بين الواحات نحو خط النهاية.", f: "games/sandboard-v1.js", x: ["games/kit-v1.js"], w: "sbdOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, min: 1 },
    glider: { t: "مطاردة الطائرات الشراعية 3D", i: "🪂", d: "أجب واندفع عبر الحلقات المضيئة فوق مدينة الألعاب.", f: "games/glider-v1.js", x: ["games/kit-v1.js"], w: "fgdOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, min: 1 },
    volcano: { t: "القفز فوق البراكين 3D", i: "🌋", d: "أجب واقفز على الأحجار المضيئة نحو معبد القمة.", f: "games/volcano-v1.js", x: ["games/kit-v1.js"], w: "vlcOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 8, min: 1 },
    astro: { t: "رواد الفضاء والجاذبية 3D", i: "👩‍🚀", d: "يقفز رائدك بين الكواكب والنيازك نحو محطة الكأس الذهبي.", f: "games/astro-v1.js", x: ["games/kit-v1.js"], w: "asrOpen", ask: 1, g3: 1, iv: 500, pts: 2, or: [1, 2], cap: 30, min: 1 },
    balloonfest: { t: "مهرجان البالونات المضيئة 3D", i: "🎈", d: "كل إجابة صحيحة تطلق بالونًا مضيئًا باسمك، والأسرع يكسب أكثر.", f: "games/balloonfest-v1.js", x: ["games/kit-v1.js"], w: "blfOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 1], cap: 30, min: 1 },
    magnetowers: { t: "الأبراج المغناطيسية 3D", i: "🧲", d: "لبرجك 3 حلقات طاقة: الخطأ يطفئ حلقة، وصحيحتان متتاليتان تعيدانها.", f: "games/magnetowers-v1.js", x: ["games/kit-v1.js"], w: "magnetowersOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 2], cap: 30, min: 1 },
    hexsurvive: { t: "النجاة على أبراج السداسي 3D", i: "🔷", d: "الخطأ يسقط طبقة من برجك، وصحيحتان متتاليتان تعيدانها، ولا أحد يخرج.", f: "games/hexsurvive-v1.js", x: ["games/kit-v1.js"], w: "hexsurviveOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 2], cap: 30, min: 1 },
    skyblocks: { t: "كتل الجاذبية المعلقة 3D", i: "🧊", d: "الصحيح ينقل شخصيتك بالجسور والمصاعد إلى الكتل المضيئة.", f: "games/skyblocks-v1.js", x: ["games/kit-v1.js"], w: "skyblocksOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 2], cap: 35, min: 1 },
    paintball_monsters: { t: "كرات الطلاء والوحوش 3D", i: "🎨", d: "الإجابة الصحيحة تطلق كرة طلاء تلوّن وحشًا مرحًا فيرقص، والأسرع يكسب أكثر.", f: "games/paintball_monsters-v1.js", x: ["games/kit-v1.js"], w: "plg_paintball_monstersOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 1], cap: 30, min: 1 },
    stars: { t: "ميدان النجوم المتأهلة 3D", i: "🌟", d: "الصحيح يلتقط نجمة، و3 متتالية تفتح مسارًا يركض فيه الطالب من جهازه ويجمع النجوم.", f: "games/stars-v1.js", x: ["games/kit-v1.js"], w: "starsOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 1], cap: 35, min: 1 },
    pirates: { t: "سفينة القراصنة والكنز 3D", i: "🏴‍☠️", d: "الصحيح يصيب الهدف بالمدفع المائي، و3 متتالية تفتح ممر الكنز لجمع العملات.", f: "games/pirates-v1.js", x: ["games/kit-v1.js"], w: "piratesOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 1], cap: 35, min: 1 },
    millionaire: { t: "سباق المليون 3D", i: "💰", d: "كل صحيحة ترفعك في سلّم النقاط داخل استوديو المسابقات، و3 متتالية تفتح مضمار الجواهر.", f: "games/millionaire-v1.js", x: ["games/kit-v1.js"], w: "millionaireOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 1], cap: 35, min: 1 },
    coaster: { t: "الملاهي والقطار السريع 3D", i: "🎢", d: "الصحيح يصيب هدفًا مضيئًا، و3 متتالية تركبك قطار المكافأة لتجمع الجوائز.", f: "games/coaster-v1.js", x: ["games/kit-v1.js"], w: "coasterOpen", ask: 1, g3: 1, iv: 500, pts: 1, or: [1, 1], cap: 35, min: 1 },
    /* كل طالب على جهازه: solo، sp متوسط نقاط الإجابة في العرض البسيط، sf إجابات الوصول، goal نقاط الوصول، kp موضع يراه الزملاء */
    kart: { t: "سباق الكارت الذكي 3D", i: "🏎️", d: "قُد الكارت على المضمار، والإجابة السريعة تعطيك تيربو ووقتًا أطول.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 90, sf: 12, kp: "k", min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    turbo: { t: "سباق التيربو 3D", i: "🚀", d: "تفادَ المطارق والسيارات، والإجابة الصحيحة تعيد لك وقت القيادة.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 110, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    truck: { t: "سباق الثواني 3D", i: "🚚", d: "أجب بسرعة لتكسب ثواني قيادة، واجمع العملات وتفادَ الصخور.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 90, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    bike: { t: "سباق الدراجة 3D", i: "🚴", d: "كل إجابة صحيحة وقود لدراجتك. أول من يصل خط النهاية يفوز.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 80, sf: 10, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    runner: { t: "عدّاء المسارات الذكي 3D", i: "🏃", d: "اركض في الشارع بين المسارات وأجب لتكسب ثواني.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 90, kp: "r", min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    tiger: { t: "مغامرة النمر الذكي 3D", i: "🐯", d: "اركب النمر واجمع كنوز الغابة، والإجابة تمدّ وقتك.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 60, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    shark: { t: "مغامرة القرش 3D", i: "🦈", d: "اسبح بالقرش وكُل الأسماك الأصغر، والإجابة تمدّ وقتك.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 60, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    cloud: { t: "قفزة الغيوم الذكية 3D", i: "☁️", d: "أجب بسرعة واقفز من غيمة إلى غيمة نحو القمة.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 80, sf: 12, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    bridge: { t: "الجسر السماوي 3D", i: "🌈", d: "كل إجابة صحيحة تبني بلاطات جسرك، وأول من يصل جزيرة الكنز يفوز.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 220, min: 1, dur: 165 },
    capsule: { t: "كبسولة المراحل 3D", i: "💊", d: "تصعد الكبسولة عبر المراحل مع كل إجابة صحيحة.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 240, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    planets: { t: "سباق الكواكب 3D", i: "🪐", d: "أجب وانطلق من الشمس إلى ما بعد نبتون. الإجابة الأسرع تدفعك أبعد.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 200, goal: 2800, min: 1, dur: 138 },
    rocket: { t: "ديربي السيارات الصاروخية 3D", i: "⚽", d: "أجب واشحن الصاروخ وسدّد الكرة في المرمى.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 240, min: 1,
      set: { t: "مدة اللعبة", o: [[2, "دقيقتان"], [3, "3 دقائق"], [5, "5 دقائق"], [8, "8 دقائق"]], v: 3 } },
    penalty: { t: "سباق ركلات الكأس 3D", i: "🥅", d: "الإجابة الصحيحة تمنحك ركلة: سدّد واهزم الحارس الآلي.", f: "games/solo13-v1.js", w: "solo13Open", solo: 1, g3: 1, iv: 700, pts: 1, sp: 220, min: 1, dur: 168 },
  };

  /* ترتيب اللاعبين في لقطة اللعبة بقاعدة الفوز نفسها: الوصول أو البقاء أولًا، ثم المسافة أو النقاط */
  LAB.order = function (g, p) {
    if (LAB.games[g].solo) return p.slice().sort(function (a, b) { return (a[2] || 999) - (b[2] || 999) || b[1] - a[1]; });
    var k = { obstacle: [6, 5], kba: [8, 10], chr: [-1, 2], sparktag: [-2, 3], bmb: [-1, 2], cwh: [-2, 2], maze: [6, 5], isle: [6, 5], ludo: [6, 5], heroes: [-2, 1], bbk: [-2, 1] }[g], w = LAB.games[g].or;
    if (w) return p.slice().sort(function (a, b) { return (b[w[0]] || 0) - (a[w[0]] || 0) || (b[w[1]] || 0) - (a[w[1]] || 0); });
    return p.slice().sort(function (a, b) { return (k[0] > 0 ? (a[k[0]] || 999) - (b[k[0]] || 999) : k[0] === -1 ? b[1] - a[1] : 0) || (b[k[1]] || 0) - (a[k[1]] || 0); });
  };

  LAB.store = {
    get: function (s, k) { try { return window[s].getItem("lab_" + k) || ""; } catch (e) { return ""; } },
    set: function (s, k, v) { try { window[s].setItem("lab_" + k, v); } catch (e) {} }
  };
  LAB.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  LAB.digits = function (s) {
    return String(s).replace(/[٠-٩۰-۹]/g, function (c) { var n = c.charCodeAt(0); return n - (n > 1775 ? 1776 : 1632); }).replace(/\D/g, "");
  };
  LAB.now = function () { return window.performance && performance.now ? performance.now() : Date.now(); };

  LAB.post = function (body, cb) {
    var x = new XMLHttpRequest(), done = false;
    function end(code, d) { if (!done) { done = true; cb(code, d); } }
    try { x.open("POST", "api/lab.php", true); } catch (e) { return end(0, null); }
    x.timeout = 9000;
    x.setRequestHeader("Content-Type", "application/json");
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null; try { d = JSON.parse(x.responseText); } catch (e) {}
      end(d ? x.status : 0, d);
    };
    x.ontimeout = x.onerror = function () { end(0, null); };
    x.send(JSON.stringify(body));
  };

  function script(src, cb) {
    var s = document.createElement("script"); s.src = src + "?v=" + VER;
    s.onload = function () { cb(true); };
    s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); cb(false); };
    document.head.appendChild(s);
  }
  /* تحميل ملفات اللعبة مرة واحدة، مع إعادة المحاولة عند ضعف الشبكة */
  LAB.load = function (g, cb) {
    var list = [], tries = 0;
    if (LAB.games[g].g3 && !(window.THREE && window.THREE.WebGLRenderer)) list.push("games/three.min.js");
    var fn = LAB.games[g].w || g + "Open";
    if (typeof window[fn] !== "function") list = list.concat(LAB.games[g].x || [], LAB.games[g].f);
    (function next() {
      if (!list.length) return cb(typeof window[fn] === "function" ? "" : "المتصفح لا يفهم ملف اللعبة (قديم)");
      script(list[0], function (ok) {
        if (ok) { list.shift(); tries = 0; return next(); }
        if (++tries > 3) return cb("تعذّر تحميل " + list[0]);
        setTimeout(next, 1500);
      });
    })();
  };

  LAB.webgl = function () {
    try {
      var c = document.createElement("canvas"), g = c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!g) return false;
      var x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext();
      return true;
    } catch (e) { return false; }
  };

  /* ===== الواجهة التي تتوقعها الألعاب ===== */
  LAB.rc = function (o) {
    var no = function () {}, r = {
      v: false, gh: null, pre: null, lq: [], quiet: false, __oqo: null,
      isBot: function () { return false; }, ok: function () { return true; }, myName: function () { return ""; },
      reg: function (id, el, snap, apply, close, resize) { r._ = { el: el, snap: snap, apply: apply, close: close, resize: resize }; },
      go: no, take: function () { return { ok: [], re: false }; }, bc: no, bcq: no, to: no, show: no, off: no, fin: no,
      rev: no, ask: no, timer: no, cull: no, late: no, waitAll: no, live: function () { return true; }
    };
    for (var k in o) r[k] = o[k];
    return r;
  };
  window.NETC = { send: function () {} };
  window.RCW = { win: function () {}, h: function () { return ""; } };
  window.RCTH = {};
  window.rcRec = window.rcAnsReset = window.rcAns = function () {};
  window.uid = "";
  window.S = { players: {} };

  /* ===== القراءة الصوتية: محرك الأداة نفسه (صوت الجهاز، وإلا صوت الموقع) مع احترام زر الكتم ===== */
  LAB.read = true;
  window.stopSay = function () { try { parent.RCS.stop(); } catch (e) {} };
  window.sayList = function (list) {
    try {
      if (!LAB.read || (!LAB.teacher && parent.Store.get("rc_mute") === "1")) return;
      parent.RCS.say(list.join(". "), 0.9);
    } catch (e) {}
  };

  /* ===== أصوات الكراسي الموسيقية: تُولَّد هنا بدل ملفات صوت ===== */
  var SR = 11025;
  function wav(sec, fn) {
    var n = Math.floor(sec * SR), a = new Float32Array(n), i, out = [], mx = 0.01;
    function note(f, at, d, v, kind, f2) {
      var s = Math.floor(at * SR), m = Math.min(n - s, Math.floor(d * SR)), ph = 0;
      for (var j = 0; j < m; j++) {
        var u = j / m, w;
        ph += (f2 ? f + (f2 - f) * u : f) / SR;
        var p = ph % 1;
        w = kind === "n" ? Math.random() * 2 - 1 : kind === "t" ? 4 * Math.abs(p - 0.5) - 1 : kind === "q" ? (p < 0.5 ? 0.6 : -0.6) : Math.sin(ph * 6.2832);
        a[s + j] += w * v * Math.min(1, j / 60) * Math.pow(1 - u, 1.6);
      }
    }
    fn(note);
    for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(a[i]));
    function le(v, b) { var s = ""; while (b--) { s += String.fromCharCode(v & 255); v >>= 8; } return s; }
    out.push("RIFF" + le(36 + n, 4) + "WAVEfmt " + le(16, 4) + le(1, 2) + le(1, 2) + le(SR, 4) + le(SR, 4) + le(1, 2) + le(8, 2) + "data" + le(n, 4));
    for (i = 0; i < n; i++) out.push(String.fromCharCode(Math.round(128 + a[i] / Math.max(1, mx) * 120)));
    return btoa(out.join(""));
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  window.rcSnd = function () {
    var teacher = !!LAB.teacher, o = {
      pick: wav(0.12, function (n) { n(660, 0, 0.12, 0.5, "t"); }),
      cd: wav(0.15, function (n) { n(880, 0, 0.14, 0.4, "q"); }),
      wrong: wav(0.45, function (n) { n(230, 0, 0.4, 0.6, "q", 120); }),
      win: wav(0.7, function (n) { [72, 76, 79, 84].forEach(function (m, i) { n(hz(m), i * 0.09, 0.35, 0.5, "t"); }); }),
      lose: wav(0.9, function (n) { [67, 64, 60].forEach(function (m, i) { n(hz(m), i * 0.2, 0.45, 0.5, "t"); }); }),
      pop: wav(0.2, function (n) { n(300, 0, 0.15, 0.5, "s", 900); }),
      applause: wav(1.6, function (n) { for (var i = 0; i < 90; i++) n(1, Math.random() * 1.45, 0.05, 0.5, "n"); })
    };
    if (teacher) {
      o.boom = wav(1.3, function (n) { n(1, 0, 1.2, 0.9, "n"); n(1, 0, 0.4, 0.7, "n"); n(110, 0, 0.9, 0.9, "s", 30); });
      o.whoosh = wav(0.4, function (n) { n(1, 0, 0.35, 0.25, "n"); n(300, 0, 0.35, 0.3, "s", 1100); });
      o.pass = wav(0.35, function (n) { n(420, 0, 0.3, 0.5, "t", 1200); });
      o.bell = wav(0.9, function (n) { n(1318, 0, 0.8, 0.5, "s"); n(1976, 0, 0.6, 0.25, "s"); });
      o.tick = wav(0.06, function (n) { n(1500, 0, 0.05, 0.4, "t"); });
      o.tock = wav(0.06, function (n) { n(1050, 0, 0.05, 0.4, "t"); });
      o.clack = wav(0.05, function (n) { n(1900, 0, 0.03, 0.4, "q"); n(1, 0, 0.03, 0.4, "n"); });
      o.land = wav(0.6, function (n) { [67, 72, 76].forEach(function (m, i) { n(hz(m), i * 0.07, 0.4, 0.5, "t"); }); });
      o.champ = wav(1.7, function (n) { [60, 64, 67, 72, 67, 72, 76].forEach(function (m, i) { n(hz(m + 12), i * 0.14, 0.5, 0.5, "t"); n(hz(m), i * 0.14, 0.5, 0.3, "q"); }); });
      o.stopm = wav(0.5, function (n) { n(700, 0, 0.45, 0.7, "q", 90); n(1, 0, 0.12, 0.6, "n"); });
      o.seat = wav(0.35, function (n) { n(hz(79), 0, 0.15, 0.5, "t"); n(hz(84), 0.1, 0.25, 0.5, "t"); });
      o.music = wav(14.4, function (n) {
        var b = 0.45, ch = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
        var mel = [0, 1, 2, 1, 2, 2, 1, -1];
        ch.forEach(function (c, bar) {
          for (var e = 0; e < 8; e++) {
            var at = (bar * 4 + e / 2) * b, k = mel[(e + (bar % 2) * 3) % 8];
            if (k >= 0) n(hz(c[k] + 12), at, 0.3, 0.32, "t");
            if (e % 2 === 0) n(hz(c[e % 4 ? 2 : 0] - 24), at, 0.32, 0.42, "t");
            else c.forEach(function (m) { n(hz(m), at, 0.12, 0.1, "q"); });
            n(1, at, 0.04, 0.13, "n");
          }
        });
      });
    }
    return o;
  };
})();
