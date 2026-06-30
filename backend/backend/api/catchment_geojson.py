from fastapi import APIRouter
import psycopg2
from config.db_config import DB_CONFIG

router = APIRouter()

@router.get("/catchment_geojson")
def catchment_geojson():

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
    SELECT json_build_object(
        'type', 'FeatureCollection',
        'features', json_build_array(
            json_build_object(
                'type', 'Feature',
                'geometry',
                ST_AsGeoJSON(
                    ST_Transform(
                        ST_Union(geom),
                        4326
                    )
                )::json,
                'properties',
                json_build_object(
                    'name', 'Bhutan Catchment'
                )
            )
        )
    )
    FROM subbasins_geom;
    """)

    result = cur.fetchone()[0]

    cur.close()
    conn.close()

    return result