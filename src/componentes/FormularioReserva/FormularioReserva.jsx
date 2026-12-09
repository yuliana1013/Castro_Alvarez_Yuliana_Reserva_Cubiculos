import { useEffect, useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import {
  TextField,
  MenuItem,
  Button,
  Alert,
  Snackbar,
  IconButton,
  Tooltip,
} from "@mui/material";
import BookmarkAddIcon from "@mui/icons-material/BookmarkAdd";
import TouchAppIcon from "@mui/icons-material/TouchApp";
import CloseIcon from "@mui/icons-material/Close";
import "./FormularioReserva.css";

const FRANJAS_HORARIAS = [
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
  "06:00 PM - 08:00 PM",
];

export default function FormularioReserva({
  cubiculoSeleccionado,
  reservasCubiculo = [],
  onLimpiarSeleccion,
}) {
  const [nombreEstudiante, setNombreEstudiante] = useState("");
  const [franjaHoraria, setFranjaHoraria] = useState("");
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [alertaExito, setAlertaExito] = useState("");
  const [alertaError, setAlertaError] = useState("");

  // Cada vez que cambia el cubículo o sus reservas, selecciona la primera franja libre
  useEffect(() => {
    if (!cubiculoSeleccionado) {
      setFranjaHoraria("");
      return;
    }

    const primeraDisponible = FRANJAS_HORARIAS.find(
      (franja) => !reservasCubiculo.some((r) => r.franjaHoraria === franja)
    );
    setFranjaHoraria(primeraDisponible || "");
  }, [cubiculoSeleccionado, reservasCubiculo]);

  const cuposDisponibles = cubiculoSeleccionado
    ? Math.max(0, cubiculoSeleccionado.capacidad - reservasCubiculo.length)
    : 0;

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setAlertaError("");

    if (!cubiculoSeleccionado) {
      setAlertaError("Selecciona un cubículo antes de registrar la reserva.");
      return;
    }

    if (cuposDisponibles <= 0) {
      setAlertaError("Este cubículo ya alcanzó su límite de capacidad.");
      return;
    }

    if (!franjaHoraria) {
      setAlertaError("Selecciona una franja horaria disponible.");
      return;
    }

    if (!nombreEstudiante.trim() || !motivo.trim()) {
      setAlertaError("Por favor completa tu nombre y el motivo de la reserva.");
      return;
    }

    const franjaOcupada = reservasCubiculo.some((r) => r.franjaHoraria === franjaHoraria);
    if (franjaOcupada) {
      setAlertaError("Esa franja horaria ya fue reservada. Elige otro horario.");
      return;
    }

    setEnviando(true);
    try {
      await addDoc(collection(db, "reservas_biblioteca"), {
        cubiculoNumero: cubiculoSeleccionado.numero,
        nombreEstudiante: nombreEstudiante.trim(),
        franjaHoraria,
        motivo: motivo.trim(),
      });

      setAlertaExito(
        `¡Reserva confirmada para ${cubiculoSeleccionado.numero} en la franja ${franjaHoraria}!`
      );
      setNombreEstudiante("");
      setMotivo("");
      if (onLimpiarSeleccion) onLimpiarSeleccion();
    } catch (err) {
      console.error("Error al guardar reserva:", err);
      setAlertaError("No se pudo guardar la reserva. Revisa tu conexión o reglas de Firestore.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <aside className="panel-formulario">
      <h2>Registrar Reserva</h2>

      {!cubiculoSeleccionado ? (
        <div className="caja-vacia">
          <TouchAppIcon color="primary" sx={{ fontSize: 40 }} />
          <p>
            Selecciona <strong>"Reservar espacio"</strong> en cualquiera de los cubículos
            disponibles para completar tus datos.
          </p>
        </div>
      ) : (
        <>
          <div className="banner-seleccionado">
            <div className="banner-info">
              <span>
                Espacio seleccionado ({cuposDisponibles}{" "}
                {cuposDisponibles === 1 ? "cupo libre" : "cupos libres"})
              </span>
              <strong>
                {cubiculoSeleccionado.numero} — {cubiculoSeleccionado.piso}
              </strong>
            </div>

            <Tooltip title="Quitar selección">
              <IconButton size="small" color="secondary" onClick={onLimpiarSeleccion}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </div>

          <form onSubmit={manejarEnvio} className="formulario-campos">
            <TextField
              label="Nombre del estudiante"
              variant="outlined"
              fullWidth
              required
              placeholder="Ej. Yuliana Castro"
              value={nombreEstudiante}
              onChange={(e) => setNombreEstudiante(e.target.value)}
            />

            <TextField
              select
              label="Franja horaria"
              variant="outlined"
              fullWidth
              required
              value={franjaHoraria}
              onChange={(e) => setFranjaHoraria(e.target.value)}
            >
              {FRANJAS_HORARIAS.map((franja) => {
                const ocupada = reservasCubiculo.some((r) => r.franjaHoraria === franja);
                return (
                  <MenuItem key={franja} value={franja} disabled={ocupada}>
                    {franja} {ocupada ? "(Ya reservada)" : ""}
                  </MenuItem>
                );
              })}
            </TextField>

            <TextField
              label="Motivo de la reserva"
              variant="outlined"
              fullWidth
              required
              multiline
              rows={3}
              placeholder="Ej. Estudio grupal para parcial de Programación Web"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />

            <Button
              type="submit"
              variant="contained"
              color="secondary"
              size="large"
              fullWidth
              disabled={enviando || cuposDisponibles <= 0 || !franjaHoraria}
              startIcon={<BookmarkAddIcon />}
              sx={{ textTransform: "none", fontWeight: 600, py: 1.2 }}
            >
              {enviando
                ? "Registrando reserva..."
                : cuposDisponibles <= 0
                ? "Sin capacidad disponible"
                : "Confirmar Reserva"}
            </Button>
          </form>
        </>
      )}

      {alertaError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {alertaError}
        </Alert>
      )}

      <Snackbar
        open={Boolean(alertaExito)}
        autoHideDuration={5000}
        onClose={() => setAlertaExito("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert onClose={() => setAlertaExito("")} severity="success" variant="filled">
          {alertaExito}
        </Alert>
      </Snackbar>
    </aside>
  );
}