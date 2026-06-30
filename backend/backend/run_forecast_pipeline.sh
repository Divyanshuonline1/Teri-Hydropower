#!/bin/bash

cd /var/www/html/teri-hydropower.indevconsultancy.in/backend

source venv/bin/activate

echo "===== START $(date) =====" >> forecast_pipeline.log

python scripts/download_ecmwf.py >> forecast_pipeline.log 2>&1

if [ $? -ne 0 ]; then
    echo "DOWNLOAD FAILED - STOPPING PIPELINE" >> forecast_pipeline.log
    exit 1
fi

python scripts/extract_grib.py >> forecast_pipeline.log 2>&1

if [ $? -ne 0 ]; then
    echo "GRIB EXTRACTION FAILED" >> forecast_pipeline.log
    exit 1
fi

python scripts/load_ecmwf_grid.py >> forecast_pipeline.log 2>&1

if [ $? -ne 0 ]; then
    echo "GRID LOAD FAILED" >> forecast_pipeline.log
    exit 1
fi

python scripts/calculate_subbasin_forecast.py >> forecast_pipeline.log 2>&1

if [ $? -ne 0 ]; then
    echo "FORECAST GENERATION FAILED" >> forecast_pipeline.log
    exit 1
fi

echo "===== END $(date) =====" >> forecast_pipeline.log