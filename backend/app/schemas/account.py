from pydantic import BaseModel
from typing import Optional
from enum import Enum
from datetime import datetime

class AccountType(str, Enum):
    savings = "savings"
    current = "current"
    fixed_deposit = "fixed_deposit"

class AccountStatus(str, Enum):
    active = "active"
    inactive = "inactive"
    blocked = "blocked"

class CreateAccountRequest(BaseModel):
    account_type: AccountType = AccountType.savings
    initial_deposit: float = 0.0

class AccountResponse(BaseModel):
    id: str
    account_number: str
    account_type: AccountType
    balance: float
    status: AccountStatus
    user_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class UpdateAccountRequest(BaseModel):
    status: Optional[AccountStatus] = None