# Robot Experiment Manager

**Robot Experiment Manager**는 로봇 및 Physical AI 연구 과정에서 수행하는 실험 데이터를 등록하고 관리하기 위한 웹 서비스입니다.

실험 정보와 알고리즘, 성능 지표, 실행 시간 및 실험 상태를 기록하여 여러 실험의 진행 상황과 결과를 체계적으로 관리할 수 있습니다.

## 1. 프로젝트 개요

- **프로젝트명:** Robot Experiment Manager
- **개발 형태:** 개인 프로젝트
- **개발 목적:** 로봇 실험 데이터 및 진행 상황 관리
- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Database:** Firebase Cloud Firestore
- **Authentication:** Firebase Authentication
- **Deployment:** JCloud, Ubuntu, Nginx

## 2. 주요 기능

### 사용자 인증
- Firebase Authentication 기반 회원가입 및 로그인
- 서버 측 Firebase ID Token 검증
- 인증되지 않은 사용자의 실험 API 접근 차단

### 실험 관리
- 실험 등록, 조회, 수정, 삭제
- 사용자별 실험 데이터 분리
- 로봇 종류 및 알고리즘 정보 관리
- 실험 설명과 파라미터 기록

### 실험 결과 관리
- 정확도(Accuracy) 기록
- 실행 시간(Execution Time) 기록
- 결과 메모(Result Notes) 관리

### 실험 상태 관리
- Pending
- In Progress
- Completed
- Failed
- Cancelled

허용된 상태 전이 규칙에 따라 실험 상태를 변경하며, 유효하지 않은 상태 변경 요청은 서버에서 거부합니다.

## 3. 기술 스택

| 구분 | 기술 |
|---|---|
| Frontend | React 19, Vite 8 |
| Backend | Node.js, Express 5 |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| Admin SDK | Firebase Admin SDK |
| Testing | Node.js Test Runner, Playwright |
| Deployment | Ubuntu, Nginx, JCloud |

## 4. 시스템 아키텍처

```text
User
  |
  v
React Frontend (Vite)
  |
  v
Nginx Web Server
  |
  v
Express Backend
  |
  +-- Authentication Middleware
  |
  +-- Experiment Routes
  |
  +-- Experiment Services
  |
  +-- Experiment Repository
  |
  v
Firebase Admin SDK
  |
  v
Cloud Firestore
```

Firebase Authentication을 통해 사용자를 인증하고, 백엔드에서 Firebase Admin SDK로 ID Token을 검증합니다.

실험 데이터는 사용자 UID를 기준으로 Firestore의 사용자별 하위 컬렉션에 저장합니다.

## 5. 프로젝트 구조

```text
robot-experiment-manager/
├── public/
├── src/
│   ├── App.jsx
│   ├── firebase.js
│   └── ...
├── server/
│   ├── firebaseAdmin.js
│   ├── index.js
│   ├── middleware/
│   │   └── requireAuth.js
│   ├── repositories/
│   │   └── ExperimentRepository.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── experimentRoutes.js
│   └── services/
│       └── ExperimentService.js
├── tests/
│   ├── authorization.integration.test.js
│   ├── experimentStatus.integration.test.js
│   ├── experimentStatus.test.js
│   ├── experimentValidation.test.js
│   ├── firestoreEmulator.test.js
│   └── e2e/
│       ├── auth.spec.js
│       └── experiment-crud.spec.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 6. 설치 및 실행 방법

### 6.1 사전 요구 사항

- Node.js
- npm
- Firebase 프로젝트
- Firebase Authentication 및 Cloud Firestore 설정

### 6.2 프로젝트 설치

```bash
git clone https://github.com/ayeonjang/robot-experiment-manager.git

cd robot-experiment-manager

