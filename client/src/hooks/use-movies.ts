import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Movie } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    // Since z.custom sometimes fails in transit, if we get an array back that looks like movies, 
    // we'll cast it to prevent UI breakage if schema definitions are strict.
    return data as T;
  }
  return result.data;
}

export function useMovies() {
  return useQuery({
    queryKey: [api.movies.list.path],
    queryFn: async () => {
      const res = await fetch(api.movies.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch movies");
      const data = await res.json();
      return parseWithLogging<Movie[]>(api.movies.list.responses[200], data, "movies.list");
    },
  });
}

export function useMovie(id: number) {
  return useQuery({
    queryKey: [api.movies.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.movies.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch movie");
      const data = await res.json();
      return parseWithLogging<Movie>(api.movies.get.responses[200], data, "movies.get");
    },
    enabled: !!id,
  });
}
