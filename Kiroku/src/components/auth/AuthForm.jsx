import React, { useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionTemplate,
  useMotionValue,
} from "framer-motion";
import { Mail, Lock, User, ArrowRight, Sparkles, Loader2 } from "lucide-react";

// --- MOUSE-REACTIVE BACKGROUND ---
const InteractiveBackground = () => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      className="absolute inset-0 z-0 overflow-hidden bg-zinc-950"
      onMouseMove={handleMouseMove}
    >
      {/* Dynamic Spotlight */}
      <motion.div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
                    radial-gradient(
                        600px circle at ${mouseX}px ${mouseY}px,
                        rgba(255, 255, 255, 0.04),
                        transparent 80%
                    )
                `,
        }}
      />

      {/* Rich Ambient Gradients (Bento Style) */}
      {/* Warm Orb */}
      <div className="absolute top-[-20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-orange-500/10 blur-[120px] mix-blend-screen animate-pulse duration-4000" />
      {/* Cool Orb */}
      <div className="absolute bottom-[-20%] left-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px] mix-blend-screen animate-pulse duration-6000" />

      {/* Noise Texture Overlay */}
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'url("https://grainy-gradients.vercel.app/noise.svg")',
          filter: "contrast(120%) brightness(100%)",
        }}
      />
    </div>
  );
};

// --- FLUID TEXT REVEAL ---
const FluidText = ({ text, className, delay = 0 }) => {
  // Ultra-smooth "Bento" ease
  const fluidEase = [0.25, 1, 0.35, 1];

  const words = text.split(" ");
  return (
    <motion.h2
      className={`${className} flex flex-wrap gap-x-2.5 px-0.5`}
      aria-label={text}
    >
      {words.map((word, i) => (
        <span
          key={`${text}-${i}`}
          className="inline-block overflow-hidden pb-2"
        >
          <motion.span
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{
              duration: 1.2,
              ease: fluidEase,
              delay: delay + i * 0.05,
            }}
            className="inline-block bg-linear-to-br from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
};

// --- INPUT FIELD ---
const InputField = ({ icon: Icon, ...props }) => {
  return (
    <div className="group relative">
      {/* Glow Bottom Border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-zinc-800 transition-all duration-500 group-focus-within:bg-zinc-200/50" />

      <div className="relative flex items-center bg-transparent">
        <Icon className="absolute left-0 h-4 w-4 text-zinc-600 transition-colors duration-300 group-focus-within:text-zinc-200" />
        <input
          {...props}
          className="w-full bg-transparent py-3 pl-8 pr-4 text-sm font-medium text-zinc-100 placeholder-zinc-700 outline-none transition-all placeholder:transition-opacity focus:placeholder:opacity-0"
        />
      </div>
    </div>
  );
};

export default function AuthForm({
  onLogin,
  onRegister,
  onResetPassword,
  onConfirmReset,
  errorMessage,
}) {
  const [view, setView] = useState("login"); // 'login' | 'register' | 'forgot'
  const [isLoading, setIsLoading] = useState(false);
  const [localMessage, setLocalMessage] = useState(""); // For success messages (like "Link sent")

  const isLogin = view === "login";
  const isRegister = view === "register";
  const isForgot = view === "forgot";
  const isReset = view === "reset";

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    otp: "",
    newPassword: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setLocalMessage("");

    try {
      if (isLogin) {
        await onLogin?.(formData.email, formData.password);
      } else if (isRegister) {
        await onRegister?.(formData);
      } else if (isForgot) {
        const result = await onResetPassword?.(formData.email);
        if (result?.success) {
          setLocalMessage(result.message);
          setView("reset");
        }
      } else if (isReset) {
        const result = await onConfirmReset?.(
          formData.email,
          formData.otp,
          formData.newPassword,
        );
        if (result?.success) {
          setLocalMessage(result.message);
          setTimeout(() => setView("login"), 2000);
        }
      }
    } catch (err) {
      console.error(err);
    }

    setIsLoading(false);
  };

  return (
    <div className="relative flex min-h-[550px] w-full max-w-[1000px] overflow-hidden rounded-4xl border border-zinc-800/50 bg-zinc-950 shadow-2xl backdrop-blur-3xl">
      {/* 1. BRANDING SIDEBAR (Left) */}
      <div className="group relative hidden w-5/12 flex-col justify-between overflow-hidden p-12 md:flex border-r border-zinc-900/50">
        <InteractiveBackground />

        {/* Japanese Watermark */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 select-none pointer-events-none overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.span
              key={view}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 0.5, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="block text-[12rem] font-black text-zinc-950/80 [writing-mode:vertical-rl] blur-[2px] leading-none font-serif"
            >
              {isLogin
                ? "接続"
                : isRegister
                  ? "登録"
                  : isForgot
                    ? "復旧"
                    : "再生"}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="relative z-10 w-full mb-auto mt-2">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-[0.2em] text-zinc-300 uppercase">
              KIROKU
            </span>
          </div>

          <div className="mt-8 space-y-2">
            <div className="min-h-20 w-full relative">
              <AnimatePresence mode="wait">
                {isLogin && (
                  <FluidText
                    key="login-head"
                    text="Welcome back."
                    className="text-5xl font-serif font-medium leading-[1.1] tracking-tight"
                  />
                )}
                {isRegister && (
                  <FluidText
                    key="reg-head"
                    text="Join the archive."
                    className="text-5xl font-serif font-medium leading-[1.1] tracking-tight"
                  />
                )}
                {isForgot && (
                  <FluidText
                    key="forgot-head"
                    text="Access Recovery."
                    className="text-5xl font-serif font-medium leading-[1.1] tracking-tight"
                  />
                )}
                {isReset && (
                  <FluidText
                    key="reset-head"
                    text="Secure Link."
                    className="text-5xl font-serif font-medium leading-[1.1] tracking-tight"
                  />
                )}
              </AnimatePresence>
            </div>

            <div className="h-42 relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={view}
                  initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                  animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                  transition={{
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                    delay: 0.2,
                  }}
                  className="text-sm font-medium leading-relaxed text-zinc-400/80 absolute max-w-[90%]"
                >
                  {isLogin
                    ? "Resume your collection. Authenticate to access your clinical records."
                    : isRegister
                      ? "Begin your verification journey. Contribute to the collective database."
                      : isForgot
                        ? "Initiate identity restoration protocol. A verification link will be sent to your registered channel."
                        : "Enter the secure token and establish new credentials."}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Glass Card at Bottom */}
        {/* Location Coordinates */}
        <div className="relative z-10 mt-auto">
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-zinc-500 font-mono">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 duration-1000"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            </span>
            <p className="font-bold text-zinc-400">
              27° 15&apos; 07.6&quot; N 94° 54&apos; 30.2&quot; E
            </p>
          </div>
        </div>
      </div>

      {/* 2. FORM AREA (Right) */}
      <div className="flex w-full flex-col justify-center bg-zinc-950 p-10 md:w-7/12 md:p-20 relative">
        <div className="mx-auto w-full max-w-xs relative z-10">
          <div className="mb-12 flex items-center justify-between h-[32px]">
            <AnimatePresence mode="wait">
              {isLogin ? (
                <FluidText
                  key="login-form-title"
                  text="Sign In"
                  className="text-2xl font-bold tracking-tight absolute left-0"
                />
              ) : isRegister ? (
                <FluidText
                  key="reg-form-title"
                  text="Register"
                  className="text-2xl font-bold tracking-tight absolute left-0"
                />
              ) : (
                <FluidText
                  key="forgot-form-title"
                  text={isReset ? "New Credentials" : "Recovery"}
                  className="text-2xl font-bold tracking-tight absolute left-0"
                />
              )}
            </AnimatePresence>

            <button
              onClick={() => {
                setLocalMessage(""); // Clear local message on switch
                if (isForgot) setView("login");
                else if (isLogin) setView("register");
                else setView("login");
              }}
              className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500 transition-colors hover:text-zinc-200 ml-auto cursor-pointer"
            >
              <span>
                {isForgot
                  ? "Return to Login"
                  : isLogin
                    ? "Create Account"
                    : "Log In"}
              </span>
              <ArrowRight className="h-3 w-3 transition-transform duration-500 group-hover:translate-x-1" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            {(errorMessage || localMessage) && (
              <motion.div
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: "auto", scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
                className="mb-8"
              >
                <div
                  className={`relative overflow-hidden rounded-xl border border-dashed p-4 backdrop-blur-sm ${
                    errorMessage
                      ? "border-red-500/30 bg-red-500/5"
                      : "border-emerald-500/30 bg-emerald-500/5"
                  }`}
                >
                  {/* Scanline Effect */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-[0.03]"
                    style={{
                      backgroundImage:
                        "linear-gradient(transparent 50%, #000 50%)",
                      backgroundSize: "100% 4px",
                    }}
                  />

                  <div className="flex items-center gap-4 relative z-10">
                    {/* Icon Box */}
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border shadow-lg ${
                        errorMessage
                          ? "border-red-500/20 bg-linear-to-b from-red-500/10 to-red-500/5 text-red-400 shadow-red-500/10"
                          : "border-emerald-500/20 bg-linear-to-b from-emerald-500/10 to-emerald-500/5 text-emerald-400 shadow-emerald-500/10"
                      }`}
                    >
                      {errorMessage ? (
                        <span className="text-lg font-bold">!</span>
                      ) : (
                        <Sparkles size={18} />
                      )}
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-1.5 w-1.5 rounded-full ${
                            errorMessage
                              ? "bg-red-500 animate-pulse"
                              : "bg-emerald-500 animate-pulse"
                          }`}
                        />
                        <span
                          className={`text-[10px] font-black uppercase tracking-widest ${
                            errorMessage ? "text-red-400" : "text-emerald-400"
                          }`}
                        >
                          {errorMessage ? "System Alert" : "Notification"}
                        </span>
                      </div>

                      <span
                        className={`text-xs font-medium leading-relaxed font-mono truncate w-full ${
                          errorMessage
                            ? "text-red-200/80"
                            : "text-emerald-200/80"
                        }`}
                      >
                        {errorMessage === "Invalid API key"
                          ? "Configuration Error: Invalid API Key"
                          : errorMessage || localMessage}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {isRegister && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <InputField
                      icon={User}
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First Name"
                      required
                    />
                    <InputField
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                      icon={() => null}
                      style={{ paddingLeft: "0" }}
                      required
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <InputField
              icon={Mail}
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              type="email"
              required
            />

            <AnimatePresence mode="wait">
              {!isForgot && !isReset && (
                <motion.div
                  initial={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-6">
                    <InputField
                      icon={Lock}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Password"
                      type="password"
                      required
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {isReset && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-6"
                >
                  <InputField
                    icon={Sparkles}
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    placeholder="Enter 6-Digit Code"
                    required
                    maxLength={6}
                  />
                  <InputField
                    icon={Lock}
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="New Password"
                    type="password"
                    required
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Forgot Password Link (Only in Login view) */}
            {isLogin && (
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setView("forgot")}
                  className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.005 }}
              whileTap={{ scale: 0.995 }}
              disabled={isLoading}
              className="group relative mt-10 w-full overflow-hidden rounded-xl bg-zinc-100 py-4 text-xs font-bold text-zinc-950 uppercase tracking-widest transition-all hover:bg-white hover:shadow-[0_0_40px_rgba(255,255,255,0.15)] disabled:opacity-70 cursor-pointer"
            >
              <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-linear-to-r from-transparent via-white/80 to-transparent z-20" />
              <span className="relative z-10 flex items-center justify-center gap-2">
                {isLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : isLogin ? (
                  "Initialize Session"
                ) : isRegister ? (
                  "Create Record"
                ) : isForgot ? (
                  "Send Recovery Link"
                ) : (
                  "Update Credentials"
                )}
              </span>
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
}
