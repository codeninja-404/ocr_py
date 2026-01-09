"use client";

import ClearModal from "@/components/ClearModal";
import { DashboardProvider, useDashboard } from "@/components/DashboardContext";
import EditModal from "@/components/EditModal";
import Navbar from "@/components/Navbar";
import ProgressOverlay from "@/components/ProgressOverlay";
import Stats from "@/components/Stats";
import { Inter, Urbanist } from "next/font/google";
import { useRef } from "react";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
});

import SettingsModal from "@/components/SettingsModal";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { 
    data, forms, processing, progress, uploadStatus, 
    handleUpload, isClearModalOpen, setIsClearModalOpen, 
    handleClearAll, editingStudent, setEditingStudent, handleUpdateStudent
  } = useDashboard();
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={`${inter.variable} ${urbanist.variable} antialiased min-h-screen p-8 max-w-7xl mx-auto space-y-8 pb-32`}>
      <Toaster position="top-right" richColors theme="dark" />
      
      <Navbar />
      
      <ProgressOverlay processing={processing} progress={progress} />
      
      <Stats 
        studentCount={data.length}
        formsCount={forms.length}
        uploadStatus={uploadStatus}
        processing={processing}
        onUploadClick={() => fileInputRef.current?.click()}
        onClearClick={() => setIsClearModalOpen(true)}
      />

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => handleUpload(e.target.files)} 
        multiple 
        className="hidden" 
        accept="image/*"
      />

      <div className="glass rounded-3xl overflow-hidden card-shadow border border-slate-800 shadow-2xl">
        {children}
      </div>

      <EditModal 
        student={editingStudent}
        onClose={() => setEditingStudent(null)}
        onSave={(e) => {
            e.preventDefault();
            if (editingStudent) handleUpdateStudent(editingStudent);
        }}
        onChange={(s) => setEditingStudent(s)}
      />

      <ClearModal 
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={handleClearAll}
      />

      <SettingsModal />
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-200">
        <DashboardProvider>
          <DashboardLayoutContent>
            {children}
          </DashboardLayoutContent>
        </DashboardProvider>
      </body>
    </html>
  );
}
