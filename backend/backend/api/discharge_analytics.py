import os
import sys

from fastapi import APIRouter
import psycopg2
from psycopg2.extras import RealDictCursor

# ==========================================================
# Add Project Root
# ==========================================================

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(BASE_DIR)

# ==========================================================
# Database Config
# ==========================================================

from config.db_config import DB_CONFIG

router = APIRouter(
    prefix="/api/v1",
    tags=["Discharge Analytics"]
)

# ==========================================================
# Database Connection
# ==========================================================

def get_connection():

    return psycopg2.connect(
        **DB_CONFIG,
        cursor_factory=RealDictCursor
    )


# ==========================================================
# Monthly Analytics
# ==========================================================

@router.get("/discharge/{gauge_id}/monthly")
def monthly_discharge(gauge_id: int):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""

        SELECT

            EXTRACT(YEAR FROM observation_date)::INT AS year,

            EXTRACT(MONTH FROM observation_date)::INT AS month,

            ROUND(AVG(rainfall_mm),2) AS avg_rainfall,

            ROUND(SUM(rainfall_mm),2) AS total_rainfall,

            ROUND(AVG(corrected_discharge_mcm),3) AS avg_discharge_mcm,

            ROUND(AVG(discharge_cumec),3) AS avg_discharge_cumec,

            ROUND(MAX(discharge_cumec),3) AS max_discharge,

            ROUND(MIN(discharge_cumec),3) AS min_discharge,

            COUNT(*) AS total_records

        FROM discharge_history

        WHERE gauge_id = %s

        GROUP BY

            EXTRACT(YEAR FROM observation_date),

            EXTRACT(MONTH FROM observation_date)

        ORDER BY

            year,
            month

    """, (gauge_id,))

    data = cur.fetchall()

    cur.close()
    conn.close()

    return {

        "gauge_id": gauge_id,

        "type": "monthly",

        "records": len(data),

        "data": data

    }


# ==========================================================
# Yearly Analytics
# ==========================================================

@router.get("/discharge/{gauge_id}/yearly")
def yearly_discharge(gauge_id: int):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""

        SELECT

            EXTRACT(YEAR FROM observation_date)::INT AS year,

            ROUND(AVG(rainfall_mm),2) AS avg_rainfall,

            ROUND(SUM(rainfall_mm),2) AS total_rainfall,

            ROUND(AVG(corrected_discharge_mcm),3) AS avg_discharge_mcm,

            ROUND(AVG(discharge_cumec),3) AS avg_discharge_cumec,

            ROUND(MAX(discharge_cumec),3) AS max_discharge,

            ROUND(MIN(discharge_cumec),3) AS min_discharge,

            COUNT(*) AS total_records

        FROM discharge_history

        WHERE gauge_id = %s

        GROUP BY

            EXTRACT(YEAR FROM observation_date)

        ORDER BY

            year

    """, (gauge_id,))

    data = cur.fetchall()

    cur.close()
    conn.close()

    return {

        "gauge_id": gauge_id,

        "type": "yearly",

        "records": len(data),

        "data": data

    }

# ==========================================================
# Daily Data of Selected Month
# ==========================================================

@router.get("/discharge/{gauge_id}/monthly/{year}/{month}")
def monthly_daily_data(gauge_id: int, year: int, month: int):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT

            observation_date,

            rainfall_mm,

            corrected_discharge_mcm,

            discharge_cumec

        FROM discharge_history

        WHERE gauge_id = %s

        AND EXTRACT(YEAR FROM observation_date) = %s

        AND EXTRACT(MONTH FROM observation_date) = %s

        ORDER BY observation_date

    """, (gauge_id, year, month))

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return {
        "gauge_id": gauge_id,
        "year": year,
        "month": month,
        "records": len(rows),
        "data": rows
    }