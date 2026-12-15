import json
import os
import shutil
import sys
import subprocess
import tempfile
from urllib.error import HTTPError
from urllib.request import urlopen
import zipfile

from githuburl import splitGitUrl

github_url = sys.argv[1]
report_file = "./gitleaks-result/result.json"
MAX_SIZE = 100 * 1024 * 1024
# MAX_SIZE = 1024
current_size = 0
TIME_OUT = 10
current_unzip_size = 0
    
githubinfo = splitGitUrl(github_url)
zip_url = f"https://github.com/{githubinfo[0]}/{githubinfo[1]}/archive/HEAD.zip"

work_dir = tempfile.mkdtemp()

try:
    # zip 파일 다운로드
    response = urlopen(zip_url, timeout=TIME_OUT)
    zip_path = f"{work_dir}/src.zip"
    with open(zip_path, "wb") as bin_file:
        shutil.copyfileobj(response, bin_file)
    iscreatedzip = os.path.exists(zip_path)
    if iscreatedzip == False:
        print("zip 파일 다운로드 중 에러")
        sys.exit(1)
    
    print("작업폴더:", work_dir)

    local_zip_file = zipfile.ZipFile(zip_path)
    for unzip_data in local_zip_file.infolist():
        size = unzip_data.file_size
        if size + current_unzip_size >= MAX_SIZE:
            print("unzip 용량 초과")
            sys.exit(1)
        else:
            current_unzip_size += size

    local_zip_file.extractall(work_dir)

    # 용량 검사
    for dirpath, dirnames, filenames in os.walk(work_dir):
        for filename in filenames :
            file_path = os.path.join(dirpath, filename)
            size = os.path.getsize(file_path)
            if size + current_size >= MAX_SIZE:
                print("전체 폴더 용량 초과")
                sys.exit(1)
            else:
                current_size += size
    
    # gitleaks 검사 
    process = subprocess.run(["gitleaks", "detect", "--source", work_dir, "--no-git", "--report-format", "json", "--report-path", report_file, "--redact"], timeout=TIME_OUT)
    # process = subprocess.run(f"gitleaks detect --source ${path} --no-git --report-format json --report-path ./gitleaks-result/result.json --redact")
except subprocess.TimeoutExpired:
    print("시간 초과")
    sys.exit(1)
except HTTPError:
    print("zip 파일 다운로드 중 에러")
    sys.exit(1)
finally:
    shutil.rmtree(work_dir)
    print("삭제 확인", os.path.exists(work_dir))
    # print(os.path.getsize(zip_path))


with open(report_file, encoding="utf-8") as f:
    findings = json.load(f)

# 압축파일의 최상단 폴더명
top_folder_name = local_zip_file.namelist()[0]

# 압축해제한 폴더/최상단 폴더명
repo_root = os.path.join(work_dir, top_folder_name)

for finding in findings :
    # relpath로 전체경로와 기준경로를 주면 기준경로를 기준으로 전체경로의 상대경로를 추출하여 나오게 됨.
    print(f"파일 경로 = {os.path.relpath(finding["File"], repo_root)}, 줄번호 = {finding["StartLine"]}, 탐지 rule = {finding["RuleID"]}")
    # with open(finding["File"], encoding="utf-8") as f:
    #     lines = f.readlines()
    #     line = lines[finding["StartLine"] - 1]
    
    # print(line)