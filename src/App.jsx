import React from "react";
import { useLocation } from "react-router-dom";
import RouterConfig from "./route/Router";
import { useUser } from "./contexts/UserContext";

function App() {
  const location = useLocation();
  const { user, logout, login } = useUser();
  const isLoggedIn = !!user;
  const role = user?.role || null;
  console.log("Current location:", location.pathname, "User role:", role);

  return (
    <>
      <RouterConfig
        isLoggedIn={isLoggedIn}
        role={role}
        handleLogin={login}
        handleLogout={logout}
      />
    </>
  );
}

export default App;
