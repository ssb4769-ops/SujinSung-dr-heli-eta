// 전남 닥터헬기 신규 인계점 ETA 시뮬레이터
// 카카오맵 JavaScript 키: 공개용 키이며 카카오 콘솔에서 허용 도메인으로만 제한해 사용
const KAKAO_APP_KEY = "c372c018d6c7cda3fc2d2703bbf889e9"; // 도메인 제한: https://ssb4769-ops.github.io

// =========================================================================
// 1. 데이터 (2024.12.31 기준표 기반)
// =========================================================================
// 목포한국병원 옥상 헬기장 (목포시 상동 148-1, 카카오 지도 검색 + 위성사진 H 표시 확인)
const MOKPO_HOSPITAL_BASE = { name: "목포한국병원 거점(옥상 헬기장)", lat: 34.80978, lng: 126.41618 };

/**
 * 환자 이송 병원 (출동 거점은 항상 목포한국병원)
 * 좌표: 카카오 지도 검색 + 위성사진으로 헬기장(H) 확인. 지정 명칭은 카카오 지도 등록 명칭 기준
 */
const DEST_HOSPITALS = [
  { id: "mokpo", short: "목포한국병원", name: "목포한국병원", role: "현행 전남 닥터헬기 거점 복귀", lat: 34.80978, lng: 126.41618, pad: "옥상 헬기장(위성 확인)" },
  { id: "stcarollo", short: "순천 성가롤로", name: "순천 성가롤로병원", role: "전남동부권역응급의료센터", lat: 34.96406, lng: 127.54452, pad: "지상 헬기장(위성 확인)" },
  { id: "gnuh", short: "진주 경상국립대", name: "진주 경상국립대학교병원", role: "경남 권역외상센터", lat: 35.176577, lng: 128.096615, pad: "권역외상센터 건물 위치(헬기장은 위성사진에서 미확인)" },
  { id: "cnuh", short: "광주 전남대", name: "광주 전남대학교병원", role: "광주권역외상센터(8동)", lat: 35.14068, lng: 126.92258, pad: "8동 옥상 헬기장(위성 확인)" },
  { id: "chosun", short: "광주 조선대", name: "광주 조선대학교병원", role: "광주권역응급의료센터", lat: 35.1391, lng: 126.92589, pad: "옥상 헬기장(위성 확인)" }
];
const getDest = (id) => DEST_HOSPITALS.find((d) => d.id === id) || DEST_HOSPITALS[0];

const TOP_20_ISLANDS = [
  { rank: 1, city: "여수시", name: "대늑도", lat: 34.86792785, lng: 127.62096330, pop: 61, elderly: 34.4, ferry: "미운항", berth: "보유", area: 0.0938, closedSchool: 0, score: 69.23 },
  { rank: 2, city: "여수시", name: "대경도", lat: 34.70532279, lng: 127.72967210, pop: 527, elderly: 29.0, ferry: "운항", berth: "보유", area: 2.4031, closedSchool: 0, score: 69.11 },
  { rank: 3, city: "여수시", name: "안도", lat: 34.48570249, lng: 127.81083250, pop: 318, elderly: 53.9, ferry: "운항", berth: "보유", area: 3.7581, closedSchool: 2, score: 68.87 },
  { rank: 4, city: "여수시", name: "개도", lat: 34.56885856, lng: 127.66508330, pop: 595, elderly: 51.6, ferry: "운항", berth: "보유", area: 9.8994, closedSchool: 0, score: 68.82 },
  { rank: 5, city: "여수시", name: "송도(율촌면)", lat: 34.88045793, lng: 127.62081810, pop: 201, elderly: 34.4, ferry: "운항", berth: "보유", area: 0.6310, closedSchool: 1, score: 67.79 },
  { rank: 6, city: "여수시", name: "소늑도", lat: 34.86941551, lng: 127.61017730, pop: 43, elderly: 34.4, ferry: "미운항", berth: "보유", area: 0.0416, closedSchool: 0, score: 67.65 },
  { rank: 7, city: "목포시", name: "율도", lat: 34.80373531, lng: 126.32423640, pop: 174, elderly: 43.8, ferry: "운항", berth: "보유", area: 2.5275, closedSchool: 1, score: 65.18 },
  { rank: 8, city: "목포시", name: "달리도", lat: 34.77360356, lng: 126.31596420, pop: 213, elderly: 22.7, ferry: "운항", berth: "보유", area: 4.0129, closedSchool: 0, score: 64.52 },
  { rank: 9, city: "여수시", name: "소경도", lat: 34.70705998, lng: 127.70642830, pop: 86, elderly: 29.0, ferry: "운항", berth: "보유", area: 0.4425, closedSchool: 0, score: 64.35 },
  { rank: 10, city: "보성군", name: "지주도", lat: 34.78233287, lng: 127.42298410, pop: 20, elderly: 63.2, ferry: "미운항", berth: "보유", area: 0.4856, closedSchool: 0, score: 63.69 },
  { rank: 11, city: "고흥군", name: "수락도", lat: 34.47840654, lng: 127.40230020, pop: 22, elderly: 67.1, ferry: "미운항", berth: "보유", area: 0.4675, closedSchool: 0, score: 63.46 },
  { rank: 12, city: "여수시", name: "월호도", lat: 34.57326183, lng: 127.71799470, pop: 126, elderly: 47.8, ferry: "운항", berth: "보유", area: 1.5681, closedSchool: 1, score: 63.15 },
  { rank: 13, city: "여수시", name: "대횡간도", lat: 34.57794564, lng: 127.75996400, pop: 100, elderly: 67.9, ferry: "운항", berth: "보유", area: 0.3764, closedSchool: 1, score: 62.87 },
  { rank: 14, city: "여수시", name: "송도(돌산읍)", lat: 34.60912250, lng: 127.71488550, pop: 137, elderly: 52.1, ferry: "운항", berth: "보유", area: 0.9661, closedSchool: 0, score: 62.82 },
  { rank: 15, city: "여수시", name: "사도", lat: 34.59079674, lng: 127.55526940, pop: 39, elderly: 65.7, ferry: "운항", berth: "보유", area: 0.1197, closedSchool: 0, score: 61.29 },
  { rank: 16, city: "여수시", name: "제도", lat: 34.59249375, lng: 127.65772300, pop: 69, elderly: 68.1, ferry: "운항", berth: "보유", area: 1.1332, closedSchool: 0, score: 60.84 },
  { rank: 17, city: "신안군", name: "우간도", lat: 34.90614128, lng: 126.34994400, pop: 28, elderly: 45.8, ferry: "미운항", berth: "보유", area: 0.7029, closedSchool: 0, score: 60.77 },
  { rank: 18, city: "완도군", name: "넙도(고금면)", lat: 34.42795675, lng: 126.85458770, pop: 29, elderly: 50.3, ferry: "미운항", berth: "보유", area: 0.1435, closedSchool: 0, score: 60.10 },
  { rank: 19, city: "여수시", name: "대두라도", lat: 34.56491612, lng: 127.73223180, pop: 131, elderly: 48.6, ferry: "운항", berth: "보유", area: 1.0626, closedSchool: 0, score: 59.95 },
  { rank: 20, city: "신안군", name: "대둔도", lat: 34.72534850, lng: 125.45678070, pop: 277, elderly: 44.8, ferry: "운항", berth: "보유", area: 2.4648, closedSchool: 0, score: 59.64 }
];

