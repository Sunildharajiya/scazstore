
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";

import { initializeAuth } from "../../services/accountApi.js";

import Nav from "../components/NavBar.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import DemoNotice from "../components/DemoNotice.jsx";

export const RootLayout = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const authenticated = await initializeAuth();

        if (active) {
          setIsLoggedIn(authenticated);
        }
      } catch (error) {
        console.error("Session restoration failed:", error);

        if (active) {
          setIsLoggedIn(false);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">
          Restoring your session...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Nav isLoggedIn={isLoggedIn} />

      <main className="flex-1">
        <Outlet context={{ setIsLoggedIn }} />
      </main>

      <SiteFooter />
      <DemoNotice />
    </div>
  );
};
