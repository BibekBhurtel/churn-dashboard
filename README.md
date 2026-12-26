# ChurnSight: Customer Churn Analytics Dashboard

An end-to-end data science project: a machine learning model predicts which telecom customers are likely to leave, a FastAPI backend serves the results, and a React dashboard presents them.

![ChurnSight dashboard](docs/dashboard.png)

## What it does

- Scores all 7,043 customers with a churn risk score
- Shows churn rate by contract type and by customer tenure
- Lists the customers most at risk, with the reasons behind each score
- Estimates monthly revenue at risk from high-risk customers

## Key findings

- **26.5%** of customers churned (1,869 of 7,043)
- Month-to-month customers churn at **42.7%**, versus 2.8% on two-year contracts
- Customers in their first 12 months churn at **47%**, falling to under 10% after four years
- Fiber optic customers carry higher churn risk than other internet plans

## The model

Churners are only about a quarter of the data, so plain accuracy is misleading: a model that predicts "no churn" for everyone is already about 73% accurate. I judged models on precision, recall and F1 for the churn class instead.

| Model | Precision | Recall | F1 |
|---|---|---|---|
| Logistic regression | 0.66 | 0.57 | 0.61 |
| Random forest | 0.64 | 0.51 | 0.57 |
| **Logistic regression (class-balanced)** | 0.51 | **0.79** | **0.62** |

I chose the class-balanced logistic regression. It catches about 4 in 5 real churners, at the cost of more false alarms, which is usually the right trade for a retention team. Its coefficients also explain *why* each customer is risky, which feeds the "Main reasons" column.

**Limitations:** the risk score is a ranking from a class-weighted model, not a calibrated probability. The dashboard scores the same customers the model was trained on, so it demonstrates the pipeline rather than live predictions on new customers.

## Tech stack

- **ML:** Python, pandas, scikit-learn (logistic regression, random forest), joblib
- **API:** FastAPI, uvicorn
- **Front end:** React, Vite, Recharts

## Run it locally

You need Python 3 and Node.js.

**1. API**
```bash
cd api
python3 -m venv .venv
source .venv/bin/activate
pip install pandas scikit-learn matplotlib jupyter fastapi "uvicorn[standard]" joblib
uvicorn main:app --reload
```

**2. Dashboard** (in a second terminal)
```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Project structure

```
api/
  01_churn_model.ipynb   data cleaning, model comparison, training
  main.py                FastAPI app that scores customers
  data/                  IBM Telco Customer Churn dataset
src/
  App.jsx                dashboard UI
```

## Data

[Telco Customer Churn](https://www.kaggle.com/datasets/blastchar/telco-customer-churn) sample dataset (IBM), via Kaggle.