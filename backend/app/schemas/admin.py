from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from app.models.user import UserRole, KYCStatus
from app.models.loan import LoanType, LoanStatus


# ============== User Management Schemas ==============

class UserUpdateRequest(BaseModel):
    """Schema for admin to update user information"""
    full_name: Optional[str] = None
    phone: Optional[str] = None
    date_of_birth: Optional[str] = None
    address: Optional[str] = None
    pan_number: Optional[str] = None
    aadhaar_number: Optional[str] = None


class UserStatusUpdateRequest(BaseModel):
    """Schema for admin to toggle user status"""
    is_active: bool


class UserKYCUpdateRequest(BaseModel):
    """Schema for admin to update user KYC status"""
    kyc_status: KYCStatus
    remarks: Optional[str] = None


class UserRoleUpdateRequest(BaseModel):
    """Schema for admin to update user role"""
    role: UserRole


class UserResponse(BaseModel):
    """Response schema for user details"""
    id: str
    full_name: str
    email: EmailStr
    phone: str
    role: UserRole
    is_active: bool
    kyc_status: KYCStatus
    date_of_birth: Optional[str] = None
    address: Optional[str] = None
    pan_number: Optional[str] = None
    aadhaar_number: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ============== Loan Management Schemas ==============

class LoanApprovalRequest(BaseModel):
    """Schema for admin to approve/reject loans"""
    status: LoanStatus
    amount_approved: Optional[float] = None
    interest_rate: Optional[float] = None
    admin_remarks: Optional[str] = None


class LoanUpdateRequest(BaseModel):
    """Schema for admin to update loan details"""
    interest_rate: Optional[float] = None
    admin_remarks: Optional[str] = None
    status: Optional[LoanStatus] = None


class LoanResponse(BaseModel):
    """Response schema for loan details"""
    id: str
    user_id: str
    loan_type: LoanType
    amount_requested: float
    amount_approved: Optional[float] = None
    interest_rate: Optional[float] = None
    tenure_months: int
    emi_amount: Optional[float] = None
    status: LoanStatus
    purpose: str
    monthly_income: float
    employment_type: str
    documents: List[str] = []
    admin_remarks: Optional[str] = None
    applied_at: datetime
    approved_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ============== Dashboard/Analytics Schemas ==============

class DashboardStats(BaseModel):
    """Dashboard statistics response"""
    total_users: int
    active_users: int
    inactive_users: int
    total_accounts: int
    total_balance: float
    pending_loans: int
    approved_loans: int
    rejected_loans: int
    total_loans_amount: float
    total_transactions: int
    total_transaction_amount: float


class UserStatistics(BaseModel):
    """User statistics response"""
    total_users: int
    active_users: int
    inactive_users: int
    kyc_pending: int
    kyc_verified: int
    kyc_rejected: int
    admins: int
    customers: int


class LoanStatistics(BaseModel):
    """Loan statistics response"""
    total_loans: int
    applied: int
    under_review: int
    approved: int
    rejected: int
    disbursed: int
    closed: int
    total_amount_requested: float
    total_amount_approved: float


class TransactionStatistics(BaseModel):
    """Transaction statistics response"""
    total_transactions: int
    total_amount: float
    today_transactions: int
    today_amount: float


# ============== Admin Action Schemas ==============

class AdminActionLog(BaseModel):
    """Schema for logging admin actions"""
    admin_id: str
    action: str
    target_type: str  # user, loan, transaction, etc.
    target_id: str
    details: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class CreateAdminRequest(BaseModel):
    """Schema for creating a new admin user"""
    full_name: str
    email: EmailStr
    phone: str
    password: str
    date_of_birth: Optional[str] = None
    address: Optional[str] = None