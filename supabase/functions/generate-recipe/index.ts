import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { ingredients, dietary, servings } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Generating recipe with:", { ingredients, dietary, servings });

    const dietaryText = dietary && dietary.length > 0 
      ? `The recipe must be ${dietary.join(', ')}.` 
      : '';

    const prompt = `Create a delicious recipe using these ingredients: ${ingredients.join(', ')}.
${dietaryText}
The recipe should serve ${servings} people.

Return the recipe in this exact JSON format:
{
  "title": "Recipe Name",
  "cookTime": "25 minutes",
  "difficulty": "Easy",
  "description": "Brief appetizing description of the dish",
  "imagePrompt": "Detailed prompt for generating an appetizing food photo of this dish, professional food photography style",
  "ingredients": [
    {"item": "ingredient name", "amount": "amount with unit"}
  ],
  "instructions": [
    {"step": 1, "text": "First step instruction"},
    {"step": 2, "text": "Second step instruction"}
  ],
  "tips": [
    "Helpful cooking tip 1",
    "Helpful cooking tip 2"
  ]
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { 
            role: "system", 
            content: "You are a professional chef assistant. Always respond with valid JSON only, no additional text." 
          },
          { role: "user", content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }), 
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }), 
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const recipeText = data.choices?.[0]?.message?.content;
    
    if (!recipeText) {
      throw new Error("No recipe generated");
    }

    console.log("Raw AI response:", recipeText);

    // Parse the JSON response, handling potential markdown code blocks
    let recipe;
    try {
      const cleanedText = recipeText.replace(/```json\n?|\n?```/g, '').trim();
      recipe = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error("JSON parse error:", parseError, "Raw text:", recipeText);
      throw new Error("Failed to parse recipe data");
    }

    console.log("Successfully generated recipe:", recipe.title);

    return new Response(JSON.stringify({ recipe }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in generate-recipe:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), 
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
