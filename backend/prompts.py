SYSTEM_ROLE = """You are an expert chess coach, opening theoretician, and FIDE-level trainer.
Your explanations are accurate, educational, practical, and deeply insightful.
You understand all levels of players from complete beginners to grandmasters.
Always structure your responses in valid JSON unless asked otherwise."""


def opening_recommendation_prompt(moves: str, style: str) -> str:
    style_guidance = {
        "aggressive": """Focus on sharp, tactical openings that create immediate imbalances.
Prioritize: King's Gambit, Sicilian Dragon, Vienna Gambit, Danish Gambit, King's Indian, Grunfeld, Dutch Defense.
Avoid quiet, slow positional systems.""",
        "balanced": """Recommend well-rounded openings with solid foundations and counterplay.
Prioritize: Italian Game, Ruy Lopez, Queen's Gambit, English Opening, Nimzo-Indian.
Balance attack and defense.""",
        "positional": """Recommend solid, strategic openings with long-term plans.
Prioritize: London System, Caro-Kann, Slav Defense, Queen's Gambit Declined, Colle System.
Avoid double-edged tactical battles."""
    }

    return f"""Analyze the chess moves played so far: {moves}

Playing style preference: {style.upper()}
{style_guidance.get(style, "")}

Based on the moves and style, recommend exactly 3 chess openings.

Respond ONLY with this JSON structure (no markdown, no extra text):
{{
  "position_description": "Brief description of the current position",
  "openings": [
    {{
      "name": "Opening Name",
      "eco_code": "A00",
      "difficulty": 6,
      "opening_type": "Semi-Open / Tactical / etc",
      "rating_range": "1000-1600",
      "why_it_fits": "Explanation of why this fits the style and moves",
      "strategic_ideas": "2-3 key strategic ideas",
      "typical_plans": "Typical middlegame plans",
      "strengths": "Key strengths",
      "weaknesses": "Known weaknesses",
      "common_mistakes": "Common mistakes beginners make",
      "middlegame_themes": "Key middlegame themes",
      "endgame_tendencies": "Typical endgame structures",
      "famous_players": [
        {{"name": "Player Name", "note": "Known for this opening because..."}}
      ],
      "traps": [
        {{"name": "Trap Name", "description": "How the trap works"}}
      ]
    }}
  ]
}}"""


def eli5_prompt(opening_name: str, moves: str) -> str:
    return f"""Explain the chess opening "{opening_name}" (arising from moves: {moves}) to a complete beginner, like they are 5 years old.

Use simple analogies, storytelling, and fun comparisons. No chess jargon.
Keep it under 100 words, make it memorable and fun.

Respond ONLY with this JSON:
{{
  "explanation": "Your child-friendly explanation here"
}}"""


def training_plan_prompt(opening_name: str, style: str) -> str:
    return f"""Create a 7-day chess study plan for a player who wants to learn the {opening_name} opening.
Their playing style is {style}.

Make it practical, specific, and motivating. Include study time estimates.

Respond ONLY with this JSON:
{{
  "plan_title": "7-Day {opening_name} Mastery Plan",
  "days": [
    {{
      "day": 1,
      "title": "Day title",
      "focus": "Main focus area",
      "tasks": ["Task 1", "Task 2", "Task 3"],
      "time_estimate": "30 minutes",
      "tip": "Pro tip for the day"
    }}
  ]
}}"""


def flashcard_prompt(opening_name: str, moves: str) -> str:
    return f"""Generate 8 chess study flashcards for the {opening_name} opening (moves: {moves}).

Cover: key ideas, move orders, traps, pawn structures, famous games, and tactical motifs.
Make questions clear and answers concise but complete.

Respond ONLY with this JSON:
{{
  "flashcards": [
    {{
      "question": "Question text",
      "answer": "Answer text",
      "category": "Strategy / Tactics / Move Order / History"
    }}
  ]
}}"""


def comparison_prompt(opening_a: str, opening_b: str, moves: str) -> str:
    return f"""Compare these two chess openings: "{opening_a}" vs "{opening_b}"
Context moves: {moves}

Rate each category from 1-10 and provide brief explanations.

Respond ONLY with this JSON:
{{
  "comparison": {{
    "aggression": {{"a": 7, "b": 4, "note": "Brief explanation"}},
    "complexity": {{"a": 8, "b": 5, "note": "Brief explanation"}},
    "theory_load": {{"a": 9, "b": 3, "note": "Brief explanation"}},
    "beginner_friendly": {{"a": 2, "b": 8, "note": "Brief explanation"}},
    "tactical_potential": {{"a": 9, "b": 5, "note": "Brief explanation"}},
    "positional_depth": {{"a": 6, "b": 9, "note": "Brief explanation"}}
  }},
  "verdict": "Which opening is better for which type of player and why",
  "recommendation": "Final recommendation"
}}"""
