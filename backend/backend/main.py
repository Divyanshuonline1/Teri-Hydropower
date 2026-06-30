from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api.subbasin_forecast import router as forecast_router
from backend.api.subbasins_geojson import router as geojson_router

from backend.api.rivers_geojson import router as rivers_router
from backend.api.reaches_geojson import router as reaches_router
from backend.api.junctions_geojson import router as junctions_router
from backend.api.stations_geojson import router as stations_router
from backend.api.dam_geojson import router as dam_router
from backend.api.stream_order_geojson import router as stream_router
from backend.api.catchment_geojson import router as catchment_router
from backend.api.discharge_gauges import router as discharge_gauges_router
from backend.api.available_stations import router as available_stations_router
from backend.api.observations import router as observations_router
from backend.api.subbasin_locations import router as subbasin_locations_router
from backend.api.realtime_data import router as realtime_router
from backend.api.inflow_forecast import router as inflow_forecast_router
from backend.api.discharge_analytics import router as discharge_router
# Create app FIRST
app = FastAPI(
    title="Hydro Forecast API"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers AFTER app is created
app.include_router(forecast_router)
app.include_router(geojson_router)

app.include_router(rivers_router)
app.include_router(reaches_router)
app.include_router(junctions_router)
app.include_router(stations_router)
app.include_router(dam_router)
app.include_router(stream_router)
app.include_router(catchment_router)
app.include_router(discharge_gauges_router)
app.include_router(available_stations_router)
app.include_router(observations_router)
app.include_router(subbasin_locations_router)
app.include_router(realtime_router)
app.include_router(inflow_forecast_router)
app.include_router(discharge_router)


@app.get("/")
def home():
    return {
        "message": "Hydro Forecast API Running"
    }