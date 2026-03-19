# Quickstart Guide: ON-AIR Frontend

**Feature**: ON-AIR Frontend 프로젝트 구조
**Phase**: 1 (Quickstart)
**Date**: 2025-01-30
**Related**: [spec.md](./spec.md) | [plan.md](./plan.md) | [research.md](./research.md) | [data-model.md](./data-model.md)

---

## Overview

이 가이드는 개발자가 ON-AIR React 애플리케이션을 클론하고 즉시 개발을 시작할 수 있도록 돕습니다.

**예상 소요 시간**: 5-10분

---

## Prerequisites (사전 요구사항)

### 필수

- **Node.js**: 18.0.0 이상
- **npm**: 9.0.0 이상
- **Git**: 최신 버전

### 권장

- **VSCode**: 최신 버전 + 추천 확장 프로그램
  - ESLint
  - Prettier - Code formatter
  - TypeScript Vue Plugin (Volar)
  - Error Lens

### 버전 확인

```bash
node --version  # v18.0.0 이상이어야 함
npm --version   # v9.0.0 이상이어야 함
git --version
```

---

## Quick Start (빠른 시작)

### 1. 프로젝트 클론

```bash
# 저장소 클론
git clone <repository-url>
cd onair-frontend

# Feature 브랜치로 이동 (개발 중인 경우)
git checkout feature/onair-frontend-structure
```

### 2. 의존성 설치

```bash
npm install
```

**예상 시간**: 1-2분 (인터넷 속도에 따라 다름)

**설치되는 주요 패키지**:
- React 18.3+
- TypeScript 5.3+
- Vite 5.1+
- React Router v6
- Zustand 4.5+
- TanStack Query v5
- Emotion 11+
- Axios 1.6+

### 3. 환경 변수 설정

프로젝트 루트에 `.env.development` 파일 생성:

```bash
# .env.development
VITE_API_BASE_URL=http://localhost:8081/api
VITE_QUALITY_AGENT_URL=http://localhost:8008
```

**Note**: `.env.example` 파일이 있다면 복사하여 사용:

```bash
cp .env.example .env.development
```

### 4. 개발 서버 시작

```bash
npm run dev
```

**출력 예시**:
```
  VITE v5.1.0  ready in 324 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

브라우저에서 http://localhost:3000 접속 → 애플리케이션이 실행됩니다!

---

## Development Workflow (개발 워크플로우)

### 기본 작업 흐름

```bash
# 1. 최신 코드 가져오기
git pull origin feature/onair-frontend-structure

# 2. 의존성 업데이트 (package.json 변경 시)
npm install

# 3. 개발 서버 시작
npm run dev

# 4. 코드 수정 → 브라우저 자동 새로고침 (HMR)

# 5. 타입 체크
npm run type-check

# 6. 린트 체크
npm run lint

# 7. 테스트 실행
npm run test
```

### 새 Feature 작업 시

```bash
# 1. 새 feature 브랜치 생성
git checkout -b feature/my-new-feature

# 2. Feature 폴더 생성
mkdir -p src/features/my-new-feature/{components,hooks,stores,types,pages}

# 3. 개발 진행...

# 4. 커밋 전 체크
npm run type-check
npm run lint
npm run test

# 5. 커밋 및 푸시 (커밋 컨벤션 준수)
git add .
git commit -m "[FE]feat(feature-name): 기능 설명"
git push origin feature/my-new-feature
```

---

## Available Commands (사용 가능한 명령어)

### 개발

```bash
# 개발 서버 시작 (Hot Module Replacement)
npm run dev

# 특정 포트로 시작
npm run dev -- --port 3001

# 네트워크 노출 (다른 기기에서 접근 가능)
npm run dev -- --host
```

### 빌드

```bash
# 프로덕션 빌드
npm run build

# 빌드 결과물 미리보기
npm run preview
```

**빌드 출력**: `dist/` 디렉토리

### 타입 체크

```bash
# TypeScript 타입 체크
npm run type-check

