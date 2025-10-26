import { useState } from "react";
import { Clock, ChefHat, ChevronDown, ChevronUp, Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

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

interface RecipeCardProps {
  recipe: Recipe;
  imageUrl?: string;
}

export const RecipeCard = ({ recipe, imageUrl }: RecipeCardProps) => {
  const [showInstructions, setShowInstructions] = useState(true);
  const [showTips, setShowTips] = useState(false);

  return (
    <Card className="overflow-hidden shadow-[var(--shadow-recipe)] animate-scale-in mb-20 sm:mb-4">
      {imageUrl && (
        <div className="w-full h-56 sm:h-64 overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={recipe.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}
      
      <CardHeader className="space-y-2 sm:space-y-3 p-4 sm:pb-4">
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <Badge variant="secondary" className="text-xs sm:text-sm py-1">
            <Clock className="h-3 w-3 mr-1" />
            {recipe.cookTime}
          </Badge>
          <Badge variant="secondary" className="text-xs sm:text-sm py-1">
            <ChefHat className="h-3 w-3 mr-1" />
            {recipe.difficulty}
          </Badge>
        </div>
        
        <CardTitle className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight">
          {recipe.title}
        </CardTitle>
        
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {recipe.description}
        </p>
      </CardHeader>

      <CardContent className="space-y-4 sm:space-y-6 p-4">
        <div className="space-y-2 sm:space-y-3">
          <h3 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
            <ChefHat className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Ingredients
          </h3>
          <div className="grid gap-1.5 sm:gap-2 p-3 sm:p-4 bg-muted/50 rounded-lg">
            {recipe.ingredients.map((ingredient, index) => (
              <div
                key={index}
                className="flex justify-between items-center text-sm sm:text-base py-1 gap-2"
              >
                <span className="font-medium">{ingredient.item}</span>
                <span className="text-muted-foreground text-xs sm:text-sm whitespace-nowrap">{ingredient.amount}</span>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        <div className="space-y-2 sm:space-y-3">
          <Button
            variant="ghost"
            onClick={() => setShowInstructions(!showInstructions)}
            className="w-full justify-between text-lg sm:text-xl font-semibold h-auto py-2 hover:bg-muted/50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ChefHat className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Instructions
            </span>
            {showInstructions ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </Button>

          {showInstructions && (
            <div className="space-y-3 sm:space-y-4 animate-accordion-down">
              {recipe.instructions.map((instruction) => (
                <div key={instruction.step} className="flex gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs sm:text-sm">
                    {instruction.step}
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed pt-0.5 sm:pt-1">{instruction.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {recipe.tips && recipe.tips.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2 sm:space-y-3">
              <Button
                variant="ghost"
                onClick={() => setShowTips(!showTips)}
                className="w-full justify-between text-lg sm:text-xl font-semibold h-auto py-2 hover:bg-muted/50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
                  Cooking Tips
                </span>
                {showTips ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </Button>

              {showTips && (
                <div className="space-y-2 animate-accordion-down">
                  {recipe.tips.map((tip, index) => (
                    <div
                      key={index}
                      className="flex gap-2 sm:gap-3 p-2.5 sm:p-3 bg-accent/10 rounded-lg border border-accent/20"
                    >
                      <Lightbulb className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent flex-shrink-0 mt-0.5 sm:mt-1" />
                      <p className="text-xs sm:text-sm leading-relaxed">{tip}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
