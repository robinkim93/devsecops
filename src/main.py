import sys

from errors import ScanError
from explains import FIX_STEPS, explain
from scanner import scan

if len(sys.argv) != 2:
    print("사용법: python src/main.py https://github.com/소유자/저장소")
    sys.exit(1)

try:
    findings = scan(sys.argv[1])
except ScanError as error:
    print(error)
    sys.exit(1)

print(f"찾은 수 = {len(findings)}")

for finding in findings:
    print("------------------------------------------------")
    print(f"파일 경로 = {finding["file"]}, 줄번호 = {finding["line"]}, 탐지 rule = {finding["rule"]}")
    print(f"{finding["rule"]}: {explain(finding["rule"], "ko")}")

if findings:
    print("------------------------------------------------")
    print("고칠 순서")
    for number, step in enumerate(FIX_STEPS["ko"], start=1):
        print(f"{number}. {step}")
