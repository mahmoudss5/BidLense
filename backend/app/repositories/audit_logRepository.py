from sqlalchemy.orm import Session, aliased

from app.models.auditLog import AuditLog
from app.models.Constants.actionResault import ActionResult
from app.models.Constants.actionTypes import ActionType
from app.models.user import User

Admin = aliased(User)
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
        self, *, user_id=None, username=None, action=None, result=None,
        date_from=None, date_to=None, skip=0, limit=100
    ):
        query = (
            self.db.query(
                AuditLog.id,
                AuditLog.user_id,
                User.email.label("email"),
                User.full_name.label("full_name"),
                AuditLog.action,
                AuditLog.result,
                AuditLog.timestamp,
                Admin.full_name.label("user_added_by"),
            )
            .select_from(AuditLog)
            .outerjoin(User, User.id == AuditLog.user_id)
            .outerjoin(Admin, Admin.id == User.added_by)
        )

        if user_id is not None:
            query = query.filter(AuditLog.user_id == user_id)
        if username is not None:
            query = query.filter(User.email == username.strip().lower())
        if action is not None:
            query = query.filter(AuditLog.action == action.value)
        if result is not None:
            query = query.filter(AuditLog.result == result.value)
        if date_from is not None:
            query = query.filter(AuditLog.timestamp >= date_from)
        if date_to is not None:
            query = query.filter(AuditLog.timestamp < date_to)

        return (
            query.order_by(AuditLog.timestamp.desc(), AuditLog.id.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
