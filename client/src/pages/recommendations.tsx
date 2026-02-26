import { useActiveUser } from "@/hooks/use-active-user";
import { useRecommendations } from "@/hooks/use-recommendations";
import { MovieCard } from "@/components/movie-card";
import { motion } from "framer-motion";
import { Sparkles, Compass } from "lucide-react";
import { Link } from "wouter";

export default function Recommendations() {
  const { activeUser } = useActiveUser();
  const { data: recommendations, isLoading } = useRecommendations(activeUser?.id);

  if (!activeUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
          <Compass className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-display font-bold text-white mb-4">Profile Required</h2>
        <p className="text-muted-foreground text-lg max-w-md mb-8">
          Please select a user profile to generate personalized movie recommendations based on your unique taste.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 min-h-screen">
      <div className="mb-12 border-b border-white/10 pb-8 relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary/20 via-background to-background p-8">
        <div className="relative z-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 flex items-center gap-4">
            <Sparkles className="w-10 h-10 text-primary" />
            Top Picks for {activeUser.username}
          </h1>
          <p className="text-lg text-white/80 max-w-2xl">
            Based on your rating history, our algorithm predicts you'll love these cinematic experiences.
          </p>
        </div>
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-96 h-96 bg-primary/30 rounded-full blur-3xl opacity-50" />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="w-[200px] md:w-[240px] aspect-[2/3] bg-white/5 animate-pulse rounded-2xl mx-auto" />
          ))}
        </div>
      ) : !recommendations || recommendations.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
            <Sparkles className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3 font-display">Need More Data</h3>
          <p className="text-muted-foreground mb-8 max-w-md">
            Rate a few more movies to help our algorithm understand your taste and generate better recommendations!
          </p>
          <Link href="/" className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-bold transition-all">
            Rate More Movies
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
          {recommendations.map((rec, idx) => (
            <div key={rec.movie.id} className="flex justify-center">
              <MovieCard 
                movie={rec.movie} 
                predictedRating={rec.predictedRating} 
                index={idx}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
