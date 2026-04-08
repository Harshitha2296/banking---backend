from app.models.user import User, UserRole, KYCStatus
from app.models.loan import Loan, LoanStatus
from app.models.account import Account
from app.models.transaction import Transaction
from datetime import datetime, timedelta
from typing import Optional, Dict, Any


class AdminService:
    """Service layer for admin operations"""

    # ============== Dashboard Statistics ==============

    @staticmethod
    async def get_dashboard_stats() -> Dict[str, Any]:
        """Get comprehensive dashboard statistics"""
        total_users = await User.count()
        active_users = await User.find(User.is_active == True).count()
        inactive_users = total_users - active_users

        total_accounts = await Account.count()
        
        # Get total balance across all accounts
        total_balance = 0.0
        async for account in Account.find_all():
            total_balance += account.balance or 0.0

        pending_loans = await Loan.find(Loan.status == LoanStatus.applied).count()
        approved_loans = await Loan.find(Loan.status == LoanStatus.approved).count()
        rejected_loans = await Loan.find(Loan.status == LoanStatus.rejected).count()

        # Get total loan amounts
        total_loans_amount = 0.0
        async for loan in Loan.find_all():
            total_loans_amount += loan.amount_requested or 0.0

        total_transactions = await Transaction.count()
        total_transaction_amount = 0.0
        async for txn in Transaction.find_all():
            total_transaction_amount += txn.amount or 0.0

        return {
            'total_users': total_users,
            'active_users': active_users,
            'inactive_users': inactive_users,
            'total_accounts': total_accounts,
            'total_balance': total_balance,
            'pending_loans': pending_loans,
            'approved_loans': approved_loans,
            'rejected_loans': rejected_loans,
            'total_loans_amount': total_loans_amount,
            'total_transactions': total_transactions,
            'total_transaction_amount': total_transaction_amount
        }

    @staticmethod
    async def get_user_statistics() -> Dict[str, Any]:
        """Get detailed user statistics"""
        total_users = await User.count()
        active_users = await User.find(User.is_active == True).count()
        inactive_users = total_users - active_users

        kyc_pending = await User.find(User.kyc_status == KYCStatus.pending).count()
        kyc_verified = await User.find(User.kyc_status == KYCStatus.verified).count()
        kyc_rejected = await User.find(User.kyc_status == KYCStatus.rejected).count()

        admins = await User.find(User.role == UserRole.admin).count()
        customers = await User.find(User.role == UserRole.customer).count()

        return {
            'total_users': total_users,
            'active_users': active_users,
            'inactive_users': inactive_users,
            'kyc_pending': kyc_pending,
            'kyc_verified': kyc_verified,
            'kyc_rejected': kyc_rejected,
            'admins': admins,
            'customers': customers
        }

    @staticmethod
    async def get_loan_statistics() -> Dict[str, Any]:
        """Get detailed loan statistics"""
        total_loans = await Loan.count()
        applied = await Loan.find(Loan.status == LoanStatus.applied).count()
        under_review = await Loan.find(Loan.status == LoanStatus.under_review).count()
        approved = await Loan.find(Loan.status == LoanStatus.approved).count()
        rejected = await Loan.find(Loan.status == LoanStatus.rejected).count()
        disbursed = await Loan.find(Loan.status == LoanStatus.disbursed).count()
        closed = await Loan.find(Loan.status == LoanStatus.closed).count()

        total_amount_requested = 0.0
        total_amount_approved = 0.0
        async for loan in Loan.find_all():
            total_amount_requested += loan.amount_requested or 0.0
            total_amount_approved += loan.amount_approved or 0.0

        return {
            'total_loans': total_loans,
            'applied': applied,
            'under_review': under_review,
            'approved': approved,
            'rejected': rejected,
            'disbursed': disbursed,
            'closed': closed,
            'total_amount_requested': total_amount_requested,
            'total_amount_approved': total_amount_approved
        }

    @staticmethod
    async def get_transaction_statistics() -> Dict[str, Any]:
        """Get detailed transaction statistics"""
        total_transactions = await Transaction.count()
        total_amount = 0.0
        async for txn in Transaction.find_all():
            total_amount += txn.amount or 0.0

        # Today's transactions
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_transactions = await Transaction.find(Transaction.created_at >= today_start).count()
        today_amount = 0.0
        async for txn in Transaction.find(Transaction.created_at >= today_start):
            today_amount += txn.amount or 0.0

        return {
            'total_transactions': total_transactions,
            'total_amount': total_amount,
            'today_transactions': today_transactions,
            'today_amount': today_amount
        }

    # ============== User Management ==============

    @staticmethod
    async def get_all_users(skip: int = 0, limit: int = 100, role: UserRole = None, is_active: bool = None):
        """Get all users with optional filters"""
        query = User.find_all()
        
        if role:
            query = query.find(User.role == role)
        if is_active is not None:
            query = query.find(User.is_active == is_active)
        
        users = await query.to_list()
        return users[skip:skip + limit]

    @staticmethod
    async def get_user_by_id(user_id: str) -> Optional[User]:
        """Get user by ID"""
        return await User.get(user_id)

    @staticmethod
    async def update_user(user_id: str, update_data: Dict[str, Any]) -> Optional[User]:
        """Update user information"""
        user = await User.get(user_id)
        if user:
            for key, value in update_data.items():
                if hasattr(user, key) and value is not None:
                    setattr(user, key, value)
            user.updated_at = datetime.utcnow()
            await user.save()
        return user

    @staticmethod
    async def update_user_kyc(user_id: str, kyc_status: KYCStatus, remarks: str = None) -> Optional[User]:
        """Update user KYC status"""
        user = await User.get(user_id)
        if user:
            user.kyc_status = kyc_status
            user.updated_at = datetime.utcnow()
            await user.save()
        return user

    @staticmethod
    async def update_user_role(user_id: str, role: UserRole) -> Optional[User]:
        """Update user role"""
        user = await User.get(user_id)
        if user:
            user.role = role
            user.updated_at = datetime.utcnow()
            await user.save()
        return user

    @staticmethod
    async def toggle_user_status(user_id: str) -> Optional[User]:
        """Toggle user active/inactive status"""
        user = await User.get(user_id)
        if user:
            user.is_active = not user.is_active
            user.updated_at = datetime.utcnow()
            await user.save()
        return user

    @staticmethod
    async def create_admin_user(user_data: Dict[str, Any]) -> User:
        """Create a new admin user"""
        from app.auth.jwt import hash_password
        
        user = User(
            full_name=user_data['full_name'],
            email=user_data['email'],
            phone=user_data['phone'],
            hashed_password=hash_password(user_data['password']),
            role=UserRole.admin,
            is_active=True,
            kyc_status=KYCStatus.verified,  # Admins are auto-verified
            date_of_birth=user_data.get('date_of_birth'),
            address=user_data.get('address')
        )
        await user.insert()
        return user

    # ============== Loan Management ==============

    @staticmethod
    async def get_all_loans(skip: int = 0, limit: int = 100, status: LoanStatus = None):
        """Get all loans with optional filters"""
        query = Loan.find_all()
        
        if status:
            query = query.find(Loan.status == status)
        
        loans = await query.to_list()
        return loans[skip:skip + limit]

    @staticmethod
    async def get_loan_by_id(loan_id: str) -> Optional[Loan]:
        """Get loan by ID"""
        return await Loan.get(loan_id)

    @staticmethod
    async def get_loans_by_user(user_id: str):
        """Get all loans for a specific user"""
        return await Loan.find(Loan.user_id == user_id).to_list()

    @staticmethod
    async def approve_loan(
        loan_id: str,
        amount_approved: float,
        interest_rate: float,
        admin_remarks: str = None
    ) -> Optional[Loan]:
        """Approve a loan application"""
        loan = await Loan.get(loan_id)
        if loan:
            loan.status = LoanStatus.approved
            loan.amount_approved = amount_approved
            loan.interest_rate = interest_rate
            loan.admin_remarks = admin_remarks
            loan.approved_at = datetime.utcnow()
            
            # Calculate EMI: P*r*(1+r)^n / ((1+r)^n - 1)
            r = (interest_rate / 100) / 12
            n = loan.tenure_months
            P = amount_approved
            loan.emi_amount = round(P * r * (1 + r) ** n / ((1 + r) ** n - 1), 2)
            
            await loan.save()
        return loan

    @staticmethod
    async def reject_loan(loan_id: str, admin_remarks: str = None) -> Optional[Loan]:
        """Reject a loan application"""
        loan = await Loan.get(loan_id)
        if loan:
            loan.status = LoanStatus.rejected
            loan.admin_remarks = admin_remarks
            await loan.save()
        return loan

    @staticmethod
    async def update_loan_status(loan_id: str, status: LoanStatus, admin_remarks: str = None) -> Optional[Loan]:
        """Update loan status"""
        loan = await Loan.get(loan_id)
        if loan:
            loan.status = status
            if admin_remarks:
                loan.admin_remarks = admin_remarks
            if status == LoanStatus.approved:
                loan.approved_at = datetime.utcnow()
            await loan.save()
        return loan

    @staticmethod
    async def update_loan(loan_id: str, update_data: Dict[str, Any]) -> Optional[Loan]:
        """Update loan details"""
        loan = await Loan.get(loan_id)
        if loan:
            for key, value in update_data.items():
                if hasattr(loan, key) and value is not None:
                    setattr(loan, key, value)
            await loan.save()
        return loan

    # ============== Transaction Monitoring ==============

    @staticmethod
    async def get_all_transactions(skip: int = 0, limit: int = 100, user_id: str = None):
        """Get all transactions with optional filters"""
        query = Transaction.find_all()
        
        if user_id:
            query = query.find(Transaction.user_id == user_id)
        
        transactions = await query.to_list()
        return transactions[skip:skip + limit]

    @staticmethod
    async def get_transaction_by_id(transaction_id: str) -> Optional[Transaction]:
        """Get transaction by ID"""
        return await Transaction.get(transaction_id)

    @staticmethod
    async def get_transactions_by_date_range(start_date: datetime, end_date: datetime):
        """Get transactions within a date range"""
        return await Transaction.find(
            Transaction.created_at >= start_date,
            Transaction.created_at <= end_date
        ).to_list()

    # ============== Account Management ==============

    @staticmethod
    async def get_all_accounts(skip: int = 0, limit: int = 100, user_id: str = None):
        """Get all accounts with optional filters"""
        query = Account.find_all()
        
        if user_id:
            query = query.find(Account.user_id == user_id)
        
        accounts = await query.to_list()
        return accounts[skip:skip + limit]

    @staticmethod
    async def get_account_by_id(account_id: str) -> Optional[Account]:
        """Get account by ID"""
        return await Account.get(account_id)


# Singleton instance
admin_service = AdminService()