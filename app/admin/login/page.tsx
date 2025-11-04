"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  // If already logged in
  useEffect(() => {
    if (localStorage.getItem("admin_auth") === "true") {
      router.push("/admin")
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()

    const USER = process.env.NEXT_PUBLIC_ADMIN_USER || "admin"
    const PASS = process.env.NEXT_PUBLIC_ADMIN_PASS || "12345"

    if (username === USER && password === PASS) {
      localStorage.setItem("admin_auth", "true")
      router.push("/admin")
    } else {
      setError("Invalid username or password")
    }
  }

  return (
    <section className="min-h-screen bg-black flex items-center justify-center">
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-10 w-[90%] max-w-md text-white">
        {/* 🔹 Logo Section */}
        <div className="flex justify-center mb-6">
          <Image
            src="/logo.png" // <-- replace this with your actual logo path (e.g., /images/logo.svg)
            alt="Logo"
            width={80}
            height={80}
            className="rounded-full"
          />
        </div>

        <h1 className="text-3xl font-bold mb-6 text-center">Admin Login</h1>

        <form onSubmit={handleLogin} className="space-y-5">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-3 bg-gray-800 rounded-lg focus:outline-none"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 bg-gray-800 rounded-lg focus:outline-none"
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full bg-white text-black font-semibold py-3 rounded-lg hover:bg-gray-200 transition"
          >
            Login
          </button>
        </form>
      </div>
    </section>
  )
}
