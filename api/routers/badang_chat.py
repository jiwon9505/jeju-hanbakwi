"""바당이 챗봇 주소. 누구나 쓸 수 있습니다. 일은 services/badang_chat.py 가 합니다. (기획: docs/badang-chat.md)"""

from fastapi import APIRouter, Depends

from deps import get_ask_ai
from repo import get_repo
from schemas import BadangChatReply, BadangChatRequest
from services.badang_chat import chat

router = APIRouter(tags=["꼬마 탐험대 일정"])


@router.post("/kid-trip/chat", response_model=BadangChatReply)
def badang_chat(body: BadangChatRequest, repo=Depends(get_repo), ask_ai=Depends(get_ask_ai)):
    try:
        spots, _ = repo.list_coast_spots()
    except Exception:  # DB 가 꺼져 있어도 명소 목록 없이 대답해요(명소 단추만 없음)
        spots = []
    history = [t.model_dump() for t in body.history]
    return chat(body.message, history, body.lang, spots, ask_ai)
