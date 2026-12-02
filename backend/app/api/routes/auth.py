from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, verify_password
from app.db.session import get_db
from app.dependencies.AuditLogRepository_dependencies import get_audit_log_repository_service
from app.models.Constants.actionTypes import ActionType
from app.models.user import User
from app.schemas.auth import TokenResponse
from app.services.AuditLogservice import AuditLogService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
):
    email = form_data.username.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    with audit_log_service.track(user.id if user else None, ActionType.Login):
        if user is None or not verify_password(form_data.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is inactive",
            )
        token = create_access_token(subject=str(user.id))
    return TokenResponse(
        access_token=token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
