import React from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Analysis from './pages/Analysis';
import Generator from './pages/Generator';
import Palpites from './pages/Palpites';
import './App.css';

const Layout = () => {
  return (
    <div className="app-container">
      <Sidebar />
      <main>
        <Outlet />
      </main>
    </div>
  );
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <div style={{ padding: 20 }}><h1>Erro no Roteador</h1><p>Algo deu errado ao carregar a página.</p></div>,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: "analise",
        element: <Analysis />,
      },
      {
        path: "gerador",
        element: <Generator />,
      },
      {
        path: "palpites",
        element: <Palpites />,
      },
    ],
  },
]);

function App() {
  return (
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>
  );
}

export default App;
