"use client";

import { useState, useEffect } from "react";
import { enableMockAuth, disableMockAuth, isMockAuthEnabled } from "@/lib/mockAuth";
import { useRouter } from "next/navigation";

/**
 * Development tool - Toggle mock mode to preview designs without backend
 * Add this to any page: <MockModeToggle />
 */
export default function MockModeToggle() {
  const [isMockMode, setIsMockMode] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMockMode(isMockAuthEnabled());
  }, []);

  const toggleMockMode = () => {
    if (isMockMode) {
      disableMockAuth();
      setIsMockMode(false);
      router.push("/");
    } else {
      enableMockAuth();
      setIsMockMode(true);
      router.push("/user/dashboard");
    }
  };

  // Only show in development
  if (process.env.NODE_ENV === "production") return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        zIndex: 9999,
      }}
    >
      {!isVisible ? (
        <button
          onClick={() => setIsVisible(true)}
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "rgba(201,168,76,0.9)",
            border: "2px solid rgba(201,168,76,1)",
            color: "#000",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          }}
          title="Toggle Mock Mode"
        >
          🎨
        </button>
      ) : (
        <div
          style={{
            background: "linear-gradient(135deg, rgba(20,18,6,0.98) 0%, rgba(12,11,6,0.98) 100%)",
            border: "1px solid rgba(201,168,76,0.4)",
            borderRadius: 12,
            padding: "16px 20px",
            minWidth: 260,
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "14px",
                color: "var(--g-gold)",
                letterSpacing: "0.08em",
              }}
            >
              DESIGN PREVIEW MODE
            </span>
            <button
              onClick={() => setIsVisible(false)}
              style={{
                background: "none",
                border: "none",
                color: "var(--g-muted)",
                cursor: "pointer",
                fontSize: "18px",
                padding: 0,
                width: 24,
                height: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ×
            </button>
          </div>
          
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              color: "var(--g-text)",
              lineHeight: 1.5,
              marginBottom: 14,
            }}
          >
            {isMockMode
              ? "Using fake data to preview designs without backend"
              : "Enable to view all pages with mock data"}
          </p>

          <button
            onClick={toggleMockMode}
            style={{
              width: "100%",
              fontFamily: "var(--font-body)",
              fontSize: "12px",
              fontWeight: 600,
              letterSpacing: "0.05em",
              background: isMockMode
                ? "rgba(139,32,32,0.3)"
                : "var(--g-gold)",
              color: isMockMode ? "#ff6b6b" : "#000",
              border: isMockMode
                ? "1px solid rgba(139,32,32,0.5)"
                : "1px solid var(--g-gold)",
              borderRadius: 6,
              padding: "10px 16px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {isMockMode ? "🔴 DISABLE MOCK MODE" : "🟢 ENABLE MOCK MODE"}
          </button>

          {isMockMode && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                color: "var(--g-muted)",
                lineHeight: 1.4,
                marginTop: 10,
                textAlign: "center",
              }}
            >
              Click above to exit and return to login
            </p>
          )}
        </div>
      )}
    </div>
  );
}
