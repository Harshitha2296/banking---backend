from fastapi import APIRouter, HTTPException
from datetime import datetime
from app.models.bill import Bill
from app.models.account import Account
from app.models.transaction import Transaction, TransactionType, TransactionCategory

router = APIRouter()


def normalize_bill(bill: Bill) -> dict:
    return {
        '_id': str(bill.id),
        'bill_type': bill.category.value if bill.category else bill.biller_name,
        'provider': bill.biller_name,
        'amount': bill.amount,
        'due_date': bill.due_date.isoformat(),
        'status': 'paid' if bill.is_paid else 'pending',
        'bill_number': bill.bill_number,
        'consumer_number': bill.consumer_number,
    }


@router.get('/bills')
async def list_bills():
    bills = await Bill.find_all().to_list()
    return [normalize_bill(bill) for bill in bills]


@router.post('/bills/pay/{bill_id}')
async def pay_bill(bill_id: str):
    bill = await Bill.get(bill_id)
    if not bill:
        raise HTTPException(status_code=404, detail='Bill not found')
    if bill.is_paid:
        raise HTTPException(status_code=400, detail='Bill already paid')

    source_account = await Account.get(bill.account_id)
    if source_account and source_account.balance < bill.amount:
        raise HTTPException(status_code=400, detail='Insufficient account balance to pay bill')

    if source_account:
        source_account.balance -= bill.amount
        await source_account.save()
        transaction = Transaction(
            account_id=str(source_account.id),
            user_id=bill.user_id,
            transaction_type=TransactionType.debit,
            category=TransactionCategory.bill_payment,
            amount=bill.amount,
            balance_after=source_account.balance,
            description=f'Bill payment to {bill.biller_name}',
            reference_number=f'BLP{int(datetime.utcnow().timestamp())}'
        )
        await transaction.insert()

    bill.is_paid = True
    bill.paid_at = datetime.utcnow()
    await bill.save()

    return {'message': 'Bill paid successfully', 'bill_id': bill_id}
