

from backend.app.dependencies.AuditLogRepository_dependencies import get_audit_log_repository_service
from backend.app.models.auditLog import AuditLog
from backend.app.services.AuditLogservice import  AuditLogService
from backend.app.dependencies import AuditLogRepository_dependencies
from ast import List
from passlib import _logging
from fastapi import APIRouter, Depends


router = APIRouter(prefix="/audit",tags=["audit"])
logger=_logging.logger(__name__)


@router.get("/",response_model=List[AuditLog])
def get_all(audit_log_repository_service:AuditLogService=Depends(get_audit_log_repository_service)):
    return audit_log_repository_service.get_all()
    
@router.get("{user_id}",response_model=List[AuditLog])
def get_all_by_userId(
    user_id:int,    
    auditLogService:AuditLogService=Depends(get_audit_log_repository_service)
):    
    return auditLogService.get_all_by_userId(user_id)

@router.get("{username}",response_model=List[AuditLog])
def get_all_by_userName(
    username:str,
    auditLogService:AuditLogService=Depends(get_audit_log_repository_service)
):    
    return auditLogService.get_all_by_userName(username)

@router.get("/action/{action}",response_model=List[AuditLog])
def get_all_by_action(
    action:str,
    auditLogService:AuditLogService=Depends(get_audit_log_repository_service)
):
    return auditLogService.get_all_by_action(action)

@router.get("/result/{result}",response_model=List[AuditLog])
def get_all_by_result(
    result:str,
    auditLogService:AuditLogService=Depends(get_audit_log_repository_service)
):
    return auditLogService.get_all_by_result(result)
