import React, { useState, useEffect } from "react";

export default function ReporteVivienda() {
  const [barrios, setBarrios] = useState([]);
  const [barrioSeleccionado, setBarrioSeleccionado] = useState("");
  const [viviendas, setViviendas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [coincidencias, setCoincidencias] = useState([]);
  const [viviendaSeleccionada, setViviendaSeleccionada] = useState(null);
  const [fechaVisita, setFechaVisita] = useState("");
  const [apta, setApta] = useState("");
  const [concepto, setConcepto] = useState("");
  const [mensaje, setMensaje] = useState("");

  // === 1️⃣ Cargar lista de barrios desde el backend ===
  useEffect(() => {
    fetch("http://localhost:4000/estado-proyecto")
      .then((res) => res.json())
      .then((data) => {
        const lista = (data.resumen || data)
          .map((b) => b.Barrio)
          .filter((b) => b && b.trim() !== "")
          .sort((a, b) => a.localeCompare(b));
        setBarrios(lista);
      })
      .catch((err) => console.error("Error cargando barrios:", err));
  }, []);


  // === 2️⃣ Cargar todas las viviendas del Google Sheet ===
  useEffect(() => {
    const SHEET_URL =
      "https://docs.google.com/spreadsheets/d/1qFkHtTXy3bv_eswbVnVyCDSQ6QN3bsZMiZ3mTx_s2S4/gviz/tq?tqx=out:json&sheet=Casas";

    fetch(SHEET_URL)
      .then((res) => res.text())
      .then((text) => {
        const json = JSON.parse(text.substr(47).slice(0, -2));
        const rows = json.table.rows.map((r) => r.c.map((c) => (c ? c.v : "")));
        const headers = json.table.cols.map((c) => c.label.trim().toLowerCase());

        const data = rows.map((row) => {
          const obj = {};
          headers.forEach((h, i) => (obj[h] = row[i]));
          return obj;
        });

        setViviendas(data);
      })
      .catch((err) => console.error("Error cargando viviendas:", err));
  }, []);

  // === 3️⃣ Buscar dentro del barrio seleccionado ===
  const handleBuscar = (valor) => {
    setBusqueda(valor);
    setViviendaSeleccionada(null);

    if (!barrioSeleccionado || valor.trim().length < 2) {
      setCoincidencias([]);
      return;
    }

    const term = valor.toLowerCase();
    const esNumero = /^[0-9]+$/.test(term);

    const filtradas = viviendas.filter((v) => {
      const barrio = (v["barrio"] || "").toLowerCase();
      const nombre = (v["nombre completo"] || "").toLowerCase();
      const documento = (v["c.c"] || "").toString();

      const coincideBarrio = barrio === barrioSeleccionado.toLowerCase();
      const coincideBusqueda = esNumero
        ? documento.startsWith(term)
        : nombre.includes(term);

      return coincideBarrio && coincideBusqueda;
    });

    setCoincidencias(filtradas.slice(0, 8));
  };

  // === 4️⃣ Seleccionar vivienda ===
  const seleccionarVivienda = (v) => {
    setViviendaSeleccionada(v);
    setBusqueda(`${v["nombre completo"]} (${v["c.c"]})`);
    setCoincidencias([]);
  };

  // === 5️⃣ Enviar actualización al backend ===
  const enviarReporte = async () => {
    if (!viviendaSeleccionada) {
      setMensaje("⚠️ Selecciona una vivienda antes de registrar el reporte.");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/actualizar-vivienda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documento: viviendaSeleccionada["c.c"],
          fechaVisita,
          apta,
          concepto,
        }),
      });

      const text = await res.text();
      setMensaje(text);
      setFechaVisita("");
      setApta("");
      setConcepto("");

    } catch (error) {
      console.error("Error actualizando vivienda:", error);
      setMensaje("❌ Error al guardar los datos en Google Sheets.");
    }
  };

  return (
    <div className="reporte-container">
      <h2>🏠 Reporte de Viviendas</h2>

      {/* === Selección de barrio === */}
      <label>Seleccionar barrio:</label>
      <select
        value={barrioSeleccionado}
        onChange={(e) => {
          setBarrioSeleccionado(e.target.value);
          setBusqueda("");
          setViviendaSeleccionada(null);
          setCoincidencias([]);
        }}
      >
        <option value="">-- Seleccionar Barrio --</option>
        {barrios.map((b, i) => (
          <option key={i} value={b}>
            {b}
          </option>
        ))}
      </select>

      {/* === Buscador === */}
      {barrioSeleccionado && (
        <div className="buscador">
          <label>Buscar por nombre o cédula:</label>
          <input
            type="text"
            placeholder="Escribe nombre o número de documento..."
            value={busqueda}
            onChange={(e) => handleBuscar(e.target.value)}
          />

          {coincidencias.length > 0 && (
            <ul className="lista-desplegable">
              {coincidencias.map((v, i) => (
                <li key={i} onClick={() => seleccionarVivienda(v)}>
                  {v["nombre completo"]} — {v["c.c"]}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* === Información de la vivienda seleccionada === */}
      {viviendaSeleccionada && (
        <div className="info-vivienda">
          <h3>📋 Información del Beneficiario</h3>
          <p>
            <strong>Nombre:</strong> {viviendaSeleccionada["nombre completo"]}
          </p>
          <p>
            <strong>Cédula:</strong> {viviendaSeleccionada["c.c"]}
          </p>
          <p>
            <strong>Barrio:</strong> {viviendaSeleccionada["barrio"]}
          </p>
          <p>
            <strong>Dirección:</strong> {viviendaSeleccionada["direccion"]}
          </p>
        </div>
      )}

      {/* === Formulario de reporte === */}
      {viviendaSeleccionada && (
        <div className="formulario">
          <h3>📝 Registrar Visita</h3>

          <label>Fecha de Visita:</label>
          <input
            type="date"
            value={fechaVisita}
            onChange={(e) => setFechaVisita(e.target.value)}
          />

          <label>Estado de la Vivienda:</label>
          <select value={apta} onChange={(e) => setApta(e.target.value)}>
            <option value="">Seleccionar...</option>
            <option value="Apta">Apta</option>
            <option value="No Apta">No Apta</option>
            <option value="Cerrada">Cerrada</option>
            <option value="Novedad">Novedad</option>
          </select>

          {(apta === "No Apta" || apta === "Novedad") && (
            <>
              <label>Concepto o Motivo:</label>
              <textarea
                rows="3"
                placeholder="Describe la razón o novedad..."
                value={concepto}
                onChange={(e) => setConcepto(e.target.value)}
              />
            </>
          )}

          <button onClick={enviarReporte}>💾 Guardar Reporte</button>
        </div>
      )}


      

      {mensaje && <div className="mensaje">{mensaje}</div>}

      <style jsx>{`
        .reporte-container {
          padding: 20px;
          background: #fafafa;
          border-radius: 10px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          max-width: 750px;
          margin: auto;
        }
        select,
        input,
        textarea {
          width: 100%;
          padding: 8px;
          margin-top: 6px;
          margin-bottom: 10px;
          border: 1px solid #ccc;
          border-radius: 5px;
        }
        button {
          background: #1976d2;
          color: #fff;
          border: none;
          padding: 10px 15px;
          border-radius: 5px;
          cursor: pointer;
        }
        .lista-desplegable {
          background: white;
          border: 1px solid #ccc;
          list-style: none;
          padding: 0;
          margin: 0;
          max-height: 150px;
          overflow-y: auto;
          border-radius: 5px;
          position: absolute;
          z-index: 100;
          width: calc(100% - 2px);
        }
        .lista-desplegable li {
          padding: 8px;
          cursor: pointer;
        }
        .lista-desplegable li:hover {
          background-color: #e3f2fd;
        }
        .info-vivienda {
          background: #e8f5e9;
          border-left: 4px solid #43a047;
          padding: 10px;
          margin-top: 10px;
          border-radius: 6px;
        }
        .mensaje {
          background: #e3f2fd;
          margin-top: 15px;
          padding: 10px;
          border-left: 4px solid #1976d2;
        }
      `}</style>
    </div>
  );
}
