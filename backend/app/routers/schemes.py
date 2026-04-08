from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.auth.dependencies import get_admin_user
from app.models.user import User
from app.models.scheme import Scheme, SchemeType

router = APIRouter(prefix='/api/admin/schemes', tags=['Schemes'])


class SchemeCreate(BaseModel):
    name: str
    type: SchemeType
    min_amount: float
    max_amount: float
    tenure_months_min: int
    tenure_months_max: int
    interest_rate: float
    description: Optional[str] = None


class SchemeUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[SchemeType] = None
    min_amount: Optional[float] = None
    max_amount: Optional[float] = None
    tenure_months_min: Optional[int] = None
    tenure_months_max: Optional[int] = None
    interest_rate: Optional[float] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None


@router.get('', response_model=List[dict])
async def get_all_schemes(
    scheme_type: Optional[SchemeType] = None,
    admin_user: User = Depends(get_admin_user)
):
    """Get all schemes, optionally filtered by type"""
    query = {}
    if scheme_type:
        query['type'] = scheme_type
    
    schemes = await Scheme.find(query).to_list()
    return [
        {
            'id': str(scheme.id),
            '_id': str(scheme.id),
            'name': scheme.name,
            'type': scheme.type,
            'min_amount': scheme.min_amount,
            'max_amount': scheme.max_amount,
            'tenure_months_min': scheme.tenure_months_min,
            'tenure_months_max': scheme.tenure_months_max,
            'interest_rate': scheme.interest_rate,
            'description': scheme.description,
            'is_active': scheme.is_active,
            'created_at': scheme.created_at.isoformat() if scheme.created_at else None
        }
        for scheme in schemes
    ]


@router.post('', status_code=201)
async def create_scheme(
    data: SchemeCreate,
    admin_user: User = Depends(get_admin_user)
):
    """Create a new banking scheme"""
    scheme = Scheme(
        name=data.name,
        type=data.type,
        min_amount=data.min_amount,
        max_amount=data.max_amount,
        tenure_months_min=data.tenure_months_min,
        tenure_months_max=data.tenure_months_max,
        interest_rate=data.interest_rate,
        description=data.description,
        created_by=str(admin_user.id)
    )
    await scheme.insert()
    return {
        'id': str(scheme.id),
        'message': 'Scheme created successfully',
        'scheme': scheme
    }


@router.get('/{scheme_id}')
async def get_scheme(
    scheme_id: str,
    admin_user: User = Depends(get_admin_user)
):
    """Get a specific scheme by ID"""
    scheme = await Scheme.get(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail='Scheme not found')
    return scheme


@router.patch('/{scheme_id}')
async def update_scheme(
    scheme_id: str,
    data: SchemeUpdate,
    admin_user: User = Depends(get_admin_user)
):
    """Update a scheme"""
    scheme = await Scheme.get(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail='Scheme not found')
    
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data['updated_at'] = datetime.utcnow()
        for key, value in update_data.items():
            setattr(scheme, key, value)
        await scheme.save()
    
    return {'message': 'Scheme updated successfully', 'scheme': scheme}


@router.delete('/{scheme_id}')
async def delete_scheme(
    scheme_id: str,
    admin_user: User = Depends(get_admin_user)
):
    """Delete a scheme"""
    scheme = await Scheme.get(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail='Scheme not found')
    
    await scheme.delete()
    return {'message': 'Scheme deleted successfully'}


# User-facing endpoint to view available schemes
user_router = APIRouter(prefix='/api/fixed-deposits/schemes', tags=['Schemes'])


@user_router.get('')
async def get_available_schemes():
    """Get all active schemes (for users)"""
    schemes = await Scheme.find(Scheme.is_active == True).to_list()
    return [
        {
            'id': str(scheme.id),
            'name': scheme.name,
            'type': scheme.type,
            'min_amount': scheme.min_amount,
            'max_amount': scheme.max_amount,
            'tenure_months_min': scheme.tenure_months_min,
            'tenure_months_max': scheme.tenure_months_max,
            'interest_rate': scheme.interest_rate,
            'description': scheme.description
        }
        for scheme in schemes
    ]
