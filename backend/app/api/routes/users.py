from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.dependencies.user_dependencies import get_user_service
from app.models.user import User
from app.schemas.user import MeUpdate, UserOut
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserOut)
def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/me", response_model=UserOut)
def update_my_profile(
    payload: MeUpdate,
    current_user: User = Depends(get_current_user),
    user_service: UserService = Depends(get_user_service),
):
    return user_service.update_user(payload, current_user)


@router.get("/settings/{user_id}")