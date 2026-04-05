from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.predictors.prep_time import (
    predict_prep_time,
    predict_revenue_forecast,
    predict_customer_traffic,
    get_peak_hours
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class OrderData(BaseModel):
    order_size: int
    hour_of_day: int
    day_of_week: int
    menu_item_id: int
    kitchen_load: int

@app.get("/")
def root():
    return {"status": "AI Service running ✅"}

@app.post("/predict/prep-time")
def predict(order: OrderData):
    predicted_time = predict_prep_time(
        order.order_size,
        order.hour_of_day,
        order.day_of_week,
        order.menu_item_id,
        order.kitchen_load
    )
    return {"predicted_time": predicted_time}

@app.get("/predict/revenue-forecast")
def revenue_forecast():
    return {"forecast": predict_revenue_forecast(7)}

@app.get("/predict/customer-traffic")
def customer_traffic():
    return {"traffic": predict_customer_traffic()}

@app.get("/predict/peak-hours")
def peak_hours():
    return {"peak_hours": get_peak_hours()}