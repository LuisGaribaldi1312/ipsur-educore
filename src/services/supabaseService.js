import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qrwnxfqahvwbpjbgpjnf.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_gZvgDLam9Rt5pj3N41Wevg_E0N4yiUh';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

export const STORAGE_BUCKETS = {
  SUBMISSIONS: 'ipsur-submissions',
  MATERIALS: 'ipsur-materials',
  PREREGISTRATIONS: 'ipsur-preregistrations'
};

// Sanitize filenames for clean cloud Storage object paths
function sanitizeFileName(name = 'archivo') {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 100);
}

// Helper: Convert a dataURL (compressed JPEG/PDF) to a Blob for Supabase Storage upload
export function dataUrlToBlob(dataUrl) {
  const arr = dataUrl.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

// ============================================================================
// 1. REAL CLOUD FILE STORAGE UPLOADERS (200+ Students Ready)
// ============================================================================

export async function uploadSubmissionFile(file, classroomId, activityId, studentId) {
  if (!file) throw new Error('Archivo no seleccionado.');
  const maxBytes = 25 * 1024 * 1024; // 25 MB
  if (file.size > maxBytes) {
    throw new Error('El archivo excede el límite máximo de 25 MB.');
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = `${classroomId}/${activityId}/${studentId}_${Date.now()}_${safeName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.SUBMISSIONS)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || 'application/octet-stream'
    });

  if (error) {
    throw new Error(`Error al subir entrega a la nube: ${error.message}`);
  }

  const { data: pub } = supabase.storage
    .from(STORAGE_BUCKETS.SUBMISSIONS)
    .getPublicUrl(storagePath);

  return {
    publicUrl: pub.publicUrl,
    storagePath,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type || 'application/octet-stream'
  };
}

export async function uploadMaterialFile(file, classroomId) {
  if (!file) throw new Error('Archivo no seleccionado.');
  const maxBytes = 25 * 1024 * 1024; // 25 MB
  if (file.size > maxBytes) {
    throw new Error('El recurso excede el límite máximo de 25 MB.');
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = `${classroomId}/${Date.now()}_${safeName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.MATERIALS)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || 'application/octet-stream'
    });

  if (error) {
    throw new Error(`Error al subir material didáctico: ${error.message}`);
  }

  const { data: pub } = supabase.storage
    .from(STORAGE_BUCKETS.MATERIALS)
    .getPublicUrl(storagePath);

  return {
    publicUrl: pub.publicUrl,
    storagePath,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type || 'application/octet-stream'
  };
}

