import xarray as xr
import pandas as pd

def extract():

    print("Opening GRIB...")

    ds = xr.open_dataset(
        "data/raw/ecmwf_forecast.grib2",
        engine="cfgrib"
    )

    df = ds.to_dataframe().reset_index()

    print("Total Rows:", len(df))
    print("Forecast Start:", df["valid_time"].min())
    print("Forecast End  :", df["valid_time"].max())

    # Bhutan Bounding Box
    df = df[
        (df["latitude"] >= 26.0) &
        (df["latitude"] <= 29.5) &
        (df["longitude"] >= 88.0) &
        (df["longitude"] <= 91.5)
    ]

    print("Bhutan Rows:", len(df))

    # ============================================
    # Temperature (Kelvin → Celsius)
    # ============================================

    df["temperature_c"] = df["t2m"] - 273.15

    # ============================================
    # ECMWF TP (cumulative metres)
    # Convert to interval rainfall in mm
    # ============================================

    df["tp_mm"] = df["tp"] * 1000

    df = df.sort_values(
        [
            "latitude",
            "longitude",
            "valid_time"
        ]
    )

    df["rainfall_mm"] = (
        df.groupby(
            [
                "latitude",
                "longitude"
            ]
        )["tp_mm"]
        .diff()
        .fillna(df["tp_mm"])
    )

    # Remove negative rainfall caused by model resets
    df["rainfall_mm"] = df["rainfall_mm"].clip(lower=0)

    # ============================================
    # Final Output
    # ============================================

    df = df[
        [
            "valid_time",
            "latitude",
            "longitude",
            "rainfall_mm",
            "temperature_c"
        ]
    ]

    print("\nRainfall Statistics")
    print(df["rainfall_mm"].describe())

    df.to_csv(
        "data/processed/ecmwf_bhutan.csv",
        index=False
    )

    print("Bhutan CSV Saved")
    print("Output Rows:", len(df))

if __name__ == "__main__":
    extract()