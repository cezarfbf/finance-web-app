import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";
import { STATIC_MODE } from "./lib/appMode";
import { PersonalOverview } from "./pages/personal/PersonalOverview";
import { PersonalMonth } from "./pages/personal/PersonalMonth";
import { PersonalAgenda } from "./pages/personal/PersonalAgenda";
import { DataPage } from "./pages/DataPage";
import { EmpresaOverview } from "./pages/empresa/EmpresaOverview";
import { EmpresaMonth } from "./pages/empresa/EmpresaMonth";
import { EmpresaAgenda } from "./pages/empresa/EmpresaAgenda";
import { ultimoContexto } from "./finance/contexto";
import { AppLayout } from "./components/layout/AppLayout";
import { RequireAuth } from "./components/auth/RequireAuth";
import { Dashboard } from "./pages/Dashboard";
import { Holdings } from "./pages/Holdings";
import { Business } from "./pages/Business";
import { BusinessReportDetail } from "./pages/BusinessReportDetail";
import { Transactions } from "./pages/Transactions";
import { Login } from "./pages/Login";
import { SignUp } from "./pages/SignUp";
import { GoogleCallback } from "./pages/GoogleCallback";

/** Pessoal and Empresa areas: local data only (IndexedDB), same four sections each. */
const personalRoutes: RouteObject[] = [
  { path: "pessoal", element: <PersonalOverview /> },
  { path: "pessoal/mes", element: <PersonalMonth /> },
  { path: "pessoal/mes/:k", element: <PersonalMonth /> },
  { path: "pessoal/agenda", element: <PersonalAgenda /> },
  { path: "pessoal/dados", element: <DataPage /> },
  { path: "empresa", element: <EmpresaOverview /> },
  { path: "empresa/mes", element: <EmpresaMonth /> },
  { path: "empresa/mes/:k", element: <EmpresaMonth /> },
  { path: "empresa/agenda", element: <EmpresaAgenda /> },
  { path: "empresa/dados", element: <DataPage /> },
];

/** Static deploy: no login, no backend — only the Personal area. */
const staticRoutes: RouteObject[] = [
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to={`/${ultimoContexto()}`} replace /> },
      ...personalRoutes,
      { path: "*", element: <Navigate to={`/${ultimoContexto()}`} replace /> },
    ],
  },
];

const fullRoutes: RouteObject[] = [
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <SignUp />,
  },
  {
    path: "/auth/google/callback",
    element: <GoogleCallback />,
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: "/",
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: "dashboard", element: <Dashboard /> },
          { path: "holdings", element: <Holdings /> },
          { path: "transactions", element: <Transactions /> },
          { path: "business", element: <Business /> },
          { path: "business/:year/:month", element: <BusinessReportDetail /> },
          ...personalRoutes,
          // Legacy redirects so old links keep working.
          { path: "reports", element: <Navigate to="/business" replace /> },
          {
            path: "reports/:year/:month",
            element: <RedirectReportToBusiness />,
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(STATIC_MODE ? staticRoutes : fullRoutes);

import { useParams } from "react-router-dom";
function RedirectReportToBusiness() {
  const { year, month } = useParams();
  return <Navigate to={`/business/${year}/${month}`} replace />;
}
