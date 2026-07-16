import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';

export interface DeviceIdentity {
  id: string;
  ip: string;
  userId: string;
  hostname: string | null;
  org: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface KeyIdentity {
  id: string;
  keySha256: string;
  userId: string;
  org: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertDeviceInput {
  ip: string;
  userId: string;
  hostname?: string;
}

export interface UpsertKeyIdentityInput {
  keySha256: string;
  userId: string;
}

export const devicesApi = {
  list: () => apiClient.get<DeviceIdentity[]>(endpoints.devices.list),
  listKeyIdentities: () => apiClient.get<KeyIdentity[]>(endpoints.devices.keys),
  upsert: (input: UpsertDeviceInput) => apiClient.post<DeviceIdentity>(endpoints.devices.list, input),
  upsertKeyIdentity: (input: UpsertKeyIdentityInput) => apiClient.post<KeyIdentity>(endpoints.devices.keys, input),
};
