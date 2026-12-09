import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Inicio from "./paginas/Inicio/Inicio";
import "./App.css";

const temaBiblioteca = createTheme({
  palette: {
    primary: {
      main: "#1e3a8a",
    },
    secondary: {
      main: "#0d9488",
    },
  },
  shape: {
    borderRadius: 12,
  },
});

export default function App() {
  return (
    <ThemeProvider theme={temaBiblioteca}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}