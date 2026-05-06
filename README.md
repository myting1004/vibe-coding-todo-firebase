# vibe-coding-todo-firebase

HTML / CSS / JavaScript 와 Firebase Realtime Database 로 만든 간단한 할일(Todo) 앱.

## 기능

- 할일 추가 / 수정 / 삭제
- 완료 토글 (체크박스)
- Firebase Realtime Database 실시간 동기화 (`onValue`)
- 통계 표시 (전체 / 완료 개수)

## 기술 스택

- HTML / CSS / Vanilla JavaScript (ES Module)
- [Firebase Realtime Database](https://firebase.google.com/docs/database) (CDN, v12.12.1)

## 실행 방법

ES Module 과 Firebase SDK 는 `file://` 에서는 CORS 로 막히므로 로컬 서버로 띄워야 합니다.

```bash
python3 -m http.server 8000
```

브라우저에서 [http://localhost:8000](http://localhost:8000) 접속.

## Firebase 설정

`app.js` 의 `firebaseConfig` 값과 `databaseURL` 은 본인 Firebase 프로젝트의 값으로 교체해야 합니다.

Realtime Database 규칙 예시 (학습용 — 운영에서는 Authentication 필수):

```json
{
  "rules": {
    "todos": {
      ".read": true,
      ".write": true,
      ".indexOn": ["createdAt"]
    }
  }
}
```

## 파일 구조

```
.
├── index.html   # 마크업 + 항목 템플릿
├── styles.css   # 스타일
├── app.js       # Firebase RTDB CRUD + 렌더링
└── README.md
```
