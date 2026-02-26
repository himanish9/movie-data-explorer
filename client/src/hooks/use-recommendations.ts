import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Movie } from "@shared/schema";

type RecommendationResponse = { movie: Movie; predictedRating: number }[];

export function useRecommendations(userId?: number) {
  return useQuery({
    queryKey: [api.recommendations.get.path, userId],
    queryFn: async () => {
      if (!userId) return [];
      const url = buildUrl(api.recommendations.get.path, { userId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return []; // No recs yet
      if (!res.ok) throw new Error("Failed to fetch recommendations");
      const data = await res.json();
      try {
        return api.recommendations.get.responses[200].parse(data) as RecommendationResponse;
      } catch(e) {
        console.warn("Zod parse warning on recommendations", e);
        return data as RecommendationResponse;
      }
    },
    enabled: !!userId,
  });
}
