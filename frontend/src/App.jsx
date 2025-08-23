import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import PanelPrincipal from "./pages/PanelPrincipal.jsx";
//import Entrenamientos from "./pages/Entrenamientos.jsx";
import Jugadores from "./pages/Jugadores.jsx";
import Registrar from "./pages/Registrar";
import RegistrarJugador from "./pages/RegistrarJugador";
import Layout from "./components/Layout.jsx";
import BuscarJugador from "./pages/BuscarJugador.jsx";
import RegistrarAspirante from "./pages/RegistrarAspirante.jsx";
import BuscarAspirante from "./pages/BuscarAspirante.jsx";
import PartidoGestion from "./pages/PartidoGestion.jsx";
import RegistrarPersonal from "./pages/RegistrarPersonal.jsx";
import RegistroMedicoSocial from "./pages/RegistroMedicoSocial.jsx"; // <-- Importa el componente
import Buscar from "./pages/Buscar";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PanelPrincipal />} />
        <Route path="/login" element={<Login />} />
        <Route path="/jugadores" element={<Jugadores />} />
        <Route path="/registrar" element={<Registrar />} /> {/* Ruta unificada de registros — por defecto muestra formulario Jugador */}
        <Route path="/registrar-jugador" element={<RegistrarJugador />} />
        <Route path="/buscar-jugador" element={<BuscarJugador />} />
        <Route path="/registrar-aspirante" element={<RegistrarAspirante />} />
        <Route path="/buscar-aspirantes" element={<BuscarAspirante />} />
        <Route path="/partido-gestion" element={<PartidoGestion />} />
        <Route path="/registrar-personal" element={<RegistrarPersonal />} />
        <Route path="/registrar-ficha" element={<RegistroMedicoSocial />} /> {/* Nueva ruta */}
        <Route path="/registrar/jugador" element={<Registrar />} />
        <Route path="/registrar/aspirante" element={<Registrar />} />
        <Route path="/registrar/personal" element={<Registrar />} />
        <Route path="/buscar" element={<Buscar />} />
        <Route path="/buscar/jugador" element={<Buscar />} />
        <Route path="/buscar/aspirante" element={<Buscar />} />
        <Route path="/buscar/personal" element={<Buscar />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;