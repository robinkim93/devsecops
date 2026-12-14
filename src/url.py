from urllib.parse import urlparse

u = urlparse("https://github.com/robinkim93/devsecops/")

path = u.path.strip("/").split("/")

print(path[0], path[1].removesuffix(".git"))