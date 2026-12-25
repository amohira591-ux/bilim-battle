-- Avtomatik yaratilgan: npm run seed:sql. Qayta ishga tushirish xavfsiz.
begin;
insert into public.categories (slug, name, icon, color) values
  ('astronomiya', 'Astronomiya', 'rocket', '#6C4AFF'),
  ('tarix', 'Tarix', 'landmark', '#0E9384'),
  ('texnologiya', 'Texnologiya', 'cpu', '#2563EB'),
  ('geografiya', 'Geografiya', 'globe', '#0284C7'),
  ('sport', 'Sport', 'goal', '#16A34A'),
  ('fan', 'Fan', 'flask', '#DB2777'),
  ('tabiat', 'Tabiat', 'paw', '#EA580C'),
  ('matematika', 'Matematika', 'calculator', '#7C3AED'),
  ('kongilochar', 'Ko''ngilochar', 'film', '#E11D48'),
  ('it', 'IT', 'code', '#334155')
on conflict (slug) do nothing;

-- Koinot sirlari
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'koinot-sirlari', 'Koinot sirlari', 'Sayyoralar, yulduzlar va kosmik parvozlar bo''ylab sayohat.', 'space', 'mixed', true, id from public.categories where slug = 'astronomiya'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('koinot-sirlari-01', 'Quyosh tizimidagi eng katta sayyora qaysi?', '["Yupiter","Saturn","Neptun","Yer"]', 0, 'Yupiterning massasi qolgan barcha sayyoralar massasi yig''indisidan ham katta.', 'easy'),
  ('koinot-sirlari-02', 'Quyoshga eng yaqin sayyora qaysi?', '["Venera","Mars","Merkuriy","Yer"]', 2, 'Merkuriy Quyoshdan o''rtacha 58 million km uzoqlikda joylashgan.', 'easy'),
  ('koinot-sirlari-03', 'Qaysi sayyora «Qizil sayyora» deb ataladi?', '["Venera","Yupiter","Uran","Mars"]', 3, 'Mars yuzasidagi temir oksidi unga qizg''ish rang beradi.', 'easy'),
  ('koinot-sirlari-04', 'Yerning tabiiy yo''ldoshi qaysi?', '["Titan","Fobos","Yevropa","Oy"]', 3, 'Oy Yerning yagona doimiy tabiiy yo''ldoshidir.', 'easy'),
  ('koinot-sirlari-05', 'Koinotga uchgan birinchi inson kim?', '["Yuriy Gagarin","Nil Armstrong","Aleksey Leonov","Jon Glenn"]', 0, 'Yuriy Gagarin 1961-yil 12-aprelda «Vostok-1» kemasida Yer orbitasiga chiqqan.', 'easy'),
  ('koinot-sirlari-06', 'Inson Oyga birinchi marta qaysi yilda qadam qo''ygan?', '["1969-yil","1961-yil","1972-yil","1957-yil"]', 0, '«Apollon-11» ekipaji 1969-yil iyulda Oyga qo''ngan.', 'medium'),
  ('koinot-sirlari-07', 'Bizning galaktikamiz qanday nomlanadi?', '["Andromeda","Uchburchak","Sombrero","Somon yo''li"]', 3, 'Quyosh tizimi Somon yo''li galaktikasida joylashgan.', 'easy'),
  ('koinot-sirlari-08', 'Quyosh asosan qaysi ikki elementdan tashkil topgan?', '["Kislorod va azot","Temir va nikel","Uglerod va kislorod","Vodorod va geliy"]', 3, 'Quyosh massasining taxminan 98 foizini vodorod va geliy tashkil etadi.', 'medium'),
  ('koinot-sirlari-09', 'Quyosh tizimidagi eng issiq sayyora qaysi?', '["Venera","Merkuriy","Mars","Yupiter"]', 0, 'Zich karbonat angidridli atmosfera issiqlikni ushlab qoladi: Venera yuzasida harorat taxminan 465 °C.', 'medium'),
  ('koinot-sirlari-10', 'Yorug''lik Quyoshdan Yergacha taxminan qancha vaqtda yetib keladi?', '["8 soniya","8 daqiqa","1 soat","24 soat"]', 1, 'Yorug''lik 150 million km masofani taxminan 8 daqiqa 20 soniyada bosib o''tadi.', 'medium'),
  ('koinot-sirlari-11', '1957-yilda uchirilgan birinchi sun''iy yo''ldosh qanday nomlangan?', '["Explorer-1","Sputnik-1","Vostok-1","Voyager-1"]', 1, '«Sputnik-1» 1957-yil 4-oktabrda orbitaga chiqarilgan.', 'medium'),
  ('koinot-sirlari-12', 'Quyosh tizimidagi eng baland vulqon — Olimp tog''i qaysi sayyorada?', '["Venera","Yer","Mars","Merkuriy"]', 2, 'Marsdagi Olimp tog''ining balandligi taxminan 22 km.', 'medium'),
  ('koinot-sirlari-13', 'Yorug''lik yili nimani o''lchaydi?', '["Masofani","Vaqtni","Tezlikni","Yorqinlikni"]', 0, 'Yorug''lik yili — yorug''likning bir yilda bosib o''tadigan masofasi, taxminan 9,46 trillion km.', 'hard'),
  ('koinot-sirlari-14', 'Quyoshdan keyin Yerga eng yaqin yulduz qaysi?', '["Proksima Sentavr","Sirius","Vega","Betelgeyze"]', 0, 'Proksima Sentavrgacha masofa taxminan 4,24 yorug''lik yili.', 'hard'),
  ('koinot-sirlari-15', 'Titan qaysi sayyoraning yo''ldoshi?', '["Yupiter","Saturn","Neptun","Uran"]', 1, 'Titan — Saturnning eng katta yo''ldoshi va zich atmosferaga ega.', 'hard')
) as v (k, q, o, a, e, d) where c.slug = 'koinot-sirlari'
on conflict (seed_key) do nothing;

