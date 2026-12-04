import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../common/Modal';
import CountdownBadge from '../common/CountdownBadge';
import { getDeadlineStatus, formatDateTime } from '../../utils/dateFormatter';
import { uploadSubmissionFile } from '../../services/supabaseService';
import { 
  UploadCloud, 
  Lock, 
  CheckCircle2, 
  FileText, 
  Paperclip, 
  Clock, 
  Send,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

export default function SubmitActivityModal({ isOpen, onClose, classroom, activity }) {
  const { currentUser, submitActivity, showToast } = useApp();

  const deadlineStatus = getDeadlineStatus(activity?.dueDate);
  const isClosed = deadlineStatus.isClosed;

  const existingSub = classroom?.submissions?.find(
    s => s.activityId === activity?.id && s.studentId === currentUser.id
  );

  const [notes, setNotes] = useState(existingSub?.notes || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState(existingSub?.fileName || '');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const formatBytes = (bytes) => {
    if (!bytes) return '';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const handleFilePick = (e) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('El archivo supera el máximo permitido de 25 MB.');
      return;
    }
    setSelectedFile(file);
    setFileName(file.name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isClosed || isUploading) return;

    if (!selectedFile && !existingSub?.fileUrl) {
      setUploadError('Por favor selecciona el archivo de tu tarea antes de enviarla.');
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      let filePayload = {
        fileName: existingSub?.fileName || fileName,
        fileUrl: existingSub?.fileUrl || '',
        storagePath: existingSub?.storagePath || '',
        fileSize: existingSub?.fileSize || 0,
        mimeType: existingSub?.mimeType || ''
      };

      // Upload real file to Supabase Cloud Storage
      if (selectedFile) {
        const uploaded = await uploadSubmissionFile(
          selectedFile,
          classroom.id,
          activity.id,
          currentUser.id
        );
        filePayload = {
          fileName: uploaded.fileName,
          fileUrl: uploaded.publicUrl,
          storagePath: uploaded.storagePath,
          fileSize: uploaded.fileSize,
          mimeType: uploaded.mimeType
        };
      }

      const ok = await submitActivity(classroom.id, activity.id, {
        notes,
        ...filePayload
      });

      if (ok) {
        onClose();
      }
    } catch (err) {
      console.error('Error al subir entrega:', err);
      const msg = err?.message || 'No se pudo subir el archivo. Verifica tu conexión e intenta de nuevo.';
      setUploadError(msg);
      showToast('Error al Subir Archivo', msg, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={existingSub ? 'Detalles de tu Entrega' : 'Entregar Actividad o Tarea'}
      subtitle={`${activity?.title} · ${classroom?.name}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        {/* Deadline Status Banner */}
        <div className={`p-4 rounded-xl border flex items-start gap-3 ${
          isClosed ? 'bg-rose-50 border-rose-300 text-rose-900' : 'bg-slate-50 border-slate-200'
        }`}>
          {isClosed ? (
            <div className="p-2 bg-rose-100 rounded-lg text-rose-600 flex-shrink-0">
              <Lock className="w-5 h-5 animate-pulse" />
            </div>
          ) : (
            <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600 flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-bold uppercase tracking-wider ${isClosed ? 'text-rose-700' : 'text-slate-700'}`}>
                {isClosed ? 'Apartado Cerrado por Límite de Tiempo' : 'Entrega Habilitada · Nube Supabase'}
              </span>
              <CountdownBadge dueDate={activity?.dueDate} showDate={false} size="sm" />
            </div>

            <p className="text-xs mt-1 text-slate-600">
              Fecha límite oficial: <strong className="text-slate-800">{formatDateTime(activity?.dueDate)}</strong>
            </p>

            {isClosed && (
              <p className="text-xs text-rose-700 mt-2 font-medium bg-white/60 p-2 rounded border border-rose-200">
                ⛔ <strong>El tiempo reglamentario ha expirado.</strong> Pasando la fecha y hora fijada por el docente titular, el apartado se cierra de forma estricta.
              </p>
            )}
          </div>
        </div>

        {/* Previous Grade & Teacher Feedback */}
        {existingSub && existingSub.grade !== null && existingSub.grade !== undefined && (
          <div className="p-4 bg-emerald-50/80 border border-emerald-300 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Calificación Obtenida
              </span>
              <span className="text-xl font-black text-emerald-700 bg-white px-3 py-0.5 rounded-lg border border-emerald-200 shadow-sm">
                {existingSub.grade} / 100
              </span>
            </div>

            {existingSub.feedback && (
              <div className="bg-white p-3 rounded-lg border border-emerald-100 text-xs">
                <span className="font-bold text-slate-700 block mb-0.5">Retroalimentación del Profesor:</span>
                <p className="text-slate-600 italic">"{existingSub.feedback}"</p>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Calificado por: {existingSub.gradedBy || classroom.teacherName} · {formatDateTime(existingSub.gradedAt)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Existing Cloud File Preview Link */}
        {existingSub?.fileUrl && existingSub.fileUrl.startsWith('http') && (
          <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <span className="font-mono font-bold text-indigo-900 truncate">
                Archivo actual: {existingSub.fileName}
              </span>
            </div>
            <a
              href={existingSub.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-indigo-700 font-bold border border-indigo-200 hover:bg-indigo-100 transition flex-shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Abrir</span>
            </a>
          </div>
        )}

        {uploadError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Real File Upload Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4 text-ipsur-pink-500" />
              Adjuntar Archivo de la Tarea (PDF, Word, Excel, Imágenes, ZIP) *
            </label>

            {!isClosed ? (
              <div className="border-2 border-dashed border-slate-300 hover:border-ipsur-navy-500 rounded-xl p-4 text-center bg-slate-50 transition cursor-pointer relative group">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.jpg,.jpeg,.png,.webp,.txt"
                  onChange={handleFilePick}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isClosed || isUploading}
                />
                <Paperclip className="w-8 h-8 text-slate-400 group-hover:text-ipsur-navy-600 mx-auto mb-1 transition" />
                <p className="text-xs font-bold text-slate-700">
                  {selectedFile
                    ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
                    : fileName || 'Arrastra tu archivo aquí o haz clic para explorar'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Almacenamiento seguro en la nube · Formatos .pdf, .docx, .xlsx, .pptx, imágenes, .zip (Máx. 25 MB)
                </p>
              </div>
            ) : (
              <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>{existingSub ? `Archivo enviado: ${existingSub.fileName}` : 'No se envió ningún archivo a tiempo.'}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Notas / Comentarios para el Profesor
            </label>
            <textarea
              rows={3}
              disabled={isClosed || isUploading}
              placeholder="Escribe dudas, aclaraciones o resumen de tu entrega..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full text-xs text-slate-700 bg-white border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-ipsur-navy-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              disabled={isUploading}
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cerrar
            </button>

            {!isClosed && (
              <button
                type="submit"
                disabled={isUploading}
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-ipsur-navy-700 to-ipsur-pink-600 hover:from-ipsur-navy-800 hover:to-ipsur-pink-700 rounded-xl shadow-md transition cursor-pointer disabled:opacity-60"
              >
                {isUploading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Subiendo archivo a la nube...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{existingSub ? 'Actualizar Entrega' : 'Enviar Tarea'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </Modal>
  );
}
