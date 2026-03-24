export function buildPrompt(transcript, meetingType, speakerLabels) {
  return `
You are an expert meeting analyst and emotional intelligence coach.

Analyze the following ${meetingType} meeting transcript and return ONLY a valid JSON object with no extra text, no markdown, no code blocks.

Speaker labels: ${JSON.stringify(speakerLabels)}

Transcript:
${transcript}

Return this exact JSON structure:
{
  "summary": "2-3 sentence overview of the meeting",
  "speakers": [
    {
      "name": "speaker name",
      "dominantEmotion": "one of: joy, frustration, neutral, anxiety, confidence, confusion",
      "emotionBreakdown": {
        "joy": 0.0,
        "frustration": 0.0,
        "neutral": 0.0,
        "anxiety": 0.0,
        "confidence": 0.0,
        "confusion": 0.0
      },
      "engagementScore": 0,
      "keyQuotes": ["quote1", "quote2"]
    }
  ],
  "decisions": ["decision1", "decision2"],
  "tensions": ["tension1", "tension2"],
  "followUps": [
    {
      "task": "task description",
      "owner": "person name",
      "urgency": "high"
    }
  ],
  "emotionalArc": [
    {
      "segment": "Opening",
      "overallMood": "neutral",
      "score": 55
    },
    {
      "segment": "Mid-discussion",
      "overallMood": "tense",
      "score": 30
    },
    {
      "segment": "Closing",
      "overallMood": "hopeful",
      "score": 70
    }
  ]
}

Rules:
- emotionBreakdown values must add up to 1.0
- engagementScore must be between 0 and 100
- emotionalArc score must be between 0 and 100
- urgency must be exactly "high", "medium", or "low"
- Return ONLY the JSON object, nothing else
`
}