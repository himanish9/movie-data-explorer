import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Seed database
  await seedDatabase();

  app.get(api.movies.list.path, async (req, res) => {
    const moviesList = await storage.getMovies();
    res.json(moviesList);
  });

  app.get(api.movies.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const movie = await storage.getMovie(id);
    if (!movie) return res.status(404).json({ message: "Movie not found" });
    res.json(movie);
  });

  app.get(api.users.list.path, async (req, res) => {
    const usersList = await storage.getUsers();
    res.json(usersList);
  });

  app.post(api.users.create.path, async (req, res) => {
    try {
      const input = api.users.create.input.parse(req.body);
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.ratings.listUserRatings.path, async (req, res) => {
    const userId = parseInt(req.params.userId);
    const userRatings = await storage.getUserRatings(userId);
    res.json(userRatings);
  });

  app.post(api.ratings.create.path, async (req, res) => {
    try {
      const bodySchema = api.ratings.create.input.extend({
        userId: z.coerce.number(),
        movieId: z.coerce.number(),
        score: z.coerce.number()
      });
      const input = bodySchema.parse(req.body);
      const rating = await storage.createRating(input);
      res.status(201).json(rating);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.recommendations.get.path, async (req, res) => {
    const userId = parseInt(req.params.userId);
    const user = await storage.getUser(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const userRatings = await storage.getUserRatings(userId);
    const allMovies = await storage.getMovies();

    const genreScores: Record<string, { total: number, count: number }> = {};
    const ratedMovieIds = new Set<number>();
    
    for (const r of userRatings) {
      ratedMovieIds.add(r.movie.id);
      if (!genreScores[r.movie.genre]) {
        genreScores[r.movie.genre] = { total: 0, count: 0 };
      }
      genreScores[r.movie.genre].total += r.rating.score;
      genreScores[r.movie.genre].count += 1;
    }

    const unratedMovies = allMovies.filter(m => !ratedMovieIds.has(m.id));
    
    const recommendations = unratedMovies.map(movie => {
      const movieOverallRating = parseFloat(movie.rating as any);
      let predictedRating = movieOverallRating;

      const genrePref = genreScores[movie.genre];
      if (genrePref) {
        const avgGenreScore = genrePref.total / genrePref.count;
        predictedRating = (movieOverallRating + avgGenreScore) / 2;
      }

      return {
        movie,
        predictedRating: Math.round(predictedRating * 10) / 10
      };
    });

    recommendations.sort((a, b) => b.predictedRating - a.predictedRating);

    res.json(recommendations.slice(0, 10));
  });

  return httpServer;
}

async function seedDatabase() {
  const existingMovies = await storage.getMovies();
  if (existingMovies.length === 0) {
    const moviesData = [
      { title: "Kishkindhapuri", genre: "Horror", rating: "6.9" },
      { title: "Ghatikachalam", genre: "Horror", rating: "6.1" },
      { title: "Subham", genre: "Horror", rating: "7.2" },
      { title: "Jatadhara", genre: "Horror", rating: "3.3" },
      { title: "Odela 2", genre: "Horror", rating: "4.6" },
      { title: "Eesha", genre: "Horror", rating: "9.1" },
      { title: "Kalinga", genre: "Horror", rating: "6.6" },
      { title: "Demonte Colony 2", genre: "Horror", rating: "6.5" },
      { title: "Geethanjali Malli Vachindi", genre: "Horror", rating: "4.7" },
      { title: "Tantra", genre: "Horror", rating: "4.9" },
      
      { title: "Mathu Vadalara 2", genre: "Comedy", rating: "8.2" },
      { title: "Aay", genre: "Comedy", rating: "7.5" },
      { title: "Maruthi Nagar Subramanyam", genre: "Comedy", rating: "7.2" },
      { title: "35 Chinna Katha Kaadu", genre: "Comedy", rating: "7.8" },
      { title: "MAD", genre: "Comedy", rating: "7.3" },
      { title: "Janaka Aithe Ganaka", genre: "Comedy", rating: "6.5" },
      { title: "Premante", genre: "Comedy", rating: "6.2" },
      { title: "Mithra Mandali", genre: "Comedy", rating: "2.5" },
      { title: "Subham (Comedy)", genre: "Comedy", rating: "7.2" },
      { title: "The Great Pre-Wedding Show", genre: "Comedy", rating: "7.0" },
      
      { title: "Mana Shankara Varaprasad Garu", genre: "Action", rating: "5.9" },
      { title: "The Raja Saab", genre: "Action", rating: "3.4" },
      { title: "Akhanda 2", genre: "Action", rating: "5.5" },
      { title: "They Call Him OG", genre: "Action", rating: "6.0" },
      { title: "Champion", genre: "Action", rating: "6.3" },
      { title: "Mirai", genre: "Action", rating: "7.1" },
      { title: "Daaku Maharaaj", genre: "Action", rating: "5.9" },
      { title: "Game Changer", genre: "Action", rating: "5.1" },
      { title: "Kuberaa", genre: "Action", rating: "6.4" },
      { title: "HIT: The Third Case", genre: "Action", rating: "6.9" },

      { title: "Couple Friendly", genre: "Romance", rating: "6.8" },
      { title: "Little Hearts", genre: "Romance", rating: "7.6" },
      { title: "Telusu Kada", genre: "Romance", rating: "3.4" },
      { title: "The Girlfriend", genre: "Romance", rating: "6.6" },
      { title: "K-Ramp", genre: "Romance", rating: "7.1" },
      { title: "Premante (Romance)", genre: "Romance", rating: "6.2" },
      { title: "Siddharth Roy", genre: "Romance", rating: "6.2" }
    ];

    for (const m of moviesData) {
      await storage.createMovie(m);
    }
  }

  const existingUsers = await storage.getUsers();
  if (existingUsers.length === 0) {
    await storage.createUser({ username: "john_doe" });
    await storage.createUser({ username: "movie_fanatic" });
    await storage.createUser({ username: "alice_smith" });
  }
}