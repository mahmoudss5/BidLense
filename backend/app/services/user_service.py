from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.Constants.actionTypes import ActionType
from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.user import (
    AdminUserCreate,
    AdminUserUpdate,
    MeUpdate,
    UserOut,
    UserSettings,
)
from app.services.AuditLogservice import AuditLogService


class UserService:
    def __init__(
        self,
        db: Session,
        user_repository: UserRepository,
        audit_log_service: AuditLogService,
    ):
        self.db = db
        self.user_repository = user_repository
        self.audit_log_service = audit_log_service

    def get_user_id_by_username(self, username: str) -> int | None:
         user= self.user_repository.get_user_by_username(username)
         if user:
             return user.id
         return None


    def get_user_by_id(self, user_id: int) -> User | None:
        return self.user_repository.get_user_by_id(user_id)

    def get_user_or_404(self, user_id: int) -> User:
        return self.user_repository.get_user_or_404(user_id)

    def create_user(self, payload: AdminUserCreate, admin: User) -> User:
        with self.audit_log_service.track(admin.id, ActionType.Add_user):
            email = str(payload.email).lower()
            if self.user_repository.get_user_by_email(email):
                raise HTTPException(status_code=409, detail="Email is already registered")
            user = User(
                email=email,
                full_name=payload.full_name.strip(),
                hashed_password=hash_password(payload.password),
                role=payload.role.value,
                is_active=payload.is_active,
                added_by=admin.id,
            )
            self.user_repository.create_user(user)
        return user

    def delete_user(self, user_id: int, admin: User) -> None:
        with self.audit_log_service.track(admin.id, ActionType.Delete_user):
            target = self.get_user_or_404(user_id)
            if target.id == admin.id:
                raise HTTPException(
                    status_code=400, detail="You cannot delete your own admin account"
                )
            self.protect_last_admin(
                target, target.role == UserRole.ADMIN.value and target.is_active
            )
            self.user_repository.delete_user(target)

    def update_user(self, payload: MeUpdate, current_user: User) -> User:
        with self.audit_log_service.track(current_user.id, ActionType.Update_user):
            changes = payload.model_dump(exclude_unset=True, exclude_none=True)
            old_password = changes.pop("old_password", None)
            if not changes:
                raise HTTPException(status_code=400, detail="No changes provided")
            if "password" in changes:
                if old_password is None:
                    raise HTTPException(status_code=400, detail="Old password is required")
                if not verify_password(old_password, current_user.hashed_password):
                    raise HTTPException(status_code=400, detail="Old password is incorrect")
            if "full_name" in changes:
                current_user.full_name = changes["full_name"].strip()
            if "password" in changes:
                current_user.hashed_password = hash_password(changes["password"])
        return current_user

    def admin_update_user(
        self, user_id: int, payload: AdminUserUpdate, admin: User
    ) -> User:
        with self.audit_log_service.track(admin.id, ActionType.Update_user):
            target = self.get_user_or_404(user_id)
            changes = payload.model_dump(exclude_unset=True, exclude_none=True)
            if not changes:
                raise HTTPException(status_code=400, detail="No changes provided")

            if target.id == admin.id and (
                changes.get("role") == UserRole.USER or changes.get("is_active") is False
            ):
                raise HTTPException(
                    status_code=400,
                    detail="You cannot demote or deactivate your own admin account",
                )

            new_role = changes.get("role", UserRole(target.role))
            new_is_active = changes.get("is_active", target.is_active)
            removing_admin_access = (
                target.role == UserRole.ADMIN.value
                and target.is_active
                and (new_role == UserRole.USER or not new_is_active)
            )
            self.protect_last_admin(target, removing_admin_access)

            if "email" in changes:
                email = str(changes["email"]).lower()
                duplicate = self.user_repository.get_user_by_email(email)
                if duplicate and duplicate.id != target.id:
                    raise HTTPException(status_code=409, detail="Email is already in use")
                target.email = email
            if "full_name" in changes:
                target.full_name = changes["full_name"].strip()
            if "password" in changes:
                target.hashed_password = hash_password(changes["password"])
            if "role" in changes:
                target.role = changes["role"].value
            if "is_active" in changes:
                target.is_active = changes["is_active"]
        return target

    def protect_last_admin(self, target: User, removing_admin_access: bool) -> None:
        if not removing_admin_access:
            return
        active_admin_count = (
            self.db.query(User)
            .filter(User.role == UserRole.ADMIN.value, User.is_active.is_(True))
            .count()
        )
        if (
            target.role == UserRole.ADMIN.value
            and target.is_active
            and active_admin_count <= 1
        ):
            raise HTTPException(
                status_code=400,
                detail="You cannot remove or deactivate the last active admin",
            )

    def get_user_settings(self, current_user)-> UserSettings:
      userSettings = UserSettings(
            full_name=current_user.full_name,
            email=current_user.email,
            role=current_user.role,
            status="Active" if current_user.is_active else "Inactive",
            member_since=current_user.created_at,
            added_by=None
        )
      if current_user.added_by:
        userSettings.added_by = self.get_user_by_id(current_user.added_by).full_name
      return userSettings

    def get_all_users_with_filter(
        self,
        skip: int = 0,
        limit: int = 100,
        search: str | None = None,
        role: UserRole | None = None,
        is_active: bool | None = None,
        added_by: str | None = None,
    ) -> list[UserOut]:
        users = self.user_repository.get_all_users_with_filter(
            skip=skip,
            limit=limit,
            search=search,
            role=role,
            is_active=is_active,
            added_by=added_by,
        )
        return [UserOut.model_validate(user) for user in users]
