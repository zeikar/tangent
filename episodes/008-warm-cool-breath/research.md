# 리서치 · 008 하— 불면 따뜻한데, 후— 불면 왜 시원할까?

대본에는 아래 표에 있는 주장만 쓴다. 계산이 들어간 주장은 `verify.py`로 다시 확인할 수 있다
(`python3 verify.py`, 전부 통과, 1초 안). 숨과 손바닥의 온도, 부는 속도, 데운 공기 줄기의 온도
곡선은 출처가 잰 값이고, 입술 틈과 손까지의 거리는 우리가 정한 가정이라 범위로 확인했다.
인용문은 원문을 내려받아 코드로 대조했다(공백과 줄 끝 하이픈 무시, 유니코드 NFKC 정리). S1은
스캔본이라 그림의 값과 실험 조건을 쪽 그림에서 눈으로 읽었다.

토픽이 요청한 판정을 먼저 적는다.

- **토픽은 선다. 다만 "방 공기 때문"만으로는 반쪽이다(C6).** "후"가 시원한 건 **섞여 든 방 공기가
  바람이 되어** 손의 열을 가져가기 때문이다. 어림해 보면 둘 중 하나만으로는 시원해지지 않는다.
  - 바람만 있고 안 섞였다면(체온에 가까운 숨이 그대로 빠르게 닿으면) 손은 가만히 있을 때보다
    열을 덜 잃는다. 따뜻하다.
  - 섞이기만 하고 바람이 없다면 역시 가만히 있을 때보다 열을 덜 잃는다. 시원할 이유가 없다.
  - "하"와 "후"의 차이를 둘로 나누면 섞임이 약 60%, 바람이 약 40%다. 바람 몫은 무시할 수 없다.
    가정을 바꿔도 섞임이 절반 아래로 내려가지는 않지만(53–99%), 이 비율은 우리 계산이지 측정이
    아니다. 화면과 말에 쓰지 않는다.
- **정직한 한 문장:** "손에 닿는 건 대부분 방 공기예요. 그 바람이 손의 열을 가져가서 시원한
  거예요." 짧게는 "방 공기가 바람이 돼서 닿는 거예요." 섞임을 주인공으로 두고 바람을 한 마디
  붙이면 된다.
- **"가늘고 빨라서 섞인다"는 "가늘어서 섞인다"로 고친다(C4).** 어느 거리에서 얼마나 섞였는지는
  입술 틈의 몇 배만큼 갔느냐로 정해지고, 난류 줄기라면 속도와는 거의 상관없다. 빠르기는 바람의
  몫이다. **가늘어서 섞이고, 빨라서 시원하다.**
- **숨은 둘 다 따뜻하다(C1, C2).** 입술에서 잰 온도는 가장 세게 불 때와 끝에 약해질 때가 1 °C
  안에서 같다. "하"와 "후"의 입 모양을 나란히 잰 논문은 못 찾았으니 "똑같이"보다 "둘 다 따뜻해요",
  "거의 같아요"가 안전하다.
- **"약 80%"는 줄기 전체의 평균이고, 줄기 한가운데는 약 70%다(C3).** 입술 틈 1 cm, 거리 15 cm일
  때다. **"대부분"은 틈 1 cm 이하, 거리 10 cm 이상이면 맞다.** 숫자 대신 "대부분"을 쓴다.
- **해 보기는 맞다(C7).** 입술에서 **1 cm쯤**이면 아직 방 공기가 못 섞였다. 입술에 붙여 막으면
  안 되고, 손이 젖었거나 땀이 났으면 시원할 수 있다.
- **팽창 설명은 틀렸다(C9).** 보통 부는 속도로는 0.07 °C, 1기압의 1%로 세게 불어도 0.9 °C쯤이다.
  섞여서 내려가는 온도는 6.6 °C다. 팽창 때문이라면 입술에 가까울수록 차가워야 하는데 반대다.
  시드니 대학 튜토리얼이 실제로 팽창으로 설명하는 것은 웹 아카이브 사본으로 확인했다(S17).

## Sources

접속일은 모두 2026-12-27.

**섞이는 공기 줄기**

