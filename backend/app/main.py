
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select, inspect, text

from .database import Base, engine, get_db
from .models import WorkRecord
from .schemas import ParseRequest, ParsedWork, WorkCreate, WorkOut
from .parser import parse_work_text


# --------------------------------------------------
# DATABASE SETUP AND SAFE MIGRATION
# --------------------------------------------------

Base.metadata.create_all(bind=engine)


def migrate_work_records():
    """
    Safely add new columns to existing SQLite database.
    Existing records will not be deleted.
    """

    inspector = inspect(engine)

    if "work_records" not in inspector.get_table_names():
        return

    existing_columns = {
        column["name"]
        for column in inspector.get_columns("work_records")
    }

    new_columns = {
        "company_name": "VARCHAR(150) DEFAULT ''",
        "employer_name": "VARCHAR(120) DEFAULT ''",
        "work_location": "VARCHAR(200) DEFAULT ''",
        "work_type": "VARCHAR(150) DEFAULT ''",
    }

    with engine.begin() as connection:
        for column_name, column_type in new_columns.items():

            if column_name not in existing_columns:
                connection.execute(
                    text(
                        f"ALTER TABLE work_records "
                        f"ADD COLUMN {column_name} {column_type}"
                    )
                )


migrate_work_records()


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="KaamKaHisaab API",
    description="Voice-first wage tracking platform for Indian workers",
    version="2.0.0"
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# HOME AND HEALTH ROUTES
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "KaamKaHisaab API is running",
        "version": "2.0.0"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "application": "KaamKaHisaab"
    }


# --------------------------------------------------
# PARSE WORK DETAILS
# --------------------------------------------------

@app.post("/api/work/parse", response_model=ParsedWork)
def parse_sentence(payload: ParseRequest):

    try:
        result = parse_work_text(payload.text)

        return result

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Unable to process work details."
        )


# --------------------------------------------------
# CREATE WORK RECORD
# --------------------------------------------------

@app.post("/api/work/records", response_model=WorkOut)
def create_record(
    payload: WorkCreate,
    db: Session = Depends(get_db)
):

    if payload.amount_received > payload.agreed_wage:
        raise HTTPException(
            status_code=422,
            detail="Received amount cannot exceed agreed wage."
        )

    if payload.agreed_wage < 0 or payload.amount_received < 0:
        raise HTTPException(
            status_code=422,
            detail="Payment amounts cannot be negative."
        )

    # Calculate pending amount on the server.
    pending_amount = round(
        payload.agreed_wage - payload.amount_received,
        2
    )

    record_data = payload.model_dump()

    # Never trust a client-provided pending amount.
    record_data["pending_wage"] = pending_amount

    record = WorkRecord(**record_data)

    try:
        db.add(record)
        db.commit()
        db.refresh(record)

        return record

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save work record."
        )


# --------------------------------------------------
# GET ALL WORK RECORDS
# --------------------------------------------------

@app.get("/api/work/records", response_model=list[WorkOut])
def list_records(
    db: Session = Depends(get_db)
):

    records = db.scalars(
        select(WorkRecord).order_by(
            WorkRecord.created_at.desc()
        )
    ).all()

    return list(records)


# --------------------------------------------------
# GET SINGLE WORK RECORD
# --------------------------------------------------

@app.get("/api/work/records/{record_id}", response_model=WorkOut)
def get_record(
    record_id: int,
    db: Session = Depends(get_db)
):

    record = db.get(WorkRecord, record_id)

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Work record not found."
        )

    return record


# --------------------------------------------------
# DELETE WORK RECORD
# --------------------------------------------------

@app.delete("/api/work/records/{record_id}")
def delete_record(
    record_id: int,
    db: Session = Depends(get_db)
):

    record = db.get(WorkRecord, record_id)

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Work record not found."
        )

    db.delete(record)
    db.commit()

    return {
        "message": "Work record deleted successfully",
        "id": record_id
    }


# --------------------------------------------------
# PAYMENT SUMMARY
# --------------------------------------------------

@app.get("/api/payments/summary")
def payment_summary(
    db: Session = Depends(get_db)
):

    records = list(
        db.scalars(select(WorkRecord)).all()
    )

    total_earnings = sum(
        record.agreed_wage for record in records
    )

    total_received = sum(
        record.amount_received for record in records
    )

    pending_wages = sum(
        record.pending_wage for record in records
    )

    return {
        "total_earnings": round(total_earnings, 2),
        "total_received": round(total_received, 2),
        "pending_wages": round(pending_wages, 2),
        "records_count": len(records)
    }


# --------------------------------------------------
# COMPANY-WISE SUMMARY
# --------------------------------------------------

@app.get("/api/payments/company-summary")
def company_summary(
    db: Session = Depends(get_db)
):

    records = list(
        db.scalars(select(WorkRecord)).all()
    )

    summaries = {}

    for record in records:

        company = record.company_name or "Not specified"

        if company not in summaries:
            summaries[company] = {
                "company_name": company,
                "total_earnings": 0,
                "total_received": 0,
                "pending_wages": 0,
                "records_count": 0
            }

        summaries[company]["total_earnings"] += record.agreed_wage
        summaries[company]["total_received"] += record.amount_received
        summaries[company]["pending_wages"] += record.pending_wage
        summaries[company]["records_count"] += 1

    for item in summaries.values():
        item["total_earnings"] = round(item["total_earnings"], 2)
        item["total_received"] = round(item["total_received"], 2)
        item["pending_wages"] = round(item["pending_wages"], 2)

    return list(summaries.values())
