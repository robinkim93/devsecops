from urllib.parse import urlparse
import re

from errors import ScanError


def splitGitUrl(url: str):
    """GitHub 저장소 주소에서 소유자 이름과 저장소 이름을 뽑는다. 잘못된 주소면 ScanError를 낸다."""
    try:
        u = urlparse(url.strip())
        hostname = u.hostname
    except ValueError:
        raise ScanError("invalid_url")

    if u.scheme != "https" or hostname != "github.com":
        raise ScanError("invalid_url")

    path = u.path.strip("/").split("/")
    if len(path) != 2:
        raise ScanError("invalid_url")

    owner = path[0]
    repo = path[1].removesuffix(".git")

    for name in (owner, repo):
        if re.fullmatch(r"[A-Za-z0-9._-]+", name) is None or name in (".", ".."):
            raise ScanError("invalid_url")

    return owner, repo
