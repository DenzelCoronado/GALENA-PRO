const https = require('https');
const fs = require('fs');

// Configuración
const TARGET_URL = 'https://mici.gob.pa/boletines-marcas/';
const LOG_FILE = './automation_log.txt';
const CHECK_INTERVAL = 24 * 60 * 60 * 1000; // 24 horas

console.log('🤖 Bot de Monitoreo MICI iniciado...');
console.log('⏰ Próximo chequeo programado para las 3:00 AM (simulado)');

function checkMICI() {
  console.log(`[${new Date().toLocaleString()}] Revisando nuevos boletines...`);
  
  https.get(TARGET_URL, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      // Buscar el patrón del último boletín (BORPI-425 es el actual)
      const match = data.match(/Boletín (\d+), (\d+ de \w+ \d{4})/);
      
      if (match) {
        const lastFound = match[1];
        const dateFound = match[2];
        
        fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] Encontrado: Boletín ${lastFound} (${dateFound})\n`);
        console.log(`✅ Verificación completada. Último en portal: ${lastFound}`);
      }
    });
  }).on('error', (err) => {
    console.error('❌ Error al conectar con MICI:', err.message);
  });
}

// Iniciar el ciclo
setInterval(() => {
  const now = new Date();
  // Si son las 3 AM (aprox), ejecutar
  if (now.getHours() === 3 && now.getMinutes() === 0) {
    checkMICI();
  }
}, 60000); // Revisar cada minuto si es hora de ejecutar

// Ejecución inicial de prueba
checkMICI();
