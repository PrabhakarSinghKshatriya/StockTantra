from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
import numpy as np
from sklearn.ensemble import RandomForestRegressor

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/predict/{symbol}")
def predict(symbol: str):
    df = yf.download(symbol, period="6mo", interval="1d", auto_adjust=True)
    df = df.dropna()

    # Indicators
    df["SMA50"] = df["Close"].rolling(50).mean()
    df["Returns"] = df["Close"].pct_change()
    df = df.dropna()

    # Features (force NumPy)
    X = df[["Close", "Volume", "SMA50", "Returns"]].values

    # Target (force 1D)
    y = df["Close"].shift(-1).dropna().values.ravel()
    X = X[:-1]

    # Train
    model = RandomForestRegressor(
        n_estimators=200,
        random_state=42
    )
    model.fit(X, y)

    # Predict
    prediction = model.predict(X[-1].reshape(1, -1))[0]

    # ✅ CRITICAL FIX
    current_price = float(df["Close"].iloc[-1, 0])

    return {
        "symbol": symbol.upper(),
        "current_price": round(current_price, 2),
        "predicted_price": round(float(prediction), 2),
        "historical": df["Close"].iloc[-60:, 0].tolist()
    }