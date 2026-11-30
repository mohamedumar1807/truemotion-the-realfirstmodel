import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  googleSignIn,
  googleLogout,
  getCachedGoogleUser,
  isGoogleDriveConnected,
  subscribeToGoogleAuth,
} from '../../services/googleAuthService';
import {
  GoogleDriveFile,
  DriveStorageInfo,
  listDriveFiles,
  getDriveStorageInfo,
  uploadWatchDossierToDrive,
  uploadCertificateMarkdownToDrive,
  uploadCustomFileToDrive,
  deleteDriveFile,
  trashDriveFile,
} from '../../services/googleDriveService';
import { GoogleDriveDeleteConfirmModal } from './GoogleDriveDeleteConfirmModal';
import {
  FolderLock,
  Cloud,
  CheckCircle2,
  RefreshCw,
  Search,
  ExternalLink,
  Trash2,
  Upload,
  FileText,
  ShieldCheck,
  Crown,
  Database,
  X,
  AlertCircle,
  FileCode,
  HardDrive,
  LogOut,
  Sparkles,
} from 'lucide-react';

interface GoogleDriveVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedWatchId?: string | null;
}

export const GoogleDriveVaultModal: React.FC<GoogleDriveVaultModalProps> = ({
  isOpen,
  onClose,
  preselectedWatchId,
}) => {
  const { watches, certificates, passports, proofRecords, salonTheme } = useApp();
  const isHeritage = salonTheme === 'heritage-green';

  const [isConnected, setIsConnected] = useState<boolean>(isGoogleDriveConnected());
  const [googleUser, setGoogleUser] = useState(getCachedGoogleUser());
  const [storageInfo, setStorageInfo] = useState<DriveStorageInfo | null>(null);
  const [files, setFiles] = useState<GoogleDriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'files' | 'sync' | 'upload'>('files');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Sync selection
  const [selectedWatchToSync, setSelectedWatchToSync] = useState<string>(
    preselectedWatchId || (watches.length > 0 ? watches[0].watchId : '')
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Custom file upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [fileDescription, setFileDescription] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Deletion confirmation modal state (MANDATORY per Google Workspace security requirements)
  const [deleteTargetFile, setDeleteTargetFile] = useState<GoogleDriveFile | null>(null);
  const [isPermanentDelete, setIsPermanentDelete] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Subscribe to Google Auth changes
  useEffect(() => {
    const unsubscribe = subscribeToGoogleAuth((user, token) => {
      const connected = Boolean(user && token);
      setIsConnected(connected);
      setGoogleUser(user);
      if (connected) {
        refreshStorageAndFiles();
      } else {
        setStorageInfo(null);
        setFiles([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Update selected watch if preselected changes
  useEffect(() => {
    if (preselectedWatchId) {
      setSelectedWatchToSync(preselectedWatchId);
      setActiveTab('sync');
    }
  }, [preselectedWatchId]);

  // Load storage info and files when connected
  const refreshStorageAndFiles = async () => {
    if (!isGoogleDriveConnected()) return;
    setIsLoadingFiles(true);
    setStatusMessage(null);
    try {
      const [storage, driveFiles] = await Promise.all([
        getDriveStorageInfo(),
        listDriveFiles({ search: searchQuery }),
      ]);
      setStorageInfo(storage);
      setFiles(driveFiles);
    } catch (err: any) {
      console.error('Error refreshing Google Drive files:', err);
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Failed to list Google Drive files. Please re-authenticate.',
      });
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSignIn = async () => {
    setIsAuthenticating(true);
    setStatusMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setIsConnected(true);
        setGoogleUser(result.user);
        setStatusMessage({
          type: 'success',
          text: `Connected to Google Drive as ${result.user.email}. TrueMotion QC Vault ready.`,
        });
        await refreshStorageAndFiles();
      }
    } catch (err: any) {
      console.error('Google Sign In failed:', err);
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Google Drive authentication could not be completed.',
      });
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await googleLogout();
      setIsConnected(false);
      setGoogleUser(null);
      setFiles([]);
      setStorageInfo(null);
      setStatusMessage({
        type: 'info',
        text: 'Signed out of Google Drive session.',
      });
    } catch (err: any) {
      console.error('Logout error:', err);
    }
  };

  // Sync selected watch dossier to Google Drive
  const handleSyncWatchDossier = async () => {
    const watch = watches.find((w) => w.watchId === selectedWatchToSync);
    if (!watch) return;

    const cert = certificates.find((c) => c.watchId === watch.watchId);
    const pass = passports.find((p) => p.watchId === watch.watchId);
    const proof = proofRecords.find((pr) => pr.watchId === watch.watchId);

    setIsSyncing(true);
    setStatusMessage(null);
    try {
      // 1. Upload structured JSON Dossier
      const dossierFile = await uploadWatchDossierToDrive({
        watch,
        certificate: cert,
        passport: pass,
        proof,
      });

      // 2. If certificate exists, also generate and upload Markdown Certificate
      if (cert) {
        await uploadCertificateMarkdownToDrive({
          watch,
          certificate: cert,
          passport: pass,
        });
      }

      setStatusMessage({
        type: 'success',
        text: `Horological Dossier and Certificate for ${watch.brand} ${watch.model} (${watch.tmqcWatchId}) backed up to Google Drive (File ID: ${dossierFile.id}).`,
      });
      await refreshStorageAndFiles();
      setActiveTab('files');
    } catch (err: any) {
      console.error('Dossier sync error:', err);
      setStatusMessage({
        type: 'error',
        text: `Dossier sync failed: ${err?.message || 'Could not upload to Google Drive'}`,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Back up all verified watches
  const handleBackupAllToDrive = async () => {
    setIsSyncing(true);
    setStatusMessage(null);
    try {
      const verifiedWatches = watches.filter(
        (w) => w.status === 'Listed' || w.status === 'Verified' || w.status === 'Sold'
      );
      const targetWatches = verifiedWatches.length > 0 ? verifiedWatches : watches;

      let uploadedCount = 0;
      for (const w of targetWatches.slice(0, 5)) {
        const cert = certificates.find((c) => c.watchId === w.watchId);
        const pass = passports.find((p) => p.watchId === w.watchId);
        const proof = proofRecords.find((pr) => pr.watchId === w.watchId);
        await uploadWatchDossierToDrive({ watch: w, certificate: cert, passport: pass, proof });
        uploadedCount++;
      }

      setStatusMessage({
        type: 'success',
        text: `Successfully synced ${uploadedCount} Horological Passports to Google Drive Vault.`,
      });
      await refreshStorageAndFiles();
      setActiveTab('files');
    } catch (err: any) {
      console.error('Backup all error:', err);
      setStatusMessage({
        type: 'error',
        text: `Batch backup failed: ${err?.message || 'Error uploading files'}`,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Handle custom file upload to Drive
  const handleCustomUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    setIsUploading(true);
    setStatusMessage(null);
    try {
      const uploaded = await uploadCustomFileToDrive(uploadFile, fileDescription);
      setStatusMessage({
        type: 'success',
        text: `Successfully uploaded ${uploaded.name} to Google Drive TrueMotion QC Vault!`,
      });
      setUploadFile(null);
      setFileDescription('');
      await refreshStorageAndFiles();
      setActiveTab('files');
    } catch (err: any) {
      console.error('Upload error:', err);
      setStatusMessage({
        type: 'error',
        text: `Upload failed: ${err?.message || 'Could not upload file to Google Drive'}`,
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Open mandatory confirmation modal before file deletion
  const requestFileDelete = (file: GoogleDriveFile, permanent = false) => {
    setDeleteTargetFile(file);
    setIsPermanentDelete(permanent);
  };

  // Confirm delete handler (called from GoogleDriveDeleteConfirmModal)
  const handleExecuteDelete = async () => {
    if (!deleteTargetFile) return;
    setIsDeleting(true);
    try {
      if (isPermanentDelete) {
        await deleteDriveFile(deleteTargetFile.id);
      } else {
        await trashDriveFile(deleteTargetFile.id);
      }

      setStatusMessage({
        type: 'success',
        text: isPermanentDelete
          ? `File '${deleteTargetFile.name}' was permanently deleted from Google Drive.`
          : `File '${deleteTargetFile.name}' was moved to Google Drive Trash.`,
      });
      setDeleteTargetFile(null);
      await refreshStorageAndFiles();
    } catch (err: any) {
      console.error('Delete error:', err);
      setStatusMessage({
        type: 'error',
        text: `File deletion failed: ${err?.message || 'Error occurred while contacting Google Drive'}`,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in">
        <div
          className={`w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden transition-all duration-300 ${
            isHeritage
              ? 'bg-[#06140E] border-[#C9A050]/30 text-[#FAF7EE]'
              : 'bg-[#080A10] border-[#D4AF37]/30 text-[#E5E5E7]'
          }`}
          role="dialog"
          aria-modal="true"
        >
          {/* Header Bar */}
          <div
            className={`px-6 py-4.5 border-b flex items-center justify-between shrink-0 ${
              isHeritage
                ? 'bg-gradient-to-r from-[#0C2419] via-[#081811] to-[#040C08] border-[#C9A050]/25'
                : 'bg-gradient-to-r from-[#141824] via-[#0E1018] to-[#06080E] border-[#D4AF37]/25'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-md ${
                  isHeritage
                    ? 'bg-[#123827] border-[#C9A050]/50 text-[#E2C479]'
                    : 'bg-[#1C1810] border-[#D4AF37]/60 text-[#E6CA65]'
                }`}
              >
                <Cloud className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-serif font-bold text-white tracking-wide flex items-center gap-2">
                    Google Drive Horological Vault
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-code uppercase font-semibold ${
                      isConnected
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                      }`}
                    ></span>
                    {isConnected ? 'Drive Connected' : 'Authorization Required'}
                  </span>
                </div>
                <p className="text-xs text-[#A69B82] font-sans">
                  Cryptographic Watch Passports, Inspection Dossiers & Chronometric Archives on Google Drive
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isConnected && (
                <button
                  onClick={refreshStorageAndFiles}
                  disabled={isLoadingFiles}
                  title="Refresh Drive Files"
                  className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-[#D4AF37]/40 transition cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin text-[#D4AF37]' : ''}`} />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* User Account / Auth Banner */}
          <div
            className={`px-6 py-3 border-b flex flex-wrap items-center justify-between gap-4 text-xs ${
              isHeritage ? 'bg-[#081B13]/70 border-[#C9A050]/15' : 'bg-[#0D101A]/80 border-[#D4AF37]/15'
            }`}
          >
            {isConnected && googleUser ? (
              <div className="flex items-center gap-3">
                {googleUser.photoURL ? (
                  <img
                    src={googleUser.photoURL}
                    alt={googleUser.displayName || 'Google User'}
                    className="w-7 h-7 rounded-full border border-[#D4AF37]/40"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center font-bold text-[#E6CA65]">
                    {googleUser.email?.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="font-semibold text-white">
                    {googleUser.displayName || 'Google Workspace User'}
                  </span>
                  <span className="text-[11px] text-[#A69B82] font-mono-code">{googleUser.email}</span>
                </div>
                {storageInfo?.usage && storageInfo?.limit && (
                  <div className="hidden sm:flex items-center gap-2 ml-4 px-2.5 py-1 rounded bg-black/40 border border-neutral-800 text-[10px] text-neutral-300 font-mono-code">
                    <HardDrive className="w-3 h-3 text-[#D4AF37]" />
                    <span>
                      {(Number(storageInfo.usage) / (1024 * 1024 * 1024)).toFixed(1)} GB of{' '}
                      {(Number(storageInfo.limit) / (1024 * 1024 * 1024)).toFixed(0)} GB used
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-neutral-300">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Sign in with Google to synchronize and archive timepiece records to your personal Google Drive.</span>
              </div>
            )}

            <div>
              {isConnected ? (
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-950/20 hover:bg-red-950/40 text-red-300 text-xs font-medium transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              ) : (
                /* Official Google Sign-In Button compliant with GSI design guidelines from workspace-integration */
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={isAuthenticating}
                  className="inline-flex items-center gap-3 px-4 py-2 rounded-lg bg-white hover:bg-neutral-100 text-neutral-800 font-medium text-xs shadow-md transition transform active:scale-95 cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>{isAuthenticating ? 'Authorizing Drive...' : 'Sign in with Google'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Status Alert Banner */}
          {statusMessage && (
            <div
              className={`px-6 py-2.5 text-xs flex items-center justify-between gap-3 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/40 border-b border-emerald-500/30 text-emerald-200'
                  : statusMessage.type === 'error'
                  ? 'bg-red-950/40 border-b border-red-500/30 text-red-200'
                  : 'bg-blue-950/40 border-b border-blue-500/30 text-blue-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {statusMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                {statusMessage.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
                <span>{statusMessage.text}</span>
              </div>
              <button
                onClick={() => setStatusMessage(null)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="px-6 pt-3 border-b border-neutral-800/80 flex items-center gap-4 text-xs font-semibold uppercase tracking-wider shrink-0">
            <button
              onClick={() => setActiveTab('files')}
              className={`pb-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'files'
                  ? 'border-[#D4AF37] text-[#FAF7EE]'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <FolderLock className="w-4 h-4 text-[#D4AF37]" />
              <span>Drive Explorer ({files.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('sync')}
              className={`pb-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'sync'
                  ? 'border-[#D4AF37] text-[#FAF7EE]'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <span>Sync Watch Dossier</span>
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`pb-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'upload'
                  ? 'border-[#D4AF37] text-[#FAF7EE]'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Upload className="w-4 h-4 text-[#D4AF37]" />
              <span>Upload Document</span>
            </button>
          </div>

          {/* Modal Main Content Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* TAB 1: DRIVE FILE EXPLORER */}
            {activeTab === 'files' && (
              <div className="space-y-4">
                {/* Search Bar & Batch Controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && refreshStorageAndFiles()}
                      placeholder="Search files in Google Drive (e.g. TMQC, Rolex, Passport, Certificate)..."
                      className="w-full pl-10 pr-4 py-2 bg-neutral-900/90 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]/50"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={refreshStorageAndFiles}
                      className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-medium transition cursor-pointer"
                    >
                      Search
                    </button>
                    {isConnected && (
                      <button
                        onClick={handleBackupAllToDrive}
                        disabled={isSyncing}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-black font-semibold text-xs transition hover:brightness-110 shadow-md cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{isSyncing ? 'Backing Up...' : 'Back Up All Watches'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Not connected state notice */}
                {!isConnected && (
                  <div className="p-8 rounded-2xl bg-neutral-900/60 border border-neutral-800 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#E6CA65]">
                      <Cloud className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="text-base font-serif font-bold text-white">Google Drive Integration Inactive</h4>
                      <p className="text-xs text-neutral-400 max-w-md mx-auto mt-1">
                        Connect your Google Workspace account to unlock automatic cloud backups, tamper-evident passport sync, and chronometric certificate exports.
                      </p>
                    </div>
                    <button
                      onClick={handleSignIn}
                      disabled={isAuthenticating}
                      className="inline-flex items-center gap-3 px-5 py-2.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-semibold shadow-lg transition cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                      </svg>
                      <span>{isAuthenticating ? 'Connecting...' : 'Sign in with Google to View Drive'}</span>
                    </button>
                  </div>
                )}

                {/* Loading State */}
                {isConnected && isLoadingFiles && (
                  <div className="py-16 text-center space-y-3">
                    <div className="w-10 h-10 mx-auto border-2 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin"></div>
                    <p className="text-xs text-neutral-400 font-mono-code">Querying Google Drive files...</p>
                  </div>
                )}

                {/* File List */}
                {isConnected && !isLoadingFiles && (
                  <div className="space-y-2">
                    {files.length === 0 ? (
                      <div className="p-8 text-center rounded-2xl bg-neutral-900/40 border border-neutral-800">
                        <FolderLock className="w-8 h-8 mx-auto text-neutral-500 mb-2" />
                        <p className="text-sm font-semibold text-neutral-300">No matching files found in Google Drive</p>
                        <p className="text-xs text-neutral-500 mt-1">
                          Use the "Sync Watch Dossier" tab to upload your first cryptographic watch passport.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-neutral-800/80 rounded-xl border border-neutral-800 bg-neutral-950/60 overflow-hidden">
                        {files.map((file) => {
                          const isJSON = file.mimeType.includes('json');
                          const isMarkdown = file.mimeType.includes('markdown');
                          const isImage = file.mimeType.includes('image');

                          return (
                            <div
                              key={file.id}
                              className="p-3.5 sm:px-4 flex items-center justify-between gap-4 hover:bg-neutral-900/50 transition group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                                    isJSON
                                      ? 'bg-amber-500/10 border-amber-500/30 text-[#D4AF37]'
                                      : isMarkdown
                                      ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                                      : isImage
                                      ? 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                                      : 'bg-neutral-800 border-neutral-700 text-neutral-300'
                                  }`}
                                >
                                  {isJSON ? (
                                    <FileCode className="w-4 h-4" />
                                  ) : isMarkdown ? (
                                    <FileText className="w-4 h-4" />
                                  ) : (
                                    <Database className="w-4 h-4" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs sm:text-sm font-medium text-white truncate group-hover:text-[#E6CA65] transition">
                                      {file.name}
                                    </p>
                                    {file.name.startsWith('TMQC_') && (
                                      <span className="shrink-0 px-1.5 py-0.2 rounded text-[9px] font-mono-code bg-[#D4AF37]/15 text-[#E6CA65] border border-[#D4AF37]/30">
                                        TMQC VAULT
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] text-neutral-400 font-mono-code mt-0.5">
                                    <span>
                                      {file.modifiedTime
                                        ? new Date(file.modifiedTime).toLocaleDateString()
                                        : 'Recent'}
                                    </span>
                                    {file.size && <span>• {(Number(file.size) / 1024).toFixed(1)} KB</span>}
                                    <span className="text-neutral-500 truncate">ID: {file.id.slice(0, 10)}•••</span>
                                  </div>
                                </div>
                              </div>

                              {/* Action Buttons for File */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open file in Google Drive"
                                    className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-neutral-900 hover:bg-[#D4AF37]/20 border border-neutral-700 hover:border-[#D4AF37]/50 text-neutral-300 hover:text-white text-xs flex items-center gap-1.5 transition"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
                                    <span className="hidden sm:inline">Open Drive</span>
                                  </a>
                                )}
                                <button
                                  onClick={() => requestFileDelete(file, false)}
                                  title="Move to Google Drive Trash (Mandatory confirmation)"
                                  className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-950/40 border border-neutral-800 hover:border-red-500/50 text-neutral-400 hover:text-red-300 transition cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SYNC WATCH DOSSIER */}
            {activeTab === 'sync' && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
                  <h4 className="text-sm font-serif font-bold text-white flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#D4AF37]" />
                    Export Horological Dossier & Certificate to Google Drive
                  </h4>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    Select a timepiece to generate a cryptographically structured JSON dossier along with the official Chronometric Certification of Inspection, saved directly into your personal Google Drive "TrueMotion QC Horological Vault" folder.
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#A69B82]">
                    Select Timepiece to Sync
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                    {watches.map((watch) => {
                      const isSelected = selectedWatchToSync === watch.watchId;
                      const hasCert = certificates.some((c) => c.watchId === watch.watchId);

                      return (
                        <div
                          key={watch.watchId}
                          onClick={() => setSelectedWatchToSync(watch.watchId)}
                          className={`p-3 rounded-xl border flex items-center gap-3 transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#1C1810] border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                              : 'bg-neutral-900/80 border-neutral-800 hover:border-neutral-700'
                          }`}
                        >
                          <img
                            src={watch.images.front}
                            alt={watch.model}
                            className="w-12 h-12 rounded-lg object-cover border border-neutral-800"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white truncate">{watch.brand} {watch.model}</p>
                            <p className="text-[10px] text-neutral-400 font-mono-code">{watch.tmqcWatchId}</p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 font-mono-code">
                                ${watch.price.toLocaleString()}
                              </span>
                              {hasCert && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono-code">
                                  CERTIFIED
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sync Action */}
                <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
                  <span className="text-xs text-neutral-400">
                    Saves to: <strong className="text-white font-mono-code">Google Drive / TrueMotion QC Horological Vault</strong>
                  </span>
                  <button
                    onClick={handleSyncWatchDossier}
                    disabled={isSyncing || !selectedWatchToSync}
                    className="btn-royal-gold px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSyncing ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin"></span>
                        Syncing to Drive...
                      </>
                    ) : (
                      <>
                        <Cloud className="w-4 h-4" />
                        Sync Dossier to Google Drive
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: CUSTOM DOCUMENT UPLOAD */}
            {activeTab === 'upload' && (
              <form onSubmit={handleCustomUpload} className="space-y-4">
                <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
                  <h4 className="text-sm font-serif font-bold text-white flex items-center gap-2">
                    <Upload className="w-4 h-4 text-[#D4AF37]" />
                    Upload Horological Document to Google Drive
                  </h4>
                  <p className="text-xs text-neutral-400 mt-1">
                    Upload appraisal certificates, warranty service cards, high-resolution microscope photos, or receipt documents directly into your Google Drive vault.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A69B82] mb-1.5">
                    Select File (PDF, Image, JSON, Text)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setUploadFile(e.target.files[0]);
                      }
                    }}
                    className="w-full p-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-neutral-300 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#D4AF37] file:text-black hover:file:brightness-110 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A69B82] mb-1.5">
                    File Description / Horological Tag
                  </label>
                  <input
                    type="text"
                    value={fileDescription}
                    onChange={(e) => setFileDescription(e.target.value)}
                    placeholder="e.g. Official Patek Philippe Extract from Archives (Ref 5711)"
                    className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]/50"
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={isUploading || !uploadFile}
                    className="btn-royal-gold px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isUploading ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin"></span>
                        Uploading to Drive...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Upload Document to Google Drive
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Mandatory explicit user confirmation modal for destructive operations */}
      <GoogleDriveDeleteConfirmModal
        isOpen={Boolean(deleteTargetFile)}
        file={deleteTargetFile}
        isPermanent={isPermanentDelete}
        isDeleting={isDeleting}
        onConfirm={handleExecuteDelete}
        onCancel={() => setDeleteTargetFile(null)}
      />
    </>
  );
};