const TRANSPORT_MODES = [
  { id: "walk", label: "도보 이동", speedKmh: 4, factor: 1.25 },
  { id: "village_car", label: "경차·마을차량", speedKmh: 20, factor: 1.35 },
  { id: "amb_boat", label: "구급차·선박 연계", speedKmh: 30, factor: 1.3 }
];

const STORAGE_KEY_KAKAO = "jeollanam_dr_heli_kakao_js_key";

// =========================================================================
// 2. 상태 및 유틸리티
// =========================================================================
const state = {
  selectedRank: 1,
  origin: null,
  handover: null,
  transportId: "village_car",
  destId: "mokpo",      // 이송 병원 id 또는 "auto"(가장 빠른 병원)
  heliSpeedKmh: 210,
  prepTimeMin: 5,
  mapViewMode: "overview", // 접속 시 전남 광역 보기로 시작 (섬 이름표가 바로 보이도록)
  showHeliLine: true,
  searchQuery: "",
  tableSort: "score",   // score | eta
  kakaoKey: "",
  kakaoReady: false,
  kakaoMap: null,
  kakaoOverlays: [],
  needsRecenter: true,  // 섬 변경/보기 버튼일 때만 지도 이동 (클릭할 때마다 튀지 않도록)
  windEnabled: true,
  wind: null,           // { speedKmh, fromDeg, time, islandRank }
  windStatus: "idle",   // idle | loading | ok | error
  windReqId: 0
};

// 브라우저 저장소 접근 (사생활 보호 모드 등에서 오류가 나도 앱이 멈추지 않도록)
function storageGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function storageSet(key, val) {
  try { localStorage.setItem(key, val); } catch (e) { /* 무시 */ }
}
function storageRemove(key) {
  try { localStorage.removeItem(key); } catch (e) { /* 무시 */ }
}

