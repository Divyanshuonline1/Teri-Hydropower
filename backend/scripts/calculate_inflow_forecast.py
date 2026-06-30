import os
import sys
from collections import defaultdict

import psycopg2
from psycopg2.extras import RealDictCursor

# ==========================================================
# Add Project Root
# ==========================================================

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(BASE_DIR)

# ==========================================================
# Database Config
# ==========================================================

from config.db_config import DB_CONFIG

# ==========================================================
# Configuration
# ==========================================================

RUNOFF_COEFFICIENT = 0.60

INTERVAL_HOURS = 6

INTERVAL_SECONDS = INTERVAL_HOURS * 3600

# ==========================================================
# Database Connection
# ==========================================================

conn = psycopg2.connect(**DB_CONFIG)

cur = conn.cursor(cursor_factory=RealDictCursor)

print("=" * 70)
print("RESERVOIR INFLOW FORECAST")
print("=" * 70)

# ==========================================================
# Get Latest Forecast Run
# ==========================================================

cur.execute("""

SELECT MAX(forecast_run_time) AS latest_run

FROM latest_subbasin_forecast

""")

latest_run = cur.fetchone()["latest_run"]

print(f"Latest Forecast Run : {latest_run}")


# ==========================================================
# Fetch Forecast Data
# ==========================================================

query = """

SELECT

    f.forecast_run_time,

    f.valid_time,

    f.subbasin_name,

    f.rainfall_mm,

    s.area_sqkm

FROM latest_subbasin_forecast f

JOIN subbasins s
ON s.subbasin_name = f.subbasin_name

WHERE f.forecast_run_time = %s

AND f.valid_time >= CURRENT_DATE

AND f.valid_time < CURRENT_DATE + INTERVAL '7 days'

ORDER BY

    f.valid_time,

    f.subbasin_name

"""

cur.execute(query, (latest_run,))

rows = cur.fetchall()

print(f"Forecast Records : {len(rows)}")

# ==========================================================
# Dictionaries
# ==========================================================

total_inflow = defaultdict(float)

total_rainfall = defaultdict(float)

# ==========================================================
# Calculate Reservoir Inflow
# ==========================================================

print("\nCalculating Inflow Forecast...\n")

for row in rows:

    forecast_run_time = row["forecast_run_time"]

    valid_time = row["valid_time"]

    subbasin = row["subbasin_name"]

    rainfall_mm = float(row["rainfall_mm"] or 0)

    area_sqkm = float(row["area_sqkm"])

    # ---------------------------------------------
    # Skip if rainfall is zero
    # ---------------------------------------------

    if rainfall_mm <= 0:
        continue

    # ---------------------------------------------
    # Convert rainfall from mm to m
    # ---------------------------------------------

    rainfall_m = rainfall_mm / 1000.0

    # ---------------------------------------------
    # Convert area from km2 to m2
    # ---------------------------------------------

    area_m2 = area_sqkm * 1_000_000

    # ---------------------------------------------
    # Rainfall Volume (m3)
    # ---------------------------------------------

    rainfall_volume = rainfall_m * area_m2

    # ---------------------------------------------
    # Runoff Volume (m3)
    # ---------------------------------------------

    runoff_volume = rainfall_volume * RUNOFF_COEFFICIENT

    # ---------------------------------------------
    # Inflow (Cumec)
    # ---------------------------------------------

    inflow_cumec = runoff_volume / INTERVAL_SECONDS

    # ---------------------------------------------
    # Store totals
    # ---------------------------------------------

    total_inflow[valid_time] += inflow_cumec

    total_rainfall[valid_time] += rainfall_mm

    # ---------------------------------------------
    # Console Output
    # ---------------------------------------------

    print(
    f"{subbasin:<8}"
    f" Rain={rainfall_mm:>7.2f} mm"
    f" Area={area_sqkm:>8.2f} km2"
    f" Inflow={inflow_cumec:>10.2f} cumec"
)

print("\n")
print("=" * 70)
print("Subbasin calculations completed.")
print("=" * 70)


# ==========================================================
# Save Forecast to Database
# ==========================================================

print("\nSaving Forecast...\n")

insert_query = """
INSERT INTO reservoir_inflow_forecast
(

    forecast_run_time,

    valid_time,

    total_rainfall_mm,

    total_inflow_cumec

)

VALUES
(

    %s,

    %s,

    %s,

    %s

)
"""

saved_records = 0

for valid_time in sorted(total_inflow.keys()):

    cur.execute("""
        SELECT 1
        FROM reservoir_inflow_forecast
        WHERE forecast_run_time=%s
        AND valid_time=%s
    """, (latest_run, valid_time))

    exists = cur.fetchone()

    if exists:
        continue

    cur.execute(

        insert_query,

        (

            latest_run,

            valid_time,

            round(total_rainfall[valid_time], 2),

            round(total_inflow[valid_time], 3)

        )

    )

    saved_records += 1

conn.commit()

# ==========================================================
# Display Final Forecast
# ==========================================================

print("\n")
print("=" * 80)
print("RESERVOIR INFLOW FORECAST")
print("=" * 80)

for valid_time in sorted(total_inflow.keys()):

    print(
        f"{valid_time}"
        f" | Rainfall = {total_rainfall[valid_time]:8.2f} mm"
        f" | Inflow = {total_inflow[valid_time]:10.2f} Cumec"
    )

print("=" * 80)
print(f"Forecast Run      : {latest_run}")
print(f"Forecast Records  : {saved_records}")
print("Forecast Saved Successfully")
print("=" * 80)

# ==========================================================
# Close Connection
# ==========================================================

cur.close()
conn.close()

print("\nDatabase Connection Closed.")