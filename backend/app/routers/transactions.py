from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime
from app.models.transaction import Transaction
from app.models.user import User
from app.auth.dependencies import get_current_user
from typing import Optional

router = APIRouter(prefix='/api/transactions', tags=['Transactions'])


@router.get('/')
async def get_my_transactions(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user)
):
    """Get all transactions for the current user"""
    transactions = await Transaction.find(
        Transaction.user_id == str(current_user.id)
    ).sort(-Transaction.created_at).skip(skip).limit(limit).to_list()
    return transactions


@router.get('/{transaction_id}')
async def get_transaction(
    transaction_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get a specific transaction by ID"""
    transaction = await Transaction.get(transaction_id)
    if not transaction or transaction.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail='Transaction not found')
    return transaction


@router.get('/date-range')
async def get_transactions_by_date_range(
    start_date: datetime = Query(...),
    end_date: datetime = Query(...),
    current_user: User = Depends(get_current_user)
):
    """Get transactions within a date range"""
    transactions = await Transaction.find(
        Transaction.user_id == str(current_user.id),
        Transaction.created_at >= start_date,
        Transaction.created_at <= end_date
    ).sort(-Transaction.created_at).to_list()
    return transactions