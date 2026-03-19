# Figma Integration Guide: 디자인 토큰 및 코드 통합

**Feature**: ON-AIR Frontend 프로젝트 구조
**Date**: 2025-01-30
**Related**: [tasks.md](./tasks.md) | [research.md](./research.md)

---

## Overview

이 문서는 Figma 디자인을 React 프로젝트에 통합하는 방법을 설명합니다. 디자인 토큰(색상, 간격, 타이포그래피)과 Figma에서 생성된 컴포넌트 코드를 프로젝트에 적용하는 과정을 다룹니다.

**참고**: Figma 통합은 **Phase 2 (별도 Feature)** 에서 진행되며, 이 문서는 준비 가이드입니다.

---

## 1. Figma 토큰 통합 시기 및 위치

### 시기

**Task 4.1 (디자인 토큰 정의)** 진행 시 Figma 토큰을 참조합니다.

- Phase 4 (Day 4-5) 중 진행
- 프로젝트 스캐폴딩, 라우팅, 상태 관리가 완료된 후

### 위치

```
src/styles/
├── tokens/               # 디자인 토큰 (Figma → TypeScript 변환)
│   ├── colors.ts        # 색상 토큰
│   ├── spacing.ts       # 간격 토큰
│   ├── typography.ts    # 타이포그래피 토큰
│   ├── effects.ts       # 그림자, 블러 등
│   └── index.ts         # 모든 토큰 export
│
├── figma/               # Figma 생성 코드 (원본 보관용)
│   ├── variables.css    # Figma Variables export
│   ├── tokens.json      # Figma Tokens 플러그인 export
│   └── README.md        # Figma 파일 정보
│
├── theme.ts             # Theme 객체 (tokens 통합)
└── globalStyles.ts      # 전역 스타일
```

---

## 2. Figma 토큰 추출 방법

### Option 1: Figma Variables Export (권장) ⭐

**장점**:
- Figma 네이티브 기능 (플러그인 불필요)
- Variables를 사용하면 자동 동기화 가능
- JSON 또는 CSS로 export 가능

**단계**:

1. **Figma Variables 설정**
   ```
   Figma 파일 열기
   → 우측 패널 "Local variables" 클릭
   → Color, Number, String variables 정의
   ```

2. **Export**
   ```
   Variables 패널 → 우클릭 → Export variables
   → JSON 또는 CSS 선택
   → 다운로드
   ```

3. **프로젝트에 저장**
   ```bash
   # 다운로드한 파일을 프로젝트에 복사
   cp ~/Downloads/figma-variables.json src/styles/figma/variables.json
   ```

4. **TypeScript로 변환**
   ```typescript
   // scripts/convert-figma-tokens.ts (별도 스크립트)
   import figmaVariables from '../src/styles/figma/variables.json';

   // JSON → TypeScript 변환 로직
   export const convertFigmaTokens = () => {
     // colors 추출
     const colors = {
       primary: figmaVariables.colors.primary,
       // ...
     };

     // spacing 추출
     const spacing = {
       xs: `${figmaVariables.spacing.xs}px`,
       // ...
     };

     return { colors, spacing };
   };
   ```

---

### Option 2: Figma Tokens 플러그인 (고급 사용자용)

