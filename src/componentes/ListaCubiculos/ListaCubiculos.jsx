import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import { Button, Chip, CircularProgress, Alert } from "@mui/material";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import PeopleIcon from "@mui/icons-material/People";
import LayersIcon from "@mui/icons-material/Layers";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import BlockIcon from "@mui/icons-material/Block";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import "./ListaCubiculos.css";

export default function ListaCubiculos({
  cubiculoSeleccionadoId,
  reservas = [],
  onSeleccionarCubiculo,
}) {
  const [cubiculos, setCubiculos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const consultarCubiculos = async () => {
      try {
        const snapshot = await getDocs(collection(db, "cubiculos"));
        const listaObtenida = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));
        setCubiculos(listaObtenida);
      } catch (err) {
        console.error("Error al consultar cubículos:", err);
        setError("No se pudieron cargar los cubículos desde Firestore.");
      } finally {
        setCargando(false);
      }
    };

    consultarCubiculos();
  }, []);

  if (cargando) {
    return (
      <div className="estado-carga">
        <CircularProgress color="primary" />
        <p>Cargando cubículos disponibles...</p>
      </div>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <section className="seccion-cubiculos">
      <div className="titulo-seccion">
        <h2>Cubículos Disponibles</h2>
        <Chip
          label={`${cubiculos.length} ${cubiculos.length === 1 ? "espacio" : "espacios"}`}
          color="primary"
          variant="outlined"
          size="small"
        />
      </div>

      {cubiculos.length === 0 ? (
        <Alert severity="info">
          No hay cubículos registrados en la colección <strong>cubiculos</strong> de Firestore.
        </Alert>
      ) : (
        <div className="cuadricula-cubiculos">
          {cubiculos.map((cubiculo) => {
            const estaSeleccionado = cubiculo.id === cubiculoSeleccionadoId;
            const reservasCubiculo = reservas.filter(
              (r) => r.cubiculoNumero === cubiculo.numero
            );
            const totalReservados = reservasCubiculo.length;
            const cuposDisponibles = Math.max(0, cubiculo.capacidad - totalReservados);
            const sinCapacidad = cuposDisponibles === 0;

            return (
              <article
                key={cubiculo.id}
                className={`tarjeta-cubiculo ${estaSeleccionado ? "seleccionada" : ""} ${
                  sinCapacidad ? "sin-capacidad" : ""
                }`}
              >
                <div>
                  <div className="tarjeta-cabecera">
                    <div>
                      <h3>{cubiculo.numero}</h3>
                      <Chip
                        size="small"
                        sx={{ mt: 0.6, fontWeight: 600 }}
                        label={
                          sinCapacidad
                            ? "Sin capacidad"
                            : totalReservados > 0
                            ? `${totalReservados} ${totalReservados === 1 ? "reserva" : "reservas"}`
                            : "Disponible"
                        }
                        color={sinCapacidad ? "error" : totalReservados > 0 ? "warning" : "success"}
                      />
                    </div>
                    <MeetingRoomIcon
                      color={sinCapacidad ? "error" : estaSeleccionado ? "secondary" : "primary"}
                    />
                  </div>

                  <div className="tarjeta-detalles" style={{ marginTop: "0.85rem" }}>
                    <div className="detalle-item">
                      <LayersIcon fontSize="small" color="action" />
                      <span>{cubiculo.piso}</span>
                    </div>

                    <div className="detalle-item">
                      <PeopleIcon fontSize="small" color="action" />
                      <span>
                        Cupos disponibles: <strong>{cuposDisponibles}</strong> de{" "}
                        {cubiculo.capacidad}
                      </span>
                    </div>
                  </div>

                  {reservasCubiculo.length > 0 && (
                    <div className="bloque-reservados">
                      <span className="titulo-reservados">
                        <AccessTimeIcon sx={{ fontSize: 15 }} /> Franjas reservadas:
                      </span>
                      <div className="lista-franjas-ocupadas">
                        {reservasCubiculo.map((res) => (
                          <span key={res.id} className="etiqueta-ocupada">
                            {res.franjaHoraria} ({res.nombreEstudiante})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  variant={estaSeleccionado ? "contained" : "outlined"}
                  color={sinCapacidad ? "error" : estaSeleccionado ? "secondary" : "primary"}
                  fullWidth
                  disabled={sinCapacidad}
                  startIcon={
                    sinCapacidad ? (
                      <BlockIcon />
                    ) : estaSeleccionado ? (
                      <CheckCircleIcon />
                    ) : (
                      <EventAvailableIcon />
                    )
                  }
                  onClick={() => onSeleccionarCubiculo(cubiculo)}
                  sx={{ textTransform: "none", fontWeight: 600 }}
                >
                  {sinCapacidad
                    ? "Sin capacidad"
                    : estaSeleccionado
                    ? "Cubículo seleccionado"
                    : "Reservar espacio"}
                </Button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}