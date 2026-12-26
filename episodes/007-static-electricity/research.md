# 리서치 · 007 정전기, 안 문질러도 생긴다?

대본에는 아래 표에 있는 주장만 쓴다. 계산이 들어간 주장은 `verify.py`로 다시 확인할 수 있다
(`python3 verify.py`, 전부 통과, 1초 안). 전압, 저항, 느낌의 세기는 출처가 잰 값이고 코드는
그 값으로 한 계산만 확인한다. 인용문은 모두 원문을 내려받아 코드로 대조했다(공백과 줄 끝
하이픈 무시, 유니코드 NFKC 정리, 따옴표 모양 통일). 그림 속 표와 그래프는 글자로 뽑히지
않아 쪽을 그림으로 띄워 눈으로 읽었고, 그런 값에는 "눈으로 읽음"이라고 적었다.

토픽이 요청한 판정을 먼저 적는다.

- **"안 문질러도 생긴다"는 맞다(C1).** 문지르지 않고 눌렀다 떼기만 한 실험에서 전하를 쟀다.
  논쟁과 상관없이 말할 수 있는 답은 이것이다: **닿으면 전하 일부가 한쪽에서 다른 쪽으로
  넘어가고, 떼면 다 돌아오지 못해서 한쪽은 +, 한쪽은 -로 남는다(C2).** 논쟁은 넘어가는 것이
  무엇이고 무엇이 방향을 정하느냐이지, 넘어가느냐가 아니다.
- **"문지르는 건 닿는 곳을 늘릴 뿐"은 틀렸다. 대본에서 빼야 한다(C3).** 미끄러뜨리면 그냥
  닿을 때보다 전하가 더 많이 생긴다는 것은 확립됐지만, 넓어진 접촉 면적이나 늘어난 접촉
  횟수만으로는 설명이 안 된다. 접촉과 마찰에서 부호가 뒤집힌 실험도 있다. 말할 수 있는 것은
  "문지르면 더 많이 생길 뿐, 문질러야만 생기는 건 아니다"까지다.
- **그림의 부호는 사람 -, 카펫 +로 정할 수 있다(C6).** 신발을 신고 카펫을 걸은 실측이 모두
  음수다(-7,900 ~ -11,400 V). 다만 바닥과 신발이 바뀌면 부호도 바뀌니 말로는 일반화하지
  않는다.
- **왜 겨울: "건조하면 안 새어 나간다"는 맞다(C7–C10).** 새는 길로 확인된 것은 **물건 표면의
  얇은 물막**이다. "습한 공기가 전기를 잘 통해서"는 쓰지 않는다. 공기 자체의 전도도도
  습도에 따라 오른다는 자료가 있어 완전히 틀렸다고 할 수는 없지만, 신발에서 실제로 재 보면
  크게 달라지는 것은 표면 저항이다.
- **불꽃은 닿기 전에 튄다(C11).** 3 kV면 약 1 mm나 그보다 좁은 틈에서다.
- **열쇠를 쥐고 먼저 대기는 근거가 있다(C14, C15).** 정전기 전문가와 물리학 교수가 권하고,
  닿는 면적이 넓을수록 덜 느낀다는 사람 실험이 이유를 받친다. 다만 열쇠와 손끝을 직접 비교한
  실험은 찾지 못했으니 "안 아프다"보다 "훨씬 덜 아프다", "불꽃이 손끝 대신 열쇠에서 튄다"가
  안전하다. **손바닥으로 넓게 대기는 근거가 약하다(C17).** 불꽃은 닿기 전에 한 점으로 튀고,
  같은 연구에서 두드려 댈 때는 전극 크기가 거의 영향을 주지 않았다. 대신 **망설이지 말고
  꾹 대기**가 실험으로 확인됐다(C16).
- **"약 200번"은 고친다(C4, 설명란용).** 200번은 논문이 표면 변화를 볼 때 쓴 횟수다. 순서가
  잡힌 것은 대개 다섯 번째 측정, 약 175번 접촉이고, 접촉 이력의 효과는 100번으로 확인했다.
