from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime
from enum import Enum
 
class BillCategory(str, Enum):
    electricity = 'electricity'
    water = 'water'
    gas = 'gas'
    internet = 'internet'
    mobile = 'mobile'
    credit_card = 'credit_card'
    insurance = 'insurance'
 
class Bill(Document):
    user_id: str
    account_id: str
    biller_name: str
    category: BillCategory
    amount: float
    bill_number: str
    consumer_number: str
    due_date: datetime
    paid_at: Optional[datetime] = None
    is_paid: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
 
    class Settings:
        name = 'bills'
        indexes = ['user_id', 'is_paid']
