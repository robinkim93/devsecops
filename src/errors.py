# 오류 코드 → 사용자에게 보여 줄 문구
ERRORS = {
    "invalid_url": {
        "ko": "유효한 주소가 아닙니다. https://github.com/소유자/저장소 형식으로 넣으세요.",
        "en": "This is not a valid address. Use the form https://github.com/owner/repository.",
    },
    "repo_not_found": {
        "ko": "저장소를 찾을 수 없습니다. 주소가 맞는지, 공개 저장소인지 확인하세요.",
        "en": "Repository not found. Check the address and make sure the repository is public.",
    },
    "repo_too_large": {
        "ko": "저장소가 크기 상한(100MB)을 넘습니다.",
        "en": "The repository is larger than the 100 MB limit.",
    },
    "download_failed": {
        "ko": "저장소를 내려받지 못했습니다. 잠시 뒤에 다시 검사하세요.",
        "en": "The repository could not be downloaded. Try again in a moment.",
    },
    "download_timeout": {
        "ko": "저장소를 내려받는 시간이 상한을 넘었습니다.",
        "en": "Downloading the repository took too long.",
    },
    "bad_zip": {
        "ko": "내려받은 압축 파일을 열 수 없습니다.",
        "en": "The downloaded archive could not be opened.",
    },
    "scan_timeout": {
        "ko": "검사 시간이 상한(10초)을 넘었습니다.",
        "en": "The scan took longer than the 10-second limit.",
    },
    "gitleaks_missing": {
        "ko": "gitleaks가 설치되어 있지 않습니다.",
        "en": "gitleaks is not installed on the server.",
    },
    "scan_failed": {
        "ko": "검사 중에 오류가 났습니다.",
        "en": "Something went wrong during the scan.",
    },
    "scan_not_found": {
        "ko": "없는 검사 ID입니다. 서버를 다시 켜면 이전 검사 기록은 사라집니다.",
        "en": "No scan has this ID. Earlier scans are lost when the server restarts.",
    },
}


class ScanError(Exception):
    """검사 실패. code는 ERRORS의 열쇠다."""

    def __init__(self, code: str):
        super().__init__(ERRORS[code]["ko"])
        self.code = code
