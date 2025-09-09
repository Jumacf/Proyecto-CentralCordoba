import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

export default function DatosPersonalesForm({ idJugador, onSuccess }) {
  const [form, setForm] = useState({
    direccion: "",
    contacto: "",
    tutor_uno: "",
    tel_tutor_uno: "",
    tutor_dos: "",
    tel_tutor_dos: "",
    obra_social: "",
    numero_afiliado: "",
    foto_perfil: null,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!idJugador) return;
    fetch(`${API_BASE}/api/jugadores/${idJugador}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setForm((f) => ({
          ...f,
          direccion: data.direccion || "",
          contacto: data.contacto || "",
          tutor_uno: data.tutor_uno || "",
          tel_tutor_uno: data.tel_tutor_uno || "",
          tutor_dos: data.tutor_dos || "",
          tel_tutor_dos: data.tel_tutor_dos || "",
          obra_social: data.obra_social || "",
          numero_afiliado: data.numero_afiliado || data.nro_afiliado || "",
        }));
      })
      .catch(() => {});
  }, [idJugador]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setForm((f) => ({ ...f, [name]: files[0] }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!idJugador) return;
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries({
        direccion: form.direccion,
        contacto: form.contacto,
        tutor_uno: form.tutor_uno,
        tel_tutor_uno: form.tel_tutor_uno,
        tutor_dos: form.tutor_dos,
        tel_tutor_dos: form.tel_tutor_dos,
        obra_social: form.obra_social,
        numero_afiliado: form.numero_afiliado,
      }).forEach(([k, v]) => {
        if (v !== undefined && v !== null) formData.append(k, v);
      });
      if (form.foto_perfil) formData.append("foto_perfil", form.foto_perfil);

      const res = await fetch(`${API_BASE}/api/jugadores/${idJugador}`, {
        method: "PUT",
        body: formData,
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => `HTTP ${res.status}`);
        console.error("[DatosPersonalesForm] PUT error:", res.status, txt);
        throw new Error(txt);
      }
      let data = null;
      try { data = await res.json(); } catch { data = null; }
      if (!data) {
        const r2 = await fetch(`${API_BASE}/api/jugadores/${idJugador}`);
        if (r2.ok) data = await r2.json();
      }
      // emitir evento con jugador actualizado
      window.dispatchEvent(new CustomEvent("jugador:updated", { detail: { id_jugador: idJugador, jugador: data } }));
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Error guardando datos personales:", err);
      alert("Error al guardar: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 720 }}>
      <div>
        <label>Dirección</label>
        <input name="direccion" value={form.direccion} onChange={handleChange} />
      </div>
      <div>
        <label>Contacto</label>
        <input name="contacto" value={form.contacto} onChange={handleChange} />
      </div>
      <div>
        <label>Obra social</label>
        <input name="obra_social" value={form.obra_social} onChange={handleChange} />
      </div>
      <div>
        <label>Nº afiliado</label>
        <input name="numero_afiliado" value={form.numero_afiliado} onChange={handleChange} />
      </div>
      <div>
        <label>Foto de perfil</label>
        <input type="file" name="foto_perfil" accept="image/*" onChange={handleChange} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="submit" disabled={loading}>{loading ? "Guardando..." : "Guardar"}</button>
      </div>
    </form>
  );
}