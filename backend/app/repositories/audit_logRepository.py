from backend.app.models.Constants import actionResault
from ast import List
from datetime import datetime

from backend.app.models.auditLog import AuditLog
from sqlalchemy.orm import Session



class AuditLogRepository:
    def __init__(self,db:Session):
        self.db = db

    def create(self,user_id:int , action:str) -> int:
        log = AuditLog(user_id=user_id , action=action,timestamp=datetime.now(),result=actionResault.SUCCESS)
        self.db.add(log)
        log_id=log.id
        return log_id   
    
    def get_all(self) -> List[AuditLog]:
        return self.db.query(AuditLog).all()

    def get_all_by_userId(self,user_id:int) -> List[AuditLog]:
        return self.db.query(AuditLog).filter(AuditLog.user_id == user_id).all()
    
    def get_all_by_action(self,action:str) -> List[AuditLog]:
        return self.db.query(AuditLog).filter(AuditLog.action == action).all()
        
    def update_result(self,log_id:int,new_result:actionResault) -> int:
        log = self.db.query(AuditLog).filter(AuditLog.id == log_id).first()
        log.result = new_result
        self.db.add(log)
        self.db.commit()
        return log.id



    
        


