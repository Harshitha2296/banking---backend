from fastapi import APIRouter, HTTPException, status, Depends
from app.models.user import User, UserRole, KYCStatus
from app.auth.jwt import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.schemas.auth import (
    RegisterRequest, LoginRequest, TokenResponse,
    UpdateProfileRequest, ChangePasswordRequest, RefreshTokenRequest
)
from app.account_service import create_default_account
from app.auth.dependencies import get_current_user
import re

router = APIRouter(prefix='/api/auth', tags=['Authentication'])

@router.post('/register', response_model=TokenResponse, status_code=201)
async def register(data: RegisterRequest):
    """Register a new customer account"""
    existing = await User.find_one(User.email == data.email)
    if existing:
        raise HTTPException(status_code=400, detail='Email already registered')

    # Prevent direct admin registration for security
    if data.role == UserRole.admin:
        raise HTTPException(
            status_code=403,
            detail='Use admin registration endpoint. Contact system administrator to request admin access.'
        )

    user = User(
        full_name=data.full_name,
        email=data.email,
        phone=data.phone,
        hashed_password=hash_password(data.password),
        role=UserRole.customer,
        kyc_status=KYCStatus.pending
    )
    await user.insert()
    # Auto-create default savings account
    await create_default_account(str(user.id))
    access_token = create_access_token({'sub': str(user.id)})
    refresh_token = create_refresh_token({'sub': str(user.id)})
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=str(user.id),
        role=user.role
    )

@router.post('/register/admin', response_model=TokenResponse, status_code=201)
async def register_admin(data: RegisterRequest):
    """
    Register as an admin user.
    NOTE: In production, this should require:
    - Email verification
    - Admin approval token
    - Multi-factor authentication
    For now, this creates admin accounts (use cautiously)
    """
    existing = await User.find_one(User.email == data.email)
    if existing:
        raise HTTPException(status_code=400, detail='Email already registered')

    admin_user = User(
        full_name=data.full_name,
        email=data.email,
        phone=data.phone,
        hashed_password=hash_password(data.password),
        role=UserRole.admin,
        kyc_status=KYCStatus.verified,  # Admins are auto-verified
        is_active=True
    )
    await admin_user.insert()
    # Don't auto-create account for admins
    access_token = create_access_token({'sub': str(admin_user.id)})
    refresh_token = create_refresh_token({'sub': str(admin_user.id)})
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=str(admin_user.id),
        role=admin_user.role
    )

@router.post('/login', response_model=TokenResponse)
async def login(data: LoginRequest):
    """Login user with email, password and role"""
    user = await User.find_one(User.email == data.email)
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    if data.role and user.role != data.role:
        raise HTTPException(status_code=403, detail='Invalid login type for this account')
    if not user.is_active:
        raise HTTPException(status_code=403, detail='Account is deactivated')
    access_token = create_access_token({'sub': str(user.id)})
    refresh_token = create_refresh_token({'sub': str(user.id)})
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=str(user.id),
        role=user.role
    )

@router.get('/me')
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Get current logged-in user profile"""
    return {
        'id': str(current_user.id),
        'full_name': current_user.full_name,
        'email': current_user.email,
        'phone': current_user.phone,
        'role': current_user.role,
        'kyc_status': current_user.kyc_status,
        'is_active': current_user.is_active,
        'date_of_birth': current_user.date_of_birth,
        'pan': current_user.pan,
        'aadhaar': current_user.aadhaar,
        'address': current_user.address,
        'created_at': current_user.created_at,
        'updated_at': current_user.updated_at
    }

@router.patch('/update-profile')
async def update_profile(
    update_data: UpdateProfileRequest,
    current_user: User = Depends(get_current_user)
):
    """Update user profile information"""
    update_dict = update_data.model_dump(exclude_unset=True)

    for field, value in update_dict.items():
        if value is not None:
            setattr(current_user, field, value)

    await current_user.save()

    return {
        'message': 'Profile updated successfully',
        'user': {
            'id': str(current_user.id),
            'full_name': current_user.full_name,
            'email': current_user.email,
            'phone': current_user.phone,
            'role': current_user.role
        }
    }

@router.post('/change-password')
async def change_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user)
):
    """Change user password"""
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=401, detail='Current password is incorrect')

    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail='New password must be at least 6 characters')

    current_user.hashed_password = hash_password(data.new_password)
    await current_user.save()

    return {'message': 'Password changed successfully'}

@router.post('/refresh-token', response_model=TokenResponse)
async def refresh_access_token(data: RefreshTokenRequest):
    """Refresh access token using refresh token"""
    try:
        payload = decode_token(data.refresh_token)
        user_id = payload.get('sub')
        user = await User.get(user_id)
        if not user:
            raise HTTPException(status_code=401, detail='User not found')

        new_access_token = create_access_token({'sub': str(user.id)})
        new_refresh_token = create_refresh_token({'sub': str(user.id)})

        return TokenResponse(
            access_token=new_access_token,
            refresh_token=new_refresh_token,
            user_id=str(user.id),
            role=user.role
        )
    except Exception as e:
        raise HTTPException(status_code=401, detail='Invalid refresh token')

@router.post('/logout')
async def logout(current_user: User = Depends(get_current_user)):
    """Logout user (frontend should clear tokens)"""
    return {'message': 'Successfully logged out. Please clear your tokens on the client side.'}
