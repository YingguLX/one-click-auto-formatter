# ⚡ One-Click Auto Formatter for Visual Studio Code

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | **한국어**

[저장소](https://github.com/YingguLX/one-click-auto-formatter) | [문제 보고](https://github.com/YingguLX/one-click-auto-formatter/issues) | [변경 로그](CHANGELOG.md) | [라이선스](LICENSE)

> 🪄 한 번의 클릭으로 열려 있는 모든 탭을 정리하고 저장하세요.

One-Click Auto Formatter는 각 문서의 기본 포매터를 사용해 열려 있는 모든 텍스트 문서의 서식을 한 번에 지정하고 자동으로 저장하는 가벼운 Visual Studio Code 확장입니다. 탭은 열어 둔 채로 유지하며 결과를 보고합니다.

## ✨ 기능

- 🎯 **기본 포매터 존중** — VS Code의 기본 제공 “문서 서식 지정” 명령을 사용하므로 언어별 및 작업 영역 포매터 설정이 그대로 적용됩니다.
- 💾 **안전한 저장** — 서식 지정 전에 저장하지 않은 편집 내용을 저장하고, 서식 지정으로 변경된 내용은 자동으로 저장합니다.
- 🗂️ **열린 탭 전체 처리** — 열려 있는 모든 텍스트 문서를 처리하며, 같은 파일이 여러 탭에 열려 있어도 서식은 한 번만 지정합니다.
- 🪟 **작업 영역 유지** — 탭을 닫지 않고, 배치가 끝나면 원래 활성 편집기와 선택 영역을 복원합니다.
- 🧹 **처리할 수 없는 항목 건너뛰기** — 제목 없는 문서와 텍스트가 아닌 탭은 건드리지 않습니다.
- 🧾 **명확하고 취소 가능한 보고서** — 진행 상황을 표시하고 변경됨, 변경 없음, 건너뜀, 실패한 문서를 **One-Click Auto Formatter** 출력 채널에 요약합니다.
- 🎛️ **선택적 상태 표시줄 항목** — `oneClickAutoFormatter.showStatusBarItem`으로 **모두 서식 지정** 버튼을 숨기면서 명령 팔레트 명령은 유지할 수 있습니다.
- 🌍 **다국어 지원** — 명령 제목, 상태 표시줄 텍스트, 알림, 보고서를 영어, 중국어 간체, 중국어 번체, 일본어, 한국어로 현지화합니다.
- 🔒 **로컬 실행** — 자체 포매터 없음, 원격 측정 없음, 네트워크 요청 없음, 런타임 종속성 없음.

## 📋 요구 사항

- Visual Studio Code 1.80 이상.
- 사용하는 언어에 맞는 포매터 확장이 설치되고 활성화되어 있어야 합니다.
- 한 언어에 포매터가 여러 개라면 설정에서 기본 포매터를 지정하는 것이 좋습니다.

```json
{
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

## 🚀 빠른 시작

### 방법 1: 상태 표시줄

VS Code가 시작되면 오른쪽 아래 상태 표시줄의 **모두 서식 지정**을 클릭합니다. 실행 중에는 버튼이 **서식 지정 중...**으로 바뀌며, 현재 배치가 끝나기 전의 반복 클릭은 무시됩니다.

### 방법 2: 명령 팔레트

1. `Ctrl+Shift+P`를 눌러 명령 팔레트를 엽니다.
2. **원클릭 자동 포매터: 열려 있는 모든 문서 서식 지정 및 저장**을 실행합니다.
3. 요약 알림을 확인하거나 **One-Click Auto Formatter** 출력 채널에서 세부 내용을 확인합니다.

### 방법 3: 키보드 단축키

충돌을 피하기 위해 기본 키 바인딩은 제공하지 않습니다. **키보드 바로 가기**에서 `oneClickAutoFormatter.formatSaveAll`을 검색해 원하는 키를 지정하거나 `keybindings.json`에 추가하세요.

```json
{
  "key": "ctrl+alt+shift+f",
  "command": "oneClickAutoFormatter.formatSaveAll"
}
```

## ⚙️ 설정

| 설정 | 기본값 | 설명 |
| --- | --- | --- |
| `oneClickAutoFormatter.showStatusBarItem` | `true` | 상태 표시줄에 **모두 서식 지정** 버튼을 표시합니다. 숨겨도 명령 팔레트에서 실행할 수 있습니다. |

## 🛠️ 작동 방식

| 단계 | 내용 |
| --- | --- |
| 1. 수집 | 모든 편집기 그룹의 텍스트 탭을 열거하고 URI로 중복을 제거하며, 제목 없는 문서와 텍스트가 아닌 탭은 건너뜁니다. |
| 2. 사전 저장 | 서식 지정 전에 대상 문서의 저장하지 않은 편집 내용을 저장합니다. |
| 3. 서식 지정 | 문서를 활성화하고 VS Code의 기본 제공 “문서 서식 지정” 명령이 끝날 때까지 기다립니다. |
| 4. 저장 | 문서가 변경되면 서식 지정 결과를 자동으로 저장합니다. |
| 5. 보고 | 원래 편집기와 선택 영역을 복원하고 탭을 열어 둔 채 요약 보고서를 표시합니다. |

이 확장은 VS Code 자체 “문서 서식 지정” 명령을 사용하므로 처리 중 문서가 순서대로 활성화됩니다. 배치가 끝나면 원래 활성 편집기와 선택 영역이 복원됩니다.

## 🌐 현지화

이 확장은 VS Code의 표시 언어를 따릅니다. 명령 제목, 상태 표시줄 텍스트, 진행 메시지, 알림, 보고서 문자열은 다음 언어를 지원합니다.

- 영어(`en`) — [README.md](README.md)
- 중국어 간체(`zh-cn`) — [README.zh-CN.md](README.zh-CN.md)
- 중국어 번체(`zh-tw`) — [README.zh-TW.md](README.zh-TW.md)
- 일본어(`ja`) — [README.ja.md](README.ja.md)
- 한국어(`ko`) — 이 파일

Marketplace 표시의 일관성을 위해 확장 표시 이름과 설명은 영어로 유지합니다. 다른 언어를 테스트하려면 해당 VS Code 언어 팩을 설치한 뒤 **Configure Display Language**를 실행하고 창을 다시 로드하세요.

## ⚠️ 알려진 제한 사항

- 한 언어에 포매터가 여러 개이고 `editor.defaultFormatter`가 설정되지 않은 경우 VS Code가 자체 포매터 선택 창을 표시할 수 있습니다. 확장은 미리 선택할 수 없습니다.
- “변경 없음”은 파일이 이미 서식 지정되었거나, 사용 가능한 포매터가 없거나, 포매터 선택이 취소되었음을 의미할 수 있습니다.
- 현재 창의 파일 기반 텍스트 탭만 처리합니다. 제목 없는 문서는 건너뛰며 탭은 닫지 않습니다.
- 포매터 오류와 저장 실패는 VS Code가 확장에 전달한 경우에만 보고서에 기록됩니다. 일부 포매터 오류는 VS Code 자체 알림에만 표시될 수 있습니다.

## 🧪 개발

종속성 설치, 현지화 문자열 검증, 컴파일:

```powershell
npm install
npm run validate:l10n
npm run compile
```

VS Code에서 `F5`를 누르면 이 확장이 로드된 Extension Development Host가 시작됩니다.

통합 테스트 실행:

```powershell
npm test
```

`npm test`는 로컬 VS Code 실행 파일 또는 `VSCODE_EXECUTABLE` 환경 변수로 지정한 실행 파일을 사용해 격리된 프로필에서 `test/runTest.js`를 실행합니다.

VSIX 패키지 빌드:

```powershell
npm run package
```

생성된 VSIX는 확장 보기의 **Install from VSIX...**에서 설치하거나 다음 명령으로 설치합니다.

```powershell
code --install-extension one-click-auto-formatter-0.0.1.vsix
```

## 💬 질문과 피드백

- **버그를 발견했거나 기능 아이디어가 있나요?** [Issue 열기](https://github.com/YingguLX/one-click-auto-formatter/issues).
- **최근 변경 사항을 보고 싶나요?** [변경 로그](CHANGELOG.md)를 확인하세요.
- **사용법이 필요한가요?** 위의 **빠른 시작**과 **작동 방식** 섹션을 참고하세요.

## 🤝 기여

기여를 환영합니다. 큰 변경 사항은 먼저 Issue에서 논의하고, Pull Request는 변경 범위를 집중적으로 유지하며 가능한 경우 테스트를 추가해 주세요.

## 🔒 데이터, 개인정보, 원격 측정

One-Click Auto Formatter는 전적으로 로컬에서 실행됩니다. 원격 측정을 수집하거나 외부 서비스로 데이터를 전송하지 않으며 포매터 설정을 수정하지 않습니다.

## 📄 라이선스

[MIT](LICENSE) © 2026 Aries Shaw
