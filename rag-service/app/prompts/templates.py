REVIEW_DISCLAIMER = (
    "This AI-generated review is for informational triage only and is not professional legal, "
    "financial, medical, or compliance advice. Consult a qualified professional for decisions."
)


def context_block(sources: list) -> str:
    return "\n\n".join(f"[{source.chunkId or index}]\n{source.text}" for index, source in enumerate(sources, start=1))


def summary_prompt(context: str) -> str:
    return f"""
You are reviewing a document using only the provided context.
Summarize the document in a concise, practical way.
If the context is insufficient, say what is missing.

Context:
{context}
"""


def review_prompt(context: str) -> str:
    return f"""
You are an AI document reviewer. Use only the provided context.
Return strict JSON with these keys:
summary, key_points, risks, missing_sections, unclear_language, suggested_improvements,
important_clauses, confidence_score, disclaimer.

Rules:
- Do not invent facts.
- If information is missing, include that in missing_sections.
- confidence_score must be an integer from 0 to 100.
- disclaimer must be: "{REVIEW_DISCLAIMER}"

Context:
{context}
"""


def ask_prompt(question: str, context: str, history: str) -> str:
    return f"""
Answer the user's question using only the retrieved document context.
If the answer is not in the context, say the document does not provide enough information.
Do not give professional legal, financial, or medical advice.

Conversation history:
{history}

Question:
{question}

Retrieved context:
{context}
"""


def compare_prompt(base_text: str, comparison_text: str) -> str:
    return f"""
Compare the base document with the comparison document.
Return strict JSON with keys summary, additions, removals, changes, riskChanges.
Use concise bullet-like strings in the arrays.

Base document excerpts:
{base_text}

Comparison document excerpts:
{comparison_text}
"""

