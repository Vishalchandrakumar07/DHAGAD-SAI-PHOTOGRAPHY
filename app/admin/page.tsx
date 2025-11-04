"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function AdminPage() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // -------- IMAGE STATE ----------
  const [images, setImages] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // -------- VIDEO STATE ----------
  const [videos, setVideos] = useState<any[]>([]);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoDuration, setVideoDuration] = useState("");
  const [videoDesc, setVideoDesc] = useState("");
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);

  // 🔐 Auth check
  useEffect(() => {
    const auth = localStorage.getItem("admin_auth");
    if (auth === "true") setIsAuthenticated(true);
    else router.replace("/admin/login");
    setIsCheckingAuth(false);
  }, [router]);

  // ---------- FETCH FUNCTIONS ----------
  const fetchImages = async () => {
    const { data, error } = await supabase
      .from("portfolio")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    else setImages(data);
  };

  const fetchVideos = async () => {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    else setVideos(data);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchImages();
      fetchVideos();
    }
  }, [isAuthenticated]);

  // ---------- FILE HANDLERS ----------
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleThumbChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setThumbFile(selected);
    setThumbPreview(URL.createObjectURL(selected));
  };

  // ---------- IMAGE UPLOAD ----------
  const handleAddImage = async () => {
    if (!title || !category || !file) {
      alert("Please fill all fields and select an image.");
      return;
    }

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio")
        .upload(filePath, file);
      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("portfolio")
        .getPublicUrl(filePath);
      const publicUrl = publicData.publicUrl;

      const { error: insertError } = await supabase.from("portfolio").insert([
        {
          title,
          category,
          image_url: publicUrl,
        },
      ]);
      if (insertError) throw insertError;

      alert("✅ Image added successfully!");
      setTitle("");
      setCategory("");
      setFile(null);
      setPreview(null);
      fetchImages();
    } catch (err: any) {
      console.error(err);
      alert("Upload failed");
    }
  };

  // ---------- VIDEO UPLOAD ----------
  const handleAddVideo = async () => {
    if (!videoTitle || !videoUrl || !thumbFile) {
      alert("Please fill all fields and upload a thumbnail.");
      return;
    }

    try {
      const fileExt = thumbFile.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `thumbnails/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio")
        .upload(filePath, thumbFile);
      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("portfolio")
        .getPublicUrl(filePath);
      const thumbnailUrl = publicData.publicUrl;

      const { error: insertError } = await supabase.from("videos").insert([
        {
          title: videoTitle,
          description: videoDesc,
          duration: videoDuration,
          thumbnail_url: thumbnailUrl,
          video_url: videoUrl,
        },
      ]);
      if (insertError) throw insertError;

      alert("🎬 Video added successfully!");
      setVideoTitle("");
      setVideoUrl("");
      setVideoDuration("");
      setVideoDesc("");
      setThumbFile(null);
      setThumbPreview(null);
      fetchVideos();
    } catch (err: any) {
      console.error(err);
      alert("Video upload failed");
    }
  };

  // ---------- DELETE HANDLERS ----------
  const handleDeleteImage = async (id: number, imageUrl: string) => {
    if (!confirm("Delete this image?")) return;
    const path = imageUrl.split("/storage/v1/object/public/portfolio/")[1];
    await supabase.storage.from("portfolio").remove([path]);
    await supabase.from("portfolio").delete().eq("id", id);
    fetchImages();
  };

  const handleDeleteVideo = async (id: number, thumbnailUrl: string) => {
    if (!confirm("Delete this video?")) return;
    const path = thumbnailUrl.split("/storage/v1/object/public/portfolio/")[1];
    await supabase.storage.from("portfolio").remove([path]);
    await supabase.from("videos").delete().eq("id", id);
    fetchVideos();
  };

  if (isCheckingAuth)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-gray-300">
        <p>Authenticating...</p>
      </div>
    );
  if (!isAuthenticated) return null;

  return (
    <section className="min-h-screen bg-gradient-to-b from-black via-[#0d1117] to-black text-white py-16 px-6">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
            Admin Panel
          </h1>
          <button
            onClick={() => {
              localStorage.removeItem("admin_auth");
              router.push("/admin/login");
            }}
            className="bg-red-600/80 hover:bg-red-500 text-white px-5 py-2.5 rounded-xl font-semibold transition"
          >
            Logout
          </button>
        </div>

        {/* ------------------ IMAGE UPLOAD ------------------ */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-xl space-y-6">
          <h2 className="text-2xl font-semibold text-center">📸 Portfolio Images</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-black/40 border border-gray-700 rounded-lg p-3"
            />
            <input
              type="text"
              placeholder="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-black/40 border border-gray-700 rounded-lg p-3"
            />
          </div>
          <div className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="img-upload"
            />
            <label htmlFor="img-upload" className="cursor-pointer text-gray-300">
              Click to upload an image
            </label>
          </div>
          {preview && (
            <div className="flex justify-center">
              <img
                src={preview}
                alt="preview"
                className="w-48 h-48 object-cover rounded-lg mt-4"
              />
            </div>
          )}
          <button
            onClick={handleAddImage}
            className="w-full bg-white text-black py-3 rounded-lg font-semibold"
          >
            Add to Portfolio
          </button>
        </div>

        {/* ------------------ PORTFOLIO LIST ------------------ */}
        <div className="mt-16">
          {images.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative group bg-gray-900 rounded-xl overflow-hidden"
                >
                  <img
                    src={img.image_url}
                    alt={img.title}
                    className="w-full h-56 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-center transition-opacity">
                    <h3 className="text-lg font-semibold text-white">{img.title}</h3>
                    <p className="text-sm text-gray-300">{img.category}</p>
                  </div>

                  <button
                    onClick={() => handleDeleteImage(img.id, img.image_url)}
                    className="absolute top-3 right-3 bg-red-600/70 hover:bg-red-500 text-white px-2 py-1 text-xs rounded-md transition"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 text-lg mt-10">
              No portfolio images uploaded yet. Start adding your work ✨
            </p>
          )}
        </div>


        {/* ------------------ VIDEO UPLOAD ------------------ */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-xl space-y-6">
          <h2 className="text-2xl font-semibold text-center">🎬 Video Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="text"
              placeholder="Title"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="bg-black/40 border border-gray-700 rounded-lg p-3"
            />
            <input
              type="text"
              placeholder="Duration (e.g. 2:45)"
              value={videoDuration}
              onChange={(e) => setVideoDuration(e.target.value)}
              className="bg-black/40 border border-gray-700 rounded-lg p-3"
            />
          </div>
          <input
            type="text"
            placeholder="YouTube Embed URL (https://www.youtube.com/embed/...)"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="w-full bg-black/40 border border-gray-700 rounded-lg p-3"
          />
          <textarea
            placeholder="Description"
            value={videoDesc}
            onChange={(e) => setVideoDesc(e.target.value)}
            className="w-full bg-black/40 border border-gray-700 rounded-lg p-3"
          />
          <div className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center">
            <input
              type="file"
              accept="image/*"
              onChange={handleThumbChange}
              className="hidden"
              id="thumb-upload"
            />
            <label htmlFor="thumb-upload" className="cursor-pointer text-gray-300">
              Click to upload a thumbnail
            </label>
          </div>
          {thumbPreview && (
            <div className="flex justify-center">
              <img
                src={thumbPreview}
                alt="preview"
                className="w-48 h-48 object-cover rounded-lg mt-4"
              />
            </div>
          )}
          <button
            onClick={handleAddVideo}
            className="w-full bg-[#3b82f6] text-white py-3 rounded-lg font-semibold"
          >
            Add Video
          </button>
        </div>

        {/* ------------------ VIDEO LIST ------------------ */}
        <div>
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((v) => (
                <div
                  key={v.id}
                  className="relative group bg-gray-900 rounded-xl overflow-hidden"
                >
                  <img
                    src={v.thumbnail_url}
                    alt={v.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col justify-center items-center text-center transition-opacity">
                    <h3 className="text-lg font-semibold">{v.title}</h3>
                    <p className="text-sm text-gray-300">{v.duration}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteVideo(v.id, v.thumbnail_url)}
                    className="absolute top-3 right-3 bg-red-600/70 hover:bg-red-500 text-white px-2 py-1 text-xs rounded-md transition"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 text-lg mt-10">
              No videos added yet 🎞️
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