function getActiveKakaoKey() {
  const saved = storageGet(STORAGE_KEY_KAKAO);
  if (saved && saved.trim()) return saved.trim();
  if (KAKAO_APP_KEY && KAKAO_APP_KEY.trim()) return KAKAO_APP_KEY.trim();
  return "";
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** 두 좌표 사이 대권(직선) 거리 (km) */
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** 출발점 → 도착점 진행 방위각 (북=0°, 시계방향) */
function bearingDeg(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/**
 * 바람을 반영한 대지속도(km/h)
 * wind.fromDeg: 바람이 불어오는 방향(기상 표기), wind.speedKmh: 풍속
 * 맞바람 성분 = 풍속 × cos(풍향 − 진로), 옆바람 성분은 기수 보정으로 속도 일부 상쇄
 */
function groundSpeedKmh(tasKmh, courseDeg, wind) {
  if (!wind) return { gs: tasKmh, head: 0, cross: 0 };
  const rel = ((wind.fromDeg - courseDeg) * Math.PI) / 180;
  const head = wind.speedKmh * Math.cos(rel);    // + 맞바람, − 뒷바람
  const cross = wind.speedKmh * Math.sin(rel);
  const along = Math.sqrt(Math.max(0, tasKmh * tasKmh - cross * cross));
  return { gs: Math.max(60, along - head), head, cross };
}

const COMPASS_16 = ["북", "북북동", "북동", "동북동", "동", "동남동", "남동", "남남동", "남", "남남서", "남서", "서남서", "서", "서북서", "북서", "북북서"];
function compassName(deg) {
  return COMPASS_16[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
}

/** 실시간 바람 조회 (Open-Meteo, 키 불필요): 병원·중간지점·섬 3곳 풍속 벡터 평균 */
async function fetchWindForIsland(island) {
  const reqId = ++state.windReqId;
  state.windStatus = "loading";
  renderWindPanel(computeEta());
  const pts = [
    [MOKPO_HOSPITAL_BASE.lat, MOKPO_HOSPITAL_BASE.lng],
    [(MOKPO_HOSPITAL_BASE.lat + island.lat) / 2, (MOKPO_HOSPITAL_BASE.lng + island.lng) / 2],
    [island.lat, island.lng]
  ];
  const url = "https://api.open-meteo.com/v1/forecast?" + new URLSearchParams({
    latitude: pts.map((p) => p[0].toFixed(4)).join(","),
    longitude: pts.map((p) => p[1].toFixed(4)).join(","),
    current: "wind_speed_10m,wind_direction_10m",
    wind_speed_unit: "kmh",
    timezone: "Asia/Seoul"
  });
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    let data = await res.json();
    if (!Array.isArray(data)) data = [data];
    // 바람이 '불어가는' 방향 벡터로 평균
    let u = 0, v = 0, n = 0, time = "";
    data.forEach((d) => {
      if (!d.current) return;
      const spd = d.current.wind_speed_10m, from = d.current.wind_direction_10m;
      const to = ((from + 180) * Math.PI) / 180;
      u += spd * Math.sin(to); v += spd * Math.cos(to); n++; time = d.current.time;
    });
    if (!n) throw new Error("no data");
    u /= n; v /= n;
    const speedKmh = Math.sqrt(u * u + v * v);
    const fromDeg = ((Math.atan2(u, v) * 180) / Math.PI + 180 + 360) % 360;
    if (reqId !== state.windReqId) return;
    state.wind = { speedKmh, fromDeg, time, islandRank: island.rank };
    state.windStatus = "ok";
  } catch (err) {
    if (reqId !== state.windReqId) return;
    state.wind = null;
    state.windStatus = "error";
  }
  updateSimulationAndMap();
}

function renderWindPanel(eta) {
  const sum = document.getElementById("windSummary");
  const upd = document.getElementById("windUpdated");
  const fmt = (g) => `${Math.round(g.gs)} km/h`;
  const diff = (g) => {
    const d = Math.round(g.gs - state.heliSpeedKmh);
    return d === 0 ? "" : ` <span class="${d < 0 ? "text-rose-300" : "text-emerald-300"} font-semibold">(${d > 0 ? "+" : ""}${d})</span>`;
  };
  document.getElementById("gsOutVal").innerHTML = fmt(eta.out) + (eta.useWind ? diff(eta.out) : "");
  document.getElementById("gsRetVal").innerHTML = fmt(eta.ret) + (eta.useWind ? diff(eta.ret) : "");

  if (!state.windEnabled) {
    sum.textContent = `풍속 반영 꺼짐 · 무풍 기준 순항속도 ${state.heliSpeedKmh} km/h로 계산합니다.`;
  } else if (state.windStatus === "loading") {
    sum.textContent = `${eta.island.name} 항로의 실시간 바람을 불러오는 중...`;
  } else if (state.windStatus === "error" || !state.wind) {
    sum.textContent = "바람 정보를 불러오지 못해 무풍 기준으로 계산합니다. (새로고침을 눌러 다시 시도)";
  } else {
    const w = state.wind;
    const head = eta.out.head;
    const kind = Math.abs(head) < 3 ? "옆바람 위주" : head > 0 ? "출동 시 맞바람 · 복귀 시 뒷바람" : "출동 시 뒷바람 · 복귀 시 맞바람";
    sum.innerHTML = `<strong class="text-slate-200">${compassName(w.fromDeg)}풍 ${(w.speedKmh / 3.6).toFixed(1)} m/s</strong> (${Math.round(w.speedKmh)} km/h, ${Math.round(w.fromDeg)}°) · 항로 방향 ${compassName(eta.courseDeg)}(${Math.round(eta.courseDeg)}°) · ${kind}`;
  }
  upd.textContent = state.windEnabled && state.wind && state.windStatus === "ok"
    ? `기준 시각 ${state.wind.time.replace("T", " ")} (한국시간) · 지상 10m 풍속, 병원·중간지점·섬 3곳 평균 · 출처 Open-Meteo`
    : "";
}

/** 섬 면적에 비례한 시뮬레이션 반경 */
function getIslandOffsetDeg(island) {
  const radiusKm = Math.max(0.25, Math.min(2.2, Math.sqrt(island.area / Math.PI) * 0.85));
  const latDelta = radiusKm / 111;
  const lngDelta = radiusKm / (111 * Math.cos((island.lat * Math.PI) / 180));
  return { latDelta, lngDelta, radiusKm };
}

/**
 * 섬별 착륙 후보지(인계점) — 「TOP 20 착륙 후보지(미시 입지) 분석」 문서의 1순위 후보지 기준
 * 좌표: 문서의 도로명주소·시설명을 카카오 지도에서 검색하고, 선착장은 위성사진(스카이뷰)으로 평탄지 위치를 확인함
 * src: "주소" = 도로명주소 검색, "지도 검색" = 카카오 장소 검색, "위성 확인" = 위성사진 판독
 */
const HANDOVER_POINTS = {
  1: [{ type: "berth", label: "대늑도 선착장(물양장) 배후 평탄지", lat: 34.86752, lng: 127.61950, src: "위성 확인",
        note: "면적이 매우 좁아 선착장 인접 평지 및 전선·방파제 장애물 반경 확인 필요. 인접 소늑도와 공동 인계점 연계 병행 검토." }],
  2: [{ type: "berth", label: "① 대경도 경도선착장 주변 공터", lat: 34.721897, lng: 127.722619, src: "지도 검색",
        note: "연륙교 개통 시 육상 구급차 직접 접근 가능 → 개통 전 한시적·긴급 인계점 운영 및 개통 후 역할 조정 검토." },
      { type: "resort", label: "② 여수경도골프&리조트 내 개활지(주차장·잔디광장)", lat: 34.707884, lng: 127.730333, src: "지도 검색",
        note: "리조트 클럽하우스 주변 주차장·잔디광장 등 개활지. 사유지이므로 운영사 협의 필요." }],
  3: [{ type: "school", label: "① 구 여남중 안도분교장 운동장 (여수시 남면 안도해변길 81)", lat: 34.485025, lng: 127.806075, src: "주소·위성 확인",
        note: "2020년 폐교·대부 활용. 캠핑·대부 시설물 설치 여부 및 전선 장애물 확인. 금오도 기존 인계점과의 이송 시간 비교 병행." },
      { type: "school2", label: "② 구 여안초 운동장 (여수시 남면 안도해변길 65, 2022년 폐교)", lat: 34.48528, lng: 127.80528, src: "주소·위성 확인",
        note: "여남중 안도분교장과 같은 학교 단지. 캠핑·대부 시설물 설치 여부 및 전선 장애물 확인." }],
  4: [{ type: "berth", label: "① 개도 화산항(선착장) 인근 물양장 공터", lat: 34.58290, lng: 127.66680, src: "지도 검색·위성 확인",
        note: "취락이 여러 마을로 분산 → 보건진료소·마을차량 접근성이 좋은 평지 선정." },
      { type: "public", label: "② 개도출장소 및 개도간척지 평탄 개활지 (화정면 개도화산2길 4)", lat: 34.571096, lng: 127.661838, src: "주소",
        note: "화정면 개도출장소 및 화산마을 앞 개도간척지(농어촌관광휴양단지 조성 구역) 평탄 부지." }],
  5: [{ type: "school", label: "① 구 율촌초 송도분교장 부지 (율촌면 율촌송도길 일원)", lat: 34.87913, lng: 127.61225, src: "지도 검색·위성 확인",
        note: "2001년 폐교 이후 수목 우거짐·건물 노후화 및 주변 산단 공사 간섭 여부 위성 확인 필요." },
      { type: "berth", label: "② 송도 분교장 앞 선착장 인근 공터", lat: 34.87930, lng: 127.61218, src: "위성 확인",
        note: "분교장 바로 앞 해안의 배 접안 위치. 율촌면 조화선착장에서 도선 운항." }],
  6: [{ type: "berth", label: "소늑도 선착장 인근 평탄지", lat: 34.8697, lng: 127.61054, src: "위성 확인",
        note: "섬 전체 면적이 극히 좁아 로터 하강풍 안전반경 확보가 어려울 수 있음 → 위성 측량 필수. 대늑도 인계점 공동 활용 검토." }],
  7: [{ type: "school", label: "구 목포유달초 율도분교장 운동장 (목포시 율도길 88)", lat: 34.80305, lng: 126.32265, src: "주소·위성 확인",
        note: "교육청이 정기 제초·전지 관리를 유지해 운동장 상태 양호 가능성 높음. 마을·선착장과의 이격 거리(도로폭) 확인 필요." }],
  8: [{ type: "berth", label: "① 달리도 선착장(달리도항) 배후 물양장 광장", lat: 34.777190, lng: 126.328228, src: "지도 검색",
        note: "서고동저 지형 → 서쪽 산지(천재산·금성산) 기류를 피한 동쪽 해안 평지가 유리." },
      { type: "school", label: "② 달리분교장 운동장 (목포시 달리길157번길 35, 2024년 휴교)", lat: 34.77473, lng: 126.31428, src: "주소·위성 확인",
        note: "기초표상 폐교 0이나 휴교 상태인 달리분교장 부지 추가 활용 검토 가능." }],
  9: [{ type: "berth", label: "소경도 북쪽 선착장(소경도항) 인근 공터", lat: 34.70979, lng: 127.70708, src: "지도 검색·위성 확인",
        note: "취락이 북쪽 선착장에 모여 있어 환자 이송 동선이 짧음. 대경도와 초근접해 권역 연계 검토 가능." }],
  10: [{ type: "berth", label: "지주도 선착장 및 방파제 인접 평탄지(물양장)", lat: 34.7820, lng: 127.4172, src: "위성 확인",
        note: "여객선 미운항·고령화율 63.2%의 교통 사각지대 → 선착장 인접 평지 확보 여부가 핵심." }],
  11: [{ type: "berth", label: "수락도 북쪽 해안 선착장 인근 공터", lat: 34.4813, lng: 127.4041, src: "위성 확인",
        note: "주민 거주지가 북쪽 해안에 밀집 → 해당 선착장 배후 평탄지가 유일한 현실적 후보지." }],
  12: [{ type: "school", label: "구 화태초 월호분교장 운동장 (화정면 월호큰길 54)", lat: 34.57423, lng: 127.72328, src: "주소·위성 확인",
        note: "분교 부지가 마을을 내려다보는 개활지에 위치하며 보건진료소와 인접해 응급 인계 거점으로 적합." }],
  13: [{ type: "school", label: "① 구 화태초 여동(횡간)분교장 부지 (남면 횡간해안길 94-8)", lat: 34.57995, lng: 127.75978, src: "주소·위성 확인",
        note: "선착장·보건진료소와 도보 인접 거리이나, 매각된 폐교이므로 사유지 활용 협의 가능 여부 필수 확인." },
      { type: "berth", label: "② 대횡간도 선착장(대횡간도항) 인근", lat: 34.578919, lng: 127.757084, src: "지도 검색·위성 확인",
        note: "마을 앞 항구 물양장. 돌산 군내항로 도선 접안." }],
  14: [{ type: "berth", label: "송도 남쪽 선착장·방파제 배후 공터", lat: 34.60497, lng: 127.71018, src: "지도 검색·위성 확인",
        note: "돌산도 육지와 0.3km로 가깝지만 도선 의존 도서 → 남쪽 선착장 인근 개활지 우선 검토." }],
  15: [{ type: "berth", label: "사도 선착장 배후 광장(마을 입구 공터)", lat: 34.593589, lng: 127.555466, src: "지도 검색",
        note: "문화재 보호구역(화석산지) 및 조수간만에 잠기는 사주 구간은 착륙 불가 → 선착장 인근 포장 부지 한정." }],
  16: [{ type: "berth", label: "제도 선착장 물양장 및 마을회관 앞 공터", lat: 34.59585, lng: 127.65490, src: "지도 검색·위성 확인",
        note: "고령화율 68.1%로 TOP 20 중 최고 수준 → 구급 이송 거리를 최소화할 수 있는 선착장·취락 인접 평지 필요." }],
  17: [{ type: "berth", label: "우간도 선착장 배후 공터 (나룻가선착장 도선 접안)", lat: 34.9059, lng: 126.3440, src: "위성 확인",
        note: "행정도선 외 정기 여객선이 없어 야간·기상 악화 시 고립 위험이 큼. 선착장 인접 평지 위성 확인." }],
  18: [{ type: "berth", label: "넙도(고금면) 선착장 인근 평탄지", lat: 34.4277, lng: 126.8563, src: "위성 확인",
        note: "면적 0.14km²의 소규모 도서로 선착장 물양장 외 대안이 적음. 고금도 본섬 인계점과의 거리 비교 필요." }],
  19: [{ type: "berth", label: "대두마을 포구(대두라도항) 물양장 공터", lat: 34.56491, lng: 127.73615, src: "지도 검색·위성 확인",
        note: "주택가가 구릉 경사면에 밀집해 경사지 착륙이 어려움 → 해안 포구 매립지·선착장 평지가 최적." }],
  20: [{ type: "berth", label: "대둔도 주요 선착장(수리항) 배후 광장", lat: 34.7308, lng: 125.4634, src: "위성 확인",
        note: "목포 거점병원 기준 원거리 서남권 도서, 인구 277명 → 즉시 착륙 가능한 포장 광장 확보가 중요." }]
};

/** 섬별 해상 교통 현황 — 「TOP 20 착륙 후보지(미시 입지) 분석」 문서의 '실제 지리·교통 및 시설 현황' 기준 */
const SEA_ACCESS = {
  1: "정기여객선 미운항. 접안시설(선착장) 보유, 서쪽 소늑도와 매우 근접.",
  2: "여수 국동항 남쪽 약 0.5km 해상, 도선 약 5분. 신월동~야도~대경도 연륙교 건설 추진.",
  3: "금오도와 안도대교로 이미 연결 — 금오도 내 기존 인계점과 육상 이동 가능.",
  4: "백야선착장에서 여객선 약 20분. 화정면 최대 도서(TOP 20 중 인구·면적 1위).",
  5: "율촌 선착장에서 정기도선 운항. 인근 율촌 제3일반산업단지 조성 사업 영향권.",
  6: "정기여객선 미운항, 접안시설 보유. 대늑도 바로 서쪽 인접.",
  7: "목포연안여객선터미널에서 여객선 운항.",
  8: "목포항 남서쪽 약 5.6km 해상, 철부선 하루 4회 왕복.",
  9: "여수 신월동 선착장에서 도선 약 10분. 동쪽 대경도와 인접.",
  10: "정기여객선 미운항, 접안시설 보유(여자만 내 위치). 고령화율 63.2%의 교통 사각지대.",
  11: "정기여객선 미운항 — 개인 어선·도선에 의존.",
  12: "돌산 군내 선착장에서 여객선 운항. 화태도~월호도~개도~백야도 연도교 추진 구간.",
  13: "돌산 군내항로 도선 운항.",
  14: "돌산도 남서쪽 약 0.3km 해상, 군내항로 도선 운항.",
  15: "낭도 선착장에서 도선 약 15분(백야항에서 약 1시간).",
  16: "백야선착장에서 여객선 운항(백야도 남쪽 인접).",
  17: "정기여객선 미운항. 압해읍 나룻가선착장에서 소형 행정도선 약 5분 — 야간·기상 악화 시 고립 위험.",
  18: "정기여객선 미운항. 연륙된 고금도 북쪽 약 500m 해상.",
  19: "군내항로 도선 운항. 섬섬백리길 연도교 예정지.",
  20: "흑산도 예리항에서 약 4km 해상의 서남권 원거리 도서. 선착장 4곳·도선장 3곳 보유."
};

/** 착륙 후보지(인계점) 목록 */
function buildHandoverCandidates(island) {
  return (HANDOVER_POINTS[island.rank] || []).map((c) => ({ ...c, note: `${c.note} (좌표 근거: ${c.src})` }));
}

/** 기본 환자 위치 (섬 북측 마을 부근 가상 좌표) */
function getDefaultOrigin(island) {
  return { label: "기본 위치(섬 대표 좌표)", lat: island.lat, lng: island.lng };
}

function getSelectedIsland() {
  return TOP_20_ISLANDS.find((item) => item.rank === state.selectedRank) || TOP_20_ISLANDS[0];
}

// =========================================================================
// 3. 시뮬레이션 초기화 및 ETA 계산
// =========================================================================
function initIslandSimulation(rank) {
  state.selectedRank = rank;
  const island = getSelectedIsland();
  const candidates = buildHandoverCandidates(island);
  state.handover = candidates[0];
  state.origin = getDefaultOrigin(island);
  state.needsRecenter = true;
  if (state.windEnabled) fetchWindForIsland(island);

  renderIslandSelect();
  renderHandoverSelect(candidates);
  updateSimulationAndMap();
}

function computeEta() {
  const island = getSelectedIsland();
  const useWind = state.windEnabled && state.wind && state.wind.islandRank === island.rank;
  return computeEtaFor(island, state.origin, state.handover, useWind ? state.wind : null, state.destId);
}

/** destId가 "auto"면 총 ETA가 가장 짧은 병원을 골라 계산 */
function computeEtaFor(island, origin, handover, wind, destId) {
  if (destId === "auto") {
    const all = DEST_HOSPITALS.map((d) => computeEtaForDest(island, origin, handover, wind, d));
    const best = all.reduce((a, b) => (b.totalMinutes < a.totalMinutes ? b : a));
    best.auto = true;
    return best;
  }
  return computeEtaForDest(island, origin, handover, wind, getDest(destId));
}

/** 섬·출발지·인계점·바람을 받아 ETA 계산 (순위표에서도 재사용) */
function computeEtaForDest(island, origin, handover, wind, dest) {
  const mode = TRANSPORT_MODES.find((m) => m.id === state.transportId) || TRANSPORT_MODES[1];

  // 1) 환자 → 인계점 (도로/지형 보정계수 적용)
  const directToHandoverKm = haversineKm(origin.lat, origin.lng, handover.lat, handover.lng);
  const adjustedToHandoverKm = Math.max(0.08, directToHandoverKm * mode.factor);
  const leg1Minutes = Math.max(1, Math.round((adjustedToHandoverKm / mode.speedKmh) * 60));

  // 2) 인계 준비
  const leg2Minutes = state.prepTimeMin;

  // 3) 목포한국병원 → 인계점 출동 비행 / 4) 인계점 → 이송 병원 비행 (각 +2분 이착륙 여유)
  const heliDistKm = haversineKm(MOKPO_HOSPITAL_BASE.lat, MOKPO_HOSPITAL_BASE.lng, handover.lat, handover.lng);
  const courseDeg = bearingDeg(MOKPO_HOSPITAL_BASE.lat, MOKPO_HOSPITAL_BASE.lng, handover.lat, handover.lng);
  const useWind = !!wind;
  const out = groundSpeedKmh(state.heliSpeedKmh, courseDeg, wind);
  // 4) 인계점 → 이송 병원 (병원마다 거리·진로가 다름)
  const destDistKm = haversineKm(handover.lat, handover.lng, dest.lat, dest.lng);
  const destCourseDeg = bearingDeg(handover.lat, handover.lng, dest.lat, dest.lng);
  const ret = groundSpeedKmh(state.heliSpeedKmh, destCourseDeg, wind);
  const leg3Minutes = Math.max(2, Math.round((heliDistKm / out.gs) * 60) + 2);
  const leg4Minutes = Math.max(2, Math.round((destDistKm / ret.gs) * 60) + 2);

  // 총: (지상 이동+준비) vs (헬기 도착) 중 늦은 시점 + 이송 병원 비행
  const groundAndPrepMin = leg1Minutes + leg2Minutes;
  const meetMinutes = Math.max(groundAndPrepMin, leg3Minutes);
  const totalMinutes = meetMinutes + leg4Minutes;

  return { island, mode, directToHandoverKm, adjustedToHandoverKm, leg1Minutes, leg2Minutes, heliDistKm, courseDeg, useWind, out, ret, dest, destDistKm, leg3Minutes, leg4Minutes, groundAndPrepMin, meetMinutes, totalMinutes };
}

// =========================================================================
// 4. UI 렌더링
// =========================================================================
function renderIslandSelect() {
  const select = document.getElementById("islandSelect");
  select.innerHTML = TOP_20_ISLANDS.map(
    (isl) => `<option value="${isl.rank}" ${isl.rank === state.selectedRank ? "selected" : ""}>#${isl.rank} ${isl.city} ${isl.name} (종합점수 ${isl.score.toFixed(2)}점)</option>`
  ).join("");

  const isl = getSelectedIsland();
  document.getElementById("selectedIslandRankBadge").textContent = `#${isl.rank} ${isl.name}`;
  document.getElementById("islandSpecGrid").innerHTML = `
    <div class="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
      <div class="text-[10px] text-slate-400">총인구 / 고령화율</div>
      <div class="font-bold text-slate-100 mt-0.5">${isl.pop}명 · ${isl.elderly}%</div>
    </div>
    <div class="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
      <div class="text-[10px] text-slate-400">여객선 / 접안시설</div>
      <div class="font-bold text-slate-100 mt-0.5">${isl.ferry} · ${isl.berth}</div>
    </div>
    <div class="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
      <div class="text-[10px] text-slate-400">면적 / 폐교 수</div>
      <div class="font-bold text-slate-100 mt-0.5">${isl.area.toFixed(4)} km² · ${isl.closedSchool}개</div>
    </div>
    <div class="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
      <div class="text-[10px] text-slate-400">시·군 / 종합점수</div>
      <div class="font-bold text-sky-300 mt-0.5">${isl.city} · ${isl.score.toFixed(2)}</div>
    </div>`;
}

function renderHandoverSelect(candidates) {
  const select = document.getElementById("handoverSelect");
  select.innerHTML = candidates
    .map((c, idx) => `<option value="${idx}" ${state.handover && state.handover.type === c.type ? "selected" : ""}>${c.label}</option>`)
    .join("");
  document.getElementById("handoverNoteText").textContent = state.handover ? state.handover.note : "";
}

function renderTransportButtons() {
  const container = document.getElementById("transportButtons");
  container.innerHTML = TRANSPORT_MODES.map((mode) => {
    const active = state.transportId === mode.id;
    return `<button type="button" data-mode-id="${mode.id}"
        class="transport-btn px-2 py-2 rounded-xl text-xs font-semibold border transition ${
          active ? "bg-sky-500/20 text-sky-200 border-sky-500/50" : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600"
        }">
        <div>${mode.label}</div>
        <div class="text-[10px] opacity-75 mt-0.5">${mode.speedKmh} km/h</div>
      </button>`;
  }).join("");

  container.querySelectorAll(".transport-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.transportId = btn.dataset.modeId;
      renderTransportButtons();
      updateSimulationAndMap();
    });
  });
}