export async function uploadPreregistrationFile(blobOrFile, folio, docId, originalName = 'documento.jpg') {
  if (!blobOrFile) return null;
  const safeName = sanitizeFileName(originalName);
  const storagePath = `${folio}/${docId}_${Date.now()}_${safeName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.PREREGISTRATIONS)
    .upload(storagePath, blobOrFile, {
      cacheControl: '3600',
      upsert: true,
      contentType: blobOrFile.type || 'image/jpeg'
    });

  if (error) {
    throw new Error(`Error al subir documento de preinscripción: ${error.message}`);
  }

  const { data: pub } = supabase.storage
    .from(STORAGE_BUCKETS.PREREGISTRATIONS)
    .getPublicUrl(storagePath);

  return {
    publicUrl: pub.publicUrl,
    storagePath,
    fileName: originalName,
    fileSize: blobOrFile.size || 0,
    mimeType: blobOrFile.type || 'image/jpeg'
  };
}

// ============================================================================
// 2. SECURE POSTGRESQL RPC API (Role-Scoped & Portal-Isolated)
// ============================================================================

async function callRpc(fnName, params = {}) {
  const { data, error } = await supabase.rpc(fnName, params);
  if (error) {
    console.error(`[IPSUR Supabase] Error en ${fnName}:`, error);
    return { success: false, message: error.message || 'Error de conexión con la base de datos.' };
  }
  return data || { success: false, message: 'Respuesta vacía del servidor.' };
}

export async function sbLogin(identifier, password, portalLevel = 'prepa') {
  return callRpc('ipsur_login', {
    p_identifier: identifier,
    p_password: password,
    p_portal_level: portalLevel
  });
}

export async function sbLogout(token) {
  if (!token) return { success: true };
  return callRpc('ipsur_logout', { p_token: token });
}

export async function sbGetPortalData(token, portalLevel = 'prepa') {
  return callRpc('ipsur_get_portal_data', {
    p_token: token,
    p_portal_level: portalLevel
  });
}

export async function sbAcceptLegal(token, portalLevel = 'prepa', version = 'v1.0-2026') {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 180) : 'Web';
  return callRpc('ipsur_accept_legal', {
    p_token: token,
    p_portal_level: portalLevel,
    p_version: version,
    p_user_agent: ua
  });
}

export async function sbCreateUser(token, payload) {
  return callRpc('ipsur_create_user', { p_token: token, p_payload: payload });
}

export async function sbUpdateUser(token, targetId, payload) {
  return callRpc('ipsur_update_user', {
    p_token: token,
    p_target_id: targetId,
    p_payload: payload
  });
}

export async function sbArchiveUser(token, targetId) {
  return callRpc('ipsur_archive_user', { p_token: token, p_target_id: targetId });
}

export async function sbToggleUserStatus(token, targetId) {
  return callRpc('ipsur_toggle_user_status', { p_token: token, p_target_id: targetId });
}

export async function sbUpsertClassroom(token, payload) {
  return callRpc('ipsur_upsert_classroom', { p_token: token, p_payload: payload });
}

export async function sbArchiveClassroom(token, classroomId) {
  return callRpc('ipsur_archive_classroom', { p_token: token, p_classroom_id: classroomId });
}

export async function sbCreateClassroomActivity(token, classroomId, payload) {
  return callRpc('ipsur_create_classroom_activity', {
    p_token: token,
    p_classroom_id: classroomId,
    p_payload: payload
  });
}

export async function sbAddClassroomMaterial(token, classroomId, payload) {
  return callRpc('ipsur_add_classroom_material', {
    p_token: token,
    p_classroom_id: classroomId,
    p_payload: payload
  });
}

export async function sbSubmitActivity(token, classroomId, activityId, payload) {
  return callRpc('ipsur_submit_activity', {
    p_token: token,
    p_classroom_id: classroomId,
    p_activity_id: activityId,
    p_payload: payload
  });
}

export async function sbGradeSubmission(token, classroomId, activityId, studentId, grade, feedback = '') {
  return callRpc('ipsur_grade_submission', {
    p_token: token,
    p_classroom_id: classroomId,
    p_activity_id: activityId,
    p_student_id: studentId,
    p_grade: Number(grade),
    p_feedback: feedback
  });
}

export async function sbUpdateStudentAssessment(token, classroomId, studentId, assessment) {
  return callRpc('ipsur_update_student_assessment', {
    p_token: token,
    p_classroom_id: classroomId,
    p_student_id: studentId,
    p_assessment: assessment
  });
}

export async function sbCreatePreregistration(payload) {
  return callRpc('ipsur_create_preregistration', { p_payload: payload });
}

export async function sbUpdatePreregistration(token, folio, payload) {
  return callRpc('ipsur_update_preregistration', {
    p_token: token,
    p_folio: folio,
    p_payload: payload
  });
}

export async function sbLookupPreregistration(token, folio, portalLevel = 'prepa') {
  return callRpc('ipsur_lookup_preregistration', {
    p_token: token,
    p_folio: folio,
    p_portal_level: portalLevel
  });
}

export async function sbAddPayment(token, payload) {
  return callRpc('ipsur_add_payment', { p_token: token, p_payload: payload });
}

export async function sbUpsertProcedure(token, payload) {
  return callRpc('ipsur_upsert_procedure', { p_token: token, p_payload: payload });
}

// ============================================================================
// 3. LIGHTWEIGHT LOGIN EVENT LISTENER (Scales cleanly to 200+ users)
// ============================================================================
export function subscribeToSupabaseLoginEvents(onLoginEvent) {
  try {
    const channel = supabase
      .channel('ipsur_login_events_channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'ipsur_login_events' },
        (payload) => {
          const row = payload?.new;
          if (row && onLoginEvent) {
            onLoginEvent({
              id: row.id,
              userId: row.user_id,
              userName: row.user_name,
              userRole: row.user_role,
              userTitle: row.user_title,
              userAvatar: row.user_avatar,
              portalLevel: row.portal_level,
              timestamp: row.created_at
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  } catch (err) {
    console.warn('[IPSUR Supabase] Realtime subscription notice:', err.message);
    return () => {};
  }
}
