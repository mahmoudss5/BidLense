from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.Constants.actionResault import ActionResult
from app.models.Constants.actionTypes import ActionType


class AuditLogOut(BaseModel):
    id: int
    user_id: int | None
    email: str | None
    full_name: str | None
    action: ActionType
    result: ActionResult
    timestamp: datetime
    user_added_by: str | None
    model_config = ConfigDict(from_attributes=True)
