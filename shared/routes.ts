import { z } from 'zod';
import { insertUserSchema, insertMovieSchema, insertRatingSchema, users, movies, ratings } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

const movieSchema = z.custom<typeof movies.$inferSelect>();
const userSchema = z.custom<typeof users.$inferSelect>();
const ratingSchema = z.custom<typeof ratings.$inferSelect>();

export const api = {
  movies: {
    list: {
      method: 'GET' as const,
      path: '/api/movies' as const,
      responses: {
        200: z.array(movieSchema),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/movies/:id' as const,
      responses: {
        200: movieSchema,
        404: errorSchemas.notFound,
      },
    }
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users' as const,
      responses: {
        200: z.array(userSchema),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/users' as const,
      input: insertUserSchema,
      responses: {
        201: userSchema,
        400: errorSchemas.validation,
      }
    }
  },
  ratings: {
    listUserRatings: {
      method: 'GET' as const,
      path: '/api/users/:userId/ratings' as const,
      responses: {
        200: z.array(z.object({
          rating: ratingSchema,
          movie: movieSchema
        }))
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/ratings' as const,
      input: insertRatingSchema,
      responses: {
        201: ratingSchema,
        400: errorSchemas.validation,
      }
    }
  },
  recommendations: {
    get: {
      method: 'GET' as const,
      path: '/api/users/:userId/recommendations' as const,
      responses: {
        200: z.array(z.object({
          movie: movieSchema,
          predictedRating: z.number(),
        })),
        404: errorSchemas.notFound,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
