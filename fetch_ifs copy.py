import os
import datetime
from ecmwf.opendata import Client
import xarray as xr
import pandas as pd


def convert_grib_to_csv(grib_file):
    """
    Convert ECMWF GRIB2 file to CSV
    """

    try:
        print(f"\nConverting {grib_file}")

        ds = xr.open_dataset(
            grib_file,
            engine="cfgrib"
        )

        print("Variables found:")
        print(list(ds.variables))

        df = ds.to_dataframe().reset_index()

        # Temperature Kelvin -> Celsius
        if "t2m" in df.columns:
            df["temperature_c"] = df["t2m"] - 273.15

        # Rainfall meters -> mm
        if "tp" in df.columns:
            df["rainfall_mm"] = df["tp"] * 1000

        csv_file = grib_file.replace(".grib2", ".csv")

        df.to_csv(csv_file, index=False)

        print(f"CSV saved: {csv_file}")

    except Exception as e:
        print(f"CSV conversion failed: {e}")


def fetch_ifs_forecast():

    client = Client(source="ecmwf")

    # Current UTC time
    now = datetime.datetime.utcnow()

    # ECMWF Open Data delay
    delayed = now - datetime.timedelta(hours=8)

    # Latest available run
    current = delayed.replace(
        hour=12 if delayed.hour >= 12 else 0,
        minute=0,
        second=0,
        microsecond=0
    )

    # Forecast steps (3-hourly)
    steps = [3, 6, 9, 12, 15, 18, 21, 24]

    os.makedirs("data", exist_ok=True)

    date_str = current.strftime("%Y%m%d")
    time_str = current.strftime("%H")

    print(f"\nUsing ECMWF Run: {date_str} {time_str}Z")

    for step in steps:

        filename = f"data/ifs_{date_str}_{time_str}z_f{step:03d}.grib2"

        try:

            if os.path.exists(filename):

                print(f"\nGRIB already exists: {filename}")

                csv_file = filename.replace(".grib2", ".csv")

                if not os.path.exists(csv_file):
                    convert_grib_to_csv(filename)

                continue

            print(f"\nDownloading step {step}")

            client.retrieve(
                date=date_str,
                time=int(time_str),
                step=step,
                stream="oper",
                type="fc",
                levtype="sfc",
                param=["2t", "tp"],
                target=filename
            )

            print(f"Downloaded: {filename}")

            convert_grib_to_csv(filename)

        except Exception as e:

            print(f"Failed step {step}: {e}")

            if step == 3:
                print("Run not available yet.")
                break


if __name__ == "__main__":
    fetch_ifs_forecast()