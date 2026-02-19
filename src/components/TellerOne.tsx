import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { institutionTypes } from "@/lib/institutionDepartments";
import {
  registerUser,
  loginUser,
  generateVaultKey,
  type VaultUser,
} from "@/lib/vaultStore";
import variesLogo from "@/assets/varies-logo.png";

interface TellerOneProps {
  onAuthenticated: (user: VaultUser, destination: "teller2" | "teller3") => void;
}

type Step = "welcome" | "institution-ask" | "institution-select" | "login" | "register" | "route";

const TellerOne = ({ onAuthenticated }: TellerOneProps) => {
  const [step, setStep] = useState<Step>("welcome");
  const [isInstitution, setIsInstitution] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");

  // Form
  const [username, setUsername] = useState("");
  const [vaultKey, setVaultKey] = useState("");
  const [email, setEmail] = useState("");
  const [recoveryPin, setRecoveryPin] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  const [error, setError] = useState("");
  const [generatedKey, setGeneratedKey] = useState("");
  const [generatedInstKey, setGeneratedInstKey] = useState("");
  const [authenticatedUser, setAuthenticatedUser] = useState<VaultUser | null>(null);

  const handleInstitutionAnswer = (yes: boolean) => {
    setIsInstitution(yes);
    if (yes) {
      setStep("institution-select");
    } else {
      setStep("login");
    }
  };

  const handleInstitutionSelect = (type: string) => {
    setSelectedInstitution(type);
    setStep("login");
  };

  const handleLogin = () => {
    setError("");
    const result = loginUser(username, vaultKey);
    if (result.success && result.user) {
      setAuthenticatedUser(result.user);
      setStep("route");
    } else {
      setError(result.error || "Login failed");
    }
  };

  const handleRegister = () => {
    setError("");
    const key = generateVaultKey();
    const instKey = isInstitution ? generateVaultKey() : undefined;
    setGeneratedKey(key);
    if (instKey) setGeneratedInstKey(instKey);

    const user: VaultUser = {
      username,
      vaultKey: key,
      email,
      recoveryPin,
      isInstitution,
      institutionName: isInstitution ? institutionName : undefined,
      institutionType: isInstitution ? selectedInstitution : undefined,
      institutionVaultKey: instKey,
    };

    const result = registerUser(user);
    if (result.success) {
      setAuthenticatedUser(user);
      // After registration, go straight to teller 2
      setTimeout(() => onAuthenticated(user, "teller2"), 2000);
    } else {
      setError(result.error || "Registration failed");
    }
  };

  const pageVariants = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <motion.div
        className="teller-card w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-6">
          <img src={variesLogo} alt="VARIES" className="w-10 h-10 rounded-lg" />
          <div>
            <h2 className="text-lg font-bold text-vault-gold">Teller One</h2>
            <p className="text-xs text-muted-foreground">Authentication Core</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === "welcome" && (
            <motion.div key="welcome" {...pageVariants} className="space-y-6">
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold text-foreground">Welcome to VARIES</h3>
                <p className="text-sm text-muted-foreground">
                  Your secure vault banking database ecosystem
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => { setMode("login"); setStep("institution-ask"); }}
                  className="fluent-btn-primary text-sm"
                >
                  Login
                </button>
                <button
                  onClick={() => { setMode("register"); setStep("institution-ask"); }}
                  className="fluent-btn-secondary text-sm"
                >
                  Register
                </button>
              </div>
            </motion.div>
          )}

          {step === "institution-ask" && (
            <motion.div key="inst-ask" {...pageVariants} className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground text-center">
                Are you working under an institution?
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => handleInstitutionAnswer(true)} className="fluent-btn-primary text-sm">
                  Yes
                </button>
                <button onClick={() => handleInstitutionAnswer(false)} className="fluent-btn-secondary text-sm">
                  No
                </button>
              </div>
            </motion.div>
          )}

          {step === "institution-select" && (
            <motion.div key="inst-select" {...pageVariants} className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground text-center">
                Select your institution type
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {institutionTypes.map((inst) => (
                  <button
                    key={inst.key}
                    onClick={() => handleInstitutionSelect(inst.key)}
                    className={`rounded-xl border p-4 text-left transition-all duration-200 hover:border-primary hover:vault-glow-sm ${
                      selectedInstitution === inst.key
                        ? "border-primary bg-primary/10"
                        : "border-border bg-secondary/30"
                    }`}
                  >
                    <span className="text-2xl">{inst.icon}</span>
                    <p className="mt-1 text-sm font-medium text-foreground">{inst.label}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "login" && mode === "login" && (
            <motion.div key="login" {...pageVariants} className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Login</h3>
              {error && <p className="text-sm text-accent">{error}</p>}
              <input
                className="fluent-input w-full"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                className="fluent-input w-full"
                placeholder="Vault Key (6-digit PIN)"
                type="password"
                maxLength={6}
                value={vaultKey}
                onChange={(e) => setVaultKey(e.target.value)}
              />
              <button onClick={handleLogin} className="fluent-btn-primary w-full">
                Unlock Vault
              </button>
              <button
                onClick={() => { setMode("register"); setError(""); }}
                className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-center"
              >
                Don't have an account? Register
              </button>
            </motion.div>
          )}

          {step === "login" && mode === "register" && (
            <motion.div key="register" {...pageVariants} className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">
                {isInstitution ? "Institution Admin Registration" : "Registration"}
              </h3>
              {error && <p className="text-sm text-accent">{error}</p>}
              {generatedKey && (
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-1">
                  <p className="text-xs text-muted-foreground">Your Vault Key (save this!):</p>
                  <p className="text-2xl font-mono font-bold text-vault-gold tracking-widest">{generatedKey}</p>
                  {generatedInstKey && (
                    <>
                      <p className="text-xs text-muted-foreground mt-2">Institution Vault Key:</p>
                      <p className="text-2xl font-mono font-bold text-vault-gold tracking-widest">{generatedInstKey}</p>
                    </>
                  )}
                  <p className="text-xs text-accent mt-2">Redirecting to Teller Two...</p>
                </div>
              )}
              {!generatedKey && (
                <>
                  <input
                    className="fluent-input w-full"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                  {isInstitution && (
                    <input
                      className="fluent-input w-full"
                      placeholder="Institution Name"
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                    />
                  )}
                  <input
                    className="fluent-input w-full"
                    placeholder="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <input
                    className="fluent-input w-full"
                    placeholder="Recovery PIN"
                    maxLength={6}
                    value={recoveryPin}
                    onChange={(e) => setRecoveryPin(e.target.value)}
                  />
                  <button onClick={handleRegister} className="fluent-btn-primary w-full">
                    Create Vault Account
                  </button>
                  <button
                    onClick={() => { setMode("login"); setError(""); }}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-center"
                  >
                    Already have an account? Login
                  </button>
                </>
              )}
            </motion.div>
          )}

          {step === "route" && authenticatedUser && (
            <motion.div key="route" {...pageVariants} className="space-y-6">
              <div className="text-center space-y-1">
                <p className="text-sm text-muted-foreground">Welcome back,</p>
                <h3 className="text-xl font-bold text-vault-gold">{authenticatedUser.username}</h3>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => onAuthenticated(authenticatedUser, "teller2")}
                  className="fluent-btn-primary text-sm text-left flex items-center gap-3"
                >
                  <span className="text-xl">✏️</span>
                  <div>
                    <p className="font-semibold">Teller Two</p>
                    <p className="text-xs opacity-80">Database Creation & Editing</p>
                  </div>
                </button>
                <button
                  onClick={() => onAuthenticated(authenticatedUser, "teller3")}
                  className="fluent-btn-secondary text-sm text-left flex items-center gap-3"
                >
                  <span className="text-xl">📊</span>
                  <div>
                    <p className="font-semibold">Teller Three</p>
                    <p className="text-xs opacity-80">Analytics & Reports</p>
                  </div>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default TellerOne;
