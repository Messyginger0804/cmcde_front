import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from '@/components/AppLayout'
import LoadingScreen from '@/components/LoadingScreen'
import Home from '@/pages/Home'
import Login from '@/pages/auth/Login'
import Dashboard from '@/pages/dashboard/Dashboard'
import VinUpload from '@/pages/dashboard/VinUpload'
import ImageUpload from '@/pages/dashboard/ImageUpload'
import AskAI from '@/pages/dashboard/AskAI'
import Feedback from '@/pages/dashboard/Feedback'
import TrainingImages from '@/pages/dashboard/TrainingImages'
import Database from '@/pages/database/Database'
import QuoteHistory from '@/pages/quotes/History'

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/vin-upload" element={<VinUpload />} />
        <Route path="/dashboard/image-upload" element={<ImageUpload />} />
        <Route path="/dashboard/ask-ai" element={<AskAI />} />
        <Route path="/dashboard/feedback" element={<Feedback />} />
        <Route path="/dashboard/training-images" element={<TrainingImages />} />
        <Route path="/database" element={<Database />} />
        <Route path="/quotes/history" element={<QuoteHistory />} />
        <Route path="/loading" element={<LoadingScreen message="Loading..." />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  )
}
