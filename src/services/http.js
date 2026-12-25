/** Brauzerdan API'ga so'rov. Xatoda o'zbekcha `message` va `code` bilan Error tashlaydi. */
export async function api(path, { method = 'POST', body, signal } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method, signal, cache: 'no-store',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (cause) {
    if (cause.name === 'AbortError') throw cause;
    throw Object.assign(new Error("Internet aloqasi yo'q. Ulanishni tekshirib, qayta urinib ko'ring."), { code: 'NETWORK', cause });
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw Object.assign(new Error(data?.error?.message ?? "Server javob bermadi. Qayta urinib ko'ring."), {
      code: data?.error?.code ?? 'INTERNAL', status: response.status, fields: data?.error?.fields,
    });
  }
  return data;
}
