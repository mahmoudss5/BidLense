from sqlalchemy.orm import Session

from app.models.auditLog import AuditLog
from app.models.Constants.actionResault import ActionResult
from app.models.Constants.actionTypes import ActionType
from app.models.user import User


class AuditLogRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        user_id: int | None,
        action: ActionType,
        result: ActionResult = ActionResult.SUCCESS,
    ) -> AuditLog:
        log = AuditLog(user_id=user_id, action=action.value, result=result.value)
        self.db.add(log)
        self.db.flush()
        return log

    def get_all(
        self,
        *,
        user_id: int | None = None,
        username: str | None = None,
        action: ActionType | None = None,
        result: ActionResult | None = None,
        skip: int = 0,
        limit: int = 100,
    ) -> list[AuditLog]:
        query = self.db.query(AuditLog)
        if user_id is not None:
            query = query.filter(AuditLog.user_id == user_id)
        if username is not None:
            # Authentication uses email as the username; User has no username column.
            query = query.join(User, User.id == AuditLog.user_id).filter(
                User.email == username.strip().lower()
            )
        if action is not None:
            query = query.filter(AuditLog.action == action.value)
        if result is not None:
            query = query.filter(AuditLog.result == result.value)
        return (
            query.order_by(AuditLog.timestamp.desc(), AuditLog.id.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
