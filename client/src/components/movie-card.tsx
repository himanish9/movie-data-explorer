import { useState } from "react";
import { Star, StarHalf, Plus, Clapperboard } from "lucide-react";
import { motion } from "framer-motion";
import type { Movie } from "@shared/schema";
import { useActiveUser } from "@/hooks/use-active-user";
import { useCreateRating } from "@/hooks/use-ratings";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface MovieCardProps {
  movie: Movie;
  predictedRating?: number;
  userScore?: number;
  index?: number;
}

export function MovieCard({ movie, predictedRating, userScore, index = 0 }: MovieCardProps) {
  const { activeUser } = useActiveUser();
  const { toast } = useToast();
  const { mutate: rateMovie, isPending } = useCreateRating();
  
  const [isRateOpen, setIsRateOpen] = useState(false);
  const [score, setScore] = useState([5]); // Default middle score

  const handleRate = () => {
    if (!activeUser) {
      toast({
        title: "Sign in required",
        description: "Please select or create a user to rate movies.",
        variant: "destructive"
      });
      return;
    }
    setIsRateOpen(true);
  };

  const submitRating = () => {
    if (!activeUser) return;
    
    rateMovie({
      userId: activeUser.id,
      movieId: movie.id,
      score: score[0]
    }, {
      onSuccess: () => {
        setIsRateOpen(false);
        toast({
          title: "Rating Submitted",
          description: `You rated ${movie.title} ${score[0]}/10`,
        });
      },
      onError: (err) => {
        toast({
          title: "Failed to rate",
          description: err.message,
          variant: "destructive"
        });
      }
    });
  };

  {/* generic cinema poster placeholder */}
  const fallbackImg = "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800&q=80";
  const displayImg = movie.imageUrl || fallbackImg;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.05 }}
        className="group relative flex-none w-[200px] md:w-[240px] aspect-[2/3] rounded-2xl overflow-hidden bg-card border border-white/5 shadow-xl hover:shadow-primary/20 hover:-translate-y-1 transition-all duration-300"
      >
        {/* Poster Image */}
        <img 
          src={displayImg} 
          alt={movie.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        
        {/* Top Right Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
          <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
            <Star className="w-3.5 h-3.5 fill-primary text-primary" />
            <span className="text-xs font-bold text-white">{movie.rating}</span>
          </div>
          
          {predictedRating && (
            <div className="flex items-center gap-1 bg-primary/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 shadow-lg">
              <StarHalf className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                Rec: {predictedRating.toFixed(1)}
              </span>
            </div>
          )}

          {userScore && (
            <div className="flex items-center gap-1 bg-accent/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                You: {userScore}/10
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="absolute bottom-0 inset-x-0 p-4 flex flex-col justify-end">
          <span className="text-[10px] font-bold tracking-widest uppercase text-primary/90 mb-1">
            {movie.genre}
          </span>
          <h3 className="text-base md:text-lg font-bold text-white leading-tight mb-3 line-clamp-2 text-shadow-md" style={{ fontFamily: 'var(--font-display)'}}>
            {movie.title}
          </h3>
          
          <button 
            onClick={handleRate}
            className="w-full py-2.5 bg-white/10 hover:bg-primary backdrop-blur-md border border-white/10 rounded-xl text-sm font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0"
          >
            {userScore ? "Update Rating" : "Rate Movie"}
          </button>
        </div>
      </motion.div>

      {/* Rate Dialog */}
      <Dialog open={isRateOpen} onOpenChange={setIsRateOpen}>
        <DialogContent className="sm:max-w-[425px] bg-card/95 backdrop-blur-xl border-white/10">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display text-white flex items-center gap-2">
              <Clapperboard className="w-6 h-6 text-primary" />
              Rate "{movie.title}"
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Share your thoughts on this {movie.genre.toLowerCase()} movie to improve your recommendations.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-8 flex flex-col items-center justify-center gap-8">
            <div className="text-6xl font-bold text-white font-display">
              {score[0]}<span className="text-2xl text-muted-foreground">/10</span>
            </div>
            
            <Slider
              defaultValue={[userScore || 5]}
              max={10}
              min={1}
              step={1}
              value={score}
              onValueChange={setScore}
              className="w-full"
            />
            
            <div className="flex w-full justify-between text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <span>Terrible</span>
              <span>Masterpiece</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsRateOpen(false)}>Cancel</Button>
            <Button 
              onClick={submitRating} 
              disabled={isPending}
              className="bg-primary hover:bg-primary/90 text-white border-none shadow-lg shadow-primary/25"
            >
              {isPending ? "Submitting..." : "Submit Rating"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
