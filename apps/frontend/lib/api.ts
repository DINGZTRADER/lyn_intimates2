import { cookies } from 'next/headers';
import { AdminOverview, Product } from './types';
import {
  fetchWithTimeout,
  getPublicApiBaseUrl,
  getServerApiBaseUrl,
} from './api-runtime';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getBaseUrl() {
  return typeof window === 'undefined' ? getServerApiBaseUrl() : getPublicApiBaseUrl();
}

async function parseResponseBody(response: Response) {
  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  return response.text();
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  options?: { token?: string; next?: { revalidate?: number } },
) {
  let response: Response;

  try {
    response = await fetchWithTimeout(`${getBaseUrl()}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...(init?.headers ?? {}),
      },
      next: options?.next,
    });
  } catch (error) {
    throw new ApiError(
      'The service is temporarily unavailable. Please try again shortly.',
      503,
      error,
    );
  }

  if (!response.ok) {
    const body = await parseResponseBody(response);
    const message =
      typeof body === 'string'
        ? body
        : typeof body === 'object' && body !== null && 'message' in body
          ? String(body.message)
          : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status, body);
  }

  return (await parseResponseBody(response)) as T;
}

export async function getProducts() {
  return apiFetch<Product[]>('/products', undefined, {
    next: { revalidate: 30 },
  });
}

export async function getProduct(slug: string) {
  return apiFetch<Product>(`/products/${slug}`, undefined, {
    next: { revalidate: 30 },
  });
}

export async function getAdminOverview() {
  const token = cookies().get('admin_token')?.value;

  if (!token) {
    throw new ApiError('Missing admin token', 401);
  }

  return apiFetch<AdminOverview>('/admin/overview', undefined, {
    token,
    next: { revalidate: 0 },
  });
}
