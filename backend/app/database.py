from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.config import settings
from app.models.user import User
from app.models.account import Account
from app.models.transaction import Transaction
from app.models.loan import Loan
from app.models.bill import Bill
from app.models.fixed_deposit import FixedDeposit
from app.models.scheme import Scheme

async def init_db():
    client = AsyncIOMotorClient(settings.MONGO_URI)
    database = client[settings.DB_NAME]
    await init_beanie(
        database=database,
        document_models=[User, Account, Transaction, Loan, Bill, FixedDeposit, Scheme]
    )
    print(f'✅ Connected to MongoDB: {settings.DB_NAME}')


class Database:
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.DB_NAME]

    @classmethod
    def get_users_collection(cls):
        return cls.db["users"]

    @classmethod
    def get_accounts_collection(cls):
        return cls.db["accounts"]

    @classmethod
    def get_transactions_collection(cls):
        return cls.db["transactions"]

    @classmethod
    def get_loans_collection(cls):
        return cls.db["loans"]

    @classmethod
    def get_bills_collection(cls):
        return cls.db["bills"]

    @classmethod
    def get_fixed_deposits_collection(cls):
        return cls.db["fixed_deposits"]

    @classmethod
    def get_schemes_collection(cls):
        return cls.db["schemes"]
