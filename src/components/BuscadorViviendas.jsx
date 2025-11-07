import React, { useState } from "react";

function BuscadorViviendas() {
  const [query, setQuery] = useState("");
  const [resultados, setResultados] = useState([]);

  const handleBuscar = async () => {
    if (!query.trim()) return;

    try {
      const response = await fetch(`http://localhost:4000/buscar?nombre=${query}`);
      const data = await response.json();
      setResultados(data);
    } catch (error) {
      console.error("Error buscando:", error);
    }
  };

  return (
    <div>
      <h2>🔍 Buscador de Viviendas</h2>

      <div style={{ marginBottom: "15px" }}>
        <input
          type="text"
          placeholder="Escriba el nombre o número de documento"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: "70%",
            padding: "8px",
            fontSize: "16px",
            marginRight: "10px",
          }}
        />
        <button onClick={handleBuscar}>Buscar</button>
      </div>

      {resultados.length > 0 && (
        <table
          border="1"
          cellPadding="8"
          style={{ borderCollapse: "collapse", width: "90%" }}
        >
          <thead>
            <tr style={{ backgroundColor: "#004aad", color: "white" }}>
              <th>Nombre</th>
              <th>Documento</th>
              <th>Dirección</th>
              <th>Barrio</th>
              <th>Localidad</th>
            </tr>
          </thead>
          <tbody>
            {resultados.map((r, i) => (
              <tr key={i}>
                <td>{r.Nombre}</td>
                <td>{r.Documento}</td>
                <td>{r.Direccion}</td>
                <td>{r.Barrio}</td>
                <td>{r.Localidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default BuscadorViviendas;