- **설명란에 쓸 한 문장:** "무엇이 넘어가는지(전자, 이온, 아주 작은 물질 조각)는 재료마다
  다르고 지금도 연구하고 있어요. 금속끼리는 전자예요." (C5)

## Sources

접속일은 모두 2026-12-26.

**접촉과 전하**

- **[S1]** J. C. Sobarzo 외, "Spontaneous ordering of identical materials into a triboelectric
  series", *Nature* 638, 664–669 (2025), doi 10.1038/s41586-024-08530-6. PMC 전문을 읽었다.
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC11839458/>
- **[S2]** K. P. Olson, L. D. Marks, "Is Triboelectricity Confusing, Confused or Complex?",
  arXiv:2503.01600v1 (2025). 노스웨스턴대의 리뷰, 프리프린트. 저자들은 변전 효과
  (flexoelectricity)를 미는 쪽이라 그 해석은 가져오지 않고, 실험 사실의 정리만 쓴다.
  <https://www.arxiv.org/pdf/2503.01600v1>
- **[S3]** M. Stephens, "Static Electricity Needs Water", *Physics* 12, s95 (미국물리학회,
  2019-08-14). I. A. Harris 외, *Phys. Rev. Materials* 3, 085603 (2019)의 소개 글이고 논문은
  열어 보지 않았다. <https://physics.aps.org/articles/v12/s95>
- **[S4]** I. Jimidar, J. Méndez Harper, "The enduring puzzle of static electricity", *Physics
  Today*, 2025년 8월, 54–55쪽. <https://aip.brightspotcdn.com/PTO.v78.i8.54_1.online.pdf>
- **[S5]** 최광석(일본 노동안전위생종합연구소), 최상원(산업안전보건연구원), "정전기 방전에
  의한 화재·폭발 방지", 조명·전기설비학회지 29(2), 2015년 3월, 3쪽부터.
  <https://koreascience.kr/article/JAKO201507559763397.pdf>
- **[S19]** G. Grosjean 외, "Adventitious carbon breaks symmetry in oxide contact electrification", *Nature*
  651, 626–631 (2026-03-18), doi 10.1038/s41586-025-10088-w. S1 논문을 인용하는 후속 연구.
  PMC 전문을 읽었다. <https://pmc.ncbi.nlm.nih.gov/articles/PMC12999465/>

**사람의 몸, 습도**

- **[S6]** Electrostatic Solutions Ltd (Jeremy Smallwood), "Static shocks and how to avoid
  them", 2011-03-15 수정. 영국의 정전기 컨설팅 회사. S16의 공저자가 운영한다.
  <https://www.electrostatics.net/articles/static_shocks.htm>
- **[S7]** 같은 곳, "Why static charge builds up on people", 2009-02-19 수정.
  <https://www.electrostatics.net/articles/static_build_up_on_people.htm>
- **[S8]** J. Smallwood, "The Principles of Static Electricity", 발표 자료, 2013-12-16.
  <https://cdn.eventsforce.net/files/ef-q5vmtsq56tk6/website/456/p1_smallwood.pdf>
- **[S9]** 田畠泰幸, "静電靴の抵抗値とその測定法", 産業安全研究所技術資料 RIIS-TN-71-2 (1971).
  정전기 방지화의 저항을 습도별로 쟀다. 저항값은 11쪽을 눈으로 읽어 확인했다(글자 추출에
  오류가 있다). <https://www.jniosh.johas.go.jp/publication/doc/tn/TN-71-2.pdf>
- **[S10]** 木村裕和, "繊維・高分子材料の帯電性とその評価方法", 大阪産業技術研究所 Technical
  Sheet No. 98006, 1998-06-29. 표 1, 그림 2, 그림 3은 눈으로 읽었다.
  <https://www.orist.jp/technicalsheet/98006.pdf>
- **[S11]** ホーザン(HOZAN), "静電気の基礎". 전압별 느낌 표는 JNIOSH-TR-No.42 (2007)에서,
  습도별 전압 표는 MIL-HDBK-773A에서 옮긴 것이고 두 원문은 열어 보지 않았다.
  <https://www.hozan.co.jp/esd/foundation/voltage.html>
