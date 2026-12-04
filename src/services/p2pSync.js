// Lightweight Same-Device Cross-Tab Sync (Replaces heavy WebRTC/BitTorrent P2P mesh for 200+ concurrent students)
// All multi-device persistence and real-time sync is handled by Supabase PostgreSQL & Cloud Storage.

let broadcastChannel = null;
const SELF_ID = `tab-${Math.random().toString(36).slice(2, 10)}`;

try {
  if (typeof window !== 'undefined' && window.BroadcastChannel) {
    broadcastChannel = new BroadcastChannel('ipsur_local_tab_sync_v2');
  }
} catch {
  // Ignore if BroadcastChannel is unavailable
}

export function mergeEntities(localList = [], incomingList = []) {
  const map = new Map();
  (localList || []).forEach(item => {
    if (item?.id) map.set(item.id, item);
  });
  (incomingList || []).forEach(incoming => {
    if (!incoming?.id) return;
    const existing = map.get(incoming.id);
    if (!existing) {
      map.set(incoming.id, incoming);
    } else {
      const existingTime = new Date(existing.updatedAt || existing.createdAt || 0).getTime();
      const incomingTime = new Date(incoming.updatedAt || incoming.createdAt || 0).getTime();
      if (incomingTime >= existingTime) {
        map.set(incoming.id, { ...existing, ...incoming });
      }
    }
  });
  return Array.from(map.values());
}

export function mergeClassrooms(localClassrooms = [], incomingClassrooms = []) {
  const map = new Map();
  (localClassrooms || []).forEach(c => {
    if (c?.id) map.set(c.id, c);
  });
  (incomingClassrooms || []).forEach(incoming => {
    if (!incoming?.id) return;
    const existing = map.get(incoming.id);
    if (!existing) {
      map.set(incoming.id, incoming);
    } else {
      map.set(incoming.id, {
        ...existing,
        ...incoming,
        activities: mergeEntities(existing.activities || [], incoming.activities || []),
        materials: mergeEntities(existing.materials || [], incoming.materials || []),
        submissions: mergeEntities(existing.submissions || [], incoming.submissions || []),
        studentAssessments: {
          ...(existing.studentAssessments || {}),
          ...(incoming.studentAssessments || {})
        }
      });
    }
  });
  return Array.from(map.values());
}

export function initP2PMesh({ onMergeState, onPeerCountChange }) {
  if (onPeerCountChange) onPeerCountChange(1);
  if (broadcastChannel) {
    broadcastChannel.onmessage = (event) => {
      const msg = event?.data;
      if (msg && msg.senderId !== SELF_ID && onMergeState) {
        onMergeState(msg.payload, msg.senderId, true);
      }
    };
  }
}

export function broadcastMutation(type, data) {
  if (!broadcastChannel) return;
  try {
    broadcastChannel.postMessage({
      senderId: SELF_ID,
      payload: { type, data }
    });
  } catch {
    // Ignore serialization errors
  }
}

export function triggerManualSync() {
  return true;
}

export function getPeerId() {
  return SELF_ID;
}
