from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from datetime import datetime, timedelta
from typing import Optional
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.account import Account
from app.models.fixed_deposit import FixedDeposit, FDStatus

router = APIRouter(prefix='/api/fixed-deposits', tags=['Fixed Deposits'])


class FixedDepositRequest(BaseModel):
    account_id: str
    principal_amount: float
    interest_rate: float
    tenure_days: int
    auto_renew: Optional[bool] = False


def calculate_maturity_amount(principal: float, interest_rate: float, tenure_days: int) -> float:
    return round(principal * (1 + (interest_rate / 100) * (tenure_days / 365)), 2)


@router.post('/create', status_code=201)
async def create_fixed_deposit(
    data: FixedDepositRequest,
    current_user: User = Depends(get_current_user)
):
    account = await Account.get(data.account_id)
    if not account or str(account.user_id) != str(current_user.id):
        raise HTTPException(status_code=404, detail='Account not found')
    if account.balance < data.principal_amount:
        raise HTTPException(status_code=400, detail='Insufficient balance to create fixed deposit')

    maturity_date = datetime.utcnow() + timedelta(days=data.tenure_days)
    maturity_amount = calculate_maturity_amount(
        data.principal_amount,
        data.interest_rate,
        data.tenure_days
    )

    fd = FixedDeposit(
        user_id=str(current_user.id),
        account_id=data.account_id,
        principal_amount=data.principal_amount,
        interest_rate=data.interest_rate,
        tenure_days=data.tenure_days,
        maturity_amount=maturity_amount,
        start_date=datetime.utcnow(),
        maturity_date=maturity_date,
        fd_number=f'FD{int(datetime.utcnow().timestamp())}',
        auto_renew=data.auto_renew,
    )

    account.balance -= data.principal_amount
    await account.save()
    await fd.insert()
    return fd


@router.get('/my-fixed-deposits')
async def get_my_fixed_deposits(current_user: User = Depends(get_current_user)):
    fds = await FixedDeposit.find(FixedDeposit.user_id == str(current_user.id)).to_list()
    return fds


@router.post('/{fd_id}/close')
async def close_fixed_deposit(fd_id: str, current_user: User = Depends(get_current_user)):
    fd = await FixedDeposit.get(fd_id)
    if not fd or str(fd.user_id) != str(current_user.id):
        raise HTTPException(status_code=404, detail='Fixed deposit not found')
    if fd.status != FDStatus.active:
        raise HTTPException(status_code=400, detail='Fixed deposit is already closed')

    now = datetime.utcnow()
    fd.status = FDStatus.matured if now >= fd.maturity_date else FDStatus.broken
    await fd.save()

    account = await Account.get(fd.account_id)
    if account:
        account.balance += fd.maturity_amount if fd.status == FDStatus.matured else fd.principal_amount
        await account.save()

    return fd
