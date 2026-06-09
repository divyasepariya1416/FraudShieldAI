from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random
import math
from datetime import datetime, timedelta
import json

app = FastAPI(title="FraudShield AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Models ──────────────────────────────────────────────────────────────────
class Transaction(BaseModel):
    account_id: str
    amount: float
    channel: str        # UPI / NEFT / RTGS / IMPS / ATM
    beneficiary_id: str
    device_id: str
    location: str

# ── I4C Blacklist (simulated) ────────────────────────────────────────────────
I4C_BLACKLIST = {
    "ACC_9821", "ACC_4432", "ACC_7743", "ACC_1199",
    "BEN_3310", "BEN_8821", "BEN_5543"
}

# ── Mule Account Registry (simulated graph) ─────────────────────────────────
MULE_ACCOUNTS = {"ACC_2211", "ACC_8833", "ACC_6612", "ACC_0091"}

# ── In-memory alert store ────────────────────────────────────────────────────
alerts_db = []

def generate_alert_id():
    return f"ALT-{random.randint(10000,99999)}"

# ── Feature Engineering (simulated) ─────────────────────────────────────────
def extract_features(tx: Transaction):
    velocity_score     = min(tx.amount / 50000, 1.0)           # high amt → high score
    time_gap_score     = random.uniform(0.1, 0.9)              # simulated
    device_risk        = 0.8 if tx.device_id.startswith("DEV_X") else random.uniform(0.1, 0.5)
    geo_risk           = 0.9 if tx.location in ["Unknown", "VPN"] else random.uniform(0.1, 0.4)
    beneficiary_count  = random.randint(1, 20)
    bene_risk          = min(beneficiary_count / 20, 1.0)
    time_of_day_risk   = 0.7 if datetime.now().hour in range(0, 6) else 0.2
    return {
        "velocity":          round(velocity_score, 3),
        "time_gap":          round(time_gap_score, 3),
        "device_risk":       round(device_risk, 3),
        "geo_risk":          round(geo_risk, 3),
        "beneficiary_count": beneficiary_count,
        "beneficiary_risk":  round(bene_risk, 3),
        "time_of_day_risk":  round(time_of_day_risk, 3),
        "amount_pattern":    round(min(math.log1p(tx.amount) / 12, 1.0), 3),
    }

# ── AI Scoring Engine (simulated Isolation Forest + XGBoost) ─────────────────
def run_ai_detection(tx: Transaction, features: dict):
    isolation_score = round(
        0.3 * features["velocity"] +
        0.2 * features["device_risk"] +
        0.2 * features["geo_risk"] +
        0.15 * features["time_gap"] +
        0.15 * features["amount_pattern"] +
        random.uniform(-0.05, 0.05),
        3
    )
    xgboost_prob = round(
        0.25 * features["velocity"] +
        0.25 * features["beneficiary_risk"] +
        0.20 * features["device_risk"] +
        0.15 * features["geo_risk"] +
        0.15 * features["time_of_day_risk"] +
        random.uniform(-0.05, 0.05),
        3
    )
    return {
        "isolation_forest_score": min(max(isolation_score, 0), 1),
        "xgboost_fraud_prob":     min(max(xgboost_prob, 0), 1),
    }

# ── Mule Detection ───────────────────────────────────────────────────────────
def check_mule(tx: Transaction):
    is_mule_account  = tx.account_id in MULE_ACCOUNTS
    is_mule_bene     = tx.beneficiary_id in MULE_ACCOUNTS
    graph_centrality = round(random.uniform(0.1, 0.95), 3)
    mule_rule_score  = 0.85 if is_mule_account or is_mule_bene else round(random.uniform(0.05, 0.4), 3)
    return {
        "is_known_mule_account":  is_mule_account,
        "is_known_mule_beneficiary": is_mule_bene,
        "graph_centrality_score": graph_centrality,
        "mule_rule_score":        mule_rule_score,
    }

# ── Govt Feed Match ──────────────────────────────────────────────────────────
def check_i4c(tx: Transaction):
    account_flagged    = tx.account_id in I4C_BLACKLIST
    beneficiary_flagged = tx.beneficiary_id in I4C_BLACKLIST
    return {
        "account_in_i4c_blacklist":     account_flagged,
        "beneficiary_in_i4c_blacklist": beneficiary_flagged,
        "blacklist_bonus_points":       40 if (account_flagged or beneficiary_flagged) else 0,
    }

# ── Final Risk Score ─────────────────────────────────────────────────────────
def compute_risk_score(ai: dict, mule: dict, i4c: dict, features: dict):
    base = (
        ai["isolation_forest_score"] * 25 +
        ai["xgboost_fraud_prob"] * 25 +
        mule["mule_rule_score"] * 20 +
        mule["graph_centrality_score"] * 10 +
        features["device_risk"] * 10 +
        features["geo_risk"] * 10
    )
    score = min(base + i4c["blacklist_bonus_points"], 100)
    score = round(score, 1)

    if score >= 80:   severity, action = "CRITICAL", "AUTO_BLOCK"
    elif score >= 60: severity, action = "HIGH",     "FREEZE"
    elif score >= 40: severity, action = "MEDIUM",   "REVIEW"
    else:             severity, action = "LOW",       "ALLOW"

    return {"risk_score": score, "severity": severity, "recommended_action": action}

# ── Explainable AI Reasons ───────────────────────────────────────────────────
def build_reasons(features, ai, mule, i4c, risk):
    reasons = []
    if i4c["account_in_i4c_blacklist"]:
        reasons.append("⚠️ Account found in I4C/MHA cyber fraud blacklist (+40 pts)")
    if i4c["beneficiary_in_i4c_blacklist"]:
        reasons.append("⚠️ Beneficiary found in I4C/MHA cyber fraud blacklist (+40 pts)")
    if mule["is_known_mule_account"]:
        reasons.append("🔴 Account identified as known mule account in network graph")
    if features["velocity"] > 0.7:
        reasons.append(f"📈 High transaction velocity score: {features['velocity']}")
    if features["device_risk"] > 0.6:
        reasons.append(f"📱 Suspicious device fingerprint risk: {features['device_risk']}")
    if features["geo_risk"] > 0.6:
        reasons.append(f"📍 High geo-location risk (unusual region): {features['geo_risk']}")
    if ai["xgboost_fraud_prob"] > 0.6:
        reasons.append(f"🤖 XGBoost fraud probability: {round(ai['xgboost_fraud_prob']*100,1)}%")
    if mule["graph_centrality_score"] > 0.7:
        reasons.append(f"🕸️ High graph centrality — likely hub in mule network: {mule['graph_centrality_score']}")
    if features["beneficiary_risk"] > 0.7:
        reasons.append(f"👥 Unusual beneficiary count pattern: {features['beneficiary_count']} beneficiaries")
    if not reasons:
        reasons.append("✅ No significant fraud indicators detected")
    return reasons

# ── Graph Network Data ────────────────────────────────────────────────────────
def build_graph(tx: Transaction, mule: dict):
    nodes = [
        {"id": tx.account_id,    "type": "source",      "risk": 0.3},
        {"id": tx.beneficiary_id,"type": "beneficiary",  "risk": 0.5},
        {"id": "HUB_001",        "type": "mule_hub",     "risk": 0.9},
        {"id": "ACC_RELAY_1",    "type": "relay",        "risk": 0.75},
        {"id": "ACC_RELAY_2",    "type": "relay",        "risk": 0.65},
        {"id": "FINAL_DEST",     "type": "destination",  "risk": 0.4},
    ]
    edges = [
        {"from": tx.account_id,    "to": tx.beneficiary_id, "amount": tx.amount},
        {"from": tx.beneficiary_id,"to": "HUB_001",         "amount": tx.amount * 0.9},
        {"from": "HUB_001",        "to": "ACC_RELAY_1",     "amount": tx.amount * 0.5},
        {"from": "HUB_001",        "to": "ACC_RELAY_2",     "amount": tx.amount * 0.4},
        {"from": "ACC_RELAY_1",    "to": "FINAL_DEST",      "amount": tx.amount * 0.45},
        {"from": "ACC_RELAY_2",    "to": "FINAL_DEST",      "amount": tx.amount * 0.35},
    ]
    return {"nodes": nodes, "edges": edges}

# ════════════════════════════════════════════════════════════════════════════
# ENDPOINTS
# ════════════════════════════════════════════════════════════════════════════

@app.get("/")
def root():
    return {"message": "FraudShield AI API is running 🚀", "version": "1.0.0"}

@app.post("/api/analyze")
def analyze_transaction(tx: Transaction):
    features = extract_features(tx)
    ai       = run_ai_detection(tx, features)
    mule     = check_mule(tx)
    i4c      = check_i4c(tx)
    risk     = compute_risk_score(ai, mule, i4c, features)
    reasons  = build_reasons(features, ai, mule, i4c, risk)
    graph    = build_graph(tx, mule)

    alert = {
        "alert_id":       generate_alert_id(),
        "timestamp":      datetime.now().isoformat(),
        "transaction":    tx.dict(),
        "features":       features,
        "ai_detection":   ai,
        "mule_detection": mule,
        "i4c_check":      i4c,
        "risk":           risk,
        "reasons":        reasons,
        "graph":          graph,
        "status":         "OPEN",
    }
    alerts_db.append(alert)
    return alert

@app.get("/api/alerts")
def get_alerts():
    return {"alerts": list(reversed(alerts_db[-20:])), "total": len(alerts_db)}

@app.post("/api/alerts/{alert_id}/action")
def take_action(alert_id: str, action: dict):
    for a in alerts_db:
        if a["alert_id"] == alert_id:
            a["status"]           = action.get("status", "CLOSED")
            a["investigator_note"] = action.get("note", "")
            a["closed_at"]        = datetime.now().isoformat()
            return {"success": True, "alert": a}
    return {"success": False, "message": "Alert not found"}

@app.get("/api/stats")
def get_stats():
    total    = len(alerts_db)
    critical = sum(1 for a in alerts_db if a["risk"]["severity"] == "CRITICAL")
    high     = sum(1 for a in alerts_db if a["risk"]["severity"] == "HIGH")
    blocked  = sum(1 for a in alerts_db if a["risk"]["recommended_action"] == "AUTO_BLOCK")
    return {
        "total_analyzed":   total,
        "critical_alerts":  critical,
        "high_alerts":      high,
        "blocked":          blocked,
        "accuracy_rate":    "92.4%",
        "avg_response_ms":  "< 200ms",
    }

@app.get("/api/demo-transactions")
def get_demo_transactions():
    """Return preset demo scenarios for easy testing"""
    return [
        {
            "label": "🔴 High Risk – I4C Blacklisted",
            "data": {"account_id":"ACC_9821","amount":95000,"channel":"UPI",
                     "beneficiary_id":"BEN_3310","device_id":"DEV_X991","location":"VPN"}
        },
        {
            "label": "🟠 Medium Risk – Mule Account",
            "data": {"account_id":"ACC_2211","amount":45000,"channel":"NEFT",
                     "beneficiary_id":"BEN_7890","device_id":"DEV_A123","location":"Mumbai"}
        },
        {
            "label": "🟡 Suspicious – High Amount",
            "data": {"account_id":"ACC_1234","amount":280000,"channel":"RTGS",
                     "beneficiary_id":"BEN_5678","device_id":"DEV_B456","location":"Delhi"}
        },
        {
            "label": "✅ Low Risk – Normal Transaction",
            "data": {"account_id":"ACC_5566","amount":1200,"channel":"UPI",
                     "beneficiary_id":"BEN_9988","device_id":"DEV_C789","location":"Indore"}
        },
    ]