-- O'zbekiston tarixi
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'ozbekiston-tarixi', 'O''zbekiston tarixi', 'Buyuk ajdodlar, qadimiy davlatlar va mustaqillik yo''li.', 'history', 'mixed', true, id from public.categories where slug = 'tarix'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('ozbekiston-tarixi-01', 'O''zbekiston davlat mustaqilligi qachon e''lon qilingan?', '["1991-yil 31-avgust","1990-yil 20-iyun","1992-yil 8-dekabr","1989-yil 21-oktabr"]', 0, 'Mustaqillik 1991-yil 31-avgustda e''lon qilingan, 1-sentabr esa Mustaqillik kuni deb belgilangan.', 'easy'),
  ('ozbekiston-tarixi-02', 'Amir Temur davlatining poytaxti qaysi shahar bo''lgan?', '["Buxoro","Xiva","Toshkent","Samarqand"]', 3, 'Amir Temur Samarqandni saltanat poytaxtiga aylantirgan.', 'easy'),
  ('ozbekiston-tarixi-03', 'Mirzo Ulug''bek o''z rasadxonasini qaysi shaharda qurdirgan?', '["Buxoro","Samarqand","Hirot","Toshkent"]', 1, 'Ulug''bek rasadxonasi XV asrda Samarqand yaqinida qurilgan.', 'easy'),
  ('ozbekiston-tarixi-04', 'Amir Temur qaysi yilda tug''ilgan?', '["1336-yil","1370-yil","1405-yil","1299-yil"]', 0, 'Amir Temur 1336-yilda Kesh (hozirgi Shahrisabz) yaqinida tug''ilgan.', 'medium'),
  ('ozbekiston-tarixi-05', 'O''zbekiston Respublikasi Konstitutsiyasi birinchi marta qachon qabul qilingan?', '["1991-yil 1-sentabr","1992-yil 8-dekabr","1993-yil 2-sentabr","1994-yil 1-iyul"]', 1, '8-dekabr O''zbekistonda Konstitutsiya kuni sifatida nishonlanadi.', 'medium'),
  ('ozbekiston-tarixi-06', 'Milliy valyuta — so''m qaysi yilda muomalaga kiritilgan?', '["1994-yil","1991-yil","1996-yil","2000-yil"]', 0, 'Milliy valyuta so''m 1994-yil 1-iyuldan muomalaga kiritilgan.', 'medium'),
  ('ozbekiston-tarixi-07', 'Zahiriddin Muhammad Bobur qaysi shaharda tug''ilgan?', '["Namangan","Andijon","Samarqand","Qo''qon"]', 1, 'Bobur 1483-yilda Andijonda tug''ilgan.', 'easy'),
  ('ozbekiston-tarixi-08', 'Bobur Hindistonda qaysi sulolaga asos solgan?', '["Shayboniylar","Somoniylar","Boburiylar","Ashtarxoniylar"]', 2, '1526-yilgi Panipat jangidan so''ng Boburiylar davlati tashkil topgan.', 'easy'),
  ('ozbekiston-tarixi-09', 'Xorazmshohlar davlatining mo''g''ullarga qarshi kurashgan so''nggi hukmdori kim?', '["Alouddin Muhammad","Najmiddin Kubro","Jaloliddin Manguberdi","Temur Malik"]', 2, 'Jaloliddin Manguberdi 1231-yilgacha mo''g''ullarga qarshi kurash olib borgan.', 'medium'),
  ('ozbekiston-tarixi-10', '«Al-jabr» fani asoschisi hisoblangan xorazmlik olim kim?', '["Abu Rayhon Beruniy","Ahmad al-Farg''oniy","Muhammad al-Xorazmiy","Abu Nasr Forobiy"]', 2, '«Algebra» so''zi al-Xorazmiy asari nomidan kelib chiqqan.', 'easy'),
  ('ozbekiston-tarixi-11', '«Tib qonunlari» asarining muallifi kim?', '["Abu Ali ibn Sino","Abu Rayhon Beruniy","Imom al-Buxoriy","Mirzo Ulug''bek"]', 0, 'Ibn Sinoning bu asari Yevropa universitetlarida asrlar davomida o''qitilgan.', 'easy'),
  ('ozbekiston-tarixi-12', 'Ismoil Somoniy davrida Somoniylar davlatining poytaxti qaysi shahar bo''lgan?', '["Buxoro","Samarqand","Urganch","Termiz"]', 0, 'Ismoil Somoniy Buxoroni davlat poytaxti va yirik ilm-fan markaziga aylantirgan.', 'hard'),
  ('ozbekiston-tarixi-13', 'Yunon-Baqtriya podsholigi parchalangach, o''lka hududida qaysi yirik imperiya shakllangan?', '["Usmonli imperiyasi","Rim imperiyasi","Vizantiya","Kushon imperiyasi"]', 3, 'Kushon imperiyasi milodiy I–III asrlarda ravnaq topgan, Kanishka uning mashhur hukmdori bo''lgan.', 'hard'),
  ('ozbekiston-tarixi-14', 'Shayboniylar sulolasiga Movarounnahrda kim asos solgan?', '["Abdullaxon II","Ubaydullaxon","Boqi Muhammad","Muhammad Shayboniyxon"]', 3, 'Muhammad Shayboniyxon XVI asr boshida temuriylardan Movarounnahrni egallagan.', 'hard'),
  ('ozbekiston-tarixi-15', 'Toshkentda kuchli zilzila qaysi yilda sodir bo''lgan?', '["1956-yil","1966-yil","1976-yil","1948-yil"]', 1, '1966-yil 26-aprelda sodir bo''lgan zilziladan so''ng shahar qayta qurilgan.', 'medium')
) as v (k, q, o, a, e, d) where c.slug = 'ozbekiston-tarixi'
on conflict (seed_key) do nothing;

