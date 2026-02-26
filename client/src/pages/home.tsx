import { useMovies } from "@/hooks/use-movies";
import { MovieCard } from "@/components/movie-card";
import { PlayCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useActiveUser } from "@/hooks/use-active-user";

export default function Home() {
  const { data: movies, isLoading, error } = useMovies();
  const { activeUser } = useActiveUser();

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-muted-foreground font-medium animate-pulse">Loading Cinematic Universe...</p>
      </div>
    );
  }

  if (error || !movies) {
    return (
      <div className="container mx-auto p-8 text-center text-destructive">
        <h2 className="text-2xl font-bold mb-2">Failed to load movies</h2>
        <p className="opacity-80">Please ensure the backend is running.</p>
      </div>
    );
  }

  // Group movies by genre
  const genres = Array.from(new Set(movies.map(m => m.genre)));
  const groupedMovies = genres.map(genre => ({
    genre,
    movies: movies.filter(m => m.genre === genre).sort((a, b) => Number(b.rating) - Number(a.rating))
  }));

  return (
    <div className="pb-24">
      {/* Hero Banner */}
      <section className="relative w-full h-[50vh] md:h-[70vh] flex items-center justify-center overflow-hidden">
        {/* landing page hero cinematic dramatic lighting */}
        <img 
          src="https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1920&q=80" 
          alt="Cinema" 
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background/50" />
        
        <div className="relative z-10 container mx-auto px-4 md:px-8 text-center md:text-left">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-primary font-semibold text-sm mb-6 uppercase tracking-widest">
              <PlayCircle className="w-4 h-4" /> Premiere Experience
            </span>
            <h1 className="text-5xl md:text-7xl font-bold font-display text-white mb-6 leading-tight text-shadow-md">
              Discover Your Next <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Obsession.</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-300 font-medium mb-8 max-w-xl text-shadow-sm">
              Explore our curated library of cinematic masterpieces. Rate your favorites and unlock personalized recommendations.
            </p>
            {!activeUser && (
              <p className="text-sm text-primary font-bold animate-pulse">
                ↑ Select a profile above to start rating
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Movie Rows */}
      <div className="container mx-auto px-4 md:px-8 -mt-20 md:-mt-32 relative z-20 space-y-12">
        {groupedMovies.map((group, groupIdx) => (
          <motion.section 
            key={group.genre}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-white capitalize tracking-wide">
                {group.genre}
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent ml-4"></div>
            </div>
            
            <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory no-scrollbar">
              {group.movies.map((movie, idx) => (
                <div key={movie.id} className="snap-start scroll-ml-8">
                  <MovieCard movie={movie} index={idx} />
                </div>
              ))}
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  );
}
