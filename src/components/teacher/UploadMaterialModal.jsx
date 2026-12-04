import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../common/Modal';
import { uploadMaterialFile } from '../../services/supabaseService';
import { UploadCloud, FileText, Video, Presentation, Link as LinkIcon, Layers, Paperclip, AlertCircle } from 'lucide-react';

export default function UploadMaterialModal({ isOpen, onClose, classroom }) {
  const { addMaterial, showToast } = useApp();

  const rubricTopics = classroom?.rubric?.topics || [];

  const [title, setTitle] = useState('');
  const [unitId, setUnitId] = useState(rubricTopics[0]?.id || 'top-1');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('pdf');
  const [selectedFile, setSelectedFile] = useState(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const formatBytes = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const handleFilePick = (e) => {
    setErrorMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg('El archivo excede el límite máximo de 25 MB.');
      return;
    }
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !classroom?.id || isUploading) return;

    if (!selectedFile && !externalUrl.trim()) {
      setErrorMsg('Adjunta un archivo (PDF, diapositivas, guía) o pega un enlace externo.');
      return;
    }

    setIsUploading(true);
    setErrorMsg('');

    try {
      const selectedTopic = rubricTopics.find(t => t.id === unitId);
      let url = externalUrl.trim();
      let storagePath = '';
      let fileName = title.trim();
      let fileSize = 0;

      if (selectedFile) {
        const uploaded = await uploadMaterialFile(selectedFile, classroom.id);
        url = uploaded.publicUrl;
        storagePath = uploaded.storagePath;
        fileName = uploaded.fileName;
        fileSize = uploaded.fileSize;
      }

      await addMaterial(classroom.id, {
        title: title.trim(),
        unitId: unitId || 'top-general',
        unitTitle: selectedTopic ? `${selectedTopic.unit}` : 'Material General',
        description: description.trim(),
        type,
        fileName,
        url,
        fileUrl: url,
        storagePath,
        fileSize
      });

      onClose();
    } catch (err) {
      const msg = err?.message || 'Error al subir el material didáctico.';
      setErrorMsg(msg);
      showToast('Error al Subir Material', msg, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Subir Material de Clase y Recursos Didácticos"
      subtitle={`Sala: ${classroom?.name} · Almacenamiento real en la nube Supabase.`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-ipsur-pink-500" />
            Asociar a Unidad / Tema del Temario Oficial *
          </label>
          <select
            required
            value={unitId}
            onChange={e => setUnitId(e.target.value)}
            className="w-full text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-ipsur-navy-500 outline-none"
          >
            {rubricTopics.length === 0 ? (
              <option value="top-general">Material General de la Asignatura</option>
            ) : (
              rubricTopics.map(topic => (
                <option key={topic.id} value={topic.id}>
                  {topic.unit}: {topic.title}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Tipo de Material Didáctico *
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'pdf', label: 'PDF / Lectura', icon: FileText },
              { id: 'video', label: 'Video Clase', icon: Video },
              { id: 'presentation', label: 'Diapositivas', icon: Presentation || FileText },
              { id: 'document', label: 'Enlace Web', icon: LinkIcon }
            ].map(item => {
              const Icon = item.icon;
              const isSelected = type === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setType(item.id)}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition cursor-pointer ${
                    isSelected 
                      ? 'bg-ipsur-navy-50 border-ipsur-navy-500 text-ipsur-navy-800 font-bold ring-1 ring-ipsur-navy-400' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-ipsur-navy-600' : 'text-slate-400'}`} />
                  <span className="text-[11px]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Título del Material *
          </label>
          <input
            type="text"
            required
            placeholder="Ej. Guía Teórica y Ejercicios Resueltos"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-ipsur-navy-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Descripción y Orientaciones para el Estudiante
          </label>
          <textarea
            rows={2}
            placeholder="Explica qué encontrará el estudiante en este material..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full text-xs text-slate-700 bg-white border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-ipsur-navy-500 outline-none"
          />
        </div>

        {/* Real Cloud File Picker */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
            <UploadCloud className="w-4 h-4 text-ipsur-pink-500" />
            Subir Archivo Real a la Nube (PDF, PPTX, DOCX, Imágenes — Máx. 25 MB)
          </label>
          <div className="border-2 border-dashed border-slate-300 hover:border-ipsur-navy-500 rounded-xl p-3.5 text-center bg-slate-50 transition cursor-pointer relative">
            <input
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.jpg,.jpeg,.png,.webp,.txt"
              onChange={handleFilePick}
              disabled={isUploading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Paperclip className="w-6 h-6 text-slate-400 mx-auto mb-1" />
            <p className="text-xs font-bold text-slate-700">
              {selectedFile
                ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
                : 'Haz clic o arrastra un archivo para subirlo'}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            O Enlace Externo (YouTube, Google Drive, Meet, Página Web)
          </label>
          <input
            type="url"
            placeholder="https://..."
            value={externalUrl}
            onChange={e => setExternalUrl(e.target.value)}
            className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 font-mono"
          />
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
          <button
            type="button"
            disabled={isUploading}
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isUploading}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-ipsur-navy-700 to-ipsur-pink-600 hover:from-ipsur-navy-800 hover:to-ipsur-pink-700 rounded-xl shadow-md transition cursor-pointer disabled:opacity-60"
          >
            {isUploading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Subiendo material...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>Publicar Material</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
