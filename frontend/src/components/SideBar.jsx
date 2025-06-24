import React from "react";
import { NavLink } from "react-router-dom";
import masIcon from "../assets/icons/plus-solid.svg";
import houseIcon from "../assets/icons/house-solid.svg";
import peopleIcon from "../assets/icons/people-solid.svg";
import calendarIcon from "../assets/icons/calendar-days-solid.svg";
import logOutIcon from "../assets/icons/log-out-solid.svg";

const SideBar = () => {
  return (
    <aside className="h-screen w-64 bg-white shadow-lg flex py-8">
      <nav className="w-full px-4 h-[100%]">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex px-4 py-2 rounded font-medium transition-colors ${isActive
              ? "bg-red-800 text-white"
              : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          <img src={houseIcon} alt="House" className="mr-3 w-5 h-5" />
          Panel Principal
        </NavLink>

        <NavLink
          to="/registrar-jugador"
          className={({ isActive }) =>
            `flex px-4 py-2 rounded font-medium transition-colors ${isActive
              ? "bg-red-800 text-white"
              : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          <img src={masIcon} alt="Usuario" className="mr-3 w-5 h-5" />
          Registrar Jugador
        </NavLink>

        <NavLink
          to="/registrar-aspirante"
          className={({ isActive }) =>
            `flex px-4 py-2 rounded font-medium transition-colors ${isActive
              ? "bg-red-800 text-white"
              : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          <img src={masIcon} alt="Aspirante" className="mr-3 w-5 h-5" />
          Registrar Aspirante
        </NavLink>

                
        {/* ENLACE PARA REGISTRAR/BUSCAR PERSONAL */}
        <NavLink
          to="/registrar-personal"
          className={({ isActive }) =>
            `flex px-4 py-2 rounded font-medium transition-colors ${isActive
              ? "bg-red-800 text-white"
              : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          <img src={peopleIcon} alt="Personal" className="mr-3 w-5 h-5" />
          Registrar/Buscar Personal
        </NavLink>
        {/* FIN ENLACE REGISTRAR/BUSCAR PERSONAL */}

        {/* ENLACE PARA GESTIÓN DE PARTIDO */}
        <NavLink
          to="/partido-gestion"
          className={({ isActive }) =>
            `flex px-4 py-2 rounded font-medium transition-colors ${isActive
              ? "bg-red-800 text-white"
              : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          <img src={calendarIcon} alt="Gestión Partido" className="mr-3 w-5 h-5" />
          Gestión de Partido
        </NavLink>
        {/* FIN ENLACE GESTIÓN DE PARTIDO */}

        
        <NavLink
          to="/registrar-ficha"
          className={({ isActive }) =>
            `flex px-4 py-2 rounded font-medium transition-colors ${isActive
              ? "bg-red-800 text-white"
              : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          <img src={peopleIcon} alt="Ficha" className="mr-3 w-5 h-5" />
          Registrar Ficha Social/Médica
        </NavLink>

        <NavLink to="/login" className="flex px-4 py-2 center items-center">
          <img src={logOutIcon} alt="Log-out" className="mr-3 w-5 h-5" />
          Cerrar Sesión
        </NavLink>
      </nav>
    </aside>
  );
};

export default SideBar;