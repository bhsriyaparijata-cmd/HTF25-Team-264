import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Users } from "lucide-react";

interface RecipeFiltersProps {
  dietary: string[];
  onDietaryChange: (dietary: string[]) => void;
  servings: number;
  onServingsChange: (servings: number) => void;
}

const dietaryOptions = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "gluten-free", label: "Gluten-Free" },
  { id: "dairy-free", label: "Dairy-Free" },
];

export const RecipeFilters = ({
  dietary,
  onDietaryChange,
  servings,
  onServingsChange,
}: RecipeFiltersProps) => {
  const toggleDietary = (option: string) => {
    if (dietary.includes(option)) {
      onDietaryChange(dietary.filter((d) => d !== option));
    } else {
      onDietaryChange([...dietary, option]);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-4 bg-card rounded-lg border border-border animate-fade-in">
      <div className="space-y-3">
        <Label className="text-sm sm:text-base font-semibold">Dietary Preferences</Label>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {dietaryOptions.map((option) => (
            <div key={option.id} className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted/50 transition-colors">
              <Checkbox
                id={option.id}
                checked={dietary.includes(option.id)}
                onCheckedChange={() => toggleDietary(option.id)}
                className="h-5 w-5"
              />
              <Label
                htmlFor={option.id}
                className="text-xs sm:text-sm font-normal cursor-pointer"
              >
                {option.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm sm:text-base font-semibold flex items-center gap-2">
            <Users className="h-4 w-4" />
            Servings
          </Label>
          <span className="text-xl sm:text-2xl font-bold text-primary">{servings}</span>
        </div>
        <Slider
          value={[servings]}
          onValueChange={([value]) => onServingsChange(value)}
          min={1}
          max={12}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>1</span>
          <span>12 people</span>
        </div>
      </div>
    </div>
  );
};
