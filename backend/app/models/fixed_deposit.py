from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime, date
from enum import Enum
 
class FDStatus(str, Enum):
    active = 'active'
    matured = 'matured'
    broken = 'broken'
 
class FixedDeposit(Document):
    user_id: str
    account_id: str
    principal_amount: float
    interest_rate: float
    tenure_days: int
    maturity_amount: float
    start_date: datetime
    maturity_date: datetime
    status: FDStatus = FDStatus.active
    fd_number: str
    auto_renew: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
 
    class Settings:
        name = 'fixed_deposits'
        indexes = ['user_id', 'account_id']
