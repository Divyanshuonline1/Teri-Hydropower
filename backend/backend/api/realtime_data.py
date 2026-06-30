from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional
import psycopg2

from config.db_config import DB_CONFIG

router = APIRouter()


class StationReading(BaseModel):
    station_id: int
    water_level: Optional[float] = None
    discharge: Optional[float] = None
    rainfall_mm: Optional[float] = None
    logger_temperature: Optional[float] = None
    logger_voltage: Optional[float] = None


class RealtimeData(BaseModel):
    timestamp: datetime
    stations: List[StationReading]


# ==========================================
# POST API - Receive Data
# ==========================================

@router.post("/api/v1/realtime-data")
async def receive_realtime_data(data: RealtimeData):

    try:

        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()

        for station in data.stations:

            cur.execute("""
                INSERT INTO realtime_station_data (
                    station_id,
                    timestamp,
                    water_level,
                    discharge,
                    rainfall_mm,
                    logger_temperature,
                    logger_voltage
                )
                VALUES (%s,%s,%s,%s,%s,%s,%s)
            """, (
                station.station_id,
                data.timestamp,
                station.water_level,
                station.discharge,
                station.rainfall_mm,
                station.logger_temperature,
                station.logger_voltage
            ))

        conn.commit()

        cur.close()
        conn.close()

        return {
            "status": "success",
            "timestamp": data.timestamp,
            "records_received": len(data.stations)
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ==========================================
# GET API - View Latest Data
# ==========================================
'''
@router.get("/api/v1/realtime-data")
def get_realtime_data():

    try:

        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()

        cur.execute("""
            SELECT
                station_id,
                timestamp,
                water_level,
                discharge,
                rainfall_mm,
                logger_temperature,
                logger_voltage
            FROM realtime_station_data
            ORDER BY timestamp DESC
            LIMIT 100
        """)

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return [
            {
                "station_id": r[0],
                "timestamp": str(r[1]),
                "water_level": float(r[2]) if r[2] is not None else None,
                "discharge": float(r[3]) if r[3] is not None else None,
                "rainfall_mm": float(r[4]) if r[4] is not None else None,
                "logger_temperature": float(r[5]) if r[5] is not None else None,
                "logger_voltage": float(r[6]) if r[6] is not None else None
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )'''