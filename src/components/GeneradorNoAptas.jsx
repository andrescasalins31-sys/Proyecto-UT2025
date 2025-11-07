import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [sugerencias, setSugerencias] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [mostrarLista, setMostrarLista] = useState(false);
  const inputRef = useRef(null);

  // === Buscar coincidencias en el backend ===
  useEffect(() => {
    const buscar = async () => {
      const texto = query.trim();
      if (texto.length < 2) {
        setSugerencias([]);
        setMostrarLista(false);
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:4000/buscar?nombre=${encodeURIComponent(texto)}`
        );
        if (response.ok) {
          const data = await response.json();
          setSugerencias(data);
          setMostrarLista(data.length > 0);
        }
      } catch (error) {
        console.error("❌ Error al buscar:", error);
      }
    };

    // Solo buscar si no hay selección previa
    if (!seleccionado) buscar();
  }, [query]);

  // === Al seleccionar un registro ===
  const handleSeleccionar = (item) => {
    setSeleccionado(item);
    setQuery(item.Nombre);
    setMostrarLista(false);
    setSugerencias([]); // limpia la lista
    inputRef.current.blur(); // pierde el foco para evitar que vuelva a abrirse
  };

  // === Generar PDF ===
  const handleGenerarPDF = () => {
    if (!seleccionado) {
      alert("Por favor seleccione una vivienda antes de generar el informe.");
      return;
    }

    const nombreURL = encodeURIComponent(seleccionado.Nombre);
    window.open(`http://localhost:4000/generar-pdf?nombre=${nombreURL}`, "_blank");
  };

  // === Ocultar lista si se hace clic fuera ===
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (inputRef.current && !inputRef.current.contains(event.target)) {
        setMostrarLista(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Segoe UI, sans-serif",
        backgroundColor: "#f8f9fa",
        height: "100vh",
        textAlign: "center",
      }}
    >
      <h1 style={{ color: "#004aad", marginBottom: "10px" }}>
       📄 Informes de Viviendas No Aptas
      </h1>
      <p style={{ marginBottom: "30px" }}>
        Escriba el nombre o número de documento del beneficiario para generar el informe PDF.
      </p>

      <div
        ref={inputRef}
        style={{
          position: "relative",
          display: "inline-block",
          width: "450px",
        }}
      >
        <input
          type="text"
          placeholder="Ingrese nombre o documento"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSeleccionado(null);
            if (e.target.value.trim().length >= 2) {
              setMostrarLista(true);
            } else {
              setMostrarLista(false);
            }
          }}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />

        {/* Lista desplegable */}
        {mostrarLista && sugerencias.length > 0 && (
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: "5px",
              border: "1px solid #ccc",
              borderRadius: "6px",
              backgroundColor: "white",
              position: "absolute",
              textAlign: "left",
              top: "45px",
              width: "100%",
              maxHeight: "180px",
              overflowY: "auto",
              zIndex: 10,
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}
          >
            {sugerencias.map((item, index) => (
              <li
                key={index}
                onClick={() => handleSeleccionar(item)}
                style={{
                  padding: "8px",
                  cursor: "pointer",
                  borderBottom: "1px solid #eee",
                }}
                onMouseEnter={(e) =>
                  (e.target.style.backgroundColor = "#f0f8ff")
                }
                onMouseLeave={(e) =>
                  (e.target.style.backgroundColor = "white")
                }
              >
                {item.Nombre} — {item.Documento}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ marginTop: "25px" }}>
        <button
          onClick={handleGenerarPDF}
          style={{
            padding: "10px 20px",
            backgroundColor: "#004aad",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "16px",
            cursor: "pointer",
            transition: "background 0.3s",
          }}
          onMouseEnter={(e) => (e.target.style.backgroundColor = "#00337a")}
          onMouseLeave={(e) => (e.target.style.backgroundColor = "#004aad")}
        >
          📄 Generar Informe PDF
        </button>
      </div>

      {seleccionado && (
        <div
          style={{
            marginTop: "40px",
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "8px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            display: "inline-block",
            textAlign: "justify",
            width: "500px",
          }}
        >
          <h3 style={{ color: "#004aad" }}>Información seleccionada:</h3>
          <p><strong>Nombre:</strong> {seleccionado.Nombre}</p>
          <p><strong>Documento:</strong> {seleccionado.Documento}</p>
          <p><strong>Dirección:</strong> {seleccionado.Direccion}</p>
          <p><strong>Barrio:</strong> {seleccionado.Barrio}</p>
          <p><strong>Localidad:</strong> {seleccionado.Localidad}</p>
          <p><strong>Concepto:</strong> {seleccionado.Concepto}</p>
        </div>
      )}
    </div>
  );
}
