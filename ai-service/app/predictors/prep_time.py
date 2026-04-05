import numpy as np
from sklearn.ensemble import RandomForestRegressor

# ── Prep time model ──────────────────────────────────────────
def train_prep_model():
    np.random.seed(42)
    n = 500
    order_size   = np.random.randint(1, 10, n)
    hour_of_day  = np.random.randint(0, 24, n)
    day_of_week  = np.random.randint(0, 7, n)
    menu_item_id = np.random.randint(1, 20, n)
    kitchen_load = np.random.randint(0, 20, n)
    prep_time = (
        order_size * 2 +
        kitchen_load * 0.5 +
        np.where((hour_of_day >= 12) & (hour_of_day <= 14), 5, 0) +
        np.random.randint(2, 8, n)
    )
    X = np.column_stack([order_size, hour_of_day, day_of_week, menu_item_id, kitchen_load])
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, prep_time)
    return model

# ── Revenue forecast model ───────────────────────────────────
def train_revenue_model():
    np.random.seed(99)
    n = 365
    day_of_week  = np.arange(n) % 7
    day_of_year  = np.arange(n)
    is_weekend   = (day_of_week >= 5).astype(int)
    revenue = (
        800 +
        is_weekend * 400 +
        np.sin(day_of_year / 30) * 150 +
        np.random.normal(0, 80, n)
    )
    X = np.column_stack([day_of_week, is_weekend, day_of_year])
    model = RandomForestRegressor(n_estimators=100, random_state=99)
    model.fit(X, revenue)
    return model

# ── Customer traffic model ───────────────────────────────────
def train_traffic_model():
    np.random.seed(77)
    n = 500
    hour_of_day = np.random.randint(0, 24, n)
    day_of_week = np.random.randint(0, 7, n)
    is_weekend  = (day_of_week >= 5).astype(int)
    traffic = (
        np.where((hour_of_day >= 12) & (hour_of_day <= 14), 25, 5) +
        np.where((hour_of_day >= 18) & (hour_of_day <= 20), 20, 0) +
        is_weekend * 10 +
        np.random.randint(0, 5, n)
    )
    X = np.column_stack([hour_of_day, day_of_week, is_weekend])
    model = RandomForestRegressor(n_estimators=100, random_state=77)
    model.fit(X, traffic)
    return model

# Train all models on startup
prep_model    = train_prep_model()
revenue_model = train_revenue_model()
traffic_model = train_traffic_model()

def predict_prep_time(order_size, hour_of_day, day_of_week, menu_item_id, kitchen_load):
    X = np.array([[order_size, hour_of_day, day_of_week, menu_item_id, kitchen_load]])
    return round(float(prep_model.predict(X)[0]), 1)

def predict_revenue_forecast(days=7):
    from datetime import datetime, timedelta
    forecasts = []
    today = datetime.now()
    for i in range(1, days + 1):
        future = today + timedelta(days=i)
        dow    = future.weekday()
        doy    = future.timetuple().tm_yday
        is_weekend = 1 if dow >= 5 else 0
        X = np.array([[dow, is_weekend, doy]])
        predicted = round(float(revenue_model.predict(X)[0]), 2)
        forecasts.append({
            'date': future.strftime('%Y-%m-%d'),
            'day': future.strftime('%a'),
            'predicted_revenue': max(0, predicted)
        })
    return forecasts

def predict_customer_traffic():
    forecasts = []
    for hour in range(8, 23):
        from datetime import datetime
        dow = datetime.now().weekday()
        is_weekend = 1 if dow >= 5 else 0
        X = np.array([[hour, dow, is_weekend]])
        predicted = round(float(traffic_model.predict(X)[0]))
        forecasts.append({
            'hour': f'{hour:02d}:00',
            'predicted_customers': max(0, predicted)
        })
    return forecasts

def get_peak_hours():
    traffic = predict_customer_traffic()
    sorted_hours = sorted(traffic, key=lambda x: x['predicted_customers'], reverse=True)
    return sorted_hours[:3]