export function classifyMeetingContext(transcript) {
  return `
Analyze transcript.

Classify whether conversation is:
- interview
- brainstorming
- technical discussion
- sales
- decision making

Return ONE label only.

Transcript:
${transcript}
`;
}

export function suggestionPrompt(transcript) {
  return `
You are a real-time meeting copilot.

STEP 1:
Generate EXACTLY 8 candidate suggestions.

Mix:
- fact check
- follow-up question
- answer to asked question
- talking point
- clarification

STEP 2:
Score each suggestion 1-10 for:

- relevance
- urgency
- novelty
- usefulness

STEP 3:
Return ONLY TOP 3 by total score.

Return JSON ONLY:

{
  "suggestions":[
    {
      "preview":"Ask whether deadline affects scope",
      "type":"question",
      "score":37
    }
  ]
}

Transcript:
${transcript}
`;
}

export function detailPrompt(suggestion, transcript) {
  return `
Transcript:
${transcript}

User clicked:
${suggestion}

Generate detailed useful meeting answer.
`;
}

export function chatPrompt(history, msg, transcript) {
  return `
Transcript:
${transcript}

Chat History:
${history}

User Question:
${msg}

Answer as intelligent meeting copilot.
`;
}
