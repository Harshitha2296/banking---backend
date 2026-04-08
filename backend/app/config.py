from pydantic_settings import BaseSettings
from functools import lru_cache
 
class Settings(BaseSettings):
    MONGO_URI: str
    DB_NAME: str
    SECRET_KEY: str
    ALGORITHM: str = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
 
    class Config:
        env_file = '.env'
 
@lru_cache()
def get_settings() -> Settings:
    return Settings()
 
settings = get_settings()
