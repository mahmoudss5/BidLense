from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.Constants.actionResault import ActionResult
from app.models.Constants.actionTypes import ActionType


class AuditLogOut(BaseModel):
    id: int
    user_id: int | None
    action: ActionType
    result: ActionResult
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
