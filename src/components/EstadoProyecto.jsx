import React, { useEffect, useState } from "react";

export default function EstadoProyecto() {
  const [data, setData] = useState([]);
  const [totales, setTotales] = useState(null);
  const [barrioSeleccionado, setBarrioSeleccionado] = useState(null);
  const [beneficiarios, setBeneficiarios] = useState([]);
  const [filtro, setFiltro] = useState("");

  // === Cargar datos principales (resumen por barrio) ===
  useEffect(() => {
    fetch("http://localhost:4000/estado-proyecto")
      .then((res) => res.json())
      .then(({ resumen, totales }) => {
        setData(resumen);
        setTotales(totales);
      })
      .catch((err) => console.error("Error cargando datos:", err));
  }, []);

  // === Consultar beneficiarios por barrio ===
  const verBeneficiarios = (barrio) => {
    setBarrioSeleccionado(barrio);
    fetch(`http://localhost:4000/beneficiarios?barrio=${encodeURIComponent(barrio)}`)
      .then((res) => res.json())
      .then((data) => setBeneficiarios(data))
      .catch((err) => console.error("Error cargando beneficiarios:", err));
  };

  const regresar = () => {
    setBarrioSeleccionado(null);
    setBeneficiarios([]);
    setFiltro("");
  };

  const exportarExcel = () => {
    window.open("http://localhost:4000/exportar-excel", "_blank");
  };

  const exportarPDF = () => {
    window.open("http://localhost:4000/exportar-pdf", "_blank");
  };

  // === Función para formatear fechas ===
  const formatearFecha = (valor) => {
    if (!valor) return "";
    if (typeof valor === "string" && valor.startsWith("Date(")) {
      const partes = valor.match(/Date\((\d+),(\d+),(\d+)\)/);
      if (partes) {
        const [, anio, mes, dia] = partes;
        const fecha = new Date(anio, mes, dia);
        return fecha.toLocaleDateString("es-CO");
      }
    }
    return valor;
  };

  // === FILTRO LOCAL DE BENEFICIARIOS ===
  const beneficiariosFiltrados = beneficiarios.filter((b) => {
    const texto = filtro.toLowerCase();
    return (
      b.Nombre?.toLowerCase().includes(texto) ||
      b.Documento?.toString().includes(texto)
    );
  });

  // ===============================
  // === VISTA: BENEFICIARIOS ===
  // ===============================
  if (barrioSeleccionado) {
    return (
      <div className="estado-container">
        <h2>🏘️ Beneficiarios del barrio {barrioSeleccionado}</h2>
        <button onClick={regresar} className="btn-regresar">
          ⬅️ Regresar a barrios
        </button>

        <div className="buscador-beneficiarios">
          <input
            type="text"
            placeholder="🔎 Buscar por nombre o cédula..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Cédula</th>
              <th>Dirección</th>
              <th>Fecha de Visita</th>
              <th>Apta / No Apta</th>
              <th>Fecha Levantamiento</th>
            </tr>
          </thead>
          <tbody>
            {beneficiariosFiltrados.length > 0 ? (
              beneficiariosFiltrados.map((b, i) => (
                <tr key={i}>
                  <td>{b.Nombre}</td>
                  <td>{b.Documento}</td>
                  <td>{b.Direccion}</td>
                  <td>{formatearFecha(b.FechaVisita)}</td>
                  <td>{b.Apta}</td>
                  <td>{formatearFecha(b.Levantamiento)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "left" }}>
                  No se encontraron resultados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  // ===============================
  // === VISTA: ESTADO GENERAL ===
  // ===============================
  return (
    <div className="estado-container">
      <h2>📊 Estado del Proyecto</h2>

      <div className="botones-exportar">
        <button onClick={exportarExcel}>📗 Exportar Excel</button>
        <button onClick={exportarPDF}>📄 Exportar PDF</button>
      </div>
       <a
          href="https://barranquilla.maps.arcgis.com/apps/webappviewer/index.html?id=0f9d06f5d6694342b497b86522f5e5b9"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-mapa"
        >
          🌍 Ver mapa de viviendas
        </a>

      <table>
        <thead>
          <tr>
            <th>Barrio</th>
            <th>Designadas</th>
            <th>Visitadas</th>
            <th>No Aptas</th>
            <th>Con Levantamiento</th>
          </tr>
        </thead>
        <tbody>
          {data.map((b, i) => (
            <tr key={i}>
              <td
                style={{ cursor: "pointer", color: "blue" }}
                onClick={() => verBeneficiarios(b.Barrio)}
              >
                {b.Barrio}
              </td>
              <td>{b.ViviendasDesignadas === 0 ? "" : b.ViviendasDesignadas}</td>
              <td>{b.ViviendasVisitadas === 0 ? "" : b.ViviendasVisitadas}</td>
              <td>{b.ViviendasNoAptas === 0 ? "" : b.ViviendasNoAptas}</td>
              <td>{b.ViviendasLevantamiento === 0 ? "" : b.ViviendasLevantamiento}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {totales && (
        <div className="totales">
          <h3>Resumen General</h3>
          <p>🏘️ Designadas: {totales.ViviendasDesignadas}</p>
          <p>📅 Visitadas: {totales.ViviendasVisitadas}</p>
          <p>🚫 No Aptas: {totales.ViviendasNoAptas}</p>
          <p>📋 Con Levantamiento: {totales.ViviendasLevantamiento}</p>
        </div>
      )}

    </div>
  );
}
