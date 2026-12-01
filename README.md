# RE:SLEEP — 갓생의 새로운 기준

**잠을 줄이는 삶에서, 잠을 지키는 삶으로.**

RE:SLEEP은 하루 24시간을 직접 나누고, 일상 속 선택을 통해 수면과 휴식에 대한 나의 기준을 살펴보는 웹 체험입니다.

## 브라우저에서 바로 체험하기

스마트폰이나 PC의 **브라우저만 있으면** 이용할 수 있습니다.

**[RE:SLEEP 체험하기](https://re-sleep-24h.jadecello6.chatgpt.site/)**

홈에서 **체험 시작하기**를 누르면 24시간 시뮬레이터가 열립니다. **수면 우선형**을 선택하고 **결과 저장**을 누르면 **나의 기록**에서 다시 볼 수 있습니다.

## 포트폴리오

개발 배경과 주요 화면, 검증 내용을 확인할 수 있습니다. [프로젝트 포트폴리오 PDF](docs/RE-SLEEP-portfolio.pdf)

## 주요 기능

| 화면 | 사용 방법 |
| --- | --- |
| 홈 | 프로젝트 배경을 읽고 활동 우선 가치관과 수면 우선 가치관을 살펴봅니다. |
| 24시간 시뮬레이터 | **기타 추가**를 누르거나 원하는 이름을 입력해 활동을 추가합니다. 기본 활동과 추가한 활동은 모두 30분 단위로 조정할 수 있습니다. 합계가 24시간이면 차트에 표시된 배분을 저장할 수 있습니다. |
| 생활 선택 시나리오 | 여덟 상황에서 세 가지 선택지 중 하나를 고릅니다. 이전 답변을 바꿀 수 있고, 결과에서 가치관별 점수와 선택 요약을 확인하거나 PNG로 저장할 수 있습니다. |
| 비교 리포트 | 두 프리셋과 현재 또는 최근 저장한 배분을 비교합니다. 수면, 자기계발, 운동, 취미·휴식 시간과 활동별 24시간 대비 비율을 확인할 수 있습니다. |
| 사운드 체험 | 브라우저가 합성한 빗소리, 파도, 백색소음 중 하나를 재생합니다. 음량, 음소거 및 5·10·15분 종료 타이머를 조절할 수 있습니다. |
| 나의 기록 | 저장한 생활 배분과 시나리오 결과를 날짜별로 열거나 삭제합니다. 전체 초기화에는 확인 단계가 있습니다. |

저장한 기록은 같은 브라우저 프로필에서 같은 주소로 다시 열면 볼 수 있습니다. 두 시간 배분 프리셋은 생활 방식을 비교하기 위한 예시이며, 시나리오 결과와 합성 사운드는 문화 체험용으로 제공됩니다.

## 개발 참고

<details>
<summary>소스 코드를 내 컴퓨터에서 실행하기 (선택)</summary>

다운로드한 코드를 내 컴퓨터에서 실행하거나 수정할 때 사용하는 안내입니다. Windows 기준이며, macOS 실행 방법은 맨 아래에 있습니다. 처음 준비할 때는 인터넷 연결이 필요합니다.

### 1. Node.js 설치하기

Node.js는 이 프로젝트를 컴퓨터에서 실행하는 데 필요한 프로그램입니다. 공식 다운로드 페이지에서 **v24 LTS**와 **Windows Installer (.msi)**를 선택하세요. 내려받은 파일을 열고 기본 설정으로 설치하면 명령을 실행할 때 쓰는 `npm`도 함께 설치됩니다. [Node.js 공식 다운로드](https://nodejs.org/en/download)

### 2. 프로젝트 폴더에서 PowerShell 열기

1. 프로젝트를 ZIP 파일로 받았다면 먼저 압축을 풉니다.
2. 파일 탐색기에서 `package.json`과 `src` 폴더가 함께 보이는 곳을 엽니다.
3. 탐색기 위쪽 주소 표시줄을 클릭하고 `powershell`을 입력한 뒤 **Enter**를 누릅니다. 그러면 그 폴더에서 명령을 입력할 수 있는 창이 열립니다.
4. 아래 명령을 입력하고 **Enter**를 누릅니다. `v24.`로 시작하는 숫자가 표시되면 다음 단계로 넘어가세요.

   ```powershell
   node --version
   ```

### 3. 필요한 파일 설치하기

PowerShell에 아래 줄을 붙여넣고 **Enter**를 누릅니다. 설치가 끝나고 다시 명령을 입력할 수 있을 때까지 기다리세요.

```powershell
npm.cmd ci
```

### 4. RE:SLEEP 실행하고 브라우저에서 열기

같은 PowerShell 창에서 아래 명령을 실행합니다.

```powershell
npm.cmd run dev
```

PowerShell에 `Local:`로 시작하는 줄이 나타나면, 그 옆 주소를 복사해 Edge나 Chrome의 주소 표시줄에 붙여넣고 **Enter**를 누르세요. 보통 [`http://localhost:5173/`](http://localhost:5173/)가 표시됩니다. 끝자리 숫자가 다르면 **PowerShell에 표시된 주소**를 사용하세요. 이 컴퓨터에서 띄운 페이지를 사용하는 동안 PowerShell 창은 열어 둡니다.

### 종료하고 다시 열기

PowerShell 창에서 **Ctrl+C**를 누르세요. 종료할지 묻는 메시지가 나오면 `Y`를 입력하고 **Enter**를 누릅니다. 다음에 사용할 때는 2단계처럼 프로젝트 폴더에서 PowerShell을 열고 `npm.cmd run dev`만 실행하세요.

### 실행이 안 될 때

| 화면에 보이는 상황 | 확인할 것 |
| --- | --- |
| `node`를 찾을 수 없다고 나와요. | Node.js 설치를 마친 뒤 PowerShell을 닫고 2단계부터 다시 시작하세요. |
| `package.json`을 찾을 수 없다고 나와요. | `package.json`이 보이는 폴더에서 PowerShell을 다시 열어 주세요. |
| 브라우저에서 연결할 수 없다고 나와요. | PowerShell에서 `npm.cmd run dev`가 실행 중인지 확인하고 `Local:` 옆 주소를 그대로 복사하세요. |

**macOS에서 실행하기** · Node.js 24 LTS의 macOS 설치 파일을 사용하세요. 터미널에서 `cd`와 공백을 입력한 다음 Finder에서 프로젝트 폴더를 터미널 창으로 끌어다 놓고 **Enter**를 누르면 터미널이 그 폴더로 이동합니다. 이후 `npm ci`, `npm run dev`를 차례로 실행하고 `Local:` 옆 주소를 브라우저에서 엽니다.

</details>

### 기술 스택

React · TypeScript · Vite · Tailwind CSS · Recharts · Framer Motion · Lucide React · LocalStorage · Web Audio API · Canvas API

### 프로젝트 구조

```text
public/                로고와 홈 화면의 달 SVG
src/
  App.tsx              내비게이션 및 화면 상태
  Home.tsx             랜딩과 생활 문화 소개
  Simulator.tsx        시간 배분 입력과 도넛 차트
  Report.tsx           프리셋 및 사용자 배분 비교
  time.ts              정수 분 단위 모델과 프리셋
  Quiz.tsx             질문 화면 및 유형 결과
  quiz-data.ts         질문, 유형 콘텐츠 및 점수 계산
  resultImage.ts       결과 PNG 생성
  Sounds.tsx           사운드 인터페이스와 타이머
  sound-engine.ts      Web Audio 기반 사운드 합성
  Records.tsx          기록 열기와 삭제
  storage.ts           LocalStorage 저장과 복원
  styles.css           공통 스타일과 홈 레이아웃
tests/                 단위 테스트와 Playwright 브라우저 검증
```

### 빌드와 테스트

아래 명령을 실행해 확인할 항목을 선택할 수 있습니다. macOS에서는 `npm.cmd`를 `npm`으로 입력합니다.

```powershell
npm.cmd run build
npm.cmd run preview
```

`build`는 배포용 파일을 `dist/`에 만들고, `preview`는 해당 결과를 브라우저에서 열 수 있는 주소를 표시합니다.

```powershell
npm.cmd test
npm.cmd run test:browser
```

Windows에서는 설치된 Microsoft Edge로 브라우저 테스트를 실행합니다. 다른 운영체제에서는 `npx playwright install chromium`으로 Chromium을 설치한 후 실행합니다. 테스트가 실행용 Vite 서버를 시작하며, 기존 미리보기를 사용하려면 `RE_SLEEP_BASE_URL`에 해당 주소를 지정하면 됩니다.

단위 테스트는 프리셋 합계, 30분 단위 계산, 점수 합산과 최고점 동점을 검사합니다. 브라우저 테스트는 화면 이동, 키보드 조작, 데스크톱·태블릿·모바일 너비, 차트 갱신, 기록 저장·복원·삭제, 결과 PNG와 사운드 출력·타이머를 검사합니다.
