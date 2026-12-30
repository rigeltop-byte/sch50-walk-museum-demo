/* 「캠퍼스의 시간」 건물 이야기. 기준은 _제작/건물이야기_기준서.md, 사람이 읽는 원고는 _제작/건물이야기_원고.md(tools/story_doc.js로 다시 만든다).
   열쇠는 campus-data.js의 건물 code, 시설은 pois의 이름. 날짜는 y·m(·d)에만 두고 문장 t에는 넣지 않는다. lab은 연도 대신 보일 글자.
   check는 화면에 그대로 내지 않는 메모. 아래는 JSON과 같은 꼴로 둔다(도구가 읽는다). */
window.SCH_CAMPUS_STORY = {
 "A01": {
  "one": "SW중심대학사업단과 평생교육원 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2
  ],
  "steps": [
   {
    "y": 1991,
    "m": 2,
    "t": "건축물대장의 사용승인일은 1991년 2월 28일입니다.",
    "src": [
     3
    ]
   },
   {
    "y": 2026,
    "m": 8,
    "t": "고친 대강당에 현곡대강당이라는 이름을 붙이고 현판 제막식을 열었습니다.",
    "src": [
     4
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "SW중심대학사업단 누리집",
    "url": "https://home.sch.ac.kr/sw/",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "평생교육원 누리집",
    "url": "http://lec.sch.ac.kr",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 4,
    "title": "아산투데이 2026.08.25 기사",
    "url": "http://www.asantoday.com/128584",
    "seen": "2026-12-24"
   }
  ],
  "check": "사용승인일이 일괄 등록일일 수 있음. 옛 이름 인문과학관을 문장으로 밝힌 대학 자료와 이름이 바뀐 때, 이름의 뜻 확인."
 },
 "A02": {
  "one": "대학 중앙도서관입니다. 2~4층에 주제별 자료실, 1층에 북카페가 있습니다.",
  "oneSrc": [
   1
  ],
  "steps": [
   {
    "y": 1993,
    "m": 10,
    "t": "새 도서관 건립위원회 위원을 위촉했습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 1996,
    "m": 8,
    "t": "건물을 준공하고 사용승인을 받았습니다.",
    "src": [
     2,
     3
    ]
   },
   {
    "y": 1997,
    "m": 10,
    "t": "개관식을 열었습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2008,
    "m": 3,
    "t": "리모델링을 마치고 멀티미디어존과 영화관, 북카페를 열었습니다.",
    "src": [
     4
    ]
   },
   {
    "y": 2011,
    "m": 9,
    "t": "3층 일반열람실을 고치고 이용자용 엘리베이터를 설치했습니다.",
    "src": [
     5
    ]
   },
   {
    "y": 2022,
    "m": 4,
    "t": "1층에 아고라 에토스를 열었습니다.",
    "src": [
     6
    ]
   }
  ],
  "name": "도서관 연혁에는 준공한 건물 이름이 향설기념중앙도서관으로 적혀 있습니다. 향설은 설립자 서석조 박사의 호입니다.",
  "nameSrc": [
   2,
   7
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 중앙도서관 「도서관 소개」",
    "url": "https://library.sch.ac.kr/local/html/introduce",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 중앙도서관 「연혁」 1990년대",
    "url": "https://library.sch.ac.kr/local/html/history4",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 4,
    "title": "순천향대 중앙도서관 「연혁」 2006~2010년",
    "url": "https://library.sch.ac.kr/local/html/history2",
    "seen": "2026-12-24"
   },
   {
    "n": 5,
    "title": "순천향대 중앙도서관 「연혁」 2011~2016년",
    "url": "https://library.sch.ac.kr/local/html/history1",
    "seen": "2026-12-24"
   },
   {
    "n": 6,
    "title": "순천향대 중앙도서관 「연혁」 2017년 이후",
    "url": "https://library.sch.ac.kr/local/html/historyNew",
    "seen": "2026-12-24"
   },
   {
    "n": 7,
    "title": "순천향대 누리집 「설립자 소개」",
    "url": "https://home.sch.ac.kr/sch/01/010400.jsp",
    "seen": "2026-12-24"
   }
  ],
  "check": "공식 이름(향설도서관, 향설기념중앙도서관), 연면적(대장 11,745.88㎡, AURUM 1,923㎡), 건축문화대상 등급(수상, 입선, 본상), 설계자 승효상의 근거 주소 확인."
 },
 "HQ": {
  "one": "교무처, 입학처, 기획처, 사무처 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3,
   4
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 누리집 「교무처」",
    "url": "https://home.sch.ac.kr/sch/04/010500.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 누리집 「입학처」",
    "url": "https://home.sch.ac.kr/sch/04/010200.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "순천향대 누리집 「기획처」",
    "url": "https://home.sch.ac.kr/sch/04/010100.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "순천향대 누리집 「사무처」",
    "url": "https://home.sch.ac.kr/sch/04/010300.jsp",
    "seen": "2026-12-24"
   }
  ],
  "check": "사용승인일이 일괄 등록일일 수 있음. 이름 표기(대학본관, 대학본부) 확인. 도서관 연혁의 1991년 8월 대학본부 이전이 이 건물로 옮긴 일인지 확인."
 },
 "C03": {
  "one": "나노화학공학과, 에너지환경공학과, 디스플레이신소재공학과, 정보보호학과 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3,
   4
  ],
  "steps": [
   {
    "y": 1991,
    "m": 2,
    "t": "건축물대장의 사용승인일은 1991년 2월 28일입니다.",
    "src": [
     5
    ]
   },
   {
    "y": 2021,
    "t": "2층에 RGB 캠퍼스허브를 열었습니다.",
    "src": [
     6
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "나노화학공학과 누리집",
    "url": "https://home.sch.ac.kr/nano",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "에너지환경공학과 누리집",
    "url": "https://home.sch.ac.kr/envir",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "디스플레이신소재공학과 누리집",
    "url": "https://home.sch.ac.kr/display",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "정보보호학과 누리집",
    "url": "https://home.sch.ac.kr/security",
    "seen": "2026-12-24"
   },
   {
    "n": 5,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 6,
    "title": "머니투데이(뉴스1) 2021.06.01 기사",
    "url": "https://www.mt.co.kr/policy/2021/06/01/2021060111108267556",
    "seen": "2026-12-24"
   }
  ],
  "check": "사용승인일이 일괄 등록일일 수 있음."
 },
 "C05": {
  "one": "신입생 여학생이 2인실로 지내는 생활관입니다. SRC센터 교육지원팀과 향설교양대학 교학부 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3
  ],
  "steps": [
   {
    "y": 2014,
    "m": 2,
    "t": "공사를 시작했습니다.",
    "src": [
     4
    ]
   },
   {
    "y": 2015,
    "t": "기숙형 학습공동체(SRC) 프로그램 시설을 갖추어 새로 지었습니다.",
    "src": [
     5
    ]
   },
   {
    "y": 2015,
    "m": 5,
    "t": "사용승인을 받았습니다.",
    "src": [
     4
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 SRC센터 「향설생활관」",
    "url": "https://homepage.sch.ac.kr/src/04/02.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 SRC센터 「프로그램실 안내」",
    "url": "https://homepage.sch.ac.kr/src/04/06.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "순천향대 누리집 「향설교양대학」",
    "url": "https://home.sch.ac.kr/sch/03/010100.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 5,
    "title": "순천향대 누리집 「언론속 순천향」 2015.05.15",
    "url": "https://home.sch.ac.kr/sch/01/040100.jsp?mode=view&board_no=20090811164114475356&article_no=20150515095358920677",
    "seen": "2026-12-24"
   }
  ],
  "check": "층수(대장 지상 8층·지하 2층, 보도 10개 층)와 문을 연 날 확인. 신축 보도(2015.05.15)가 사용승인(2015.05.29)보다 앞섬. 2015년 신축 보도는 ‘향설생활관’으로만 적음(1관으로 본 것은 대장 사용승인 2015.05.29에 따름)."
 },
 "C06": {
  "one": "법학과, 경영학과, 사회복지학과, 미디어커뮤니케이션학과 등의 사무실이 있습니다. 1층에 석경홀과 3D극장이 있습니다.",
  "oneSrc": [
   1,
   2,
   3,
   4,
   5
  ],
  "steps": [
   {
    "y": 2009,
    "m": 2,
    "t": "공사를 시작했습니다.",
    "src": [
     6
    ]
   },
   {
    "y": 2011,
    "m": 2,
    "t": "사용승인을 받았습니다.",
    "src": [
     6
    ]
   },
   {
    "y": 2011,
    "t": "법학과가 이 건물로 옮겨 왔습니다.",
    "src": [
     7
    ]
   },
   {
    "y": 2018,
    "m": 11,
    "t": "3층에 플로렌스힐을 열었습니다.",
    "src": [
     8
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "법학과 누리집",
    "url": "https://home.sch.ac.kr/law/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "경영학과 누리집",
    "url": "https://home.sch.ac.kr/mgt/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "사회복지학과 누리집",
    "url": "https://home.sch.ac.kr/welfare/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "미디어커뮤니케이션학과 누리집",
    "url": "https://home.sch.ac.kr/mediacomm/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 5,
    "title": "순천향대 누리집 「공용자원 대관 안내」",
    "url": "https://home.sch.ac.kr/sch/05/050010.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 6,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 7,
    "title": "법학과 누리집 「연혁」",
    "url": "https://home.sch.ac.kr/law/01/03.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 8,
    "title": "순천향대 누리집 「포토갤러리」 2018.11.12",
    "url": "https://home.sch.ac.kr/sch/01/040200.jsp?mode=view&board_no=20090811164302589872&article_no=20181112093100349426",
    "seen": "2026-12-24"
   }
  ],
  "check": "개관식 날짜(화면의 2011.04.01은 충청일보 기사이나 주소를 찾지 못함), 이름의 뜻, 층수(대장 지상 10층·지하 2층, 보도 12층) 확인."
 },
 "C07": {
  "one": "기계공학과와 건축학과의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2
  ],
  "src": [
   {
    "n": 1,
    "title": "기계공학과 누리집",
    "url": "https://home.sch.ac.kr/mech",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "건축학과 누리집",
    "url": "https://home.sch.ac.kr/arch",
    "seen": "2026-12-24"
   }
  ],
  "check": "국제개발협력센터 위치 확인(2019년 대학 신문은 산학협력관 501호, 지금 산학협력단 목록은 앙뜨레프레너관 501호)."
 },
 "C08": {
  "one": "고부가생물소재산업화지원 지역혁신센터와 프로바이오틱스마이크로바이옴융합연구센터가 있습니다.",
  "oneSrc": [
   1
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 산학협력단 「연구센터 목록」",
    "url": "https://sanhak.sch.ac.kr/site/center/index.php",
    "seen": "2026-12-24"
   }
  ],
  "check": "2023년 보도가 지역혁신관(BRIX관)으로 묶어 적음. 선도연구센터 개소식이 어느 건물에서 열렸는지 확인."
 },
 "C09": {
  "one": "국제교육교류처와 산학협력단 연구센터가 있습니다.",
  "oneSrc": [
   1,
   2
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 누리집 「국제교육교류처」",
    "url": "https://home.sch.ac.kr/sch/04/010800.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 산학협력단 「연구센터 상세」",
    "url": "https://sanhak.sch.ac.kr/site/center/index.php?fn=view&no=2020092214402698724",
    "seen": "2026-12-24"
   }
  ],
  "check": "대장 제24동이 이 건물이 맞는지, 이름의 뜻, 지역혁신관(BRIX관) 표기, 주소(대장 22, 대학 22-9) 확인."
 },
 "C10": {
  "one": "디지털애니메이션학과, 공연영상학과, 향설인문학진흥원 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3
  ],
  "steps": [
   {
    "y": 2003,
    "m": 2,
    "t": "사용승인을 받았습니다.",
    "src": [
     4
    ]
   },
   {
    "y": 2018,
    "m": 9,
    "t": "프라임 사업으로 만든 미디어 인사이드의 개소식을 열었습니다.",
    "src": [
     5
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "디지털애니메이션학과 누리집",
    "url": "https://home.sch.ac.kr/animation/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "공연영상학과 누리집",
    "url": "https://home.sch.ac.kr/film/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "순천향대 누리집 「향설인문학진흥원」",
    "url": "https://home.sch.ac.kr/sch/04/031300.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 5,
    "title": "순천향대 누리집 「언론속 순천향」 2018.09.17",
    "url": "https://home.sch.ac.kr/sch/01/040100.jsp?mode=view&board_no=20090811164114475356&article_no=20180917093602299456",
    "seen": "2026-12-24"
   }
  ],
  "check": "옛 이름 21세기 학예관의 근거와 이름의 뜻 확인."
 },
 "C11": {
  "one": "컴퓨터공학과, 정보통신공학과, 전자공학과, 전기공학과 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3,
   4
  ],
  "steps": [
   {
    "y": 2001,
    "m": 6,
    "t": "사용승인을 받았습니다.",
    "src": [
     5
    ]
   },
   {
    "y": 2015,
    "m": 5,
    "t": "증축 사용승인을 받았습니다.",
    "src": [
     5
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "컴퓨터공학과 누리집",
    "url": "https://home.sch.ac.kr/xe/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "정보통신공학과 누리집",
    "url": "https://home.sch.ac.kr/infocom/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "전자공학과 누리집",
    "url": "https://home.sch.ac.kr/electronic/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "전기공학과 누리집",
    "url": "https://home.sch.ac.kr/ecs/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 5,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   }
  ]
 },
 "C12": {
  "one": "5층에 산학협력단, 1층에 신뢰성평가센터가 있습니다.",
  "oneSrc": [
   1,
   2
  ],
  "steps": [
   {
    "y": 2011,
    "m": 2,
    "t": "공사를 시작했습니다.",
    "src": [
     3
    ]
   },
   {
    "y": 2011,
    "m": 9,
    "t": "사용승인을 받았습니다.",
    "src": [
     3
    ]
   },
   {
    "y": 2011,
    "t": "문을 열었습니다.",
    "src": [
     4,
     5
    ]
   },
   {
    "y": 2013,
    "m": 5,
    "t": "증축 사용승인을 받았습니다.",
    "src": [
     3
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 누리집 「산학협력단」",
    "url": "https://home.sch.ac.kr/sch/04/031000.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 산학협력단 「연구센터 목록」",
    "url": "https://sanhak.sch.ac.kr/site/center/index.php",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 4,
    "title": "순천향대 누리집 「연혁」 2010년대",
    "url": "https://home.sch.ac.kr/sch/01/010202.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 5,
    "title": "순천향대 산학협력단 「연혁」",
    "url": "https://sanhak.sch.ac.kr/site/06/03.php",
    "seen": "2026-12-24"
   }
  ],
  "check": "개관일 확인(대학 연혁 2011.10.28, 충청일보 2011.10.18, 산학협력단 연혁은 2011년 10월). 이름의 뜻 확인."
 },
 "C13": {
  "one": "2인실 생활관입니다.",
  "oneSrc": [
   1
  ],
  "steps": [
   {
    "y": 2005,
    "m": 8,
    "t": "공사를 시작했습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2006,
    "m": 12,
    "t": "사용승인을 받았습니다.",
    "src": [
     2
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 SRC센터 「향설생활관」",
    "url": "https://homepage.sch.ac.kr/src/04/02.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   }
  ],
  "check": "옛 이름이 해오름관인지, 쓰는 학생이 신입생인지 재학생인지(SRC센터 두 쪽이 다름) 확인."
 },
 "C14": {
  "one": "외국인 학생과 한국 재학생이 함께 지내는 생활관입니다.",
  "oneSrc": [
   1
  ],
  "steps": [
   {
    "y": 2005,
    "m": 8,
    "t": "공사를 시작했습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2006,
    "t": "문을 열었습니다.",
    "src": [
     3,
     1
    ]
   },
   {
    "y": 2006,
    "m": 12,
    "t": "사용승인을 받았습니다.",
    "src": [
     2
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 누리집 「기숙사정보」",
    "url": "https://home.sch.ac.kr/sch/05/050200.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 3,
    "title": "순천향대 누리집 「연혁」 2000년대",
    "url": "https://home.sch.ac.kr/sch/01/010203.jsp",
    "seen": "2026-12-24"
   }
  ],
  "check": "개관 시점(대학 연혁 2006.09.25, 기숙사정보 2006년 여름, 대장 사용승인 2006.12.07)과 수용 인원(1,067명, 543명) 확인."
 },
 "C15": {
  "one": "신입생 남학생이 2인실로 지내는 생활관입니다. 1층에 SRC센터 생활지원팀과 보건센터가 있습니다.",
  "oneSrc": [
   1,
   2,
   3
  ],
  "steps": [
   {
    "y": 2011,
    "m": 2,
    "t": "사용승인을 받았습니다.",
    "src": [
     4
    ]
   },
   {
    "y": 2020,
    "t": "식당을 푸드코트로 바꾸었습니다.",
    "src": [
     5
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 SRC센터 「향설생활관」",
    "url": "https://homepage.sch.ac.kr/src/04/02.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 누리집 「향설교양대학」",
    "url": "https://home.sch.ac.kr/sch/03/010100.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "순천향대 누리집 「학생처」",
    "url": "https://home.sch.ac.kr/sch/04/010600.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 5,
    "title": "한국대학신문 2020.05.20 기사",
    "url": "http://news.unn.net/news/articleView.html?idxno=229606",
    "seen": "2026-12-24"
   }
  ],
  "check": "옛 이름이 해맞이관인지 확인."
 },
 "B16": {
  "one": "재학생 남학생이 4인실로 지내는 생활관입니다.",
  "oneSrc": [
   1,
   2
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 SRC센터 「학성사 1·2·3」",
    "url": "https://homepage.sch.ac.kr/src/04/03.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 누리집 「기숙사정보」",
    "url": "https://home.sch.ac.kr/sch/05/050200.jsp",
    "seen": "2026-12-24"
   }
  ],
  "check": "학성사 이름의 뜻, 직장어린이집이 지금도 있는지 확인."
 },
 "B17": {
  "one": "재학생 여학생이 지내는 생활관입니다. 휴게실, 정보검색실, 탁구장, 독서실이 있습니다.",
  "oneSrc": [
   1,
   2
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 SRC센터 「학성사 1·2·3」",
    "url": "https://homepage.sch.ac.kr/src/04/03.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 누리집 「기숙사정보」",
    "url": "https://home.sch.ac.kr/sch/05/050200.jsp",
    "seen": "2026-12-24"
   }
  ],
  "check": "사용승인 월일(대장에 연도만 있음), 호실 구분(2인실, 2·4인실), 학성사 이름의 뜻 확인."
 },
 "B18": {
  "one": "재학생 여학생이 4인실로 지내는 생활관입니다. 1층에 휴게실, 정보검색실, 헬스룸, 독서실이 있습니다.",
  "oneSrc": [
   1,
   2
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 SRC센터 「학성사 1·2·3」",
    "url": "https://homepage.sch.ac.kr/src/04/03.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 누리집 「기숙사정보」",
    "url": "https://home.sch.ac.kr/sch/05/050200.jsp",
    "seen": "2026-12-24"
   }
  ],
  "check": "수용 인원(400명, 396명), 학성사 이름의 뜻 확인."
 },
 "B19": {
  "one": "SCH미디어랩스대학 학사지원팀과 사물인터넷학과, 의공학과 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3
  ],
  "steps": [
   {
    "y": 2016,
    "m": 5,
    "t": "공사를 시작했습니다.",
    "src": [
     4
    ]
   },
   {
    "y": 2017,
    "m": 10,
    "t": "건물을 준공하고 사용승인을 받았습니다.",
    "src": [
     5,
     4
    ]
   },
   {
    "y": 2018,
    "m": 9,
    "t": "증축 사용승인을 받았습니다.",
    "src": [
     4
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "SCH미디어랩스대학 누리집",
    "url": "https://home.sch.ac.kr/labs/01/0501.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "사물인터넷학과 누리집",
    "url": "https://home.sch.ac.kr/iot/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "의공학과 누리집",
    "url": "https://home.sch.ac.kr/bme/index.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 5,
    "title": "순천향대 누리집 「연혁」 2010년대",
    "url": "https://home.sch.ac.kr/sch/01/010202.jsp",
    "seen": "2026-12-24"
   }
  ]
 },
 "B20": {
  "one": "의예과, 보건행정경영학과, 임상병리학과, 의료IT공학과 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3,
   4
  ],
  "src": [
   {
    "n": 1,
    "title": "의예과 누리집",
    "url": "https://home.sch.ac.kr/premedicine",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "보건행정경영학과 누리집",
    "url": "https://home.sch.ac.kr/dham",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "임상병리학과 누리집",
    "url": "https://home.sch.ac.kr/schbmls",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "의료IT공학과 누리집",
    "url": "https://home.sch.ac.kr/schmite",
    "seen": "2026-12-24"
   }
  ],
  "check": "개교 때의 실습관이 이 건물인지 확인(도서관 소개는 실습관(현 의료과학대학)으로 적음). 사용승인 월일(대장에 연도만 있음) 확인."
 },
 "B21": {
  "one": "건축물대장에는 용도가 학생식당으로 적혀 있습니다.",
  "oneSrc": [
   1
  ],
  "src": [
   {
    "n": 1,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   }
  ],
  "check": "지금도 식당으로 운영하는지, 이름의 뜻 확인."
 },
 "B22": {
  "one": "유아교육과, 특수교육과, 청소년교육상담학과의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3
  ],
  "steps": [
   {
    "y": 1983,
    "t": "사용승인을 받았습니다.",
    "src": [
     4
    ]
   },
   {
    "y": 2008,
    "m": 3,
    "t": "증축 사용승인을 받았습니다.",
    "src": [
     4
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "유아교육과 누리집",
    "url": "https://home.sch.ac.kr/childedu",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "특수교육과 누리집",
    "url": "https://home.sch.ac.kr/spedu",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "청소년교육상담학과 누리집",
    "url": "https://home.sch.ac.kr/youth",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   }
  ],
  "check": "1982년에 문을 연 도서관 단독 건물이 이 건물인지 글로벌교육관인지 확인. 사용승인 월일(대장에 연도만 있음) 확인."
 },
 "B23": {
  "one": "대학원 사무실이 있습니다.",
  "oneSrc": [
   1
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 대학원 누리집",
    "url": "https://gradu.sch.ac.kr/pages/sub/sub02_0201",
    "seen": "2026-12-24"
   }
  ],
  "check": "이름 표기(글로벌교육관, 국제교류관)와 바뀐 때 확인. 1982년에 문을 연 도서관 단독 건물이 이 건물인지 교육과학관인지 확인. 사용승인 월일(대장에 연도만 있음) 확인."
 },
 "B24": {
  "one": "1층에 학생성공센터가 있습니다.",
  "oneSrc": [
   1
  ],
  "steps": [
   {
    "y": 1983,
    "t": "사용승인을 받았습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2008,
    "m": 3,
    "t": "증축 사용승인을 받았습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2011,
    "m": 12,
    "t": "취업지원 전용관으로 문을 열었습니다. 그전에는 평생교육원 강의실 등이 있었습니다.",
    "src": [
     3,
     4,
     5
    ]
   },
   {
    "y": 2011,
    "m": 12,
    "t": "문을 열 때 2층에 취업지원팀과 진로상담팀, 3층에 취업지원 전용 강의실을 두었습니다.",
    "src": [
     6
    ]
   }
  ],
  "name": "미래와 비전, 진로, 역량을 스스로 설계하는 곳이라는 뜻입니다.",
  "nameSrc": [
   4
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 누리집 「인재개발처」",
    "url": "https://home.sch.ac.kr/sch/04/011000.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 3,
    "title": "순천향대 누리집 「연혁」 2010년대",
    "url": "https://home.sch.ac.kr/sch/01/010202.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "아산투데이 2011.12.12 기사",
    "url": "http://www.asantoday.com/24686",
    "seen": "2026-12-24"
   },
   {
    "n": 5,
    "title": "한국대학신문 2012.05.28 기사",
    "url": "http://news.unn.net/news/articleView.html?idxno=110330",
    "seen": "2026-12-24"
   },
   {
    "n": 6,
    "title": "한국대학신문 2011.12.13 기사",
    "url": "https://news.unn.net/news/articleView.html?idxno=105026",
    "seen": "2026-12-24"
   }
  ],
  "check": "층수(2011년 보도 3층, 대장 지상 5층), 대학일자리플러스센터 위치(이 건물, 학생회관 1층), 사용승인 월일(대장에 연도만 있음) 확인."
 },
 "B25": {
  "one": "1층에 학생처 학생지원팀, 심리건강상담센터, 장애학생지원센터가 있습니다.",
  "oneSrc": [
   1,
   2
  ],
  "steps": [
   {
    "y": 1982,
    "t": "사용승인을 받았습니다.",
    "src": [
     3
    ]
   },
   {
    "y": 2020,
    "t": "식당을 푸드코트로 바꾸었습니다.",
    "src": [
     4
    ]
   },
   {
    "y": 2020,
    "t": "여름방학에 전 층의 화장실을 고쳤습니다.",
    "src": [
     5
    ]
   },
   {
    "y": 2022,
    "t": "단과대학 학생자치단체 사무실 대부분이 이곳으로 옮겨 왔습니다.",
    "src": [
     6,
     7
    ]
   },
   {
    "y": 2023,
    "t": "자연과학대 건물과의 사이에 에스컬레이터 ‘Higher Way’를 놓고 제막식을 열었습니다.",
    "src": [
     8,
     9
    ],
    "m": 3
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 누리집 「학생처」",
    "url": "https://home.sch.ac.kr/sch/04/010600.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 누리집 「인재개발처」",
    "url": "https://home.sch.ac.kr/sch/04/011000.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 4,
    "title": "한국대학신문 2020.05.20 기사",
    "url": "http://news.unn.net/news/articleView.html?idxno=229606",
    "seen": "2026-12-24"
   },
   {
    "n": 5,
    "title": "순천향대 신문 2020.09.01 「노후화된 학생회관 화장실, 이렇게 바뀌었다」",
    "url": "https://news.sch.ac.kr/news/articleView.html?idxno=605",
    "seen": "2026-12-24"
   },
   {
    "n": 6,
    "title": "순천향대 신문 2023.11.07 「2024 학생자치단체장 입후보자 토론회 2일차: 글로벌경영대학」",
    "url": "https://news.sch.ac.kr/news/articleView.html?idxno=1157",
    "seen": "2026-12-24"
   },
   {
    "n": 7,
    "title": "순천향대 신문 2023.04.29 「계속되는 동아리방 재배치안 논란, 해결점은 어디에?」",
    "url": "https://news.sch.ac.kr/news/articleView.html?idxno=1085",
    "seen": "2026-12-24"
   },
   {
    "n": 8,
    "title": "순천향대 신문 2023.03.24 「교내 에스컬레이터, 우리 대학의 동력이 되다」",
    "url": "https://news.sch.ac.kr/news/articleView.html?idxno=1068",
    "seen": "2026-12-24"
   },
   {
    "n": 9,
    "title": "대학저널 2023.03.31 기사",
    "url": "https://dhnews.co.kr/news/view/1065591617505127",
    "seen": "2026-12-24"
   }
  ],
  "check": "대학일자리플러스센터 위치(학생회관 1층, I’Design관) 확인. 사용승인 월일(대장에 연도만 있음) 확인."
 },
 "B26": {
  "one": "화학과, 식품영양학과, 환경보건학과, 생명과학과 등의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3,
   4
  ],
  "src": [
   {
    "n": 1,
    "title": "화학과 누리집",
    "url": "https://home.sch.ac.kr/chem",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "식품영양학과 누리집",
    "url": "https://home.sch.ac.kr/fsn",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "환경보건학과 누리집",
    "url": "https://home.sch.ac.kr/ehs",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "생명과학과 누리집",
    "url": "https://home.sch.ac.kr/biology",
    "seen": "2026-12-24"
   }
  ],
  "check": "사용승인 월일(대장에 연도만 있음) 확인. 대학 신문의 ‘자연과학대 건물’이 이 건물인지 확인."
 },
 "B27": {
  "one": "스포츠과학과, 사회체육학과, 스포츠의학과의 사무실이 있습니다.",
  "oneSrc": [
   1,
   2,
   3
  ],
  "src": [
   {
    "n": 1,
    "title": "스포츠과학과 누리집",
    "url": "https://home.sch.ac.kr/sports",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "사회체육학과 누리집",
    "url": "https://home.sch.ac.kr/leisuresports",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "스포츠의학과 누리집",
    "url": "https://home.sch.ac.kr/schsm/",
    "seen": "2026-12-24"
   }
  ],
  "check": "지은 해 확인(대장 사용승인 1983.12.30, 아산시 스포츠시설 안내의 건립연도 1989)."
 },
 "B28": {
  "one": "학군단이 쓰는 건물입니다.",
  "oneSrc": [
   1
  ],
  "steps": [
   {
    "y": 2000,
    "m": 8,
    "t": "사용승인을 받았습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2000,
    "t": "새로 지은 이 건물로 학군단이 옮겨 왔습니다.",
    "src": [
     3
    ]
   },
   {
    "y": 2009,
    "m": 5,
    "t": "3층 신축공사를 했습니다.",
    "src": [
     3
    ]
   },
   {
    "y": 2009,
    "m": 9,
    "t": "증축 사용승인을 받았습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2011,
    "m": 2,
    "t": "화장실을 고치고 여 후보생 편의시설을 갖추었습니다.",
    "src": [
     3
    ]
   },
   {
    "y": 2018,
    "m": 3,
    "t": "3층 샤워실과 휴게실, 자율학습실을 갖추는 시설 개선을 했습니다.",
    "src": [
     3
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 학군단 「위치 안내」",
    "url": "https://home.sch.ac.kr/rotc/01/0501.jsp",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   },
   {
    "n": 3,
    "title": "순천향대 학군단 「연혁」",
    "url": "https://home.sch.ac.kr/rotc/01/0201.jsp",
    "seen": "2026-12-24"
   }
  ],
  "check": "옮겨 온 날 확인(학군단 연혁 2000.09.21, 대장 사용승인 2000.08.31). 학군단 누리집의 건물 번호 27번 확인."
 },
 "B29": {
  "one": "건축물대장에는 용도가 운동부숙소로 적혀 있습니다.",
  "oneSrc": [
   1
  ],
  "src": [
   {
    "n": 1,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   }
  ]
 },
 "X01": {
  "one": "건축물대장에는 용도가 운동장본부석으로 적혀 있습니다.",
  "oneSrc": [
   1
  ],
  "src": [
   {
    "n": 1,
    "title": "건축물 생애이력 관리시스템(건축물대장)",
    "url": "https://blcm.go.kr/cmm/main/mainPage.do",
    "seen": "2026-12-18"
   }
  ],
  "check": "대장 17동이 이 시설이 맞는지, 사용승인 월일(대장에 연도만 있음) 확인."
 },
 "X02": {
  "one": "향설동문 한쪽에 있는 휴식 공간입니다.",
  "oneSrc": [
   1
  ],
  "steps": [
   {
    "y": 2021,
    "t": "버스 정거장을 철거한 자리에 라운지를 마련했습니다. 기부를 받아 만들었습니다.",
    "src": [
     2,
     1
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "한국대학신문 2021.04.02 기사",
    "url": "http://news.unn.net/news/articleView.html?idxno=506951",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 신문 2021.05.06 기사",
    "url": "http://news.sch.ac.kr/news/articleView.html?idxno=765",
    "seen": "2026-12-24"
   }
  ],
  "check": "라운지 이름의 유래, 기부한 사람과 때, 문을 연 날, 대장 기록 확인."
 },
 "후문(향설동문)": {
  "steps": [
   {
    "y": 1990,
    "lab": "~1990",
    "t": "개교 뒤 정문으로 쓰였습니다.",
    "src": [
     1
    ]
   },
   {
    "y": 2021,
    "m": 4,
    "d": 2,
    "t": "문을 고쳐 짓고 향설동문 제막식을 열었습니다.",
    "src": [
     1,
     2,
     3
    ]
   },
   {
    "y": 2021,
    "t": "후문 뒤 연못을 철거하고 도로를 넓혔습니다.",
    "src": [
     2
    ]
   },
   {
    "y": 2021,
    "t": "굿 디자인 어워드 우수디자인에 선정되었습니다.",
    "src": [
     4
    ]
   }
  ],
  "name": "설립자 서석조 박사의 호 향설을 따서 향설동문이라고 이름 지었습니다.",
  "nameSrc": [
   1,
   2
  ],
  "src": [
   {
    "n": 1,
    "title": "한국대학신문 2021.04.02 기사",
    "url": "http://news.unn.net/news/articleView.html?idxno=506951",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 신문 2021.05.06 기사",
    "url": "http://news.sch.ac.kr/news/articleView.html?idxno=765",
    "seen": "2026-12-24"
   },
   {
    "n": 3,
    "title": "순천향대 신문 2022.02.26 기사",
    "url": "http://news.sch.ac.kr/news/articleView.html?idxno=871",
    "seen": "2026-12-24"
   },
   {
    "n": 4,
    "title": "순천향대 누리집 「언론속 순천향」 2021.08.30",
    "url": "https://home.sch.ac.kr/sch/01/040100.jsp?mode=view&board_no=20090811164114475356&article_no=20210830090020306003",
    "seen": "2026-12-24"
   }
  ]
 },
 "대운동장": {
  "steps": [
   {
    "y": 2023,
    "t": "KBS 열린음악회가 열렸습니다.",
    "src": [
     1,
     2
    ]
   }
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 신문 2023.04.28 기사",
    "url": "http://news.sch.ac.kr/news/articleView.html?idxno=1081",
    "seen": "2026-12-24"
   },
   {
    "n": 2,
    "title": "순천향대 누리집 「포토갤러리」 2023.04.18",
    "url": "https://home.sch.ac.kr/sch/01/040200.jsp?mode=view&board_no=20090811164302589872&article_no=20230418104637624005",
    "seen": "2026-12-24"
   }
  ],
  "check": "KBS 열린음악회 날짜(대학 신문 4월 12일, 포토갤러리 4월 13일)와 운동장을 만든 때 확인. 연혁의 1998.09.16 인조잔디구장 개장이 이곳인지 확인."
 },
 "순천향호": {
  "name": "대학 보도자료에는 읍내지(순천향호)로 적혀 있습니다.",
  "nameSrc": [
   1
  ],
  "src": [
   {
    "n": 1,
    "title": "순천향대 누리집 「보도자료」 2025.11.19",
    "url": "https://home.sch.ac.kr/sch/01/040800.jsp?mode=view&board_no=20250723152200201025&article_no=20251119145201929019",
    "seen": "2026-12-24"
   }
  ],
  "check": "호수를 만든 때와 순천향호라는 이름을 붙인 때 확인."
 }
};
