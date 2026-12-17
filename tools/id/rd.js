/* Indonesian → Hangul reading (독음) for the SpeakWorld id pack. Spaces kept as written (Terima kasih → 뜨리마 까시).
   Indonesian spelling is regular, so the reading comes from rules; the one gap is the letter e, which is either the weak
   '으' sound (pepet: besar 브사르, enam 으남) or a clear '에' (taling: enak 에낙, sore 소레). Rules for e:
     e at the end of a word (sore, sate, kare) and e before a final k, h or s (nenek, boleh, beres) = 에; any other e = 으;
     words the rules miss are in EE (the 에 letters written é).
   Onsets: b ㅂ · c ㅉ · d ㄷ · f v ㅍ · g ㄱ · h ㅎ · j ㅈ · k q ㄲ · kh ㅋ · l ㄹ (after a vowel also on the syllable before: malam 말람) ·
     m ㅁ · n ㄴ · ng 응 (in a word: on the syllable before, dengan 등안) · ny ㄴ+y (banyak 바냑) · p ㅃ · r ㄹ · s ㅅ · sy 시 (syukur 슈꾸르) ·
     t ㄸ · w 우+모음 (wanita 와니따) · y 이+모음 (saya 사야) · z ㅈ. c k p t are not breathy, so ㄲ ㄸ ㅃ ㅉ like the other packs.
   Codas: k ㄱ (said with a catch: tidak 띠닥) · t ㅅ · p ㅂ · m ㅁ · n ㄴ · ng ㅇ · l ㄹ · r 르 (rolled: pasar 빠사르) · s 스 · h not written (sudah 수다) ·
     b ㅂ · d ㅅ · g ㄱ · f 프. Vowels a 아 · i 이 · u 우 · o 오 · e 으/에; ai 아이, au 아우, oi 오이 are written as two.
   EXC: names and loanwords said differently from the spelling. */
const {tcoda} = require("../core/rdfix.js");   /* final t = ㅅ (textbook readings, RYU 2026-12-17) */
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
const ON = {b:"ㅂ",c:"ㅉ",d:"ㄷ",f:"ㅍ",v:"ㅍ",g:"ㄱ",h:"ㅎ",j:"ㅈ",k:"ㄲ",q:"ㄲ",kh:"ㅋ",l:"ㄹ",m:"ㅁ",n:"ㄴ",ng:"ㅇ",ny:"ㄴ",p:"ㅃ",r:"ㄹ",s:"ㅅ",sy:"ㅅ",
  t:"ㄸ",w:"ㅇ",y:"ㅇ",z:"ㅈ",x:"ㅅ","":"ㅇ"};
