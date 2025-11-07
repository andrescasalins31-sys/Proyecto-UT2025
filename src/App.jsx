import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import EstadoProyecto from "./components/EstadoProyecto";
import BuscadorViviendas from "./components/BuscadorViviendas";
import ListadoNoAptas from "./components/ListadoNoAptas";
import GeneradorNoAptas from "./components/GeneradorNoAptas";
import InformacionGeneral from "./components/InformacionGeneral";
import ReporteViviendas from "./components/ReporteViviendas";

import "./index.css";

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="sidebar">
          <div className="logos-container">
            <img
              src="/logos/logo_alcaldia.png"
              alt="Alcaldía de Barranquilla"
              className="logo-alcaldia"
            />
            
            <ul>
              <li><Link to="/informacion">Información General</Link></li>
              <li><Link to="/">Estado del Proyecto</Link></li>
              <li><Link to="/buscador">Buscador de Viviendas</Link></li>
              <li><Link to="/listado-no-aptas">Listado No Aptas</Link></li>
              <li><Link to="/generador">Informe No Aptas (PDF)</Link></li>
              <li><Link to="/reporte-viviendas">Reporte de Viviendas</Link></li>
            </ul>
            
          </div>

                                <img
            src="/logos/logo_contratista.png"
            alt="Unión Temporal Viviendas 2025"
            className="logo-contratista"
          />
        </nav>

        <main className="content">
          <Routes>
            <Route path="/informacion" element={<InformacionGeneral />} />
            <Route path="/" element={<EstadoProyecto />} />
            <Route path="/buscador" element={<BuscadorViviendas />} />
            <Route path="/listado-no-aptas" element={<ListadoNoAptas />} />
            <Route path="/generador" element={<GeneradorNoAptas />} />
            <Route path="/reporte-viviendas" element={<ReporteViviendas />} />

          </Routes>
        </main>
      </div>
    </Router>
  );
}

