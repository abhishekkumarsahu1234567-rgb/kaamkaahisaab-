
import re
from .schemas import ParsedWork

# Convert Indian-language numeral characters into standard digits.
DIGIT_MAP = str.maketrans(
    "०१२३४५६७८९০১২৩৪৫৬৭৮৯",
    "01234567890123456789"
)

# Common spoken wage amounts.
WORD_AMOUNTS = {
    # Hindi / Bhojpuri / Maithili
    "एक सौ": "100",
    "दो सौ": "200",
    "तीन सौ": "300",
    "चार सौ": "400",
    "पांच सौ": "500",
    "पाँच सौ": "500",
    "छह सौ": "600",
    "छः सौ": "600",
    "सात सौ": "700",
    "आठ सौ": "800",
    "नौ सौ": "900",
    "एक हजार": "1000",
    "हजार": "1000",

    # Roman Hindi
    "ek sau": "100",
    "do sau": "200",
    "teen sau": "300",
    "char sau": "400",
    "paanch sau": "500",
    "panch sau": "500",
    "chhe sau": "600",
    "cheh sau": "600",
    "saat sau": "700",
    "aath sau": "800",
    "nau sau": "900",
    "ek hazaar": "1000",

    # English
    "one hundred": "100",
    "two hundred": "200",
    "three hundred": "300",
    "four hundred": "400",
    "five hundred": "500",
    "six hundred": "600",
    "seven hundred": "700",
    "eight hundred": "800",
    "nine hundred": "900",
    "one thousand": "1000",

    # Marathi
    "एकशे": "100",
    "दोनशे": "200",
    "तीनशे": "300",
    "चारशे": "400",
    "पाचशे": "500",
    "सहाशे": "600",
    "सातशे": "700",
    "आठशे": "800",
    "नऊशे": "900",
    "एक हजार": "1000",

    # Bengali
    "একশো": "100",
    "দুইশো": "200",
    "তিনশো": "300",
    "চারশো": "400",
    "পাঁচশো": "500",
    "ছয়শো": "600",
    "ছয়শো": "600",
    "সাতশো": "700",
    "আটশো": "800",
    "নয়শো": "900",
    "নয়শো": "900",
    "এক হাজার": "1000",
}


def normalize_text(text: str) -> str:
    """Normalize digits and common spoken amount phrases."""

    normalized = text.translate(DIGIT_MAP).lower().strip()

    # Replace longer phrases first.
    for phrase in sorted(WORD_AMOUNTS, key=len, reverse=True):
        normalized = re.sub(
            r"(?<!\w)" + re.escape(phrase) + r"(?!\w)",
            WORD_AMOUNTS[phrase],
            normalized
        )

    return normalized


def parse_work_text(text: str) -> ParsedWork:
    if not text or not text.strip():
        raise ValueError("Kripya apni mazdoori ki details batayein.")

    normalized = normalize_text(text)

    # Find wage amounts.
    numbers = [
        float(x.replace(",", ""))
        for x in re.findall(
            r"(?<![\w.])\d[\d,]*(?:\.\d+)?",
            normalized
        )
    ]

    if not numbers:
        raise ValueError(
            "Mazdoori ki rakam samajh nahi aayi. "
            "Kripya amount dobara type ya boliye."
        )

    # First amount = agreed wage.
    # Second amount = received payment.
    agreed = numbers[0]
    received = numbers[1] if len(numbers) > 1 else 0.0

    # Detect working hours.
    hour_match = re.search(
        r"(\d+(?:\.\d+)?)\s*"
        r"(?:hours?|hrs?|ghante|ghanta|घंटे|घंटा|तास|ঘণ্টা)",
        normalized
    )

    hours = float(hour_match.group(1)) if hour_match else None

    if agreed <= 0:
        raise ValueError("Mazdoori zero se zyada honi chahiye.")

    if received < 0:
        raise ValueError("Received amount valid nahi hai.")

    if received > agreed:
        raise ValueError(
            "Mili hui rakam agreed mazdoori se zyada hai. "
            "Kripya details check karein."
        )

    if hours is not None and hours <= 0:
        raise ValueError("Working hours valid nahi hain.")

    return ParsedWork(
        agreed_wage=agreed,
        amount_received=received,
        pending_wage=round(agreed - received, 2),
        hours=hours,
        original_text=text.strip()
    )