const ONS = ["ng","ny","sy","kh","b","c","d","f","v","g","h","j","k","q","l","m","n","p","r","s","t","w","y","z","x"];
const VW = {a:"ㅏ",i:"ㅣ",u:"ㅜ",o:"ㅗ",e:"ㅡ","é":"ㅔ"};
const YJ = {"ㅏ":"ㅑ","ㅔ":"ㅖ","ㅗ":"ㅛ","ㅜ":"ㅠ","ㅡ":"ㅡ","ㅣ":"ㅣ"};
const WJ = {"ㅏ":"ㅘ","ㅔ":"ㅞ","ㅣ":"ㅟ","ㅡ":"ㅝ","ㅗ":"ㅗ","ㅜ":"ㅜ"};
const CODA = {k:"ㄱ",t:"ㅌ",p:"ㅂ",m:"ㅁ",n:"ㄴ",ng:"ㅇ",l:"ㄹ",b:"ㅂ",d:"ㅌ",g:"ㄱ",c:"ㅌ"};
const CODA2 = {r:"르",s:"스",f:"프",v:"프",z:"즈",x:"스",j:"지",kh:"크",sy:"시",ny:"니",w:"우",y:"이",h:""};
/* names and loanwords */
const EXC = {insu:"인수",jl:"잘란",yg:"양",dgn:"등안",tdk:"띠닥",wc:"웨세",fitri:"피뜨리",sholat:"솔랏",won:"원",ke:"끄",se:"스",money:"머니",changer:"체인저",charger:"차저",helm:"헬름",kilometer:"낄로메뜨르",annyeonghaseyo:"안녕하세요",giga:"기가",laundry:"론드리",supermarket:"수뻐르마르껫",minimarket:"미니마르껫",lotion:"로션",password:"빠스웟",transfer:"뜨란스프르",car:"까르",free:"프리",day:"데이",qris:"께리스",ugd:"우게데",oralit:"오랄릿",m:"엠",siti:"시띠",bakpia:"박삐아",insya:"인샤",candi:"짠디",korea:"꼬레아",seoul:"서울",busan:"부산",indonesia:"인도네시아",jakarta:"자까르따",yogyakarta:"족자까르따",jogja:"족자",yogya:"족자",
  bali:"발리",bandung:"반둥",surabaya:"수라바야",lombok:"롬복",sumatra:"수마뜨라",jawa:"자와",kalimantan:"깔리만딴",sulawesi:"술라웨시",papua:"빠뿌아",
  borobudur:"보로부두르",prambanan:"쁘람바난",ubud:"우붓",medan:"메단",makassar:"마까사르",toba:"또바",komodo:"꼬모도",bromo:"브로모",
  ok:"오께",oke:"오께",atm:"아떼엠",wifi:"와이파이","wi-fi":"와이파이",email:"이멜",internet:"인뜨르넷",whatsapp:"왓츠앱",wa:"웨아",gojek:"고젝",grab:"그랩",
  ojek:"오젝",online:"온라인",hp:"하뻬",tv:"띠피",sim:"심",kartu:"까르뚜",bus:"부스",taksi:"딱시",ktp:"까떼뻬",ktv:"까떼페",ac:"아세",bbm:"베베엠",
  dr:"독뜨르",rp:"루삐아",km:"낄로메뜨르",kg:"낄로",cm:"센띠",wib:"웨이베",wit:"웨이떼",wita:"위따",pak:"빡",bu:"부",mas:"마스",mbak:"음박",
  budi:"부디",sari:"사리",dewi:"데위",rina:"리나",agus:"아구스",putri:"뿌뜨리",eko:"에꼬",joko:"조꼬",wayan:"와얀",made:"마데",ketut:"끄뚯",
  allah:"알라",idul:"이둘",fitri:"삐뜨리",lebaran:"르바란",ramadan:"라마단",natal:"나딸",imlek:"임렉",nyepi:"녜삐",waisak:"와이삭",
  mie:"미",mi:"미",teh:"떼",kopi:"꼬삐",es:"에스",kafe:"까페",hotel:"호뗄",video:"피데오",foto:"포또",film:"필름",pizza:"삐자",
  kimchi:"김치",bibimbap:"비빔밥",kpop:"께이뽑","k-pop":"께이뽑",drama:"드라마",ya:"야",nggak:"응각",gak:"각",enggak:"응각",ngga:"응가",
  apa:"아빠",aku:"아꾸",kamu:"까무",dia:"디아"};
