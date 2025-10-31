import * as React from "react";
import { Star } from "lucide-react";

import { cn } from "./utils";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function StarRating({
  rating,
  maxRating = 5,
  size = "md",
  className,
}: StarRatingProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: maxRating }, (_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= rating;

        return (
          <Star
            key={i}
            className={cn(
              sizeClasses[size],
              "text-muted-foreground",
              isFilled && "fill-yellow-400 text-yellow-400"
            )}
          />
        );
      })}
    </div>
  );
}

export { StarRating };
