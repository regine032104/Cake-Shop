import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ShopProvider } from "./context/ShopContext";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ShopProvider>
          <App />
          <Toaster
            position="top-center"
            gutter={10}
            toastOptions={{
              duration: 3200,
              style: {
                background: "#49332C",
                color: "#FFF8F0",
                borderRadius: "4px",
                fontFamily: "DM Sans, sans-serif",
                fontSize: "0.9rem",
                padding: "12px 16px",
                boxShadow: "0 18px 40px -18px rgb(73 51 44 / .6)",
              },
              success: { iconTheme: { primary: "#D4B483", secondary: "#49332C" } },
              error: { iconTheme: { primary: "#DCA9AC", secondary: "#49332C" } },
            }}
          />
        </ShopProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
