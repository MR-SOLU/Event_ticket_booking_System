from fastapi import HTTPException, status
from app.repositories.user_repository import UserRepository
from app.schemas.auth import UserRegister, UserLogin
from app.dependencies.security import hash_password, verify_password, create_access_token


class AuthService:
    def __init__(self, user_repo: UserRepository):
        self.user_repo = user_repo

    def register_user(self, payload: UserRegister):
        if self.user_repo.get_by_email(payload.email):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already registered",
            )
        hashed_pw = hash_password(payload.password)
        return self.user_repo.create(
            name=payload.name,
            email=payload.email,
            hashed_password=hashed_pw,
            role="user",
        )

    def authenticate_user(self, payload: UserLogin) -> dict:
        user = self.user_repo.get_by_email(payload.email)
        if not user or not verify_password(payload.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )
        token = create_access_token({"sub": str(user.id), "role": user.role})
        return {"access_token": token, "token_type": "bearer", "user": user}