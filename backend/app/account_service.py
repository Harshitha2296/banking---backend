from app.models.account import Account, AccountType
from app.models.transaction import Transaction, TransactionType, TransactionCategory, TransactionStatus
import random, string
from datetime import datetime
 
def generate_account_number() -> str:
    return ''.join(random.choices(string.digits, k=12))
 
def generate_reference() -> str:
    return 'TXN' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=12))
 
async def create_default_account(user_id: str) -> Account:
    account = Account(
        user_id=user_id,
        account_number=generate_account_number(),
        account_type=AccountType.savings,
        balance=0.0
    )
    await account.insert()
    return account
 
async def perform_transfer(from_account: Account, to_account: Account,
                           amount: float, description: str, user_id: str):
    if from_account.balance < amount:
        raise ValueError('Insufficient balance')
    from_account.balance -= amount
    to_account.balance += amount
    await from_account.save()
    await to_account.save()
    ref = generate_reference()
    debit_txn = Transaction(
        account_id=str(from_account.id), user_id=user_id,
        transaction_type=TransactionType.debit,
        category=TransactionCategory.transfer,
        amount=amount, balance_after=from_account.balance,
        description=description, reference_number=ref,
        recipient_account=to_account.account_number,
        recipient_name='Beneficiary'
    )
    credit_txn = Transaction(
        account_id=str(to_account.id), user_id=str(to_account.user_id),
        transaction_type=TransactionType.credit,
        category=TransactionCategory.transfer,
        amount=amount, balance_after=to_account.balance,
        description=f'Transfer from {from_account.account_number}',
        reference_number=ref
    )
    await debit_txn.insert()
    await credit_txn.insert()
    return debit_txn
