EXPLAINS = {
    "ko": {
        "generic-api-key": "API 키나 비밀번호로 보이는 값이 코드에 있습니다. 진짜 키라면 이 값을 본 사람이 그 서비스를 마음대로 쓸 수 있습니다.",
        "curl-auth-header": "curl 명령에 서버 인증 값이 적혀 있습니다. 진짜 값이라면 이 값을 본 사람이 같은 권한으로 서버에 요청을 보낼 수 있습니다.",
        "jwt": "로그인한 사용자를 증명하는 데 쓰는 값(JWT)이 코드에 있습니다. 유효 기간이 남았다면 이 값을 본 사람이 그 사용자로 요청을 보낼 수 있습니다.",
    },
    "en": {
        "generic-api-key": "A value that looks like an API key or password is in the code. If it is real, anyone who sees it can use that service as you.",
        "curl-auth-header": "A curl command contains a server credential. If it is real, anyone who sees it can send requests to the server with the same access.",
        "jwt": "The code contains a JWT, a value that proves who a signed-in user is. If it has not expired, anyone who sees it can send requests as that user.",
    },
}

DEFAULT_EXPLAIN = {
    "ko": "비밀 값으로 보이는 글자가 코드에 있습니다. 이 종류의 자세한 설명은 아직 없습니다. 진짜 비밀 값인지 먼저 확인하세요.",
    "en": "A value that looks like a secret is in the code. There is no detailed explanation for this type yet. Check first whether the value is real.",
}

FIX_STEPS = {
    "ko": [
        "키 폐기: 값을 발급한 곳에서 이 값을 더는 쓸 수 없게 만드세요. 코드에서 지우기만 하면 이미 값을 본 사람이 계속 쓸 수 있습니다.",
        "코드에서 제거: 코드에 적힌 값을 지우세요. 새로 발급받은 값은 코드에 적지 말고 환경 변수로 넣으세요.",
        "커밋 기록에서 제거: git의 옛 커밋에 남은 값도 지우세요. 지금 코드에서 지워도 옛 커밋을 열면 값이 보입니다.",
    ],
    "en": [
        "Revoke the key: Disable the value where it was issued. If you only delete it from the code, anyone who already saw it can keep using it.",
        "Remove it from the code: Delete the value from the code. Put the newly issued value in an environment variable, not in the code.",
        "Remove it from the commit history: Delete the value from old git commits too. It stays visible there even after you remove it from the current code.",
    ],
}


def explain(rule: str, lang: str) -> str:
    return EXPLAINS[lang].get(rule, DEFAULT_EXPLAIN[lang])
