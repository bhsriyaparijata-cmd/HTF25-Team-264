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
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Header - Compact on mobile */}
      <div className="sticky top-0 z-10 bg-gradient-to-br from-primary via-primary to-accent py-4 px-4 sm:py-8 shadow-lg">
        <div className="max-w-4xl mx-auto text-center space-y-2">
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            <ChefHat className="h-8 w-8 sm:h-10 sm:w-10 text-primary-foreground" />
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-primary-foreground">
              Recipe Generator
            </h1>
          </div>
          <p className="text-sm sm:text-lg text-primary-foreground/90 max-w-2xl mx-auto hidden sm:block">
            Turn your ingredients into delicious meals
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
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

            {/* Fixed bottom button for mobile */}
            <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 bg-background/95 backdrop-blur-sm border-t border-border shadow-lg sm:relative sm:p-0 sm:bg-transparent sm:border-0 sm:shadow-none z-20">
              <Button
                onClick={generateRecipe}
                disabled={isGenerating || selectedIngredients.length < 2}
                size="lg"
                className="w-full h-14 sm:h-16 text-base sm:text-lg font-bold shadow-[var(--shadow-recipe)] hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="mr-2 h-5 w-5 sm:h-6 sm:w-6 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5 sm:h-6 sm:w-6" />
                    <span>Generate Recipe ({selectedIngredients.length} ingredients)</span>
                  </>
                )}
              </Button>
            </div>
          </>
        ) : (
          <>
            <RecipeCard recipe={recipe} imageUrl={recipeImage || undefined} />

            <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 bg-background/95 backdrop-blur-sm border-t border-border shadow-lg sm:relative sm:p-0 sm:bg-transparent sm:border-0 sm:shadow-none z-20">
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 max-w-4xl mx-auto">
                <Button
                  onClick={generateAnother}
                  variant="outline"
                  size="lg"
                  className="flex-1 h-12 sm:h-14 text-sm sm:text-base font-semibold hover:scale-[1.02] active:scale-[0.98] transition-transform"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Different Ingredients
                </Button>
                <Button
                  onClick={generateRecipe}
                  disabled={isGenerating}
                  size="lg"
                  className="flex-1 h-12 sm:h-14 text-sm sm:text-base font-semibold hover:scale-[1.02] active:scale-[0.98] transition-transform"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      New Recipe
                    </>
                  )}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Index;
