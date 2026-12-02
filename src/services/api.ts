
export const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:8080/api/v1";

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    const token = localStorage.getItem("token");

    const headers = new Headers(options.headers);

    headers.set("Content-Type", "application/json");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return await response.json() as T;
}
