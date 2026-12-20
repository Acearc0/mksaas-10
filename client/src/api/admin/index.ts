import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  AdminAnalyticsResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminMessageListResponse,
  AdminOrderDetailResponse,
  AdminOrderListResponse,
  AdminOverviewResponse,
  AdminProfile,
  ContactMessage,
  MessageStatus,
  OrderStatus,
  Product,
  ShipOrderRequest,
  UpdateContactMessageRequest,
  UpdateProductRequest,
} from '@shared/api.interface';
import { ensureAllowed } from '../http';

export interface AdminOrderListParams {
  status?: OrderStatus;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface AdminMessageListParams {
  status?: MessageStatus;
  q?: string;
  page?: number;
  pageSize?: number;
}

function authConfig(token: string) {
  return { headers: { 'X-App-Auth-Token': `Bearer ${token}` } };
}

export async function login(body: AdminLoginRequest): Promise<AdminLoginResponse> {
  const response = await axiosForBackend.post<AdminLoginResponse>('/api/admin/login', body);
  return ensureAllowed(response);
}

export async function me(token: string): Promise<AdminProfile> {
  const response = await axiosForBackend.get<AdminProfile>('/api/admin/me', authConfig(token));
  return ensureAllowed(response);
}

export async function logout(token: string): Promise<{ success: boolean }> {
  const response = await axiosForBackend.post<{ success: boolean }>(
    '/api/admin/logout',
    undefined,
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function getOverview(token: string): Promise<AdminOverviewResponse> {
  const response = await axiosForBackend.get<AdminOverviewResponse>(
    '/api/admin/overview',
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function listOrders(
  token: string,
  params: AdminOrderListParams = {},
): Promise<AdminOrderListResponse> {
  const response = await axiosForBackend.get<AdminOrderListResponse>('/api/admin/orders', {
    ...authConfig(token),
    params,
  });
  return ensureAllowed(response);
}

export async function getOrder(
  token: string,
  orderNumber: string,
): Promise<AdminOrderDetailResponse> {
  const response = await axiosForBackend.get<AdminOrderDetailResponse>(
    `/api/admin/orders/${encodeURIComponent(orderNumber)}`,
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function processOrder(
  token: string,
  orderNumber: string,
): Promise<AdminOrderDetailResponse> {
  const response = await axiosForBackend.post<AdminOrderDetailResponse>(
    `/api/admin/orders/${encodeURIComponent(orderNumber)}/process`,
    undefined,
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function shipOrder(
  token: string,
  orderNumber: string,
  body: ShipOrderRequest,
): Promise<AdminOrderDetailResponse> {
  const response = await axiosForBackend.post<AdminOrderDetailResponse>(
    `/api/admin/orders/${encodeURIComponent(orderNumber)}/ship`,
    body,
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function deliverOrder(
  token: string,
  orderNumber: string,
): Promise<AdminOrderDetailResponse> {
  const response = await axiosForBackend.post<AdminOrderDetailResponse>(
    `/api/admin/orders/${encodeURIComponent(orderNumber)}/deliver`,
    undefined,
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function listProducts(token: string): Promise<Product[]> {
  const response = await axiosForBackend.get<Product[]>('/api/admin/products', authConfig(token));
  return ensureAllowed(response);
}

export async function updateProduct(
  token: string,
  id: string,
  body: UpdateProductRequest,
): Promise<Product> {
  const response = await axiosForBackend.patch<Product>(
    `/api/admin/products/${encodeURIComponent(id)}`,
    body,
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function getAnalytics(
  token: string,
  days: number,
): Promise<AdminAnalyticsResponse> {
  const response = await axiosForBackend.get<AdminAnalyticsResponse>('/api/admin/analytics', {
    ...authConfig(token),
    params: { days },
  });
  return ensureAllowed(response);
}

export async function listMessages(
  token: string,
  params: AdminMessageListParams = {},
): Promise<AdminMessageListResponse> {
  const response = await axiosForBackend.get<AdminMessageListResponse>('/api/admin/messages', {
    ...authConfig(token),
    params,
  });
  return ensureAllowed(response);
}

export async function updateMessage(
  token: string,
  id: string,
  body: UpdateContactMessageRequest,
): Promise<ContactMessage> {
  const response = await axiosForBackend.patch<ContactMessage>(
    `/api/admin/messages/${encodeURIComponent(id)}`,
    body,
    authConfig(token),
  );
  return ensureAllowed(response);
}

export async function deleteMessage(token: string, id: string): Promise<{ success: boolean }> {
  const response = await axiosForBackend.delete<{ success: boolean }>(
    `/api/admin/messages/${encodeURIComponent(id)}`,
    authConfig(token),
  );
  return ensureAllowed(response);
}
