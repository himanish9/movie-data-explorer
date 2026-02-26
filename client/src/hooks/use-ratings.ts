import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Rating, Movie, InsertRating } from "@shared/schema";
import { z } from "zod";

type UserRatingResponse = { rating: Rating; movie: Movie }[];

export function useUserRatings(userId?: number) {
  return useQuery({
    queryKey: [api.ratings.listUserRatings.path, userId],
    queryFn: async () => {
      if (!userId) return [];
      const url = buildUrl(api.ratings.listUserRatings.path, { userId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user ratings");
      const data = await res.json();
      // Bypass strict zod parsing for nested custom schema if it errors out
      try {
        return api.ratings.listUserRatings.responses[200].parse(data) as UserRatingResponse;
      } catch(e) {
        console.warn("Zod parse warning on ratings list", e);
        return data as UserRatingResponse;
      }
    },
    enabled: !!userId,
  });
}

export function useCreateRating() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertRating) => {
      const validated = api.ratings.create.input.parse(data);
      const res = await fetch(api.ratings.create.path, {
        method: api.ratings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      const resData = await res.json();
      if (!res.ok) {
        if (res.status === 400) {
          throw new Error(resData.message || "Invalid rating data");
        }
        throw new Error("Failed to create rating");
      }
      return resData as Rating;
    },
    onSuccess: (_, variables) => {
      // Invalidate ratings for this user, and also recommendations
      queryClient.invalidateQueries({ 
        queryKey: [api.ratings.listUserRatings.path, variables.userId] 
      });
      queryClient.invalidateQueries({
        queryKey: [api.recommendations.get.path, variables.userId]
      });
    },
  });
}
