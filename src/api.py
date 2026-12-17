from concurrent.futures import ThreadPoolExecutor
import logging
from pathlib import Path
from typing import Literal
import uuid

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from errors import ERRORS, ScanError
from explains import FIX_STEPS, explain
from githuburl import splitGitUrl
from scanner import scan

WAITING = "waiting"  # 대기 중
RUNNING = "running"  # 검사 중
DONE = "done"  # 끝남
FAILED = "failed"  # 실패

Lang = Literal["ko", "en"]

WEB_DIR = Path(__file__).parent.parent / "web" / "out"

logger = logging.getLogger("uvicorn.error")
app = FastAPI()

# 검사 ID → 검사 기록. 메모리에만 있으므로 서버를 끄면 사라진다.
scans: dict[str, dict] = {}

# 검사는 동시에 2개까지 돈다. 나머지는 대기 중(waiting)으로 기다린다.
executor = ThreadPoolExecutor(max_workers=2)


class ScanRequest(BaseModel):
    url: str


def run_scan(scan_id: str, url: str):
    record = scans[scan_id]
    record["status"] = RUNNING
    try:
        findings = scan(url)
    except ScanError as error:
        record.update(status=FAILED, error=error.code)
    except Exception:
        # 예상하지 못한 오류의 내용은 서버 로그에만 남긴다.
        logger.exception("검사 실패: %s", scan_id)
        record.update(status=FAILED, error="scan_failed")
    else:
        record.update(status=DONE, findings=findings)


@app.post("/scans", status_code=202)
def create_scan(request: ScanRequest, lang: Lang = "ko"):
    try:
        splitGitUrl(request.url)
    except ScanError as error:
        raise HTTPException(status_code=400, detail=ERRORS[error.code][lang])

    scan_id = str(uuid.uuid4())
    scans[scan_id] = {"scan_id": scan_id, "status": WAITING, "findings": [], "error": None}
    executor.submit(run_scan, scan_id, request.url)
    return {"scan_id": scan_id, "status": WAITING}


@app.get("/scans/{scan_id}")
def read_scan(scan_id: str, lang: Lang = "ko"):
    if scan_id not in scans:
        raise HTTPException(status_code=404, detail=ERRORS["scan_not_found"][lang])

    # 기록에는 언어가 없다. 조회할 때 요청한 언어의 문구를 붙인다.
    record = scans[scan_id]
    findings = record["findings"]
    error = record["error"]
    return {
        "scan_id": scan_id,
        "status": record["status"],
        "findings": [{**finding, "explain": explain(finding["rule"], lang)} for finding in findings],
        "fix_steps": FIX_STEPS[lang] if findings else [],
        "error": ERRORS[error][lang] if error else None,
    }


# 화면. web 폴더를 빌드한 결과다. 위의 주소와 맞지 않는 요청만 여기로 온다.
if WEB_DIR.is_dir():
    app.mount("/", StaticFiles(directory=WEB_DIR, html=True))
else:
    logger.warning("화면이 없습니다. web 폴더에서 npm ci와 npm run build를 실행하세요.")
