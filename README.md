# Layout Tuner

버튼 하나를 누르면 바로 크기를 입력하고, 묶음을 고르면 간격과 순서를 바꿀 수 있는 HTML 편집기야. 새 UI를 만들 때도, 이미 쓰고 있는 작업실에 붙일 때도 같은 조절판을 써.

**[완성 예시 index.html](index.html)** · [기본 기능과 조작법](docs/FEATURES.md) · [Codex 스킬](skills/layout-tuner/SKILL.md)

## 가장 빠르게 확인하기

저장소의 `index.html` 파일 하나를 내려받아 브라우저로 열어. 예시 두 개와 편집기, 그림이 한 파일에 들어 있어. 서버나 패키지 설치는 필요 없어.

1. **게임 HUD**에서 하단 버튼 사이의 분홍색 손잡이를 당겨 봐. 네 버튼 사이 간격이 함께 변해.
2. 가방 버튼만 누르고 오른쪽 W에 `160`, H에 `64`를 넣어 봐. W나 H 글자를 좌우로 끌어도 돼. 작은 버튼에서 특히 편해.
3. Ctrl을 누르고 가방 글자를 클릭해. 아이콘은 둔 채 글자만 옮기거나 문구와 크기를 바꿔 봐.
4. 왼쪽에서 **동료 정보창**을 선택해. 너비를 바꾸면 지도가 따라 줄어들고, **통째로 배율**을 선택해 손잡이를 당기면 글자와 초상까지 같은 비율로 커져.
5. **기존 앱**에서 일정 추가 버튼을 고르고 **묶음 간격 조정**이나 상단 레이어로 올라가 봐. 버튼과 요일의 순서도 바꿀 수 있어. **미리보기**로 전환하면 일정 추가, 완료 체크, 필터가 작동해.

바꾼 값은 화면별로 브라우저에 남아. 브라우저가 로컬 파일의 저장을 제한하거나 파일 위치가 달라질 수 있으니 보관할 시안은 **내보내기 → JSON으로 저장**으로 받아 둬. 변경 내용 복사는 현재 시안을 Codex에 전달할 때 쓰고, JSON 파일은 두 시안을 다시 불러올 때 써. 예시에서 간식을 주거나 새 일정을 추가한 결과는 브라우저를 닫거나 다른 예시로 넘어가면 초기화돼.

## 다른 프로젝트에 붙이는 방법

[skills/layout-tuner](skills/layout-tuner) 폴더가 스킬 한 개야. 개인 스킬로 등록한 뒤에는 다음처럼 요청해.

> $layout-tuner를 써서 새 HUD를 만들어 줘. 정보창을 키우면 전장 너비가 따라 바뀌고, 버튼 안 글자와 아이콘도 따로 움직일 수 있게 해 줘.

> 기존 작업실의 미리보기에 $layout-tuner를 붙여 줘. 평소 클릭과 기존 시안 저장 방식은 유지해 줘.

개인용 등록 위치는 [Codex 스킬 안내](https://learn.chatgpt.com/docs/build-skills)의 사용자 폴더 `$HOME/.agents/skills/layout-tuner`야. 등록 전에는 [SKILL.md](skills/layout-tuner/SKILL.md)의 파일 경로를 요청에 넣어도 돼.

### 가장 작은 연결 예시

[공통 JS](skills/layout-tuner/assets/layout-tuner.js)와 [CSS](skills/layout-tuner/assets/layout-tuner.css)를 같은 폴더에 두고 미리보기가 만들어진 다음 한 번 연결해. 기본 조절판은 제목줄을 잡고 옮기거나 툴바에서 접을 수 있어.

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
    id: 'my-project-hud',
    selected: 'actions',
    edit: true
  });
