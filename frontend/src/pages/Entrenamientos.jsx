import React, { useEffect } from "react";
import Layout from '../components/Layout'

const Entrenamientos = () => {
  return (
    <Layout>
      {/*  contenido de cada página */}
      <h1 className="text-2xl font-bold">Entrenamientos</h1>
      <p className="mt-4">aquí van todas las funcionalidades de la aplicación.</p>
      {/*  agregar más contenido o componentes aquí */}
    </Layout>
  )
}

export default Entrenamientos;

export function PinnedModal({ isOpen, onClose, children, className = "", topOffset = "top-16 right-6" }) {
  if (!isOpen) return null;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        onClose && onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <div className={`absolute ${topOffset} w-full max-w-3xl max-h-[80vh] overflow-auto p-4 rounded-lg shadow-lg pointer-events-auto ${className}`}>
        {children}
      </div>
    </div>
  );
}