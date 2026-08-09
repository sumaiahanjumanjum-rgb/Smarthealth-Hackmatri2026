import { ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Stethoscope, LogOut, User, LayoutDashboard, Github, Linkedin } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const dashboardPath = role === "doctor" ? "/doctor/dashboard" : role === "admin" ? "/admin" : role === "patient" ? "/patient/dashboard" : "/";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className={`sticky top-0 z-50 border-b ${!user ? 'bg-white/40 backdrop-blur-md border-white/20' : 'bg-card/80 backdrop-blur-sm'}`}>
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className={`flex items-center gap-2 font-bold text-xl shrink-0 ${!user ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <img src="/logo.png" alt="SwasthyaCare Logo" className="h-8 sm:h-10 object-contain" />
            <span className="text-gradient hidden sm:inline-block">SwasthyaCare</span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-4">
            {user ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate(dashboardPath)} className="px-2 sm:px-3">
                  <LayoutDashboard className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={handleSignOut} className="px-2 sm:px-3">
                  <LogOut className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </>
            ) : null }
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t py-8 mt-auto bg-card/50">
        <div className="container mx-auto px-4 flex flex-col items-center justify-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-6">
            <span className="font-medium text-foreground/80">Developed by Jasim Mushtaq</span>
            <div className="flex items-center gap-4">
              <a href="https://www.linkedin.com/in/jasim-mushtaq/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors flex items-center gap-1">
                <Linkedin className="h-4 w-4" />
                <span className="sr-only">LinkedIn</span>
              </a>
              <a href="https://github.com/jasimmushtaq" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors flex items-center gap-1">
                <Github className="h-4 w-4" />
                <span className="sr-only">GitHub</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
