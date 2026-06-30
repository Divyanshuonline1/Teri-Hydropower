import sys
from pathlib import Path
from openpyxl import load_workbook
import psycopg2

# -----------------------------------------------------
# Project Root
# -----------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

from config.db_config import DB_CONFIG

# -----------------------------------------------------
# Excel File
# -----------------------------------------------------

EXCEL_FILE = (
    BASE_DIR /
    "data" /
    "historical" /
    "Final Discharge data used in the model(HECHMS).xlsx"
)

SHEET_NAME = "Final data_Model"

# -----------------------------------------------------
# Gauge Mapping
# -----------------------------------------------------

GAUGES = {

    "Bondey_Paro": {
        "gauge_id": 2,
        "columns": ("A", "B", "C", "D")
    },

    "Damchu": {
        "gauge_id": 4,
        "columns": ("F", "G", "H", "I")
    },

    "Haa": {
        "gauge_id": 1,
        "columns": ("K", "L", "M", "N")
    },

    "Lungtenphu": {
        "gauge_id": 3,
        "columns": ("P", "Q", "R", "S")
    }

}

print("=" * 70)
print("Historical Discharge Import")
print("=" * 70)

if not EXCEL_FILE.exists():
    raise FileNotFoundError(EXCEL_FILE)

wb = load_workbook(EXCEL_FILE, data_only=True)
ws = wb[SHEET_NAME]

conn = psycopg2.connect(**DB_CONFIG)
cur = conn.cursor()

total_inserted = 0
total_skipped = 0

for station, info in GAUGES.items():

    gauge_id = info["gauge_id"]

    date_col, rain_col, corr_col, discharge_col = info["columns"]

    print(f"\nProcessing {station}")

    inserted = 0
    skipped = 0

    for row in range(3, ws.max_row + 1):

        observation_date = ws[f"{date_col}{row}"].value
        rainfall = ws[f"{rain_col}{row}"].value
        corrected = ws[f"{corr_col}{row}"].value
        discharge = ws[f"{discharge_col}{row}"].value

        if observation_date is None:
            continue

        cur.execute("""
            SELECT 1
            FROM discharge_history
            WHERE gauge_id=%s
            AND observation_date=%s
        """, (
            gauge_id,
            observation_date
        ))

        if cur.fetchone():

            skipped += 1
            continue

        cur.execute("""
            INSERT INTO discharge_history
            (
                gauge_id,
                observation_date,
                rainfall_mm,
                corrected_discharge_mcm,
                discharge_cumec
            )
            VALUES
            (
                %s,%s,%s,%s,%s
            )
        """, (
            gauge_id,
            observation_date,
            rainfall,
            corrected,
            discharge
        ))

        inserted += 1

    print(f"Inserted : {inserted}")
    print(f"Skipped  : {skipped}")

    total_inserted += inserted
    total_skipped += skipped

conn.commit()

cur.close()
conn.close()

print("\n" + "=" * 70)
print("IMPORT COMPLETED")
print("=" * 70)
print(f"Total Inserted : {total_inserted}")
print(f"Total Skipped  : {total_skipped}")
print("=" * 70)