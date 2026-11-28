



from datetime import datetime
from backend.app.models.Constants import actionResault
from pydantic import BaseModel

class AuditLog(BaseModel):
    id: int
    user_id: int
    action: str
    result: actionResault
    timestamp: datetime