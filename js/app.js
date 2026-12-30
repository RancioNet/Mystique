const $ = id => document.getElementById(id);
let cifrando = true;

function ocultarResultado() {
  $('resultado').hidden = true;
  $('salida').textContent = '';
  $('aviso').textContent = '';
  $('copiar').textContent = 'Copiar';
}

function cambiarModo(valor) {
  cifrando = valor;
  $('modoCifrar').setAttribute('aria-pressed', valor);
  $('modoDescifrar').setAttribute('aria-pressed', !valor);
  $('etiqueta').textContent = valor ? 'Tu mensaje' : 'Mensaje cifrado';
  $('accion').textContent = valor ? 'Cifrar mensaje' : 'Descifrar mensaje';
  $('entrada').value = '';
  ocultarResultado();
}

async function ejecutar() {
  ocultarResultado();
  const texto = $('entrada').value, frase = $('frase').value;
  if (!frase) return void ($('aviso').textContent = 'Escribí la frase secreta.');
  if (!texto.trim()) return void ($('aviso').textContent = 'Escribí o pegá un mensaje.');
  if (cifrando && frase.length < 12) return void ($('aviso').textContent = 'La frase tiene que tener al menos 12 caracteres.');
  $('accion').disabled = true;
  try {
    $('salida').textContent = cifrando ? await cifrar(texto, frase) : await descifrar(texto, frase);
    $('resultado').hidden = false;
  } catch (e) {
    $('aviso').textContent = cifrando
      ? 'No se pudo cifrar en este dispositivo.'
      : 'No se pudo descifrar. Revisá la frase y que el mensaje esté completo.';
  }
  $('accion').disabled = false;
}

async function copiar() {
  const texto = $('salida').textContent;
  try {
    await navigator.clipboard.writeText(texto);
  } catch (e) {
    const area = document.createElement('textarea');
    area.value = texto;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) return void ($('aviso').textContent = 'Mantené apretado el resultado para copiarlo.');
  }
  $('copiar').textContent = 'Copiado';
}

$('modoCifrar').onclick = () => cambiarModo(true);
$('modoDescifrar').onclick = () => cambiarModo(false);
$('accion').onclick = ejecutar;
$('copiar').onclick = copiar;
$('limpiar').onclick = () => { $('entrada').value = ''; ocultarResultado(); };
$('entrada').oninput = ocultarResultado;
$('ver').onclick = () => {
  const oculto = $('frase').type === 'password';
  $('frase').type = oculto ? 'text' : 'password';
  $('ver').textContent = oculto ? 'Ocultar' : 'Mostrar';
};

// Recordar la frase (opcional). Queda en texto plano en este dispositivo.
const CLAVE_FRASE = 'mystiqueAES.frase';

function guardarFrase() {
  try {
    if ($('recordar').checked && $('frase').value) localStorage.setItem(CLAVE_FRASE, $('frase').value);
    else localStorage.removeItem(CLAVE_FRASE);
  } catch (e) {
    $('recordar').checked = false;
    $('aviso').textContent = 'Este dispositivo no permite recordar la frase.';
  }
}

try {
  const guardada = localStorage.getItem(CLAVE_FRASE);
  if (guardada) {
    $('frase').value = guardada;
    $('recordar').checked = true;
  }
} catch (e) { /* sin almacenamiento: se escribe cada vez */ }

$('recordar').onchange = guardarFrase;
$('frase').oninput = () => { if ($('recordar').checked) guardarFrase(); };

//// Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .catch(e => console.error('No se pudo registrar el service worker:', e));
}