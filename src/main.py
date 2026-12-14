import json
import os
import shutil
import sys
import subprocess
import tempfile
from urllib.parse import urlparse

path = sys.argv[1]
github_url = sys.argv[2]
report_file = "./gitleaks-result/result.json"
MAX_SIZE = 100 * 1024 * 1024
current_size = 0
TIME_OUT = 10

def splitGitUrl(url: str):
    u = urlparse(url)
    path = u.path.strip("/").split("/")
    if len(path) != 2 :
        print("유효한 github 주소가 아님")
        sys.exit(1)
    owner = path[0]
    repo = path[1].removesuffix(".git")
    return owner, repo
    
print(splitGitUrl(github_url))

for dirpath, dirnames, filenames in os.walk(path):
    for filename in filenames :
        file_path = os.path.join(dirpath, filename)
        size = os.path.getsize(file_path)
        if size + current_size >= MAX_SIZE:
            print("용량 초과")
            sys.exit(1)
        else:
            current_size += size

work_dir = tempfile.mkdtemp()

try:
    scan_dir = os.path.join(work_dir, "src")
    print("작업폴더:", work_dir)
    shutil.copytree(path, scan_dir, symlinks=True)
    process = subprocess.run(["gitleaks", "detect", "--source", scan_dir, "--no-git", "--report-format", "json", "--report-path", report_file, "--redact"], timeout=TIME_OUT)
    # process = subprocess.run(f"gitleaks detect --source ${path} --no-git --report-format json --report-path ./gitleaks-result/result.json --redact")
except subprocess.TimeoutExpired:
    print("시간 초과")
    sys.exit(1)
finally:
    shutil.rmtree(work_dir)
    print("삭제 확인", os.path.exists(work_dir))


with open(report_file, encoding="utf-8") as f:
    findings = json.load(f)

# for finding in findings :
#     print(f"파일 경로 = ${finding["File"]}, 줄번호 = ${finding["StartLine"]}, 탐지 rule = ${finding["RuleID"]}")
    # with open(finding["File"], encoding="utf-8") as f:
    #     lines = f.readlines()
    #     line = lines[finding["StartLine"] - 1]
    
    # print(line)