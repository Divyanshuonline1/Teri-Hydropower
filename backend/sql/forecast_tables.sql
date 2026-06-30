CREATE TABLE IF NOT EXISTS ecmwf_grid (
    id BIGSERIAL PRIMARY KEY,
    valid_time TIMESTAMP,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    rainfall_mm DOUBLE PRECISION,
    temperature_c DOUBLE PRECISION,
    geom geometry(Point,4326)
);

CREATE TABLE IF NOT EXISTS subbasin_forecast (
    id BIGSERIAL PRIMARY KEY,
    subbasin_name VARCHAR(50),
    valid_time TIMESTAMP,
    rainfall_mm DOUBLE PRECISION,
    temperature_c DOUBLE PRECISION,
    created_at TIMESTAMP DEFAULT NOW()
);