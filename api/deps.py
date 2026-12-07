"""주소(라우터)들이 함께 쓰는 "주입할 것"들. (의존성 주입)

FastAPI 의 Depends(...) 에 넣는 함수입니다. 주소는 "무엇이 필요한지"만 적고,
실제로 무엇을 줄지는 여기서 정합니다. 그래서 테스트에서는 가짜로 바꿔 끼울 수 있습니다.

  DB  → repo.get_repo
  AI  → deps.get_ask_ai (바당이 챗봇이 Gemini 를 부르는 함수. 키가 없으면 None)

앞으로 주소들이 함께 쓸 것이 생기면 여기에 함수를 더합니다.
"""

from config import settings
from services.gemini import ask_gemini, ask_gemini_json


def get_ask_ai():
    """바당이 챗봇이 쓸 'AI 에게 묻기' 함수. 키가 없으면 None → 서비스가 AI 없이 답합니다.
    테스트는 이것을 가짜 함수로 바꿔 끼워 진짜 Gemini 를 부르지 않습니다."""
    return ask_gemini if settings.gemini_api_key else None


def get_admin_ai_asker():
    """관리자 AI 비서가 쓸 JSON 호출 함수. (system, user_text, api_key) → str.
    서버 키도 없고 요청 키도 없으면 None 처럼 동작하도록 라우터가 판단합니다."""
    return ask_gemini_json
