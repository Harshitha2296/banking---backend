from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.models.account import Account
from app.models.user import User
from app.auth.dependencies import get_current_user
from app.account_service import perform_transfer
 
router = APIRouter(prefix='/api/transfers', tags=['Transfers'])
 
class TransferRequest(BaseModel):
    from_account_id: str
    to_account_number: str
    amount: float
    description: str = 'Fund Transfer'
 
@router.post('/')
async def transfer_funds(
    data: TransferRequest,
    current_user: User = Depends(get_current_user)
):
    from_account = await Account.get(data.from_account_id)
    if not from_account or from_account.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail='Source account not found')
    to_account = await Account.find_one(
        Account.account_number == data.to_account_number
    )
    if not to_account:
        raise HTTPException(status_code=404, detail='Destination account not found')
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail='Amount must be positive')
    try:
        txn = await perform_transfer(
            from_account, to_account, data.amount,
            data.description, str(current_user.id)
        )
        return {'message': 'Transfer successful', 'transaction': txn, 'new_balance': from_account.balance}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
