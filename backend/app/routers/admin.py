from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, List
from datetime import datetime

from app.models.user import User, UserRole, KYCStatus
from app.models.loan import Loan, LoanStatus
from app.models.transaction import Transaction
from app.models.account import Account
from app.schemas.admin import (
    UserUpdateRequest, UserStatusUpdateRequest, UserKYCUpdateRequest,
    UserRoleUpdateRequest, UserResponse, LoanApprovalRequest,
    LoanUpdateRequest, LoanResponse, DashboardStats, CreateAdminRequest,
    UserStatistics, LoanStatistics, TransactionStatistics
)
from app.auth.dependencies import get_admin_user
from app.admin_service import admin_service

router = APIRouter(prefix='/api/admin', tags=['Admin'])


# ============== Dashboard & Statistics ==============

@router.get('/dashboard')
async def admin_dashboard(admin: User = Depends(get_admin_user)):
    """Get comprehensive dashboard statistics"""
    stats = await admin_service.get_dashboard_stats()
    return stats


@router.get('/dashboard/user-stats', response_model=UserStatistics)
async def get_user_statistics(admin: User = Depends(get_admin_user)):
    """Get detailed user statistics"""
    stats = await admin_service.get_user_statistics()
    return stats


@router.get('/dashboard/loan-stats', response_model=LoanStatistics)
async def get_loan_statistics(admin: User = Depends(get_admin_user)):
    """Get detailed loan statistics"""
    stats = await admin_service.get_loan_statistics()
    return stats


@router.get('/dashboard/transaction-stats', response_model=TransactionStatistics)
async def get_transaction_statistics(admin: User = Depends(get_admin_user)):
    """Get detailed transaction statistics"""
    stats = await admin_service.get_transaction_statistics()
    return stats


# ============== User Management ==============

@router.get('/users', response_model=List[UserResponse])
async def list_all_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    role: Optional[UserRole] = None,
    is_active: Optional[bool] = None,
    admin: User = Depends(get_admin_user)
):
    """Get all users with optional filters"""
    users = await admin_service.get_all_users(skip=skip, limit=limit, role=role, is_active=is_active)
    return users


@router.get('/users/{user_id}', response_model=UserResponse)
async def get_user(
    user_id: str,
    admin: User = Depends(get_admin_user)
):
    """Get user by ID"""
    user = await admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    return user


@router.patch('/users/{user_id}')
async def update_user(
    user_id: str,
    update_data: UserUpdateRequest,
    admin: User = Depends(get_admin_user)
):
    """Update user information"""
    user = await admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    # Prevent admin from updating their own role
    if user_id == str(admin.id) and update_data.role:
        raise HTTPException(status_code=403, detail='Cannot change your own role')
    
    updated_user = await admin_service.update_user(user_id, update_data.model_dump(exclude_unset=True))
    return updated_user


@router.patch('/users/{user_id}/status')
async def update_user_status(
    user_id: str,
    status_update: UserStatusUpdateRequest,
    admin: User = Depends(get_admin_user)
):
    """Update user active/inactive status"""
    user = await admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    # Prevent admin from deactivating themselves
    if user_id == str(admin.id):
        raise HTTPException(status_code=403, detail='Cannot deactivate your own account')
    
    user.is_active = status_update.is_active
    user.updated_at = datetime.utcnow()
    await user.save()
    return user


@router.patch('/users/{user_id}/toggle-status')
async def toggle_user_status(user_id: str, admin: User = Depends(get_admin_user)):
    """Toggle user active/inactive status"""
    # Prevent admin from toggling themselves
    if user_id == str(admin.id):
        raise HTTPException(status_code=403, detail='Cannot deactivate your own account')
    
    user = await admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    user.is_active = not user.is_active
    user.updated_at = datetime.utcnow()
    await user.save()
    return {'user_id': user_id, 'is_active': user.is_active}


@router.patch('/users/{user_id}/kyc')
async def update_user_kyc(
    user_id: str,
    kyc_update: UserKYCUpdateRequest,
    admin: User = Depends(get_admin_user)
):
    """Update user KYC status"""
    user = await admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    user.kyc_status = kyc_update.kyc_status
    user.updated_at = datetime.utcnow()
    await user.save()
    return user