- **[S1]** S. Corrsin (Caltech), "Investigation of Flow in an Axially Symmetrical Heated Jet of
  Air", NACA ACR 3L23, 1943년 12월. **방보다 10 °C쯤 데운 공기를 지름 1인치 구멍에서 10 m/s로
  내보내며 거리마다 온도와 속도를 쟀다.** 온도 차와 속도가 "후"와 거의 같다. 그림 17과 13, 15쪽을
  눈으로 읽었다(값의 오차 약 ±0.02). <https://ntrs.nasa.gov/api/citations/19930090930/downloads/19930090930.pdf>
- **[S2]** B. Cushman-Roisin (Dartmouth), *Environmental Fluid Mechanics* 9장 "Turbulent Jets",
  저자 홈페이지의 원고, 날짜 없음. <https://cushman.host.dartmouth.edu/books/EFM/chap9.pdf>
- **[S3]** F. P. Ricou, D. B. Spalding, "Measurements of entrainment by axisymmetrical turbulent
  jets", *J. Fluid Mech.* 11(1), 21–32 (1961). 공기를 끌어들이는 양을 처음 직접 잰 고전. **초록만
  읽었다.** 계수 0.32는 S4가 옮긴 값이다. <https://doi.org/10.1017/S0022112061000834>
- **[S4]** S. H. Hassan, T. Guo, P. P. Vlachos, "Flow field evolution and entrainment in a free
  surface plunging jet", arXiv:1903.01906 (2019; *Phys. Rev. Fluids* 4, 104603). 서론의 정리만
  쓴다. <https://arxiv.org/pdf/1903.01906>
- **[S5]** M. Abkarian 외, "Speech can produce jet-like transport relevant to asymptomatic
  spreading of virus", arXiv:2006.10671 (2020; *PNAS* 117, 25237). **사람의 숨과 입김을 안개와
  레이저로 찍어** 원뿔꼴 줄기를 보였다. <https://arxiv.org/pdf/2006.10671>

**숨과 손**

- **[S6]** P. H. Geoghegan 외, "Experimental measurement of breath exit velocity and expirated
  bloodstain patterns produced under different exhalation mechanisms", *Int. J. Legal Med.* 131,
  1193–1201 (2017). 31명이 불 때의 최고 속도를 입술 25 mm 앞에서 쟀고, 그 평균이 12 m/s다. PubMed 초록만 읽었다.
  <https://pubmed.ncbi.nlm.nih.gov/28154922/>
- **[S7]** I. Madan, P. Bright, M. R. Miller, "Expired air temperature at the mouth during a
  maximal forced expiratory manoeuvre", *Eur. Respir. J.* 6(10), 1556–1562 (1993). 가는 열전대를
  입술 위치에 두고 쟀다. 본문은 403이라 PubMed 초록만 읽었다.
  <https://pubmed.ncbi.nlm.nih.gov/8112450/>
- **[S8]** Lee 외, 교신저자 Jin Ho Chung(서울대병원 피부과), "Regional Variation of Human Skin Surface
  Temperature", *Annals of Dermatology* 31(3), 349–352 (2019). 24.4 °C 방에서 30명을 쟀다. PMC
  전문. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7992731/>
- **[S9]** M. Zhang, "Computational modeling and simulation of hand-specific heat transfer and
  thermoregulation during cold stress", 박사 논문, Iowa State University (2021), 3장. 바람 속 손의
  열전달을 계산하고 풍동의 손 모형으로 확인했다(0.05–2 m/s).
  <https://dr.lib.iastate.edu/server/api/core/bitstreams/69d9699e-2f7c-48b6-8c2d-d217d6ace6f6/content>
- **[S10]** D. Filingeri, G. Havenith, "Human skin wetness perception: psychophysical and
  neurophysiological bases", *Temperature* 2 (2015), doi 10.1080/23328940.2015.1008878. 마른
  피부에서도 조금씩 증발하는 정도(0.06). <https://pmc.ncbi.nlm.nih.gov/articles/PMC4843859/>
- **[S11]** R. J. de Dear, E. Arens, H. Zhang 외, "Convective and radiative heat transfer
  coefficients for individual human body segments" (1996-11-27). 열전달과 증발을 잇는 비 16.5.
  <https://escholarship.org/content/qt9hn3s947/qt9hn3s947.pdf>
