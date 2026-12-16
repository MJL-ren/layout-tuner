<h1 align="center">Layout Tuner</h1>

<p align="center">
  <a href="README.md">English</a> · <strong>한국어</strong>
</p>

<p align="center">
  <strong>브라우저에서 HTML 앱과 게임 HUD를 직접 조정하세요.</strong><br>
  마우스로 끌거나 숫자를 입력해 위치와 크기를 맞추고, 두 시안을 비교해 JSON으로 저장할 수 있습니다.
</p>

<p align="center">
  <a href="https://github.com/MJL-ren/layout-tuner/archive/refs/heads/main.zip">전체 ZIP 받기</a> ·
  <a href="https://github.com/MJL-ren/layout-tuner/releases/latest">최신 릴리스</a> ·
  <a href="docs/FEATURES.ko.md">조작법과 단축키</a> ·
  <a href="#다음-작업을-위해-프로젝트에-저장하기">프로젝트에 저장</a> ·
  <a href="#앱에-연결하기">앱에 연결</a> ·
  <a href="LICENSE">MIT 라이선스</a>
</p>

## 빠른 시작

**1. Codex에 설치하기** · 아래 두 줄을 함께 복사해 Codex 채팅창에 붙여 넣으세요.

```text
$skill-installer로 아래 GitHub 폴더의 Layout Tuner 스킬을 설치해 줘.
https://github.com/MJL-ren/layout-tuner/tree/main/skills/layout-tuner
```

**2. 내 프로젝트에 적용하기** · Codex에서 작업할 프로젝트를 열고 이렇게 요청하세요.

```text
설정 페이지에 $layout-tuner 스킬을 적용해 줘.
버튼 크기와 간격, 순서를 직접 조정하고 프로젝트에 저장하고 싶어.
```

