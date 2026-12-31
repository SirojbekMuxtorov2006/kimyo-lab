/** Short laboratory handbook. Uzbek only, like the lab itself. */
export interface Article {
  id: string;
  topic: "Jadvallar" | "Xavfsizlik" | "Idishlar" | "Ish texnikasi" | "Reaksiya belgilari" | "O‘lchashlar";
  title: string;
  /** Plain paragraphs, or "key: value" rows when the article is a table. */
  rows?: [string, string][];
  text?: string[];
}

const table = (id: string, title: string, rows: [string, string][], text?: string[]): Article => ({ id, topic: "Jadvallar", title, rows, text });
const note = (id: string, topic: Article["topic"], title: string, ...text: string[]): Article => ({ id, topic, title, text });

export const ARTICLES: Article[] = [
  table("indicators", "Indikatorlar va pH", [["Lakmus", "kislotada qizil, ishqorda ko‘k"], ["Fenolftalein", "kislota va neytralda rangsiz, ishqorda pushti"], ["Metiloranj", "kislotada qizil, neytralda to‘q sariq, ishqorda sariq"], ["pH", "7 dan kichik — kislotali, 7 — neytral, 7 dan katta — ishqoriy"]]),
  table("precipitates", "Cho‘kmalar rangi", [["AgCl", "oq, suzmasimon"], ["AgI", "sariq"], ["BaSO₄", "oq, kislotada erimaydi"], ["CaCO₃", "oq, kislotada ko‘pirib eriydi"], ["Cu(OH)₂", "havorang"], ["Fe(OH)₂", "och yashil, havoda qo‘ng‘ir tus oladi"], ["Fe(OH)₃", "qo‘ng‘ir"], ["PbI₂", "oltin-sariq"], ["CuS, PbS", "qora"]]),
  table("ions", "Eritmadagi ionlar rangi", [["Cu²⁺", "ko‘k"], ["Fe²⁺", "och yashil"], ["Fe³⁺", "sarg‘ish-qo‘ng‘ir"], ["Ni²⁺", "yashil"], ["MnO₄⁻", "binafsha"], ["CrO₄²⁻", "sariq"], ["Cr₂O₇²⁻", "to‘q sariq"], ["Na⁺, K⁺, Ca²⁺, Zn²⁺", "rangsiz"]]),
  table("gases", "Gazni qanday aniqlash", [["H₂", "yonayotgan cho‘p yaqinida “paq” etgan tovush"], ["O₂", "cho‘g‘langan cho‘p alangalanib ketadi"], ["CO₂", "ohakli suv loyqalanadi"], ["NH₃", "o‘tkir hid; ho‘l qizil lakmus ko‘karadi"], ["Cl₂", "sarg‘ish-yashil; ho‘l kraxmal-yodli qog‘oz ko‘karadi"], ["SO₂", "o‘tkir hid; kaliy permanganat eritmasi rangsizlanadi"]], ["Gazni hidlashda idishni yuzga yaqinlashtirmang: hidni qo‘l bilan o‘zingizga yelpib keltiring."]),
  table("flame", "Alanga rangi", [["Li⁺", "to‘q qizil"], ["Na⁺", "yorqin sariq"], ["K⁺", "binafsha"], ["Ca²⁺", "g‘isht-qizil"], ["Sr²⁺", "qizil"], ["Ba²⁺", "sarg‘ish-yashil"], ["Cu²⁺", "yashil-ko‘k"]]),
  table("activity", "Metallarning faollik qatori", [["Juda faol", "Li, K, Ba, Ca, Na — suv bilan reaksiyaga kirishadi"], ["Faol", "Mg, Al, Zn, Fe — kislotadan vodorod siqib chiqaradi"], ["O‘rtacha", "Ni, Sn, Pb"], ["Vodoroddan keyin", "Cu, Hg, Ag, Pt, Au"]], ["Faolroq metall kamroq faol metallni uning tuzi eritmasidan siqib chiqaradi."]),
  note("acid-dilution", "Xavfsizlik", "Kislotani qanday suyultiriladi", "Kislotani suvga oz-ozdan, aralashtirib quying. Suvni konsentrlangan kislotaga quymang: issiqlik keskin ajralib, suyuqlik sachraydi.", "Ko‘zoynak va qo‘lqop taqing."),
  note("before", "Xavfsizlik", "Tajriba boshlashdan oldin", "Yo‘riqnomani oxirigacha o‘qing, xalat va himoya ko‘zoynagini kiying, sochni yig‘ing.", "Idishlar toza va yorliqli ekanini tekshiring. Laboratoriyada ovqatlanilmaydi."),
  note("heating", "Xavfsizlik", "Xavfsiz qizdirish", "Probirkani qisqich bilan ushlab, avval butun uzunligi bo‘ylab bir tekis isiting.", "Probirka og‘zini o‘zingizga va boshqalarga qaratmang. Yonuvchi suyuqlikni ochiq alangada isitmang."),
  note("vessel", "Idishlar", "Idishni qanday tanlash", "Probirka — kichik hajmdagi sinovlar uchun. Konussimon kolba — chayqatish, titrlash va gaz olish uchun.", "Dumaloq tubli kolba — kuchli va uzoq qizdirish uchun. Stakan — eritma tayyorlash uchun. Chinni kosa — bug‘latish uchun."),
  note("filtering", "Ish texnikasi", "Filtrlash", "Filtr qog‘ozini buklab voronkaga joylang va suv bilan ho‘llang.", "Suyuqlikni shisha tayoqcha bo‘ylab quying, sathi qog‘oz chetidan past bo‘lsin."),
  note("evaporation", "Ish texnikasi", "Bug‘latish va kristallar", "Eritmani chinni kosada aralashtirib qizdiring.", "Kristallar paydo bo‘la boshlaganda qizdirishni to‘xtating: qolgan issiqlik suvni bug‘latadi."),
  note("pipette", "Ish texnikasi", "Pipetka bilan suyuqlik olish", "Pipetkani tik tuting va idish devoriga tegizmang.", "Hech qachon og‘iz bilan so‘rmang — rezina nok yoki dozatordan foydalaning."),
  note("solid", "Ish texnikasi", "Qattiq moddani olish", "Toza shpatel yoki qoshiqcha ishlating; moddani qo‘l bilan olmang.", "Ortib qolgan reaktivni asosiy bankaga qaytarmang."),
  note("gas-setup", "Ish texnikasi", "Gaz yig‘ish qurilmasi", "Kolbani probka bilan yoping va gaz chiqaruvchi nayni ulang, birikmalar zichligini tekshiring.", "Kam eriydigan gaz suv ostida, havodan og‘ir gaz og‘zi yuqoriga qaragan idishga yig‘iladi."),
  note("balancing", "Reaksiya belgilari", "Reaksiyani qanday tenglashtirish", "Koeffitsiyentlar faqat modda oldiga qo‘yiladi, formuladagi indekslar o‘zgartirilmaydi.", "Avval metall, keyin metallmas, so‘ng vodorod va kislorod atomlarini tekshiring."),
  note("spot-precipitate", "Reaksiya belgilari", "Cho‘kmani qanday tanish", "Eritma loyqalansa yoki tubiga qattiq modda cho‘ksa, cho‘kma hosil bo‘lgan.", "Qaysi juftlik cho‘kma berishini eruvchanlik jadvalidan tekshiring."),
  note("acid-base", "Reaksiya belgilari", "Kislota, ishqor va pH", "Kislota eritmada H⁺, ishqor OH⁻ ionlarini beradi. Ular birikib suv hosil qiladi — bu neytrallanish.", "Indikator rangi o‘zgarishi reaksiya qayergacha borganini ko‘rsatadi."),
  note("mass", "O‘lchashlar", "Tenglama bo‘yicha massa", "Berilgan massani molyar massaga bo‘lib mol sonini toping.", "Tenglama koeffitsiyentlari nisbati bilan izlangan moddaning molini, so‘ng massasini hisoblang: m = n × M."),
  note("reading", "O‘lchashlar", "Ko‘rsatkichni o‘qish", "Menzurka va byuretkada ko‘z suyuqlik sathi bilan bir balandlikda bo‘lsin.", "Suvli eritmalarda meniskning pastki chetidan o‘qiladi."),
];
