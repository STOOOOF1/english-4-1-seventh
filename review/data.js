// محتوى الصفحة كله من «مراجعة لمنهج اللغة الإنجليزية الصف الرابع الابتدائي Top Goal 1» (٧ صفحات).
// الرموز داخل نص السؤال: [[كلمة]] كلمة مفتاحية تظلَّل عند التلميح، {كلمة} كلمة مقصودة، ___ فراغ.
// أنواع السؤال: pick اختيار، type كتابة، order ترتيب. ويفحص الملف: node review/check.cjs
window.DATA = (() => {
  const pick = (q, o, a, why, more) => ({t: 'pick', q, o, a, why, ...more});
  const type = (q, a, why, more) => ({t: 'type', q, a, why, ...more});
  const order = (tokens, a, why, more) => ({t: 'order', o: tokens, a, why, ...more});

  // ---------- قاموس الكلمات (صفحة ٧) ----------
  const units = [
    ['الأولى', 'daughter', `grandparents=الأجداد|parents=الوالدان|aunt=العمة - الخالة|uncle=العم - الخال|cousins=أبناء العم|son=ابن|daughter=ابنة|grandson=حفيد|granddaughter=حفيدة|strong=قوي|lazy=كسول|helpful=متعاون|kind=لطيف|chatty=ثرثار|weak=ضعيف|tired=مرهق|shy=خجول|always=دائمًا|rarely=نادرًا|sometimes=أحيانًا`],
    ['الثانية', 'wash-the-dishes', `chores=مهام منزلية|set the table=يرتب الأطباق على الطاولة|sweep the floor=يكنس الأرض|cut the grass=يقطع العشب|wash the dishes=يغسل الأطباق|clear the table=يشيل الأطباق من على الطاولة|take out the trash=يخرج القمامة|make the bed=يرتب السرير|request=طلب|offer=عرض|cleanliness=نظافة|action=أفعال|things=أشياء|germs=جراثيم|bacteria=بكتيريا|ride=يركب|take a ride=أخذ جولة|get dressed=يرتدي ملابسه|get undressed=يخلع ملابسه|get on=يصعد|get off=ينزل|simple present=مضارع بسيط|present progressive=المضارع المستمر|now=الآن|feed the chickens=يطعم الدجاج|chickens feed=طعام الدجاج|leave=يغادر|leaves=أوراق الشجر|dust=غبار|infection=عدوى`],
    ['الثالثة', 'laugh', `stories=قصص|drop=يُسقط (يُطرح)|carry=يحمل|jump rope=يقفز بالحبل|climb tree=يتسلق الشجرة|dream=يحلم|score=يسجّل هدفًا|laugh=يضحك|shout=يصرخ|prefer=يفضّل|cry=يبكي|call=يتّصل|wait=ينتظر|past=ماضي|affirmative=مثبت|negative=منفي|e-mailed=أرسل عبر البريد الإلكتروني|needed=احتاج|fixed=صلّح|watered=سقى|planted=زرع|stopped=توقّف|invited=دعا|robbed=سرق|text=نص|title=عنوان|characters=شخصيات|setting=المكان - الزمان|scenes=مشاهد|funny=مُضحك`],
    ['الرابعة', 'texting', `play board games=يلعب ألعاب الطاولة|play video games=يلعب ألعاب الفيديو|catch a ball=يمسك بالكرة|dress up=يرتدي|vlogging=تدوين بالفيديو|make a model=يصنع نموذجًا (مجسّمًا)|go shopping=يذهب للتسوق|adjective=صفة|happily=بسعادة|carefully=بحذر|loudly=بصوت عالٍ|quickly=بسرعة|but=لكن|because=بسبب|when=عندما|contrast=تناقض|connect=يربط|game=لعبة|blind=أعمى|hide=يختبئ|inside=داخل|outside=خارج|take a photo=يلتقط صورة|texting=يرسل رسائل نصية|like=يُعجبه|don't like=لا يُعجبه|adverb=ظرف|badly=بشكل سيئ|quietly=بهدوء|slowly=ببطء|luckily=لحسن الحظ|and=و|so=لذا|reason=سبب|time=الوقت|hobby=هواية|hopscotch=لعبة القفز على المربعات (البربر)|dodgeball=لعبة تجنب الكرة`],
  ].map(([name, img, s]) => ({name, img, words: s.split('|').map(w => w.split('='))}));

  const meaning = Object.fromEntries(units.flatMap(u => u.words));
  Object.assign(meaning, {'wake up': 'يستيقظ', 'get up': 'ينهض من السرير', 'catch the bus': 'يلحق بالحافلة', 'get on the bus': 'يصعد إلى الحافلة', 'get off the bus': 'ينزل من الحافلة'});

  // كلمات يتقارب معناها فلا تجتمع في خيارات سؤال واحد
  const close = [['because', 'reason'], ['ride', 'get on'], ['ride', 'take a ride'], ['game', 'hobby'], ['like', 'prefer'], ['time', 'when']];
  const near = (a, b) => close.some(p => p.includes(a) && p.includes(b));
  const vocab = u => u.words.map(([en, ar], i, all) => {
    const others = [];
    for (let k = 1; others.length < 3; k++) {
      const w = all[(i + k * 7) % all.length];
      if (w[0] !== en && !near(w[0], en) && !others.includes(w)) others.push(w);
    }
    return i % 2
      ? pick(ar, [en, ...others.map(w => w[0])], en, `${en} = ${ar}`, {ask: 'اختاري الكلمة الإنجليزية المناسبة لهذا المعنى', rtl: 1, say: en})
      : pick(en, [ar, ...others.map(w => w[1])], ar, `${en} = ${ar}`, {ask: 'ما معنى هذه الكلمة؟', orl: 1, say: en});
  });

  const pictures = rows => rows.flatMap(row => {
    const bank = row.split('|');
    return bank.map(w => pick('', bank, w, `${w} = ${meaning[w]}`, {ask: 'اختاري الكلمة المناسبة للصورة', img: w.replace(/ /g, '-'), say: w}));
  });

  const sections = [
    {id: 'match', name: 'أسئلة عامة', en: 'Match the questions', icon: 's-vlogging', rule: 'ابحثي في السؤال والجواب عن كلمة مشتركة أو كلمتين مرتبطتين في المعنى.', items: [
      pick('How often do you [[walk]] in the park?', ['I always walk in the morning.', 'Yes, I did.', 'I texted my friend.', 'I prefer to play board games.'], 'I always walk in the morning.', 'السؤال How often يعني «كم مرة»، وجوابه فيه always وكلمة walk نفسها.'),
      pick('The opposite of [[get on]] is ___', ['get off', 'get up', 'parents', 'request'], 'get off', 'get on يصعد، وعكسها get off ينزل.'),
      pick('[[Can you help me]] set the table?', ['Request', 'Games from the past', 'Parents', 'get off'], 'Request', 'Can you help me تعني «هل يمكنكِ مساعدتي؟»، فهي طلب Request.', {ask: 'ما نوع هذه الجملة؟'}),
      pick("[[Hopscotch - Blind Man's Buff - Dodgeball]]", ['Games from the past', 'Request', 'Parents', 'I texted my friend.'], 'Games from the past', 'هذه أسماء ألعاب من الماضي.'),
      pick('I [[finished]] my homework, so ___', ['I texted my friend.', 'Yes, I did.', 'Request', 'Parents'], 'I texted my friend.', 'finished فعل ماضٍ، فتأتي بعده نتيجة في الماضي: texted.'),
      pick('[[Did]] you play with your friends today?', ['Yes, I did.', 'I always walk in the morning.', 'I prefer to play board games.', 'Games from the past'], 'Yes, I did.', 'السؤال الذي يبدأ بـ Did جوابه فيه did.'),
      pick('What is your [[favorite activity]]?', ['I prefer to play board games.', 'I texted my friend.', 'Yes, I did.', 'I always walk in the morning.'], 'I prefer to play board games.', 'favorite المفضّل، وprefer أفضّل.'),
      pick('[[Mom + Dad]] = ___', ['Parents', 'Cousins', 'Request', 'Games from the past'], 'Parents', 'الأم والأب معًا هما الوالدان Parents.'),
    ].map(x => ({ask: 'اختاري ما يناسب هذه العبارة', ...x}))},

    {id: 'family', name: 'العائلة', en: 'Family', icon: 'parents', rule: 'السهم والدائرة في الصورة يدلّان على الشخص المطلوب. وكلمة grand تزيد جيلًا: son ابن، وgrandson حفيد.',
      items: pictures(['grandson|grandparents|son|daughter|uncle', 'granddaughter|parents|aunt|cousins'])},
    {id: 'adjectives', name: 'الصفات', en: 'Adjectives', icon: 'kind', rule: 'الصفة كلمة تصف الشخص: كيف هو؟ انظري إلى ما يفعله في الصورة.',
      items: pictures(['lazy|helpful|kind|shy', 'tired|strong|chatty|weak'])},
    {id: 'actions', name: 'الأفعال والمهام', en: 'Actions', icon: 'catch-the-bus', rule: 'انظري إلى اتجاه السهم والحركة: on للصعود، وoff للنزول.',
      items: pictures(['get dressed|wake up|get up|catch the bus|get on the bus', 'cut the grass|planted|get off the bus|get undressed|wash the dishes', 'quietly|watered|quickly|score|laugh', 'outside|inside|hide|texting|dress up'])},

    {id: 'sentences', name: 'الكلمة الشاذة والفراغات', en: 'Odd word and spaces', icon: 'r-siblings', rule: 'في الكلمة الشاذة: ثلاث كلمات من مجموعة واحدة وواحدة لا تنتمي إليها. وفي الفراغ: ابحثي عن الكلمة التي تفسّر الجملة.', items: [
      pick('', ['parents', 'son', 'daughter', 'peach'], 'peach', 'peach خوخ، وبقية الكلمات من أفراد العائلة.', {ask: 'استخرجي الكلمة الشاذة التي لا تنتمي للمجموعة'}),
      pick('', ['dirty', 'clean', 'soap', 'washing'], 'dirty', 'dirty متّسخ، وبقية الكلمات عن النظافة.', {ask: 'استخرجي الكلمة الشاذة التي لا تنتمي للمجموعة'}),
      pick('This is my [[mom and dad]]. They are ___.', ['parents', 'chatty', 'quietly'], 'parents', 'الأم والأب هما الوالدان parents.'),
      pick('Lucy likes to [[talk a lot]]. She is ___.', ['parents', 'chatty', 'quietly'], 'chatty', 'talk a lot تتكلم كثيرًا، أي ثرثارة chatty.'),
      pick('My little brother is [[sleeping]], so we have to talk ___.', ['parents', 'chatty', 'quietly'], 'quietly', 'أخي نائم، فنتكلم بهدوء quietly.'),
    ].map(x => ({ask: 'اختاري الكلمة المناسبة للفراغ', ...x}))},

    {id: 'frequency', name: 'ظروف التكرار', en: 'Adverbs of frequency', icon: 'r-photo', rule: 'always 100% ثم usually 75% ثم sometimes 40% ثم rarely 10% ثم never 0%.', items: [
      order(['always', 'never', 'rarely', 'sometimes', 'usually'], ['always', 'usually', 'sometimes', 'rarely', 'never'], 'always دائمًا، usually عادةً، sometimes أحيانًا، rarely نادرًا، never أبدًا.', {ask: 'رتّبي ظروف التكرار من الأكثر إلى الأقل', labels: ['100%', '75%', '40%', '10%', '0%'], norule: 1, hint: 'always تعني دائمًا، وnever تعني أبدًا. ضعيهما في الطرفين أولًا.'}),
      pick('I go [[every day]] after school to see what they need. I ___ help them.', ['usually', 'always', 'never'], 'always', 'every day كل يوم، فهي 100%: always.'),
      pick("I [[don't like]] taking photos. I ___ take photos.", ['always', 'rarely', 'sometimes'], 'rarely', 'rarely تعني نادرًا؛ لأن الجملة تدل على عدم حب التقاط الصور.'),
    ].map(x => ({ask: 'اختاري ظرف التكرار المناسب', ...x}))},

    {id: 'informal', name: 'اللقب الرسمي والودّي', en: 'Formal and informal', icon: 'grandparents', rule: 'اللقب غير الرسمي يكون في نهايته حرف y.', items: [
      type('Grandma', 'granny', 'Grandma ← granny، وفي نهايتها y.'),
      type('mom', 'mommy', 'mom ← mommy: نضاعف m ثم نضيف y.', {ok: ['mummy']}),
      type('dad', 'daddy', 'dad ← daddy: نضاعف d ثم نضيف y.'),
      type('aunt', 'aunty', 'aunt ← aunty: نضيف y.', {ok: ['auntie']}),
    ].map(x => ({ask: 'اكتبي اللقب غير الرسمي (Informal) لهذه الكلمة', ...x}))},

    {id: 'classify', name: 'فعل أم اسم؟', en: 'Actions or things', icon: 's-leaves', rule: 'إذا أتت الكلمة بعد a أو an أو the أو بعد فعل فغالبًا هي اسم. وإذا جاءت بعد فاعل أو بعد to فهي غالبًا فعل.', items: [
      ['My mom usually gives me [[a]] {ride} to school.', 1, 'جاءت ride بعد a، فهي اسم: توصيلة.'],
      ['I like [[to]] {ride} my bike after school.', 0, 'جاءت ride بعد to، فهي فعل: أركب.'],
      ["[[We]] {leave} school at two o'clock on Thursdays.", 0, 'جاءت leave بعد الفاعل We، فهي فعل: نغادر.'],
      ['Can you put [[the]] {leaves} in the trash can please?', 1, 'جاءت leaves بعد the، فهي اسم: أوراق الشجر.'],
    ].map(([q, i, why]) => pick(q, ['Action فعل', 'Thing اسم'], ['Action فعل', 'Thing اسم'][i], why, {ask: 'هل الكلمة التي تحتها خط فعل أم اسم؟', fixed: 1}))},

    {id: 'past', name: 'الفعل الماضي', en: 'Simple past', icon: 'watered', rule: '١- أغلب الأفعال نضيف لها ed. ٢- المنتهي بحرف e نضيف له d فقط. ٣- القصير (ساكن + علّة + ساكن) نضاعف حرفه الأخير ثم نضيف ed. ٤- ساكن + y: نحذف y ونكتب ied. ٥- حرف علّة + y: نضيف ed فقط.', items: [
      type('clap', 'clapped', 'فعل قصير (CVC): نضاعف p ثم نضيف ed.'),
      type('score', 'scored', 'ينتهي بحرف e، فنضيف d فقط.'),
      type('carry', 'carried', 'قبل y حرف ساكن: نحذف y ونكتب ied.'),
      type('play', 'played', 'قبل y حرف علّة: لا نغيّر y ونضيف ed.'),
      type('rob', 'robbed', 'فعل قصير (CVC): نضاعف b ثم نضيف ed.'),
      type('like', 'liked', 'ينتهي بحرف e، فنضيف d فقط.'),
      type('stop', 'stopped', 'فعل قصير (CVC): نضاعف p ثم نضيف ed.'),
      type('cry', 'cried', 'قبل y حرف ساكن: نحذف y ونكتب ied.'),
    ].map(x => ({ask: 'اكتبي الفعل في الماضي البسيط', ...x}))},

    {id: 'adverbs', name: 'من الصفة إلى الظرف', en: 'Adverbs with ly', icon: 'quickly', rule: 'الصفات العادية نضيف لها ly. والصفات المنتهية بحرف y نحذف y ونكتب ily.', items: [
      type('quiet', 'quietly', 'صفة عادية: نضيف ly.'),
      type('happy', 'happily', 'تنتهي بحرف y: نحذفه ونكتب ily.'),
      type('quick', 'quickly', 'صفة عادية: نضيف ly.'),
      type('bad', 'badly', 'صفة عادية: نضيف ly.'),
      type('loud', 'loudly', 'صفة عادية: نضيف ly.'),
      type('careful', 'carefully', 'صفة عادية: نضيف ly، فيجتمع حرفا l.'),
    ].map(x => ({ask: 'حوّلي الصفة (Adjective) إلى ظرف (Adverb)', ...x}))},

    {id: 'grammar', name: 'القواعد', en: 'Grammar', icon: 's-ride', rule: 'مع I / You / We / They نستعمل do، ومع He / She / It نستعمل does. وبعد Can وdidn\'t يأتي الفعل في صورته الأساسية.', items: [
      pick('[[How often]] ___ [[you]] see your cousins?', ['do', 'does', 'is', 'are'], 'do', 'مع you نستعمل do.'),
      pick("These are [[their]] photos. They're ___.", ['his', 'hers', 'mine', 'theirs'], 'theirs', 'صفة الملكية their، وضميرها theirs.'),
      pick("She [[can run]], ___ she [[can't swim]]. She's not good at swimming.", ['when', 'but', 'so', 'because'], 'but', 'الجملتان متناقضتان: تستطيع ولا تستطيع، فنستعمل but.'),
      pick('She likes playing [[the guitar]] ___ [[the piano]].', ['when', 'but', 'so', 'and'], 'and', 'شيئان متشابهان نربطهما بـ and.'),
      pick('She [[went outside]] ___ she wanted [[to play]] with the ball.', ['when', 'but', 'and', 'because'], 'because', 'الرغبة في اللعب سبب خروجها، فنستعمل because.'),
      pick('He was [[tired]], ___ [[he slept]] a lot.', ['so', 'but', 'because'], 'so', 'النوم نتيجة التعب، فنستعمل so.'),
      pick('[[Can]] you ___ the cat after you read your book?', ['feed', 'feeds', 'fed'], 'feed', 'بعد Can يأتي الفعل في صورته الأساسية دون إضافات.'),
      pick("She [[didn't]] ___ the tree.", ['climb', 'climbed', 'climbs'], 'climb', "بعد didn't يأتي الفعل في صورته الأساسية دون إضافة ed."),
      pick('Asma is [[not]] ___ homework [[now]].', ['doing', 'did', 'does'], 'doing', 'كلمة now تدل على المضارع المستمر، ونستخدم is + verb-ing.'),
    ].map(x => ({ask: 'اختاري الإجابة الصحيحة', ...x}))},

    {id: 'connect', name: 'أدوات الربط والملكية', en: 'Conjunctions and possessives', icon: 'cousins', rule: 'صفة الملكية يأتي بعدها اسم: my book. وضمير الملكية يأتي وحده: It is mine. ولأدوات الربط: because للسبب، so للنتيجة، but للتناقض، and للتشابه، when للوقت.', items: [
      ...[['because', 'السبب', 'Why we do something.'], ['so', 'النتيجة', 'The result of what we do.'], ['but', 'جمل متناقضة', 'Difference between two ideas.'], ['and', 'جمل متشابهة', 'Connects similar ideas.'], ['when', 'الوقت', 'The time to do something.']]
        .map(([w, ar, en]) => pick(w, ['السبب', 'النتيجة', 'جمل متناقضة', 'جمل متشابهة', 'الوقت'], ar, `${w}: ${en}`, {ask: 'فيمَ نستعمل أداة الربط هذه؟', orl: 1, norule: 1, hint: en})),
      ...[['my', 'mine', 'yours hers theirs'], ['your', 'yours', 'mine ours his'], ['his', 'his', 'hers its mine'], ['her', 'hers', 'his theirs yours'], ['its', 'its', 'his ours hers'], ['our', 'ours', 'yours theirs mine'], ['their', 'theirs', 'ours hers its']]
        .map(([w, a, o]) => pick(w, [a, ...o.split(' ')], a, w === a ? `${w} لا تتغيّر: صفة الملكية وضميرها سواء.` : `صفة الملكية ${w}، وضميرها ${a}.`, {ask: 'اختاري ضمير الملكية المقابل لهذه الصفة', norule: 1, hint: 'أغلب ضمائر الملكية تنتهي بحرف s، إلا mine.'})),
    ]},

    {id: 'order', name: 'ترتيب الجمل', en: 'Order the words', icon: 'planted', rule: 'السؤال: فعل be ثم الفاعل ثم الفعل مع ing ثم التكملة ثم ؟. والجملة المثبتة: الفاعل ثم الفعل في الماضي ثم التكملة.', items: [
      order(['they', 'Are', '?', 'now', 'getting up'], ['Are', 'they', 'getting up', 'now', '?'], 'فعل be ثم الفاعل ثم الفعل مع ing ثم التكملة ثم علامة السؤال.', {ask: 'رتّبي الكلمات لتكوّني سؤالًا صحيحًا', say: 'Are they getting up now?'}),
      order(['last weekend', 'planted', 'We', 'flowers'], ['We', 'planted', 'flowers', 'last weekend'], 'الفاعل We ثم الفعل في الماضي planted ثم التكملة.', {ask: 'رتّبي الكلمات لتكوّني جملة صحيحة', say: 'We planted flowers last weekend.'}),
    ]},

    {id: 'forms', name: 'النفي والسؤال', en: 'Negatives and questions', icon: 'r-play', rule: "المضارع البسيط: النفي بـ don't أو doesn't ثم الفعل في صورته الأساسية. والسؤال بـ Do أو Does ثم الفاعل ثم الفعل في صورته الأساسية.", items: [
      ['I play the guitar.', 0, ["I don't play the guitar.", "I doesn't play the guitar.", "I don't plays the guitar."], "مع I نستعمل don't."],
      ['You read books.', 1, ['Do you read books?', 'Does you read books?', 'Do you reads books?'], 'مع you نستعمل Do.'],
      ['He drives a taxi.', 0, ["He doesn't drive a taxi.", "He don't drive a taxi.", "He doesn't drives a taxi."], "مع He نستعمل doesn't، ونحذف s من الفعل."],
      ['She runs fast.', 1, ['Does she run fast?', 'Do she run fast?', 'Does she runs fast?'], 'مع She نستعمل Does، ونحذف s من الفعل.'],
      ['It barks loudly.', 0, ["It doesn't bark loudly.", "It don't bark loudly.", "It doesn't barks loudly."], "مع It نستعمل doesn't، ونحذف s من الفعل."],
      ['We watch movies.', 1, ['Do we watch movies?', 'Does we watch movies?', 'Do we watches movies?'], 'مع We نستعمل Do.'],
      ['They cook dinner.', 0, ["They don't cook dinner.", "They doesn't cook dinner.", "They don't cooks dinner."], "مع They نستعمل don't."],
    ].map(([q, i, o, why]) => pick(q, o, o[0], why, {ask: ['اختاري النفي الصحيح لهذه الجملة', 'اختاري السؤال الصحيح من هذه الجملة'][i]}))},

    {id: 'verbs', name: 'تصحيح الأفعال', en: 'Correct the verbs', icon: 'score', rule: "مع now وat the moment نضيف ing. ومع always وon weekends مضارع بسيط، ونضيف s أو es مع He / She / It. ومع ago ماضٍ. وبعد Did وdidn't الفعل في صورته الأساسية.", items: [
      type('She [[is]] ( {watch} ) TV [[now]].', 'watching', 'كلمة now تدل على المضارع المستمر، فيُختم الفعل بـ ing.'),
      type('[[They]] ( {playing} ) football [[on weekends]].', 'play', 'on weekends تدل على المضارع البسيط، فالفعل في شكله الأساسي بدون ing.'),
      type('He [[is]] ( {eat} ) pizza [[at the moment]].', 'eating', 'at the moment تدل على المضارع المستمر، فيُختم الفعل بـ ing.'),
      type('[[She always]] ( {wash} ) the dishes.', 'washes', 'always تدل على المضارع البسيط، ومع She تصبح wash ← washes.'),
      type('She ( {move} ) to town two years [[ago]].', 'moved', 'two years ago قبل سنتين، فالفعل ماضٍ: moved.'),
      type("On the weekend, I [[didn't]] ( {watched} ) TV.", 'watch', "بعد didn't يأتي الفعل في صيغة المصدر بدون أي تغييرات."),
      type('[[Did]] he ( {scored} ) many goals?', 'score', 'بعد Did يأتي الفعل في صيغة المصدر بدون أي تغييرات.'),
      type("( {Do} ) you play board games at Jack's house? No, I [[didn't]].", 'Did', "الجواب didn't يدل على الماضي، فالسؤال بـ Did بدلًا من Do."),
      type('He was [[tired]], ( {but} ) he [[slept]] a lot.', 'so', 'النوم الكثير نتيجة التعب، فنستعمل so.'),
    ].map(x => ({ask: 'صحّحي الكلمة الخاطئة التي بين القوسين', ...x}))},

    {id: 'reading', name: 'قراءة الجمل', en: 'Reading short sentences', icon: 'r-rope', rule: 'انظري إلى الصورة أولًا: من فيها؟ وماذا يفعل؟ ثم ابحثي عن الكلمة التي تطابقها.', items: [
      ['r-siblings', 'I have a brother and a sister.', 'I have 2 grandparents.', 'في الصورة ولد وبنت: a brother and a sister.'],
      ['r-play', 'I sometimes play with my cousins.', 'I usually go fishing with my parents.', 'في الصورة أطفال يلعبون: play.'],
      ['r-photo', "Let's take this photo.", "Sorry, I'm late.", 'في الصورة كاميرا: take this photo.'],
      ['r-sweep', 'They sweep the floor.', 'They clear the table.', 'في الصورة مكنستان: sweep the floor.'],
      ['r-strong', 'He is a strong man.', 'He is a weak man.', 'يرفع الأثقال بسهولة، فهو قوي strong.'],
      ['r-bag', 'He carried his bag.', 'He scored a goal.', 'يحمل حقيبة: carried his bag.'],
      // نسخة الحل المرفقة تختار Yes, we did. والصورة (وجه حزين وإبهام إلى أسفل) توافق No, we didn't. وكذلك تعتمد لعبة المغامرة.
      ['r-lost', "No, we didn't.", 'Yes, we did.', "الوجه حزين والإبهام إلى أسفل، أي لم نفز: No, we didn't.", 'Did you win?'],
      ['r-cook', 'He is cooking badly.', 'He is cooking carefully.', 'الطباخ منزعج والطعام يحترق: badly بشكل سيئ.'],
      ['r-rope', 'I like to jump rope.', 'I like to climb trees.', 'البنت تقفز بالحبل: jump rope.'],
    ].map(([img, a, b, why, q]) => pick(q || '', [a, b], a, why, {ask: q ? 'اختاري الجواب المناسب للصورة' : 'اختاري الجملة المناسبة للصورة', img}))},

    {id: 'spelling', name: 'الإملاء الصحيح', en: 'Correct spelling', icon: 's-game', rule: 'انطقي الكلمة ببطء، واستمعي لكل صوت فيها قبل أن تختاري.', items: [
      ['s-family', 'family', 'vemile', 'عائلة'], ['helpful', 'helpful', 'helbfel', 'متعاون'], ['weak', 'weak', 'week', 'ضعيف، أما week فتعني أسبوعًا'], ['s-ride', 'ride', 'rade', 'يركب'], ['s-game', 'game', 'gime', 'لعبة'],
      ['catch-the-bus', 'catch', 'catsk', 'يلحق أو يمسك'], ['s-vlogging', 'vlogging', 'flogging', 'تدوين بالفيديو'], ['s-wait', 'wait', 'weet', 'ينتظر'], ['s-flu', 'flu', 'vlo', 'إنفلونزا'], ['s-leaves', 'leaves', 'leafes', 'أوراق الشجر'],
    ].map(([img, a, b, ar]) => pick('', [a, b], a, `${a} = ${ar}`, {ask: 'اختاري الإملاء الصحيح للكلمة', img, say: a}))},

    {id: 'letters', name: 'ترتيب الحروف', en: 'Unscramble the letters', icon: 'u-call', rule: 'خمّني الكلمة من الصورة، ثم رتّبي حروفها حرفًا حرفًا.', items: [
      ['u-call', 'clla', 'call', 'يتّصل'], ['u-feed', 'efed', 'feed', 'يطعم'], ['u-lazy', 'lyaz', 'lazy', 'كسول'], ['u-climb', 'ibmcl', 'climb', 'يتسلق'],
    ].map(([img, mix, a, ar]) => order([...mix], [...a], `${a} = ${ar}`, {ask: 'رتّبي الحروف لتكوّني الكلمة', img, sep: '', say: a}))},

    ...units.map((u, i) => ({id: 'unit-' + (i + 1), name: 'كلمات الوحدة ' + u.name, en: 'Unit ' + (i + 1) + ' words', icon: u.img, words: 1, items: vocab(u)})),
  ];
  for (const s of sections) s.items.forEach((x, i) => { x.id = s.id + '-' + (i + 1); x.s = s.id; if (!x.norule && s.rule && !x.hint) x.hint = s.rule; });
  return sections;
})();
