// AES-256-GCM con clave derivada de la frase (PBKDF2).
// Formato: MAES1. + base64(sal 16 bytes | iv 12 bytes | datos cifrados)
const PREFIJO = 'MAES1.';
const codificador = new TextEncoder();

async function derivarClave(frase, sal) {
  const base = await crypto.subtle.importKey('raw', codificador.encode(frase.normalize()), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sal, iterations: 600000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function cifrar(texto, frase) {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const clave = await derivarClave(frase, sal);
  const datos = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, clave, codificador.encode(texto)));
  let binario = '';
  for (const b of [...sal, ...iv, ...datos]) binario += String.fromCharCode(b);
  return PREFIJO + btoa(binario);
}

async function descifrar(mensaje, frase) {
  const limpio = mensaje.replace(/\s/g, '');
  if (!limpio.startsWith(PREFIJO)) throw new Error('formato');
  const bytes = Uint8Array.from(atob(limpio.slice(PREFIJO.length)), c => c.charCodeAt(0));
  const clave = await derivarClave(frase, bytes.slice(0, 16));
  const datos = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(16, 28) }, clave, bytes.slice(28));
  return new TextDecoder().decode(datos);
}
