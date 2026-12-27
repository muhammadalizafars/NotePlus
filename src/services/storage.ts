import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Clean persistence seam.
 * Saat nanti backend ASP.NET Core (.NET) + SQL Server sudah siap,
 * Anda cukup mengganti implementasi adapter ini dengan fetch/REST API client
 * tanpa mengubah logika layar maupun hooks.
 */
export interface StorageAdapter {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
}

export const asyncStorageAdapter: StorageAdapter = {
  async read(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async write(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Abaikan kegagalan tulis agar UI tetap responsif.
    }
  },
};
