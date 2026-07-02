from backend.app.models.qwen_loader import ask_qwen
from backend.app.utils.performance import timed_agent
import json


@timed_agent("question_agent.function")
def generate_questions(complaint, extracted_data):

    missing_fields = extracted_data.get(
        "missing_fields",
        []
    )

    if not missing_fields:
        return json.dumps({
            "questions": []
        })

    questions = []

    for field in missing_fields:

        prompt = f"""
You are a Tamil Nadu Police FIR Investigation Officer.

Complaint:
{complaint}

Missing Field:
{field}

Generate exactly ONE question that collects ONLY this field.

Return ONLY the question text.
"""

        question = ask_qwen(prompt).strip()

        questions.append({
            "field": field,
            "question": question
        })

    return json.dumps(
        {
            "questions": questions
        },
        indent=4
    )