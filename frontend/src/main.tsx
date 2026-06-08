
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/index.css";
import { AuthProvider } from "@/modules/assistant/auth/AuthContext.jsx";

createRoot(document.getElementById("root")!).render(
	<AuthProvider>
		<App />
	</AuthProvider>
);