- **[S12]** 斉藤洋, "carpet上歩行による人体の帯電", 応用物理 32(5), 301–309 (1963).
  <https://www.jstage.jst.go.jp/article/oubutsu1932/32/5/32_5_301/_pdf>
- **[S13]** N. Ichikawa, "Investigation of human body potential measured by a non-contact
  measuring system", *Industrial Health* 54, 542–549 (2016).
  <https://www.jstage.jst.go.jp/article/indhealth/54/6/54_2016-0008/_pdf>
- **[S14]** DGIST 보도자료, ScienceDaily, 2022-11-16. 논문(C. Lee 외, *Nano Energy* 103,
  107834)은 열어 보지 않았다. <https://sciencedaily.com/releases/2022/11/221116133857.htm>
- **[S21]** 미국 특허 US6762917B1, Novx Corp, 2004-07-13. 배경 설명만 썼다.
  <https://patents.google.com/patent/US6762917B1/en>
- **[S22]** Wikipedia, "Vapour pressure of water". Buck 식과 기준값만 썼다.
  <https://en.wikipedia.org/wiki/Vapour_pressure_of_water>

**불꽃, 느낌, 피하는 법**

- **[S15]** J. P. Reilly, W. D. Larkin, "Understanding Transient Electric Shock", *Johns Hopkins
  APL Technical Digest* 5(3), 296–304 (1984). 사람에게 축전기 방전을 흘려 느낌을 잰 실험.
  <https://secwww.jhuapl.edu/techdigest/Content/techdigest/pdf/V05-N03/05-03-Reilly.pdf>
- **[S16]** T. Viheriäkoski 외, "Investigating the Human Sensory Threshold for Electrostatic
  Discharge Using Current Waveform Measurements", Electrostatics 2025 초록 (볼로냐,
  2025년 11월). <https://aidic.it/electrostatics2025/programma/Viheriaekoski%201st.pdf>
- **[S17]** P. F. Wilson 외, "Electromagnetic Fields Radiated From Electrostatic Discharges",
  NBS Technical Note 1314 (1988).
  <https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1314.pdf>
- **[S18]** D. Svensson, "Humidity Dependence of Charge Accumulation on Polymer-Air Interfaces
  for HVDC Applications", 석사 논문, Chalmers (2021).
  <https://odr.chalmers.se/server/api/core/bitstreams/e8ba5212-fadb-40b9-a0d5-dd922061b181/content>
- **[S20]** Northeastern Global News, 물리학과 Ivana Dimitrova 교수의 조언, 2025-01-24.
  <https://news.northeastern.edu/2025/01/24/get-rid-of-static-tips/>

**열지 못한 출처:** 토픽이 꼽은 2025년 리뷰(*J. Mater. Chem. A*, 10.1039/D4TA07756C, 403),
Lacks와 Shinbrot의 리뷰(*Nat. Rev. Chem.* 3, 465, 2019, 503), Niels Jonassen의 "Mr. Static"
칼럼(In Compliance, 자동 접속 차단), KOSHA GUIDE E-179-2020(파일 없음). 그래서 "전자가 주된
원인"이라는 2025년 리뷰의 결론은 여기서 근거로 쓰지 않는다.

## Claims