-- AI va texnologiyalar
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'ai-va-texnologiyalar', 'AI va texnologiyalar', 'Sun''iy intellekt, kompyuterlar va kelajak texnologiyalari.', 'chip', 'mixed', true, id from public.categories where slug = 'texnologiya'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('ai-va-texnologiyalar-01', '«AI» qisqartmasi inglizchada nimani anglatadi?', '["Automatic Internet","Advanced Information","Artificial Intelligence","Applied Interface"]', 2, 'Artificial Intelligence — sun''iy intellekt degani.', 'easy'),
  ('ai-va-texnologiyalar-02', 'Kompyuterning «miyasi» deb qaysi qurilma ataladi?', '["Monitor","Protsessor","Klaviatura","Quvvat bloki"]', 1, 'Protsessor (CPU) buyruqlarni bajaradi va hisob-kitoblarni amalga oshiradi.', 'easy'),
  ('ai-va-texnologiyalar-03', 'Bir baytda necha bit bor?', '["4","8","16","10"]', 1, 'Zamonaviy kompyuterlarda bir bayt 8 bitga teng.', 'easy'),
  ('ai-va-texnologiyalar-04', '«Mashinani o''qitish» (machine learning) nima?', '["Robotlarni zavodda yig''ish","Tizimning ma''lumotlardan qonuniyat o''rganishi","Kompyuterni tezroq yoqish usuli","Internet tezligini o''lchash"]', 1, 'Mashinani o''qitishda dastur qoidalarni misollar asosida o''zi topadi.', 'easy'),
  ('ai-va-texnologiyalar-05', 'Sun''iy neyron tarmoqlar nimadan ilhomlanib yaratilgan?', '["O''rgimchak to''ridan","Shahar yo''llaridan","Inson miyasidagi neyronlardan","Quyosh tizimidan"]', 2, 'Neyron tarmoqlar biologik neyronlar ishining soddalashtirilgan modelidir.', 'medium'),
  ('ai-va-texnologiyalar-06', '1997-yilda Garri Kasparovni mag''lub etgan shaxmat kompyuteri qaysi?', '["AlphaGo","Deep Blue","Watson","Stockfish"]', 1, 'IBM kompaniyasining Deep Blue kompyuteri jahon chempionini olti partiyali uchrashuvda yengan.', 'medium'),
  ('ai-va-texnologiyalar-07', 'Mashina insondek fikrlashini tekshiruvchi mashhur testni kim taklif qilgan?', '["Bill Geyts","Stiv Jobs","Alan Turing","Nikola Tesla"]', 2, 'Turing testi 1950-yilda taklif qilingan.', 'medium'),
  ('ai-va-texnologiyalar-08', 'Butunjahon o''rgimchak to''ri (WWW) ixtirochisi kim?', '["Mark Sukerberg","Larri Peyj","Linus Torvalds","Tim Berners-Li"]', 3, 'Tim Berners-Li 1989-yilda CERN tashkilotida WWW g''oyasini taklif qilgan.', 'medium'),
  ('ai-va-texnologiyalar-09', 'ChatGPT qaysi kompaniya tomonidan yaratilgan?', '["OpenAI","Google","Apple","Amazon"]', 0, 'OpenAI ChatGPT''ni 2022-yil noyabrda ommaga taqdim etgan.', 'easy'),
  ('ai-va-texnologiyalar-10', '«Gemini» sun''iy intellekt modellari qaysi kompaniyaga tegishli?', '["Google","Microsoft","Samsung","Intel"]', 0, 'Gemini modellari Google DeepMind tomonidan ishlab chiqilgan.', 'easy'),
  ('ai-va-texnologiyalar-11', 'GPU dastlab asosan nima uchun yaratilgan?', '["Ovoz yozish","Batareyani quvvatlash","Grafikani qayta ishlash","Internetga ulanish"]', 2, 'GPU ko''plab parallel hisoblarni bajara olgani uchun hozir AI modellarini o''qitishda ham ishlatiladi.', 'medium'),
  ('ai-va-texnologiyalar-12', 'AI modelining ishonch bilan noto''g''ri ma''lumot to''qib chiqarishi nima deb ataladi?', '["Kompilyatsiya","Gallyutsinatsiya","Fragmentatsiya","Sinxronlash"]', 1, 'Shu sababli AI javoblarini ishonchli manbalar bilan tekshirish muhim.', 'medium'),
  ('ai-va-texnologiyalar-13', '2016-yilda Li Sedolni yenggan AlphaGo dasturi qaysi o''yinni o''ynagan?', '["Shaxmat","Go","Poker","Shashka"]', 1, 'AlphaGo DeepMind tomonidan yaratilgan bo''lib, Li Sedolni 4:1 hisobida yenggan.', 'hard'),
  ('ai-va-texnologiyalar-14', 'ChatGPT nomidagi «T» harfi nimani anglatadi?', '["Technology","Training","Transformer","Text"]', 2, 'GPT — Generative Pre-trained Transformer. Transformer arxitekturasi 2017-yilda taklif qilingan.', 'hard'),
  ('ai-va-texnologiyalar-15', 'Modelning o''quv ma''lumotlarini yodlab olib, yangi ma''lumotda yomon ishlashi nima deyiladi?', '["Debugging","Overfitting","Caching","Rendering"]', 1, 'Overfitting (haddan ortiq moslashish) model umumlashtira olmaganini bildiradi.', 'hard')
) as v (k, q, o, a, e, d) where c.slug = 'ai-va-texnologiyalar'
on conflict (seed_key) do nothing;

