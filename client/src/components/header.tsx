import { Link, useLocation } from "wouter";
import { Film } from "lucide-react";

export function Header() {
  const [location] = useLocation();
  
  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/my-ratings", label: "My Ratings" },
    { href: "/recommendations", label: "Recommendations" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b-0 border-white/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors">
            <Film className="w-7 h-7" />
            <span className="font-display font-bold text-xl tracking-tight text-white hidden sm:inline-block">CineMatch</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === link.href ? "text-primary font-bold" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
