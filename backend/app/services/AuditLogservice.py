


from app.services.user_service import UserService
from backend.app.models.Constants import actionResault
from backend.app.models.auditLog import AuditLog
from backend.app.repositories.audit_logRepository import AuditLogRepository
from ast import List
from backend.app.dependencies import AuditLogRepository_dependencies

class AuditLogService:
    def __init__(self,audit_log_repository:AuditLogRepository,user_service:UserService):
        self.audit_log_repository = audit_log_repository
    
    def create(self,user_id:int,action:str) -> int:
        return self.audit_log_repository.create(user_id,action)

    def get_all(self)->List[AuditLog]:
        return self.audit_log_repository.get_all()    
    
    def get_all_by_userId(self,user_id:int) -> List[AuditLog]:
        return self.audit_log_repository.get_all_by_userId(user_id)
    
    def get_all_by_action(self,action:str) -> List[AuditLog]:
        return self.audit_log_repository.get_all_by_action(action)
    
    def update_result(self,log_id:int,new_result:actionResault) -> int:
        return self.audit_log_repository.update_result(log_id,new_result)

    def get_all_by_result(self,result:actionResault) -> List[AuditLog]:
        return self.audit_log_repository.get_all_by_result(result)

    def get_all_by_userName(self,user_name:str) -> List[AuditLog]:
         user_id=self.user_service.get_user_id_by_userName(user_name)
         return self.audit_log_repository.get_all_by_userId(user_id)