-- Dunyo geografiyasi
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'dunyo-geografiyasi', 'Dunyo geografiyasi', 'Poytaxtlar, tog''lar, okeanlar va hayratli joylar.', 'globe', 'mixed', true, id from public.categories where slug = 'geografiya'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('dunyo-geografiyasi-01', 'Maydoni bo''yicha dunyodagi eng katta davlat qaysi?', '["Kanada","Xitoy","AQSH","Rossiya"]', 3, 'Rossiyaning maydoni 17 million kvadrat kilometrdan ortiq.', 'easy'),
  ('dunyo-geografiyasi-02', 'Dunyodagi eng baland tog'' cho''qqisi qaysi?', '["Everest","K2","Kilimanjaro","Elbrus"]', 0, 'Everest (Jomolungma) dengiz sathidan taxminan 8849 metr baland.', 'easy'),
  ('dunyo-geografiyasi-03', 'Eng katta okean qaysi?', '["Tinch okeani","Atlantika okeani","Hind okeani","Shimoliy Muz okeani"]', 0, 'Tinch okeani Yer yuzasining qariyb uchdan bir qismini egallaydi.', 'easy'),
  ('dunyo-geografiyasi-04', 'Yaponiyaning poytaxti qaysi shahar?', '["Tokio","Osaka","Kioto","Seul"]', 0, 'Tokio dunyodagi eng yirik shahar aglomeratsiyalaridan biridir.', 'easy'),
  ('dunyo-geografiyasi-05', 'Avstraliyaning poytaxti qaysi shahar?', '["Kanberra","Sidney","Melburn","Pert"]', 0, 'Kanberra Sidney va Melburn o''rtasidagi murosa sifatida poytaxt etib tanlangan.', 'medium'),
  ('dunyo-geografiyasi-06', 'Kanadaning poytaxti qaysi?', '["Toronto","Ottava","Vankuver","Monreal"]', 1, 'Ottava Ontario provinsiyasida joylashgan.', 'medium'),
  ('dunyo-geografiyasi-07', 'Sahroi Kabir qaysi qit''ada joylashgan?', '["Osiyo","Avstraliya","Janubiy Amerika","Afrika"]', 3, 'Sahroi Kabir — dunyodagi eng katta issiq cho''l.', 'easy'),
  ('dunyo-geografiyasi-08', 'Dunyodagi eng chuqur ko''l qaysi?', '["Kaspiy","Viktoriya","Baykal","Tanganika"]', 2, 'Baykalning eng chuqur joyi 1642 metrga yetadi.', 'medium'),
  ('dunyo-geografiyasi-09', 'Dengizga chiqish uchun kamida ikki davlatni kesib o''tish kerak bo''lgan davlat qaysi?', '["O''zbekiston","Qozog''iston","Mongoliya","Afg''oniston"]', 0, 'Dunyoda bunday davlat ikkita: O''zbekiston va Lixtenshteyn.', 'hard'),
  ('dunyo-geografiyasi-10', 'Suvi eng ko''p daryo qaysi?', '["Amazonka","Nil","Yanszi","Missisipi"]', 0, 'Amazonka okeanga boshqa har qanday daryodan ko''proq suv quyadi.', 'medium'),
  ('dunyo-geografiyasi-11', 'Maydoni bo''yicha eng kichik davlat qaysi?', '["Monako","San-Marino","Malta","Vatikan"]', 3, 'Vatikan maydoni atigi 0,44 kvadrat kilometr.', 'easy'),
  ('dunyo-geografiyasi-12', 'Yevropa va Osiyoni ajratib turuvchi bo''g''oz qaysi?', '["Bosfor","Gibraltar","Bering","Malakka"]', 0, 'Bosfor bo''g''ozi Istanbul shahri orqali o''tadi.', 'medium'),
  ('dunyo-geografiyasi-13', 'Machu-Pikchu qadimiy shahri qaysi davlatda joylashgan?', '["Meksika","Chili","Peru","Boliviya"]', 2, 'Machu-Pikchu XV asrda inklar tomonidan And tog''larida qurilgan.', 'medium'),
  ('dunyo-geografiyasi-14', 'Dunyodagi eng katta orol qaysi?', '["Grenlandiya","Madagaskar","Yangi Gvineya","Borneo"]', 0, 'Grenlandiya maydoni 2 million kvadrat kilometrdan ortiq.', 'medium'),
  ('dunyo-geografiyasi-15', 'Okeandagi eng chuqur joy — Mariana cho''kmasi qaysi okeanda?', '["Atlantika okeani","Hind okeani","Tinch okeani","Janubiy okean"]', 2, 'Mariana cho''kmasining chuqurligi taxminan 11 kilometr.', 'hard')
) as v (k, q, o, a, e, d) where c.slug = 'dunyo-geografiyasi'
on conflict (seed_key) do nothing;

-- Futbol olami
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'futbol-olami', 'Futbol olami', 'Mundiallar, afsonaviy futbolchilar va mashhur klublar.', 'football', 'mixed', true, id from public.categories where slug = 'sport'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('futbol-olami-01', 'Futbolda bir jamoadan maydonga nechta o''yinchi tushadi?', '["11","10","9","12"]', 0, 'Darvozabon bilan birga 11 nafar o''yinchi maydonga tushadi.', 'easy'),
  ('futbol-olami-02', 'Futbol o''yinining asosiy vaqti necha daqiqa davom etadi?', '["80","100","90","60"]', 2, 'O''yin 45 daqiqadan iborat ikki bo''limdan tashkil topgan.', 'easy'),
  ('futbol-olami-03', '2022-yilgi Jahon chempionati g''olibi qaysi terma jamoa?', '["Fransiya","Braziliya","Xorvatiya","Argentina"]', 3, 'Argentina finalda Fransiyani penaltilar seriyasida yenggan.', 'easy'),
  ('futbol-olami-04', 'Erkaklar o''rtasida Jahon chempionatini eng ko''p, 5 marta yutgan terma jamoa qaysi?', '["Germaniya","Italiya","Braziliya","Argentina"]', 2, 'Braziliya 1958, 1962, 1970, 1994 va 2002-yillarda chempion bo''lgan.', 'easy'),
  ('futbol-olami-05', 'Birinchi futbol Jahon chempionati qayerda o''tkazilgan?', '["Braziliya","Urugvay","Italiya","Angliya"]', 1, '1930-yilgi birinchi mundialda mezbon Urugvay g''olib chiqqan.', 'medium'),
  ('futbol-olami-06', 'Penalti nuqtasi darvoza chizig''idan necha metr uzoqlikda?', '["9 metr","11 metr","12 metr","16 metr"]', 1, 'Penalti 11 metrlik nuqtadan amalga oshiriladi.', 'easy'),
  ('futbol-olami-07', 'Bir o''yinchining bir o''yinda uchta gol urishi nima deyiladi?', '["Xet-trik","Dubl","Poker","Ofsayd"]', 0, 'Ikkita gol — dubl, uchta gol — xet-trik deb ataladi.', 'easy'),
  ('futbol-olami-08', 'Santyago Bernabeu stadioni qaysi klubning uy maydoni?', '["Barselona","Real Madrid","Atletiko Madrid","Sevilya"]', 1, 'Stadion klubning sobiq prezidenti Santyago Bernabeu nomi bilan ataladi.', 'easy'),
  ('futbol-olami-09', '«Qizil shaytonlar» laqabi bilan mashhur Angliya klubi qaysi?', '["Liverpul","Manchester Yunayted","Arsenal","Chelsi"]', 1, 'Bu laqab Manchester Yunayted gerbidagi shayton tasvirida ham aks etgan.', 'medium'),
  ('futbol-olami-10', 'UEFA Chempionlar ligasini eng ko''p yutgan klub qaysi?', '["Milan","Bavariya","Liverpul","Real Madrid"]', 3, 'Real Madrid 2024-yilda o''zining 15-kubogini qo''lga kiritgan.', 'medium'),
  ('futbol-olami-11', 'O''zbekiston erkaklar terma jamoasi ilk bor qaysi Jahon chempionatiga yo''llanma olgan?', '["2018-yil","2022-yil","2014-yil","2026-yil"]', 3, 'O''zbekiston 2025-yil iyunda 2026-yilgi mundialga yo''llanmani qo''lga kiritgan.', 'medium'),
  ('futbol-olami-12', 'Toshkentning «Paxtakor» klubi qaysi rangli liboslar bilan mashhur?', '["Qizil-qora","Sariq-ko''k","Yashil-oq","Qora-oq"]', 1, 'Paxtakorning an''anaviy ranglari — sariq va ko''k.', 'medium'),
  ('futbol-olami-13', 'Jahon chempionatlari tarixida 1958-yilda 17 yoshida gol urgan braziliyalik afsona kim?', '["Garrincha","Ronaldo","Ziko","Pele"]', 3, 'Pele o''sha turnirda jahon chempioni ham bo''lgan.', 'medium'),
  ('futbol-olami-14', '1958-yilgi Jahon chempionatida 13 ta gol urgan futbolchi kim?', '["Gerd Myuller","Miroslav Kloze","Pele","Jyust Fonten"]', 3, 'Fransiyalik hujumchi Jyust Fonten bu natijaga atigi 6 ta o''yinda erishgan.', 'hard'),
  ('futbol-olami-15', '1986-yilgi mundialda Angliyaga «Xudoning qo''li» golini kim urgan?', '["Mishel Platini","Mario Kempes","Zinedin Zidan","Diego Maradona"]', 3, 'Maradona o''sha o''yinda «asr goli»ni ham urgan.', 'medium')
) as v (k, q, o, a, e, d) where c.slug = 'futbol-olami'
on conflict (seed_key) do nothing;

