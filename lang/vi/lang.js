/* Language pack: Vietnamese (베트남어, Tiếng Việt), SpeakWorld's own pack (tools/vi/build.js). */
/* Vietnamese-only rules, loaded before app.js (classic scripts share top-level names). */
/* Vietnamese is written in Latin letters, one syllable per written word: no repeat mark; the tone of each syllable is in its marks */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* tone marks (6 tones) above each syllable on word cards: the tone comes from the mark on the vowel
   (none ngang, ` huyền, ´ sắc, ̉ hỏi, ~ ngã, ̣ nặng); loanwords and names (letters f j w z, Insu, Grab, ATM) get none */
const TN=(()=>{const L="A-Za-zÀ-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ";
  const SKIP=/[fjwzFJWZ]|^(insu|grab|seoul|jeonju|busan|atm|sim|pin|ok|qr|usd|km|kg|cm|mm|app|wifi|email|video|bus|taxi|visa|pizza|kimchi|bibimbap|kpop|covid|camera|karaoke)$/i;
  const TO={"̀":"t2","́":"t3","̉":"t4","̃":"t5","̣":"t6"};
  const tone=y=>y.tn;
  const seg=t=>{const o=[],re=new RegExp("["+L+"]+","g");let m;while((m=re.exec(t))){const w=m[0];if(SKIP.test(w)||(w.length>1&&w===w.toUpperCase()))continue;
    let tn="t1";for(const ch of w.normalize("NFD"))if(TO[ch]){tn=TO[ch];break}o.push({i:m.index,n:w.length,ci:0,ini:w,tn})}return o};
  const MK={t1:'M2 4H14',t2:'M2 5.5Q8 7 14 10.5',t3:'M2 8.5Q9 7.5 14 1.5',t4:'M2 5Q7 11.5 14 5.5',t5:'M2 6.5L6.5 8M8.5 6L14 1.5',t6:'M4 8.5L9 11.5'};
  return {seg,tone,MK}})();
const TLEG=[["t1","ngang 평평"],["t2","huyền 내려감"],["t3","sắc 올라감"],["t4","hỏi 꺾여 올라감"],["t5","ngã 끊겼다 올라감"],["t6","nặng 짧게 뚝"]];
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 syllables) */
const VL="a-zà-ỹđ";
function LWORDS(lo,w,seen,out){const hw=(w||"").toLowerCase().replace(/[…?!.,]/g," ").replace(/\s+/g," ").trim();const H=" "+hw+" ";
  const ws=lo.toLowerCase().match(new RegExp("["+VL+"0-9]+","g"))||[];
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");if(NDICT[t]!==undefined){hit=t;len=L;break}}
    i+=len;if(!hit||len===ws.length||seen.has(hit)||hit===hw||(hw&&H.includes(" "+hit+" ")))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: whole words, any case; "đi … không" marks each part */
const LHL=(text,w)=>{let e=esc(text);if(!w)return e;const ps=w.split(/\s*…\s*/).map(x=>x.replace(/[?!.]/g,"").trim()).filter(Boolean);
  for(const p of ps){const k=esc(p);const re=new RegExp("(^|[^"+VL+"A-ZÀ-ỸĐ0-9])("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![0-9"+VL+"A-ZÀ-ỸĐ])","i");const m=re.exec(e);if(!m)continue;const i=m.index+m[1].length;e=e.slice(0,i)+"<mark>"+m[2]+"</mark>"+e.slice(i+m[2].length)}
  return e};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{ngon:[[/잘 자/,"푹(잘 자다)"]],"tối":[[/어두/,"어둡다"]],"cùng":[[/마지막/,"마지막(cuối cùng)"]],"đồng":[[/논|들판/,"논·들판"]],"vàng":[[/금/,"금"]],"cô":[[(k,b,a,lo)=>/cô bé/i.test(lo),"소녀(cô bé)"],[(k,b,a,lo)=>/cô ấy/i.test(lo),"그녀(cô ấy)"]],"bà":[[(k,b,a,lo)=>/Đức Bà/i.test(lo),"성모(Đức Bà)"]],"cần":[[(k,b,a,lo)=>/Cần Thơ/.test(lo),"껀터(지명)"]]});
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"việt nam": ["베트남", "비엣 남"], "hà nội": ["하노이", "하 노이"], "mồ": ["무덤", "모"], "số": ["수, 번호", "쏘"], "nông dân": ["농부", "농 전"], "cấy": ["모를 심다", "꺼이"], "cân": ["킬로(그램)", "껀"], "đừng": ["~하지 마세요", "등"], "lo": ["걱정하다", "로"]};

/* v1.42.0 COMP: word → morpheme parts shown after the hint line (RYU 2026-12-03), hand-checked */
const COMP={"xin chào":"xin(청하다)+chào(인사하다)","khỏe không?":"khỏe(건강하다)+không(~요?)","tôi khỏe":"tôi(나)+khỏe(건강하다)","rất vui được gặp":"rất(아주)+vui(기쁘다)+được(~하게 되다)+gặp(만나다)","tạm biệt":"tạm(잠시)+biệt(헤어지다)","hẹn gặp lại":"hẹn(약속하다)+gặp(만나다)+lại(다시)","thực đơn":"thực(음식)+đơn(목록)","gọi món":"gọi(부르다·시키다)+món(요리)","mang về":"mang(가지다)+về(돌아가다)","tính tiền":"tính(계산하다)+tiền(돈)","đi thẳng":"đi(가다)+thẳng(곧다)","bên phải":"bên(쪽)+phải(오른쪽)","ngã tư":"ngã(갈림길)+tư(넷)","bên kia đường":"bên(쪽)+kia(저)+đường(길)","đi thế nào?":"đi(가다)+thế nào(어떻게)","cảm ơn":"cảm(느끼다)+ơn(은혜)","xin lỗi":"xin(청하다)+lỗi(잘못)","làm ơn":"làm(하다)+ơn(은혜)","một chút":"một(하나)+chút(조금)","không hiểu":"không(아니)+hiểu(이해하다)","nói lại":"nói(말하다)+lại(다시)","ở đâu":"ở(있다)+đâu(어디)","khi nào":"khi(때)+nào(어느)","bao nhiêu":"bao(얼마)+nhiêu(만큼)","tại sao":"tại(~때문)+sao(왜)","bố mẹ":"bố(아버지)+mẹ(어머니)","anh trai":"anh(형)+trai(남자)","chị gái":"chị(언니)+gái(여자)","kết hôn":"kết(맺다)+hôn(혼인)","con trai":"con(자식)+trai(남자)","con gái":"con(자식)+gái(여자)","anh chị em":"anh(형)+chị(언니)+em(동생)","gia đình":"gia(집)+đình(뜰·집안)","vui tính":"vui(즐겁다)+tính(성격)","nóng tính":"nóng(뜨겁다)+tính(성격)","hàng xóm":"hàng(줄)+xóm(마을)","hai mươi":"hai(2)+mươi(십)","năm mươi":"năm(5)+mươi(십)","tiền lẻ":"tiền(돈)+lẻ(낱개)","thứ Hai":"thứ(~째)+Hai(2)","thứ Ba":"thứ(~째)+Ba(3)","thứ Tư":"thứ(~째)+Tư(4)","thứ Năm":"thứ(~째)+Năm(5)","thứ Sáu":"thứ(~째)+Sáu(6)","thứ Bảy":"thứ(~째)+Bảy(7)","Chủ nhật":"chủ(주인)+nhật(해·날)","ngày mấy":"ngày(날)+mấy(몇)","thứ mấy":"thứ(~째)+mấy(몇)","hôm nay":"hôm(날)+nay(오늘·이)","ngày mai":"ngày(날)+mai(내일)","hôm qua":"hôm(날)+qua(지나다)","ngày kia":"ngày(날)+kia(저)","tuần này":"tuần(주)+này(이)","tuần trước":"tuần(주)+trước(전)","tuần sau":"tuần(주)+sau(뒤)","ngày nghỉ":"ngày(날)+nghỉ(쉬다)","mỗi ngày":"mỗi(매)+ngày(날)","mấy giờ":"mấy(몇)+giờ(시)","bây giờ":"bây(이)+giờ(때)","ăn sáng":"ăn(먹다)+sáng(아침)","làm việc":"làm(하다)+việc(일)","về nhà":"về(돌아가다)+nhà(집)","bánh mì":"bánh(빵·떡)+mì(밀)","nước mắm":"nước(물)+mắm(젓갈)","nước suối":"nước(물)+suối(샘)","nước ép":"nước(물)+ép(짜다)","đồ uống":"đồ(물건)+uống(마시다)","không ngon":"không(아니)+ngon(맛있다)","thịt bò":"thịt(고기)+bò(소)","thịt gà":"thịt(고기)+gà(닭)","thịt heo":"thịt(고기)+heo(돼지)","dầu ăn":"dầu(기름)+ăn(먹다)","rau thơm":"rau(채소)+thơm(향기롭다)","đun sôi":"đun(데우다)+sôi(끓다)","nấu ăn":"nấu(요리하다)+ăn(먹다)","siêu thị":"siêu(초)+thị(시장)","cửa hàng":"cửa(문)+hàng(물건)","cho tôi xem":"cho(주다)+tôi(나)+xem(보다)","giảm giá":"giảm(줄이다)+giá(값)","được không":"được(되다)+không(~요?)","tiền mặt":"tiền(돈)+mặt(얼굴·현물)","hóa đơn":"hóa(물건)+đơn(서류)","trả tiền":"trả(갚다)+tiền(돈)","chuyển khoản":"chuyển(옮기다)+khoản(항목·계좌)","khoai tây":"khoai(감자류)+tây(서양)","dưa hấu":"dưa(오이류)+hấu(수박)","trái cây":"trái(열매)+cây(나무)","thanh long":"thanh(푸르다)+long(용)","áo dài":"áo(윗옷)+dài(길다)","nón lá":"nón(모자)+lá(잎)","xe ôm":"xe(차)+ôm(껴안다)","xe máy":"xe(차)+máy(기계)","chậm thôi":"chậm(느리다)+thôi(그만·~만)","tắc đường":"tắc(막히다)+đường(길)","xe buýt":"xe(차)+buýt(버스)","tàu hỏa":"tàu(배·열차)+hỏa(불)","đi bộ":"đi(가다)+bộ(걸음)","bên cạnh":"bên(쪽)+cạnh(옆)","quán ăn":"quán(가게)+ăn(먹다)","bệnh viện":"bệnh(병)+viện(원)","ngân hàng":"ngân(은)+hàng(가게)","sân bay":"sân(마당)+bay(날다)","đồn công an":"đồn(초소)+công an(공안·경찰)","đại sứ quán":"đại sứ(대사)+quán(관)","bao lâu":"bao(얼마)+lâu(오래)","cây số":"cây(그루·개)+số(수)","cầu thang":"cầu(다리)+thang(사다리)","phòng khách":"phòng(방)+khách(손님)","cửa sổ":"cửa(문)+sổ(창)","phòng tắm":"phòng(방)+tắm(목욕하다)","tủ lạnh":"tủ(장)+lạnh(차갑다)","điều hòa":"điều(조절하다)+hòa(고르다)","mất điện":"mất(잃다)+điện(전기)","rửa bát":"rửa(씻다)+bát(그릇)","khăn tắm":"khăn(수건)+tắm(목욕하다)","dầu gội":"dầu(기름)+gội(머리 감다)","kem đánh răng":"kem(크림)+đánh(닦다)+răng(이)","bàn chải":"bàn(판)+chải(빗다·솔질하다)","giấy vệ sinh":"giấy(종이)+vệ sinh(위생)","tiêu chảy":"tiêu(소화하다)+chảy(흐르다)","chóng mặt":"chóng(빙빙 돌다)+mặt(얼굴)","phòng khám":"phòng(방)+khám(진찰하다)","bác sĩ":"bác(어른)+sĩ(선비)","nhập viện":"nhập(들어가다)+viện(병원)","hiệu thuốc":"hiệu(가게)+thuốc(약)","thuốc đau đầu":"thuốc(약)+đau(아프다)+đầu(머리)","thuốc mỡ":"thuốc(약)+mỡ(기름)","sau khi ăn":"sau(뒤)+khi(때)+ăn(먹다)","ngày ba lần":"ngày(하루)+ba(3)+lần(번)","đơn thuốc":"đơn(서류)+thuốc(약)","bị thương":"bị(당하다)+thương(상처)","đứt tay":"đứt(베이다)+tay(손)","thẻ ngân hàng":"thẻ(카드)+ngân hàng(은행)","mật khẩu":"mật(비밀)+khẩu(입·말)","tài khoản":"tài(재물)+khoản(항목)","ký tên":"ký(서명하다)+tên(이름)","rút tiền":"rút(빼다)+tiền(돈)","hộ chiếu":"hộ(보호하다)+chiếu(비추다·증명)","đổi tiền":"đổi(바꾸다)+tiền(돈)","tỷ giá":"tỷ(비율)+giá(값)","gửi tiền":"gửi(보내다)+tiền(돈)","tiền Hàn Quốc":"tiền(돈)+Hàn Quốc(한국)","điện thoại":"điện(전기)+thoại(말)","tin nhắn":"tin(소식)+nhắn(전하다)","số điện thoại":"số(번호)+điện thoại(전화)","nạp tiền":"nạp(넣다)+tiền(돈)","gọi điện":"gọi(부르다)+điện(전화)","máy bận":"máy(기계·전화)+bận(바쁘다)","gọi lại":"gọi(부르다)+lại(다시)","nghe máy":"nghe(듣다)+máy(전화)","ai đấy":"ai(누구)+đấy(그곳·~요)","chờ một chút":"chờ(기다리다)+một chút(조금)","thời tiết":"thời(때)+tiết(절기)","nhiều mây":"nhiều(많다)+mây(구름)","mùa xuân":"mùa(계절)+xuân(봄)","mùa hè":"mùa(계절)+hè(여름)","mùa thu":"mùa(계절)+thu(가을)","mùa đông":"mùa(계절)+đông(겨울)","mùa mưa":"mùa(계절)+mưa(비)","mùa khô":"mùa(계절)+khô(마르다)","sở thích":"sở(~하는 바)+thích(좋아하다)","xem phim":"xem(보다)+phim(영화)","chụp ảnh":"chụp(찍다)+ảnh(사진)","nghe nhạc":"nghe(듣다)+nhạc(음악)","bóng đá":"bóng(공)+đá(차다)","không biết":"không(아니)+biết(알다)","du lịch":"du(돌아다니다)+lịch(지나다)","khách sạn":"khách(손님)+sạn(여관)","nổi tiếng":"nổi(뜨다)+tiếng(소리·명성)","chúc mừng":"chúc(빌다)+mừng(기뻐하다)","sinh nhật":"sinh(태어나다)+nhật(날)","lần sau":"lần(번)+sau(다음)","thiệp cưới":"thiệp(카드)+cưới(결혼하다)","đám cưới":"đám(행사)+cưới(결혼하다)","đám tang":"đám(행사)+tang(상)","chia buồn":"chia(나누다)+buồn(슬픔)","hút thuốc":"hút(빨다)+thuốc(담배)","xếp hàng":"xếp(늘어놓다)+hàng(줄)","lối vào":"lối(길)+vào(들어가다)","cạn ly":"cạn(비우다)+ly(잔)","chúc mừng năm mới":"chúc mừng(축하하다)+năm(해)+mới(새)","Trung thu":"trung(가운데)+thu(가을)","ngày lễ":"ngày(날)+lễ(의식·명절)","về quê":"về(돌아가다)+quê(고향)","các em":"các(~들)+em(동생·아이)","giỏi lắm":"giỏi(잘하다)+lắm(아주)","cân nặng":"cân(무게를 달다)+nặng(무겁다)","há miệng":"há(벌리다)+miệng(입)","mấy ngày":"mấy(몇)+ngày(날)","ngồi đây":"ngồi(앉다)+đây(여기)","cùng nhau":"cùng(함께)+nhau(서로)","như thế này":"như(~처럼)+thế này(이렇게)","giờ nghỉ":"giờ(시간)+nghỉ(쉬다)","chia tay":"chia(나누다)+tay(손)","quay lại":"quay(돌다)+lại(다시)","biết ơn":"biết(알다)+ơn(은혜)","giữ gìn sức khỏe":"giữ gìn(지키다)+sức khỏe(건강)","Không có.":"không(아니)+có(있다)","nói chuyện":"nói(말하다)+chuyện(이야기)","nhà ga":"nhà(집)+ga(역)","nhà thờ":"nhà(집)+thờ(섬기다)","người Việt":"người(사람)+Việt(베트남)","người Hàn Quốc":"người(사람)+Hàn Quốc(한국)","người bán":"người(사람)+bán(팔다)","tiếng Việt":"tiếng(말·소리)+Việt(베트남)","tiếng Hàn":"tiếng(말·소리)+Hàn(한국)","tiếng Anh":"tiếng(말·소리)+Anh(영국)","không cần":"không(아니)+cần(필요하다)","không được":"không(아니)+được(되다)"};

/* v1.231.0 (RYU 2026-12-22 "다른 언어도 같은 방식으로 점검해서 수정"): every ※ note compared with its Korean line; sense rules put in front of the old ones. */
(()=>{const P=(w,r)=>{NSENSE[w]=r.concat(NSENSE[w]||[])},A=(r,y)=>(k,b,a)=>r.test(a)&&(!y||y.test(k)),Z=(r,y)=>(k,b)=>r.test(b)&&(!y||y.test(k)),N=(y,n)=>k=>y.test(k)&&!n.test(k);
P("anh",[[k=>!/(형|오빠)/.test(k),"당신·~씨(남자, 형뻘)"]]);
P("chị",[[k=>!/(언니|누나)/.test(k),"당신·~씨(여자, 언니뻘)"]]);
P("em",[[/(아이|얘)/,"아이·동생"],[/여기요/,"저기요(아랫사람을 부를 때)"],[k=>!/동생/.test(k),"저·너(동생뻘)"]]);
P("bạn",[[/여러분/,"여러분(các bạn)"],[k=>!/친구/.test(k),"당신·너"]]);
P("mình",[[/우리/,"우리(나)"]]);
P("không",[[(k,b,a)=>/^\s*\?/.test(a),"~요?(물음 끝)"],[(k,b,a)=>!!b.trim()&&!/^\s*[,.!]/.test(a),"안·아니(부정)"]]);
P("ở",[[k=>!/(있|살|계|묵)/.test(k),"~에(서)"]]);
P("đi",[[(k,b,a)=>/^\s*[.!]?\s*$/.test(a)&&!/(가|갈|갔|떠나|간)/.test(k),"~해요(권하는 말끝)"],[/(타세요|타고|타요|탈)/,"(타고) 가다"]]);
P("có",[[k=>/\?/.test(k)&&!/(있|계)/.test(k),"~해요?(có … không 물음)"]]);
P("đến",[[/까지/,"~까지"],[/(어떻게 가|에 가|로 가)/,"~(으)로 가다(이르다)"],[/나라 사람/,"오다(~에서)"]]);
P("giúp",[[/(주세요|줘요|주실|줄 )/,"~해 주다(돕다)"]]);
P("cho",[[/(께 |에게|한테)/,"~에게(주다)"],[/(물어볼게|쉴게|주세요|줄게)/,"주다·~해 주다"]]);
P("để",[[/(낼게|할게)/,"~하게 두다(제가 ~할게요)"],[/(둬|두고|두세요|두어|있어요|놓)/,"두다·놓다"]]);
P("đây",[[(k,b,a)=>/^\s*[.!]?\s*$/.test(a)&&!!b.trim()&&!/(여기|이건|이쪽|이게|이분|이것|이 )/.test(k),"~요(지금 ~한다는 말끝)"]]);
P("thôi",[[/(조금만|덜 |만요|만 )/,"~만(그뿐)"]]);
P("áo",[[A(/^\s*dài/i),"아오자이(áo dài 긴 옷)"],[/(옷|셔츠)/,"옷·윗옷"]]);
P("dài",[[Z(/áo\s*$/i),"긴(áo dài 아오자이)"]]);
P("sáng",[[/아침/,"아침·오전"]]);
P("được không",[[/(수 있|실래|줄래|괜찮)/,"~해 줄 수 있어요?(돼요?)"]]);
P("ngày",[[/./,"날·~일"]]);
P("mời",[[N(/세요/,/초대/),"어서 ~하세요(권하는 말)"]]);
P("nhà",[[A(/^\s*vệ sinh/i),"화장실(nhà vệ sinh)"],[/건물/,"건물·집"],[/가족/,"집안·가족"]]);
P("trước",[[/까지/,"~까지(~ 전에)"],[/먼저/,"먼저"],[/(전에|식전)/,"전에"]]);
P("lên",[[/(들어요|드세요|들고)/,"올리다(위로)"],[/올라/,"올라가다"],[/서둘러/,"어서(재촉하는 말)"],[/펴고/,"(위로) 펴다"],[/바르/,"~ 위에(바르다)"]]);
P("lại",[[/또/,"또·다시"],[/(멈추|멈춰|닫아)/,"딱(동작을 맺는 말)"],[/이리/,"이리(가까이)"]]);
P("nhớ",[[/(보고 싶|그리)/,"보고 싶다·그립다"],[/(잊지|꼭|세요)/,"꼭 ~하세요(잊지 말고)"]]);
P("tối",[[/밤/,"밤·저녁"]]);
P("chỉ",[[/만/,"~만(오직)"]]);
P("hẹn",[[/만나요/,"(~에) 만나기로 하다"]]);
P("mất",[[/(잃어버|분실)/,"잃어버리다"],[/유료/,"(돈이) 들다"]]);
P("tuổi",[[/살/,"살(나이)"]]);
P("túi",[[/가방/,"가방·봉투"]]);
P("tết",[[/중추절/,"명절(Tết Trung thu 중추절)"],[/설/,"설(뗏)"]]);
P("vui",[[/(반가|반갑)/,"반갑다·기쁘다"],[/(즐거|기뻐|기쁘)/,"즐겁다·기쁘다"]]);
P("bác",[[A(/^\s*sĩ/i),"의사(bác sĩ)"],[A(/^\s*tài/i),"기사님(bác tài)"]]);
P("khách",[[Z(/xe\s*$/i),"시외버스(xe khách)"]]);
P("nước",[[A(/^\s*mắm/i),"소스(nước mắm 생선 소스)"],[A(/^\s*ngoài/i),"나라(nước ngoài 외국)"],[/(주스|코코넛|생강차)/,"물·즙(음료)"],[/방수/,"물"],[/물/,"물"],[/나라/,"나라"]]);
P("ngoài",[[Z(/nước\s*$/i),"밖(nước ngoài 외국)"],[/나갈/,"밖(ra ngoài 나가다)"]]);
P("qua",[[/지나/,"지나다"],[/(어젯밤|어제)/,"어제·지난(hôm qua, tối qua)"],[/(로 보낼|로 연락)/,"~로(~을 통해)"]]);
P("sau",[[/(다음|내년)/,"다음"],[/후/,"뒤·후"]]);
P("ít",[[/(좀|조금|덜)/,"조금·덜"]]);
P("đầu",[[Z(/bắt\s*$/i),"시작하다(bắt đầu)"]]);
P("chơi",[[/(배드민턴|운동|해요|쳐|축구)/,"(운동·놀이를) 하다"]]);
P("con",[[A(/^\s*(mèo|chó|gà|bò|cá|chim|lợn|trâu|vịt|muỗi|voi)/i),"(동물 앞에 붙는 말)"],[A(/^\s*đường/i),"(길 앞에 붙는 말)"],[/(외동|자녀|저 왔)/,"자식·아이"]]);
P("phòng",[[Z(/văn\s*$/i),"사무실(văn phòng)"],[Z(/xà\s*$/i),"비누(xà phòng)"]]);
P("tháng",[[/달/,"달·월"]]);
P("đá",[[/축구/,"(공을) 차다"],[/아이스/,"얼음(아이스)"]]);
P("mẹ",[[/엄마/,"엄마·어머니"]]);
P("bố",[[/아빠/,"아빠·아버지"]]);
P("một chút",[[/(잠깐|좀)/,"잠깐·좀"]]);
P("nghe",[[Z(/tai\s*$/i),"이어폰(tai nghe)"],[/(들려|듣|들)/,"듣다·들리다"]]);
P("sinh",[[Z(/học\s*$/i),"학생(học sinh)"],[Z(/vệ\s*$/i),"화장실·위생(vệ sinh)"],[A(/^\s*hoạt/i),"생활(sinh hoạt)"]]);
P("to",[[/(많이|세요|세서|높)/,"세다·크다(심하게)"]]);
P("chậm",[[/늦/,"늦다·느리다"]]);
P("cà phê",[[/카페/,"카페·커피"]]);
P("giá",[[/선반/,"선반"],[/값/,"값·가격"]]);
P("khỏe không",[[/건강/,"건강하세요?"]]);
P("nghỉ",[[Z(/nhà\s*$/i),"숙소(nhà nghỉ)"],[/(휴가|방학|수업이 없)/,"쉬다(휴가·방학)"]]);
P("nhiều",[[/(정말|너무)/,"많이(정말)"]]);
P("nắng",[[/(햇볕|햇빛)/,"햇볕"]]);
P("sữa",[[/(연유|밀크)/,"우유·연유"]]);
P("xanh",[[/(풋|녹)/,"푸르다·초록(덜 익은)"]]);
P("xin lỗi",[[/실례/,"실례합니다"]]);
P("xong",[[/다 /,"다 ~하다(끝내다)"]]);
P("xuống",[[/숙이/,"아래로(숙이다)"],[/앉아/,"아래로(앉다)"]]);
P("ba",[[Z(/cấp\s*$/i),"3(cấp ba 고등학교)"],[/동바/,"(지명 Đông Ba의 일부)"]]);
P("bàn",[[/(자리|탁자)/,"탁자·자리"]]);
P("cùng",[[/룸메이트/,"같은(같이 쓰는)"],[/(하고 |와 |과 |랑 )/,"~와 함께"]]);
P("cần",[[/(해야|야 해|야 돼)/,"~해야 하다·필요하다"]]);
P("gặp",[[/흔해/,"겪다·마주치다"]]);
P("mới",[[/(지난주|막 |방금)/,"막·갓(~한 지 얼마 안 된)"],[/제가 고마워/,"~야말로"],[/끓여서/,"~해야 비로소"]]);
P("ngắn",[[/간단/,"짧게(간단히)"],[/반바지/,"짧은(quần ngắn 반바지)"]]);
P("ngủ",[[Z(/phòng\s*$/i),"잠(phòng ngủ 침실·방)"]]);
P("nhìn",[[/(보여|보면|봐)/,"보다·바라보다"]]);
P("năm",[[/(올해|새해|내년|작년|년)/,"해·년"]]);
P("rau",[[A(/^\s*(mùi|thơm)/i),"채소(rau mùi 고수)"],[A(/^\s*muống/i),"채소(rau muống 공심채)"]]);
P("tiếng",[[Z(/nổi\s*$/i),"유명하다(nổi tiếng)"],[A(/^\s*(việt|hàn|anh|nhật|trung)/i),"말·~어(語)"]]);
P("tàu",[[/기차/,"기차(tàu hỏa)"]]);
P("viên",[[/(직원|가이드|봉사자|선수)/,"~원(일하는 사람)"]]);
P("ba lô",[[/배낭/,"배낭·가방"]]);
P("bánh",[[/(떡|월병|빵)/,"빵·떡·과자"]]);
P("còn",[[/(은요|는요)\?/,"그런데 ~는요?"],[/더 없/,"아직·더 (남다)"]]);
P("cơm",[[/(진지|식사)/,"밥·식사"]]);
P("cầm",[[/피를/,"멎게 하다(cầm máu 지혈)"],[/들어/,"들다·잡다"]]);
P("dừng",[[/(멈춰|서요|멈추)/,"멈추다·서다"]]);
P("giặt",[[/(빨아|세탁)/,"빨다·세탁하다"]]);
P("hàng",[[/줄/,"줄(xếp hàng 줄 서다)"]]);
P("hành",[[A(/^\s*lý/i),"짐(hành lý)"]]);
P("lạnh",[[/시원/,"차갑다·시원하다"]]);
P("lần sau",[[/또/,"다음에(또)"]]);
P("mùa",[[/(철|가을|봄|여름|겨울)/,"철·계절"]]);
P("mở",[[/계좌/,"(계좌를) 열다·만들다"],[/펴/,"펴다"]]);
P("phòng khám",[[/의원/,"의원·진료소"]]);
P("sơn",[[/칠/,"칠하다·페인트"]]);
P("tay",[[Z(/chia\s*$/i),"헤어지다(chia tay)"],[/거들/,"손(giúp một tay 거들다)"]]);
P("thấy",[[/(어지러|느껴|기분)/,"느끼다"]]);
P("tốt",[[A(/^\s*bụng/i),"친절하다(tốt bụng)"],[/잘하/,"잘·좋다"]]);
P("bụng",[[Z(/tốt\s*$/i),"마음씨(tốt bụng 친절하다)"]]);
P("vui tính",[[/유쾌/,"유쾌하다·재미있다"]]);
P("về quê",[[/시골/,"시골(고향)에 가다"]]);
P("bánh mì",[[/빵/,"빵·반미"]]);
P("bận",[[/통화 중/,"통화 중(바쁘다)"]]);
P("cá",[[Z(/mắt\s*$/i),"복사뼈(mắt cá chân 발목)"]]);
P("mắt",[[A(/^\s*cá/i),"복사뼈(mắt cá chân 발목)"]]);
P("cảm",[[A(/^\s*ơn/i),"고맙다(cảm ơn)"]]);
P("giảm giá",[[/깎/,"깎다·할인"]]);
P("giờ",[[Z(/bao\s*$/i),"언제(bao giờ)"]]);
P("hóa đơn",[[/계산서/,"계산서·영수증"]]);
P("làm việc",[[/문 열/,"일하다(영업하다)"]]);
P("mát",[[/선선/,"시원하다·선선하다"]]);
P("mạng",[[/인터넷/,"인터넷·데이터"]]);
P("mất điện",[[A(/^\s*thoại/i),"잃어버리다(mất) + 휴대폰(điện thoại)"]]);
P("mệt",[[/힘들/,"힘들다·피곤하다"]]);
P("ngày mấy",[[A(/^\s*lần/i),"하루(ngày)에 몇(mấy)"]]);
P("nóng",[[/따뜻/,"뜨겁다·따뜻하다"]]);
P("rút tiền",[[/출금/,"돈 찾기(출금)"]]);
P("sạch",[[/(잘 씻|깨끗이)/,"깨끗이"]]);
P("thêm",[[/넣으세요/,"더 (넣다)"]]);
P("thứ hai",[[/번째/,"두 번째"]]);
P("tiếc",[[/안타까/,"안타깝다·아쉽다"]]);
P("tên",[[/서명/,"이름(ký tên 서명하다)"]]);
P("tất",[[A(/^\s*cả/i),"모두(tất cả)"]]);
P("vừa",[[/(하고 |싸고)/,"~하기도 하고(vừa … vừa …)"]]);
P("đặt",[[/알람/,"맞추다(설정하다)"]]);
P("đồng",[[A(/^\s*hồ/i),"시계(đồng hồ)"]]);
P("khi nào",[[/때/,"~할 때(언제)"]]);
P("dầu ăn",[[/식용유/,"식용유"]]);
P("dọn dẹp",[[/정리/,"치우다·정리하다"]]);
P("hiền",[[/순하/,"순하다·착하다"]]);
P("chanh",[[/레몬/,"레몬·라임"]]);
})();
