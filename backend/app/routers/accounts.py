from fastapi import APIRouter, Depends, HTTPException
from app.models.account import Account
from app.models.transaction import Transaction
from app.models.user import User
from app.auth.dependencies import get_current_user
from typing import List
 
router = APIRouter(prefix='/api/accounts', tags=['Accounts'])
 
@router.get('/', )
async def get_my_accounts(current_user: User = Depends(get_current_user)):
    accounts = await Account.find(Account.user_id == str(current_user.id)).to_list()
    return accounts
 
@router.get('/{account_id}/transactions')
async def get_transactions(
    account_id: str,
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user)
):
    account = await Account.get(account_id)
    if not account or account.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail='Account not found')
    txns = await Transaction.find(
        Transaction.account_id == account_id
    ).sort('-created_at').skip(skip).limit(limit).to_list()
    return txns
 
@router.get('/{account_id}/statement')
async def get_statement(
    account_id: str,
    current_user: User = Depends(get_current_user)
):
    account = await Account.get(account_id)
    if not account or account.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail='Account not found')
    txns = await Transaction.find(
        Transaction.account_id == account_id
    ).sort('-created_at').limit(100).to_list()
    return {'account': account, 'transactions': txns}


