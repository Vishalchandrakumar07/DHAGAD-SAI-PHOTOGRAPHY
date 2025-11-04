"use client"

import { useEffect, useState } from "react"
import PortfolioGrid from "./PortfolioGrid"
import { supabase } from "@/lib/supabaseClient"

interface ImageItem {
  id: number
  title: string
  category: string
  image_url: string
}


export default function PortfolioSection() {
  const [images, setImages] = useState<ImageItem[]>([])

  useEffect(() => {
    const fetchImages = async () => {
      const { data, error } = await supabase
        .from("portfolio")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching images:", error.message)
        return
      }

      if (data) {
        setImages(data)
      }
    }

    fetchImages()
  }, [])

  return (
    <section id="portfolio" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">PORTFOLIO</h2>
        <div className="w-24 h-px bg-white mx-auto mb-6"></div>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          A curated selection of my finest work, showcasing the power of monochrome photography
        </p>
      </div>
      <PortfolioGrid images={images} />
    </section>
  )
}
