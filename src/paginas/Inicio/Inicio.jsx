import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase/config";
import MainLayout from "../../componentes/Main/Main";
import ListaCubiculos from "../../componentes/ListaCubiculos/ListaCubiculos";
import FormularioReserva from "../../componentes/FormularioReserva/FormularioReserva";
import "./Inicio.css";

export default function Inicio() {
  const [cubiculoSeleccionado, setCubiculoSeleccionado] = useState(null);
  const [reservas, setReservas] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "reservas_biblioteca"), (snapshot) => {
      const listaReservas = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReservas(listaReservas);
    });

    return () => unsubscribe();
  }, []);

  const reservasDelSeleccionado = cubiculoSeleccionado
    ? reservas.filter((r) => r.cubiculoNumero === cubiculoSeleccionado.numero)
    : [];

  return (
    <MainLayout>
      <div className="contenido-grid">
        <ListaCubiculos
          cubiculoSeleccionadoId={cubiculoSeleccionado?.id}
          reservas={reservas}
          onSeleccionarCubiculo={(cubiculo) => setCubiculoSeleccionado(cubiculo)}
        />

        <FormularioReserva
          cubiculoSeleccionado={cubiculoSeleccionado}
          reservasCubiculo={reservasDelSeleccionado}
          onLimpiarSeleccion={() => setCubiculoSeleccionado(null)}
        />
      </div>
    </MainLayout>
  );
}