from beanie import Document
from pydantic import Field
from typing import Optional, List
from datetime import datetime
from enum import Enum
 
class LoanType(str, Enum):
    personal = 'personal'
    home = 'home'
    car = 'car'
    education = 'education'
    business = 'business'
 
class LoanStatus(str, Enum):
    applied = 'applied'
    under_review = 'under_review'
    approved = 'approved'
    rejected = 'rejected'
    disbursed = 'disbursed'
    closed = 'closed'
 
class Loan(Document):
    user_id: str
    loan_type: LoanType
    amount_requested: float
    amount_approved: Optional[float] = None
    interest_rate: Optional[float] = None
    tenure_months: int
    emi_amount: Optional[float] = None
    status: LoanStatus = LoanStatus.applied
    purpose: str
    monthly_income: float
    employment_type: str
    documents: List[str] = []
    admin_remarks: Optional[str] = None
    applied_at: datetime = Field(default_factory=datetime.utcnow)
    approved_at: Optional[datetime] = None
 
    class Settings:
        name = 'loans'
        indexes = ['user_id', 'status']
