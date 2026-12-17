from fastapi import HTTPException
from sqlalchemy.orm import Session, aliased, contains_eager

from app.models.user import User, UserRole


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_id(self, user_id: int) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_user_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == email).first()

    def create_user(self, user: User) -> User:
        self.db.add(user)
        self.db.flush()
        return user

    def delete_user(self, user: User) -> None:
        self.db.delete(user)

    def get_All_users(
        self,
        skip: int = 0,
        limit: int = 100,
        search: str | None = None,
        role: UserRole | None = None,
        is_active: bool | None = None,
    ) -> list[User]:
        query = self.db.query(User)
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


    def get_user_or_404(self, user_id: int) -> User:
        user = self.get_user_by_id(user_id)
        if user is None:
            raise HTTPException(status_code=404, detail="User not found")
        return user

    def get_all_users_with_filter(
        self,
        skip: int = 0,
        limit: int = 100,
        search: str | None = None,
        role: UserRole | None = None,
        is_active: bool | None = None,
        added_by: str | None = None,
    ) -> list[User]:
        """Users newest first, each with `adder` loaded by the same JOIN (no N+1 queries)."""
        adder = aliased(User)
        query = (
            self.db.query(User)
            .outerjoin(adder, adder.id == User.added_by)
            .options(contains_eager(User.adder, alias=adder))
        )

        if search:
            term = f"%{search.strip()}%"
            query = query.filter(User.email.ilike(term) | User.full_name.ilike(term))
        if role is not None:
            query = query.filter(User.role == role.value)
        if is_active is not None:
            query = query.filter(User.is_active.is_(is_active))
        if added_by:
            term = f"%{added_by.strip()}%"
            query = query.filter(adder.full_name.ilike(term) | adder.email.ilike(term))

        return query.order_by(User.id.desc()).offset(skip).limit(limit).all()
