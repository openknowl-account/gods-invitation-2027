/*
 * 프로젝트 설정 파일
 * 1) departmentGroups에 실제 국 / 그룹 / 순 목록을 입력하세요.
 * 2) appsScriptUrl에 배포한 Google Apps Script 웹 앱 URL을 입력하세요.
 */
window.INVITATION_CONFIG = {
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbytJX7ql6HY0Kh0_RwBjIKcRB8yBeO8zEI2QUQr_Lw_4q2Au5oy21bufAeQnml6Ea72pQ/exec",
  departmentGroups: {
    // 예시 형식 (실제 명단으로 교체 필요)
    // "청년 1국": { "A그룹": ["1순", "2순"], "B그룹": ["1순"] },
    // "청년 2국": { "C그룹": ["1순", "2순"] }
  }
};