-- Ilm-fan olami
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'ilm-fan-olami', 'Ilm-fan olami', 'Fizika, kimyo va biologiyaning eng qiziq savollari.', 'flask', 'mixed', true, id from public.categories where slug = 'fan'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('ilm-fan-olami-01', 'Suvning kimyoviy formulasi qanday?', '["CO₂","H₂O","O₂","NaCl"]', 1, 'Suv molekulasi ikki vodorod va bitta kislorod atomidan iborat.', 'easy'),
  ('ilm-fan-olami-02', 'Normal bosimda suv necha gradusda qaynaydi?', '["90 °C","120 °C","100 °C","80 °C"]', 2, 'Bosim pasaysa, qaynash harorati ham pasayadi, shuning uchun tog''da suv tezroq qaynaydi.', 'easy'),
  ('ilm-fan-olami-03', 'O''simliklar yorug''lik yordamida oziq modda hosil qiladigan jarayon nima deyiladi?', '["Diffuziya","Bug''lanish","Fotosintez","Fermentatsiya"]', 2, 'Fotosintezda karbonat angidrid va suvdan glyukoza va kislorod hosil bo''ladi.', 'easy'),
  ('ilm-fan-olami-04', 'Butun olam tortishish qonunini kim kashf etgan?', '["Albert Eynshteyn","Galileo Galiley","Isaak Nyuton","Arximed"]', 2, 'Nyuton bu qonunni 1687-yilda «Matematik asoslar» asarida e''lon qilgan.', 'easy'),
  ('ilm-fan-olami-05', 'Yer atmosferasida eng ko''p uchraydigan gaz qaysi?', '["Azot","Kislorod","Karbonat angidrid","Argon"]', 0, 'Quruq havoning taxminan 78 foizi azotdan iborat.', 'medium'),
  ('ilm-fan-olami-06', 'Oltinning kimyoviy belgisi qanday?', '["Au","Ag","Fe","Go"]', 0, 'Au belgisi lotincha «aurum» so''zidan olingan.', 'medium'),
  ('ilm-fan-olami-07', 'Katta yoshli odam skeletida odatda nechta suyak bo''ladi?', '["186","226","300","206"]', 3, 'Chaqaloqda suyaklar ko''proq bo''lib, o''sish davomida ayrimlari qo''shilib ketadi.', 'medium'),
  ('ilm-fan-olami-08', 'Penitsillinni kim kashf etgan?', '["Lui Paster","Robert Kox","Grigoriy Mendel","Aleksandr Fleming"]', 3, 'Fleming 1928-yilda mog''or bakteriyalarni o''ldirishini payqagan.', 'medium'),
  ('ilm-fan-olami-09', 'Elektr qarshiligi qaysi birlikda o''lchanadi?', '["Volt","Om","Amper","Vatt"]', 1, 'Birlik nemis fizigi Georg Om sharafiga nomlangan.', 'medium'),
  ('ilm-fan-olami-10', 'Inson tanasidagi eng katta a''zo qaysi?', '["Jigar","O''pka","Miya","Teri"]', 3, 'Katta yoshli odam terisining yuzasi taxminan 1,5–2 kvadrat metr.', 'medium'),
  ('ilm-fan-olami-11', 'Hujayraning «energiya stansiyasi» deb nima ataladi?', '["Yadro","Ribosoma","Mitoxondriya","Vakuola"]', 2, 'Mitoxondriyalarda hujayra uchun energiya manbai — ATF hosil bo''ladi.', 'medium'),
  ('ilm-fan-olami-12', 'Tovush qaysi muhitda tarqala olmaydi?', '["Suvda","Havoda","Po''latda","Vakuumda"]', 3, 'Tovush tarqalishi uchun zarrachalar tebranishi kerak, vakuumda esa zarrachalar deyarli yo''q.', 'easy'),
  ('ilm-fan-olami-13', 'Ikki xil fanda Nobel mukofotini olgan birinchi olim kim?', '["Albert Eynshteyn","Mariya Kyuri","Nils Bor","Laynus Poling"]', 1, 'Mariya Kyuri fizika (1903) va kimyo (1911) bo''yicha mukofotlangan.', 'hard'),
  ('ilm-fan-olami-14', 'Davriy jadvaldagi tartib raqami nimani bildiradi?', '["Neytronlar sonini","Atom massasini","Elektron qobiqlar sonini","Yadrodagi protonlar sonini"]', 3, 'Masalan, uglerod yadrosida 6 ta proton bor va uning tartib raqami 6.', 'hard'),
  ('ilm-fan-olami-15', 'Xona haroratida suyuq holatda bo''ladigan metall qaysi?', '["Qo''rg''oshin","Simob","Rux","Alyuminiy"]', 1, 'Simob taxminan −39 °C da qotadi.', 'easy')
) as v (k, q, o, a, e, d) where c.slug = 'ilm-fan-olami'
on conflict (seed_key) do nothing;

