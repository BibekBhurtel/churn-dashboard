from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

BASE = Path(__file__).parent
model = joblib.load(BASE / "churn_model.joblib")
columns = joblib.load(BASE / "feature_columns.joblib")

# Same cleaning as the notebook
df = pd.read_csv(BASE / "data" / "WA_Fn-UseC_-Telco-Customer-Churn.csv")
df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce").fillna(0)
df["ChurnFlag"] = (df["Churn"] == "Yes").astype(int)

X = pd.get_dummies(df.drop(columns=["customerID", "Churn", "ChurnFlag"]), drop_first=True)
X = X.reindex(columns=columns, fill_value=0)

# Risk score for every customer
df["risk"] = model.predict_proba(X)[:, 1]

# Per-customer "why": scaled feature value x model coefficient
scaler, lr = model[0], model[-1]
contrib = pd.DataFrame(scaler.transform(X) * lr.coef_[0], columns=columns)

LABELS = {
    "tenure": "Short tenure",
    "InternetService_Fiber optic": "Fiber optic plan",
    "StreamingTV_Yes": "Streaming TV",
    "StreamingMovies_Yes": "Streaming movies",
    "MultipleLines_Yes": "Multiple phone lines",
    "PaperlessBilling_Yes": "Paperless billing",
    "PaymentMethod_Electronic check": "Pays by electronic check",
    "SeniorCitizen": "Senior citizen",
}
SKIP = {"MonthlyCharges", "TotalCharges"}  # overlap with tenure, misleading alone
HIGH_RISK = 0.8


def reasons_for(i):
    row = contrib.loc[i].drop(labels=list(SKIP), errors="ignore")
    top = row.sort_values(ascending=False).head(3)
    out = [LABELS.get(name, name.replace("_", ": ")) for name, v in top.items() if v > 0]
    if df.loc[i, "Contract"] == "Month-to-month":
        out.insert(0, "Month-to-month contract")
    return out[:3]


app = FastAPI(title="ChurnSight API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/summary")
def summary():
    high = df[df["risk"] >= HIGH_RISK]

    by_contract = df.groupby("Contract")["ChurnFlag"].mean().mul(100).round(1)

    tenure_groups = pd.cut(
        df["tenure"], [-1, 12, 24, 48, 72], labels=["0-12", "13-24", "25-48", "49-72"]
    )
    by_tenure = df.groupby(tenure_groups, observed=True)["ChurnFlag"].mean().mul(100).round(1)

    top = df.nlargest(10, "risk")
    at_risk = [
        {
            "id": row.customerID,
            "contract": row.Contract,
            "monthly": round(row.MonthlyCharges, 2),
            "tenure": int(row.tenure),
            "risk": round(row.risk * 100),
            "reasons": reasons_for(i),
        }
        for i, row in top.iterrows()
    ]

    return {
        "kpis": {
            "customers": len(df),
            "churnRate": round(df["ChurnFlag"].mean() * 100, 1),
            "revenueAtRisk": round(high["MonthlyCharges"].sum()),
            "highRisk": len(high),
        },
        "churnByContract": [{"contract": k, "rate": v} for k, v in by_contract.items()],
        "churnByTenure": [{"group": str(k), "rate": v} for k, v in by_tenure.items()],
        "atRisk": at_risk,
    }