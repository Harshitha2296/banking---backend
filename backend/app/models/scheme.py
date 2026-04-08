from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime
from enum import Enum


class SchemeType(str, Enum):
    fixed_deposit = 'fixed_deposit'
    recurring_deposit = 'recurring_deposit'
    savings = 'savings'
    loan = 'loan'


class Scheme(Document):
    name: str
    type: SchemeType
    min_amount: float
    max_amount: float
    tenure_months_min: int
    tenure_months_max: int
    interest_rate: float
    description: Optional[str] = None
    is_active: bool = True
    created_by: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = 'schemes'
        indexes = ['type', 'is_active']
