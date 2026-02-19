import { useState, useCallback, useEffect } from "react";
import SplashScreen from "@/components/SplashScreen";
import TellerOne from "@/components/TellerOne";
import TellerTwo from "@/components/TellerTwo";
import TellerThree from "@/components/TellerThree";
import { type VaultUser, logout } from "@/lib/vaultStore";

type AppScreen = "splash" | "teller1" | "teller2" | "teller3";
type Theme = "light" | "dark";

const Index = () => {
  const [screen, setScreen] = useState<AppScreen>("splash");
  const [currentUser, setCurrentUser] = useState<VaultUser | null>(null);
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("varies_theme");
    return (saved as Theme) || "dark";
  });

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    localStorage.setItem("varies_theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const handleSplashComplete = useCallback(() => setScreen("teller1"), []);

  const handleAuthenticated = useCallback((user: VaultUser, dest: "teller2" | "teller3") => {
    setCurrentUser(user);
    setScreen(dest);
  }, []);

  const handleNavigate = useCallback((dest: "teller2" | "teller3" | "logout") => {
    if (dest === "logout") {
      logout();
      setCurrentUser(null);
      setScreen("teller1");
    } else {
      setScreen(dest);
    }
  }, []);

  return (
    <>
      {screen === "splash" && <SplashScreen onComplete={handleSplashComplete} />}
      {screen === "teller1" && <TellerOne onAuthenticated={handleAuthenticated} />}
      {screen === "teller2" && currentUser && (
        <TellerTwo user={currentUser} onNavigate={handleNavigate} theme={theme} onThemeToggle={toggleTheme} />
      )}
      {screen === "teller3" && currentUser && (
        <TellerThree user={currentUser} onNavigate={handleNavigate} theme={theme} onThemeToggle={toggleTheme} />
      )}
    </>
  );
};

export default Index;
