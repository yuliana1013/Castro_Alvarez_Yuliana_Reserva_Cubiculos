import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import "./Main.css";

export default function MainLayout({ children }) {
  return (
    <div className="main-layout">
      <Header />

      <main className="contenedor-principal main-content">
        {children}
      </main>

      <Footer />
    </div>
  );
}