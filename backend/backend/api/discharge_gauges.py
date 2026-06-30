from fastapi import APIRouter
import psycopg2
from config.db_config import DB_CONFIG

router = APIRouter()

@router.get("/discharge_gauges_geojson")
def discharge_gauges_geojson():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
    SELECT json_build_object(
        'type', 'FeatureCollection',
        'features', COALESCE(
            json_agg(
                json_build_object(
                    'type', 'Feature',
                    'geometry',
                    ST_AsGeoJSON(
                        ST_Transform(geom,4326)
                    )::json,
                    'properties',
                    json_build_object(
                        'id', id,
                        'name', name,
                        'lat', lat,
                        'long', long,
                'station_type', station_type
                
                    )
                )
            ),
            '[]'::json
        )
    )
    FROM discharge_gauges;
    """)

    result = cur.fetchone()[0]

    cur.close()
    conn.close()

    return result