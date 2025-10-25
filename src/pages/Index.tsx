import { useState } from "react";
import { ChefHat, Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IngredientSelector } from "@/components/IngredientSelector";
import { RecipeFilters } from "@/components/RecipeFilters";
import { RecipeCard } from "@/components/RecipeCard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Recipe {
  title: string;
  cookTime: string;
  difficulty: string;
  description: string;
  imagePrompt: string;
  ingredients: Array<{ item: string; amount: string }>;
  instructions: Array<{ step: number; text: string }>;
  tips: string[];
}

const Index = () => {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [dietary, setDietary] = useState<string[]>([]);
  const [servings, setServings] = useState(4);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [recipeImage, setRecipeImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateRecipe = async () => {
    if (selectedIngredients.length < 2) {
      toast.error("Please select at least 2 ingredients");
      return;
    }

    setIsGenerating(true);
    setRecipe(null);
    setRecipeImage(null);

    try {
      // Generate recipe
      const { data: recipeData, error: recipeError } = await supabase.functions.invoke(
        'generate-recipe',
        {
          body: {
            ingredients: selectedIngredients,
            dietary,
            servings,
          },
        }
      );

      if (recipeError) throw recipeError;
      if (!recipeData?.recipe) throw new Error("No recipe generated");

      const generatedRecipe = recipeData.recipe;
      setRecipe(generatedRecipe);

      // Generate recipe image
      if (generatedRecipe.imagePrompt) {
        try {
          const { data: imageData, error: imageError } = await supabase.functions.invoke(
            'generate-image',
            {
              body: {
                prompt: `Professional food photography: ${generatedRecipe.imagePrompt}. High quality, appetizing, well-lit, restaurant style presentation.`,
              },
            }
          );

          if (!imageError && imageData?.imageUrl) {
            setRecipeImage(imageData.imageUrl);
          }
        } catch (imageError) {
          console.error("Image generation error:", imageError);
          // Continue without image
        }
      }

      toast.success("Recipe generated successfully!");
    } catch (error) {
      console.error("Error generating recipe:", error);
      toast.error("Failed to generate recipe. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateAnother = () => {
    setRecipe(null);
    setRecipeImage(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-primary via-primary to-accent py-8 px-4 sm:py-12 shadow-lg">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-2">
            <ChefHat className="h-10 w-10 sm:h-12 sm:w-12 text-primary-foreground" />
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-primary-foreground">
              Instant Recipe Generator
            </h1>
          </div>
          <p className="text-lg sm:text-xl text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
            Turn your ingredients into delicious meals in minutes with AI-powered recipe suggestions
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-6 sm:space-y-8">
        {!recipe ? (
          <>
            <IngredientSelector
              selectedIngredients={selectedIngredients}
              onIngredientsChange={setSelectedIngredients}
            />

            <RecipeFilters
              dietary={dietary}
              onDietaryChange={setDietary}
              servings={servings}
              onServingsChange={setServings}
            />

            <Button
              onClick={generateRecipe}
              disabled={isGenerating || selectedIngredients.length < 2}
              size="lg"
              className="w-full h-14 text-lg font-semibold shadow-[var(--shadow-recipe)] hover:shadow-xl transition-all"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                  Cooking Up Your Recipe...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate Recipe
                </>
              )}
            </Button>
          </>
        ) : (
          <>
            <RecipeCard recipe={recipe} imageUrl={recipeImage || undefined} />

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={generateAnother}
                variant="outline"
                size="lg"
                className="flex-1 h-12 text-base"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Another Recipe
              </Button>
              <Button
                onClick={generateRecipe}
                disabled={isGenerating}
                size="lg"
                className="flex-1 h-12 text-base"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate New Recipe
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Index;
