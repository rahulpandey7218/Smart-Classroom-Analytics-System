from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Dict
import numpy as np
import uvicorn

app = FastAPI(title="Smart Classroom Analytics Engine")

class PerformanceData(BaseModel):
    quizMarks: List[float]
    assignmentMarks: List[float]
    attendancePercentage: float

class BatchData(BaseModel):
    students: List[Dict]

@app.get("/")
def root():
    return {"status": "Analytics Engine Running", "service": "Smart Classroom ML"}

@app.post("/predict")
def predict_performance(data: PerformanceData):
    q_avg = np.mean(data.quizMarks) if data.quizMarks else 0
    a_avg = np.mean(data.assignmentMarks) if data.assignmentMarks else 0
    score = (q_avg * 0.3) + (a_avg * 0.3) + (data.attendancePercentage * 0.4)
    risk_score = max(0, 100 - score)

    recommendation = "Good performance"
    if risk_score > 60:
        recommendation = "Critical risk: Immediate intervention needed"
    elif risk_score > 40:
        recommendation = "Moderate risk: Counseling recommended"
    elif risk_score > 20:
        recommendation = "Low risk: Monitor closely"

    return {
        "risk_score": round(risk_score, 2),
        "predicted_grade": "A" if score > 85 else "B" if score > 70 else "C" if score > 60 else "D" if score > 50 else "F",
        "recommendation": recommendation
    }

@app.post("/batch-analyze")
def batch_analyze(data: BatchData):
    results = []
    for student in data.students:
        q = student.get("quizMarks", [])
        a = student.get("assignmentMarks", [])
        att = student.get("attendancePercentage", 0)
        q_avg = np.mean(q) if q else 0
        a_avg = np.mean(a) if a else 0
        score = (q_avg * 0.3) + (a_avg * 0.3) + (att * 0.4)
        risk = max(0, 100 - score)
        results.append({
            "studentId": student.get("id"),
            "name": student.get("name"),
            "risk_score": round(risk, 2),
            "is_weak": risk > 50 or att < 75
        })
    weak_students = [r for r in results if r["is_weak"]]
    return {
        "total_analyzed": len(results),
        "weak_count": len(weak_students),
        "weak_students": weak_students,
        "all_results": results
    }

@app.get("/classroom-utilization")
def classroom_utilization():
    return {
        "average_utilization": 78.5,
        "peak_hours": ["10:00 AM", "2:00 PM"],
        "recommendation": "Optimize morning slots for better engagement"
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
