from datetime import datetime

from sqlalchemy import Column, Integer, String, DateTime

from app.db.base import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    action = Column(String, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    result = Column(String, index=True)