'use client'

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { User, Settings, FileText, LogOut, Home, ArrowLeftRight, ChevronDown, ChevronUp, Database, Upload, Image, MessageSquare, MessageCircle, FilePlus, Trash2, Car, Camera, Bot, MessageSquareText } from "lucide-react";
import { LayoutDashboard } from "lucide-react";
import { logout } from "@/utils/auth";
import { useJobStore, clearAllStores } from '@/stores';
import { useSidebar } from './AppLayout';
import { showSuccessSwal, showInfoSwal, showConfirmSwal, showErrorSwal } from '@/utils/alertHandlers';


export default function SidebarNavigation() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { sidebarOpen, setSidebarOpen } = useSidebar();
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const { hasActiveJob, isStepLocked, highestCompletedStep } = useJobStore();
  const currentStep = useMemo(() => {
    const step = useJobStore.getState().currentStep();
    return step;
  }, [pathname]);

  const getStepButtonClasses = (step) => {
    const base = 'flex items-center gap-2 px-4 py-2 w-full text-left transition-colors';
    if (isStepLocked(step)) return `${base} opacity-50 cursor-not-allowed`;
    if (currentStep === step) return `${base} bg-blue-800`;
    if (highestCompletedStep >= step) return `${base} bg-gray-700`;
    return `${base} hover:bg-gray-700`;
  };

  useEffect(() => {
    if (pathname.startsWith('/dashboard')) {
      setIsDashboardOpen(true);
    }
  }, [pathname]);

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleDeleteCurrentJob = async () => {
    const jobIdToDelete = useJobStore.getState().currentJobId;

    const clearLocalStateAndRedirect = () => {
      clearAllStores();
      navigate('/dashboard/vin-upload');
      showSuccessSwal('Job Cleared!', 'The current job data has been cleared. You can now start a new one.');
    };

    if (!jobIdToDelete || jobIdToDelete === 'null') {
      showInfoSwal('No Active Job', 'There is no active job to delete.');
      return;
    }

    showConfirmSwal('Are you sure?', "This will delete the current job from the database and clear all related data. This action cannot be undone.", 'warning', 'Yes, delete job!', 'Cancel').then(async (result) => {
      if (result.isConfirmed) {
        try {
          
          const res = await fetch(`/api/jobs/${jobIdToDelete}`, {
            method: 'DELETE',
          });

          if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || `Failed to delete job ${jobIdToDelete} from server.`);
          }

          clearLocalStateAndRedirect();

        } catch (error) {
          console.error("Error during server-side job deletion:", error);
          showErrorSwal('Deletion Failed', error.message || 'Failed to delete the job from the server. Please try again.');
        }
      }
    });
  };

  const handleStartNewLocalJob = () => {
    clearAllStores();
    navigate('/dashboard/vin-upload');
    showSuccessSwal('New Job Started!', 'The previous job data has been cleared locally. You can now start a new one.');
  };

  return (
    <div className={`flex ${sidebarOpen ? 'left-0' : '-left-full'} lg:${sidebarOpen ? 'w-64' : 'w-16'} h-screen bg-gray-800 text-white transition-all duration-300 fixed top-0 z-40 overflow-y-auto shadow-xl`}>
      <div className="flex flex-col w-full h-full">
        <div className="flex items-center justify-center p-4">
          <img 
            className="rounded-full cursor-pointer hover:opacity-80 transition-opacity" 
            src="/logo.jpeg" 
            alt="App Logo" 
            width={sidebarOpen ? 160 : 30} 
            height={sidebarOpen ? 80 : 30} 
            onClick={() => handleNavigation('/')}
            title="Go to Home"
          />
        </div>

        <button
            onClick={handleStartNewLocalJob}
            className="mt-4 w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition duration-200"
        >
            Start a New Job
        </button>

        

        <div className="flex flex-col mt-4 space-y-2 cursor-pointer">
          
          <button onClick={() => setIsDashboardOpen(!isDashboardOpen)} className="flex items-center justify-between w-full px-4 py-2 hover:cursor-pointer hover:bg-gray-700 transition-colors" title={!sidebarOpen ? "Dashboard" : ""}>
            <div className="flex items-center gap-2">
              <LayoutDashboard size={20} className="text-gray-300" /> {sidebarOpen && "Dashboard"}
            </div>
            {sidebarOpen && (isDashboardOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />)}
          </button>
          {isDashboardOpen && sidebarOpen && (
            <div className="pl-8 space-y-2">
              <button onClick={() => handleNavigation("/dashboard/vin-upload")} className={getStepButtonClasses(1)} disabled={isStepLocked(1)}>
                <Car size={16} className="text-blue-400" /> {sidebarOpen && "Step 1: Upload VIN"}
              </button>
              <button onClick={() => handleNavigation("/dashboard/image-upload")} className={getStepButtonClasses(2)} disabled={isStepLocked(2)}>
                <Camera size={16} className="text-green-400" /> {sidebarOpen && "Step 2: Upload Images"}
              </button>
              <button onClick={() => handleNavigation("/dashboard/ask-ai")} className={getStepButtonClasses(3)} disabled={isStepLocked(3)}>
                <Bot size={16} className="text-purple-400" /> {sidebarOpen && "Step 3: Ask AI"}
              </button>
              <button onClick={() => handleNavigation("/dashboard/feedback")} className={getStepButtonClasses(4)} disabled={isStepLocked(4)}>
                <MessageSquareText size={16} className="text-yellow-400" /> {sidebarOpen && "Step 4: Send Feedback"}
              </button>
            </div>
          )}
          <button onClick={() => handleNavigation("/quotes/history")} className="flex items-center gap-2 px-4 py-2 hover:bg-gray-700 hover:cursor-pointer transition-colors" title={!sidebarOpen ? "Job Reports History" : ""}>
            <FileText size={20} className="text-teal-300" /> {sidebarOpen && "Job Reports History"}
          </button>
          <button onClick={() => handleNavigation("/database")} className="flex items-center gap-2 px-4 py-2 hover:bg-gray-700 hover:cursor-pointer transition-colors" title={!sidebarOpen ? "Vehicle Database" : ""}>
            <Database size={20} className="text-indigo-300" /> {sidebarOpen && "Vehicle Database"}
          </button>
          <button onClick={() => handleNavigation("/dashboard/training-images")} className="flex items-center gap-2 px-4 py-2 hover:bg-gray-700 hover:cursor-pointer transition-colors" title={!sidebarOpen ? "Training Images" : ""}>
            <Image size={20} className="text-pink-300" /> {sidebarOpen && "Training Images"}
          </button>
        </div>

        <div className="mt-auto flex flex-col space-y-2 p-4">
          {hasActiveJob() && (
            <button onClick={handleDeleteCurrentJob} className="flex items-center gap-2 px-4 py-2 hover:bg-red-700 hover:cursor-pointer transition-colors" title={!sidebarOpen ? "Delete Current Job" : ""}>
              <Trash2 size={20} className="text-red-400" /> {sidebarOpen && "Delete Current Job"}
            </button>
          )}

          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-700 cursor-pointer transition-colors"
            title={!sidebarOpen ? "Logout" : ""}
          >
            <LogOut size={20} /> {sidebarOpen && "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}

