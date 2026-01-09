"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const API_BASE = "http://localhost:8000";

export interface StudentData {
  filename: string;
  student_name: string;
  student_id_roll: string;
  department: string;
  email_phone: string;
  blood_group: string;
  photo_path: string;
}

export interface SettingsData {
  api_key: string;
  model: string;
}

interface DashboardContextType {
  data: StudentData[];
  forms: string[];
  loading: boolean;
  processing: boolean;
  progress: { current: number; total: number; status: string; percent: number; errors?: number; last_error?: string };
  uploadStatus: string | null;
  settings: SettingsData | null;
  fetchData: (silent?: boolean) => Promise<void>;
  handleUpload: (files: FileList | null) => Promise<void>;
  handleDeleteStudent: (filename: string) => Promise<void>;
  handleDeleteForm: (filename: string) => Promise<void>;
  handleUpdateStudent: (updatedStudent: StudentData) => Promise<void>;
  handleClearAll: () => Promise<void>;
  handleRescan: (forceRescan?: boolean) => Promise<void>;
  handleScanSingle: (filename: string) => Promise<void>;
  handleUpdateSettings: (newSettings: SettingsData) => Promise<void>;
  isClearModalOpen: boolean;
  setIsClearModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  editingStudent: StudentData | null;
  setEditingStudent: (student: StudentData | null) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StudentData[]>([]);
  const [forms, setForms] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, status: "idle", percent: 0, errors: 0, last_error: "" });
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentData | null>(null);
  const [settings, setSettings] = useState<SettingsData | null>(null);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/settings`);
      const json = await res.json();
      setSettings(json);
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    }
  };

  const handleUpdateSettings = async (newSettings: SettingsData) => {
    toast.promise(
      (async () => {
        const res = await fetch(`${API_BASE}/api/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSettings)
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to update settings");
        setSettings(newSettings);
        setIsSettingsModalOpen(false);
        return "Settings updated successfully";
      })(),
      {
        loading: 'Saving settings...',
        success: (msg) => msg,
        error: (err) => err.message
      }
    );
  };

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [dataRes, formsRes] = await Promise.all([
        fetch(`${API_BASE}/api/data`),
        fetch(`${API_BASE}/api/forms`)
      ]);
      
      const jsonData = await dataRes.json();
      const jsonForms = await formsRes.json();
      
      if (Array.isArray(jsonData)) setData(jsonData);
      if (Array.isArray(jsonForms)) setForms(jsonForms);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/progress`);
      const json = await res.json();
      setProgress(json);
      if (json.status === "processing") {
        setProcessing(true);
      } else if (json.status === "completed" || json.status === "completed_with_errors" || json.status === "idle") {
        const wasProcessing = processing;
        setProcessing(false);
        if (wasProcessing && json.status === "completed") {
            toast.success("OCR Scanning Completed!");
            fetchData();
        } else if (wasProcessing && json.status === "completed_with_errors") {
            toast.warning(`Scan completed with ${json.errors || 0} error(s). ${json.last_error ? `Last error: ${json.last_error.substring(0, 80)}...` : ''}`);
            fetchData();
        }
      }
    } catch (err) {
      console.error("Failed to fetch progress:", err);
    }
  };

  useEffect(() => {
    fetchData();
    fetchSettings();
    const interval = setInterval(() => {
      fetchProgress();
      if (!processing) {
         fetchData(true); 
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [processing]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }

    setProcessing(true);
    setUploadStatus("Uploading...");
    
    toast.promise(
        (async () => {
            const upRes = await fetch(`${API_BASE}/api/upload`, {
                method: "POST",
                body: formData,
            });
            if (!upRes.ok) throw new Error("Upload failed");
            setUploadStatus("Starting OCR...");
            const procRes = await fetch(`${API_BASE}/api/process`);
            if (!procRes.ok) throw new Error("Process start failed");
            setUploadStatus(null);
            return "Upload successful, scanning started";
        })(),
        {
            loading: 'Uploading files...',
            success: (msg) => msg,
            error: (err) => {
                setUploadStatus("Upload failed");
                setProcessing(false);
                return err.message;
            }
        }
    );
  };

  const handleDeleteStudent = async (filename: string) => {
    toast(`Delete record for ${filename}?`, {
        action: {
            label: 'Delete',
            onClick: async () => {
                try {
                    const res = await fetch(`${API_BASE}/api/student/${filename}`, {
                        method: 'DELETE'
                    });
                    const result = await res.json();
                    if (result.message) {
                        toast.success("Record deleted");
                        fetchData(true); 
                    } else {
                        toast.error(result.error || "Failed to delete");
                    }
                } catch (err) {
                    toast.error("Delete failed");
                }
            }
        },
        cancel: { label: 'Cancel', onClick: () => {} }
    });
  };

  const handleDeleteForm = async (filename: string) => {
    toast(`Delete original form: ${filename}?`, {
        action: {
            label: 'Delete',
            onClick: async () => {
                try {
                    const res = await fetch(`${API_BASE}/api/form/${filename}`, {
                        method: 'DELETE'
                    });
                    const result = await res.json();
                    if (result.message) {
                        toast.success("Original form deleted");
                        fetchData(true);
                    } else {
                        toast.error(result.error || "Failed to delete");
                    }
                } catch (err) {
                    toast.error("Delete failed");
                }
            }
        },
        cancel: { label: 'Cancel', onClick: () => {} }
    });
  };

  const handleUpdateStudent = async (student: StudentData) => {
    toast.promise(
        (async () => {
            const res = await fetch(`${API_BASE}/api/student/${student.filename}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(student)
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Update failed");
            setEditingStudent(null);
            fetchData(true);
            return "Record updated successfully";
        })(),
        {
            loading: 'Updating record...',
            success: (msg) => msg,
            error: (err) => err.message
        }
    );
  };

  const handleClearAll = async () => {
    try {
        const res = await fetch(`${API_BASE}/api/clear`, { method: 'DELETE' });
        const result = await res.json();
        if (result.message) {
            toast.success("All data wiped clean");
            fetchData(true);
            setIsClearModalOpen(false);
        } else {
            toast.error(result.error || "Clear failed");
        }
    } catch (err) {
        toast.error("Clear failed");
    }
  };

  const handleRescan = async (forceRescan: boolean = false) => {
    setProcessing(true);
    toast.promise(
      (async () => {
        const url = forceRescan 
          ? `${API_BASE}/api/process?force_rescan=true`
          : `${API_BASE}/api/process`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to start scan");
        return forceRescan ? "Force rescan started - all files will be reprocessed" : "Scan started";
      })(),
      {
        loading: forceRescan ? 'Starting force rescan...' : 'Starting scan...',
        success: (msg) => msg,
        error: (err) => {
          setProcessing(false);
          return err.message;
        }
      }
    );
  };

  const handleScanSingle = async (filename: string) => {
    toast.promise(
      (async () => {
        const res = await fetch(`${API_BASE}/api/process/${encodeURIComponent(filename)}`, {
          method: 'POST'
        });
        const result = await res.json();
        if (result.error) {
          throw new Error(result.error);
        }
        fetchData(true);
        return `Successfully scanned ${filename}`;
      })(),
      {
        loading: `Scanning ${filename}...`,
        success: (msg) => msg,
        error: (err) => `Scan failed: ${err.message}`
      }
    );
  };

  return (
    <DashboardContext.Provider value={{
      data, forms, loading, processing, progress, uploadStatus, settings,
      fetchData, handleUpload, handleDeleteStudent, handleDeleteForm,
      handleUpdateStudent, handleClearAll, handleRescan, handleScanSingle, handleUpdateSettings,
      isClearModalOpen, setIsClearModalOpen,
      isSettingsModalOpen, setIsSettingsModalOpen,
      editingStudent, setEditingStudent
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}
