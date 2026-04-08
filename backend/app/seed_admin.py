"""
Database seeding script to create initial admin user.
Run this script to set up the first admin account.

Usage:
    python -m app.seed_admin
"""

import asyncio
import sys
from app.database import init_db
from app.models.user import User, UserRole, KYCStatus
from app.auth.jwt import hash_password


async def seed_admin():
    """Create initial admin user if not exists"""
    
    # Initialize database
    await init_db()
    
    # Check if admin already exists
    existing_admin = await User.find_one(User.role == UserRole.admin)
    if existing_admin:
        print(f"Admin user already exists: {existing_admin.email}")
        return existing_admin
    
    # Create default admin
    admin_data = {
        'full_name': 'System Admin',
        'email': 'admin@bankapp.com',
        'phone': '1234567890',
        'hashed_password': hash_password('admin123'),
        'role': UserRole.admin,
        'is_active': True,
        'kyc_status': KYCStatus.verified,
    }
    
    admin = User(**admin_data)
    await admin.insert()
    
    print("=" * 50)
    print("Admin user created successfully!")
    print("=" * 50)
    print(f"Email: {admin.email}")
    print(f"Password: admin123")
    print("=" * 50)
    print("Please change the default password after first login!")
    print("=" * 50)
    
    return admin


async def seed_sample_data():
    """Create sample data for testing"""
    await init_db()
    
    # Create sample customers
    sample_users = [
        {
            'full_name': 'John Doe',
            'email': 'john@example.com',
            'phone': '9876543210',
            'hashed_password': hash_password('password123'),
            'role': UserRole.customer,
            'is_active': True,
            'kyc_status': KYCStatus.verified,
        },
        {
            'full_name': 'Jane Smith',
            'email': 'jane@example.com',
            'phone': '9876543211',
            'hashed_password': hash_password('password123'),
            'role': UserRole.customer,
            'is_active': True,
            'kyc_status': KYCStatus.pending,
        },
    ]
    
    created_users = []
    for user_data in sample_users:
        existing = await User.find_one(User.email == user_data['email'])
        if not existing:
            user = User(**user_data)
            await user.insert()
            created_users.append(user)
            print(f"Created user: {user.email}")
        else:
            print(f"User already exists: {user_data['email']}")
    
    return created_users


async def main():
    """Main entry point"""
    if len(sys.argv) > 1 and sys.argv[1] == '--sample':
        await seed_sample_data()
    else:
        await seed_admin()


if __name__ == '__main__':
    asyncio.run(main())