module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx,html}"],
  theme: {
    extend: {
      colors: {
        // definir 'brand' y su variante 800 usada en la app
        brand: {
          DEFAULT: "#1e40af", // azul oscuro
          800: "#1e40af",
        },
      },
    },
  },
  plugins: [],
};