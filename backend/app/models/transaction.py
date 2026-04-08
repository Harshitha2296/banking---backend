from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime
from enum import Enum
 
class TransactionType(str, Enum):
    credit = 'credit'
    debit = 'debit'
 
class TransactionCategory(str, Enum):
    transfer = 'transfer'
    bill_payment = 'bill_payment'
    atm_withdrawal = 'atm_withdrawal'
    online_purchase = 'online_purchase'
    salary = 'salary'
    loan_emi = 'loan_emi'
    fd_interest = 'fd_interest'
    other = 'other'
 
class TransactionStatus(str, Enum):
    pending = 'pending'
    completed = 'completed'
    failed = 'failed'
    reversed = 'reversed'
 
class Transaction(Document):
    account_id: str
    user_id: str
    transaction_type: TransactionType
    category: TransactionCategory = TransactionCategory.other
    amount: float
    balance_after: float
    description: str
    reference_number: str
    status: TransactionStatus = TransactionStatus.completed
    recipient_account: Optional[str] = None
    recipient_name: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
 
    class Settings:
        name = 'transactions'
        indexes = ['account_id', 'user_id', 'created_at']
