# Layout Tuner

[English](README.md) · **한국어**

웹 화면에서 요소를 끌거나 숫자를 입력해 디자인을 조정하는 도구입니다. 버튼 사이 간격을 바꾼 다음, 버튼 안의 글자만 골라 크기와 자간을 조절할 수 있습니다. 새로 만드는 게임 HUD와 기존 앱에 같은 속성 패널을 사용합니다.

**[예시 HTML](index.html)** · [조작법과 단축키](docs/FEATURES.ko.md) · [Codex 스킬](skills/layout-tuner/SKILL.md)

![하단 버튼 묶음을 선택한 Layout Tuner 화면. 버튼 사이에는 분홍색 간격 손잡이가 있고 오른쪽에는 크기 조절 항목이 있습니다.](docs/editor-ko.png)

## 브라우저에서 바로 사용하기

[index.html](index.html)을 내려받아 브라우저로 여세요. GitHub에서는 파일 화면의 **Download raw file** 버튼으로 받습니다. 편집기와 두 예시, 그림이 모두 이 파일에 들어 있습니다. 서버나 패키지 설치, 계정 없이 오프라인으로 사용할 수 있습니다.

1. **게임 HUD**에서 하단 버튼 사이의 분홍색 손잡이를 끌어 보세요. 같은 줄의 버튼 간격이 함께 바뀝니다.
2. **가방** 버튼을 클릭하고 **W**에 `160`, **H**에 `64`를 입력하세요. W나 H 글자를 좌우로 끌어도 됩니다.
3. Ctrl 또는 Cmd를 누른 채 **가방** 글자를 클릭하면 아이콘은 그대로 두고 문구만 조정할 수 있습니다. **글자 → 자간** 값을 바꿔 보세요.
4. 레이어에서 **동료 정보창**을 골라 왼쪽 테두리를 끌면 지도 너비가 따라 바뀝니다. **통째로 배율**을 선택하고 다시 끌면 초상과 글자까지 함께 커집니다.
5. **기존 앱**에서 같은 도구로 일정 화면을 편집해 보세요. **미리보기**를 누르면 일정 추가, 완료 체크, 필터를 사용할 수 있습니다.

상단의 **EN** 또는 **한국어** 버튼으로 언제든 언어를 바꿀 수 있습니다. 처음에는 한국어 브라우저에서 한국어로, 그 외에는 영어로 열립니다. 브라우저 저장이 가능하면 마지막 선택을 기억합니다. 예시의 기본 문구도 함께 바뀌며 직접 입력한 문구는 그대로 유지됩니다.

## 저장하고 공유하기

| 목적 | 전달할 파일이나 값 |
| --- | --- |
| 편집기 체험 | `index.html` 파일 하나만 전달합니다. |
| 작업한 시안 공유 | **내보내기 → JSON으로 저장**을 선택합니다. 상대방에게 같은 화면과 JSON 파일을 전달하세요. 상대방은 해당 예시를 열고 **내보내기 → JSON 불러오기**를 선택하면 됩니다. |
| 개발자에게 수정값 전달 | **내보내기 → 변경 내용 복사**로 현재 시안의 대상 ID와 값을 복사합니다. 앱의 스타일이나 배치 데이터에 반영할 때 사용합니다. |
| 다른 페이지에 붙이기 | [layout-tuner.js](skills/layout-tuner/assets/layout-tuner.js)와 [layout-tuner.css](skills/layout-tuner/assets/layout-tuner.css)를 함께 복사합니다. |

시안 A와 B는 독립적으로 편집합니다. **원본**을 누르면 편집 전 배치를 잠시 확인할 수 있습니다. 초안은 현재 브라우저와 페이지에 저장되므로 파일을 옮기거나 브라우저를 바꾸기 전에 두 시안이 담긴 JSON을 저장하세요. 미리보기에서 추가한 일정 등은 임시 상태입니다. 편집기가 앱 소스 파일을 직접 수정하지는 않습니다.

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
    selected: 'actions',
    edit: true
  })
</script>
```

**새 화면**에서는 반복되는 요소마다 고유한 `data-lt` 키를 지정하고, `data-lt-name`에 레이어 이름을 적습니다. 아이콘과 글자는 별도 요소로 나누세요. 간격과 표시 순서를 조절할 묶음에는 Flex나 Grid를 사용합니다.

**기존 화면**에서는 다시 그려도 사라지지 않는 바깥 영역에 연결합니다. 원래 HTML ID를 사용할 수 있습니다. 자주 바뀌는 목록은 각 항목의 고유 ID를 키로 지정하세요. `edit: false`로 시작하면 **편집하기**를 누르기 전까지 앱이 평소처럼 작동합니다. [최소 예시](tests/retrofit.html)

**언어**는 `locale`을 생략하면 마지막 선택이나 브라우저 설정을 따릅니다. `locale: 'ko'` 또는 `locale: 'en'`으로 처음 열릴 언어를 지정하고, 나중에 `tuner.setLocale('en')`으로 전환할 수 있습니다. 편집기 언어를 바꿔도 실제 앱의 문구와 HTML 언어는 유지됩니다. 앱도 함께 전환하려면 `onLocaleChange`에 연결하세요.

이미지와 SVG, canvas는 전체를 하나의 대상으로 옮기거나 크기를 바꿀 수 있습니다. 그 안에 그려진 물체를 따로 편집하려면 해당 그림을 만드는 코드와 연결해야 합니다. 고유 키, 저장, 편집기 제거는 [연결 가이드](docs/FEATURES.ko.md)에서 확인할 수 있습니다.

## Codex에서 사용하기

[skills/layout-tuner](skills/layout-tuner) 폴더 전체를 `$HOME/.agents/skills/layout-tuner`로 복사한 뒤 다음과 같이 요청할 수 있습니다.

> 설정 페이지에 $layout-tuner를 붙여 줘. 버튼 크기와 순서, 간격을 직접 조절하고 미리보기에서는 원래 버튼도 누를 수 있게 해 줘.

## 개발과 검증

[예시 소스](demo/)와 [공통 편집기](skills/layout-tuner/assets/)를 수정하고 `node tools/build.mjs`를 실행하면 단일 HTML이 생성됩니다. `node tools/build.mjs --check`로 소스와 결과가 일치하는지 확인할 수 있습니다.

브라우저 검사는 Node.js에서 Playwright와 Chromium을 사용할 수 있는 환경에서 `node tests/browser.mjs`와 `node tests/languages.mjs`를 실행합니다. Node.js 24와 Playwright 1.62.1로 검증했습니다.

조작 방식은 [Moveable](https://github.com/daybrush/moveable), [interact.js](https://interactjs.io/docs/resizable/), [VisBug](https://github.com/GoogleChromeLabs/ProjectVisBug), [Design Mode](https://github.com/SandeepBaskaran/design-mode)를 참고했습니다. 실행 시 외부 라이브러리에 의존하지 않습니다.
