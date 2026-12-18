const API_BASE = import.meta.env.VITE_API_URL || '';

export const TOKEN_KEY = 'litlens-token';
const USER_KEY = 'litlens-user';
const LEGACY_AUTH_KEY = 'litlens-auth';

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const isLoggedIn = () => Boolean(getToken());

export function saveSession({ token, user }) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.removeItem(LEGACY_AUTH_KEY);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(LEGACY_AUTH_KEY);
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function redirectToLogin() {
  if (!window.location.pathname.endsWith('login.html')) {
    window.location.replace('login.html');
  }
}

/**
 * Thin fetch wrapper: adds the JWT, parses JSON, and normalizes errors.
 * On a 401 it clears the session and sends the user back to the login page.
 */
export async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const token = getToken();
  const isFormData = body instanceof FormData;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body == null ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not reach the server. Is the backend running?', 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // empty or non-JSON response
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearSession();
      redirectToLogin();
    }
    throw new ApiError(data?.error || `Request failed (${response.status})`, response.status);
  }

  return data;
}

/**
 * Uploads a PDF with real progress events (fetch cannot report upload progress).
 * Resolves with the parsed response ({ paper }) or rejects with ApiError.
 */
export function uploadPaper(file, onProgress) {
  return new Promise((resolve, reject) => {
    const token = getToken();
    const form = new FormData();
    form.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}/api/papers`);
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      let data = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        // non-JSON error page
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
        return;
      }
      if (xhr.status === 401 && token) {
        clearSession();
        redirectToLogin();
      }
      reject(new ApiError(data?.error || `Upload failed (${xhr.status})`, xhr.status));
    });

    xhr.addEventListener('error', () => {
      reject(new ApiError('Could not reach the server. Is the backend running?', 0));
    });

    xhr.send(form);
  });
}

/**
 * Downloads the original PDF for a paper. The token is sent as a header, so
 * the file is fetched as a blob and then saved via a temporary link.
 */
export async function downloadPaper(paperId) {
  const token = getToken();
  let response;
  try {
    response = await fetch(`${API_BASE}/api/papers/${paperId}/file`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    throw new ApiError('Could not reach the server. Is the backend running?', 0);
  }

  if (!response.ok) {
    let data = null;
    try {
      data = await response.json();
    } catch {
      // non-JSON error response
    }
    if (response.status === 401 && token) {
      clearSession();
      redirectToLogin();
    }
    throw new ApiError(data?.error || `Download failed (${response.status})`, response.status);
  }

  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const match = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(disposition);
  const fileName = match ? decodeURIComponent(match[1].replace(/"/g, '')) : `paper-${paperId}.pdf`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
