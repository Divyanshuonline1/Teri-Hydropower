import psycopg2
from fastapi import APIRouter

from config.db_config import DB_CONFIG

router = APIRouter()


@router.get("/available_stations_geojson")
def available_stations_geojson():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT
            station_id,
            station_name,
            station_type,
            latitude,
            longitude
        FROM available_stations
        ORDER BY station_name
    """)

    rows = cur.fetchall()

    cur.close()
    conn.close()

    features = []

    for row in rows:

        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [row[4], row[3]]
            },
            "properties": {
                "station_id": row[0],
                "station_name": row[1],
                "station_type": row[2],
                "latitude": row[3],
                "longitude": row[4]
            }
        })

    return {
        "type": "FeatureCollection",
        "features": features
    }