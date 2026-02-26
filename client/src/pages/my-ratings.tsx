import { useActiveUser } from "@/hooks/use-active-user";
import { useUserRatings } from "@/hooks/use-ratings";
import { MovieCard } from "@/components/movie-card";
import { motion } from "framer-motion";
import { Star, Library } from "lucide-react";
import { Link } from "wouter";

export default function MyRatings() {
  const { activeUser } = useActiveUser();
  const { data: ratedItems, isLoading } = useUserRatings(activeUser?.id);

  if (!activeUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
          <Library className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-display font-bold text-white mb-4">Profile Required</h2>
        <p className="text-muted-foreground text-lg max-w-md mb-8">
          Please select a user profile from the top navigation to view your personal rating history.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 min-h-screen">
      <div className="mb-12 border-b border-white/10 pb-8">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 flex items-center gap-4">
          <Star className="w-10 h-10 text-primary fill-primary" />
          My Ratings
        </h1>
        <p className="text-lg text-muted-foreground">
          You've rated <strong className="text-white">{ratedItems?.length || 0}</strong> movies.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : !ratedItems || ratedItems.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center bg-card/50 rounded-3xl border border-white/5"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
            <Star className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3 font-display">No Ratings Yet</h3>
          <p className="text-muted-foreground mb-8 max-w-md">
            Start rating movies on the home page to build your personal library and unlock recommendations.
          </p>
          <Link href="/" className="px-8 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1">
            Browse Movies
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
          {ratedItems.map((item, idx) => (
            <div key={item.movie.id} className="flex justify-center">
              <MovieCard 
                movie={item.movie} 
                userScore={item.rating.score} 
                index={idx}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