# Watch 모드 (실시간 타입 체크)
npm run type-check:watch
```

### 린트 & 포맷

```bash
# ESLint 실행 (코드 품질 체크)
npm run lint

# ESLint 자동 수정
npm run lint:fix

# Prettier 실행 (코드 포맷팅)
npm run format

# Prettier 체크만 (CI용)
npm run format:check
```

### 테스트

```bash
# 모든 테스트 실행 (단일 실행)
npm run test

# Watch 모드 (실시간 테스트)
npm run test:watch

# UI 모드 (Vitest UI)
npm run test:ui

# 커버리지 리포트 생성
npm run test:coverage
```

### 유틸리티

```bash
# 번들 분석 (번들 크기 체크)
npm run build:analyze

# 의존성 업데이트 체크
npm outdated

# 캐시 클리어 (문제 발생 시)
rm -rf node_modules package-lock.json
npm install
```

---

## Project Structure (프로젝트 구조)

```
onair-frontend/
├── src/
│   ├── features/              # Feature-based modules
│   │   ├── auth/              # 인증 기능
│   │   ├── project-dashboard/ # 프로젝트 대시보드
│   │   ├── manual-dubbing/    # 매뉴얼 더빙
│   │   ├── custom-dubbing/    # 커스텀 더빙
│   │   └── result-comparison/ # 결과 비교
│   │
│   ├── shared/                # 공통 코드
│   │   ├── components/        # 공통 컴포넌트
│   │   ├── hooks/             # 공통 훅
│   │   ├── utils/             # 유틸리티 함수
│   │   └── types/             # 공통 타입
│   │
│   ├── api/                   # API 클라이언트
│   │   ├── client.ts          # Axios 인스턴스
│   │   ├── interceptors.ts    # 요청/응답 인터셉터
│   │   ├── endpoints/         # API 엔드포인트 함수
│   │   └── types/             # API 타입 정의
│   │
│   ├── stores/                # Zustand 전역 스토어
│   │   ├── authStore.ts       # 인증 상태
│   │   ├── themeStore.ts      # 테마 (다크/라이트)
│   │   └── uiStore.ts         # UI 상태 (사이드바, 모달)
│   │
│   ├── styles/                # 스타일 관련
│   │   ├── tokens/            # 디자인 토큰
│   │   ├── theme.ts           # Theme 객체
│   │   └── globalStyles.ts    # 전역 스타일
│   │
│   ├── routes/                # 라우팅 설정
│   │   ├── index.tsx          # Router setup
│   │   ├── ProtectedRoute.tsx # 인증 보호
│   │   └── routes.ts          # Route 상수
│   │
│   ├── App.tsx                # 루트 컴포넌트
│   └── main.tsx               # 엔트리 포인트
│
├── public/                    # 정적 파일
├── src/test/                  # 테스트 유틸리티
├── package.json
├── tsconfig.json              # TypeScript 설정
├── vite.config.ts             # Vite 설정
└── vitest.config.ts           # Vitest 설정
```

---

## Configuration Files (설정 파일 설명)

### `package.json`

프로젝트 메타데이터 및 의존성 관리

**주요 스크립트**:
- `dev`: 개발 서버 시작
- `build`: 프로덕션 빌드
- `test`: 테스트 실행
- `lint`: 린트 체크

### `tsconfig.json`

TypeScript 컴파일러 옵션

**주요 설정**:
```json
{
  "compilerOptions": {
    "strict": true,        // Strict 모드 활성화 (Constitution 준수)
    "target": "ES2020",
    "module": "ESNext",
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./src/*"]   // 절대 경로 import 설정
    }
  }
}
```

**사용 예시**:
```typescript
// ✅ 절대 경로 (권장)
import { Button } from '@/shared/components/Button';

// ❌ 상대 경로 (깊은 중첩 시 복잡)
import { Button } from '../../../shared/components/Button';
```

### `vite.config.ts`

Vite 빌드 도구 설정

**주요 설정**:
- React 플러그인
- Path alias (`@` → `src/`)
- 번들 최적화
- 개발 서버 옵션

### `.eslintrc.cjs`

ESLint 규칙 설정

**주요 규칙**:
- TypeScript 권장 규칙
- React hooks 규칙
- 임의 색상 사용 금지 (Constitution)
- Props drilling 3단계 제한 (Constitution)

### `.prettierrc`

Prettier 코드 포맷팅 규칙

**설정 예시**:
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 80
}
```

---

## Development Tips (개발 팁)

### 1. Hot Module Replacement (HMR)

Vite는 파일 저장 시 자동으로 브라우저를 새로고침합니다.

```typescript
// src/features/auth/pages/LoginPage.tsx 수정
export const LoginPage = () => {
  return <div>수정된 내용</div>; // 저장 → 브라우저 자동 업데이트!
};
```

### 2. TypeScript Path Alias

`@/`로 시작하는 절대 경로 사용:

```typescript
// ✅ 추천
import { useProjects } from '@/api/endpoints/projects.api';
import { Button } from '@/shared/components/Button';

// ❌ 비추천
import { useProjects } from '../../../api/endpoints/projects.api';
```

### 3. React DevTools

React DevTools 브라우저 확장 프로그램 설치 권장:
- 컴포넌트 트리 확인
- Props/State 디버깅
- 성능 프로파일링

### 4. TanStack Query DevTools

개발 모드에서 자동으로 활성화됩니다:

```typescript
// src/App.tsx에 이미 포함됨
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

<ReactQueryDevtools initialIsOpen={false} />
```

브라우저 우측 하단에 React Query 아이콘 표시 → 클릭하여 쿼리 상태 확인

### 5. Zustand DevTools

Redux DevTools 확장 프로그램으로 Zustand 디버깅:

```typescript
// src/stores/authStore.ts
import { devtools } from 'zustand/middleware';

export const useAuthStore = create(
  devtools((set) => ({ /* ... */ }), { name: 'AuthStore' })
);
```

---

## Troubleshooting (문제 해결)

### 문제 1: `npm install` 실패

**증상**:
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**해결**:
```bash
# 1. 캐시 클리어
npm cache clean --force

