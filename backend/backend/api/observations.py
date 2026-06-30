import psycopg2
from fastapi import APIRouter
from config.db_config import DB_CONFIG

router = APIRouter()


@router.get("/rainfall/{station_id}")
def get_rainfall(station_id: int):

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT
            observation_time,
            rainfall_mm,
            logger_temp,
            logger_voltage
        FROM rainfall_observations
        WHERE station_id = %s
        ORDER BY observation_time DESC
        LIMIT 1000
    """, (station_id,))

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return [
        {
            "observation_time": row[0],
            "rainfall_mm": float(row[1]) if row[1] is not None else None,
            "logger_temp": float(row[2]) if row[2] is not None else None,
            "logger_voltage": float(row[3]) if row[3] is not None else None
        }
        for row in rows
    ]


@router.get("/water_level/{station_id}")
def get_water_level(station_id: int):

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT
            observation_time,
            water_level,
            logger_temp,
            logger_voltage
        FROM water_level_observations
        WHERE station_id = %s
        ORDER BY observation_time DESC
        LIMIT 1000
    """, (station_id,))

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return [
        {
            "observation_time": row[0],
            "water_level": float(row[1]) if row[1] is not None else None,
            "logger_temp": float(row[2]) if row[2] is not None else None,
            "logger_voltage": float(row[3]) if row[3] is not None else None
        }
        for row in rows
    ]