import logging
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import datetime

from app.models.auditLog import AuditLog
from app.models.Constants.actionResault import ActionResult
from app.models.Constants.actionTypes import ActionType
from app.repositories.audit_logRepository import AuditLogRepository

logger = logging.getLogger(__name__)


class AuditLogService:
    def __init__(self, audit_log_repository: AuditLogRepository):
        self.audit_log_repository = audit_log_repository

    @contextmanager
    def track(self, user_id: int | None, action: ActionType) -> Iterator[None]:
        """Commit a change with its success log, or roll back and record failure."""
        db = self.audit_log_repository.db
        try:
            yield
            self.audit_log_repository.create(user_id, action, ActionResult.SUCCESS)
            db.commit()
        except Exception:
            db.rollback()
            try:
                self.audit_log_repository.create(user_id, action, ActionResult.FAILURE)
                db.commit()
            except Exception:
                db.rollback()
                # Preserve the original error if even the failure log cannot be saved.
                logger.exception("Could not persist audit failure for action %s", action.value)
            raise

    def get_all(
        self,
        *,
        user_id: int | None = None,
        username: str | None = None,
        action: ActionType | None = None,
        result: ActionResult | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        skip: int = 0,
        limit: int = 100,
    ) -> list[AuditLog]:
        return self.audit_log_repository.get_all(
            user_id=user_id,
            username=username,
            action=action,
            result=result,
            date_from=date_from,
            date_to=date_to,
            skip=skip,
            limit=limit,
        )