function renderEtaPanel(eta) {
  document.getElementById("originCoordText").textContent =
    `출발지(${state.origin.label}): ${state.origin.lat.toFixed(6)}, ${state.origin.lng.toFixed(6)}`;
  document.getElementById("totalEtaDisplay").textContent = `약 ${eta.totalMinutes}분`;

  document.getElementById("leg1Eta").textContent = `약 ${eta.leg1Minutes}분`;
  document.getElementById("leg1Detail").textContent =
    `${eta.mode.label}(${eta.mode.speedKmh} km/h) · 추정 이동거리 ${eta.adjustedToHandoverKm.toFixed(2)} km`;
  document.getElementById("leg2Eta").textContent = `${eta.leg2Minutes}분`;
  const windTag = eta.useWind ? "풍속 반영" : "무풍";
  document.getElementById("leg3Eta").textContent = `약 ${eta.leg3Minutes}분`;
  document.getElementById("leg3Detail").textContent =
    `목포한국병원 → ${eta.island.name} 직선 약 ${eta.heliDistKm.toFixed(1)} km · 대지속도 ${Math.round(eta.out.gs)} km/h(${windTag}) · 이착륙 +2분`;
  document.getElementById("leg4Eta").textContent = `약 ${eta.leg4Minutes}분`;
  document.getElementById("leg4Title").textContent = `환자 탑승 후 ${eta.dest.name} 이송 비행${eta.auto ? " (자동: 가장 빠른 병원)" : ""}`;
  document.getElementById("leg4Detail").textContent =
    `${eta.island.name} → ${eta.dest.short} 직선 약 ${eta.destDistKm.toFixed(1)} km · 대지속도 ${Math.round(eta.ret.gs)} km/h(${windTag}) · 이착륙 +2분`;
  document.getElementById("gsRetLabel").textContent = `이송 (섬 → ${eta.dest.short})`;
  document.getElementById("destNoteText").textContent = `${eta.dest.role} · 좌표: ${eta.dest.pad}`;

  const waitWho = eta.groundAndPrepMin >= eta.leg3Minutes ? "헬기가 환자를 기다림" : "환자가 헬기를 기다림";
  document.getElementById("totalFormulaText").textContent =
    `계산: max(①환자 이동+②준비 ${eta.groundAndPrepMin}분, ③헬기 출동 ${eta.leg3Minutes}분) = ${eta.meetMinutes}분 (${waitWho}) + ④${eta.dest.short} 이송 ${eta.leg4Minutes}분 = ${eta.totalMinutes}분`;
  renderWindPanel(eta);

  const ferryText =
    eta.island.ferry === "운항"
      ? "여객선·도선이 다니더라도 운항 시간표·대기·승선·육상 연계 시간이 더해지므로, 인계점이 있으면 닥터헬기로 바로 이송할 수 있습니다."
      : "정기여객선이 없어 사선·어선 수배와 기상에 따라 이송 시간이 크게 달라지므로, 인계점 확보가 골든타임 단축에 결정적입니다.";
  document.getElementById("comparisonBox").innerHTML =
    `<div class="font-bold text-emerald-300 mb-1">해상 교통 현황 (${escapeHtml(eta.island.name)})</div>
     <div>🚢 ${escapeHtml(SEA_ACCESS[eta.island.rank] || "")}</div>
     <div class="mt-1.5 text-emerald-200/90">🚁 인계점 이용 시 ${escapeHtml(eta.dest.name)} 도착까지 <strong class="text-amber-300">약 ${eta.totalMinutes}분</strong>. ${ferryText}</div>
     ${destCompareHtml(eta)}`;
}

