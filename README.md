# Codestray

GitHub 공개 저장소의 주소를 넣으면 코드에 적힌 API 키나 비밀번호를 찾아 주는 서비스입니다. 찾은 위치와 설명, 고칠 순서를 한국어와 영어로 보여 줍니다. 지금은 내 컴퓨터에서만 동작합니다.

![검사가 끝난 화면](images/scan-result.jpg)

## 실행 방법

[uv](https://docs.astral.sh/uv/), [gitleaks](https://github.com/gitleaks/gitleaks), [Node.js](https://nodejs.org/) 20.9 이상이 필요합니다. macOS에서는 Homebrew로 설치합니다.

```bash
brew install uv gitleaks node
```

1. 코드를 내려받습니다.

   ```bash
   git clone https://github.com/robinkim93/devsecops.git
   cd devsecops
   ```

2. 화면을 빌드합니다. 화면 코드를 고친 뒤에도 다시 실행합니다.

   ```bash
   npm --prefix web ci
   npm --prefix web run build
   ```

3. 서버를 켭니다. 필요한 라이브러리는 uv가 설치합니다.

   ```bash
   uv run fastapi dev src/api.py
   ```

4. 브라우저에서 http://127.0.0.1:8000 을 엽니다. 영어 화면은 http://127.0.0.1:8000/en 입니다.
5. 저장소 주소를 넣고 검사하기 버튼을 누릅니다.
6. 결과를 다시 보려면 「결과 보기」 화면에 검사 ID를 넣습니다. 서버를 끄기 전까지 볼 수 있습니다.

화면 없이 명령 한 줄로도 검사할 수 있습니다.

```bash
uv run src/main.py https://github.com/소유자/저장소
```

`requirements.txt`는 설치하지 마세요. CI의 Trivy 검사를 시험하려고 취약한 옛 버전을 적어 둔 파일입니다.

## 검사 방식

1. 저장소의 최신 코드를 zip 파일로 내려받습니다.
2. 임시 폴더에 압축을 풉니다.
3. gitleaks로 시크릿을 찾습니다.
4. 임시 폴더를 지웁니다. 검사가 실패해도 지웁니다.

zip 파일과 압축을 푼 크기는 각각 100MB까지 받습니다. gitleaks 실행은 10초가 지나면 멈춥니다. 옛 커밋은 검사하지 않습니다.

## 저장하는 것과 저장하지 않는 것

저장하는 것은 서버의 메모리에만 있습니다. 서버를 끄면 사라집니다.

- 검사 ID와 검사 상태
- 찾은 위치(파일 경로, 줄 번호)와 시크릿 종류
- 실패한 이유

다음은 저장하지 않습니다.

- 시크릿 원본
- 내려받은 코드
- 입력한 저장소 주소

## API

| 요청 | 하는 일 |
|---|---|
| `POST /scans` | 검사를 요청하고 검사 ID를 받는다 |
| `GET /scans/{scan_id}` | 검사 상태와 결과를 받는다 |

검사 요청:

```bash
curl http://127.0.0.1:8000/scans \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com/소유자/저장소"}'
```

```json
{"scan_id": "8bc19632-6a5a-4ac3-ae34-4ef8905d48b6", "status": "waiting"}
```

결과 조회:

```json
{
  "scan_id": "8bc19632-6a5a-4ac3-ae34-4ef8905d48b6",
  "status": "done",
  "findings": [
    {
      "file": "src/config.py",
      "line": 12,
      "rule": "generic-api-key",
      "explain": "API 키나 비밀번호로 보이는 값이 코드에 있습니다. ..."
    }
  ],
  "fix_steps": ["키 폐기: ...", "코드에서 제거: ...", "커밋 기록에서 제거: ..."],
  "error": null
}
```

`status`는 `waiting`(대기 중), `running`(검사 중), `done`(끝남), `failed`(실패) 중 하나입니다. `failed`이면 `error`에 이유가 있습니다. 주소 형식이 틀리면 400, 없는 검사 ID이면 404로 응답합니다.

두 주소 모두 뒤에 `?lang=en`을 붙이면 설명과 오류를 영어로 보냅니다. 붙이지 않으면 한국어입니다.

## 화면

`web` 폴더에 있습니다. Next.js로 만든 정적 파일을 API 서버가 보여 줍니다. [EnvShare](https://github.com/chronark/envshare) 템플릿(MIT)을 고쳐 만들었습니다. 원본 라이선스는 [web/LICENSE](web/LICENSE)에 있습니다.

화면을 고치면서 바로 보려면 API 서버를 켠 채로 아래 명령을 실행하고 http://localhost:3000 을 엽니다.

```bash
npm --prefix web run dev
```

화면 문구는 `web/lib/i18n.ts`에 있습니다. 위험 설명과 고칠 순서는 `src/explains.py`에, 오류 문구는 `src/errors.py`에 있습니다. 문구를 고칠 때는 두 언어를 함께 고칩니다.
