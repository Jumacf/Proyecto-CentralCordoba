import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./pages/Login.jsx";
import PanelPrincipal from "./pages/PanelPrincipal.jsx";
//import Entrenamientos from "./pages/Entrenamientos.jsx";
import Jugadores from "./pages/Jugadores.jsx";
import RegistrarJugador from "./pages/RegistrarJugador.jsx";
import Layout from "./components/Layout.jsx";
import BuscarJugador from "./pages/BuscarJugador.jsx";
import RegistrarAspirante from "./pages/RegistrarAspirante.jsx";
import BuscarAspirante from "./pages/BuscarAspirante.jsx";
import PartidoGestion from "./pages/PartidoGestion.jsx";
import RegistrarPersonal from "./pages/RegistrarPersonal.jsx";
import RegistroMedicoSocial from "./pages/RegistroMedicoSocial.jsx"; // <-- Importa el componente

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PanelPrincipal />} />
        <Route path="/login" element={<Login />} />
        <Route path="/jugadores" element={<Jugadores />} />
        <Route path="/registrar-jugador" element={<RegistrarJugador />} />
        <Route path="/buscar-jugador" element={<BuscarJugador />} />
        <Route path="/registrar-aspirante" element={<RegistrarAspirante />} />
        <Route path="/buscar-aspirantes" element={<BuscarAspirante />} />
        <Route path="/partido-gestion" element={<PartidoGestion />} />
        <Route path="/registrar-personal" element={<RegistrarPersonal />} />
        <Route path="/registrar-ficha" element={<RegistroMedicoSocial />} /> {/* Nueva ruta */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;