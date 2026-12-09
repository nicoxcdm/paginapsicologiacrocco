/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7f7',   // Fondo suave tipo caja de cita / badge
          100: '#dcf0ef',  // Tinte menta claro
          200: '#c2e6df',  // Menta pastel (sillón)
          300: '#9ad3cf',  // Agua suave
          400: '#74b9bc',  // Turquesa principal ("Día del Psicólogo")
          500: '#539ea2',  // Turquesa medio
          600: '#3d8387',  // Botones principales (contraste accesible)
          700: '#2e6a6e',  // Hover botones / textos destacados
          800: '#265357',
          900: '#232b35',  // Carbón profundo (texto principal)
        },
        accent: {
          teal: '#1fa89a', // Acento vibrante de la ilustración
        },
      },
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