-- Hayvonot olami
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'hayvonot-olami', 'Hayvonot olami', 'Eng tez, eng katta va eng g''aroyib jonivorlar.', 'animals', 'mixed', true, id from public.categories where slug = 'tabiat'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('hayvonot-olami-01', 'Quruqlikdagi eng katta hayvon qaysi?', '["Karkidon","Begemot","Afrika fili","Jirafa"]', 2, 'Erkak Afrika filining vazni 6 tonnadan oshishi mumkin.', 'easy'),
  ('hayvonot-olami-02', 'Quruqlikda eng tez yuguradigan hayvon qaysi?', '["Gepard","Sher","Ot","Bo''ri"]', 0, 'Gepard qisqa masofada soatiga taxminan 100 km tezlikka erisha oladi.', 'easy'),
  ('hayvonot-olami-03', 'Dunyodagi eng katta hayvon qaysi?', '["Afrika fili","Ko''k kit","Kit akulasi","Kashalot"]', 1, 'Ko''k kitning uzunligi 30 metrga yaqinlashadi.', 'easy'),
  ('hayvonot-olami-04', 'Eng baland bo''yli hayvon qaysi?', '["Fil","Tuya","Jirafa","Tuyaqush"]', 2, 'Jirafaning bo''yi 5,5 metrgacha yetadi.', 'easy'),
  ('hayvonot-olami-05', 'O''rgimchakning nechta oyog''i bor?', '["6","10","8","12"]', 2, 'O''rgimchaklar hasharot emas, ular o''rgimchaksimonlar sinfiga kiradi.', 'easy'),
  ('hayvonot-olami-06', 'Qaysi sutemizuvchi haqiqiy parvoz qila oladi?', '["Uchar olmaxon","Pingvin","Lemur","Ko''rshapalak"]', 3, 'Uchar olmaxon faqat sirg''alib uchadi, ko''rshapalak esa qanot qoqadi.', 'medium'),
  ('hayvonot-olami-07', 'Sakkizoyoqning nechta yuragi bor?', '["1","2","3","8"]', 2, 'Ikki yurak jabralarga, bittasi butun tanaga qon haydaydi.', 'medium'),
  ('hayvonot-olami-08', 'Pandaning asosiy ozuqasi nima?', '["Baliq","Bambuk","Asal","Evkalipt"]', 1, 'Katta panda kuniga 12 kilogrammdan ortiq bambuk yeyishi mumkin.', 'easy'),
  ('hayvonot-olami-09', 'Pingvinlar tabiatda asosan qaysi yarimsharda yashaydi?', '["Shimoliy yarimsharda","Janubiy yarimsharda","Faqat Arktikada","Faqat Yevropada"]', 1, 'Arktikada pingvinlar yashamaydi, ularni Antarktida va janubiy qirg''oqlarda uchratish mumkin.', 'medium'),
  ('hayvonot-olami-10', 'Kenguru qaysi qit''aning ramzi hisoblanadi?', '["Afrika","Avstraliya","Janubiy Amerika","Osiyo"]', 1, 'Kenguru tasviri Avstraliya gerbida ham bor.', 'easy'),
  ('hayvonot-olami-11', 'Qaysi hayvon rangini o''zgartirishi bilan mashhur?', '["Toshbaqa","Timsoh","Xameleon","Iguana"]', 2, 'Xameleon rangini muloqot va tana haroratini boshqarish uchun o''zgartiradi.', 'easy'),
  ('hayvonot-olami-12', 'Tuxum qo''yadigan sutemizuvchi qaysi?', '["O''rdakburun","Delfin","Koala","Ko''rshapalak"]', 0, 'O''rdakburun va yexidnalar tuxum qo''yadigan sutemizuvchilardir.', 'medium'),
  ('hayvonot-olami-13', 'Tuyaning o''rkachida asosan nima saqlanadi?', '["Suv","Havo","Yog''","Qon"]', 2, 'O''rkachdagi yog'' ozuqa yetishmaganda energiya manbai bo''lib xizmat qiladi.', 'medium'),
  ('hayvonot-olami-14', 'Orqaga ucha oladigan qush qaysi?', '["Burgut","Qaldirg''och","Boyqush","Kolibri"]', 3, 'Kolibri qanotlarini sakkiz raqamiga o''xshash harakatlantiradi.', 'hard'),
  ('hayvonot-olami-15', 'Delfinlar qaysi sinfga kiradi?', '["Baliqlar","Amfibiyalar","Sutemizuvchilar","Sudralib yuruvchilar"]', 2, 'Delfinlar o''pka bilan nafas oladi va bolasini sut bilan boqadi.', 'medium')
) as v (k, q, o, a, e, d) where c.slug = 'hayvonot-olami'
on conflict (seed_key) do nothing;

