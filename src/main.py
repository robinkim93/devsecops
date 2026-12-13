import json
import sys
import subprocess

path = sys.argv[1]
report_file = "./gitleaks-result/result.json"

# process = subprocess.run(["gitleaks", "detect", "--source", path, "--no-git", "--report-format", "json", "--report-path", report_file, "--redact"])
process = subprocess.run(f"gitleaks detect --source ${path} --no-git --report-format json --report-path ./gitleaks-result/result.json --redact")


with open(report_file, encoding="utf-8") as f:
    findings = json.load(f)

print(len(findings))

for finding in findings :
    print(f"파일 경로 = ${finding["File"]}, 줄번호 = ${finding["StartLine"]}, 탐지 rule = ${finding["RuleID"]}")
    # with open(finding["File"], encoding="utf-8") as f:
    #     lines = f.readlines()
    #     line = lines[finding["StartLine"] - 1]
    
    # print(line)