/* words with a clear e (é) that the rules would read as 으, or the other way round: spelled with é where it is 에 */
const EE = {ember:"émbér",menu:"ménu",alergi:"alérgi",amerika:"amérika",baterai:"batérai",mineral:"minéral",museum:"muséum",plester:"pléstér",populer:"populér",rekening:"rékening",senter:"séntér",tensi:"ténsi",keseleo:"keseléo",diare:"diaré",antre:"antré",hebat:"hébat",bengkak:"béngkak",kare:"karé",nenek:"nénék",kakek:"kakék",tempe:"témpé",desa:"désa",meja:"méja",merah:"mérah",ekor:"ékor",sehat:"séhat",lewat:"léwat",beda:"béda",bebas:"bébas",lebar:"lébar",pendek:"péndék",
  besok:"bésok",telepon:"télépon",televisi:"télévisi",heran:"héran",sendok:"séndok",ember:"émbér",ekonomi:"ékonomi",kecap:"kécap",
  desember:"désémber",november:"novémber",september:"séptémber",oktober:"oktobér",februari:"fébruari",peta:"péta",dewasa:"déwasa",nenek:"nénék",
  kakek:"kakék",bebek:"bébék",cewek:"céwék",monyet:"monyét",gereja:"geréja",sepeda:"sepéda",mereka:"meréka",kereta:"keréta",korea:"koréa",
  apotek:"apoték",obeng:"obéng",tempe:"témpé",pempek:"pémpék",cabe:"cabé",gede:"gedé",ide:"idé",hotel:"hotél",monumen:"monumén",eropa:"éropa",
  energi:"énérgi",ekstra:"ékstra",elektronik:"éléktronik",pesta:"pésta",enggak:"énggak",kemeja:"keméja",tes:"tés",lele:"lélé",
  karena:"karena",sate:"saté",sore:"soré",kare:"karé",kok:"kok",dendeng:"déndéng",bengkel:"béngkél",ekor2:"ékor",kaleng:"kaléng",
  mobil:"mobil",model:"modél",level:"lévél",pensil:"pénsil",kertas:"kertas",remaja:"remaja",pelan:"pelan",cerita:"cerita",
  senin:"senin",selasa:"selasa",rabu:"rabu",kamis:"kamis",jumat:"jumat",sabtu:"sabtu",minggu:"minggu",era:"éra",tema:"téma",
  sistem:"sistém",problem:"problém",efek:"éfék",esok:"ésok",enam:"enam",empat:"empat",lengkap:"lengkap",
  perempuan:"perempuan",pelajar:"pelajar",lelah:"lelah",leher:"léhér",kepala:"kepala",perut:"perut",demam:"demam",resep:"resép",
  dokter:"doktér",suster:"sustér",obat:"obat",rontgen:"rontgén",oksigen:"oksigén",vitamin:"vitamin",tablet:"tablét",sirup:"sirup",
  koper:"kopér",paspor:"paspor",tiket:"tikét",stasiun:"stasiun",pesawat:"pesawat",jembatan:"jembatan",belok:"bélok",dekat:"dekat",
  jelek:"jelék",pedas:"pedas",segar:"segar",merdeka:"merdéka",republik:"républik",presiden:"présidén",gempa:"gempa",becak:"bécak",
  angkot:"angkot",ember2:"émbér",kaget:"kagét",capek:"capék",cek:"cék",bensin:"bénsin",kredit:"krédit",debit:"débit",
  teknologi:"téknologi",sen:"sén",persen:"persén",meter:"méter",liter:"litér",gelas:"gelas",botol:"botol",piring:"piring",
  sayang:"sayang",kampung:"kampung",bagus:"bagus",semangat:"semangat",selamat:"selamat",sekolah:"sekolah",guru:"guru",
  jeruk:"jeruk",pepaya:"pepaya",semangka:"semangka",tomat:"tomat",terong:"térong",kentang:"kentang",kangkung:"kangkung",bawang:"bawang",
  wortel:"wortél",jagung:"jagung",kelapa:"kelapa",rambutan:"rambutan",nanas:"nanas",mangga:"mangga",pisang:"pisang",salak:"salak",
  durian:"durian",kemeja2:"keméja",jaket:"jakét",celana:"celana",sepatu:"sepatu",sandal:"sandal",topi:"topi",kaos:"kaos",
  hijau:"hijau",kuning:"kuning",hitam:"hitam",putih:"putih",cokelat:"cokelat",coklat:"coklat",abu:"abu",ungu:"ungu",oranye:"oranyé",
  pink:"ping",biru:"biru",emas:"emas",perak:"perak",cerah:"cerah",gelap:"gelap",tebal:"tebal",tipis:"tipis",lembut:"lembut",keras:"keras",
  bersih:"bersih",kotor:"kotor",penuh:"penuh",kosong:"kosong",berat:"berat",ringan:"ringan",senang:"senang",sedih:"sedih",
  nasi:"nasi",goreng:"goréng",soto:"soto",bakso:"bakso",rendang:"rendang",gado:"gado",pecel:"pecel",sambal:"sambal",sambel:"sambel",
  gudeg:"gudeg",rawon:"rawon",martabak:"martabak",pisang2:"pisang",kerupuk:"kerupuk",krupuk:"krupuk",tempe2:"témpé",tahu:"tahu",
  bebek2:"bébék",lele2:"lélé",ikan:"ikan",telur:"telur",daging:"daging",sapi:"sapi",kambing:"kambing",ayam:"ayam",babi:"babi",
  udang:"udang",cumi:"cumi",kepiting:"kepiting",garam:"garam",gula:"gula",merica:"merica",jahe:"jahé",kunyit:"kunyit",
  serai:"serai",kemiri:"kemiri",santan:"santan",kecap2:"kécap",terasi:"terasi",cuka:"cuka",minyak:"minyak",tepung:"tepung",
  ember3:"émbér",sabun:"sabun",handuk:"handuk",sikat:"sikat",pasta:"pasta",tisu:"tisu",kipas:"kipas",lampu:"lampu",kulkas:"kulkas",
  setrika:"setrika",kasur:"kasur",bantal:"bantal",selimut:"selimut",lemari:"lemari",kursi:"kursi",jendela:"jendéla",pintu:"pintu",
  kunci:"kunci",dapur:"dapur",kamar:"kamar",mandi:"mandi",toilet:"toilét",teras:"téras",atap:"atap",lantai:"lantai",dinding:"dinding",
  tembok:"témbok",halaman:"halaman",genteng:"génténg",keramik:"kéramik",semen:"semén",cat:"cat",kuas:"kuas",palu:"palu",paku:"paku",
  gergaji:"gergaji",kayu:"kayu",batu:"batu",pasir:"pasir",tali:"tali",sekop:"sekop",cangkul:"cangkul",ember4:"émbér",
  tenda:"ténda",alat:"alat",obeng2:"obéng",meteran:"méteran",tangga:"tangga",gerobak:"gerobak",angkat:"angkat",pegang:"pegang",
  ekor3:"ékor",mesjid:"mesjid",masjid:"masjid",pura:"pura",candi:"candi",vihara:"vihara",klenteng:"kelénténg",gereja2:"geréja",
  pantai:"pantai",gunung:"gunung",danau:"danau",sungai:"sungai",hutan:"hutan",sawah:"sawah",kebun:"kebun",pulau:"pulau",laut:"laut",
  pelabuhan:"pelabuhan",bandara:"bandara",terminal:"términal",halte:"halté",kantor:"kantor",pos:"pos",polisi:"polisi",rumah:"rumah",
  bank:"bang",toko:"toko",pasar:"pasar",warung:"warung",restoran:"réstoran",apotik:"apotik",klinik:"klinik",puskesmas:"puskésmas",
  karet:"karét",pelek:"pelék",ekonomis:"ékonomis",enteng:"énténg",kepo:"képo",bete:"béte",heboh:"héboh",keren:"kerén",
  ember5:"émbér",cewe:"céwé",cowok:"cowok",ganteng:"ganténg",cantik:"cantik",pintar:"pintar",rajin:"rajin",malas:"malas",
  ramah:"ramah",sopan:"sopan",lucu:"lucu",sabar:"sabar",galak:"galak",pemalu:"pemalu",jujur:"jujur",baik:"baik",
  ember6:"émbér",ponsel:"ponsél",pulsa:"pulsa",paket:"pakét",data:"data",sinyal:"sinyal",baterai:"baterai",casan:"casan",
  charger:"carjer",kabel:"kabél",password:"paswot",aplikasi:"aplikasi",pesan:"pesan",nomor:"nomor",telpon:"télpon",
  dolar:"dolar",won:"won",kurs:"kurs",tukar:"tukar",uang:"uang",kembalian:"kembalian",receh:"récéh",sen2:"sén",tunai:"tunai",
  ekspres:"ékspres",reguler:"régulér",tarif:"tarif",ongkos:"ongkos",bensin2:"bénsin",helm:"hélm",motor:"motor",mobil2:"mobil",
  kereta2:"keréta",kapal:"kapal",feri:"féri",perahu:"perahu",sepeda2:"sepéda",jalan:"jalan",kiri:"kiri",kanan:"kanan",lurus:"lurus",
  depan:"depan",belakang:"belakang",seberang:"seberang",samping:"samping",sebelah:"sebelah",tengah:"tengah",atas:"atas",bawah:"bawah",
  hujan:"hujan",panas:"panas",dingin:"dingin",mendung:"mendung",angin:"angin",banjir:"banjir",kemarau:"kemarau",musim:"musim",
  sejuk:"sejuk",lembap:"lembap",gerah:"gerah",petir:"petir",awan:"awan",matahari:"matahari",bulan:"bulan",bintang:"bintang",
  renang:"renang",sepak:"sepak",bola:"bola",bulu:"bulu",tangkis:"tangkis",badminton:"bédminton",voli:"voli",basket:"baskét",
  tenis:"ténis",lari:"lari",yoga:"yoga",musik:"musik",gitar:"gitar",nyanyi:"nyanyi",masak:"masak",baca:"baca",nonton:"nonton",
  jalan2:"jalan",foto2:"foto",kamera:"kaméra",pemandangan:"pemandangan",oleh:"oléh",boleh:"boléh",tolong:"tolong",
  ember7:"émbér",pesta2:"pésta",ulang:"ulang",tahun:"tahun",kado:"kado",hadiah:"hadiah",kue:"kué",lilin:"lilin",
  pernikahan:"pernikahan",nikah:"nikah",resepsi:"résépsi",undangan:"undangan",amplop:"amplop",duka:"duka",cita:"cita",meninggal:"meninggal",
  pemakaman:"pemakaman",takziah:"takziah",doa:"doa",bekerja:"bekerja",kerja:"kerja",sama:"sama",gotong:"gotong",royong:"royong",
  relawan:"rélawan",sukarelawan:"sukarélawan",bakti:"bakti",sosial:"sosial",posko:"posko",bantuan:"bantuan",pengungsi:"pengungsi",
  ember8:"émbér",murid:"murid",siswa:"siswa",kelas:"kelas",papan:"papan",tulis:"tulis",buku:"buku",pulpen:"pulpén",pena:"péna",
  penghapus:"penghapus",gunting:"gunting",lem:"lém",kertas2:"kertas",gambar:"gambar",warna:"warna",krayon:"krayon",
  permainan:"permainan",lagu:"lagu",tepuk:"tepuk",tangan:"tangan",pasien:"pasién",antre:"antré",antri:"antri",daftar:"daftar",
  tensi:"ténsi",timbang:"timbang",berat2:"berat",badan:"badan",suhu:"suhu",tinggi:"tinggi",periksa:"periksa",perawat:"perawat",
  bidan:"bidan",ember9:"émbér",ibu:"ibu",bapak:"bapak",kakak:"kakak",adik:"adik",anak:"anak",suami:"suami",istri:"istri",
  keluarga:"keluarga",orang:"orang",tua:"tua",teman:"teman",tetangga:"tetangga",pacar:"pacar",paman:"paman",bibi:"bibi",om:"om",
  tante:"tanté",sepupu:"sepupu",cucu:"cucu",mertua:"mertua",ember10:"émbér",per:"per",lebih:"lebih",tetapi:"tetapi",tapi:"tapi",
  setelah:"setelah",sebelum:"sebelum",sedang:"sedang",belum:"belum",sudah:"sudah",akan:"akan",pernah:"pernah",jangan:"jangan",
  silakan:"silakan",mari:"mari",ayo:"ayo",yuk:"yuk",dong:"dong",deh:"déh",sih:"sih",lho:"lho",kan:"kan",nih:"nih",tuh:"tuh",
  kek:"kék",bel:"bél",hem:"hém",nek:"nék",pel:"pél",ember11:"émbér",lap:"lap",sapu:"sapu",cuci:"cuci",jemur:"jemur",setrika2:"setrika",
  bersihkan:"bersihkan",rapikan:"rapikan",sampah:"sampah",tempat:"tempat",bak:"bak",gayung:"gayung",ember12:"émbér",selang:"selang",
  keran:"kran",kran:"kran",listrik:"listrik",lampu2:"lampu",gas:"gas",kompor:"kompor",panci:"panci",wajan:"wajan",piring2:"piring",
  mangkok:"mangkok",mangkuk:"mangkuk",gelas2:"gelas",cangkir:"cangkir",termos:"térmos",dispenser:"dispénser",galon:"galon",
  jam:"jam",menit:"menit",detik:"detik",pagi:"pagi",siang:"siang",malam:"malam",hari:"hari",minggu2:"minggu",bulan2:"bulan",
  tanggal:"tanggal",kemarin:"kemarin",lusa:"lusa",nanti:"nanti",sekarang:"sekarang",tadi:"tadi",dulu:"dulu",baru:"baru",
  setengah:"setengah",seperempat:"seperempat",kurang:"kurang",lewat2:"léwat",tepat:"tepat",terlambat:"terlambat",cepat:"cepat",
  pelan2:"pelan",lambat:"lambat",telat:"telat"};
