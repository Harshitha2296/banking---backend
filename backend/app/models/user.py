from beanie import Document
from pydantic import EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum
 
class UserRole(str, Enum):
    customer = 'customer'
    admin = 'admin'
 
class KYCStatus(str, Enum):
    pending = 'pending'
    verified = 'verified'
    rejected = 'rejected'
 
class User(Document):
    full_name: str
    email: EmailStr
    phone: str
    hashed_password: str
    role: UserRole = UserRole.customer
    is_active: bool = True
    kyc_status: KYCStatus = KYCStatus.pending
    date_of_birth: Optional[str] = None
    address: Optional[str] = None
    pan_number: Optional[str] = None
    aadhaar_number: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
 
    class Settings:
        name = 'users'
        indexes = ['email', 'phone']
