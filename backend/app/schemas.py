from pydantic import BaseModel, EmailStr
from datetime import datetime

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None

class ScoreCreate(BaseModel):
    game_mode: str
    score: int
    time_seconds: float
    targets_hit: int
    total_targets: int
    accuracy: float
    record_type: str | None = None
    record_value: float | None = None

class ScoreResponse(BaseModel):
    id: int
    user_id: int
    username: str
    game_mode: str
    score: int
    time_seconds: float
    targets_hit: int
    total_targets: int
    accuracy: float
    created_at: datetime

    class Config:
        from_attributes = True

class LeaderboardResponse(BaseModel):
    rank: int
    username: str
    score: int
    time_seconds: float
    targets_hit: int
    accuracy: float