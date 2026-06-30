import sys
import os
import psycopg2
from datetime import datetime, UTC

sys.path.append(
    os.path.dirname(
        os.path.dirname(
            os.path.abspath(__file__)
        )
    )
)

from config.db_config import DB_CONFIG

conn = psycopg2.connect(**DB_CONFIG)
cur = conn.cursor()

forecast_run_time = datetime.now(UTC)

# ============================================
# Get actual forecast period from ECMWF table
# ============================================

cur.execute("""
SELECT
    MIN(valid_time),
    MAX(valid_time)
FROM ecmwf_grid
""")

start_time, end_time = cur.fetchone()

print("=" * 60)
print("Generating Forecast")
print("Run Time :", forecast_run_time)
print("Grid Start:", start_time)
print("Grid End  :", end_time)
print("=" * 60)

# ============================================
# Remove previous forecast
# ============================================

cur.execute("""
TRUNCATE TABLE subbasin_forecast
""")

conn.commit()

# ============================================
# Generate forecast
# ============================================

cur.execute("""
INSERT INTO subbasin_forecast
(
    subbasin_name,
    valid_time,
    rainfall_mm,
    temperature_c,
    forecast_run_time,
    created_at
)

SELECT
    s.name,
    e.valid_time,
    ROUND(AVG(e.rainfall_mm)::numeric, 2),
    ROUND(AVG(e.temperature_c)::numeric, 2),
    %s,
    NOW()

FROM subbasin_centroids s

JOIN ecmwf_grid e

ON ST_DWithin(
       s.geom,
       ST_Transform(e.geom, 32646),
       50000
   )

GROUP BY
    s.name,
    e.valid_time

ORDER BY
    s.name,
    e.valid_time
""",
(
    forecast_run_time,
))

conn.commit()

# ============================================
# Statistics
# ============================================

cur.execute("""
SELECT COUNT(*)
FROM subbasin_forecast
WHERE forecast_run_time = %s
""", (forecast_run_time,))

records = cur.fetchone()[0]

cur.execute("""
SELECT COUNT(DISTINCT subbasin_name)
FROM subbasin_forecast
WHERE forecast_run_time = %s
""", (forecast_run_time,))

basins = cur.fetchone()[0]

print("=" * 60)
print("Forecast Generated Successfully")
print("=" * 60)
print("Run Time :", forecast_run_time)
print("Records  :", records)
print("Basins   :", basins)
print("=" * 60)

# Sample rows
cur.execute("""
SELECT
    subbasin_name,
    valid_time,
    rainfall_mm,
    temperature_c
FROM subbasin_forecast
LIMIT 5
""")

print("\nSample Forecast Rows:")

for row in cur.fetchall():
    print(row)

cur.close()
conn.close()