@router.patch('/users/{user_id}/role')
async def update_user_role(
    user_id: str,
    role_update: UserRoleUpdateRequest,
    admin: User = Depends(get_admin_user)
):
    """Update user role"""
    # Prevent admin from changing their own role
    if user_id == str(admin.id):
        raise HTTPException(status_code=403, detail='Cannot change your own role')
    
    user = await admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    user.role = role_update.role
    user.updated_at = datetime.utcnow()
    await user.save()
    return user


@router.post('/users/create-admin', response_model=UserResponse)
async def create_admin(
    admin_data: CreateAdminRequest,
    admin: User = Depends(get_admin_user)
):
    """Create a new admin user"""
    # Check if email already exists
    existing = await User.find_one(User.email == admin_data.email)
    if existing:
        raise HTTPException(status_code=400, detail='Email already registered')
    
    new_admin = await admin_service.create_admin_user(admin_data.model_dump())
    return new_admin


# ============== Loan Management ==============

@router.get('/loans', response_model=List[LoanResponse])
async def list_all_loans(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[LoanStatus] = None,
    admin: User = Depends(get_admin_user)
):
    """Get all loans with optional filters"""
    loans = await admin_service.get_all_loans(skip=skip, limit=limit, status=status)
    return loans


@router.get('/loans/pending')
async def pending_loans(admin: User = Depends(get_admin_user)):
    """Get all pending loan applications"""
    loans = await Loan.find(Loan.status == LoanStatus.applied).to_list()
    return loans


@router.get('/loans/{loan_id}', response_model=LoanResponse)
async def get_loan(
    loan_id: str,
    admin: User = Depends(get_admin_user)
):
    """Get loan by ID"""
    loan = await admin_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    return loan


@router.get('/loans/user/{user_id}', response_model=List[LoanResponse])
async def get_user_loans(
    user_id: str,
    admin: User = Depends(get_admin_user)
):
    """Get all loans for a specific user"""
    loans = await admin_service.get_loans_by_user(user_id)
    return loans


@router.patch('/loans/{loan_id}/approve')
async def approve_loan(
    loan_id: str,
    approval_data: LoanApprovalRequest,
    admin: User = Depends(get_admin_user)
):
    """Approve a loan application"""
    loan = await admin_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    
    if loan.status != LoanStatus.applied:
        raise HTTPException(status_code=400, detail='Loan is not in applied state')
    
    # Validate required fields for approval
    if not approval_data.amount_approved:
        raise HTTPException(status_code=400, detail='Approved amount is required')
    if not approval_data.interest_rate:
        raise HTTPException(status_code=400, detail='Interest rate is required')
    
    approved_loan = await admin_service.approve_loan(
        loan_id=loan_id,
        amount_approved=approval_data.amount_approved,
        interest_rate=approval_data.interest_rate,
        admin_remarks=approval_data.admin_remarks
    )
    return approved_loan


@router.patch('/loans/{loan_id}/reject')
async def reject_loan(
    loan_id: str,
    admin_remarks: Optional[str] = None,
    admin: User = Depends(get_admin_user)
):
    """Reject a loan application"""
    loan = await admin_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    
    if loan.status != LoanStatus.applied:
        raise HTTPException(status_code=400, detail='Loan is not in applied state')
    
    rejected_loan = await admin_service.reject_loan(loan_id=loan_id, admin_remarks=admin_remarks)
    return rejected_loan


@router.patch('/loans/{loan_id}/status')
async def update_loan_status(
    loan_id: str,
    status: LoanStatus,
    admin_remarks: Optional[str] = None,
    admin: User = Depends(get_admin_user)
):
    """Update loan status"""
    loan = await admin_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    
    updated_loan = await admin_service.update_loan_status(
        loan_id=loan_id,
        status=status,
        admin_remarks=admin_remarks
    )
    return updated_loan