**플러그인**: [Figma Tokens (formerly Design Tokens)](https://www.figma.com/community/plugin/843461159747178978)

**장점**:
- 더 세밀한 토큰 관리
- GitHub 동기화 지원
- Style Dictionary 통합 가능

**단점**:
- 설정 복잡도 높음
- 플러그인 의존성

**단계**:

1. **플러그인 설치**
   ```
   Figma → Plugins → Browse all plugins → "Figma Tokens" 검색 → Install
   ```

2. **Tokens 정의**
   ```
   Plugins → Figma Tokens → Create token sets

   Token Sets:
   - Core (기본 토큰)
   - Light (라이트 테마)
   - Dark (다크 테마)
   ```

3. **Export**
   ```
   Figma Tokens 플러그인 → Export → JSON
   ```

4. **Style Dictionary로 변환 (권장)**

   **설치**:
   ```bash
   npm install -D style-dictionary
   ```

   **설정** (`style-dictionary.config.js`):
   ```javascript
   module.exports = {
     source: ['src/styles/figma/tokens.json'],
     platforms: {
       ts: {
         transformGroup: 'js',
         buildPath: 'src/styles/tokens/',
         files: [
           {
             destination: 'colors.ts',
             format: 'javascript/es6',
             filter: (token) => token.type === 'color',
           },
           {
             destination: 'spacing.ts',
             format: 'javascript/es6',
             filter: (token) => token.type === 'spacing',
           },
         ],
       },
     },
   };
   ```

   **실행**:
   ```bash
   npx style-dictionary build
   ```

   **결과**: `src/styles/tokens/colors.ts`, `spacing.ts` 자동 생성!

---

### Option 3: 수동 추출 (빠른 시작용)

**장점**:
- 가장 간단
- 추가 도구 불필요

**단점**:
- 수동 작업 필요
- Figma 변경 시 수동 업데이트 필요

**단계**:

1. **Figma에서 Inspect**
   ```
   디자인 요소 선택 → 우측 Inspect 패널 확인
   ```

2. **수동으로 TypeScript 파일 작성**
   ```typescript
   // src/styles/tokens/colors.ts
   export const darkColors = {
     primary: '#4F46E5',        // Figma에서 확인한 값
     secondary: '#10B981',
     background: '#0A0A0A',
     // ...
   };
   ```

---

## 3. 추천 워크플로우 (프로젝트 상황별)

### Scenario A: 디자인 시스템이 이미 Figma에 완성됨

**추천**: Option 1 (Figma Variables Export) + Style Dictionary

**이유**:
- Figma Variables는 네이티브 기능이라 안정적
- Style Dictionary로 자동 변환하면 수동 작업 최소화
- 디자인 변경 시 재export → 재빌드만 하면 됨

**워크플로우**:
```
Figma Variables 정의
  ↓
Export to JSON
  ↓
Style Dictionary build
  ↓
src/styles/tokens/*.ts 자동 생성
  ↓
theme.ts에서 import
```

---

### Scenario B: 디자인 시스템이 개발 중 (현재 프로젝트)

**추천**: Option 3 (수동 추출) → 나중에 Option 1로 마이그레이션

**이유**:
- 초기에는 수동으로 빠르게 시작
- 디자인이 확정되면 Figma Variables로 전환

**워크플로우**:
```
Phase 1-3: 수동 토큰 정의 (colors.ts, spacing.ts 직접 작성)
  ↓
Phase 2 (별도 Feature): 디자인 확정 후
  ↓
Figma Variables + Style Dictionary 도입
  ↓
자동화된 토큰 관리
```

---

### Scenario C: 복잡한 토큰 관리 필요 (테마 여러 개, 브랜드 여러 개)

**추천**: Option 2 (Figma Tokens 플러그인) + Style Dictionary + GitHub Actions

**이유**:
- Token Sets으로 다중 테마 관리 용이
- GitHub 동기화로 버전 관리
- CI/CD에서 자동 빌드

---

## 4. Style Dictionary 설정 (권장 도구)

### Style Dictionary란?

Amazon이 만든 오픈소스 도구로, 디자인 토큰을 다양한 플랫폼(Web, iOS, Android)에 맞게 변환합니다.

**공식 사이트**: https://amzn.github.io/style-dictionary/

### 설치 및 설정

```bash
npm install -D style-dictionary
```

**설정 파일** (`style-dictionary.config.js`):
```javascript
module.exports = {
  source: ['src/styles/figma/tokens/**/*.json'],
  platforms: {
    // TypeScript 출력
    ts: {
      transformGroup: 'js',
      buildPath: 'src/styles/tokens/',
      files: [
        {
          destination: 'colors.ts',
          format: 'javascript/es6',
          filter: (token) => token.attributes.category === 'color',
        },
        {
          destination: 'spacing.ts',
          format: 'javascript/es6',
          filter: (token) => token.attributes.category === 'spacing',
        },
        {
          destination: 'typography.ts',
          format: 'javascript/es6',
          filter: (token) => token.attributes.category === 'typography',
        },
      ],
    },
  },
};
```

**package.json 스크립트 추가**:
```json
{
  "scripts": {
    "tokens:build": "style-dictionary build",
    "tokens:watch": "nodemon --watch src/styles/figma --exec 'npm run tokens:build'"
  }
}
```

**실행**:
```bash
npm run tokens:build
```

---

## 5. Figma Make 베이스 코드 추가 시기 및 위치 ⭐

### Figma Make란?

Figma에서 디자인을 HTML/CSS/React 코드로 자동 변환해주는 기능입니다.
- **Figma Dev Mode**: Figma 내장 기능
- **Figma to Code 플러그인**: 서드파티 플러그인
- **Anima 플러그인**: React/Vue 코드 생성

### 추가 시기

**Phase 6 (기본 컴포넌트 구현 시작) 또는 그 이후**

```
Phase 1-3: 인프라 구축 (스캐폴딩, 라우팅, 상태 관리)
Phase 4: 테마 시스템 (토큰만 먼저)
Phase 5: API 클라이언트
Phase 6: 기본 컴포넌트 ← 🎯 이때 Figma Make 코드 추가!
```

### 추가 위치 및 사용 방법

#### Step 1: Figma Make 코드를 원본 보관 디렉토리에 저장

```
src/styles/figma/
├── base-components/          ← Figma Make 원본 코드 저장
│   ├── Button.tsx           (Figma가 생성한 코드)
│   ├── Input.tsx
│   ├── Modal.tsx
│   ├── Card.tsx
│   └── styles.css           (Figma가 생성한 CSS)
│
└── README.md                (Figma 파일 정보)
```

**명령어**:
```bash
# Figma Make에서 다운로드 받은 파일을 복사
cp -r ~/Downloads/figma-export/* src/styles/figma/base-components/
```

#### Step 2: 실제 컴포넌트 구현 시 참조하여 변환

Figma Make 코드를 **그대로 사용하지 않고**, 프로젝트 구조에 맞게 **변환**합니다.

**이유**:
- Figma Make 코드는 보통 인라인 스타일 또는 CSS 모듈 사용
- 우리 프로젝트는 **Emotion (CSS-in-JS) + Theme 시스템** 사용
- Props 타입, 접근성, 테스트 등 추가 작업 필요

**변환 예시**:

```tsx
// ❌ src/styles/figma/base-components/Button.tsx (Figma Make 원본)
function Button() {
  return (
    <button style={{
      backgroundColor: '#4F46E5',
      padding: '12px 24px',
      borderRadius: '8px',
      color: '#FFFFFF',
    }}>
      Click me
    </button>
  );
}
```

```tsx
// ✅ src/shared/components/Button/Button.tsx (프로젝트 구조에 맞게 변환)
import styled from '@emotion/styled';

interface ButtonProps {
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
  onClick?: () => void;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  children,
  onClick
}) => {
  return (
    <StyledButton variant={variant} onClick={onClick}>
      {children}
    </StyledButton>
  );
};

const StyledButton = styled.button<{ variant: string }>`
  /* Figma Make 코드의 스타일을 Theme token으로 변환 */
  background: ${({ theme, variant }) =>
    variant === 'primary' ? theme.colors.primary : theme.colors.secondary
  };
  padding: ${({ theme }) => theme.spacing.md}; /* 12px → theme.spacing.md */
  border-radius: ${({ theme }) => theme.borderRadius.md}; /* 8px → theme.borderRadius.md */
  color: ${({ theme }) => theme.colors.text};
`;
```

### 작업 프로세스

#### Task 6.1 (Button 컴포넌트) 진행 시:

1. **Figma Make 코드 확인**
   ```bash
   cat src/styles/figma/base-components/Button.tsx
   ```

2. **스타일 값 추출**
   ```
   backgroundColor: '#4F46E5'  → theme.colors.primary
   padding: '12px 24px'        → theme.spacing.md
   borderRadius: '8px'         → theme.borderRadius.md
   ```

3. **프로젝트 구조로 구현**
   ```bash
   # Task 6.1에서 작업
   src/shared/components/Button/
   ├── Button.tsx        ← Emotion + Theme으로 구현
   ├── Button.test.tsx   ← 테스트 추가
   └── index.ts          ← Export
   ```

4. **Figma Make 코드는 참조용으로 보관**
   ```
   src/styles/figma/base-components/Button.tsx (삭제하지 않고 보관)
   ```

### 변환 체크리스트

Figma Make 코드 → 프로젝트 컴포넌트로 변환 시:

- [ ] 인라인 스타일 → Emotion styled 변환
- [ ] 하드코딩된 색상 → theme.colors 사용
- [ ] 하드코딩된 간격 → theme.spacing 사용
- [ ] Props 타입 정의 추가
- [ ] variant, size 등 prop 지원 추가
- [ ] 접근성 (a11y) 속성 추가
- [ ] 인터랙션 상태 (hover, active, disabled) 추가
- [ ] 100ms 피드백 (transition) 추가
- [ ] 테스트 코드 작성

---

## 6. Figma 컴포넌트 코드 통합 (Figma Dev Mode)

> **Note**: 이 섹션은 Figma Dev Mode에서 실시간으로 코드를 확인하는 방법입니다.
> Figma Make로 이미 다운로드 받았다면 위의 Section 5를 참조하세요.

### Figma Dev Mode란?

Figma의 개발자 전용 모드로, 컴포넌트 코드를 자동 생성합니다.

**활성화**:
```
Figma 파일 → 우측 상단 "Dev Mode" 토글
```

### 코드 생성

1. **컴포넌트 선택**
   ```
   Dev Mode에서 컴포넌트 선택
   → 우측 패널 "Code" 탭
   → Framework 선택: React
   ```

2. **생성된 코드 확인**
   ```tsx
   // Figma가 자동 생성한 코드 예시
   function Button(props) {
     return (
       <button style={{
         backgroundColor: 'var(--color-primary)',
         padding: 'var(--spacing-md)',
       }}>
         {props.label}
       </button>
     );
   }
   ```

3. **프로젝트에 적용**
   ```tsx
   // src/shared/components/Button/Button.tsx
   import styled from '@emotion/styled';

   export const Button = styled.button`
     background: ${({ theme }) => theme.colors.primary};
     padding: ${({ theme }) => theme.spacing.md};
     /* Figma 코드를 Emotion으로 변환 */
   `;
   ```

---

## 6. 실전 예시: Task 4.1 수행 시

### 상황

Task 4.1 (디자인 토큰 정의)을 진행 중입니다. Figma 디자인이 준비되어 있습니다.

### 단계별 작업

#### Step 1: Figma에서 토큰 Export

```bash
# Figma Variables → Export → JSON
# 다운로드한 파일 → 프로젝트에 복사
cp ~/Downloads/on-air-tokens.json src/styles/figma/tokens.json
```

#### Step 2: Style Dictionary 설정

```bash
npm install -D style-dictionary

# style-dictionary.config.js 생성 (위 예시 참고)
```

#### Step 3: 토큰 빌드

```bash
npm run tokens:build
```

**결과**:
```
src/styles/tokens/
├── colors.ts       ✅ 자동 생성!
├── spacing.ts      ✅ 자동 생성!
└── typography.ts   ✅ 자동 생성!
```

#### Step 4: Theme 객체에 통합

```typescript
// src/styles/theme.ts
import { darkColors, lightColors } from './tokens/colors';
import { spacing } from './tokens/spacing';
import { typography } from './tokens/typography';

export const createTheme = (mode: 'dark' | 'light'): Theme => ({
  colors: mode === 'dark' ? darkColors : lightColors,
  spacing,
  typography,
  // ...
});
```

#### Step 5: 검증

```typescript
// src/shared/components/Button/Button.tsx
const StyledButton = styled.button`
  background: ${({ theme }) => theme.colors.primary}; // ✅ Figma 토큰 사용!
  padding: ${({ theme }) => theme.spacing.md};        // ✅ Figma 토큰 사용!
`;
```

---

## 7. 토큰 자동 동기화 (고급)

### GitHub Actions로 자동화

**`.github/workflows/figma-tokens.yml`**:
```yaml
name: Sync Figma Tokens

on:
  workflow_dispatch: # 수동 트리거
  schedule:
    - cron: '0 0 * * *' # 매일 자정

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm install

      - name: Fetch Figma Tokens
        env:
          FIGMA_TOKEN: ${{ secrets.FIGMA_TOKEN }}
          FIGMA_FILE_KEY: ${{ secrets.FIGMA_FILE_KEY }}
        run: |
          # Figma API로 토큰 가져오기
          curl -H "X-Figma-Token: $FIGMA_TOKEN" \
            "https://api.figma.com/v1/files/$FIGMA_FILE_KEY/variables/local" \
            -o src/styles/figma/tokens.json

      - name: Build tokens
        run: npm run tokens:build

      - name: Create PR
        uses: peter-evans/create-pull-request@v5
        with:
          commit-message: '[FE]chore(tokens): Figma 토큰 자동 동기화'
          branch: update-figma-tokens
          title: 'Figma 토큰 자동 업데이트'
```

---

## 8. 문제 해결 (Troubleshooting)

### 문제 1: Figma 토큰과 코드 토큰 형식 불일치

**증상**:
```json
// Figma export
{ "color-primary": "#4F46E5" }

// 필요한 형식
{ "primary": "#4F46E5" }
```

**해결**: Style Dictionary transformer 사용
```javascript
// style-dictionary.config.js
module.exports = {
  transform: {
    'name/kebab-to-camel': {
      type: 'name',
      transformer: (token) => {
        return token.name.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
      },
    },
  },
};
```

---

### 문제 2: 다크/라이트 모드 토큰 분리

**해결**: Token Sets 사용
```json
// tokens.json
{
  "core": {
    "spacing": { "md": "16px" } // 공통
  },
  "dark": {
    "colors": {
      "background": "#0A0A0A",
      "text": "#FFFFFF"
    }
  },
  "light": {
    "colors": {
      "background": "#FFFFFF",
      "text": "#111827"
    }
  }
}
```

---

## 9. 체크리스트

### Figma 토큰 통합 준비

- [ ] Figma 디자인 파일에 접근 권한 확보
- [ ] Figma Variables 또는 Tokens 플러그인 설정 확인
- [ ] Export 방식 결정 (Variables / Tokens 플러그인 / 수동)
- [ ] Style Dictionary 설치 및 설정 (선택)
- [ ] `src/styles/figma/` 디렉토리 생성
- [ ] `src/styles/tokens/` 디렉토리 생성

### Task 4.1 진행 시

- [ ] Figma에서 토큰 Export
- [ ] `src/styles/figma/` 에 저장
- [ ] Style Dictionary로 변환 (또는 수동 작성)
- [ ] `src/styles/tokens/*.ts` 파일 생성
- [ ] `theme.ts`에서 토큰 import
- [ ] 샘플 컴포넌트로 토큰 사용 테스트

---

## 10. 참고 자료

- [Style Dictionary 공식 문서](https://amzn.github.io/style-dictionary/)
- [Figma Variables 가이드](https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma)
- [Figma Tokens 플러그인](https://www.figma.com/community/plugin/843461159747178978)
- [Figma Dev Mode](https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode)
- [Design Tokens Community Group](https://www.w3.org/community/design-tokens/)

---

**다음 단계**: Task 4.1 진행 시 이 가이드를 참조하여 Figma 토큰을 프로젝트에 통합하세요!