/** 목포한국병원 복귀 대비 단축 시간 + 병원별 비교 */
function destCompareHtml(eta) {
  const wind = eta.useWind ? state.wind : null;
  const rows = DEST_HOSPITALS.map((d) => ({ d, t: computeEtaForDest(eta.island, state.origin, state.handover, wind, d).totalMinutes }));
  const base = rows[0].t;
  const minT = Math.min(...rows.map((r) => r.t));
  const items = rows.map((r) => {
    const diff = r.t - base;
    const tag = r.d.id === "mokpo" ? "기준" : diff < 0 ? `<span class="text-emerald-300">${diff}분</span>` : diff > 0 ? `<span class="text-rose-300">+${diff}분</span>` : "±0분";
    const on = r.d.id === eta.dest.id;
    return `<div class="flex justify-between gap-2 px-2 py-1 rounded-lg ${on ? "bg-violet-500/20 text-white" : ""}">
      <span>${r.t === minT ? "⭐ " : ""}${escapeHtml(r.d.name)}</span><span class="font-mono">${r.t}분 <span class="text-[10px]">(${tag})</span></span></div>`;
  }).join("");
  return `<div class="mt-2.5 pt-2 border-t border-emerald-700/40">
    <div class="font-bold text-violet-200 mb-1">이송 병원별 총 ETA 비교 (목포한국병원 복귀 기준)</div>${items}
    <div class="text-[10px] text-slate-400 mt-1">⭐ 가장 빠른 병원 · 출동은 모두 목포한국병원에서 시작 · 병원 도착 후 거점 복귀 비행은 제외</div></div>`;
}