-- Matematik Battle
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'matematik-battle', 'Matematik Battle', 'Tez hisobla, to''g''ri top va raqiblardan o''zib ket.', 'math', 'mixed', true, id from public.categories where slug = 'matematika'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('matematik-battle-01', '12 × 12 nechaga teng?', '["124","132","144","156"]', 2, '12 × 12 = 12 × 10 + 12 × 2 = 144.', 'easy'),
  ('matematik-battle-02', 'Uchburchak ichki burchaklari yig''indisi necha gradus?', '["90°","180°","270°","360°"]', 1, 'Tekislikdagi har qanday uchburchakda bu yig''indi 180 gradusga teng.', 'easy'),
  ('matematik-battle-03', '200 ning 15 foizi nechaga teng?', '["15","25","30","35"]', 2, '200 × 0,15 = 30.', 'easy'),
  ('matematik-battle-04', 'Eng kichik tub son qaysi?', '["1","2","3","0"]', 1, '2 — eng kichik va yagona juft tub son. 1 tub son hisoblanmaydi.', 'medium'),
  ('matematik-battle-05', '√169 nechaga teng?', '["12","13","14","17"]', 1, '13 × 13 = 169.', 'easy'),
  ('matematik-battle-06', '5! (5 faktorial) nechaga teng?', '["120","25","60","100"]', 0, '5! = 5 × 4 × 3 × 2 × 1 = 120.', 'medium'),
  ('matematik-battle-07', '3x + 7 = 22 tenglamada x nechaga teng?', '["3","4","6","5"]', 3, '3x = 15, demak x = 5.', 'easy'),
  ('matematik-battle-08', '2 ning 10-darajasi nechaga teng?', '["512","1000","1024","2048"]', 2, '2¹⁰ = 1024.', 'medium'),
  ('matematik-battle-09', 'Katetlari 3 va 4 bo''lgan to''g''ri burchakli uchburchak gipotenuzasi nechaga teng?', '["5","6","7","12"]', 0, 'Pifagor teoremasi: 3² + 4² = 25, √25 = 5.', 'medium'),
  ('matematik-battle-10', 'Tomoni 6 sm bo''lgan kvadrat yuzi necha kvadrat santimetr?', '["24","36","12","30"]', 1, 'Kvadrat yuzi tomonning kvadratiga teng: 6 × 6 = 36.', 'easy'),
  ('matematik-battle-11', '7 + 3 × 4 ifoda qiymati nechaga teng?', '["19","40","33","14"]', 0, 'Avval ko''paytirish bajariladi: 3 × 4 = 12, so''ng 7 + 12 = 19.', 'easy'),
  ('matematik-battle-12', '1 dan 100 gacha bo''lgan natural sonlar yig''indisi nechaga teng?', '["5050","5000","4950","10100"]', 0, 'Formula: n(n + 1) / 2 = 100 × 101 / 2 = 5050.', 'hard'),
  ('matematik-battle-13', 'Aylana uzunligi qaysi formula bilan hisoblanadi?', '["2πr","πr²","4πr²","πr"]', 0, 'πr² esa doira yuzini hisoblash formulasidir.', 'medium'),
  ('matematik-battle-14', 'Ketma-ketlikni davom ettiring: 1, 1, 2, 3, 5, 8, …', '["11","12","13","15"]', 2, 'Fibonachchi ketma-ketligida har bir son oldingi ikkitasining yig''indisiga teng: 5 + 8 = 13.', 'medium'),
  ('matematik-battle-15', 'log₂ 64 nechaga teng?', '["5","6","8","32"]', 1, '2⁶ = 64, shuning uchun log₂ 64 = 6.', 'hard')
) as v (k, q, o, a, e, d) where c.slug = 'matematik-battle'
on conflict (seed_key) do nothing;

-- Kino va multfilmlar
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'kino-va-multfilmlar', 'Kino va multfilmlar', 'Sevimli qahramonlar, o''zbek kinosi va jahon durdonalari.', 'cinema', 'mixed', true, id from public.categories where slug = 'kongilochar'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('kino-va-multfilmlar-01', '«Muzlik yuragi» (Frozen) multfilmidagi muz sehriga ega malika kim?', '["Anna","Moana","Elza","Aurora"]', 2, 'Elza Arendell qirolichasi bo''lib, qor va muzni boshqaradi.', 'easy'),
  ('kino-va-multfilmlar-02', '«Qirol sher» multfilmining bosh qahramoni kim?', '["Skar","Timon","Baloo","Simba"]', 3, 'Simba — qirol Mufasaning o''g''li.', 'easy'),
  ('kino-va-multfilmlar-03', 'Nemoni izlash haqidagi multfilmda Nemo qanday baliq?', '["Oltin baliq","Akula","Masxaraboz baliq","Laqqa baliq"]', 2, 'Nemo — masxaraboz baliq (clownfish), otasi Marlin uni butun okean bo''ylab izlaydi.', 'easy'),
  ('kino-va-multfilmlar-04', 'Mikki Maus qaysi studiyaning ramzi?', '["Disney","Pixar","DreamWorks","Warner Bros."]', 0, 'Mikki Maus 1928-yilda «Steamboat Willie» multfilmi bilan mashhur bo''lgan.', 'easy'),
  ('kino-va-multfilmlar-05', '«Titanik» (1997) filmining rejissyori kim?', '["Jeyms Kemeron","Stiven Spilberg","Kristofer Nolan","Ridli Skott"]', 0, '«Titanik» 11 ta «Oskar» mukofotini qo''lga kiritgan.', 'medium'),
  ('kino-va-multfilmlar-06', '«Garri Potter» filmlarida sehrgarlik maktabi qanday nomlanadi?', '["Xogvarts","Narniya","Mordor","Gondor"]', 0, 'Xogvartsda to''rtta fakultet bor: Griffindor, Slizerin, Ravenklo va Haflpaf.', 'easy'),
  ('kino-va-multfilmlar-07', '«Shum bola» filmi qaysi yozuvchining asari asosida yaratilgan?', '["Abdulla Qodiriy","Cho''lpon","G''afur G''ulom","O''tkir Hoshimov"]', 2, 'G''afur G''ulomning «Shum bola» qissasi 1977-yilda ekranlashtirilgan.', 'medium'),
  ('kino-va-multfilmlar-08', '«O''tkan kunlar» filmining bosh qahramoni — Kumushning sevgilisi kim?', '["Anvar","Otabek","Homid","Hasanali"]', 1, 'Film Abdulla Qodiriyning shu nomdagi romani asosida suratga olingan.', 'medium'),
  ('kino-va-multfilmlar-09', '«Mahallada duv-duv gap» filmi qaysi yilda suratga olingan?', '["1945-yil","1975-yil","1960-yil","1985-yil"]', 2, 'Shuhrat Abbosovning ushbu komediyasi o''zbek kinosi durdonalaridan biridir.', 'hard'),
  ('kino-va-multfilmlar-10', 'To''liq kompyuter grafikasida yaratilgan birinchi to''liq metrajli multfilm qaysi?', '["Shrek","Qirol sher","Muzlik davri","O''yinchoqlar tarixi"]', 3, 'Pixar studiyasining «Toy Story» filmi 1995-yilda chiqqan.', 'medium'),
  ('kino-va-multfilmlar-11', '«Yulduzli urushlar» filmida Lyuk Skayuokerning otasi kim?', '["Dart Veyder","Obi-Van Kenobi","Xan Solo","Yoda"]', 0, 'Bu sir «Imperiya zarbasi» (1980) filmida ochilgan.', 'medium'),
  ('kino-va-multfilmlar-12', 'Shrek do''stining, gapiradigan hayvonning turi qanday?', '["Ot","Tulki","Echki","Eshak"]', 3, 'Eshak Shrekning eng sodiq hamrohi hisoblanadi.', 'easy'),
  ('kino-va-multfilmlar-13', '«Oskar» mukofoti qaysi davlatda topshiriladi?', '["AQSH","Fransiya","Buyuk Britaniya","Italiya"]', 0, '«Oskar» Los-Anjelesda Amerika kinoakademiyasi tomonidan topshiriladi.', 'easy'),
  ('kino-va-multfilmlar-14', '«Ruhlar olamida» (Spirited Away) animesining rejissyori kim?', '["Makoto Sinkay","Akira Kurosava","Xayao Miyadzaki","Satosi Kon"]', 2, 'Film 2003-yilda eng yaxshi multfilm uchun «Oskar» olgan.', 'hard'),
  ('kino-va-multfilmlar-15', 'Tom va Jerri juftligida Jerri kim?', '["Mushuk","Sichqon","It","Quyon"]', 1, 'Tom — mushuk, Jerri esa ziyrak sichqon.', 'easy')
) as v (k, q, o, a, e, d) where c.slug = 'kino-va-multfilmlar'
on conflict (seed_key) do nothing;

