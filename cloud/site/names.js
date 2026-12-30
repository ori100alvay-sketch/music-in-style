/* Music in Style: Latin names for Hebrew song titles, artists and credits, shown next to the Hebrew only in the English interface.
   The Hebrew stays exactly as written (it is what the code, search and the chord sheet use); the English is added by CSS from data-en,
   so no text, id or localStorage key changes. Lyrics, the notebook editor and inputs are never touched. */
(() => {
'use strict';
if (!document.body || !document.body.classList.contains('en')) return;
const A = {
'שלמה ארצי':'Shlomo Artzi','אריק איינשטיין':'Arik Einstein','חנן בן ארי':'Hanan Ben Ari','נועה קירל':'Noa Kirel','שלום חנוך':'Shalom Hanoch',
'משינה':'Mashina','טיפקס':'Teapacks','נעמי שמר':'Naomi Shemer','עפרה חזה':'Ofra Haza','איתי לוי':'Itay Levi','זוהר ארגוב':'Zohar Argov',
'הפרויקט של עידן רייכל':'The Idan Raichel Project','אייל גולן':'Eyal Golan','שרית חדד':'Sarit Hadad','עומר אדם':'Omer Adam','כוורת':'Kaveret',
'יהורם גאון':'Yehoram Gaon','יהודית רביץ':'Yehudit Ravitz','אילנית':'Ilanit','חוה אלברשטיין':'Chava Alberstein','להקת הנח"ל':'Nahal Band',
'להקת הנחל':'Nahal Band','מאיר בנאי':'Meir Banai','רמי קלינשטיין':'Rami Kleinstein','ריטה':'Rita','צביקה פיק':'Svika Pick','עידן עמדי':'Idan Amedi',
'הראל סקעת':'Harel Skaat','להקת פיקוד הצפון':'Northern Command Band','שי גבסו':'Shay Gabso','יזהר כהן':'Yizhar Cohen',
'שוקולד מנטה מסטיק':'Chocolate Menta Mastik','דנה אינטרנשיונל':'Dana International','עדן אלנה':'Eden Alene','אושר כהן':'Osher Cohen',
'עדן חסון':'Eden Hason','פאר טסי':'Peer Tasi','להקת פיקוד מרכז':'Central Command Band','שלישיית גשר הירקון':'Gesher HaYarkon Trio',
'אהוד בנאי והפליטים':'Ehud Banai & the Refugees','ברי סחרוף':'Berry Sakharof','עידן רייכל':'Idan Raichel','אביב גפן':'Aviv Geffen',
'יהודה פוליקר':'Yehuda Poliker','אביתר בנאי':'Eviatar Banai','חלב ודבש':'Milk and Honey','ירדנה ארזי':'Yardena Arazi','אילן ואילנית':'Ilan & Ilanit',
'שלומי שבן וחוה אלברשטיין':'Shlomi Shaban & Chava Alberstein','אריאל זילבר':'Ariel Zilber','חיים משה':'Haim Moshe','משה פרץ':'Moshe Peretz',
'עדן בן זקן':'Eden Ben Zaken','שירי מימון':'Shiri Maimon','שירי מימון וברי סחרוף':'Shiri Maimon & Berry Sakharof','מירי מסיקה':'Miri Mesika',
'דודו אהרון':'Dudu Aharon','סטטיק ובן אל':'Static & Ben El','נטע ברזילי':'Netta Barzilai','נדב גדג\'':'Nadav Guedj','צמד דץ':'Datz Duo',
'שלישיית פיקוד מרכז':'Central Command Trio','בנזין':'Benzin','טי-סלאם':'T-Slam','כמו צועני':'Kmo Tzoani','אדם':'Adam','נער שוליים':'Naar Shulayim',
'שפיות זמנית':'Shfiut Zmanit','אתניקס':'Ethnix','נמרוד לב ואורלי פרל':'Nimrod Lev & Orly Perel','שלומי שבת וליאור נרקיס':'Shlomi Shabat & Lior Narkis',
'רבקה זהר':'Rivka Zohar','הדודאים':'HaDudaim','יזהר כהן והאלפביתא':'Yizhar Cohen & Alphabeta','אבי טולדנו':'Avi Toledano','דתנר וקושניר':'Datner & Kushnir',
'גילי וגלית':'Gili & Galit','דפנה':'Dafna','להקת שירו':'Shiru Group','ליאורה':'Liora','גלית בל':'Galit Bell','עדן':'Eden','פינג פונג':'Ping Pong',
'טל סונדק':'Tal Sondak','ליאור נרקיס':'Lior Narkis','דוד ד\'אור':'David D\'Or','אדי באטלר':'Eddie Butler','בועז מעודה':'Boaz Mauda',
'נועה ומירה עווד':'Noa & Mira Awad','איזבו':'Izabo','מורן מזור':'Moran Mazor','מי פינגולד':'Mei Feingold','הובי סטאר':'Hovi Star','אימרי':'IMRI',
'קובי מרימי':'Kobi Marimi','מיכאל בן דוד':'Michael Ben David','עדן גולן':'Eden Golan','יובל רפאל':'Yuval Raphael','נועם בטן':'Noam Bettan',
'התקווה 6':'Hatikva 6','שחר טבוך ואגם בוחבוט':'Shahar Tavoch & Agam Buhbut','אושר כהן ונועה קירל':'Osher Cohen & Noa Kirel',
'אושר כהן וליאור נרקיס':'Osher Cohen & Lior Narkis','יגל אושרי':'Yagel Oshri','כפיר צפריר ונטע ברזילי':'Kfir Tzafrir & Netta Barzilai',
'כפיר צפריר':'Kfir Tzafrir','שולה חן':'Shula Chen','נס וסטילה':'Ness & Stilla','בניה ברבי':'Bnaya Barabi','רותם כהן ובן צור':'Rotem Cohen & Ben Tzur',
'קרולינה':'Karolina','קובי אפללו וסאבו':'Kobi Aflalo & Sabo','אודיה':'Odeya','מוש בן ארי':'Mosh Ben Ari','השלושרים':'HaShlosharim','מירי אלוני':'Miri Aloni',
'הגשש החיוור':'HaGashash HaHiver','לאה לופטין':'Lea Luftin','מתי כספי':'Matti Caspi','שולי נתן':'Shuli Natan','מאיר אריאל':'Meir Ariel',
'אתי אנקרי':'Etti Ankri','נורית גלרון':'Nurit Galron','אריק לביא':'Arik Lavie','עידן רייכל ואמיר דדון':'Idan Raichel & Amir Dadon',
'פורטיס וסחרוף':'Fortis & Sakharof','ישי ריבו ונתן גושן':'Ishay Ribo & Nathan Goshen','ישי ריבו':'Ishay Ribo','גלי עטרי':'Gali Atari','עוזי חיטמן':'Uzi Hitman',
'בועז שרעבי':'Boaz Sharabi','הדג נחש':'Hadag Nahash','עברי לידר':'Ivri Lider','רביד פלוטניק':'Ravid Plotnik',
'עממי':'Traditional','פיוט מסורתי':'Traditional piyyut','תהילים קל״ג, עממי':'Psalm 133, traditional','נפתלי הרץ אימבר, 1878':'Naftali Herz Imber, 1878',
'מתוך ההגדה של פסח, לחן עממי':'From the Passover Haggadah, traditional melody','ר׳ אלעזר אזכרי, המאה ה-16, לחן מסורתי':'Rabbi Elazar Azikri, 16th century, traditional melody',
'ח״נ ביאליק ופנחס מינקובסקי':'H. N. Bialik & Pinchas Minkowsky'
};
const T = {
'ירושלים של זהב':'Yerushalayim Shel Zahav','ירושלים של ברזל':'Yerushalayim Shel Barzel','ירושלים האחרת':'Yerushalayim HaAheret','עוף גוזל':'Uf Gozal',
'היא לא יודעת מה עובר עליי':'Hi Lo Yoda\'at Ma Over Alay','אם תלך':'Im Telech','שאריות של החיים':'Shaariyot Shel HaHayim','ניצוצות':'Nitzotzot',
'אמא אם הייתי':'Ima Im Hayiti','אלוף העולם':'Aluf HaOlam','אם תרצי':'Im Tirtzi','אם אשכחך ירושלים':'Im Eshkachech Yerushalayim','תל אביב':'Tel Aviv',
'ירושלים':'Yerushalayim','התקווה':'Hatikva','הבה נגילה':'Hava Nagila','הנה מה טוב':'Hine Ma Tov','שלום עליכם':'Shalom Aleichem','מעוז צור':'Maoz Tzur',
'שבת המלכה':'Shabbat HaMalka','אדון עולם':'Adon Olam','דוד מלך ישראל':'David Melech Yisrael','הבה נשירה':'Hava Nashira','דיינו':'Dayenu','ידיד נפש':'Yedid Nefesh',
'יש בי אהבה':'Yesh Bi Ahava','האדון הרופא':'HaAdon HaRofe','הימים הארוכים העצובים':'HaYamim HaArukim HaAtzuvim','בית הערבה':'Beit HaArava','פראג':'Prague',
'מי שחלם':'Mi SheHalam','אחינועם לא יודעת':'Ahinoam Lo Yoda\'at','היה לנו טוב, נהיה לנו רע':'Haya Lanu Tov, Nihya Lanu Ra',
'מה אתה עושה כשאתה קם בבוקר':'Ma Ata Ose Kshe\'ata Kam BaBoker','קח לך אישה':'Kach Lecha Isha','אני אוהב לישון':'Ani Ohev Lishon',
'השעות הקטנות של הלילה':'HaShaot HaKtanot Shel HaLayla','פונדק במדבר':'Pundak BaMidbar','עיר לבנה':'Ir Levana','ליל סתיו':'Leil Stav','לו הייתי':'Lu Hayiti',
'רק אתמול':'Rak Etmol','מזל':'Mazal','רחוק רחוק מכאן':'Rachok Rachok MiKan','עץ הלימון':'Etz HaLimon','אני מרגיש כמו מלך':'Ani Margish Kmo Melech',
'הכאב הזה':'HaKe\'ev HaZe','לא פעם בקיץ':'Lo Paam BaKayitz','איילת החן':'Ayelet HaChen','רותי':'Ruti','שושנה':'Shoshana','ילד מזדקן':'Yeled Mizdaken',
'סוסץ':'Sustz','לאה הטוב':'Lea HaTov','פתאום עכשיו פתאום היום':'Pit\'om Achshav Pit\'om HaYom','ירח':'Yareach','תרקוד':'Tirkod','את ואני':'At VaAni',
'שניים':'Shnayim','נתתי לה חיי':'Natati La Hayay','מכופף הבננות':'Mechofef HaBananot','ריקוד המכונה':'Rikud HaMechona','האם להיות בך מאוהב':'HaIm Lihyot Bach Meohav',
'עיניים שלי':'Einayim Sheli','אהבה קצרה':'Ahava Ktzara','גשם':'Geshem','יפה כלבנה':'Yafa KaLevana','תפוחים ותמרים':'Tapuchim UTmarim','כל מה שתרצי':'Kol Ma SheTirtzi',
'שרה ברחובות':'Shara BaRechovot','הכניסיני תחת כנפך':'Hachnisini Tachat Knafech','סליחות':'Slichot','באה מאהבה':'Baa MeAhava','גלגל ענק':'Galgal Anak',
'בן אדם':'Ben Adam','אי שם':'Ey Sham','אהבה היא שיר לשניים':'Ahava Hi Shir LiShnayim','רק הירח':'Rak HaYareach','בשנה הבאה':'BaShana HaBaa',
'חורשת האקליפטוס':'Horshat HaEkaliptus','שירת העשבים':'Shirat HaAsavim','לונדון':'London','חד גדיא':'Chad Gadya','תרגיל בהתעוררות':'Targil BeHitorerut',
'רוצי שמוליק':'Rutzi Shmulik','נאסף תשרי':'Ne\'esaf Tishrei','מרי לו':'Mary Lou','חי':'Chai','שיר הפרחה':'Shir HaFrecha','אם ננעלו':'Im Ninalu','גלבי':'Galbi',
'שדי':'Shaddai','תפילה':'Tfila','לאורך הים':'LeOrech HaYam','ניגון עתיק':'Nigun Atik','אהבת חיי':'Ahavat Hayay','דמעות':'Dmaot','הוזה אותך מולי':'Hoze Otach Muli',
'זה אני':'Ze Ani','תבואי היום':'Tavoi HaYom','עם ישראל חי':'Am Yisrael Chai','יאללה לך הביתה מוטי':'Yalla Lech HaBayta Moti','כמה אני אוהבת אותך':'Kama Ani Ohevet Otcha',
'זיקוקים':'Zikukim','מלכת השושנים':'Malkat HaShoshanim','בואי':'Boi','ממעמקים':'MiMaamakim','מילים יפות מאלה':'Milim Yafot MeEle','תחזור':'Tachzor',
'כאב של לוחמים':'Ke\'ev Shel Lochamim','נגמר':'Nigmar','ואת':'VeAt','מילים':'Milim','השקט שנשאר':'HaSheket SheNishar','ניסע רחוק':'Nisa Rachok',
'עכשיו אתה חוזר בחזרה':'Achshav Ata Chozer BeChazara','תגידו לה':'Tagidu La','סלסולים':'Silsulim','כאן':'Kan','מולדת':'Moledet','מתוק מתוק':'Matok Matok',
'היום היום':'HaYom HaYom','יום שישי':'Yom Shishi','לראות אותה היום':'Lirot Ota HaYom','אנחנו נשארים בארץ':'Anachnu Nisharim BaAretz','מצטער':'Mitzta\'er',
'ציירי לך שפם':'Tzayri Lach Safam','הקיץ האחרון':'HaKayitz HaAcharon','ג\'סיקה':'Jessica','זה כל הקסם':'Ze Kol HaKesem','לכל אחד יש':'LeChol Echad Yesh',
'יום ועוד יומיים':'Yom VeOd Yomayim','מישהו גדול':'Mishehu Gadol','על כפיו יביא':'Al Kapav Yavi','בלדה לחובש':'Balada LaChovesh','ערב של שושנים':'Erev Shel Shoshanim',
'שיר לשלום':'Shir LaShalom','א-ב-ני-בי':'A-Ba-Ni-Bi','עולה עולה':'Ole Ole','אמור שלום':'Emor Shalom','הורה':'Hora','שיר הבטלנים':'Shir HaBatlanim',
'דרך המלך':'Derech HaMelech','זה רק ספורט':'Ze Rak Sport','שירו':'Shiru','אמן':'Amen','שלום עולם':'Shalom Olam','דיווה':'Diva','שמח':'Sameach','אין דבר':'Ein Davar',
'להאמין':'Lehaamin','רק בשבילו':'Rak Bishvilo','קילר':'Killer','מדברים':'Medabrim','רק אתה':'Rak Ata','תן לי סימן':'Ten Li Siman','כמעט מפורסמת':'Kim\'at Mefursemet',
'מגיבור לאויב':'MiGibor LeOyev','בא לי אותך':'Ba Li Otcha','תנשום':'Tinshom','זיכרון ישן':'Zikaron Yashan','הנה זה בא':'Hine Ze Ba','פאוץ\'':'Pouch','אמא שלי':'Ima Sheli',
'חצוף':'Chatzuf','אם אתה גבר':'Im Ata Gever','יהלומים':'Yahalomim','פעמון':'Paamon','פנתרה':'Panthera','פרובוקטיבית':'Provocativit','דז\'ה וו':'Déjà Vu','דוקטור':'Doctor',
'גיבורי על':'Giborey Al','נאדי באדי':'Nadi Badi','חולה ירח':'Chole Yareach','אין לי מקום אחר':'Ein Li Makom Acher','מערב ראשון':'Maarav Rishon',
'מרכז תל אביב':'Merkaz Tel Aviv','נחלת בנימין':'Nachalat Binyamin','מאמו':'Mamo','רזיתי':'Raziti','אהבה':'Ahava','לופ':'Loop','אין אותי':'Ein Oti',
'בחורה טובה':'Bachura Tova','לצאת מדיכאון':'Latzet MiDika\'on','נתק אותי':'Natek Oti','פחד אלוהים':'Pachad Elohim','בוא הביתה':'Bo HaBayta','חרבו דרבו':'Charbu Darbu',
'צוחקת ובוכה':'Tzochechet UVocha','שקיעות אדומות':'Shkiot Adumot','קרן שמש':'Keren Shemesh','רוז':'Rose','מה יהיה מחר':'Ma Yihye Machar','לא לבד':'Lo Levad',
'ילדים של אלוהים':'Yeladim Shel Elohim','לפעמים':'LiFamim','סלאם':'Salam','אהבתיה':'Ahavtiha','נכנסת לחיי':'Nichnast LeHayay','מנגב לך את הדמעות':'Menagev Lach Et HaDmaot',
'זה מה שנשאר':'Ze Ma SheNishar','לאן לאן לאן':'Lean Lean Lean','שישה':'Shisha','אבסורד':'Absurd','נוף ילדות':'Nof Yaldut','אנחנו לא צריכים':'Anachnu Lo Tzrichim',
'מעביר דף':'Maavir Daf','שיר פרידה':'Shir Preda','מלך העולם':'Melech HaOlam','צמאון':'Tzimaon','על פי תנועת הרכבות':'Al Pi Tnuat HaRakavot','להציל אותך':'Lehatzil Otach',
'פצצת אטום בשמיים':'Ptzatzat Atom BaShamayim','האמיתי':'HaAmiti','חוזרים הביתה':'Chozrim HaBayta','כל יום':'Kol Yom','לתת ולקחת':'Latet VeLakachat','אלוהים':'Elohim',
'נדבר מהלב':'Nedaber MeHaLev','שלא ייעלמו הדברים היפים':'SheLo Yeelmu HaDvarim HaYafim','אומץ':'Ometz','פלורידה':'Florida','קיץ בארץ לו':'Kayitz BeEretz Lo',
'זוכר לא זוכר':'Zocher Lo Zocher','מחפש דרך חזרה':'Mechapes Derech Chazara','אנשים יפים':'Anashim Yafim','חבלי משיח':'Chevlei Mashiach','אומרים ישנה ארץ':'Omrim Yeshna Eretz',
'מחר':'Machar','מטריה בשניים':'Mitriya BiShnayim','מחבואים':'Machbo\'im','בשדה תלתן':'BiSde Tiltan','כנרת':'Kinneret','אנחנו שנינו מאותו הכפר':'Anachnu Shneinu MeOto HaKfar',
'אהבת פועלי הבניין':'Ahavat Poalei HaBinyan','לילה בחוף אכזיב':'Layla BeChof Achziv','פגישה לאין קץ':'Pgisha LeEin Ketz','לשיר זה כמו להיות ירדן':'Lashir Ze Kmo Lihyot Yarden',
'יש לי חג':'Yesh Li Chag','לו יהי':'Lu Yehi','קומי צאי':'Kumi Tze\'i','עוד לא אהבתי די':'Od Lo Ahavti Dai','סימני דרך':'Simanei Derech','הוי ארצי מולדתי':'Hoy Artzi Moladti',
'הכל פתוח':'HaKol Patuach','ברית עולם':'Brit Olam','סוד המזלות':'Sod HaMazalot','מה לך ילדה':'Ma Lach Yalda','שיר פרטי':'Shir Prati','בעבר היו זמנים':'BeAvar Hayu Zmanim',
'נכון להיום':'Nachon LeHayom','ממך עד אליי':'Mimcha Ad Elay','איזון':'Izun','ניגון הנשמות':'Nigun HaNeshamot','למה לנו לרדוף':'Lama Lanu Lirdof','אחים':'Achim',
'תודה שאת':'Toda SheAt','ויקיפדיה':'Wikipedia','מה אתה רוצה ממני':'Ma Ata Rotze Mimeni','בשורות טובות':'Bsorot Tovot','דור':'Dor','שמש':'Shemesh',
'געגועים לבני אדם':'Gaaguim LiVnei Adam','שבורי לב':'Shvurei Lev','רפא צירי':'Refa Tziri','אמן על הילדים':'Amen Al HaYeladim','חולם כמו יוסף':'Cholem Kmo Yosef',
'מקום':'Makom','בסוף זה הלחן':'BaSof Ze HaLachan','חנניה':'Chananya','אלא בי':'Ela Bi','השיבנו':'Hashivenu','אחי':'Achi','עתיד מתוק':'Atid Matok',
'אופטיקאי מדופלם':'Optikai Mudplam','בלדה לסוכן כפול':'Balada LeSochen Kaful','גברת שרה השכנה':'Gveret Sara HaShchena','היא התווכחה איתו שעות':'Hi Hitvakcha Ito Shaot',
'שלח לי מלאך':'Shlach Li Malach','למה הזברה לובשת פיג\'מה':'Lama HaZebra Loveshet Pijama','כי לא בא לה':'Ki Lo Ba La','נגעה בשמיים':'Nag\'a BaShamayim','5 בום':'5 Boom',
'לכאורה':'Lichora','חמישה לילות':'Chamisha Leilot','נדליק ביחד נר':'Nadlik Beyachad Ner','אהבה כמו שלנו':'Ahava Kmo Shelanu','הינך יפה':'Hinach Yafa',
'הנך יפה':'Hinach Yafa','ואם תבואי אליי':'VeIm Tavoi Elay','יפה נוף':'Yefe Nof','אגדת דשא':'Agadat Deshe','הבלדה על יואל משה סלומון':'HaBalada Al Yoel Moshe Salomon',
'אדם בתוך עצמו':'Adam BeToch Atzmo','עיר זרה':'Ir Zara','טיול ליפו':'Tiyul LeYafo','רק לרקוד':'Rak Lirkod','היה כדאי':'Haya Kedai','לא עוצר באדום':'Lo Otzer BaAdom',
'כך וכך':'Kach VeKach','פתוחים לאהבה':'Ptuchim LeAhava','שיר ללא שם':'Shir Lelo Shem','כי האדם עץ השדה':'Ki HaAdam Etz HaSade','עיר מקלט':'Ir Miklat',
'בלוז כנעני':'Blues Knaani','אדומי השפתיים':'Adumei HaSfatayim','הדרך לערד':'HaDerech LeArad','יש לי חברה':'Yesh Li Chavera','מה עשית':'Ma Asit',
'החיים שלך בלאפה':'HaChayim Shelcha Laffa','גבר רומנטי':'Gever Romanti','איזה עולם':'Eize Olam','סאמי וסומו':'Sammy VeSumo','יושבים בבית קפה':'Yoshvim BeVeit Kafe',
'כמו לפני עשרים שנה':'Kmo Lifnei Esrim Shana','הסלע האדום':'HaSela HaAdom','נחכה לך':'Nechake Lach','אין לי ארץ אחרת':'Ein Li Eretz Acheret','אני ואתה':'Ani VeAta',
'נולדתי לשלום':'Noladti LaShalom'
};
const st = document.createElement('style'); st.textContent = '[data-en]::after{content:"(" attr(data-en) ")";unicode-bidi:isolate;direction:ltr;display:inline-block;margin:0 .35em;font-weight:300;font-style:normal;opacity:.68;letter-spacing:0}.hc [data-en]::after{opacity:.9;font-weight:400}@media print{[data-en]::after{content:none}}'; document.head.append(st);
const M = Object.assign({}, T, A), SKIP = '#sheet,.sheet,#ed,[contenteditable],textarea,input,select,option,script,style,.w,.ltr,[data-en-no]';
const SEL = 'bdi,h1,h2,h3,a,span,strong,b,em,td,li,p,div,label,small';
const mark = root => {
  const list = root.nodeType === 1 ? [root, ...root.querySelectorAll(SEL)] : [];
  for (const e of list) {
    if (e.childElementCount || !e.matches(SEL)) continue;
    const t = (e.textContent || '').trim(), en = t.length < 80 ? M[t] : null;
    if (en) { if (e.dataset.en !== en && !e.closest(SKIP)) e.dataset.en = en; }
    else if (e.dataset.en) delete e.dataset.en;
  }
};
let q = new Set(), raf = 0;
const flush = () => { raf = 0; const r = [...q]; q = new Set(); for (const n of r) if (n.isConnected) mark(n); };
new MutationObserver(ms => {
  for (const m of ms) { const n = m.type === 'characterData' ? m.target.parentElement : m.target; if (n) q.add(n); }
  if (!raf) raf = requestAnimationFrame(flush);
}).observe(document.body, { childList: true, subtree: true, characterData: true });
mark(document.body);
window.MSnames = { get: t => M[(t || '').trim()] || '' };
})();
