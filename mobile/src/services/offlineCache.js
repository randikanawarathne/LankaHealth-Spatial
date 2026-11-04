import AsyncStorage from '@react-native-async-storage/async-storage';
import { submitIncidentReport } from './supabase';

const STORAGE_KEY_QUEUE = '@lankahealth_offline_queue_v1';

export async function getQueuedReports() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_QUEUE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function queueOfflineReport(report) {
  try {
    const queue = await getQueuedReports();
    queue.push({
      ...report,
      timestamp: Date.now(),
    });
    await AsyncStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(queue));
    return true;
  } catch {
    return false;
  }
}

export async function flushOfflineQueue() {
  const queue = await getQueuedReports();
  if (queue.length === 0) return 0;

  let syncedCount = 0;
  const remaining = [];

  for (const item of queue) {
    const res = await submitIncidentReport(item.lat, item.lng, item.type, item.description);
    if (res.success) {
      syncedCount++;
    } else {
      remaining.push(item);
    }
  }

  await AsyncStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(remaining));
  return syncedCount;
}

