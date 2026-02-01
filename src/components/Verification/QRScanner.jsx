import React, { useState, useRef } from 'react'
import { motion } from 'framer-motion'

const QRScanner = ({ onSuccess, onError }) => {
  const [uploadedImage, setUploadedImage] = useState(null)
  const fileInputRef = useRef(null)

  // Mock QR data for demonstration
  const mockQRData = {
    batchId: 'B001',
    cropName: 'Organic Tomatoes',
    origin: 'Maharashtra Farm',
    harvestDate: '2025-01-15',
    expiryDate: '2025-02-15',
    farmer: 'Rajesh Patel',
    location: 'Nashik, Maharashtra',
    certification: 'Organic Certified',
    supplyChain: [
      { stage: 'Harvested', date: '2025-01-15', location: 'Maharashtra Farm' },
      { stage: 'Processed', date: '2025-01-18', location: 'Mumbai Processing Center' },
      { stage: 'Shipped', date: '2025-01-20', location: 'In Transit' }
    ]
  }

  const handleImageUpload = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setUploadedImage(e.target.result)
        // Simulate processing uploaded image
        setTimeout(() => {
          onSuccess(mockQRData)
        }, 1500)
      }
      reader.readAsDataURL(file)
    }
  }

  const triggerFileUpload = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {!uploadedImage ? (
        <div className="space-y-4">
          {/* Upload Option */}
          <button
            onClick={triggerFileUpload}
            className="w-full p-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-3 shadow-lg"
          >
            <span>📁</span>
            Select QR Image for Verification
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>
      ) : (
        <div className="text-center">
          <div className="w-64 h-64 mx-auto bg-gray-900 rounded-xl flex items-center justify-center mb-4 relative overflow-hidden ring-4 ring-emerald-100">
            <img
              src={uploadedImage}
              alt="Uploaded QR"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
              <div className="text-white text-center">
                <div className="text-2xl mb-1">🔍</div>
                <div className="text-sm font-semibold">Processing...</div>
              </div>
            </div>
          </div>

          <div className="text-sm text-emerald-700/70 dark:text-emerald-300/70">
            Analyzing uploaded image...
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 p-4 rounded-xl bg-emerald-50 dark:bg-gray-800/50 border border-emerald-100 dark:border-gray-700">
        <div className="text-sm font-semibold text-emerald-800 dark:text-emerald-200 mb-2">
          How to verify product:
        </div>
        <div className="text-xs text-emerald-700/70 dark:text-emerald-300/60 space-y-1.5">
          <div>• Take a clear photo of the QR code on the product</div>
          <div>• Upload the image using the button above</div>
          <div>• Our AI will verify the product authenticity instantly</div>
        </div>
      </div>
    </div>
  )
}

export default QRScanner