- **[S15]** H. T. Miyazaki 외(일본 NIMS), "Gas temperature measurement based on contrast reversal
  in mid-infrared CO2 images", arXiv:2603.12640 (2026). 조용히 쉬는 한 사람의 숨을 적외선으로
  쟀다. <https://arxiv.org/pdf/2603.12640>

**이 질문을 직접 다룬 설명 (2차)**

- **[S12]** The Naked Scientists, "Why is your breath sometimes warm and sometimes cold",
  2010-09-12. <https://www.thenakedscientists.com/get-naked/experiments/why-your-breath-sometimes-warm-and-sometimes-cold>
- **[S13]** R. Krampf, "Breathing Hot and Cold", The Happy Scientist, 날짜 없음(저작권 표기 2019).
  빨대, 종이 대롱, 거울로 해 본 기록.
  <https://thehappyscientist.com/content/breathing-hot-and-cold>
- **[S14]** J. H. Lienhard (휴스턴대 공대), "Blow Hot; Blow Cold", *The Engines of Our
  Ingenuity* 1796화, 날짜 없음. <https://engines.egr.uh.edu/episode/1796>
- **[S16]** J. Wolfe (UNSW 물리), "Air speed and blowing pressure in woodwind and brass
  instruments", 날짜 없음. 부는 압력과 속도의 관계.
  <https://newt.phys.unsw.edu.au/jw/air-speed.html>
- **[S17]** 시드니 대학 물리 튜토리얼, "Blowing", 날짜 없음. **팽창 때문이라는 설명이 실린 곳.**
  원래 주소는 열리지 않아 웹 아카이브 사본을 읽었다.
  <https://web.archive.org/web/2015id_/http://www.physics.usyd.edu.au/super/physics_tut/activities/Thermal_Physics/Blowing.pdf>

열지 못했거나 출처로 치지 않은 것. S6의 본문(403, 503), 내쉬는 숨의 습도를 잰 군 보고서
(DTIC, 내려받기 차단), BBC Science Focus의 글(404)은 읽지 못했다. Straight Dope 게시판에는 입술
모양과 상관없이 입에서 나온 공기의 온도가 0.1 °C 안에서 같았고 "후"는 손에서 방보다 1 °C 높았다는
개인 실험이 옮겨져 있는데, 원글과 장치를 확인할 수 없어 주장에 쓰지 않는다. Kaiho 블로그는 같은
결론이지만 AI의 도움을 받아 썼다고 스스로 밝혀 출처에서 뺐다.

## Claims

"방"은 특별한 말이 없으면 S8의 24.4 °C, 습도 46%다. "후"는 입술 틈 1 cm에 12 m/s, "하"는 입 지름
3.5 cm에 1 m/s, 손까지 15 cm로 놓았다. 12 m/s 말고는 우리 가정이다.

