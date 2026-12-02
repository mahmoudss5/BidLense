from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.db.session import get_db
from app.dependencies.AuditLogRepository_dependencies import get_audit_log_repository_service
from app.dependencies.user_dependencies import get_user_service
from app.models.Constants.actionTypes import ActionType
from app.models.user import User, UserRole
from app.schemas.user import (
    AdminUserCreate,
    AdminUserUpdate,
    DashboardStats,
    UserOut,
)
from app.services.AuditLogservice import AuditLogService
from app.services.user_service import UserService
from app.tasks.celery_app import celery_app
from app.tasks.tasks import send_welcome_email

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard", response_model=DashboardStats)
def dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    total = db.query(User).count()
    active = db.query(User).filter(User.is_active.is_(True)).count()
    admins = db.query(User).filter(User.role == UserRole.ADMIN.value).count()
    regular = db.query(User).filter(User.role == UserRole.USER.value).count()

    return DashboardStats(
        total_users=total,
        active_users=active,
        inactive_users=total - active,
        admin_users=admins,
        regular_users=regular,
    )


@router.get("/users", response_model=list[UserOut])
def list_users(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None, description="Search by email or name"),
    role: UserRole | None = None,
    is_active: bool | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    query = db.query(User)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            (User.email.ilike(term)) | (User.full_name.ilike(term))
        )
    if role is not None:
        query = query.filter(User.role == role.value)
    if is_active is not None:
        query = query.filter(User.is_active.is_(is_active))

    return query.order_by(User.id.desc()).offset(skip).limit(limit).all()


@router.get("/users/{user_id}", response_model=UserOut)
def get_user(
    user_id: int,
    user_service: UserService = Depends(get_user_service),
    _: User = Depends(require_admin),
):
    return user_service.get_user_or_404(user_id)


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: AdminUserCreate,
    admin: User = Depends(require_admin),
    user_service: UserService = Depends(get_user_service),
):
    return user_service.create_user(payload, admin)


@router.patch("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    payload: AdminUserUpdate,
    admin: User = Depends(require_admin),
    user_service: UserService = Depends(get_user_service),
):
    return user_service.admin_update_user(user_id, payload, admin)


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    user_service: UserService = Depends(get_user_service),
    admin: User = Depends(require_admin),
):
    user_service.delete_user(user_id, admin)
    return None


@router.post("/users/{user_id}/send-welcome-email")
def queue_welcome_email(
    user_id: int,
    admin: User = Depends(require_admin),
    user_service: UserService = Depends(get_user_service),
    audit_log_service: AuditLogService = Depends(get_audit_log_repository_service),
):
    with audit_log_service.track(admin.id, ActionType.Send_welcome_email):
        target = user_service.get_user_or_404(user_id)
        try:
            task = send_welcome_email.delay(target.id, target.email)
        except Exception as exc:
            raise HTTPException(
                status_code=503,
                detail="Could not connect to the background task broker",
            ) from exc

    return {"task_id": task.id, "message": "Welcome email task queued"}


@router.get("/tasks/{task_id}")
def get_task_status(
    task_id: str,
    _: User = Depends(require_admin),
):
    task = celery_app.AsyncResult(task_id)
    response = {"task_id": task_id, "status": task.status}
    if task.successful():
        response["result"] = task.result
    return response
