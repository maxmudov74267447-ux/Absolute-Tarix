// Original paired recall tasks, based on the 2018 grade-11 textbook.
// Context, a) question, a) accepted answer, b) question, b) accepted answer.
export type OpenPair=[string,string,string,string,string];
export const openPairs:OpenPair[][]=[
[
["Davlat madhiyasi 1992-yil dekabrda qabul qilindi.","Madhiya matni muallifini yozing.","Abdulla Oripov","Madhiya musiqasi muallifini yozing.","Mutal Burhonov"],
["Mustaqillik huquqiy jihatdan bir necha bosqichda mustahkamlandi.","Mustaqillik Deklaratsiyasi qabul qilingan yilni yozing.","1990","Davlat mustaqilligi e’lon qilingan yilni yozing.","1991"],
["Davlat ramzlari mustaqil davlatchilikning belgilaridir.","Davlat bayrog‘i to‘g‘risidagi qonun qabul qilingan yil.","1991","Davlat gerbi to‘g‘risidagi qonun qabul qilingan yil.","1992"],
["Parlament islohoti bir palatali tuzilishdan ikki palatali tuzilishga o‘tishni nazarda tutdi.","Ikki palatali parlament bo‘yicha referendum o‘tkazilgan yil.","2002","Ikki palatali parlament ish boshlagan yil.","2005"],
["Saylov tizimi takomillashtirildi.","Markaziy saylov komissiyasi mustaqil muvaqqat organ sifatida ish boshlagan yil.","1998","Markaziy saylov komissiyasi doimiy organ bo‘lgan yil.","2014"],
["2010-yilda fuqarolik jamiyatini rivojlantirish konsepsiyasi ilgari surildi.","Konsepsiya nechta qismdan iborat edi? Raqam bilan.","6","Harakatlar strategiyasi nechta ustuvor yo‘nalishdan iborat edi? Raqam bilan.","5"],
["1995-yilda O‘zbekistonda ikki yangi siyosiy partiya tuzildi.","Fevralda tuzilgan sotsial-demokratik partiya nomini yozing.","Adolat","Iyun oyida tuzilgan demokratik partiya nomini yozing.","Milliy tiklanish"],
["Fuqarolarning murojaatlari bilan ishlash tizimi yangilandi.","Bosh vazir virtual qabulxonasi ochilgan yil.","2016","Xalq bilan muloqot va inson manfaatlari yili deb e’lon qilingan yil.","2017"],
["Mustaqil davlat mudofaa institutlari shakllantirildi.","Mudofaa ishlari vazirligi tashkil etilgan yil.","1991","Harbiy qismlarni respublika tasarrufiga olish qarori chiqarilgan yil.","1992"],
["Sud-huquq tizimida inson huquqlari himoyasi kuchaytirildi.","O‘lim jazosi bekor qilingan yil.","2008","Sud tizimini tubdan takomillashtirishga doir farmon chiqarilgan yil.","2017"]
],
[
["Milliy pul muomalasi bosqichma-bosqich tashkil etildi.","1993-yil noyabrda muomalaga kiritilgan vaqtinchalik to‘lov vositasi nomini yozing.","So‘m-kupon","1994-yil iyulda muomalaga kiritilgan milliy valuta nomini yozing.","So‘m"],
["Avtomobilsozlik mamlakat sanoatining yangi yo‘nalishi bo‘ldi.","1996-yil iyulda avtomobil zavodi ishga tushgan shahar.","Asaka","1999-yilda tashkil etilgan avtomobil korxonasi nomi.","SamAuto"],
["Mustaqillik yillarida temir yo‘l aloqalari kengaydi.","G‘uzor–Boysun–Qumqo‘rg‘on temir yo‘li tugallangan yil.","2007","Angren–Pop temir yo‘li va Qamchiq tunneli ochilgan yil.","2016"],
["Erkin iqtisodiy zonalar sanoat investitsiyalarini jalb etdi.","2008-yilda erkin industrial-iqtisodiy zona tashkil etilgan hudud.","Navoiy","2013-yilda maxsus industrial zona haqidagi farmon qaysi hududga tegishli?","Jizzax"],
["Ijtimoiy siyosatda aholining himoyaga muhtoj qatlamlariga e’tibor berildi.","Bolali oilalarga yagona nafaqa joriy etilgan yil.","1994","Ijtimoiy himoya yili deb e’lon qilingan yil.","2007"],
["Aholining umr davomiyligi ijtimoiy taraqqiyot ko‘rsatkichlaridan biridir.","1990-yilda o‘rtacha umr davomiyligi (faqat raqam).","67","2015-yilda o‘rtacha umr davomiyligi (faqat raqam).","74"],
["UNESCO bag‘rikenglik va ona tillarini asrashga doir tashabbuslarni qo‘lladi.","Bag‘rikenglik tamoyillari deklaratsiyasi qabul qilingan yil.","1995","Xalqaro ona tili kuni ilk bor nishonlana boshlagan yil.","2000"],
["Milliy-madaniy markazlar turli millatlar madaniyatini saqlashga xizmat qildi.","Respublika Baynalmilal madaniyat markazi tashkil etilgan yil.","1992","Darslik nashr etilgan davrda milliy-madaniy markazlar soni (raqam).","138"],
["Diniy erkinlikka oid huquqiy va tashkiliy asoslar yaratildi.","Vijdon erkinligi haqidagi ilk qonun qabul qilingan yil.","1991","Uning yangi tahriri qabul qilingan yil.","1998"],
["Islom merosini o‘rganishga doir yangi muassasalar yaratildi.","Toshkent Islom universitetiga asos solingan yil.","1999","O‘zbekiston Islom akademiyasi tashkil etilishi haqidagi farmon chiqarilgan yil.","2017"]
],
[
["Ta’lim islohotlarining huquqiy asosi ikki muhim qonun bilan mustahkamlandi.","Ta’lim to‘g‘risidagi dastlabki qonun qabul qilingan yil.","1992","Yangi qonun va Kadrlar tayyorlash milliy dasturi qabul qilingan yil.","1997"],
["Umumiy ta’lim tizimining davomiyligi o‘zgardi.","To‘liq 12 yillik majburiy ta’lim joriy qilingan yil.","2009","10-sinflar qayta tiklangan yil.","2017"],
["Oliy ta’limga kirish test asosida tashkil etila boshladi.","1992-yil test tajribasida qatnashgan oliygohlar soni.","6","1993-yil test tajribasida qatnashgan oliygohlar soni.","19"],
["Oliy ta’lim ikki bosqichga ajratildi.","Darslikdagi bakalavriat muddati, yil (raqam).","4","Darslikdagi magistratura muddati, yil (raqam).","2"],
["Ilmiy darajalarni attestatsiya qilish va akademik merosni saqlashga e’tibor berildi.","Oliy attestatsiya komissiyasi tashkil etilgan yil.","1992","Xorazm Ma’mun akademiyasi tiklangan yil.","1997"],
["Arxeologik tadqiqotlar natijalari muntazam nashr etila boshlandi.","O‘zbekistonda arxeologik tadqiqotlar yillik to‘plami nashri boshlangan yil.","2002","O‘zbekiston Arxeologiyasi ilmiy jurnali nashri boshlangan yil.","2010"],
["Milliy kurash xalqaro maydonga chiqdi.","Xalqaro kurash assotsiatsiyasi tuzilgan yil.","1998","2000-yilda ikkinchi jahon chempionati o‘tkazilgan shahar.","Anqara"],
["Futbol O‘zbekistonning xalqaro sportdagi muvaffaqiyatlaridan biri bo‘ldi.","Osiyo o‘yinlarida futbol olimpiya terma jamoasi g‘olib bo‘lgan yil.","1994","2010-yilda O‘zbekiston iftixori unvoniga sazovor bo‘lgan futbol hakami.","Ravshan Ermatov"],
["Yoshlar tashkilotlari ketma-ket qayta tashkil etildi.","2001-yilda tuzilgan yoshlar ijtimoiy harakati nomi.","Kamolot","2017-yil 30-iyunda tashkil etilgan yoshlar tashkiloti nomi.","Yoshlar ittifoqi"],
["Yoshlarning iste’dodini rag‘batlantirishga doir dasturlar yaratildi.","1997-yilda xorijda o‘qishni qo‘llab-quvvatlash uchun tuzilgan jamg‘arma nomi.","Umid","1999-yilda ta’sis etish tashabbusi ilgari surilgan davlat mukofoti nomi.","Zulfiya"]
],
[
["Tarixiy shaharlar yubileylari xalqaro miqyosda nishonlandi.","1997-yilda Buxoro bilan birga 2500 yilligi nishonlangan shahar.","Xiva","2007-yilda 2750 yilligi nishonlangan shahar.","Samarqand"],
["Buyuk ajdodlar tavalludi keng nishonlandi.","1991-yilda 550 yilligi nishonlangan mutafakkir.","Alisher Navoiy","1994-yilda 600 yilligi nishonlangan olim.","Mirzo Ulug‘bek"],
["Madaniy meros va san’at xalqaro hamkorlikka xizmat qildi.","Sharq taronalari festivali o‘tkaziladigan shahar.","Samarqand","2015-yilda festivalda qatnashgan mamlakatlar soni (raqam).","66"],
["Madaniyat sohasida milliy muassasalar tashkil etildi.","Badiiy akademiya tashkil etilgan yil.","1997","O‘zbekkino milliy agentligi tashkil etilgan yil.","2004"],
["Qo‘shni davlatlar bilan chegara va diplomatik aloqalar rivojlandi.","2002-yilda Ostona shahrida chegara uchastkalari bitimi qaysi davlat bilan tuzilgan?","Qozog‘iston","2017-yil martdagi strategik sheriklik shartnomasi qaysi davlat bilan tuzilgan?","Turkmaniston"],
["2017-yilda Markaziy Osiyoda transport va siyosiy muloqot faollashdi.","Toshkent bilan aprel oyida aviaqatnovi tiklangan poytaxt.","Dushanbe","Dekabrda tashrif buyurgan Sooranbay Jeenbekov qaysi davlat prezidenti edi?","Qirg‘iziston"],
["1991–1992-yillarda yirik davlatlar bilan munosabatlar o‘rnatildi.","1991-yil 27-dekabrda mustaqillikni tan olgan Sharqiy Osiyo davlati.","Xitoy","1992-yil martda Toshkentda elchixonasi ochilgan Amerika davlati (qisqartma).","AQSh"],
["2017-yilda ikki tomonlama hamkorlik kuchaydi.","Mirziyoyev aprel oyida rasmiy tashrif buyurgan davlat.","Rossiya","Mirziyoyev 11–13-mayda davlat tashrifi bilan borgan davlat.","Xitoy"],
["Osiyo mamlakatlari bilan ilmiy va madaniy munosabatlar yo‘lga qo‘yildi.","Soka universitetidagi Navoiy haykali qaysi shaharda joylashgan?","Tokio","2002-yilda strategik sheriklik bayonoti tuzilgan Koidzumi qaysi davlat hukumat rahbari edi?","Yaponiya"],
["2015-yilda ikki Osiyo davlati hukumati rahbarlari O‘zbekistonga tashrif buyurdi.","Iyun oyida tashrif buyurgan Narendra Modi qaysi davlatdan edi?","Hindiston","Oktabrda tashrif buyurgan Sindzo Abe qaysi davlatdan edi?","Yaponiya"]
],
[
["Mustaqil O‘zbekiston xalqaro tashkilotlarga a’zo bo‘ldi.","BMTga a’zo bo‘lgan yil.","1992","UNESCOga a’zolik marosimi bo‘lgan yil.","1993"],
["BMT sessiyalarida O‘zbekistonning xalqaro tashabbuslari ilgari surildi.","Karimov ilk bor nutq so‘zlagan sessiya raqami.","48","Mirziyoyev ilk bor nutq so‘zlagan sessiya raqami.","72"],
["Madaniyatga oid xalqaro tadbirlar Fransiyada tashkil etildi.","1994-yil oktabrda qaysi olim haftaligi o‘tkazildi?","Mirzo Ulug‘bek","1996-yil oktabrda xalqaro anjuman qaysi sarkardaga bag‘ishlandi?","Amir Temur"],
["Afg‘oniston bilan tinchlik va iqtisodiy hamkorlikka ahamiyat berildi.","Afg‘oniston bilan diplomatik aloqa o‘rnatilgan yil.","1992","Termiz–Hayraton–Mozori Sharif temir yo‘li ishga tushgan yil.","2010"],
["MDH sobiq ittifoq respublikalari o‘rtasidagi hamkorlik shaklidir.","1991-yil 8-dekabrda MDHga asos solingan shahar.","Minsk","1991-yil 21-dekabrda O‘zbekiston MDHga qo‘shilgan uchrashuv shahri.","Almati"],
["MDHning tashkiliy tizimi rivojlandi.","MDH nizomi qabul qilingan yil.","1993","MDH Davlatlararo iqtisodiy qo‘mitasi tuzilgan yil.","1994"],
["Shanxay forumi mintaqaviy tashkilotga aylandi.","Shanxay beshligi shakllangan yil.","1996","O‘zbekiston to‘la a’zo bo‘lib, ShHT shakllangan yil.","2001"],
["ShHT huquqiy va tashkiliy jihatdan mustahkamlandi.","Xartiya qabul qilingan shahar.","Sankt-Peterburg","ShHT shtab-kvartirasi joylashgan shahar.","Pekin"],
["2000-yilda O‘zbekiston Shanxay forumidagi sammitda ishtirok etdi.","Sammit o‘tkazilgan shahar.","Dushanbe","ShHT Kotibiyati faoliyati boshlangan yil.","2004"],
["MDH tarkibida davlatlarning ishtirok maqomi o‘zgardi.","2005-yilda kuzatuvchi maqomiga o‘tgan davlat.","Turkmaniston","2009-yilda a’zoligi to‘xtatilgan davlat.","Gruziya"]
]
];