| ID | 주장 | 근거 (원문) | 계산 확인 |
|---|---|---|---|
| C1 | 문지르지 않아도, 두 물체가 닿았다 떨어지기만 해도 정전기가 생긴다. | S1 "take two neutral insulators, touch and separate them and they will exchange electrical charge"; S1 (장치) "use a linear actuator to push them together"; S3 "doesn’t strictly require rubbing materials together. It can occur when two insulating surfaces are simply brought into contact and then separated"; S5 "접촉․분리는가장기본적인정전기의발생현상이다" | 실험 사실 |
| C2 | 닿으면 전하 일부가 한쪽에서 다른 쪽으로 넘어가고, 떼면 그중 일부가 돌아가지 못한다. 그래서 두 물체에 크기가 같고 부호가 반대인 전하가 남는다. | S5 "이동한전하의일부가원래물체로돌아가지못하기때문에,두물체에는같은크기,서로다른극성의정전기가발생한다"; S6 "some of the charges redistribute by moving from one material to the other"; S6 "When the materials move apart, each takes it's charge with it"; S4 "one surface becomes positively charged, while the other becomes negatively charged" | 원리 |
| C3 | 미끄러뜨리면(문지르면) 그냥 닿을 때보다 전하가 더 많이 생긴다. 왜 더 많은지는 정리되지 않았고, 접촉 횟수나 접촉 면적이 늘어서라는 설명만으로는 부족하다. 접촉과 마찰에서 부호가 달라지기도 한다. | S2 "It is established that sliding produces more charge than contact or rolling"; S2 "sliding increased the number of contacts per second, leading to more charge transfer. This matches the general experimental trend"; S2 "However, it does not explain the differences between sliding and rolling"; S2 "including a larger contact area"; S2 "To date these do not qualitatively agree with experimental trends"; S2 "rubbing versus just contact" | 리뷰의 정리 |
| C4 | (설명란용) 한 판에서 잘라 낸 똑같은 실리콘 고무(PDMS) 조각끼리도 눌렀다 떼면 대전된다. 처음엔 부호가 제멋대로지만, 측정을 되풀이하면 대개 다섯 번째쯤(약 175번 접촉) 순서가 잡힌다. 미리 100번 접촉시킨 조각은 새 조각과 닿으면 늘 -가 됐다. | S1 "nominally identical materials initially exchange charge randomly and intransitively, but—over repeated experiments—order into triboelectric series"; S1 "samples with more contacts in their history charge negatively to ones with fewer contacts"; S1 "Typically, we observe a perfect series around the fifth attempt, although it has required as many as ten and as few as two"; S1 "The contacted samples always charge negatively"; S1 "about 5 trials × 7 samples × 5 contacts = 175 contacts" | 5 × 7 × 5 = 175, 8개의 짝 28쌍 |
| C5 | (설명란용) 무엇이 넘어가는지는 아직 논쟁 중이다. 금속끼리는 전자가 넘어간다는 이론과 실험 근거가 있고, 절연체에서는 전자, 이온, 작은 물질 조각이 후보다. 2026년 후속 연구는 산화물에서 공기 중의 탄소 오염이 부호를 정한다는 것을 보였다. | S1 "the charge carrier(s) and the cause(s) for their exchange, remain debated"; S4 "theoretical and experimental evidence suggests that triboelectrification is driven by an electronic process in which charge flows from the metal with the lower work function to the one with the higher work function"; S4 "some investigators have also argued that tribocharging arises from the transfer of ions or small bits of material"; S2 "the tribocharge is due to a combination of processes involving the transfer of electrons, ions or both"; S19 "adventitious carbonaceous molecules adsorbed from the environment are the symmetry-breaking factor in same-material oxide contact electrification"; S19 "We restrict our conclusions about adventitious carbon to CE among insulating oxides" | 출처 |
| C6 | 신발을 신고 카펫 위를 걸은 측정에서 사람 몸은 -로 대전됐다: 고무창 구두 약 -9,000 V, 운동화 -7,900 V, 가죽창 구두 약 -11,400 V(20 °C, 습도 20%). 시판 카펫 약 200종도 대부분 -였다. 면양말이나 맨발은 -480 ~ -750 V였다. 부호는 바닥과 신발에 따라 바뀐다: 같은 비닐 슬리퍼로 비닐 바닥에서는 최대 -78 V, 카펫에서는 +48 V였다. | S10 표 1, 그림 3(눈으로 읽음, 그림 3에는 0 근처의 작은 +가 몇 개 있다); S10 "歩行時に発生する帯電圧は、敷物と履物の種類に強く依存する"; S13 "The largest human body voltage is − 78 V"; S13 "The largest human body voltage is 48 V"; S21 "the polarity of the waveform will depend on the specific materials present in a given shoe-to-surface interaction" | 표의 부호가 모두 -, 신발과 양말·맨발은 10배 넘게 차이 |
| C7 | 걸을 때마다 신발 바닥과 바닥이 닿았다 떨어지면서 전하가 나뉜다. 새는 것보다 빨리 생기면 몸에 쌓이고, 걸음이 이어지면 전압이 오르다가 일정한 값에서 멈춘다. | S7 "Static electric charges are separated whenever two materials make and break contact. This occurs with regularity between the shoe sole and floor material in walking action"; S7 "Charge builds up if the charge is generated faster than it can dissipate"; S10 "帯電量＝電荷の発生量－漏えい量"; S12 "The saturation potential" | 원리 |
| C8 | 똑같이 카펫을 걸어도 습도 20%에서는 몸이 약 9–12 kV까지 올랐고, 50%에서는 1 kV 안팎이나 그 아래였다. 1 kV면 대개 느끼지 못한다(C13). | S10 그림 2(눈으로 읽음, 보통 카펫: 고무창 9.3 → 4.1 → 1.7 → 0.6 kV, 습도 20 → 30 → 40 → 50%); S10 "相対湿度が下がるにつれ、帯電圧が指数関数的に大きくなり、20 ％RH では 10 kV以上の帯電圧が生じている場合もあります" | 20%와 50%의 차이가 신발 세 종류 모두 8배 넘음 |
| C9 | 습하면 물건 표면에 얇은 물막이 생기고 전하가 그 길로 샌다. 신발의 표면 저항은 습도 20%에서 91%로 가며 약 23분의 1이 됐는데, 속(체적) 저항은 약 3.5분의 1에 그쳤다. | S8 "Water vapour in the air tends to form a thin layer on material surfaces"; S8 "The water layer conducts electricity, increasing charge dissipation and reducing charge build up on insulators"; S9 "靴の表面に水分が付着したため，その表面抵抗が減少し，それによって全体の抵抗も減少した"; S9 11쪽(눈으로 읽음): 표면 1.5×10¹⁰ → 6.5×10⁸ Ω, 체적 2.5×10⁹ → 7.1×10⁸ Ω. 공기 쪽 반대 자료: S18 "demonstrated that the electric conductivity of air increases exponentially with humidity" | 15,000 ÷ 650 ≈ 23, 2,500 ÷ 710 ≈ 3.5 |
| C10 | 겨울에는 차고 건조한 바깥 공기가 들어와 데워지면서 실내가 아주 건조해진다. 0 °C, 습도 60%인 공기를 22 °C로 데우기만 하면 습도는 약 14%가 된다. | S7 "cold and dry external air is warmed and brought into the building leading to very dry internal atmospheric conditions"; S6 "Heating warms the air and reduces its humidity"; S10 "静電気によるトラブルは夏場より湿度の低下する冬場に多く発生する傾向があります"; S22 (Buck 식) | 수증기량이 그대로일 때 ≈ 14% (바깥이 -5 ~ 5 °C면 약 10–20%) |
| C11 | 불꽃은 손끝이 금속에 닿기 직전, 아주 가까워졌을 때 튄다. 3 kV면 틈은 약 1 mm나 그보다 좁다. | S15 "when we come sufficiently close to a grounded object, the stored charge is suddenly discharged at some discrete body location through a spark that may be felt, seen, and heard"; S6 "the electrostatic discharge and shock occurs as their hand approaches the metal door"; S18 "field needs to be at least 24.4 kV/cm for standard atmospheric conditions"; S17 "The largest gap was 1.2 mm for the 6-kV case" | 3 kV ÷ 2.44 kV/mm ≈ 1.2 mm, S17의 비율(5 kV/mm)이면 0.6 mm |
| C12 | 쌓인 전하가 한꺼번에 빠져나간다. 순간 전류는 보통 1 A가 넘지만 백만분의 1초 단위로 끝난다. | S15 "The peak current of a carpet spark can be very large -typically over an ampere"; S15 "the event is very brief, in the microsecond range" | 3 kV, 100 pF면 0.3 µC |
| C13 | 몸이 약 2–3 kV는 돼야 찌릿함을 느낀다. 사람마다 다르다. 1 kV면 대개 못 느끼고, 3 kV면 바늘에 찔린 듯 따끔하다. | S5 "바늘로찔린듯한느낌으로,조금따끔함을느낌"(3.0 kV); S5 "전혀느끼지못함"(1.0 kV); S16 "Most volunteers perceived discharges at ±2000 V"; S6 "For most people, the threshold for feeling shocks is in the range 2,000-4,000V"; S17 "Persons typically do not feel sparks due to voltages less than 3 kV" | ½ × 100 pF × (3 kV)² = 0.45 mJ (S5는 약 0.5 mJ) |
| C14 | 열쇠 같은 금속을 손에 쥐고 먼저 대면 불꽃이 손끝 대신 열쇠에서 튀고, 거의 아프지 않다. | S6 "If you have your keys in your hand - let the spark discharge through the keys not to your fingers, and you won't feel anything!"; S6 "holding a key and touching some metal rack with it, to discharge the static electricity painlessly before you touch things by hand"; S20 "You can use a key or a coin to touch a metal object" | 전문가 조언 2건. 열쇠와 손끝을 비교한 실험은 못 찾음 |
| C15 | 열쇠가 덜 아픈 이유: 같은 전하가 손끝 한 점이 아니라 열쇠를 쥔 넓은 살갗으로 나뉘어 지나간다. 살갗에 닿는 금속이 넓을수록 더 센 전기라야 느껴진다. | S20 "The key serves as an intermediary conductor, reducing the intensity of the discharge by spreading the charge over a larger area"; S15 "a large electrode results in an elevated threshold relative to a small electrode because of current density effects"; S15 "as the one-sixth power on the fingertip" | 손끝에서 면적 100배면 문턱 약 2.2배 |
| C16 | 손으로 바로 댈 거라면 머뭇거리지 말고 꾹 대는 편이 덜 거슬린다. 세게 두드릴 때 느끼기 시작하는 전압은 아주 살짝 댈 때의 약 2배였다. | S15 "a carpet spark is less bothersome if the discharge is accompanied by a firm touch of the grounded object, rather than a tentative one"; S15 "The threshold voltage at the highest tap force, 50 dB, is"; S15 "approximately double the voltage at the minimum tap force" | 사람 실험(4명) |
| C17 | 그 밖의 방법. 근거 있음: 차에서 내릴 때 문틀 금속을 잡은 채로 내리기, 나무나 콘크리트처럼 전기가 천천히 통하는 것을 먼저 만지기, 습도 40–50%로 올리기. 근거 약함: 손바닥으로 넓게 대기. | S6 "HOLD the metal door frame before you get out"; S6 "If the wall or door is made of wood, concrete or some other material that has low or intermediate conductivity, any static charge on your body escapes slowly and usually does not cause a shock"; S6 "raising the air humidity to 40-50% rh"; 손바닥: S15 "the electrode size and shape has almost no effect on sensitivity in the tapping procedure", S15 그림 9(눈으로 읽음): 엄지 밑 손바닥의 문턱이 손끝과 거의 같음 | 출처 |
| C18 | 금속을 자주 만져 조금씩 빼면 덜 아프다. 손가락의 느낌은 전압보다 훨씬 가파르게 커진다. | S20 "Discharge yourself often by touching metal objects to avoid a big, painful shock"; S15 "the data for perceived magnitude grows at about the 2.5 power of stimulus magnitude for stimulation of the finger" | 전압이 절반이면 느낌은 약 6분의 1 |
| C19 | 이런 찌릿함은 대개 위험하지 않다. 다만 기름이나 가스 근처의 불꽃은 불을 낼 수 있다. | S6 "Static shocks can be a nuisance - but are not generally a health risk"; S5 "전격현상은순간적인것이므로사람의목숨에영향을미칠정도는아니지만"; S6 "There may be a fire or explosion risk" | 출처 |

