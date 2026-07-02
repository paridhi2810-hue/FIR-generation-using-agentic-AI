from backend.app.models.qwen_loader import ask_qwen
from backend.app.utils.performance import timed_agent
from backend.app.agents.date_time_agent import (
    extract_date_and_time,
    parse_incident_timeline
)


@timed_agent("extraction_agent.function")
def extract_complaint_details(complaint: str):

    # First, extract dates and times using the specialized date_time_agent
    date_time_result = extract_date_and_time(complaint)

    incident_timeline = parse_incident_timeline(complaint)

    prompt = f"""
You are an Expert Police FIR Information Extraction Agent.

Your job is to extract structured FIR information from citizen complaints.

IMPORTANT RULES:

1. Return ONLY valid JSON.
2. Never explain.
3. Never add markdown.
4. Never invent facts.
5. If information is missing return "".
6. Use the extracted dates and times provided below.
7. If multiple incidents exist:
   - Use the MOST RECENT incident date as incident_date.
   - Mention earlier incidents inside incident_summary.
8. Extract victim and accused separately.
9. Extract location separately.
10. Identify offence categories accurately.
11. Do NOT assume a crime if there is insufficient information.
12. possible_offences must be empty if no offence can be confidently identified.

DATE & TIME INFORMATION:

Most Recent Incident Date:
{date_time_result['date']}

Time:
{date_time_result['time']}

All Dates Found:
{', '.join(date_time_result['all_dates'])}

PRIMARY INCIDENT DATE:
{incident_timeline['primary_incident']['date']}

OFFENCE MAPPING:

Stealing -> Theft
Bike Theft -> Theft
Vehicle Theft -> Theft
Mobile Theft -> Theft
Stalking -> Stalking
Harassment -> Harassment
Sexual Harassment -> Sexual Harassment
Attempted Abuse -> Attempt to Commit Offence
Kidnap -> Kidnapping
Abduction -> Kidnapping
UPI Fraud -> Cyber Fraud
Online Scam -> Cyber Fraud

OUTPUT JSON FORMAT:

{{
    "incident_summary": "",

    "victim_name": "",
    "victim_phone": "",
    "victim_address": "",

    "accused_name": "",
    "accused_phone": "",
    "accused_address": "",

    "incident_date": "{date_time_result['date']}",
    "incident_time": "{date_time_result['time']}",

    "location": "",

    "property_type": "",
    "property_value": "",

    "vehicle_number": "",
    "vehicle_model": "",
    "vehicle_color": "",

    "bank_name": "",
    "transaction_id": "",
    "amount_lost": "",

    "witnesses": "",
    "cctv_available": "",

    "possible_offences": [],

    "missing_fields": []
}}

INSUFFICIENT INFORMATION RULES:

- Do NOT assume any crime.
- Do NOT guess offences.
- Only identify offences when the complaint clearly describes an incident.

If the complaint is vague or does not describe an incident:

- Set "incident_summary" to ""
- Set "possible_offences" to []
- Leave extracted fields empty
- Add "complaint_description" to missing_fields

Examples:

Complaint:
"I am here to give a complaint"

Output:
{{
    "incident_summary": "",
    "victim_name": "",
    "victim_phone": "",
    "victim_address": "",
    "accused_name": "",
    "accused_phone": "",
    "accused_address": "",
    "incident_date": "",
    "incident_time": "",
    "location": "",
    "property_type": "",
    "property_value": "",
    "vehicle_number": "",
    "vehicle_model": "",
    "vehicle_color": "",
    "bank_name": "",
    "transaction_id": "",
    "amount_lost": "",
    "witnesses": "",
    "cctv_available": "",
    "possible_offences": [],
    "missing_fields": [
        "complaint_description"
    ]
}}

Complaint:
"Hello officer"

Output:
{{
    "incident_summary": "",
    "possible_offences": [],
    "missing_fields": [
        "complaint_description"
    ]
}}

Complaint:
"My bike was stolen near Coimbatore Bus Stand"

Output:
{{
    "incident_summary": "Bike theft reported near Coimbatore Bus Stand",
    "possible_offences": [
        "Theft"
    ]
}}

FINAL RULES:

Return EXACTLY ONE JSON OBJECT.

DO NOT return multiple JSON objects.
DO NOT return explanations.
DO NOT return notes.
DO NOT return markdown.
DO NOT return code blocks.

The field "possible_offences" MUST be inside the same JSON object.

Return ONLY the JSON object.

Complaint:

{complaint}
"""

    response = ask_qwen(prompt)

    response = response.replace("```json", "")
    response = response.replace("```", "")
    response = response.strip()

    # Fix Qwen returning two JSON objects
    if "}\n\n{" in response:

        parts = response.split("}\n\n{")

        first_json = parts[0] + "}"
        second_json = "{" + parts[1]

        try:
            import json

            data1 = json.loads(first_json)
            data2 = json.loads(second_json)

            data1["possible_offences"] = data2.get(
                "possible_offences",
                []
            )

            response = json.dumps(
                data1,
                indent=4
            )

        except Exception as e:
            print("JSON Merge Error:", e)

    return response


if __name__ == "__main__":

    complaint = """
    On 5 June 2026 at around 6:30 PM,
    my mobile phone worth ₹15,000 was stolen
    at Trichy Central Bus Stand.
    """

    result = extract_complaint_details(
        complaint
    )

    print(result)