| ID | 주장 | 인용 | 검증 |
| -- | ---- | ---- | ---- |
| C1 | 입에서 나오는 숨은 따뜻하다. 입술에서 재면 34 °C 안팎이고, 손바닥 온도(24.4 °C 방에서 평균 33.8 °C)와 거의 같다. | S7 "the mean temperature was 33.6 degrees C at peak expiratory flow (PEF), and 34.4 degrees C at 75% forced vital capacity (FVC), but fell to 33.4 degrees C at FVC"; S8 "Palm 33.8±1.3"; S15 "33.7°C for the mouth" | 측정값. S7에서 사람마다 최대 3 °C까지 다르다 |
| C2 | "하"든 "후"든 나오는 숨은 둘 다 따뜻하다. 온도도 거의 같다. | S7 "The thermocouple was placed in the mouthpiece, so that it was at the level of the lips during a blow"; S12 "If you feel the air coming out of your pursed lips very close to your mouth it hasn't had time to entrain cold air, so it still feels warm" | S7에서 가장 셀 때(33.6)와 끝(33.4), 중간(34.4)이 1.0 °C 안. 조용한 숨(S15)도 33.7. 입 모양을 바꿔 비교한 논문은 없다 |
| C3 | "후" 하고 불면 손에 닿을 때는 대부분 방 공기다. (입술 틈 1 cm 이하, 손까지 10 cm 이상일 때) | S1 그림 17(눈으로 읽음): 구멍 지름의 7.5, 10, 15배 거리에서 온도 차가 0.52, 0.43, 0.31로 준다; S2 "the concentration of the contaminant diminishes with distance from the discharge location"; S4 "an average value of CE = 0.32"; S12 "most of what reaches your hand is colder room air" | 틈 1 cm, 15 cm: 줄기 한가운데 방 공기 69%(S1의 측정), 71%(S2의 식), 줄기 전체 평균 79%(0.32 × 15). 한가운데도 절반을 넘는 거리는 틈의 약 8배(0.5 cm → 4 cm, 1 cm → 8 cm, 1.5 cm → 12 cm). 틈 1 cm, 10 cm면 57%. 틈이 1.5 cm면 10 cm에서 절반이 안 된다 |
| C4 | 빠르게 나온 공기 줄기는 주변 공기를 끌어들이며 섞이고, 원뿔꼴로 넓어진다. **줄기가 가늘수록 같은 거리에서 더 많이 섞인다.** 속도는 이 비율을 거의 바꾸지 않는다. | S5 "there is entrainment of the surrounding air into the jet"; S5 "a jet-like, conical structure is visible for the two different situations"; S2 "This universal angle is 11.8◦"; S2 "and of other circumstances (such as diameter of outlet and discharge speed)"; S13 "Slow or fast, with your lips pursed, it feels cool and with an open mouth it feels warm" | S2 식 9.8에는 지름과 거리만 있고 속도가 없다. 같은 0.9 L/s를 내쉬면 틈 1 cm는 12 m/s, 입 지름 3.5 cm는 1.0 m/s로 12배 차이. 난류 조건: "후"의 레이놀즈 수 약 8,000, S1의 줄기 약 17,000 |
| C5 | "하"는 입을 크게 벌려 줄기가 넓으니, 같은 거리에서 덜 섞인 채 따뜻하게 닿는다. | S12 "the air which reaches your hand will still be dominated by the warm air from your mouth"; S5 "typical air flow speeds are u≈ 0.5 − 2 m/s" | 입 지름 3.5 cm: 10 cm에서 숨이 94%, 15 cm에서 79%. 같은 거리의 "후"는 43%, 31%. S1의 곡선을 느린 "하"(레이놀즈 수 약 2,300)에 쓴 어림이다 |
| C6 | "후"가 시원한 건 **섞여 든 방 공기**가 **바람이 되어** 손의 열을 가져가기 때문이다. 손에서 마르는 물기도 조금 돕는다. 섞임과 바람은 둘 다 있어야 한다. | S12 "Although this air is slightly warmer than the air in the room it moving so it is much better at removing heat from your hand both by conduction and evaporation so it feels cold"; S14 "A huge amount of room air (or water in the case of a water jet) is entrained into the jet. That is the primary reason one can "blow cold.""; S9 "the convective heat transfer coefficient of the whole hand increased from about 4.30 to 26.49"; S11 "approximately equal to 16.5 K/kPa"; S10 "0.06 representing the minimal value due to insensible perspiration through the skin" | 손바닥이 잃는 열의 어림(W/m²): 가만히 81, "후" 315, "하" 52, 바람만(안 섞임) 9, 섞임만(바람 없음) 57. "하"→"후" 차이 중 섞임 62%, 바람 38%. 방 18–26 °C, 틈 0.5–1 cm, 6–20 m/s, 거리 10–15 cm에서 순서는 늘 같고 섞임은 53–99%. S9의 식(2 m/s까지)을 더 빠른 바람에 늘려 쓴 계산이다 |
| C7 | 손바닥을 입술에서 1 cm쯤까지 바짝 대고 "후" 하면 따뜻하다. 방 공기가 섞일 틈이 없어서다. | S13 "If you hold your hand about half an inch from your lips, it feels warm even with pursed lips"; S12 "If you feel the air coming out of your pursed lips very close to your mouth it hasn't had time to entrain cold air, so it still feels warm"; S1 "the initial drop-off occurs much sooner for the temperature than for the velocity" | S1에서 한가운데 온도는 구멍 지름의 2.5배까지 그대로다. 틈 0.5 cm면 1.25 cm, 1 cm면 2.5 cm. 마른 손바닥은 잃는 열이 가만히 있을 때의 81에서 14 W/m²로 준다. 25 °C로 식은 손은 오히려 열을 받는다 |
| C8 | (설명란용) 손이 찰 때 "하"가 더 따뜻한 데는 숨의 습기도 한몫한다. 찬 손에 물기가 맺히며 열을 내놓는다. 거울에 김이 서리는 것과 같다. | S13 "For the tries that made your hand feel warm, your breath fogs the mirror"; S13 "As moisture condenses, it gives up heat" | 34 °C 숨의 습도를 80–100%로 놓으면(가정) 29 °C보다 찬 피부에는 맺힌다. 습도 80%면 33.8 °C 손바닥에는 맺히지 않는다. 그러니 주된 이유로 쓰지 않는다 |
| C9 | "숨이 입술을 나오며 팽창해서 식는다"는 설명은 틀렸다. 그 효과는 보통 0.1 °C도 안 된다. | S17 "As the air comes out of your mouth its volumes can expand as the pressure around it drops"; S6 "mean values of 12 m/s (blowing)"; S16 "A pressure difference of one kilopascal (1 kPa) produces roughly 40 metres per second"; S14 "The slight pressure difference can change the air temperature by only a few degrees" | 12 m/s면 0.07 °C, 40 m/s면 0.8 °C, 압력이 1기압의 1%면 0.9 °C. 1 °C가 되려면 약 45 m/s. S6의 최고 기록 64 m/s라도 2 °C. 섞여서 내려가는 온도는 6.6 °C. 게다가 손에 부딪혀 멈추면 대부분 되돌아온다 |
| C10 | 방이 피부나 숨보다 시원할 때의 얘기다. 방이 34 °C를 넘으면 섞여도 식지 않아서 "후"가 시원할 이유는 땀이 마르는 것뿐이다. | S7 (C1의 온도) | 방 34 °C, 36 °C를 넣으면 손에 닿는 공기가 숨과 같거나 더 뜨겁고, 증발을 뺀 열은 손에서 빠져나가지 않는다 |
| C11 | 손에 닿는 "후"는 방 공기보다 차갑지 않다. 방 공기보다 조금 따뜻한데도 바람이라서 시원하게 느껴진다. | S12 "Although this air is slightly warmer than the air in the room" | 24.4 °C 방이면 손에 닿는 "후"는 약 27.4 °C, "하"는 약 32.0 °C, 손바닥은 33.8 °C. 같은 세기의 방 공기 바람(선풍기)이 "후"보다 더 식힌다(452 대 315 W/m²) |
| C12 | "하"도 손을 멀리 떼면 시원해진다. | S12 "if you feel the air from an open mouth a long way away it will have entrained enough air to feel cold"; S13 "the air from an open mouth should feel cool if it is far enough away" | 입 지름 3.5 cm면 약 28 cm부터 한가운데도 방 공기가 절반을 넘는다 |

