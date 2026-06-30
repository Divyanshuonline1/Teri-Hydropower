import sys
import os
import pandas as pd
import psycopg2
from psycopg2.extras import execute_values

sys.path.append(
    os.path.dirname(
        os.path.dirname(
            os.path.abspath(__file__)
        )
    )
)

from config.db_config import DB_CONFIG

def load():

    df = pd.read_csv(
        "data/processed/ecmwf_bhutan.csv"
    )

    conn = psycopg2.connect(**DB_CONFIG)

    cur = conn.cursor()

    cur.execute("TRUNCATE TABLE ecmwf_grid;")

    rows = []

    for _, row in df.iterrows():

        rows.append(
            (
                row["valid_time"],
                row["latitude"],
                row["longitude"],
                row["rainfall_mm"],
                row["temperature_c"]
            )
        )

    execute_values(
        cur,
        """
        INSERT INTO ecmwf_grid
        (
            valid_time,
            latitude,
            longitude,
            rainfall_mm,
            temperature_c,
            geom
        )
        VALUES %s
        """,
        [
            (
                r[0],
                r[1],
                r[2],
                r[3],
                r[4],
                f"SRID=4326;POINT({r[2]} {r[1]})"
            )
            for r in rows
        ],
        template="""
        (
            %s,
            %s,
            %s,
            %s,
            %s,
            ST_GeomFromEWKT(%s)
        )
        """
    )

    conn.commit()

    cur.close()
    conn.close()

    print("ECMWF Grid Loaded")

if __name__ == "__main__":
    load()