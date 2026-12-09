import LocalLibraryIcon from "@mui/icons-material/LocalLibrary";
import { Chip } from "@mui/material";
import "./Header.css";

export default function Header() {
  return (
    <header className="app-header">
      <div className="contenedor-principal header-content">
        <div className="header-brand">
          <div className="header-icon">
            <LocalLibraryIcon sx={{ fontSize: 36, color: "#ffffff" }} />
          </div>
          <div>
            <h1>Biblioteca Universitaria</h1>
            <p>Reserva de Cubículos de Estudio — Temporada de Parciales</p>
          </div>
        </div>

        <Chip
          label="Programación Web — Grupo 1"
          sx={{
            backgroundColor: "rgba(255, 255, 255, 0.15)",
            color: "#ffffff",
            fontWeight: 500,
          }}
        />
      </div>
    </header>
  );
}