</script>
```

새 화면은 [게임 HUD](demo/index.html)처럼 반복해서 고칠 대상에 `data-lt`로 고유한 키를 주고, `data-lt-name`으로 목록에 보일 이름을 정해. 한 줄에 있는 아이콘·문구·버튼은 Flex나 Grid로 묶으면 공통 도구가 간격과 순서를 처리해. 일반 클릭으로 한꺼번에 고를 부분은 `data-lt-group`, 편집에서 뺄 영역은 `data-lt-skip`으로 구분할 수 있어.

기존 화면은 [작은 동적 페이지](tests/retrofit.html)처럼 원래 코드 뒤에 붙여. 예시의 Daybook은 편집 전용 속성 없이 기존 HTML ID와 문구를 사용해. 정적인 요소는 자동으로 찾고, 데이터가 바뀔 때마다 다시 그려지는 목록은 항목의 영구 ID를 키로 써. 같은 모양의 요소가 고유 키 없이 뒤섞이면 자동으로 구분하기 어려워. 다시 그릴 때 사라지지 않는 바깥 영역에 편집기를 연결하는 게 좋아.

### 저장 및 렌더링 연결

| 연결 지점 | 사용법 |
| --- | --- |
| `id` | 페이지와 저장 파일을 구분하는 고유 이름. 프로젝트와 화면을 함께 넣는 걸 권장해. |
| `toolbar`, `layers`, `inspector` | 미리보기 바깥에 있는 도구 모음·레이어·속성 패널용 HTML 요소. 생략하면 각각 떠 있는 도구로 열려. |
| `edit`, `onMode(editing)` | 기본 편집 상태와 모드 전환 알림. 기존 앱에는 `edit: false`로 시작해도 돼. |
| `storage: false`, `initial`, `onChange(snapshot)` | 프로젝트가 시안을 직접 저장할 때 사용해. 마지막 전체 스냅숏을 initial로 넣고, 변경이 끝나면 받은 새 스냅숏을 해당 시안에 저장해. |
| `onLayout(changes, side)` | 드래그 중에도 바뀌는 배치에서 가린 면적 등을 다시 계산해. 결과는 미리보기 바깥에 표시해. |
| `tuner.select(key)`, `tuner.edit(true)` | 외부 조절판에서 대상과 모드 선택 |
| `tuner.export()`, `tuner.load(snapshot)` | 두 시안 전체를 객체로 교환해. 파일 형식·페이지·속성 검사를 통과해야 적용돼. |
| `tuner.undo()`, `tuner.redo()` | 편집 기록 이동 |
| `tuner.measure()`, `tuner.refresh()` | 미리보기 배율이 달라졌을 때 위치를 다시 재거나, 대상 목록을 다시 수집해. 자식 교체는 자동 감지해. |
| `tuner.destroy()` | 편집기가 넣은 스타일·문구와 도구 모음을 제거해. |

내보낸 값은 화면별 변경분이야. 기존 위치를 기준으로 한 이동값, 배율, 스타일, 문구 등을 담고 있어. 실제 코드에 반영할 때는 작업실의 기존 위치 계산, 글꼴 설정, 시안 저장 구조와 연결해 줘. 여기서 수정한 순서는 CSS의 표시 순서라 업무 데이터나 키보드 탐색 순서까지 바뀌지는 않아.

## 구현과 검증

실행 중 외부 라이브러리나 CDN을 사용하지 않아. [Moveable의 반대쪽 기준점 처리](https://github.com/daybrush/moveable/blob/master/packages/react-moveable/src/ables/Resizable.ts), [interact.js의 비율 유지](https://interactjs.io/docs/resizable/), [VisBug의 페이지 직접 조절](https://github.com/GoogleChromeLabs/ProjectVisBug), [Design Mode의 변경 내역 전달](https://github.com/SandeepBaskaran/design-mode)을 설계에 참고했어. 예시의 지도와 초상은 이 저장소에 포함한 SVG야.

- [demo/index.html](demo/index.html)은 분리된 소스 파일로 실행되는 예시야. [demo/demo.js](demo/demo.js)에 화면 교체와 미리보기 동작이 있어.
- `node tools/build.mjs`가 같은 소스를 단일 [index.html](index.html)로 묶어. `node tools/build.mjs --check`로 저장된 결과와 원본이 일치하는지 확인해.
- [브라우저 검사](tests/browser.mjs)는 Node.js와 Playwright, Chromium이 있는 개발 환경에서 `node tests/browser.mjs`로 실행해. 검증한 환경은 Node 24와 Playwright 1.62.1이야. 기본 예시를 여는 데는 필요 없어.
