import React from "react";
import { Link } from "react-router-dom";
import SideBar from "./SideBar";
import NavBar from "./NavBar";
import GlobalSearchModal from "../components/GlobalSearchModal";

const Layout = ({ children }) => (
  <div className="flex flex-col h-screen">
    <NavBar />
    <GlobalSearchModal />
    <div className="flex flex-1">
      <SideBar />
      <main className="flex-1 overflow-auto bg-gray-100 p-6">
        {children}
      </main>
    </div>
    <header className="p-4 bg-white shadow">
      <nav className="flex gap-4 items-center">
        <Link to="/registrar" className="text-sm px-2 py-1 rounded hover:bg-gray-100">
          Registrar
        </Link>
      </nav>
    </header>
  </div>
);

export default Layout;