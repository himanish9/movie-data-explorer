import { db } from "./db";
import { users, movies, ratings, type User, type InsertUser, type Movie, type InsertMovie, type Rating, type InsertRating } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUsers(): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Movies
  getMovies(): Promise<Movie[]>;
  getMovie(id: number): Promise<Movie | undefined>;
  createMovie(movie: InsertMovie): Promise<Movie>;

  // Ratings
  getUserRatings(userId: number): Promise<{rating: Rating, movie: Movie}[]>;
  createRating(rating: InsertRating): Promise<Rating>;
}

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getMovies(): Promise<Movie[]> {
    return await db.select().from(movies);
  }
  async getMovie(id: number): Promise<Movie | undefined> {
    const [movie] = await db.select().from(movies).where(eq(movies.id, id));
    return movie;
  }
  async createMovie(insertMovie: InsertMovie): Promise<Movie> {
    const [movie] = await db.insert(movies).values(insertMovie).returning();
    return movie;
  }

  async getUserRatings(userId: number): Promise<{rating: Rating, movie: Movie}[]> {
    const result = await db.select({
      rating: ratings,
      movie: movies
    }).from(ratings)
      .innerJoin(movies, eq(ratings.movieId, movies.id))
      .where(eq(ratings.userId, userId));
    return result;
  }
  
  async createRating(insertRating: InsertRating): Promise<Rating> {
    const [rating] = await db.insert(ratings).values(insertRating)
      .onConflictDoUpdate({
        target: [ratings.userId, ratings.movieId],
        set: { score: insertRating.score }
      }).returning();
    return rating;
  }
}

export const storage = new DatabaseStorage();