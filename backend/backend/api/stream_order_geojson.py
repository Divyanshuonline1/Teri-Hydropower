from fastapi import APIRouter
import psycopg2
from config.db_config import DB_CONFIG

router = APIRouter()

@router.get("/stream_order_geojson")
def stream_order_geojson():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
    SELECT json_build_object(
        'type','FeatureCollection',
        'features', json_agg(
            json_build_object(
                'type','Feature',
                'geometry',
                ST_AsGeoJSON(
                    ST_Transform(geom,4326)
                )::json,
                'properties',
                json_build_object()
            )
        )
    )
    FROM stream_order_geom;
    """)

    data = cur.fetchone()[0]

    cur.close()
    conn.close()

    return data