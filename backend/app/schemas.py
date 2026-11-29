
from datetime import date, datetime
from pydantic import BaseModel, Field, ConfigDict


class ParseRequest(BaseModel):
    text: str = Field(min_length=2, max_length=1000)


class ParsedWork(BaseModel):
    worker_name: str = "Worker"
    company_name: str = ""
    employer_name: str = ""
    work_location: str = ""
    work_type: str = ""

    work_date: date = Field(default_factory=date.today)
    hours: float | None = None

    agreed_wage: float = Field(ge=0)
    amount_received: float = Field(default=0, ge=0)
    pending_wage: float = Field(ge=0)

    original_text: str = ""


class WorkCreate(ParsedWork):
    pass


class WorkOut(ParsedWork):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
