import {
  ApiErrorResponse,
  ChatRequest,
  ChatResponse,
  DocumentInfo,
  DocumentListResponse,
  HealthResponse,
} from '@/types/api';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function apiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      return 'Cannot reach the backend. Check that the FastAPI server is running on http://localhost:8000.';
    }
    return error.message;
  }
  return 'An unexpected error occurred.';
}

export async function checkHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) {
    throw new ApiError(`Health check failed (${res.status})`, res.status);
  }
  return res.json();
}

export async function listDocuments(): Promise<DocumentInfo[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/documents`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      let message = `Failed to fetch documents (${res.status})`;
      let code: string | undefined;
      try {
        const data = (await res.json()) as ApiErrorResponse;
        if (data?.error?.message) {
          message = data.error.message;
          code = data.error.code;
        }
      } catch {
        // use fallback message
      }
      throw new ApiError(message, res.status, code);
    }

    const data: DocumentListResponse = await res.json();
    return data.documents;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(apiErrorMessage(error));
  }
}

export function uploadDocument(
  file: File,
  onProgress?: (percent: number) => void
): Promise<DocumentInfo> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((100 * event.loaded) / event.total);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const documentInfo = JSON.parse(xhr.responseText) as DocumentInfo;
          resolve(documentInfo);
        } catch {
          reject(new ApiError('Failed to parse upload response.', xhr.status));
        }
      } else {
        let message = `Upload failed with status ${xhr.status}.`;
        let code: string | undefined;
        try {
          const data = JSON.parse(xhr.responseText) as ApiErrorResponse;
          if (data?.error?.message) {
            message = data.error.message;
            code = data.error.code;
          }
        } catch {
          // ignore
        }
        reject(new ApiError(message, xhr.status, code));
      }
    };

    xhr.onerror = () => {
      reject(
        new ApiError(
          'Cannot reach the backend. Check that the FastAPI server is running.',
          0
        )
      );
    };

    xhr.open('POST', `${API_BASE_URL}/documents/upload`);
    xhr.send(formData);
  });
}

export async function deleteDocument(documentId: string): Promise<void> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/documents/${encodeURIComponent(documentId)}`,
      {
        method: 'DELETE',
      }
    );

    if (!res.ok && res.status !== 204) {
      let message = `Failed to delete document (${res.status})`;
      let code: string | undefined;
      try {
        const data = (await res.json()) as ApiErrorResponse;
        if (data?.error?.message) {
          message = data.error.message;
          code = data.error.code;
        }
      } catch {
        // ignore
      }
      throw new ApiError(message, res.status, code);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(apiErrorMessage(error));
  }
}

export async function askQuestion(question: string): Promise<ChatResponse> {
  try {
    const body: ChatRequest = { question };
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      let message = `Request failed with status ${res.status}.`;
      let code: string | undefined;
      try {
        const data = (await res.json()) as ApiErrorResponse;
        if (data?.error?.message) {
          message = data.error.message;
          code = data.error.code;
        }
      } catch {
        // ignore
      }
      throw new ApiError(message, res.status, code);
    }

    return await res.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(apiErrorMessage(error));
  }
}

