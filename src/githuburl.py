from urllib.parse import urlparse
import re
import sys

def splitGitUrl(url: str):
    try:
        u = urlparse(url)
    except ValueError:
        print("유효한 주소가 아님")
        sys.exit(1)

    scheme = u.scheme
    if scheme != "https":
        print("유효한 주소가 아님")
        sys.exit(1)

    hostname = u.hostname
    if hostname != "github.com" :
        print("유효한 주소가 아님")
        sys.exit(1)

    path = u.path.strip("/").split("/")
    if len(path) != 2 :
        print("유효한 주소가 아님")
        sys.exit(1)
    
    owner = path[0]
    repo = path[1].removesuffix(".git")

    if re.fullmatch(r"[A-Za-z0-9._-]+", owner) == None or re.fullmatch(r"[A-Za-z0-9._-]+", repo) == None :
        print("유효한 주소가 아님")
        sys.exit(1)

    return owner, repo