@router.patch('/loans/{loan_id}')
async def update_loan(
    loan_id: str,
    update_data: LoanUpdateRequest,
    admin: User = Depends(get_admin_user)
):
    """Update loan details"""
    loan = await admin_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    
    updated_loan = await admin_service.update_loan(
        loan_id=loan_id,
        update_data=update_data.model_dump(exclude_unset=True)
    )
    return updated_loan


@router.delete('/loans/{loan_id}')
async def delete_loan(
    loan_id: str,
    admin: User = Depends(get_admin_user)
):
    """Delete a loan application"""
    loan = await admin_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    
    await loan.delete()
    return {'message': 'Loan deleted successfully', 'loan_id': loan_id}


# ============== Transaction Monitoring ==============

@router.get('/transactions')
async def list_all_transactions(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    user_id: Optional[str] = None,
    admin: User = Depends(get_admin_user)
):
    """Get all transactions with optional filters"""
    transactions = await admin_service.get_all_transactions(skip=skip, limit=limit, user_id=user_id)
    return transactions


@router.get('/transactions/{transaction_id}')
async def get_transaction(
    transaction_id: str,
    admin: User = Depends(get_admin_user)
):
    """Get transaction by ID"""
    transaction = await admin_service.get_transaction_by_id(transaction_id)
    if not transaction:
        raise HTTPException(status_code=404, detail='Transaction not found')
    return transaction


@router.get('/transactions/date-range')
async def get_transactions_by_date_range(
    start_date: datetime = Query(...),
    end_date: datetime = Query(...),
    admin: User = Depends(get_admin_user)
):
    """Get transactions within a date range"""
    transactions = await admin_service.get_transactions_by_date_range(start_date, end_date)
    return transactions


# ============== Account Management ==============

@router.get('/accounts')
async def list_all_accounts(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    user_id: Optional[str] = None,
    admin: User = Depends(get_admin_user)
):
    """Get all accounts with optional filters"""
    accounts = await admin_service.get_all_accounts(skip=skip, limit=limit, user_id=user_id)
    return accounts


@router.get('/accounts/{account_id}')
async def get_account(
    account_id: str,
    admin: User = Depends(get_admin_user)
):
    """Get account by ID"""
    account = await admin_service.get_account_by_id(account_id)
    if not account:
        raise HTTPException(status_code=404, detail='Account not found')
    return account


# ============== Reports ==============

@router.get('/reports/daily-summary')
async def get_daily_summary(
    date: Optional[datetime] = None,
    admin: User = Depends(get_admin_user)
):
    """Get daily summary report"""
    if not date:
        date = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    next_day = date.replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Get transactions for the day
    transactions = await Transaction.find(
        Transaction.created_at >= date,
        Transaction.created_at < next_day
    ).to_list()
    
    total_debits = sum(t.amount for t in transactions if t.type == 'debit')
    total_credits = sum(t.amount for t in transactions if t.type == 'credit')
    
    return {
        'date': date,
        'total_transactions': len(transactions),
        'total_debits': total_debits,
        'total_credits': total_credits,
        'net_flow': total_credits - total_debits
    }


@router.get('/reports/user-activity/{user_id}')
async def get_user_activity_report(
    user_id: str,
    admin: User = Depends(get_admin_user)
):
    """Get detailed user activity report"""
    user = await admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    # Get user's accounts
    accounts = await Account.find(Account.user_id == user_id).to_list()
    account_ids = [str(a.id) for a in accounts]
    
    # Get user's transactions
    transactions = await Transaction.find(Transaction.user_id == user_id).to_list()
    
    # Get user's loans
    loans = await Loan.find(Loan.user_id == user_id).to_list()
    
    return {
        'user': user,
        'accounts': accounts,
        'total_accounts': len(accounts),
        'total_balance': sum(a.balance or 0 for a in accounts),
        'transactions': transactions,
        'total_transactions': len(transactions),
        'loans': loans,
        'total_loans': len(loans),
        'pending_loans': len([l for l in loans if l.status == LoanStatus.applied]),
        'approved_loans': len([l for l in loans if l.status in [LoanStatus.approved, LoanStatus.disbursed]])
    }