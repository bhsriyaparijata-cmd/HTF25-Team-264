import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface IngredientSelectorProps {
  selectedIngredients: string[];
  onIngredientsChange: (ingredients: string[]) => void;
}

const commonIngredients = [
  "Chicken", "Beef", "Pork", "Fish", "Eggs", "Milk", "Cheese",
  "Rice", "Pasta", "Potatoes", "Onions", "Garlic", "Tomatoes",
  "Bell Peppers", "Carrots", "Broccoli", "Spinach", "Mushrooms",
  "Olive Oil", "Butter", "Salt", "Pepper", "Soy Sauce"
];

export const IngredientSelector = ({ 
  selectedIngredients, 
  onIngredientsChange 
}: IngredientSelectorProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [customIngredient, setCustomIngredient] = useState("");

  const filteredIngredients = commonIngredients.filter(
    ingredient => 
      ingredient.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !selectedIngredients.includes(ingredient)
  );

  const addIngredient = (ingredient: string) => {
    if (!selectedIngredients.includes(ingredient)) {
      onIngredientsChange([...selectedIngredients, ingredient]);
    }
  };

  const removeIngredient = (ingredient: string) => {
    onIngredientsChange(selectedIngredients.filter(i => i !== ingredient));
  };

  const handleAddCustom = () => {
    if (customIngredient.trim()) {
      addIngredient(customIngredient.trim());
      setCustomIngredient("");
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4 animate-fade-in">
      <div className="space-y-2">
        <h3 className="text-base sm:text-lg font-semibold text-foreground">Your Ingredients</h3>
        
        {selectedIngredients.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 sm:gap-2 p-3 sm:p-4 bg-muted/50 rounded-lg border border-border min-h-[56px]">
            {selectedIngredients.map((ingredient) => (
              <Badge
                key={ingredient}
                variant="secondary"
                className="text-sm sm:text-base py-1.5 sm:py-2 px-2.5 sm:px-3 hover:bg-secondary/80 transition-all hover:scale-105 active:scale-95"
              >
                {ingredient}
                <button
                  onClick={() => removeIngredient(ingredient)}
                  className="ml-1.5 sm:ml-2 hover:text-destructive transition-colors p-0.5"
                  aria-label={`Remove ${ingredient}`}
                >
                  <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </Badge>
            ))}
          </div>
        ) : (
          <div className="p-4 sm:p-6 bg-muted/30 rounded-lg border border-dashed border-border text-center">
            <p className="text-muted-foreground text-sm sm:text-base">
              Tap ingredients below to get started 👇
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2 sm:space-y-3">
        <Input
          type="text"
          placeholder="Search ingredients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="text-sm sm:text-base h-11 sm:h-12"
        />

        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Add custom..."
            value={customIngredient}
            onChange={(e) => setCustomIngredient(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddCustom()}
            className="text-sm sm:text-base h-11 sm:h-12"
          />
          <Button 
            onClick={handleAddCustom}
            size="lg"
            className="shrink-0 h-11 sm:h-12 w-11 sm:w-12 p-0"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs sm:text-sm font-medium text-muted-foreground">Quick Add</h4>
        <div className="flex flex-wrap gap-1.5 sm:gap-2 max-h-[180px] sm:max-h-[200px] overflow-y-auto p-2 bg-background rounded-lg border border-border">
          {filteredIngredients.map((ingredient) => (
            <Button
              key={ingredient}
              variant="outline"
              size="sm"
              onClick={() => addIngredient(ingredient)}
              className="text-xs sm:text-sm h-8 sm:h-9 hover:scale-105 active:scale-95 transition-transform"
            >
              <Plus className="h-3 w-3 mr-1" />
              {ingredient}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};
