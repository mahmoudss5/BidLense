from fastapi import Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.AuditLogRepository_dependencies import get_audit_log_repository_service
from app.repositories.user_repository import UserRepository
from app.services.AuditLogservice import AuditLogService
from app.services.user_service import UserService


def get_user_repository(db: Session = Depends(get_db)) -> UserRepository:
    return UserRepository(db)


def get_user_service(
    db: Session = Depends(get_db),
    user_repository: UserRepository = Depends(get_user_repository),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
) -> UserService:
    return UserService(
        db=db, user_repository=user_repository, audit_log_service=audit_log_service
    )