## Easy to misstate

- "문지르는 건 닿는 곳을 늘릴 **뿐**" ✗ → "문지르면 더 많이 생기지만, 닿았다 떨어지기만 해도
  생겨요" ✓ (C3).
- "정전기는 마찰과 상관없다" ✗. 문지르면 실제로 더 많이 생긴다. 고칠 오해는 "문질러야**만**
  생긴다"이다.
- "닿기만 하면 생긴다" ✗ → "닿았다 **떨어지면**" ✓. 붙어 있는 동안은 +와 -가 맞붙어 있어서
  바깥으로 드러나지 않는다. 떨어져야 양쪽에 남는다(C2).
- "전자가 넘어간다" ✗ (절연체에서) → "전하가 넘어간다" ✓. 금속끼리만 전자라고 해도 된다(C5).
- "전하가 **생긴다**"는 무에서 만들어진다는 뜻으로 들릴 수 있다. +와 -는 원래 같은 양이 있었고
  나뉘는 것이다. "정전기가 생긴다"는 괜찮다.
- "왜 생기는지 과학자도 모른다" ✗ → "무엇이 넘어가는지는 재료마다 다르고 아직 연구 중" ✓.
- "어떤 물체든 닿았다 떨어지면 찌릿한다" ✗. 전기가 잘 통하는 것끼리는 금방 새거나 되돌아가서
  눈에 띄지 않는다(S6).