-- Dasturlash dunyosi
insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)
select 'dasturlash-dunyosi', 'Dasturlash dunyosi', 'Kod, algoritmlar va veb texnologiyalar bellashuvi.', 'code', 'mixed', true, id from public.categories where slug = 'it'
on conflict (slug) do nothing;
insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)
select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'
from public.challenges c cross join (values
  ('dasturlash-dunyosi-01', 'HTML nima uchun ishlatiladi?', '["Ma''lumotlar bazasini boshqarish uchun","Veb-sahifa tuzilmasini yaratish uchun","Rasm tahrirlash uchun","Operatsion tizim o''rnatish uchun"]', 1, 'HTML — veb-sahifaning tuzilmasini belgilovchi til.', 'easy'),
  ('dasturlash-dunyosi-02', 'Veb-sahifa dizaynini bezash uchun qaysi til ishlatiladi?', '["SQL","Python","C++","CSS"]', 3, 'CSS ranglar, shriftlar va joylashuvni boshqaradi.', 'easy'),
  ('dasturlash-dunyosi-03', 'Dasturdagi xato nima deb ataladi?', '["Bag (bug)","Log","Tag","Fayl"]', 0, 'Xatolarni topib tuzatish jarayoni «debugging» deyiladi.', 'easy'),
  ('dasturlash-dunyosi-04', 'Python tilida ekranga matn chiqarish uchun qaysi funksiya ishlatiladi?', '["print()","echo()","console.log()","printf()"]', 0, 'Masalan: print("Salom, dunyo!").', 'easy'),
  ('dasturlash-dunyosi-05', 'Python tilini kim yaratgan?', '["Jeyms Gosling","Gvido van Rossum","Byarne Stroustrup","Brendan Eyx"]', 1, 'Python''ning birinchi versiyasi 1991-yilda chiqqan.', 'medium'),
  ('dasturlash-dunyosi-06', 'Ikkilik sanoq sistemasidagi 1010 soni o''nlikda nechaga teng?', '["10","8","12","5"]', 0, '1×8 + 0×4 + 1×2 + 0×1 = 10.', 'medium'),
  ('dasturlash-dunyosi-07', 'Ko''pchilik dasturlash tillarida massiv indeksi nechadan boshlanadi?', '["1","0","−1","10"]', 1, 'JavaScript, Python, C va Java tillarida birinchi element indeksi 0 ga teng.', 'easy'),
  ('dasturlash-dunyosi-08', 'Ma''lumotlar bazasidan ma''lumot olish uchun SQL''da qaysi buyruq ishlatiladi?', '["INSERT","DELETE","UPDATE","SELECT"]', 3, 'Masalan: SELECT * FROM users;', 'easy'),
  ('dasturlash-dunyosi-09', 'Git nima?', '["Dasturlash tili","Brauzer","Matn muharriri","Versiyalarni boshqarish tizimi"]', 3, 'Git''ni 2005-yilda Linus Torvalds yaratgan.', 'medium'),
  ('dasturlash-dunyosi-10', 'Shart bajarilgunicha kodni takrorlaydigan tuzilma nima deyiladi?', '["Funksiya","Sikl","O''zgaruvchi","Izoh"]', 1, 'for va while — eng ko''p ishlatiladigan sikllar.', 'easy'),
  ('dasturlash-dunyosi-11', 'JavaScript''da `typeof []` ifodasi nimani qaytaradi?', '["\"array\"","\"object\"","\"list\"","\"undefined\""]', 1, 'Massivlar JavaScript''da obyekt hisoblanadi; tekshirish uchun Array.isArray() ishlatiladi.', 'hard'),
  ('dasturlash-dunyosi-12', 'O''zini o''zi chaqiradigan funksiya nima deyiladi?', '["Anonim funksiya","Asinxron funksiya","Statik funksiya","Rekursiv funksiya"]', 3, 'Rekursiyada to''xtash sharti bo''lishi shart, aks holda stek to''lib ketadi.', 'medium'),
  ('dasturlash-dunyosi-13', 'LIFO (oxirgi kirgan — birinchi chiqadi) tamoyilida ishlaydigan tuzilma qaysi?', '["Navbat","Daraxt","Graf","Stek"]', 3, 'Navbat (queue) esa FIFO tamoyilida ishlaydi.', 'medium'),
  ('dasturlash-dunyosi-14', 'Saralangan massivda ikkilik qidiruvning vaqt murakkabligi qanday?', '["O(n)","O(n²)","O(1)","O(log n)"]', 3, 'Har bir qadamda qidiruv sohasi ikki baravar qisqaradi.', 'hard'),
  ('dasturlash-dunyosi-15', 'HTTP javobidagi 404 kodi nimani bildiradi?', '["So''rov muvaffaqiyatli","Sahifa topilmadi","Server ichki xatosi","Ruxsat berilmagan"]', 1, '200 — muvaffaqiyat, 500 — server xatosi, 403 — taqiqlangan degani.', 'medium')
) as v (k, q, o, a, e, d) where c.slug = 'dasturlash-dunyosi'
on conflict (seed_key) do nothing;
commit;