## Easy to misstate

**섞임과 바람**

- "후가 시원한 건 방 공기**이기 때문**"에서 끝내면 ✗ → "방 공기가 섞여 **바람으로** 닿아서" ✓
  (C6). 가만히 있는 방 공기는 시원하지 않은데 왜 "후"는 시원하냐는 댓글에 답이 돼야 한다.
- "바람 때문이고 숨의 온도와는 상관없다" ✗. 안 섞인 숨은 아무리 빨라도 마른 손을 식히지 못한다.
  해 보기(C7)가 그 증거다. 바람은 그대로 센데 따뜻하다.
- "**빨라서** 방 공기가 더 섞인다" ✗ → "**가늘어서** 금방 섞인다" ✓ (C4). S12는 빠를수록 더
  끌어들인다고 쓰지만, 초당 끌어들이는 양이 느는 만큼 나온 숨도 늘어서 비율은 그대로다.
- "섞임이 60%", "바람이 40%" ✗. 우리 가정에서 나온 어림이다. 말하지 않는다.
- "손에 닿는 건 **전부** 방 공기다" ✗ → "**대부분** 방 공기" ✓ (C3).
- "80%가 방 공기" → 줄기 전체의 평균이다. 손 한가운데는 70%쯤이다. 숫자를 꼭 쓴다면 설명란에 "입술
  틈 1 cm, 손까지 15 cm면 70–80%쯤(어림)".
