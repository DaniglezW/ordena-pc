export const CONFIG_START = "<<<ORGANIZADOR_CONFIG_V1>>>";
export const CONFIG_END = "<<<END_ORGANIZADOR_CONFIG_V1>>>";

function encodeUtf16Le(value: string): Uint8Array {
  const bytes = new Uint8Array(value.length * 2);
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    bytes[i * 2] = code & 0xff;
    bytes[i * 2 + 1] = code >> 8;
  }
  return bytes;
}

function findBytesFrom(
  haystack: Uint8Array,
  needle: Uint8Array,
  from: number,
): number {
  if (needle.length === 0 || from + needle.length > haystack.length) return -1;
  outer: for (let i = from; i <= haystack.length - needle.length; i += 1) {
    for (let j = 0; j < needle.length; j += 1) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

export function embedConfig(exe: Uint8Array, json: string): Uint8Array {
  const start16 = encodeUtf16Le(CONFIG_START);
  const end16 = encodeUtf16Le(CONFIG_END);
  const payload = encodeUtf16Le(json);
  const out = new Uint8Array(exe);
  let patched = 0;
  let from = 0;

  while (from < exe.length) {
    const start = findBytesFrom(exe, start16, from);
    if (start === -1) break;
    const end = findBytesFrom(exe, end16, start + start16.length);
    from = start + 2;
    if (end === -1) continue;

    const payloadStart = start + start16.length;
    const payloadLength = end - payloadStart;
    if (payloadLength < 1024) continue;
    if (payload.length >= payloadLength) {
      throw new Error("La configuración es demasiado grande para el programa.");
    }

    for (let i = 0; i < payloadLength; i += 2) {
      out[payloadStart + i] = 0x20;
      out[payloadStart + i + 1] = 0x00;
    }
    out.set(payload, payloadStart);
    patched += 1;
  }

  if (patched === 0) {
    throw new Error(
      "No se encontró el motor compilado. Ejecuta npm run engine y vuelve a intentarlo.",
    );
  }

  return out;
}
