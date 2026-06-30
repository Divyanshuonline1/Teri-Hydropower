from fastapi import APIRouter
import psycopg2

from config.db_config import DB_CONFIG

router = APIRouter()


@router.get("/subbasins-locations")
def get_subbasins_locations():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT
            id,
            name,
            area,
            perimeter,
            ST_Y(
                ST_Centroid(
                    ST_Transform(geom, 4326)
                )
            ) AS latitude,
            ST_X(
                ST_Centroid(
                    ST_Transform(geom, 4326)
                )
            ) AS longitude
        FROM subbasins_geom
        ORDER BY id
    """)

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return [
        {
            "subbasin_id": r[0],
            "subbasin_name": r[1],
            "area": float(r[2]) if r[2] is not None else 0,
            "perimeter": float(r[3]) if r[3] is not None else 0,
            "latitude": float(r[4]),
            "longitude": float(r[5])
        }
        for r in rows
    ]