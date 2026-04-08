from pydantic import BaseModel
from typing import Optional
from enum import Enum
from datetime import datetime

class TransactionType(str, Enum):
    credit = "credit"
    debit = "debit"
    transfer = "transfer"

class TransactionStatus(str, Enum):
    pending = "pending"
    completed = "completed"
    failed = "failed"

class TransactionResponse(BaseModel):
    id: str
    account_id: str
    transaction_type: TransactionType
    amount: float
    balance_after: float
    description: str
    status: TransactionStatus
    created_at: datetime
    reference_id: Optional[str] = None

    class Config:
        from_attributes = True

class TransactionFilterRequest(BaseModel):
    account_id: Optional[str] = None
    transaction_type: Optional[TransactionType] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    skip: int = 0
    limit: int = 20