**설치 없이 체험하기** · [ZIP 파일](https://github.com/MJL-ren/layout-tuner/archive/refs/heads/main.zip)을 받아 압축을 풀고 `index.html`을 여세요. 두 예시 모두 Codex나 Node.js 없이 오프라인으로 쓸 수 있습니다.

**HUD Lab** · 압축을 푼 폴더에서 `demo/workbench/index.html`을 여세요. 주택 카드를 옮기고 **연구** 탭으로 갔다가 **건설**로 돌아와 보세요. 별 위에서 Alt+클릭하면 겹친 장식을 고를 수 있고, **시곗바늘**을 누르면 바늘만 따로 움직일 수 있습니다.

## 화면 예시

**게임 HUD** · 분홍색 손잡이를 끌면 하단 버튼 네 개의 간격이 함께 바뀝니다.

![하단 버튼 묶음을 선택한 Layout Tuner 화면. 버튼 사이에는 분홍색 간격 손잡이가 있고 오른쪽에는 크기 조절 항목이 있습니다.](docs/editor-ko.png)

**기존 앱** · 일정 앱 Daybook에서 **일정 추가** 버튼을 160 × 56px로 맞추고, 더하기 기호와 글자 사이를 12px로 조정한 모습입니다.

![일정 추가 버튼에 크기 조절 손잡이가 표시되고 오른쪽 속성 패널에 바꾼 너비, 높이, 가로 간격이 강조된 화면](docs/editor-app-ko.png)

## 브라우저에서 바로 사용하기

예시 파일 하나만 받으려면 [GitHub의 index.html](index.html)에서 **Download raw file**을 누르고 내려받은 파일을 브라우저로 여세요.

1. **게임 HUD**에서 하단 버튼 사이의 분홍색 손잡이를 끌어 보세요. 같은 줄의 버튼 간격이 함께 바뀝니다.
2. **가방** 버튼을 클릭하고 **W**에 `160`, **H**에 `64`를 입력하세요. W나 H 글자를 좌우로 끌어도 됩니다.
3. Ctrl 또는 Cmd를 누른 채 **가방** 글자를 클릭하면 아이콘은 그대로 두고 문구만 조정할 수 있습니다. **글자 → 자간** 값을 바꿔 보세요.
4. 레이어에서 **동료 정보창**을 골라 왼쪽 테두리를 끌면 지도 너비가 따라 바뀝니다. **통째로 배율**을 선택하고 다시 끌면 초상과 글자까지 함께 커집니다.
5. **기존 앱**에서 같은 도구로 일정 화면을 편집해 보세요. **미리보기**를 누르면 일정 추가, 완료 체크, 필터를 사용할 수 있습니다.

상단의 **EN** 또는 **한국어** 버튼으로 언제든 언어를 바꿀 수 있습니다. 처음에는 한국어 브라우저에서 한국어로, 그 외에는 영어로 열립니다. 브라우저 저장이 가능하면 마지막 선택을 기억합니다. 예시의 기본 문구도 함께 바뀌며 직접 입력한 문구는 그대로 유지됩니다.

## 다음 작업을 위해 프로젝트에 저장하기

한 번에 프로젝트에 저장하려면 저장소 전체를 내려받아 압축을 푸세요. Node.js가 설치된 Windows에서는 [start-demo.cmd](start-demo.cmd)를 더블클릭하세요. 다른 환경에서는 프로젝트 최상위 폴더에서 아래 명령을 실행하세요.

```sh
node skills/layout-tuner/scripts/serve.mjs --pages fox-forest,daybook
```

서버가 실행되는 동안 [로컬 편집기](http://127.0.0.1:4173/)를 열고 A/B 중 적용할 시안을 선택한 뒤 **프로젝트에 저장**을 누르세요. [ui-layouts 폴더](ui-layouts/)에 게임 HUD는 `fox-forest.json`, 기존 앱은 `daybook.json`으로 저장됩니다. 같은 주소를 다른 브라우저에서 열어도 저장한 디자인부터 보입니다. 서버는 Ctrl+C로 종료합니다.

**HUD Lab**은 압축을 푼 폴더에서 [start-hud-lab.cmd](start-hud-lab.cmd)나 아래 명령을 실행한 뒤 [로컬 HUD Lab](http://127.0.0.1:4174/demo/workbench/?lang=ko)을 여세요. 배치는 `ui-layouts/woodland-camp.json`에 저장됩니다.

```sh
node skills/layout-tuner/scripts/serve.mjs --web . --pages woodland-camp,fox-forest,daybook --port 4174
```

| 작업 환경 | 저장 방법 |
| --- | --- |
| 기존 서버나 시안 저장 기능이 있는 앱 | [연결 가이드](docs/FEATURES.ko.md#프로젝트에-저장하기)에 따라 기존 시안이나 로컬 서버에 연결합니다. |
| 기본 제공 서버를 실행한 화면 | **프로젝트에 저장**을 누릅니다. 파일을 쓴 뒤 저장 위치와 시각이 표시됩니다. |
| HTML 파일을 직접 열었거나 서버를 실행할 수 없는 환경 | **파일에 저장**을 눌러 `ui-layouts/` 폴더에 제안된 파일명으로 저장하세요. **JSON 내려받기**가 보이면 내려받은 파일을 직접 이 폴더로 옮겨 주세요. |

브라우저는 초안을 자동으로 보관합니다. 다시 열면 프로젝트 저장본을 우선 보여주고, 별도로 남은 초안은 **내보내기 → 브라우저 초안 복원**으로 열 수 있습니다. 주황색 점은 아직 저장하지 않은 변경을 뜻합니다. 파일에는 두 시안이 함께 들어가고 저장할 때 선택한 쪽을 `active`에 기록합니다. 실제 앱 코드에 반영할 때는 담당 개발자나 AI에게 이 파일의 선택된 시안을 적용해 달라고 요청하세요.

## 공유하기

| 목적 | 전달할 파일이나 값 |
| --- | --- |
| 편집기 체험 | `index.html` 파일 하나만 전달합니다. |
| 작업한 시안 공유 | **내보내기 → JSON으로 저장**을 선택합니다. 상대방에게 같은 화면과 JSON 파일을 전달하세요. 상대방은 해당 예시를 열고 **내보내기 → JSON 불러오기**를 선택하면 됩니다. |
| 개발자에게 수정값 전달 | **내보내기 → 변경 내용 복사**로 현재 시안의 대상 ID와 값을 복사합니다. 앱의 스타일이나 배치 데이터에 반영할 때 사용합니다. |
| 다른 페이지에 붙이기 | [layout-tuner.js](skills/layout-tuner/assets/layout-tuner.js)와 [layout-tuner.css](skills/layout-tuner/assets/layout-tuner.css)를 함께 복사합니다. |

시안 A와 B는 독립적으로 편집합니다. **원본**을 누르면 편집 전 배치를 잠시 확인할 수 있습니다. 미리보기에서 추가한 일정 등은 임시 상태입니다. 편집기가 앱 소스 파일을 직접 수정하지는 않습니다.

## 앱에 연결하기

Layout Tuner는 HTML 요소를 편집합니다. 위 두 파일을 개발용 화면에 넣고 미리보기 영역을 만든 뒤 편집기를 연결하세요. 별도 프레임워크나 Codex가 없어도 사용할 수 있습니다.

```html
<div id="preview">
  <div data-lt="actions" data-lt-name="동작 버튼" style="display:flex; gap:12px">
    <button data-lt="bag"><span>가방</span></button>
    <button data-lt="map"><span>지도</span></button>
  </div>
</div>
<script src="./layout-tuner.js"></script>
<script>
  const tuner = LayoutTuner.mount(document.querySelector('#preview'), {
    id: 'my-app-toolbar',
    project: 'auto',
    selected: 'actions',
    edit: true
  })
</script>
```

`project: 'auto'`는 HTTP로 접속한 localhost나 127.0.0.1에서 기본 제공 서버의 저장 기능을 찾습니다. HTML을 직접 열면 파일에 저장합니다. 작업 환경에 맞춰 [저장 방식을 지정](docs/FEATURES.ko.md#프로젝트에-저장하기)할 수도 있습니다.

**새 화면**에서는 반복되는 요소마다 고유한 `data-lt` 키를 지정하고, `data-lt-name`에 레이어 이름을 적습니다. 아이콘과 글자는 별도 요소로 나누세요. 간격과 표시 순서를 조절할 묶음에는 Flex나 Grid를 사용합니다.

**기존 화면**에서는 다시 그려도 사라지지 않는 바깥 영역에 연결합니다. 원래 HTML ID를 사용할 수 있습니다. 자주 바뀌는 목록은 각 항목의 고유 ID를 키로 지정하세요. `edit: false`로 시작하면 **편집하기**를 누르기 전까지 앱이 평소처럼 작동합니다. [최소 예시](tests/retrofit.html)와 [HUD Lab](demo/workbench/index.html)에서 동작을 확인할 수 있습니다. HUD Lab은 화면 배율에 맞춘 패널 배치, 다시 그리는 목록, 실시간 수치와 시곗바늘을 따로 조정하는 [연결 예시](skills/layout-tuner/references/existing-ui.md)입니다.

**언어**는 `locale`을 생략하면 마지막 선택이나 브라우저 설정을 따릅니다. `locale: 'ko'` 또는 `locale: 'en'`으로 처음 열릴 언어를 지정하고, 나중에 `tuner.setLocale('en')`으로 전환할 수 있습니다. 편집기 언어를 바꿔도 실제 앱의 문구와 HTML 언어는 유지됩니다. 앱도 함께 전환하려면 `onLocaleChange`에 연결하세요.

이미지와 SVG, canvas는 전체를 하나의 대상으로 옮기거나 크기를 바꿀 수 있습니다. 그 안에 그려진 물체를 따로 편집하려면 해당 그림을 만드는 코드와 연결해야 합니다. 고유 키, 저장, 편집기 제거는 [연결 가이드](docs/FEATURES.ko.md)에서 확인할 수 있습니다.

## Codex에서 사용하기

[빠른 시작](#빠른-시작)에서 Codex에 설치를 요청하거나 [skills/layout-tuner](skills/layout-tuner) 폴더 전체를 `$HOME/.agents/skills/layout-tuner`로 복사하세요.

**새 화면을 만들 때**

> 설정 페이지를 처음부터 `$layout-tuner`로 만들어 줘. 아이콘과 글자를 따로 조정할 수 있게 하고, 미리보기에서는 버튼이 실제로 동작하게 해 줘.

**시안을 저장한 뒤**

> 내가 저장한 설정 페이지 시안을 앱에 적용해 줘. 저장할 때 선택한 쪽을 쓰고 다른 시안도 비교할 수 있게 남겨 줘.

## 개발과 검증

[최신 릴리스](https://github.com/MJL-ren/layout-tuner/releases/latest)에서 [스킬 ZIP](https://github.com/MJL-ren/layout-tuner/releases/latest/download/layout-tuner-skill.zip)과 [단독 실행 HTML](https://github.com/MJL-ren/layout-tuner/releases/latest/download/index.html)을 받을 수 있습니다. 앱에서 사용 중인 버전은 브라우저 콘솔에서 `LayoutTuner.version`으로 확인하세요. [변경 기록](CHANGELOG.md)과 [릴리스 방법](docs/RELEASING.md)도 참고하세요.

[예시 소스](demo/)와 [공통 편집기](skills/layout-tuner/assets/)를 수정하고 `node tools/build.mjs`를 실행하면 단일 HTML이 생성됩니다. `node tools/build.mjs --check`로 소스와 결과가 일치하는지 확인할 수 있습니다.

브라우저 검사는 Node.js에서 Playwright와 Chromium을 사용할 수 있는 환경에서 `node tests/browser.mjs`, `node tests/languages.mjs`, `node tests/project.mjs`, `node tests/workbench.mjs`를 실행합니다. Node.js 24와 Playwright 1.62.1로 검증했습니다.

조작 방식은 [Moveable](https://github.com/daybrush/moveable), [interact.js](https://interactjs.io/docs/resizable/), [VisBug](https://github.com/GoogleChromeLabs/ProjectVisBug), [Design Mode](https://github.com/SandeepBaskaran/design-mode)를 참고했습니다. 실행 시 외부 라이브러리에 의존하지 않습니다.

## 라이선스

[MIT](LICENSE) © 2026 MJL-ren. 편집기를 배포할 때는 포함된 저작권 및 허가 문구를 유지해 주세요.
