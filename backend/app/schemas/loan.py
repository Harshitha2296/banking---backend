from pydantic import BaseModel
from typing import Optional
from enum import Enum
from datetime import datetime

class LoanType(str, Enum):
    personal = "personal"
    home = "home"
    car = "car"
    education = "education"
    business = "business"

class LoanStatus(str, Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"
    active = "active"
    closed = "closed"

class LoanApplicationRequest(BaseModel):
    loan_type: LoanType
    amount: float
    tenure_months: int
    purpose: str
    annual_income: float

class LoanResponse(BaseModel):
    id: str
    user_id: str
    loan_type: LoanType
    amount: float
    tenure_months: int
    interest_rate: float
    emi_amount: float
    status: LoanStatus
    purpose: str
    applied_at: datetime
    approved_at: Optional[datetime] = None
    rejected_reason: Optional[str] = None

    class Config:
        from_attributes = True

class LoanStatusUpdateRequest(BaseModel):
    status: LoanStatus
    rejected_reason: Optional[str] = None
    interest_rate: Optional[float] = None