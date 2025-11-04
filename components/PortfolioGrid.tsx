"use client"

import { useState } from "react"
import Image from "next/image"

interface ImageItem {
  id: string | number
  image_url: string
  title: string
  category?: string
}


export default function PortfolioGrid({ images }: { images: ImageItem[] }) {
  const [lightbox, setLightbox] = useState<ImageItem | null>(null)

   return (
    <>
      {/* Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {images.map((img) => (
          <div
            key={img.id}
            className="group relative aspect-square overflow-hidden bg-gray-900 cursor-pointer"
            onClick={() => setLightbox(img)}
          >
            <div className="relative w-full h-full">
              {img.image_url ? (
              <Image
                src={img.image_url}
                alt={img.title || "Portfolio image"}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center text-gray-400 text-sm">
                No Image
              </div>
            )}

            </div>

            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold text-white">{img.title}</h3>
                {img.category && <p className="text-sm text-gray-300">{img.category}</p>}
                <p className="text-xs text-gray-400">Click to enlarge</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative w-full max-w-4xl mx-auto flex justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightbox.image_url} // <- corrected here
              alt={lightbox.title}
              width={1200}
              height={800}
              className="rounded-xl object-contain w-full h-auto max-h-[80vh] shadow-2xl transition-transform duration-300"
              priority
            />

            {/* Close button */}
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 sm:top-5 sm:right-5 bg-black/40 hover:bg-black/60 text-white p-2 sm:p-3 rounded-full backdrop-blur-md transition-all duration-200"
            >
              ✕
            </button>

            {lightbox.title && (
              <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 bg-black/40 text-white text-sm sm:text-base px-4 py-2 rounded-full backdrop-blur-md">
                {lightbox.title}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
