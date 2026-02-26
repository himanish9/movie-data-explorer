import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Film, UserCircle, Plus, ChevronDown } from "lucide-react";
import { useActiveUser } from "@/hooks/use-active-user";
import { useUsers, useCreateUser } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export function Header() {
  const [location] = useLocation();
  const { activeUser, setActiveUser } = useActiveUser();
  const { data: users, isLoading: usersLoading } = useUsers();
  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { toast } = useToast();
  
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("");

  const handleCreateUser = () => {
    if (!newUsername.trim()) return;
    
    createUser({ username: newUsername }, {
      onSuccess: (newUser) => {
        setActiveUser(newUser);
        setIsAddUserOpen(false);
        setNewUsername("");
        toast({ title: "Welcome!", description: `User ${newUser.username} created and selected.` });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/my-ratings", label: "My Ratings" },
    { href: "/recommendations", label: "Recommendations" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full glass-panel border-b-0 border-white/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Desktop Nav */}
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

          {/* User Selector */}
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="bg-white/5 border-white/10 hover:bg-white/10 text-white gap-2 rounded-full px-4">
                  <UserCircle className="w-4 h-4 text-primary" />
                  <span className="max-w-[100px] truncate">
                    {activeUser ? activeUser.username : "Select User"}
                  </span>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card/95 backdrop-blur-xl border-white/10 text-white">
                <DropdownMenuLabel>Switch Profile</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                
                {usersLoading ? (
                  <div className="p-2 text-sm text-muted-foreground text-center">Loading...</div>
                ) : users?.length === 0 ? (
                  <div className="p-2 text-sm text-muted-foreground text-center">No users found</div>
                ) : (
                  users?.map((u) => (
                    <DropdownMenuItem 
                      key={u.id}
                      onClick={() => setActiveUser(u)}
                      className={`cursor-pointer ${activeUser?.id === u.id ? "bg-primary/20 text-primary focus:bg-primary/30" : "focus:bg-white/10"}`}
                    >
                      {u.username}
                      {activeUser?.id === u.id && <span className="ml-auto text-xs opacity-70">Active</span>}
                    </DropdownMenuItem>
                  ))
                )}
                
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem 
                  onClick={() => setIsAddUserOpen(true)}
                  className="cursor-pointer text-primary focus:bg-primary/10 focus:text-primary gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create New User
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Nav Toggle could go here if needed, keeping it simple for now */}
          </div>
        </div>
      </header>

      {/* Create User Dialog */}
      <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white font-display">Create Profile</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Create a new user profile to start rating movies and getting recommendations.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Input 
              placeholder="Enter username..." 
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="bg-background border-white/10 text-white focus-visible:ring-primary focus-visible:border-primary"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateUser()}
            />
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAddUserOpen(false)} className="text-muted-foreground hover:text-white">
              Cancel
            </Button>
            <Button 
              onClick={handleCreateUser}
              disabled={isCreating || !newUsername.trim()}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              {isCreating ? "Creating..." : "Create & Switch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
