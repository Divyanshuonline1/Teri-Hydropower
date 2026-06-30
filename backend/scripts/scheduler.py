import subprocess
import schedule
import time
from datetime import datetime

def run_pipeline():

    print("\n" + "=" * 60)
    print("Forecast Pipeline Started:", datetime.now())
    print("=" * 60)

    scripts = [
        "download_ecmwf.py",
        "extract_grib.py",
        "load_ecmwf_grid.py",
        "calculate_subbasin_forecast.py"
    ]

    for script in scripts:

        print(f"\nRunning {script}")

        result = subprocess.run(
            ["python", script]
        )

        if result.returncode != 0:
            print(f"ERROR: {script} failed")
            return

    print("\nForecast Updated Successfully")


# Run once every day at 05:00 AM
schedule.every().day.at("05:00").do(run_pipeline)

print("Scheduler Started...")

while True:
    schedule.run_pending()
    time.sleep(60)