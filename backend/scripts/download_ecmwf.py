from datetime import datetime, UTC, timedelta
from ecmwf.opendata import Client
import os
import sys

# Project Root
BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

target_file = os.path.join(
    BASE_DIR,
    "data",
    "raw",
    "ecmwf_forecast.grib2"
)

os.makedirs(
    os.path.dirname(target_file),
    exist_ok=True
)

print("=" * 60)
print("Downloading ECMWF Forecast")
print("=" * 60)

client = Client(source="ecmwf")



forecast_date = (
    datetime.now(UTC) - timedelta(days=1)
).strftime("%Y%m%d")
print("Forecast Date:", forecast_date)

try:

    client.retrieve(
        date=forecast_date,
        time=0,
        stream="oper",
        type="fc",

        # 7 Days Forecast (0 to 168 Hours)
        step=list(range(0, 169, 6)),

        param=[
            "tp",
            "2t"
        ],

        target=target_file
    )

    print("=" * 60)
    print("ECMWF Download Complete")
    print("Saved To:", target_file)
    print("=" * 60)

except Exception as e:

    print("=" * 60)
    print("DOWNLOAD FAILED")
    print(str(e))
    print("=" * 60)

    sys.exit(1)