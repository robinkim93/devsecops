FROM python:3.12-slim

WORKDIR /app

COPY src/main.py src/scanner.py src/errors.py src/explains.py src/githuburl.py ./

COPY --from=ghcr.io/gitleaks/gitleaks:v8.30.1 /usr/bin/gitleaks /usr/local/bin/gitleaks

USER nobody

ENTRYPOINT [ "python", "main.py" ]