from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Integer, String

from app.db.base import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    # Actor ID is intentionally not a foreign key: history survives user deletion.
    # Unknown-account logins and system startup actions have no actor and use NULL.
    user_id = Column(Integer, index=True, nullable=True)
    action = Column(String, index=True)
    timestamp = Column(
        DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )
    result = Column(String, index=True)