- "걸으면 몸이 -가 된다" ✗ (일반화) → 그림에만 -를 쓰고, 말은 "몸에 전하가 쌓여요" ✓. 측정은
  신발과 카펫의 짝에서다(C6). DGIST 보도자료(S14)는 사람이 +가 된다고 하니, 댓글에서 물으면
  "신발과 바닥에 따라 달라요"라고 답한다.
- 그림에서 -는 먼저 **신발 바닥**에 생기고, 그 때문에 몸 전체의 전압이 달라진다(S6 "The charge
  on the shoes soles induces static electrical charge on your body"). 몸에 -를 쌓는 그림은 신발까지
  합친 사람을 나타낸 단순화로는 맞다.
- "습한 공기가 전기를 잘 통해서 샌다" ✗ → "습하면 표면에 얇은 물막이 생겨 그 길로 새요" ✓ (C9).
  반대로 "공기로는 전혀 안 샌다"도 ✗ (S18).
- "건조하면 정전기가 더 많이 **만들어진다**" ✗ → "건조하면 **안 새고 남는다**" ✓. S3의 실험은
  오히려 표면의 물이 전하를 옮기는 데 한몫한다고 본다.
- "겨울에만 생긴다" ✗ → "겨울에 잘 쌓인다" ✓. 여름에도 에어컨을 켠 건조한 방에서는 생긴다(S6).
- "습도 50%면 정전기가 없다" ✗ → "1 kV 안팎이라 대개 못 느낀다" ✓ (C8). 한 연구소의 카펫 측정이다.
- "1 kV면 **절대** 못 느낀다" ✗ → "대개 못 느낀다" ✓. 실험실에서 손끝으로 살짝 대게 하면 1 kV
  안팎에서도 느꼈다(S15 그림 7, 200 pF, 한 사람, 눈으로 읽음).
- "공기는 1 mm마다 3 kV를 버틴다"로 틈을 정확히 계산하지 않는다. 좁은 틈은 더 버틴다. "약 1 mm"도
  말하지 말고 "닿기 직전"으로 충분하다(C11).
- "몇만 볼트가 흐른다" ✗. 전압은 흐르지 않는다. "몇천 볼트까지 올라가요" ✓. 흔히 도는 35,000 V는
  습도 10–20%의 대표값 표에서 온 숫자(S11)라 쓰지 않는다.
- "열쇠를 쓰면 전기가 덜 흐른다", "열쇠가 전기를 흡수한다" ✗ → "같은 전기가 넓게 나뉘어
  들어온다" ✓ (C15). 불꽃도 그대로 튄다. 튀는 자리가 손끝에서 열쇠로 바뀐다.
- 열쇠는 **꼭 쥐고** 댄다. 손가락 끝으로 살짝 걸치면 넓게 나뉘지 않는다(C15에서 나온 추론).
  콘센트에는 대지 않고, 주유할 때 쓰는 방법으로도 소개하지 않는다(C19).
- "가죽 구두를 신으면 괜찮다" ✗. S6은 권하지만 S10의 카펫 측정에서는 가죽창이 고무창보다 전압이
  더 높았다. 신발 조언은 하지 않는다.
- "손을 적시면 안 튄다"는 받쳐 주는 출처를 찾지 못했다.
- PDMS 실험(C4)을 모든 재료로 넓히지 않는다. 2026년 산화물 실험에서는 다른 원인(탄소 오염)이
  부호를 정했다(C5).
