"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  Camera,
  Eye,
  Users,
  Award,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Twitter,
  Facebook,
  Menu,
  X,
  Play,
} from "lucide-react";
import emailjs from "@emailjs/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import PortfolioSection from "@/components/PortfolioSection";
import { supabase } from "@/lib/supabaseClient";

export default function PhotographerPortfolio() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [lightboxImage, setLightboxImage] = useState<{
    id: number;
    title: string;
    category: string;
  } | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);

  // --- Video modal state ---
  const [selectedVideo, setSelectedVideo] = useState<any | null>(null);
  const openVideo = (video: any) => setSelectedVideo(video);
  const closeVideo = () => setSelectedVideo(null);

  // --- Visibility animation state ---
  const [isVisible, setIsVisible] = useState({ videos: false });
  const videosRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({ ...prev, videos: true }));
          }
        });
      },
      { threshold: 0.2 }
    );

    if (videosRef.current) observer.observe(videosRef.current);
    return () => observer.disconnect();
  }, []);

  // --- Active section highlight on scroll ---
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "portfolio", "about", "services", "contact"];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // --- EmailJS handler ---
  const sendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!formRef.current) return;

    emailjs
      .sendForm(
        "service_0j5ve1a",
        "template_4clhg3l",
        formRef.current,
        "ZCuikM9oq3HV59F33"
      )
      .then(
        () => {
          toast?.success("Message sent successfully!");
          formRef.current?.reset();
        },
        (error) => {
          toast?.error("Failed to send message. Please try again later.");
          console.error("EmailJS error:", error);
        }
      )
      .finally(() => setLoading(false));
  };

  // --- Video projects data ---
  const [videoProjects, setVideoProjects] = useState<any[]>([]);