- "입에서 나간 숨이 **방 공기로 바뀐다**" ✗. 숨은 그대로 있고 방 공기가 더해져 묽어진다.
- 줄기 속에 숨이 진공처럼 방 공기를 "빨아들인다"보다 "끌고 간다", "끌어들인다"가 낫다.

**온도**

- "후는 **차가운 숨**이다" ✗ → "나올 땐 따뜻한데 가는 길에 방 공기가 섞인다" ✓.
- "하와 후는 온도가 **똑같다**" △ → "**둘 다** 따뜻하다", "거의 같다" ✓ (C2). 나란히 잰 논문이 없다.
- "숨은 체온이랑 같다", "36.5도" ✗ → 입술에서 34 °C 안팎이다 (C1). S15의 36.5 °C는 최고점을 추정한
  값이다.
- "후가 방 공기보다 **차갑다**" ✗ (C11). 그림에서 손에 닿는 "후"를 방의 파랑보다 더 파랗게 칠하지
  않는다. 방의 파랑에 주황이 조금 남은 색이 맞다.
- "압축됐다 팽창해서 차갑다" ✗ (C9). "절대 1 °C도 안 된다"도 ✗. 아주 세게 불면 넘는다. "보통 0.1도도
  안 돼요"가 맞다. 반박은 숫자보다 "그렇다면 입술에 가까울수록 차가워야 하는데, 거긴 따뜻하죠"가 쉽다.
- "하는 습기 때문에 따뜻하다" ✗ (주된 이유로). 찬 손에서만 거드는 정도다 (C8).
- 여름의 더운 방이나 한낮의 바깥에서는 차이가 작아진다. "방 공기가 손보다 시원하니까"를 한 번은
  말하거나 그림에서 보인다 (C10).

**해 보기**

- "입술에 **붙이고**" ✗ → "입술에 **거의 닿게**", "입술 **바로 앞**에서" ✓. 손으로 막으면 바람이
  안 나온다. 1 cm쯤이 좋고, 2–3 cm만 돼도 입술을 많이 오므리면 벌써 섞인다 (C7).
- 실패하는 경우: 손이 젖었거나 땀이 났을 때. 물이 마르며 식히는 몫이 커져서 바짝 대도 시원할 수
  있다(계산: 습도 80% 숨, 반쯤 젖은 손이면 가만히 있을 때의 253에서 435 W/m²로 는다). 입술을 아주
  조금만 연 경우와 손가락 끝처럼 줄기 가장자리에 댄 경우도 그렇다.
- "**뜨겁다**" ✗. 숨과 손바닥은 거의 같은 온도라 "따뜻하다"까지다. 손이 찰수록 뚜렷하다.
- "하"는 **입을 크게** 벌려야 한다. 입을 조금만 열고 조용히 쉰 숨은 1–2 cm 앞에서 벌써 식었다(S15
  "exhaled bright air from the mouth changes to dark just 10–20 mm beyond the mouth").
- 비교할 때 두 번의 손 거리를 같게 한다. 거리가 다르면 같은 "하"도 시원해진다 (C12).

**그림**

- 줄기는 원뿔로 넓어진다. 가운데 주황이 입술 틈의 두세 배 거리까지 남고, 그 뒤로 옅어진다 (C7).
  양옆 전체에서 방 공기가 들어온다. 입 뒤나 손 쪽에서 오는 게 아니다.
- 넓어지는 각은 S2가 한쪽 약 12°, S5의 사람 입김이 양쪽 합쳐 약 20°다. 부채처럼 활짝 펴지 않는다.
- "하"의 덩어리도 가장자리는 섞인다. 끝까지 한 색이면 과장이지만, 손이 가까우면 거의 주황이 맞다
  (10 cm에서 94%).