# 2. node_modules 삭제
rm -rf node_modules package-lock.json

# 3. 재설치
npm install
```

### 문제 2: 포트 이미 사용 중

**증상**:
```
Port 3000 is in use
```

**해결**:
```bash
# 방법 1: 다른 포트 사용
npm run dev -- --port 3001

# 방법 2: 해당 포트 프로세스 종료 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# 방법 2: 해당 포트 프로세스 종료 (Mac/Linux)
lsof -ti:3000 | xargs kill
```

### 문제 3: TypeScript 타입 오류

**증상**:
```
TS2307: Cannot find module '@/shared/components/Button'
```

**해결**:
```bash
# 1. VSCode TypeScript 서버 재시작
# Command Palette (Ctrl+Shift+P) → "TypeScript: Restart TS Server"

# 2. tsconfig.json 확인
# paths 설정이 올바른지 확인

# 3. VSCode 재시작
```

### 문제 4: HMR이 작동하지 않음

**증상**: 파일 저장해도 브라우저가 업데이트되지 않음

**해결**:
```bash
# 1. 개발 서버 재시작
npm run dev

# 2. 브라우저 캐시 클리어
# Chrome: Ctrl+Shift+Delete

# 3. Vite 캐시 클리어
rm -rf node_modules/.vite
```

### 문제 5: 백엔드 API 연결 실패

**증상**:
```
Network Error: Failed to fetch
```

**해결**:
```bash
# 1. .env.development 확인
cat .env.development
# VITE_API_BASE_URL이 올바른지 확인

# 2. 백엔드 서버 실행 확인
curl http://localhost:8081/api/health

# 3. CORS 설정 확인 (백엔드 담당자에게 요청)
```

---

## Git Commit Convention (커밋 규칙)

프로젝트 전체에 적용되는 커밋 메시지 규칙입니다.

### 커밋 메시지 형식

```
[자기분야 파트]<타입>(<스코프>): <주제>

