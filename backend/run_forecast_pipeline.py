import subprocess
import sys

scripts = [
    "scripts/download_ecmwf.py",
    "scripts/extract_grib.py",
    "scripts/load_ecmwf_grid.py",
    "scripts/calculate_subbasin_forecast.py"
]

for script in scripts:
    print(f"\nRunning {script}...")

    result = subprocess.run(
        [sys.executable, script],
        capture_output=True,
        text=True
    )

    print(result.stdout)

    if result.returncode != 0:
        print(result.stderr)
        print(f"Failed at {script}")
        break

print("\nPipeline completed.")