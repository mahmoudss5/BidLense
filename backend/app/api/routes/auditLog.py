from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import AwareDatetime

from app.api.deps import require_admin
from app.dependencies.AuditLogRepository_dependencies import get_audit_log_repository_service
from app.models.Constants.actionResault import ActionResult
from app.models.Constants.actionTypes import ActionType
from app.schemas.audit_log import AuditLogOut
from app.services.AuditLogservice import AuditLogService

router = APIRouter(
    prefix="/audit", tags=["Audit logs"], dependencies=[Depends(require_admin)]
)


@router.get("/", response_model=list[AuditLogOut])
def get_all(
    user_id: int | None = Query(default=None, ge=1),
    username: str | None = Query(default=None, description="Actor's login email"),
    action: ActionType | None = None,
    result: ActionResult | None = None,
    date_from: AwareDatetime | None = Query(
        default=None, description="Inclusive start, with timezone offset"
    ),
    date_to: AwareDatetime | None = Query(
        default=None, description="Exclusive end, with timezone offset"
    ),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
):
    if date_from is not None and date_to is not None and date_from >= date_to:
        raise HTTPException(
            status_code=422, detail="The start date must be earlier than the end date"
        )
    # Audit timestamps are stored as UTC without timezone information.
    return audit_log_service.get_all(
        user_id=user_id,
        username=username,
        action=action,
        result=result,
        date_from=(
            date_from.astimezone(timezone.utc).replace(tzinfo=None)
            if date_from is not None else None
        ),
        date_to=(
            date_to.astimezone(timezone.utc).replace(tzinfo=None)
            if date_to is not None else None
        ),
        skip=skip,
        limit=limit,
    )


@router.get("/user/{user_id}", response_model=list[AuditLogOut])
def get_all_by_user_id(
    user_id: int,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
):
    return audit_log_service.get_all(user_id=user_id, skip=skip, limit=limit)


@router.get("/username/{username}", response_model=list[AuditLogOut])
def get_all_by_username(
    username: str,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
):
    return audit_log_service.get_all(username=username, skip=skip, limit=limit)


@router.get("/action/{action}", response_model=list[AuditLogOut])
def get_all_by_action(
    action: ActionType,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
):
    return audit_log_service.get_all(action=action, skip=skip, limit=limit)


@router.get("/result/{result}", response_model=list[AuditLogOut])
def get_all_by_result(
    result: ActionResult,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
):
    return audit_log_service.get_all(result=result, skip=skip, limit=limit)
