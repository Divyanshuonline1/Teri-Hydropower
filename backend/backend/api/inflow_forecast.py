import os
import sys

from fastapi import APIRouter, HTTPException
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
    tags=["Reservoir Inflow Forecast"]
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
# Latest Forecast
# ==========================================================

@router.get("/inflow")
def get_latest_inflow_forecast():

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""

        SELECT
            forecast_run_time,
            valid_time,
            total_rainfall_mm,
            total_inflow_cumec

        FROM reservoir_inflow_forecast

        WHERE forecast_run_time = (

            SELECT MAX(forecast_run_time)

            FROM reservoir_inflow_forecast

        )

        ORDER BY valid_time

    """)

    data = cur.fetchall()

    cur.close()
    conn.close()

    if not data:

        raise HTTPException(
            status_code=404,
            detail="No inflow forecast found."
        )

    return {

        "forecast_run_time": data[0]["forecast_run_time"],

        "records": len(data),

        "forecast": data

    }

# ==========================================================
# Forecast History
# ==========================================================

@router.get("/inflow/history")
def get_forecast_history():

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
SELECT

    forecast_run_time,

    COUNT(*) AS forecast_points,

    MIN(valid_time) AS start_time,

    MAX(valid_time) AS end_time,

    SUM(total_rainfall_mm) AS total_rainfall_mm,

    AVG(total_inflow_cumec) AS average_inflow_cumec,

    MAX(total_inflow_cumec) AS peak_inflow_cumec

FROM reservoir_inflow_forecast

GROUP BY forecast_run_time

ORDER BY forecast_run_time DESC
""")
    history = cur.fetchall()

    cur.close()
    conn.close()

    return history


# ==========================================================
# Common Function
# ==========================================================

def get_forecast_history_by_hours(forecast_run_time: str, hours: int):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT

            forecast_run_time,

            valid_time,

            total_rainfall_mm,

            total_inflow_cumec

        FROM reservoir_inflow_forecast

        WHERE forecast_run_time = %s

        AND valid_time >= forecast_run_time

        AND valid_time <= forecast_run_time + (%s * INTERVAL '1 hour')

        ORDER BY valid_time
        """,
        (forecast_run_time, hours)
    )

    rows = cur.fetchall()

    cur.close()
    conn.close()

    if not rows:

        raise HTTPException(
            status_code=404,
            detail="Forecast run not found."
        )

    return {
        "forecast_run_time": forecast_run_time,
        "hours": hours,
        "records": len(rows),
        "forecast": rows
    }


# ==========================================================
# History 24 Hours
# ==========================================================

@router.get("/inflow/history/{forecast_run_time}/24h")
def history_24h(forecast_run_time: str):

    return get_forecast_history_by_hours(forecast_run_time, 24)


# ==========================================================
# History 48 Hours
# ==========================================================

@router.get("/inflow/history/{forecast_run_time}/48h")
def history_48h(forecast_run_time: str):

    return get_forecast_history_by_hours(forecast_run_time, 48)


# ==========================================================
# History 72 Hours
# ==========================================================

@router.get("/inflow/history/{forecast_run_time}/72h")
def history_72h(forecast_run_time: str):

    return get_forecast_history_by_hours(forecast_run_time, 72)


# ==========================================================
# History 7 Days
# ==========================================================

@router.get("/inflow/history/{forecast_run_time}/7days")
def history_7days(forecast_run_time: str):

    return get_forecast_history_by_hours(forecast_run_time, 168)


# ==========================================================
# Complete Forecast Run
# ==========================================================

@router.get("/inflow/history/{forecast_run_time}")
def get_forecast_details(forecast_run_time: str):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT

            forecast_run_time,

            valid_time,

            total_rainfall_mm,

            total_inflow_cumec

        FROM reservoir_inflow_forecast

        WHERE forecast_run_time = %s

        ORDER BY valid_time
        """,
        (forecast_run_time,)
    )

    rows = cur.fetchall()

    cur.close()
    conn.close()

    if not rows:

        raise HTTPException(
            status_code=404,
            detail="Forecast run not found."
        )

    return {
        "forecast_run_time": forecast_run_time,
        "records": len(rows),
        "forecast": rows
    }