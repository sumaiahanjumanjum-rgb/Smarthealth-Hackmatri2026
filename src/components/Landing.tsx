import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LoginForm, SignupForm } from "./AuthForms";
import { useEffect, useState } from "react";

export default function Landing() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const authMode = searchParams.get("auth"); // 'login' or 'signup' or null

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/medical-bg.png')" }}
      />
      <div className="absolute inset-0 z-10 bg-white/40 backdrop-blur-[2px]" />

      {/* Center Content */}
      <div className="relative z-20 text-center space-y-6 max-w-2xl px-4 flex flex-col items-center">
        {!authMode ? (
          <div className="animate-in fade-in zoom-in duration-700 space-y-6 flex flex-col items-center">
            <div className="flex flex-col items-center space-y-4">
              <img src="/logo.png" alt="SwasthyaCare Logo" className="h-32 md:h-48 object-contain drop-shadow-xl" />
              <h1 className="text-4xl md:text-5xl font-bold text-[#004a8f] tracking-tight">
                Swasthya<span className="text-[#3c842b]">Care</span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground font-medium">
                Instant doctor availability. <span className="text-foreground font-bold">Seamless care.</span>
              </p>
            </div>

            <div className="pt-8 flex flex-wrap gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => setSearchParams({ auth: "login" })}
                className="bg-primary hover:bg-primary/90 text-white font-bold px-12 rounded-full shadow-lg transition-all hover:scale-110 text-lg py-7"
              >
                Start Discovering
              </Button>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 w-full flex flex-col items-center">
            {authMode === "login" ? (
              <LoginForm onToggle={() => setSearchParams({ auth: "signup" })} />
            ) : (
              <SignupForm onToggle={() => setSearchParams({ auth: "login" })} />
            )}
            <Button 
              variant="link" 
              onClick={() => setSearchParams({})}
              className="mt-4 text-muted-foreground hover:text-primary font-medium"
            >
              ← Back to Home
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