for (const k of Object.keys(EE)) if (/\d$/.test(k)) delete EE[k];
const bad = new Set();
function syl(w){
  /* w: lower-case letters with é. Returns Hangul. */
  const out = [];
  let i = 0, prevOpen = null;  /* index in out of the previous syllable if it has no coda */
  const isV = c => "aiueoé".includes(c);
  const onsetAt = j => { for (const o of ONS) if (w.startsWith(o, j)) return o; return null; };
  while (i < w.length){
    /* onset: up to a vowel; extra consonants before it get 으 */
    let on = "", clusters = [];
    while (i < w.length && !isV(w[i])){
      const o = onsetAt(i); if (!o){ bad.add(w); i++; continue; }
      /* is this the onset of the vowel that follows? */
      if (i + o.length < w.length && isV(w[i + o.length])){ on = o; i += o.length; break; }
      /* at the end of the word: a coda for the last syllable (no vowel after it) */
      clusters.push(o); i += o.length;
    }
    if (!isV(w[i] || "")){
      /* only consonants left (a coda after a coda, or a word without vowels) */
      for (const c of clusters){ if (out.length && out[out.length - 1].t === "" && CODA[c] && c !== "ng"){ out[out.length - 1].t = CODA[c]; }
        else out.push({raw: (CODA2[c] !== undefined ? CODA2[c] : blk(ON[c] || "ㅇ", "ㅡ"))}); }
      break;
    }
    for (const c of clusters) out.push({l: ON[c] || "ㅇ", m: "ㅡ", t: ""});   /* stasiun: 스 */
    let v = w[i]; i++;
    let m = VW[v];
    let l = ON[on];
    if (on === "ny" || on === "y" || on === "sy") m = (on === "sy" && v === "i") ? "ㅣ" : (YJ[m] || m);
    if (on === "w") m = WJ[m] || m;
    if (on === "ng"){ /* inside a word: ㅇ on the syllable before; at the start: 응 */
      const p = out[out.length - 1];
      if (p && p.t === "") p.t = "ㅇ"; else if (!p) out.push({l: "ㅇ", m: "ㅡ", t: "ㅇ"});
      else out.push({l: "ㅇ", m: "ㅡ", t: "ㅇ"});
      l = "ㅇ";
    }
    if (on === "l" || on === "") { /* l after an open syllable: ㄹ on it too (malam 말람); vowel after vowel: own block */
      const p = out[out.length - 1];
      if (on === "l" && p && p.t === "" && p.l !== undefined) p.t = "ㄹ";
    }
    if (on === "ny"){ const p = out[out.length - 1]; if (p && p.t === "" && p.l !== undefined && false) p.t = "ㄴ"; }
    if (on === "kh") l = "ㅋ";
    const s = {l, m, t: ""};
    out.push(s);
    /* coda: consonant(s) not followed by a vowel */
    let j = i, cs = [];
    while (j < w.length && !isV(w[j])){ const o = onsetAt(j); if (!o){ bad.add(w); j++; continue; } cs.push([o, j]); j += o.length; }
    if (!cs.length) continue;
    if (j >= w.length){ /* end of word: all are codas */
      const [c] = cs[0];
      if (CODA[c] !== undefined && c !== "c"){ s.t = CODA[c]; } else if (CODA2[c] !== undefined) out.push({raw: CODA2[c]}); else s.t = "";
      for (const [c2] of cs.slice(1)) out.push({raw: CODA2[c2] !== undefined ? CODA2[c2] : blk(ON[c2] || "ㅇ", "ㅡ")});
      i = j; continue;
    }
    /* inside the word: the last consonant is the next onset, the ones before are codas of this syllable */
    const codas = cs.slice(0, -1);
    if (codas.length){
      const [c] = codas[0];
      if (c === "ng"){ s.t = "ㅇ"; }
      else if (CODA[c] !== undefined && c !== "c") s.t = CODA[c];
      else if (c === "r" || c === "s" || c === "h" || c === "f" || c === "kh" || c === "sy" || c === "w" || c === "y"){
        if (c === "h"){ s.t = ""; }
        else if (c === "w"){ out.push({raw: "우"}); }
        else if (c === "y"){ out.push({raw: "이"}); }
        else out.push({l: c === "r" ? "ㄹ" : c === "s" || c === "sy" ? "ㅅ" : c === "kh" ? "ㅋ" : "ㅍ", m: "ㅡ", t: ""});
      }
      else if (c === "c") s.t = "ㅅ";
      for (const [c2] of codas.slice(1)) out.push({l: ON[c2] || "ㅇ", m: "ㅡ", t: ""});
      i = cs[cs.length - 1][1];
    } else i = cs[0][1];
  }
  /* r between a 르 block and a vowel: harga 하르가 (kept); ㄹ coda before r onset: none */
  return out.map(x => x.raw !== undefined ? x.raw : blk(x.l, x.m, x.t)).join("");
}
const SUF = ["nya", "kah", "lah", "kan", "an", "mu", "ku"];
function eword(w){
  if (EE[w]) return EE[w];
  /* a known word with an ending keeps its e: kakeknya = kakék+nya, hotelnya, tehnya, gorengan */
  for (const x of SUF) if (w.endsWith(x) && w.length - x.length >= 2){ const b = w.slice(0, -x.length);
    if (EE[b]) return EE[b] + x; if (/e$|e[khs]$/.test(b) && b.length >= 3) return b.replace(/e$/, "é").replace(/e([khs])$/, "é$1") + x; }
  /* e at the end, or before a final k h s: é */
  return w.replace(/e(?=$)/, "é").replace(/e([khs])$/, "é$1");
}
function word(w0){
  const w = w0.toLowerCase();
  if (EXC[w] !== undefined) return EXC[w];
  for (const x of SUF) if (w.endsWith(x) && EXC[w.slice(0, -x.length)] !== undefined && w.length - x.length >= 2) return EXC[w.slice(0, -x.length)] + syl(x === "an" || x === "nya" ? x : x);
  if (/^\d/.test(w)) return w0;
  if (!/^[a-zé]+$/.test(w)){ bad.add(w0); return w0; }
  return syl(eword(w));
}
/* a hyphen joins a doubled word (anak-anak 아낙아낙, sehari-hari 스하리하리) */
const rd = t => String(t).replace(/[A-Za-zÉé]+(?:'[a-z]+)?/g, m => word(m.replace(/'.*/, ""))).replace(/(\S)-(\S)/g, "$1$2").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();
module.exports = {rd: t => tcoda(rd(t)), bad, EXC, EE};
if (require.main === module) for (const a of process.argv.slice(2)) console.log(a, "→", rd(a));
