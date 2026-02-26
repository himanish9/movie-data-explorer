import { useState } from "react";
import { Star, Play, Clapperboard } from "lucide-react";
import { motion } from "framer-motion";
import { Movie } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { useActiveUser } from "@/hooks/use-active-user";
import { useCreateRating } from "@/hooks/use-ratings";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";

interface MovieCardProps {
  movie: Movie;
  predictedRating?: number;
  userScore?: number;
  index?: number;
}

export function MovieCard({ movie, predictedRating, userScore, index = 0 }: MovieCardProps) {
  const { activeUser } = useActiveUser();
  const { mutate: rateMovie, isPending } = useCreateRating();
  const { toast } = useToast();
  const [isRateOpen, setIsRateOpen] = useState(false);
  const [score, setScore] = useState([userScore || 5]);

  const handleRate = () => {
    if (!activeUser) {
      toast({ title: "Profile Required", description: "Please verify your identity to rate movies.", variant: "destructive" });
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
        toast({ title: "Rating Saved", description: `You gave ${movie.title} ${score[0]}/10.` });
      }
    });
  };

  const genreToCategory: Record<string, string> = {
    "Comedy": "Funny",
    "Action": "Action",
    "Horror": "Horror",
    "Romance": "Love"
  };

  const fallbackImg = "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=500&q=80";

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="group relative flex-none w-[200px] md:w-[240px] aspect-[2/3] rounded-2xl overflow-hidden bg-card border border-white/5 shadow-xl hover:shadow-primary/20 transition-all duration-300"
      >
        <img
          src={fallbackImg}
          alt={movie.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <Badge className="bg-primary/90 text-white backdrop-blur-md border-0 uppercase tracking-tighter text-[10px] font-bold">
            {movie.genre}
          </Badge>
          <Badge variant="outline" className="bg-black/40 text-white backdrop-blur-md border-white/10 uppercase tracking-tighter text-[10px] font-bold">
            {genreToCategory[movie.genre] || "Movie"}
          </Badge>
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md border border-white/10">
            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
            <span className="text-xs font-bold text-white">{movie.rating}</span>
          </div>
          {predictedRating && (
            <div className="bg-primary/90 text-white text-[10px] font-bold px-2 py-1 rounded-md backdrop-blur-md">
              Rec: {predictedRating}
            </div>
          )}
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
          <Button size="icon" className="rounded-full w-12 h-12 bg-primary shadow-lg shadow-primary/40">
            <Play className="w-5 h-5 fill-white" />
          </Button>
        </div>

        <div className="absolute bottom-0 inset-x-0 p-4 flex flex-col justify-end">
          <h3 className="font-display font-bold text-lg text-white truncate leading-tight mb-3">
            {movie.title}
          </h3>
          <Button 
            onClick={handleRate}
            variant="secondary"
            className="w-full opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all"
          >
            {userScore ? `Rated: ${userScore}/10` : "Rate"}
          </Button>
        </div>
      </motion.div>

      <Dialog open={isRateOpen} onOpenChange={setIsRateOpen}>
        <DialogContent className="bg-card/95 backdrop-blur-xl border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clapperboard className="w-6 h-6 text-primary" />
              Rate "{movie.title}"
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Adjust the slider to set your score.
            </DialogDescription>
          </DialogHeader>
          <div className="py-8 flex flex-col items-center gap-8">
            <div className="text-6xl font-bold font-display">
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
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsRateOpen(false)}>Cancel</Button>
            <Button onClick={submitRating} disabled={isPending} className="bg-primary hover:bg-primary/90">
              {isPending ? "Submitting..." : "Submit Rating"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
