import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, Lock, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login, isLoggingIn, isLoginError, identity, isInitializing } =
    useInternetIdentity();

  useEffect(() => {
    if (identity) {
      navigate({ to: "/admin" });
    }
  }, [identity, navigate]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.10 0.03 255) 0%, oklch(0.14 0.04 255) 50%, oklch(0.12 0.035 260) 100%)",
      }}
    >
      {/* Background glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 30%, oklch(0.18 0.06 250 / 40%) 0%, transparent 70%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full max-w-md"
        data-ocid="admin.login.modal"
      >
        <div
          className="rounded-2xl p-8"
          style={{
            background: "oklch(0.95 0.022 255 / 7%)",
            border: "1px solid oklch(0.95 0.022 255 / 14%)",
            backdropFilter: "blur(24px)",
            boxShadow: "0 24px 64px oklch(0 0 0 / 50%)",
          }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{
                background: "oklch(0.82 0.135 200 / 16%)",
                border: "1px solid oklch(0.82 0.135 200 / 25%)",
              }}
            >
              <Lock size={28} style={{ color: "oklch(0.82 0.135 200)" }} />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Admin Portal
            </h1>
            <p className="text-sm text-muted-foreground">
              Digital Notice Board System
            </p>
          </div>

          <div
            className="rounded-xl p-5 mb-6"
            style={{
              background: "oklch(0.95 0.022 255 / 5%)",
              border: "1px solid oklch(0.95 0.022 255 / 8%)",
            }}
          >
            <div className="flex items-start gap-3">
              <Zap
                size={16}
                className="flex-shrink-0 mt-0.5"
                style={{ color: "oklch(0.82 0.135 200)" }}
              />
              <div>
                <p className="text-sm font-medium text-foreground mb-1">
                  Secure Authentication
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Sign in with Internet Identity for passwordless,
                  cryptographically secure admin access.
                </p>
              </div>
            </div>
          </div>

          <Button
            data-ocid="admin.login.submit_button"
            onClick={() => login()}
            disabled={isLoggingIn || isInitializing}
            className="w-full h-12 text-sm font-semibold rounded-xl"
            style={{
              background: "oklch(0.82 0.135 200)",
              color: "oklch(0.12 0.04 255)",
            }}
          >
            {isLoggingIn || isInitializing ? (
              <Loader2 size={18} className="animate-spin mr-2" />
            ) : null}
            {isLoggingIn
              ? "Authenticating…"
              : isInitializing
                ? "Loading…"
                : "Sign In with Internet Identity"}
          </Button>

          {isLoginError && (
            <p
              data-ocid="admin.login.error_state"
              className="text-destructive text-xs text-center mt-3"
            >
              Authentication failed. Please try again.
            </p>
          )}

          <p className="text-center mt-4 text-xs text-muted-foreground">
            <a href="/" className="hover:text-foreground transition-colors">
              ← Back to Notice Board
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
