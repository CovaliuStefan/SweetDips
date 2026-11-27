// Small fetch wrapper: timeout, JSON in and out, one error type the UI can show.
export class ApiError extends Error {
    constructor(message, { status = 0, code = 'network', details } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code; // network | timeout | http
        this.details = details;
    }
}

export async function request(url, { method = 'GET', body, timeout = 12000 } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const res = await fetch(url, {
            method,
            headers: body ? { 'Content-Type': 'application/json' } : undefined,
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
        });
        let data = null;
        try { data = await res.json(); } catch (e) { /* empty body */ }
        if (!res.ok) {
            throw new ApiError((data && data.error) || `Cererea a eșuat (${res.status}).`, { status: res.status, code: 'http', details: data && data.fields });
        }
        return data;
    } catch (err) {
        if (err instanceof ApiError) throw err;
        if (err.name === 'AbortError') throw new ApiError('Serverul răspunde prea greu. Încearcă din nou.', { code: 'timeout' });
        throw new ApiError('Nu am putut contacta serverul. Verifică conexiunea și încearcă din nou.', { code: 'network' });
    } finally {
        clearTimeout(timer);
    }
}
