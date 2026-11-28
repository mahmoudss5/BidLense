



from app.dependencies.user_dependencies import get_user_service
from app.services.user_service import UserService
from backend.app.services.AuditLogservice import AuditLogService
from app.db.session import get_db
from fastapi import Depends
from sqlalchemy.orm import Session
from backend.app.repositories.audit_logRepository import AuditLogRepository
def get_audit_log_repository(db:Session = Depends(get_db)):
    return AuditLogRepository(db)



def get_audit_log_repository_service(audit_log_repository:AuditLogRepository = Depends(get_audit_log_repository),
  userService:UserService = Depends(get_user_service)
):
    return AuditLogService(audit_log_repository,userService)