function renderDestSelect() {
  const sel = document.getElementById("destSelect");
  sel.innerHTML = [`<option value="auto">⭐ 자동: 총 ETA가 가장 빠른 병원</option>`]
    .concat(DEST_HOSPITALS.map((d, i) => `<option value="${d.id}">${i + 1}. ${d.name} · ${d.role}${d.id === "mokpo" ? " (기본값)" : ""}</option>`))
    .join("");
  sel.value = state.destId;
}

function renderTop20Table() {
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = TOP_20_ISLANDS.filter(
    (item) => !q || item.name.toLowerCase().includes(q) || item.city.toLowerCase().includes(q) || String(item.rank) === q.replace("#", "")
  );

  // 섬별 ETA(무풍, 섬 대표 좌표 출발, 1순위 인계점, 현재 이동수단)
  const etaMap = {};
  const destMap = {};
  TOP_20_ISLANDS.forEach((isl) => {
    const h = buildHandoverCandidates(isl)[0];
    const e = computeEtaFor(isl, getDefaultOrigin(isl), h, null, state.destId);
    etaMap[isl.rank] = e.totalMinutes;
    destMap[isl.rank] = e.dest.short;
  });
  const etaRank = {};
  [...TOP_20_ISLANDS].sort((a, b) => etaMap[a.rank] - etaMap[b.rank]).forEach((isl, i) => { etaRank[isl.rank] = i + 1; });
  if (state.tableSort === "eta") filtered.sort((a, b) => etaMap[a.rank] - etaMap[b.rank]);

  document.querySelectorAll(".sort-btn").forEach((btn) => {
    const on = btn.dataset.sort === state.tableSort;
    btn.className = `sort-btn px-2.5 py-1 rounded-lg font-semibold border transition ${on ? "bg-sky-500/20 text-sky-200 border-sky-500/50" : "bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500"}`;
  });

  const tbody = document.getElementById("top20TableBody");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="py-6 text-center text-slate-500">검색 결과가 없습니다.</td></tr>`;
    return;
  }
  tbody.innerHTML = filtered
    .map((isl) => {
      const sel = isl.rank === state.selectedRank;
      return `<tr data-rank="${isl.rank}" class="cursor-pointer transition ${sel ? "bg-sky-500/15 text-white" : "hover:bg-slate-800/60 text-slate-300"}">
          <td class="py-2.5 px-3 font-bold ${sel ? "text-sky-300" : "text-slate-200"}">#${isl.rank}</td>
          <td class="py-2.5 px-3">${isl.city}</td>
          <td class="py-2.5 px-3 font-semibold text-white">${isl.name}</td>
          <td class="py-2.5 px-3 text-right">${isl.pop}명</td>
          <td class="py-2.5 px-3 text-right">${isl.elderly.toFixed(1)}%</td>
          <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] ${
            isl.ferry === "운항" ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
          }">${isl.ferry}</span></td>
          <td class="py-2.5 px-3 text-right font-mono">${isl.area.toFixed(4)}</td>
          <td class="py-2.5 px-3 text-right">${isl.closedSchool}</td>
          <td class="py-2.5 px-3 text-right font-bold text-amber-300">${isl.score.toFixed(2)}</td>
          <td class="py-2.5 px-3 text-right font-bold text-sky-300">${etaMap[isl.rank]}분 <span class="text-[10px] font-normal text-slate-500">(${etaRank[isl.rank]}위${state.destId === "auto" ? " · " + destMap[isl.rank] : ""})</span></td>
        </tr>`;
    })
    .join("");

  tbody.querySelectorAll("tr[data-rank]").forEach((tr) => {
    tr.addEventListener("click", () => {
      state.mapViewMode = "island";
      initIslandSimulation(Number(tr.dataset.rank));
    });
  });
}

// =========================================================================
// 5. 카카오맵 연동
// =========================================================================
function setKakaoOverlayMessage(msg, showOverlay = true) {
  const overlay = document.getElementById("kakaoSetupOverlay");
  const msgEl = document.getElementById("kakaoStatusMessage");
  if (msgEl && msg) msgEl.innerHTML = msg;
  if (overlay) overlay.classList.toggle("hidden", !showOverlay);
}

function updateKakaoKeyButtonLabel() {
  const btnLabel = document.getElementById("kakaoKeyBtnLabel");
  if (btnLabel) btnLabel.textContent = state.kakaoKey ? "카카오맵 키 변경" : "카카오맵 키 설정";
}

function clearKakaoOverlays() {
  state.kakaoOverlays.forEach((obj) => {
    if (obj && typeof obj.setMap === "function") obj.setMap(null);
  });
  state.kakaoOverlays = [];
}

function createBadgeOverlay(maps, position, title, bgColor, textColor = "#0f172a") {
  const content = document.createElement("div");
  content.style.cssText = [
    `background:${bgColor}`, `color:${textColor}`, "font-size:11px", "font-weight:700",
    "padding:4px 8px", "border-radius:9999px", "border:2px solid #0f172a",
    "box-shadow:0 4px 12px rgba(0,0,0,0.45)", "white-space:nowrap", "pointer-events:none",
    "margin-bottom:38px"
  ].join(";");
  content.textContent = title;
  return new maps.CustomOverlay({ position, content, yAnchor: 1 });
}

function syncKakaoMap(eta) {
  if (!state.kakaoReady || !state.kakaoMap || !window.kakao || !window.kakao.maps) return;
  const maps = window.kakao.maps;
  const map = state.kakaoMap;
  clearKakaoOverlays();

  const isl = eta.island;
  const islandLL = new maps.LatLng(isl.lat, isl.lng);
  const originLL = new maps.LatLng(state.origin.lat, state.origin.lng);
  const handoverLL = new maps.LatLng(state.handover.lat, state.handover.lng);
  const baseLL = new maps.LatLng(MOKPO_HOSPITAL_BASE.lat, MOKPO_HOSPITAL_BASE.lng);

  const add = (obj) => { obj.setMap(map); state.kakaoOverlays.push(obj); };

  add(new maps.Marker({ position: islandLL }));
  add(createBadgeOverlay(maps, islandLL, `섬 중심: ${isl.name}`, "#fbbf24"));

  add(new maps.Marker({ position: handoverLL }));
  add(createBadgeOverlay(maps, handoverLL, `인계점: ${state.handover.label.replace(/^[①②]\s*/, "").split(" (")[0]}`, "#34d399"));

  add(new maps.Marker({ position: originLL }));
  add(createBadgeOverlay(maps, originLL, `환자 위치 (약 ${eta.leg1Minutes}분)`, "#fb7185"));

  add(new maps.Polyline({ path: [originLL, handoverLL], strokeWeight: 4, strokeColor: "#fb7185", strokeOpacity: 0.95, strokeStyle: "solid" }));

  // TOP 20 섬 이름표: 보기 방식과 상관없이 항상 표시 (겹쳐도 그대로 표시)
  TOP_20_ISLANDS.forEach((o) => {
    if (o.rank === isl.rank) return;
    const el = document.createElement("div");
    el.style.cssText = "display:flex;align-items:center;gap:3px;cursor:pointer;font-size:11px;font-weight:700;color:#0f172a;background:rgba(255,255,255,0.92);border:1.5px solid #f59e0b;border-radius:9999px;padding:1px 6px 1px 3px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.35)";
    el.innerHTML = `<span style="background:#f59e0b;color:#fff;border-radius:9999px;padding:0 4px;font-size:10px">${o.rank}</span>${escapeHtml(o.name)}`;
    el.title = `#${o.rank} ${o.city} ${o.name} — 클릭하면 이 섬을 선택합니다`;
    el.addEventListener("click", (ev) => { ev.stopPropagation(); initIslandSimulation(o.rank); });
    add(new maps.CustomOverlay({ position: new maps.LatLng(o.lat, o.lng), content: el, yAnchor: 0.5, xAnchor: 0.5, clickable: true }));
  });

  if (state.showHeliLine) {
    add(new maps.Marker({ position: baseLL }));
    add(createBadgeOverlay(maps, baseLL, `목포한국병원 (약 ${eta.leg3Minutes}분)`, "#38bdf8"));
    add(new maps.Polyline({ path: [baseLL, handoverLL], strokeWeight: 3, strokeColor: "#38bdf8", strokeOpacity: 0.85, strokeStyle: "shortdash" }));
    if (eta.dest.id !== "mokpo") {
      const destLL = new maps.LatLng(eta.dest.lat, eta.dest.lng);
      add(new maps.Marker({ position: destLL }));
      add(createBadgeOverlay(maps, destLL, `이송: ${eta.dest.short} (약 ${eta.leg4Minutes}분)`, "#a78bfa"));
      add(new maps.Polyline({ path: [handoverLL, destLL], strokeWeight: 4, strokeColor: "#a78bfa", strokeOpacity: 0.95, strokeStyle: "solid" }));
    }
  }

  if (state.needsRecenter) {
    if (state.mapViewMode === "overview") {
      const bounds = new maps.LatLngBounds();
      [baseLL, islandLL, originLL, handoverLL, new maps.LatLng(eta.dest.lat, eta.dest.lng)].forEach((ll) => bounds.extend(ll));
      TOP_20_ISLANDS.forEach((o) => bounds.extend(new maps.LatLng(o.lat, o.lng)));
      map.setBounds(bounds, 40, 40, 40, 40);
    } else {
      const bounds = new maps.LatLngBounds();
      [islandLL, originLL, handoverLL].forEach((ll) => bounds.extend(ll));
      map.setBounds(bounds, 60, 60, 60, 60);
      if (map.getLevel() < 3) map.setLevel(3);
    }
    state.needsRecenter = false;
  }
}

