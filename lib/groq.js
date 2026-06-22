import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODEL = 'llama-3.3-70b-versatile';

// Helper: asks the model for JSON only, and safely parses the response.
// LLMs sometimes wrap JSON in ```json fences even when told not to — we strip those.
async function askForJSON(systemPrompt, userPrompt) {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.7,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  const raw = completion.choices[0]?.message?.content || '';
  const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Failed to parse AI response as JSON:', cleaned);
    throw new Error('The AI returned an unexpected format. Please try again.');
  }
}

// Generates the full day-by-day itinerary + budget estimate in one call.
export async function generateItinerary({ destination, days, budgetType, interests }) {
  const systemPrompt = `You are an expert travel planner. You always respond with ONLY valid JSON, no markdown, no explanation, no preamble. Never include text outside the JSON object.`;

  const userPrompt = `Create a ${days}-day travel itinerary for ${destination}.
Budget level: ${budgetType}.
Traveler interests: ${interests.join(', ')}.

Respond with ONLY this exact JSON structure (no other text):
{
  "destination": "${destination}",
  "days": [
    { "day": 1, "title": "short theme for the day", "activities": ["activity 1", "activity 2", "activity 3"] }
  ],
  "budget": {
    "flights": <number in USD>,
    "accommodation": <number in USD>,
    "food": <number in USD>,
    "activities": <number in USD>,
    "total": <number in USD, sum of the above>
  }
}

Generate exactly ${days} day objects. Make activities specific and realistic for ${destination}, matching a ${budgetType} budget and the traveler's interests. Budget numbers should be realistic estimates for the whole trip (not per day) in USD.`;

  return askForJSON(systemPrompt, userPrompt);
}

// Regenerates a single day of an existing itinerary, optionally with extra instructions.
export async function regenerateDay({ destination, dayNumber, totalDays, budgetType, interests, instructions }) {
  const systemPrompt = `You are an expert travel planner. You always respond with ONLY valid JSON, no markdown, no explanation.`;

  const userPrompt = `Regenerate day ${dayNumber} of a ${totalDays}-day trip to ${destination}.
Budget level: ${budgetType}. Traveler interests: ${interests.join(', ')}.
${instructions ? `Special instructions for this day: ${instructions}` : ''}

Respond with ONLY this JSON structure:
{ "day": ${dayNumber}, "title": "short theme for the day", "activities": ["activity 1", "activity 2", "activity 3"] }`;

  return askForJSON(systemPrompt, userPrompt);
}

// Bonus feature: hotel suggestions for the destination.
export async function suggestHotels({ destination, budgetType }) {
  const systemPrompt = `You are a travel concierge. You always respond with ONLY valid JSON, no markdown, no explanation.`;

  const userPrompt = `Suggest 3 hotels in ${destination} for a traveler with a ${budgetType} budget.

Respond with ONLY this JSON structure:
{
  "hotels": [
    { "name": "hotel name", "category": "Budget Friendly | Mid Range | Luxury", "description": "one sentence why it fits", "estimatedPricePerNight": <number in USD> }
  ]
}
Include exactly 3 hotels spanning different price points relevant to ${destination}.`;

  return askForJSON(systemPrompt, userPrompt);
}

// Creative custom feature: AI-generated smart packing list based on destination,
// trip length, and interests (e.g. adventure trips get hiking gear, beach trips get sunscreen).
export async function generatePackingList({ destination, days, interests }) {
  const systemPrompt = `You are a travel packing expert. You always respond with ONLY valid JSON, no markdown, no explanation.`;

  const userPrompt = `Create a smart packing list for a ${days}-day trip to ${destination}.
Traveler interests: ${interests.join(', ')}.
Consider the likely climate/season for ${destination} and tailor items to the listed interests (e.g. adventure activities need different gear than shopping or food-focused trips).

Respond with ONLY this JSON structure:
{
  "categories": [
    { "name": "Clothing", "items": ["item 1", "item 2"] },
    { "name": "Documents & Essentials", "items": ["item 1", "item 2"] },
    { "name": "Gear & Extras", "items": ["item 1", "item 2"] }
  ]
}`;

  return askForJSON(systemPrompt, userPrompt);
}
