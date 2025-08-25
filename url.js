// Configuración de Supabase
const SUPABASE_URL = 'https://iouclhdwsrnwpgisuptb.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvdWNsaGR3c3Jud3BnaXN1cHRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNDA1MzcsImV4cCI6MjA2OTkxNjUzN30.pSwYpr4YiqzBv2RLQbIqTPOzvO6kF52UQbMPoXSxCVc';

// Headers para las peticiones a Supabase
const SUPABASE_HEADERS = {
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json'
};

// Exportar configuración (para uso en otros archivos)
if (typeof module !== 'undefined' && module.exports) {
    // Entorno Node.js
    module.exports = { SUPABASE_URL, SUPABASE_KEY, SUPABASE_HEADERS };
} else {
    // Navegador
    window.SUPABASE_CONFIG = {
        SUPABASE_URL,
        SUPABASE_KEY,
        SUPABASE_HEADERS
    };
}