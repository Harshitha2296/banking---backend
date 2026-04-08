# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import init_db
from app.routers import auth, accounts, transfers, loans, analytics, admin, bills, fixed_deposits, schemes

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()   # ✅ Runs on startup
    yield

app = FastAPI(
    title='Digital Banking API',
    version='1.0.0',
    lifespan=lifespan  # ✅ NOW wired in — this was missing before
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(accounts.router)
app.include_router(transfers.router)
app.include_router(loans.router)
app.include_router(analytics.router)
app.include_router(admin.router)
app.include_router(bills.router)
app.include_router(fixed_deposits.router)
app.include_router(schemes.router)
app.include_router(schemes.user_router)

@app.get('/')
async def root():
    return {'message': 'Digital Banking API is running', 'docs': '/docs'}
