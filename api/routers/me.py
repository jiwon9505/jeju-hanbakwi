"""로그인한 사용자 정보 조회(/me).

get_current_user 가 Supabase 로 확인한 사용자만 통과시킵니다.
관리자 여부(is_admin)와 정지 여부(suspended)는 서버가 직접 판단해 돌려줍니다.
"""

from fastapi import APIRouter, Depends

from auth import get_current_user, is_admin
from repo import get_repo
from schemas import Me, User

router = APIRouter(prefix="/me", tags=["내 정보"])


@router.get("", response_model=Me)
def me(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return {
        "id": user.id,
        "email": user.email,
        "is_admin": is_admin(user),
        "suspended": repo.is_suspended(user.id),
    }
