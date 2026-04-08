import re
from datetime import datetime
from random import choices
from string import ascii_uppercase, digits
from typing import Optional


def generate_reference(prefix: str = 'TXN', length: int = 12) -> str:
    return prefix + ''.join(choices(ascii_uppercase + digits, k=length))


def format_currency(amount: float, currency: str = 'INR') -> str:
    return f'{currency} {amount:,.2f}'


def parse_iso_datetime(value: str) -> datetime:
    return datetime.fromisoformat(value)


def is_valid_email(email_address: str) -> bool:
    pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
    return bool(re.match(pattern, email_address))


def calculate_maturity_amount(principal: float, interest_rate: float, tenure_days: int) -> float:
    return round(principal * (1 + (interest_rate / 100) * (tenure_days / 365)), 2)