npm install
```

### 6.3 환경 변수 설정

프로젝트 루트에 `.env` 파일을 만들고 백엔드 Firebase Admin 인증 정보를 설정합니다.

```env
GOOGLE_APPLICATION_CREDENTIALS=서비스계정JSON파일경로
```

프로젝트 루트에 `.env.local` 파일을 만들고 Firebase 프론트엔드 설정을 입력합니다.

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

실제 Firebase 설정값은 Firebase 프로젝트에서 확인할 수 있습니다.

서비스 계정 JSON 파일과 실제 환경 변수 파일은 GitHub에 업로드하지 않습니다.

### 6.4 Frontend 실행

```bash
npm run dev
```

Vite 개발 서버에서 프론트엔드를 실행합니다.

### 6.5 Backend 실행

```bash
npm run server
```

Express 서버는 기본적으로 포트 3000에서 실행됩니다.

서버 상태 확인:

```text
http://localhost:3000/api/health
```

정상 실행 시 HTTP 200 응답을 반환합니다.

## 7. 데이터베이스 구조

Cloud Firestore는 사용자별 실험 하위 컬렉션을 사용합니다.

```text
users
 └── {userId}
      └── experiments
           └── {experimentId}
                ├── name
                ├── robotType
                ├── algorithm
                ├── description
                ├── parameters
                ├── accuracy
                ├── executionTime
                ├── resultNotes
                ├── status
                └── date
```

각 사용자의 실험 데이터는 해당 사용자의 UID 경로 아래에 저장됩니다.

## 8. API 명세

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | 서버 상태 확인 |
| GET | `/api/auth/me` | 로그인 사용자 인증 확인 |
| GET | `/api/experiments` | 실험 목록 조회 |
| GET | `/api/experiments/:id` | 실험 상세 조회 |
| POST | `/api/experiments` | 실험 등록 |
| PUT | `/api/experiments/:id` | 실험 정보 수정 |
| PATCH | `/api/experiments/:id/status` | 실험 상태 변경 |
| DELETE | `/api/experiments/:id` | 실험 삭제 |

인증이 필요한 API는 Firebase ID Token을 Authorization Bearer 헤더로 전달해야 합니다.

## 9. 테스트 방법

### 9.1 Backend 테스트

```bash
npm test
```

Node.js 내장 Test Runner를 사용하여 입력값 검증, 상태 전이, Firestore CRUD, 인증 및 사용자별 데이터 접근 권한 등을 테스트합니다.

인증 통합 테스트 실행:

```bash
npm run test:integration
```

### 9.2 Playwright E2E 테스트

```bash
npx playwright test
```

실제 브라우저 환경에서 로그인 및 실험 등록, 수정, 상태 변경, 삭제 기능을 검증합니다.

테스트를 실행하기 전에 프로젝트에서 사용하는 Firebase Authentication Emulator, Firestore Emulator 및 백엔드 서버가 테스트 환경에 맞게 실행되어 있어야 합니다.

## 10. 배포 정보

- **Deployment Platform:** JCloud
- **Operating System:** Ubuntu
- **Web Server:** Nginx
- **Backend Runtime:** Node.js
- **Process Management:** systemd

서비스 주소:

http://s.jedutools.io:21229

Nginx를 통해 프론트엔드 정적 파일을 제공하고 백엔드 API 요청을 Express 서버로 전달하도록 구성했습니다.

systemd를 사용하여 백엔드 서버를 서비스로 실행하도록 구성했습니다.

## 11. 보안 및 데이터 관리

- Firebase Authentication을 통한 사용자 인증
- Firebase Admin SDK를 이용한 서버 측 ID Token 검증
- 사용자 UID 기반 데이터 접근 분리
- 서버 측 입력값 검증
- 허용되지 않은 실험 상태 변경 차단
- 환경 변수 및 서비스 계정 인증 파일의 Git 추적 제외

## 12. 개발 및 테스트 참고 사항

- 로컬 개발 환경에서는 Firebase Authentication Emulator를 사용합니다.
- 실험 상태 변경은 전용 API를 통해 처리합니다.
- Firestore Transaction을 이용하여 초기 샘플 데이터 중복 등록을 방지하고 상태 변경 시 현재 상태를 확인합니다.
- 테스트 과정에서 생성한 임시 계정과 실험 데이터는 테스트 종료 후 정리하도록 구성했습니다.

---

**Project:** Robot Experiment Manager
**Repository:** https://github.com/ayeonjang/robot-experiment-manager
