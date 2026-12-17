import json
import os
import subprocess
import tempfile
from urllib.error import HTTPError
from urllib.request import urlopen
import zipfile

from errors import ScanError
from githuburl import splitGitUrl

MAX_SIZE = 100 * 1024 * 1024
TIME_OUT = 10
CHUNK_SIZE = 1024 * 1024


def download_zip(zip_url: str, zip_path: str):
    downloaded = 0
    try:
        with urlopen(zip_url, timeout=TIME_OUT) as response, open(zip_path, "wb") as zip_file:
            while chunk := response.read(CHUNK_SIZE):
                downloaded += len(chunk)
                if downloaded > MAX_SIZE:
                    raise ScanError("repo_too_large")
                zip_file.write(chunk)
    except HTTPError as error:
        if error.code == 404:
            raise ScanError("repo_not_found")
        raise ScanError("download_failed")
    except TimeoutError:
        raise ScanError("download_timeout")
    except OSError:
        raise ScanError("download_failed")


def unzip(zip_path: str, source_dir: str) -> str:
    """압축을 풀고, 압축 파일의 최상단 폴더 경로를 돌려준다."""
    try:
        with zipfile.ZipFile(zip_path) as zip_file:
            # 압축을 풀기 전에 푼 뒤의 크기를 먼저 확인한다.
            if sum(info.file_size for info in zip_file.infolist()) > MAX_SIZE:
                raise ScanError("repo_too_large")
            zip_file.extractall(source_dir)
            top_folder = zip_file.namelist()[0].split("/")[0]
    except (zipfile.BadZipFile, IndexError):
        raise ScanError("bad_zip")
    return os.path.join(source_dir, top_folder)


def run_gitleaks(source_dir: str, report_file: str) -> list[dict]:
    # --exit-code 0: 시크릿을 찾아도 0으로 끝난다. 그래서 0이 아니면 gitleaks 자체의 오류다.
    command = [
        "gitleaks", "detect", "--source", source_dir, "--no-git", "--redact",
        "--report-format", "json", "--report-path", report_file, "--exit-code", "0",
    ]
    try:
        process = subprocess.run(command, timeout=TIME_OUT, capture_output=True)
    except subprocess.TimeoutExpired:
        raise ScanError("scan_timeout")
    except FileNotFoundError:
        raise ScanError("gitleaks_missing")
    if process.returncode != 0:
        raise ScanError("scan_failed")

    with open(report_file, encoding="utf-8") as f:
        return json.load(f)


def scan(github_url: str) -> list[dict]:
    """공개 저장소 하나를 검사한다. 시크릿 원본은 결과에 넣지 않는다."""
    owner, repo = splitGitUrl(github_url)
    zip_url = f"https://github.com/{owner}/{repo}/archive/HEAD.zip"

    # with를 벗어나면 성공, 실패와 상관없이 작업 폴더가 지워진다.
    with tempfile.TemporaryDirectory() as work_dir:
        zip_path = os.path.join(work_dir, "src.zip")
        source_dir = os.path.join(work_dir, "src")

        download_zip(zip_url, zip_path)
        repo_root = unzip(zip_path, source_dir)
        findings = run_gitleaks(source_dir, os.path.join(work_dir, "result.json"))

        return [
            {
                "file": os.path.relpath(finding["File"], repo_root),
                "line": finding["StartLine"],
                "rule": finding["RuleID"],
            }
            for finding in findings
        ]