본문 내용 (선택)

바닥글 (선택 - 이슈 연결 등)
```

### 예시

```bash
# Feature 추가
git commit -m "[FE]feat(auth): 로그인 페이지 구현

- LoginPage 컴포넌트 생성
- useAuthStore 연동
- 폼 유효성 검사 추가

Closes #123"

# 버그 수정
git commit -m "[FE]fix(api): 토큰 갱신 무한 루프 수정"

# 설정 변경
git commit -m "[FE]chore(config): Vite 환경 변수 추가"
```

### 타입 (Type)

| 타입 | 설명 |
|------|------|
| `feat` | 새로운 기능 추가 |
| `fix` | 버그 수정 |
| `docs` | 문서 수정 |
| `style` | 코드 포맷팅 (세미콜론, 들여쓰기 등) |
| `refactor` | 코드 리팩토링 |
| `test` | 테스트 코드 추가/수정 |
| `chore` | 빌드 설정, 패키지 설치 등 |
| `perf` | 성능 개선 |
| `ci` | CI/CD 설정 |

### 스코프 (Scope)

| 스코프 | 설명 |
|--------|------|
| `auth` | 인증 관련 |
| `dashboard` | 대시보드 관련 |
| `dubbing` | 더빙 기능 관련 |
| `api` | API 관련 |
| `ui` | UI 컴포넌트 관련 |
| `config` | 설정 파일 관련 |

---

## Next Steps (다음 단계)

### 1. Constitution 읽기

프로젝트 원칙 이해:
```bash
cat .specify/memory/constitution.md
```

**주요 원칙**:
- TypeScript strict 모드
- 상태 분리 (Zustand vs TanStack Query)
- 100ms 인터랙티브 피드백
- 성능 목표 (FCP < 1.5s, 번들 < 500KB)

### 2. 예제 컴포넌트 작성

간단한 페이지 만들기:
```bash
mkdir -p src/features/test-feature/pages
```

```typescript
// src/features/test-feature/pages/TestPage.tsx
export const TestPage = () => {
  return (
    <div>
      <h1>My First Page</h1>
    </div>
  );
};
```

### 3. 라우트 추가

```typescript
// src/routes/index.tsx
import { lazy } from 'react';

const TestPage = lazy(() => import('@/features/test-feature/pages/TestPage'));

// routes 배열에 추가
{
  path: '/test',
  element: <TestPage />,
  protected: false,
}
```

### 4. API 연동 테스트

```typescript
// src/api/endpoints/test.api.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../client';

export const useTestQuery = () => {
  return useQuery({
    queryKey: ['test'],
    queryFn: () => apiClient.get('/test'),
  });
};
```

### 5. 테스트 작성

```typescript
// src/features/test-feature/pages/TestPage.test.tsx
import { render, screen } from '@testing-library/react';
import { TestPage } from './TestPage';

describe('TestPage', () => {
  it('renders heading', () => {
    render(<TestPage />);
    expect(screen.getByText('My First Page')).toBeInTheDocument();
  });
});
```

---

## Resources (참고 자료)

### 공식 문서

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [React Router](https://reactrouter.com/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Zustand](https://docs.pmnd.rs/zustand)
- [Emotion](https://emotion.sh/)
- [Vitest](https://vitest.dev/)

### 프로젝트 문서

- [Constitution](../../.specify/memory/constitution.md)
- [Spec Document](./spec.md)
- [Plan Document](./plan.md)
- [Research Document](./research.md)
- [Data Model](./data-model.md)
- [API Contracts](./contracts/)

### 유용한 도구

- [React DevTools](https://react.dev/learn/react-developer-tools)
- [Redux DevTools](https://github.com/reduxjs/redux-devtools) (Zustand 디버깅)
- [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/)

---

## Support (지원)

문제가 발생하면:

1. **이 문서의 Troubleshooting 섹션 확인**
2. **팀 채널에 질문** (Slack, Discord 등)
3. **Issue 생성** (GitHub Issues)

---

**Happy Coding! 🚀**
