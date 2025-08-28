// Cambia en performSearch:
let url = `${API_BASE}/api/jugadores/buscar`;
const paramString = params.toString();
if (paramString) {
  url += `?${paramString}`;
}