useEffect(() => {
  const fetchVideos = async () => {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setVideoProjects(data);
  };
  fetchVideos();
}, []);


  const services = [
    {
      icon: <Camera className="w-8 h-8" />,
      title: "Portrait Photography",
      description:
        "Professional headshots and personal portraits with dramatic lighting and composition.",
    },
    {
      icon: <Eye className="w-8 h-8" />,
      title: "Commercial Shoots",
      description:
        "Brand photography and commercial projects that tell your story through powerful imagery.",
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Event Coverage",
      description:
        "Capturing the essence of your special moments with artistic black and white photography.",
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: "Fine Art Prints",
      description:
        "Limited edition prints and gallery-quality artwork for collectors and enthusiasts.",
    },
  ];

  // --- Scroll to contact ---
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-black text-white min-h-screen">
      {/* NAVIGATION */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <Image
              src="/logo.png"
              alt="DHAGAD SAI PHOTOGRAPHY Logo"
              width={40}
              height={40}
              className="rounded-full border border-gray-700"
            />
            <span className="text-xl font-bold">DHAGAD SAI PHOTOGRAPHY</span>
          </div>
          <div className="hidden md:flex space-x-8">
            {["home", "portfolio", "about", "services", "contact"].map((item) => (
              <a
                key={item}
                href={`#${item}`}
                className={`uppercase text-sm tracking-wide transition-colors ${
                  activeSection === item
                    ? "text-white border-b border-white"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {item}
              </a>
            ))}
          </div>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white"
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="relative h-screen flex items-center justify-center overflow-hidden"
      >
        <Image
          src="/man.png"
          alt="Hero Background"
          fill
          className="object-cover filter grayscale contrast-125"
          priority
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center px-4 animate-fade-in">
          <h1 className="text-6xl md:text-8xl font-bold mb-6">DHAGAD SAI PHOTOGRAPHY</h1>
          <p className="text-xl text-gray-300 mb-8">FRAMING MEMORIES WITH PRECISION</p>
          <Button
            variant="outline"
            size="lg"
            className="border-white text-white hover:bg-white hover:text-black"
            onClick={() => scrollToSection("portfolio")}
          >
            VIEW PORTFOLIO
          </Button>
        </div>
      </section>

      {/* PORTFOLIO */}
      <PortfolioSection />

      {/* VIDEOS */}
      <section id="videos" ref={videosRef} className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div
            className={`text-center mb-16 transition-all duration-1000 ${
              isVisible.videos ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Video Projects</h2>
            <p className="text-xl text-[#3b82f6] mb-8">
              Cinematic Storytelling in Motion
            </p>
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 transition-all duration-1000 delay-300 ${
              isVisible.videos ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            {videoProjects.map((video, index) => (
              <div
                key={video.id}
                className="group relative overflow-hidden rounded-lg aspect-video cursor-pointer bg-gray-900"
                onClick={() => openVideo(video)}
              >
                {video.thumbnail_url ? (
  <Image
    src={video.thumbnail_url}
    alt={video.title || "Video thumbnail"}
    fill
    className="object-cover group-hover:scale-110 transition-all duration-500"
  />
) : (
  <div className="bg-gray-800 flex items-center justify-center text-gray-400 text-sm">
    No Thumbnail
  </div>
)}

                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-300" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-[#3b82f6]/90 group-hover:bg-[#3b82f6] rounded-full p-4 transition-all duration-300">
                    <Play className="h-8 w-8 text-white" fill="currentColor" />
                  </div>
                </div>
                <div className="absolute bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <h3 className="text-lg font-bold mb-1">{video.title}</h3>
                  <p className="text-sm text-[#3b82f6]">{video.duration}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              onClick={() => scrollToSection("contact")}
              className="bg-transparent border-2 border-[#3b82f6] text-[#3b82f6] hover:bg-[#3b82f6] hover:text-white px-8 py-3 transition-all duration-300"
            >
              Discuss Your Video Project
            </Button>
          </div>
        </div>

        {/* VIDEO MODAL */}
        {selectedVideo && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
            onClick={closeVideo}
          >
            <div
              className="w-full max-w-4xl p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-video mb-4">
                <iframe
                  className="w-full h-full rounded-lg"
                  src={
                    selectedVideo.video_url?.includes("watch?v=")
                      ? selectedVideo.video_url.replace("watch?v=", "embed/")
                      : selectedVideo.video_url
                  }
                  title={selectedVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>


              </div>
              <h3 className="text-2xl font-bold mb-2">{selectedVideo.title}</h3>
              <p className="text-gray-300">{selectedVideo.description}</p>
            </div>
            <button
              className="absolute top-6 right-6 text-white hover:text-gray-300"
              onClick={closeVideo}
            >
              <X className="w-8 h-8" />
            </button>
          </div>
        )}
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-950">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <Image
                src="/logo.png?height=600&width=500"
                alt="DHAGAD SAI PHOTOGRAPHY Portrait"
                width={500}
                height={600}
                className="filter grayscale contrast-110"
              />
            </div>

            <div className="space-y-6">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tighter">ABOUT US</h2>
              <div className="w-24 h-px bg-white"></div>

              <div className="space-y-4 text-gray-300 text-lg leading-relaxed">
                <p>
                  I'm Sai, a professional photographer specializing in monochrome imagery that captures the raw
                  essence of human emotion and architectural beauty.
                </p>
                <p>
                  With over 3 years of experience, I've developed a unique vision that transforms ordinary moments into
                  extraordinary visual narratives. My work focuses on the interplay between light and shadow, creating
                  dramatic compositions that speak to the soul.
                </p>
                <p>
                  Based in India, I work with clients worldwide, bringing a digital-first approach to
                  traditional photography techniques.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-8 pt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold">250+</div>
                  <div className="text-sm text-gray-400 uppercase tracking-wide">Projects</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">3</div>
                  <div className="text-sm text-gray-400 uppercase tracking-wide">Years</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">50+</div>
                  <div className="text-sm text-gray-400 uppercase tracking-wide">Awards</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">SERVICES</h2>
            <div className="w-24 h-px bg-white mx-auto mb-6"></div>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Professional photography services tailored to your unique vision and requirements
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <div
                key={index}
                className="group p-8 border border-gray-800 hover:border-white transition-all duration-300 hover:bg-gray-950"
              >
                <div className="mb-6 text-white group-hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-xl font-semibold mb-4 tracking-wide">{service.title}</h3>
                <p className="text-gray-400 leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

{/* CONTACT SECTION */}
      <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-950">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">CONTACT</h2>
          <div className="w-24 h-px bg-white mx-auto mb-6"></div>
          <p className="text-gray-400 text-lg">
            Ready to create something extraordinary together? Let's discuss your vision.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div className="flex items-center space-x-4">
              <Mail className="w-6 h-6 text-white" />
              <div>
                <div className="font-semibold">Email</div>
                <div className="text-gray-400">DHAGADSAIPHOTOGRAPHY@gmail.com</div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Phone className="w-6 h-6 text-white" />
              <div>
                <div className="font-semibold">Phone</div>
                <div className="text-gray-400">+91 95535 98371</div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <MapPin className="w-6 h-6 text-white" />
              <div>
                <div className="font-semibold">Location</div>
                <div className="text-gray-400">TIRUVURU | HYDERABAD   </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form ref={formRef} onSubmit={sendEmail} className="space-y-6">
            <div>
              <Input
                type="text"
                name="from_name"
                placeholder="Your Name"
                className="bg-black border-gray-700 text-white placeholder-gray-500 focus:border-white"
                required
              />
            </div>

            <div>
              <Input
                type="email"
                name="from_email"
                placeholder="Your Email"
                className="bg-black border-gray-700 text-white placeholder-gray-500 focus:border-white"
                required
              />
            </div>

            <div>
              <Textarea
                name="message"
                placeholder="Your Message"
                rows={5}
                className="bg-black border-gray-700 text-white placeholder-gray-500 focus:border-white resize-none"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-black hover:bg-gray-200 transition-colors duration-300 font-semibold tracking-wide"
            >
              {loading ? "SENDING..." : "SEND MESSAGE"}
            </Button>
          </form>
        </div>
      </div>
    </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <div className="text-2xl font-bold tracking-wider mb-2">DHAGAD SAI PHOTOGRAPHY</div>
              <div className="text-gray-400 text-sm">Professional Photographer</div>
            </div>

            <div className="flex space-x-6">
              <a href="https://www.instagram.com/dhagad_sai_photography" className="text-gray-400 hover:text-white transition-colors duration-300">
                <Instagram className="w-6 h-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-300">
                <Twitter className="w-6 h-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-300">
                <Facebook className="w-6 h-6" />
              </a>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
            <p>&copy; {new Date().getFullYear()} DHAGAD SAI PHOTOGRAPHY. All rights reserved.</p>
          </div>
        </div>
      </footer>
      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
            >
              <X className="w-8 h-8" />
            </button>

            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <Image
                src={`/placeholder.svg?height=800&width=800`}
                alt={lightboxImage.title}
                width={800}
                height={800}
                className="object-contain filter grayscale max-h-[80vh] w-auto"
              />

              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <h3 className="text-2xl font-bold mb-2">{lightboxImage.title}</h3>
                <p className="text-gray-300">{lightboxImage.category}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
