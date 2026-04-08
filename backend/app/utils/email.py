import os
import smtplib
from email.message import EmailMessage
from typing import Optional


def send_email(
    subject: str,
    recipient: str,
    body: str,
    sender: Optional[str] = None,
    smtp_host: Optional[str] = None,
    smtp_port: Optional[int] = None,
    username: Optional[str] = None,
    password: Optional[str] = None,
) -> bool:
    sender = sender or os.getenv('EMAIL_FROM', 'no-reply@bankapp.com')
    smtp_host = smtp_host or os.getenv('SMTP_HOST')
    smtp_port = smtp_port or int(os.getenv('SMTP_PORT', 587))
    username = username or os.getenv('SMTP_USER')
    password = password or os.getenv('SMTP_PASSWORD')

    if not smtp_host or not username or not password:
        raise ValueError('SMTP settings are not configured')

    message = EmailMessage()
    message['Subject'] = subject
    message['From'] = sender
    message['To'] = recipient
    message.set_content(body)

    try:
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(username, password)
            server.send_message(message)
        return True
    except Exception as exc:
        print(f'Email send failed: {exc}')
        return False


def send_password_reset(recipient: str, reset_link: str) -> bool:
    subject = 'BankApp Password Reset'
    body = (
        f'Hello,\n\n'
        f'You can reset your password by clicking the link below:\n\n'
        f'{reset_link}\n\n'
        f'If you did not request a password reset, please ignore this email.\n'
    )
    return send_email(subject, recipient, body)
