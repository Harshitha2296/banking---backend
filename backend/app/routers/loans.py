from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.models.loan import Loan, LoanType, LoanStatus
from app.models.user import User
from app.auth.dependencies import get_current_user, get_admin_user
from typing import Optional
from datetime import datetime
 
router = APIRouter(prefix='/api/loans', tags=['Loans'])
 
class LoanApplicationRequest(BaseModel):
    loan_type: LoanType
    amount_requested: float
    tenure_months: int
    purpose: str
    monthly_income: float
    employment_type: str
 
@router.post('/apply', status_code=201)
async def apply_for_loan(
    data: LoanApplicationRequest,
    current_user: User = Depends(get_current_user)
):
    loan = Loan(
        user_id=str(current_user.id),
        **data.model_dump()
    )
    await loan.insert()
    return loan
 
@router.get('/my-loans')
async def get_my_loans(current_user: User = Depends(get_current_user)):
    loans = await Loan.find(Loan.user_id == str(current_user.id)).to_list()
    return loans
 
# Admin endpoint
@router.patch('/{loan_id}/review')
async def review_loan(
    loan_id: str,
    status: LoanStatus,
    remarks: Optional[str] = None,
    interest_rate: Optional[float] = None,
    admin: User = Depends(get_admin_user)
):
    loan = await Loan.get(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail='Loan not found')
    loan.status = status
    loan.admin_remarks = remarks
    if status == LoanStatus.approved:
        loan.approved_at = datetime.utcnow()
        loan.interest_rate = interest_rate or 10.5
        loan.amount_approved = loan.amount_requested
        # Calculate EMI: P*r*(1+r)^n / ((1+r)^n - 1)
        r = (loan.interest_rate / 100) / 12
        n = loan.tenure_months
        P = loan.amount_approved
        loan.emi_amount = round(P * r * (1+r)**n / ((1+r)**n - 1), 2)
    await loan.save()
    return loan
