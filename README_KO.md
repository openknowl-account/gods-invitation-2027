# GOD'S INVITATION · KEYS TO HEAVEN 2027

기존 사이트와 완전히 분리된 신규 웹사이트입니다. 기존 사이트/저장소는 수정하지 않습니다.

## 포함 파일
- `index.html`, `styles.css`, `app.js`: 모바일 우선 웹페이지
- `assets/*.webp`: 글자가 없는 질감·소품 이미지 (종이, 린넨, 인장, 올리브, 열쇠)
- `config.js`: 실제 국·그룹·순 목록, Apps Script 웹 앱 URL, 1·2주차 일정표 설정
- `Code.gs`: 전달받은 Google 스프레드시트에 응답을 저장하는 Apps Script 코드

## 이미 반영된 설정
- Google 스프레드시트 ID: `1GWB34ZokMhOjQbJ-wp8CjB55R4BUPHw10qRdGDJnCJY`
- 응답 탭 이름: `응답`
- 저장 항목: 제출일시, 이름, 기수, 국, 그룹, 순, 하나님께 드리는 믿음의 답장

## 남은 설정
1. Google 스프레드시트에서 `확장 프로그램 > Apps Script`를 엽니다.
2. 편집기에 있는 기본 코드를 지우고 이 폴더의 `Code.gs` 전체 내용을 붙여넣고 저장합니다.
3. `배포 > 새 배포 > 웹 앱`을 선택합니다.
4. 실행 사용자: 본인 / 액세스 권한: 링크 응답자가 제출할 수 있는 범위로 설정합니다. 조직의 보안 정책에 따라 '모든 사용자' 옵션이 보이지 않을 수 있습니다.
5. 배포 후 표시되는 웹 앱 URL(`/exec`로 끝나는 주소)을 복사합니다.
6. `config.js`의 `appsScriptUrl`에는 이미 배포한 웹 앱 URL이 반영되어 있습니다.
7. 실제 국·그룹·순 데이터를 `departmentGroups`에 입력합니다.
8. 테스트 제출 후 지정한 스프레드시트의 `응답` 탭에 새 행이 생기는지 확인합니다.

## 소속 목록 설정 예시
```js
window.INVITATION_CONFIG = {
  appsScriptUrl: "https://script.google.com/macros/s/배포ID/exec",
  departmentGroups: {
    "청년 1국": {
      "A그룹": ["1순", "2순"],
      "B그룹": ["1순"]
    },
    "청년 2국": {
      "C그룹": ["1순", "2순"]
    }
  }
};
```

## GitHub Pages 배포
1. 새 저장소 `gods-invitation-2027`의 `main` 브랜치 루트에 이 압축 파일의 **내용물 전체**를 업로드합니다. ZIP 파일 자체만 올리면 웹사이트가 실행되지 않습니다.
2. 저장소 `Settings > Pages`로 이동합니다.
3. `Deploy from a branch`를 선택하고 Branch `main`, Folder `/ (root)`로 지정한 뒤 Save를 누릅니다.
4. 배포가 끝나면 `https://openknowl-account.github.io/gods-invitation-2027/` 형태의 새 주소가 만들어집니다.

## 개인정보 및 제출 관련 주의
응답자는 이름·기수·소속·기도문을 입력합니다. 스프레드시트 공유 권한은 운영자만 접근할 수 있도록 제한하세요. Apps Script 웹 앱을 공개 배포하면 URL을 아는 사람이 제출할 수 있으므로 URL을 공개적으로 공유해도 되는지 검토해야 합니다.

현재 프런트엔드는 Apps Script에 `no-cors` 방식으로 전송합니다. 이 방식은 브라우저가 서버의 저장 성공 응답을 읽지 못하므로, 완료 화면만 보고 저장 성공을 단정하지 말고 반드시 테스트 응답이 시트에 추가되는지 확인해야 합니다.
