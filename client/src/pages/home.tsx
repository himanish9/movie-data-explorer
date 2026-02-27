import { useMovies } from "@/hooks/use-movies";
import { MovieCard } from "@/components/movie-card";
import { PlayCircle, Camera, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useActiveUser } from "@/hooks/use-active-user";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import * as faceapi from "face-api.js";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { data: movies, isLoading: moviesLoading } = useMovies();
  const { activeUser, setActiveUser } = useActiveUser();
  const [step, setStep] = useState<"login" | "verify" | "recommend">("login");
  const [nameInput, setNameInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (step === "login") {
      setNameInput("");
      setDetectedEmotion(null);
      setIsVerifying(false);
    }
  }, [step]);

  useEffect(() => {
    const loadModels = async () => {
      try {
        console.log("Loading models from /models...");
        // Use a more reliable way to load models, focusing on just detection and expressions first
        await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
        console.log("Loaded tinyFaceDetector");
        await faceapi.nets.faceExpressionNet.loadFromUri("/models");
        console.log("Loaded faceExpressionNet");
        
        // Try loading landmarks and recognition optionally to avoid blocking the whole app
        try {
          await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
          console.log("Loaded faceLandmark68Net");
          await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
          console.log("Loaded faceRecognitionNet");
        } catch (e) {
          console.warn("Optional models failed to load, but core detection is ready", e);
        }
        
        setIsModelsLoaded(true);
        console.log("Face models loaded successfully");
      } catch (err) {
        console.error("Error loading models", err);
        // Fallback for demo: if models fail, still allow "Start" but with a warning
        setIsModelsLoaded(true); 
        toast({ 
          title: "AI Analysis Limited", 
          description: "Mood detection is offline, but you can still explore movies!",
          variant: "destructive"
        });
      }
    };
    loadModels();
  }, []);

  const startCamera = async () => {
    if (!isModelsLoaded) {
      toast({ title: "Wait", description: "Models are still loading..." });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast({ title: "Camera Error", description: "Could not access webcam.", variant: "destructive" });
    }
  };

  const handleStart = () => {
    if (!nameInput.trim()) return;
    setStep("verify");
    startCamera();
  };

  const verifyFace = async () => {
    if (!videoRef.current) return;
    setIsVerifying(true);

    try {
      console.log("Starting face detection...");
      const detection = await faceapi.detectSingleFace(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions()
      ).withFaceExpressions();

      if (!detection) {
        toast({ title: "No Face Detected", description: "Please look at the camera.", variant: "destructive" });
        setIsVerifying(false);
        return;
      }

      console.log("Face detected, analyzing expressions...");
      const expressions = detection.expressions;
      const topEmotion = Object.entries(expressions).reduce((a, b) => a[1] > b[1] ? a : b)[0];
      setDetectedEmotion(topEmotion);
      
      console.log(`Emotion detected: ${topEmotion}. Navigating to recommendations...`);
      toast({ title: "Analysis Complete", description: `Detected mood: ${topEmotion}. Finding movies for you!` });
      
      // Short delay for visual feedback
      setTimeout(() => {
        setStep("recommend");
        const stream = videoRef.current?.srcObject as MediaStream;
        stream?.getTracks().forEach(t => t.stop());
      }, 1000);
      
    } catch (err) {
      console.error("Detection error:", err);
      setDetectedEmotion("neutral");
      setStep("recommend");
      toast({ title: "Analysis Error", description: "We couldn't analyze your mood, but here are some great movies!", variant: "destructive" });
    } finally {
      setIsVerifying(false);
    }
  };

  if (moviesLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading Cinematic Universe...</p>
      </div>
    );
  }

  // Filter recommendations based on emotion
  const getFilteredMovies = () => {
    if (!detectedEmotion) return movies || [];
    
    const emotion = detectedEmotion.toLowerCase();
    
    if (emotion === "happy") {
      // Recommend: Action, Romance
      return movies?.filter(m => m.genre === "Action" || m.genre === "Romance") || [];
    }
    
    if (emotion === "angry") {
      // Recommend: Comedy, Action, Romance
      // Note: "Love stories" maps to Romance in our data
      return movies?.filter(m => m.genre === "Comedy" || m.genre === "Action" || m.genre === "Romance") || [];
    }
    
    if (emotion === "neutral") {
      // Recommend: All (Action, Romance, Comedy)
      return movies?.filter(m => m.genre === "Action" || m.genre === "Romance" || m.genre === "Comedy") || [];
    }

    // Default fallback
    return movies || [];
  };

  const filteredMovies = getFilteredMovies();

  return (
    <div className="pb-24 bg-background min-h-screen text-white">
      <AnimatePresence mode="wait">
        {step === "login" && (
          <motion.div 
            key="login"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="flex items-center justify-center pt-32 px-4"
          >
            <Card className="w-full max-w-md bg-card/50 backdrop-blur-md border-white/10">
              <CardContent className="pt-6 space-y-6 text-center">
                <Film className="w-12 h-12 text-primary mx-auto mb-4" />
                <h2 className="text-3xl font-display font-bold">Welcome to CineMatch</h2>
                <p className="text-muted-foreground">Enter your name to begin your personalized experience.</p>
                <Input 
                  placeholder="Your Name" 
                  value={nameInput} 
                  onChange={(e) => setNameInput(e.target.value)}
                  className="bg-background/50 border-white/10"
                />
                <Button onClick={handleStart} className="w-full bg-primary hover:bg-primary/90" size="lg" disabled={!isModelsLoaded}>
                  {isModelsLoaded ? "Start Experience" : "Loading Models..."}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === "verify" && (
          <motion.div 
            key="verify"
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center pt-20 px-4 space-y-8"
          >
            <div className="relative rounded-2xl overflow-hidden border-4 border-primary/30 shadow-2xl shadow-primary/20 w-full max-w-xl aspect-video bg-black">
              <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
              {isVerifying && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    <p className="font-bold tracking-widest uppercase">Analyzing Face...</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col items-center gap-4">
              <h3 className="text-2xl font-display font-bold">Face Recognition</h3>
              <p className="text-muted-foreground">Position your face within the frame.</p>
              <Button onClick={verifyFace} disabled={isVerifying} size="lg" className="px-12 gap-2">
                <Camera className="w-5 h-5" /> Verify Identity
              </Button>
            </div>
          </motion.div>
        )}

        {step === "recommend" && (
          <motion.div 
            key="recommend"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="space-y-12"
          >
            <section className="relative w-full h-[40vh] flex items-center justify-center overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1920&q=80" 
                alt="Cinema" 
                className="absolute inset-0 w-full h-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
              <div className="relative z-10 container mx-auto px-8">
                <h1 className="text-4xl md:text-6xl font-bold font-display mb-4">
                  For You, {nameInput}
                </h1>
                <p className="text-xl text-primary font-medium">
                  We detect you are feeling <span className="underline decoration-2 underline-offset-4">{detectedEmotion}</span>.
                </p>
              </div>
            </section>

            <div className="container mx-auto px-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {filteredMovies.map((movie, idx) => (
                <MovieCard key={movie.id} movie={movie} index={idx} />
              ))}
            </div>
            <div className="container mx-auto px-8 py-8 flex justify-center">
              <Button 
                variant="outline" 
                size="lg" 
                onClick={() => setStep("login")}
                className="bg-white/5 border-white/10 hover:bg-white/10 text-white gap-2 rounded-full px-8"
              >
                Back to Start
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Film(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" />
      <path d="M17 3v18" />
      <path d="M3 7h4" />
      <path d="M3 11h4" />
      <path d="M3 15h4" />
      <path d="M17 7h4" />
      <path d="M17 11h4" />
      <path d="M17 15h4" />
    </svg>
  );
}