function loadKakaoMapSdk(key) {
  updateKakaoKeyButtonLabel();

  if (!key || !key.trim()) {
    state.kakaoReady = false;
    setKakaoOverlayMessage(
      "실제 카카오맵 위에 환자 발생 위치(클릭), 섬 중심, 인계점 마커와 경로선을 표시하려면 Kakao Developers에서 발급한 <strong>JavaScript 키</strong>가 필요합니다.",
      true
    );
    return;
  }

  // SDK가 이미 로드돼 있으면 키를 바꿀 수 없으므로 새로고침
  if (window.kakao && window.kakao.maps && state.kakaoReady) {
    location.reload();
    return;
  }

  setKakaoOverlayMessage("카카오맵 SDK를 불러오는 중입니다...", true);

  const existingScript = document.getElementById("kakao-maps-sdk-script");
  if (existingScript) existingScript.remove();
  state.kakaoReady = false;
  state.kakaoMap = null;
  clearKakaoOverlays();

  const script = document.createElement("script");
  script.id = "kakao-maps-sdk-script";
  script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key.trim())}&autoload=false`;
  script.async = true;

  script.onload = () => {
    if (!window.kakao || !window.kakao.maps) {
      setKakaoOverlayMessage("카카오맵 객체를 찾지 못했습니다. 앱 키와 도메인 등록 상태를 확인해 주세요.", true);
      return;
    }
    window.kakao.maps.load(() => {
      try {
        const container = document.getElementById("kakaoMapContainer");
        const isl = getSelectedIsland();
        state.kakaoMap = new window.kakao.maps.Map(container, {
          center: new window.kakao.maps.LatLng(isl.lat, isl.lng),
          level: 4
        });
        state.kakaoMap.addControl(new window.kakao.maps.ZoomControl(), window.kakao.maps.ControlPosition.RIGHT);
        state.kakaoMap.addControl(new window.kakao.maps.MapTypeControl(), window.kakao.maps.ControlPosition.TOPRIGHT);

        window.kakao.maps.event.addListener(state.kakaoMap, "click", (mouseEvent) => {
          const latlng = mouseEvent.latLng;
          state.origin = { lat: latlng.getLat(), lng: latlng.getLng(), label: "지도 클릭 위치" };
          updateSimulationAndMap();
        });

        state.kakaoReady = true;
        state.needsRecenter = true;
        setKakaoOverlayMessage("", false);
        state.kakaoMap.relayout();
        updateSimulationAndMap();
      } catch (err) {
        setKakaoOverlayMessage("카카오맵 초기화 중 오류가 발생했습니다. 키와 도메인 설정을 확인해 주세요.", true);
      }
    });
  };

  script.onerror = () => {
    setKakaoOverlayMessage(
      "카카오맵 스크립트 로드에 실패했습니다. <strong>JavaScript 키</strong>가 올바른지와 Kakao Developers 플랫폼 Web 도메인 등록 여부를 확인해 주세요.",
      true
    );
  };

  document.head.appendChild(script);
}

// =========================================================================
// 6. 통합 업데이트 및 이벤트
// =========================================================================
function updateSimulationAndMap() {
  const eta = computeEta();
  renderEtaPanel(eta);
  renderTop20Table();
  syncKakaoMap(eta);
}

function openKakaoKeyModal() {
  const modal = document.getElementById("kakaoKeyModal");
  const input = document.getElementById("kakaoKeyInput");
  input.value = state.kakaoKey || "";
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  input.focus();
}

function closeKakaoKeyModal() {
  const modal = document.getElementById("kakaoKeyModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function bindEvents() {
  document.getElementById("islandSelect").addEventListener("change", (e) => {
    state.mapViewMode = "island";
    initIslandSimulation(Number(e.target.value));
  });

  document.getElementById("destSelect").addEventListener("change", (e) => {
    state.destId = e.target.value;
    state.needsRecenter = state.mapViewMode === "overview";
    updateSimulationAndMap();
  });

  document.getElementById("handoverSelect").addEventListener("change", (e) => {
    const candidates = buildHandoverCandidates(getSelectedIsland());
    state.handover = candidates[Number(e.target.value)] || candidates[0];
    document.getElementById("handoverNoteText").textContent = state.handover.note;
    updateSimulationAndMap();
  });


  document.getElementById("windToggle").addEventListener("change", (e) => {
    state.windEnabled = e.target.checked;
    if (state.windEnabled && (!state.wind || state.wind.islandRank !== state.selectedRank)) fetchWindForIsland(getSelectedIsland());
    else updateSimulationAndMap();
  });

  document.getElementById("btnWindRefresh").addEventListener("click", () => {
    if (!state.windEnabled) { state.windEnabled = true; document.getElementById("windToggle").checked = true; }
    fetchWindForIsland(getSelectedIsland());
  });


  document.getElementById("btnResetPoint").addEventListener("click", () => {
    state.origin = getDefaultOrigin(getSelectedIsland());
    updateSimulationAndMap();
  });

  const btnHeliLine = document.getElementById("btnToggleHeliLine");
  btnHeliLine.addEventListener("click", () => {
    state.showHeliLine = !state.showHeliLine;
    btnHeliLine.textContent = state.showHeliLine ? "헬기 경로: 표시" : "헬기 경로: 숨김";
    updateSimulationAndMap();
  });

  document.getElementById("btnFocusIsland").addEventListener("click", () => {
    state.mapViewMode = "island";
    state.needsRecenter = true;
    updateSimulationAndMap();
  });

  document.getElementById("btnFocusOverview").addEventListener("click", () => {
    state.mapViewMode = "overview";
    state.needsRecenter = true;
    updateSimulationAndMap();
  });

  document.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.addEventListener("click", () => { state.tableSort = btn.dataset.sort; renderTop20Table(); });
  });

  document.getElementById("islandSearchInput").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderTop20Table();
  });

  // (i) 정보 팝오버
  const infoBtn = document.getElementById("btnInfoToggle");
  const infoPopover = document.getElementById("infoPopover");
  const closeInfo = () => { infoPopover.classList.add("hidden"); infoBtn.setAttribute("aria-expanded", "false"); };
  document.getElementById("btnCloseInfoPopover").addEventListener("click", closeInfo);
  infoBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = infoPopover.classList.contains("hidden");
    infoPopover.classList.toggle("hidden", !isHidden);
    infoBtn.setAttribute("aria-expanded", String(isHidden));
  });
  document.addEventListener("click", (e) => {
    if (!infoPopover.contains(e.target) && !infoBtn.contains(e.target)) closeInfo();
  });

  // 카카오맵 키 모달
  document.getElementById("btnOpenKeyFromOverlay").addEventListener("click", openKakaoKeyModal);
  document.getElementById("btnCloseKeyModal").addEventListener("click", closeKakaoKeyModal);
  document.getElementById("kakaoKeyModal").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeKakaoKeyModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeKakaoKeyModal(); closeInfo(); }
  });
  document.getElementById("kakaoKeyInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("btnSaveAndLoadKakao").click();
  });

  document.getElementById("btnSaveAndLoadKakao").addEventListener("click", () => {
    const val = document.getElementById("kakaoKeyInput").value.trim();
    if (val) storageSet(STORAGE_KEY_KAKAO, val);
    else storageRemove(STORAGE_KEY_KAKAO);
    state.kakaoKey = val || (KAKAO_APP_KEY ? KAKAO_APP_KEY.trim() : "");
    closeKakaoKeyModal();
    loadKakaoMapSdk(state.kakaoKey);
  });

  document.getElementById("btnClearSavedKey").addEventListener("click", () => {
    storageRemove(STORAGE_KEY_KAKAO);
    document.getElementById("kakaoKeyInput").value = "";
    state.kakaoKey = KAKAO_APP_KEY ? KAKAO_APP_KEY.trim() : "";
    closeKakaoKeyModal();
    if (state.kakaoReady) location.reload();
    else loadKakaoMapSdk(state.kakaoKey);
  });
}

// 앱 시작
state.kakaoKey = getActiveKakaoKey();
renderTransportButtons();
renderDestSelect();
bindEvents();
initIslandSimulation(1);
setInterval(() => { if (state.windEnabled) fetchWindForIsland(getSelectedIsland()); }, 10 * 60 * 1000);
loadKakaoMapSdk(state.kakaoKey);
