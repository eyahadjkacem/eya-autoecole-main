import { createBrowserRouter } from "react-router";
import { Login } from "./components/Login";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { SecretaireDashboard } from "./components/secretaire/SecretaireDashboard";
import { MoniteurDashboard } from "./components/moniteur/MoniteurDashboard";
import { FormateurDashboard } from "./components/formateur/FormateurDashboard";
import { EleveDashboard } from "./components/eleve/EleveDashboard";
import ConfigurationPlanning from "./pages/admin/ConfigurationPlanning";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/admin",
    Component: AdminDashboard,
  },
  {
    path: "/admin/configuration",
    Component: ConfigurationPlanning,
  },
  {
    path: "/secretaire",
    Component: SecretaireDashboard,
  },
  {
    path: "/moniteur",
    Component: MoniteurDashboard,
  },
  {
    path: "/formateur",
    Component: FormateurDashboard,
  },
  {
    path: "/eleve",
    Component: EleveDashboard,
  },
]);
