import React from 'react';
import { GoogleDriveFile } from '../../services/googleDriveService';
import { AlertTriangle, Trash2, X, ShieldAlert, FileText } from 'lucide-react';

interface GoogleDriveDeleteConfirmModalProps {
  isOpen: boolean;
  file: GoogleDriveFile | null;
  isPermanent?: boolean;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const GoogleDriveDeleteConfirmModal: React.FC<GoogleDriveDeleteConfirmModalProps> = ({
  isOpen,
  file,
  isPermanent = false,
  isDeleting,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-lg bg-[#0A0D14] border border-red-500/40 rounded-2xl shadow-[0_20px_60px_rgba(239,68,68,0.2)] overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drive-delete-title"
      >
        {/* Header with warning styling */}
        <div className="bg-gradient-to-r from-red-950/70 via-red-900/30 to-black px-6 py-5 border-b border-red-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="drive-delete-title" className="text-base font-serif font-bold text-white tracking-wide">
                {isPermanent ? 'Permanent File Deletion' : 'Move to Google Drive Trash'}
              </h3>
              <p className="text-xs text-red-300/80 font-mono-code">
                Google Workspace User Confirmation Required
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="text-neutral-400 hover:text-white transition p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-neutral-300 leading-relaxed">
            {isPermanent ? (
              <>
                Are you sure you want to <strong className="text-red-400 font-semibold">permanently delete</strong> this file from your Google Drive? This action cannot be undone and the file cannot be recovered.
              </>
            ) : (
              <>
                Are you sure you want to move this file to your <strong className="text-amber-300 font-semibold">Google Drive Trash</strong>?
              </>
            )}
          </p>

          {/* Target File Card */}
          <div className="p-4 rounded-xl bg-neutral-900/90 border border-neutral-800 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0 mt-0.5">
              <FileText className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{file.name}</p>
              <div className="flex items-center gap-2 mt-1 text-xs text-neutral-400 font-mono-code">
                <span>ID: {file.id.slice(0, 12)}•••</span>
                {file.size && <span>• {(Number(file.size) / 1024).toFixed(1)} KB</span>}
                {file.mimeType && <span>• {file.mimeType.split('/').pop()}</span>}
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-red-950/30 border border-red-500/20 p-3 text-xs text-red-200/90 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              Explicit confirmation is enforced in accordance with Google Workspace Security Standards to prevent accidental data loss.
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-6 py-4 bg-neutral-950/80 border-t border-neutral-800/80 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-lg border border-neutral-700 hover:border-neutral-500 bg-neutral-900 text-neutral-300 hover:text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-red-950/60 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Processing...
              </span>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                {isPermanent ? 'Permanently Delete' : 'Confirm Move to Trash'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
