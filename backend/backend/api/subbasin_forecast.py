print("FORECAST ROUTER LOADED")

import sys
import os
import psycopg2
from fastapi import APIRouter, HTTPException

project_root = os.path.dirname(
    os.path.dirname(
        os.path.dirname(
            os.path.abspath(__file__)
        )
    )
)

sys.path.append(project_root)

from config.db_config import DB_CONFIG

router = APIRouter()

@router.get("/forecast/{subbasin}")
def get_forecast(subbasin: str):

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT
            valid_time,
            rainfall_mm,
            temperature_c
        FROM latest_subbasin_forecast
        WHERE
            UPPER(TRIM(subbasin_name)) = UPPER(TRIM(%s))
            AND valid_time >= CURRENT_DATE
        ORDER BY valid_time
    """, (subbasin,))

    rows = cur.fetchall()

    cur.close()
    conn.close()

    if not rows:
        raise HTTPException(
            status_code=404,
            detail=f"No forecast found for {subbasin}"
        )

    return [
        {
            "time": str(r[0]),
            "rainfall": float(r[1]) if r[1] is not None else 0,
            "temperature": float(r[2]) if r[2] is not None else 0
        }
        for r in rows
    ]


@router.get("/forecast/{subbasin}/{period}")
def forecast_period(subbasin: str, period: str):

    period_limits = {
        "24h": 4,
        "48h": 8,
        "72h": 12,
        "7days": None
    }

    if period not in period_limits:
        raise HTTPException(
            status_code=400,
            detail="Use: 24h, 48h, 72h, 7days"
        )

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    if period == "7days":

        cur.execute("""
            SELECT
                valid_time,
                rainfall_mm,
                temperature_c
            FROM latest_subbasin_forecast
            WHERE
                UPPER(TRIM(subbasin_name)) = UPPER(TRIM(%s))
                AND valid_time >= CURRENT_DATE
            ORDER BY valid_time
        """, (subbasin,))

    else:

        cur.execute("""
            SELECT
                valid_time,
                rainfall_mm,
                temperature_c
            FROM latest_subbasin_forecast
            WHERE
                UPPER(TRIM(subbasin_name)) = UPPER(TRIM(%s))
                AND valid_time >= CURRENT_DATE
            ORDER BY valid_time
            LIMIT %s
        """, (subbasin, period_limits[period]))

    rows = cur.fetchall()

    cur.close()
    conn.close()

    if not rows:
        raise HTTPException(
            status_code=404,
            detail=f"No forecast found for {subbasin}"
        )

    return [
        {
            "time": str(r[0]),
            "rainfall": float(r[1]) if r[1] is not None else 0,
            "temperature": float(r[2]) if r[2] is not None else 0
        }
        for r in rows
    ]

@router.get("/forecast-history/{subbasin}/{period}")
def forecast_history_period(subbasin: str, period: str):

    interval_map = {
        "24h": "24 HOURS",
        "48h": "48 HOURS",
        "72h": "72 HOURS",
        "7days": "7 DAYS",
        "1month": "1 MONTH"
    }

    if period not in interval_map:
        raise HTTPException(
            status_code=400,
            detail="Use: 24h, 48h, 72h, 7days, 1month"
        )

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    query = f"""
        SELECT
            forecast_run_time,
            valid_time,
            rainfall_mm,
            temperature_c
        FROM subbasin_forecast
        WHERE UPPER(TRIM(subbasin_name)) = UPPER(TRIM(%s))
        AND valid_time BETWEEN
            NOW() - INTERVAL '{interval_map[period]}'
            AND NOW()
        ORDER BY valid_time DESC
    """

    cur.execute(query, (subbasin,))
    rows = cur.fetchall()

    cur.close()
    conn.close()

    if not rows:
        raise HTTPException(
            status_code=404,
            detail=f"No forecast history found for {subbasin}"
        )

    return [
        {
            "forecast_run_time": str(r[0]),
            "valid_time": str(r[1]),
            "rainfall": float(r[2]) if r[2] is not None else 0,
            "temperature": float(r[3]) if r[3] is not None else 0
        }
        for r in rows
    ]

# =====================================================
# Get All Available Subbasins
# =====================================================

@router.get("/subbasins")
def get_subbasins():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT DISTINCT subbasin_name
        FROM latest_subbasin_forecast
        ORDER BY subbasin_name
    """)

    basins = [row[0] for row in cur.fetchall()]

    cur.close()
    conn.close()

    return {
        "count": len(basins),
        "subbasins": basins
    }


# =====================================================
# Latest Forecast Run
# =====================================================

@router.get("/forecast-run")
def get_forecast_run():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT MAX(forecast_run_time)
        FROM subbasin_forecast
    """)

    latest_run = cur.fetchone()[0]

    cur.close()
    conn.close()

    return {
        "forecast_run_time": str(latest_run)
    }


# =====================================================
# Forecast Status
# =====================================================

@router.get("/forecast-status")
def forecast_status():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT COUNT(*)
        FROM latest_subbasin_forecast
    """)
    forecast_rows = cur.fetchone()[0]

    cur.execute("""
        SELECT COUNT(DISTINCT subbasin_name)
        FROM latest_subbasin_forecast
    """)
    subbasins = cur.fetchone()[0]

    cur.execute("""
        SELECT MIN(valid_time),
               MAX(valid_time)
        FROM latest_subbasin_forecast
    """)
    start_time, end_time = cur.fetchone()

    cur.close()
    conn.close()

    return {
        "forecast_records": forecast_rows,
        "subbasins": subbasins,
        "forecast_start": str(start_time),
        "forecast_end": str(end_time)
    }

@router.get("/forecast-history/{subbasin}")
def forecast_history(subbasin: str):

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT
            forecast_run_time,
            valid_time,
            rainfall_mm,
            temperature_c
        FROM subbasin_forecast
        WHERE UPPER(TRIM(subbasin_name)) = UPPER(TRIM(%s))
        AND valid_time <= NOW()
        ORDER BY valid_time DESC
    """, (subbasin,))

    rows = cur.fetchall()

    cur.close()
    conn.close()

    if not rows:
        raise HTTPException(
            status_code=404,
            detail=f"No forecast history found for {subbasin}"
        )

    return [
        {
            "forecast_run_time": str(r[0]),
            "valid_time": str(r[1]),
            "rainfall": float(r[2]) if r[2] is not None else 0,
            "temperature": float(r[3]) if r[3] is not None else 0
        }
        for r in rows
    ]