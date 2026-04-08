from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime
from enum import Enum
from bson import ObjectId
 
class AccountType(str, Enum):
    savings = 'savings'
    current = 'current'
    salary = 'salary'
 
class AccountStatus(str, Enum):
    active = 'active'
    frozen = 'frozen'
    closed = 'closed'
 
class Account(Document):
    user_id: str
    account_number: str
    account_type: AccountType = AccountType.savings
    balance: float = 0.0
    currency: str = 'INR'
    status: AccountStatus = AccountStatus.active
    ifsc_code: str = 'SBIN0001234'
    branch: str = 'Main Branch'
    nominee: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
 
    class Settings:
        name = 'accounts'
        indexes = ['user_id', 'account_number']
