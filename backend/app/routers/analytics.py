from fastapi import APIRouter, Depends
from app.models.transaction import Transaction, TransactionType
from app.models.account import Account
from app.models.user import User
from app.auth.dependencies import get_current_user
from datetime import datetime, timedelta
from collections import defaultdict
 
router = APIRouter(prefix='/api/analytics', tags=['Analytics'])
 
@router.get('/summary')
async def get_analytics_summary(current_user: User = Depends(get_current_user)):
    accounts = await Account.find(Account.user_id == str(current_user.id)).to_list()
    account_ids = [str(a.id) for a in accounts]
    total_balance = sum(a.balance for a in accounts)
    # Last 30 days transactions
    since = datetime.utcnow() - timedelta(days=30)
    txns = await Transaction.find(
        {'account_id': {'$in': account_ids}, 'created_at': {'$gte': since}}
    ).to_list()
    total_spent = sum(t.amount for t in txns if t.transaction_type == TransactionType.debit)
    total_received = sum(t.amount for t in txns if t.transaction_type == TransactionType.credit)
    # Category breakdown
    category_spending = defaultdict(float)
    for t in txns:
        if t.transaction_type == TransactionType.debit:
            category_spending[t.category] += t.amount
    return {
        'total_balance': total_balance,
        'total_spent_30d': total_spent,
        'total_received_30d': total_received,
        'category_breakdown': dict(category_spending),
        'transaction_count': len(txns)
    }
