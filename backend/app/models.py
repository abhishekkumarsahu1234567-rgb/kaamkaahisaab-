
from datetime import date, datetime
from sqlalchemy import Date, DateTime, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base


class WorkRecord(Base):
    __tablename__ = "work_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    worker_name: Mapped[str] = mapped_column(String(120), default="Worker")
    company_name: Mapped[str] = mapped_column(String(150), default="")
    employer_name: Mapped[str] = mapped_column(String(120), default="")
    work_location: Mapped[str] = mapped_column(String(200), default="")
    work_type: Mapped[str] = mapped_column(String(150), default="")

    work_date: Mapped[date] = mapped_column(Date, default=date.today)
    hours: Mapped[float | None] = mapped_column(Float, nullable=True)

    agreed_wage: Mapped[float] = mapped_column(Float)
    amount_received: Mapped[float] = mapped_column(Float, default=0)
    pending_wage: Mapped[float] = mapped_column(Float)

    original_text: Mapped[str] = mapped_column(String(1000), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
