"""환경변수(.env)를 한 곳에서 읽습니다.

비밀 값은 코드에 적지 않고 api/.env 파일에 둡니다. (.env 는 git 에 올라가지 않습니다)
처음에는 .env.example 을 .env 로 복사해서 값을 채우세요.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# 어디서 실행하든 api/.env 를 읽도록 이 파일 위치를 기준으로 찾습니다.
load_dotenv(Path(__file__).parent / ".env")


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


class Settings:
    # Supabase (DB)
    supabase_url = _env("SUPABASE_URL").rstrip("/")
    supabase_service_role_key = _env("SUPABASE_SERVICE_ROLE_KEY")

    # 이 서버를 불러도 되는 화면 주소들(쉼표로 구분). 배포한 웹·앱 주소를 여기에 추가합니다.
    allowed_origins = [o.strip() for o in _env("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()]

    # 바당이 챗봇(POST /kid-trip/chat). 키가 비어 있으면 AI 없이 정해진 안내만 돌려줍니다.
    # 기본 모델: 2026-12 에 gemini-2.5-flash 가 새 키에서 404(새 사용자에게 안 열림)라 3.5 flash-lite 로 바꿨어요.
    gemini_api_key = _env("GEMINI_API_KEY")
    gemini_model = _env("GEMINI_MODEL", "gemini-3.5-flash-lite")

    # 관리자 이메일(쉼표로 구분). 이 이메일로 로그인한 사람만 /admin 주소를 쓸 수 있습니다.
    # 화면이 "나는 관리자"라고 우기지 못하게 서버 환경변수에서만 정합니다.
    admin_emails = [e.strip().lower() for e in _env("ADMIN_EMAILS").split(",") if e.strip()]


settings = Settings()
