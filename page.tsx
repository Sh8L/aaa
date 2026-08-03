"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface GoldenParticle {
  id: number;
  type: "heart" | "star";
  left: number;
  size: number;
  duration: number;
  delay: number;
}

export default function RoyalCurtainInvitation() {
  const params = useParams();
  const slug = params.id as string;

  const [invitation, setInvitation] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState<"ar" | "en">("ar");

  // جزيئات القلوب والنجوم الذهبية
  const [particles, setParticles] = useState<GoldenParticle[]>([]);

  // حالة نموذج الحضور (RSVP)
  const [guestName, setGuestName] = useState("");
  const [attendeesCount, setAttendeesCount] = useState(1);
  const [status, setStatus] = useState<"attending" | "apologize" | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // العدّاد التنازلي
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (slug) loadInvitation();
  }, [slug]);

  async function loadInvitation() {
    const { data, error } = await supabase
      .from("invitations")
      .select("*")
      .eq("slug", slug)
      .single();

    if (!error && data) {
      setInvitation(data);
      if (data.date) startCountdown(data.date);
    }
  }

  const startCountdown = (eventDate: string) => {
    const target = new Date(eventDate).getTime();
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        clearInterval(timer);
      }
    }, 1000);
  };

  // توليد الجزيئات الذهبية المستمرة
  const generateGoldenParticles = () => {
    const items: GoldenParticle[] = [];
    for (let i = 0; i < 28; i++) {
      items.push({
        id: i,
        type: i % 2 === 0 ? "heart" : "star",
        left: Math.random() * 92 + 4,
        size: Math.random() * 10 + 12,
        duration: Math.random() * 6 + 9,
        delay: Math.random() * 8,
      });
    }
    setParticles(items);
  };

  const handleOpenCurtain = () => {
    setIsOpen(true);
    generateGoldenParticles();

    const audio = document.getElementById("bg-music") as HTMLAudioElement;
    if (audio) {
      audio.play().catch(() => {});
    }
  };

  const handleRSVP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !status) return;

    await supabase.from("rsvps").insert([
      {
        invitation_id: invitation.id,
        guest_name: guestName,
        attendees_count: status === "attending" ? attendeesCount : 0,
        status: status,
      },
    ]);

    setSubmitted(true);
  };

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#140e0c] text-[#cda86b]">
        <p className="animate-pulse tracking-widest text-lg font-serif">جاري تحميل الدعوة الملكية...</p>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#140e0c] text-[#f7f3eb] font-sans selection:bg-[#cda86b]/30 select-none">
      
      {/* الصوت في الخلفية */}
      {invitation.music_url && (
        <audio id="bg-music" src={invitation.music_url} loop />
      )}

      {/* ================= 1. الجزيئات الذهبية البطئية (خلف الكارت z-5) ================= */}
      <div className="fixed inset-0 pointer-events-none z-5 overflow-hidden">
        {isOpen &&
          particles.map((p) => (
            <div
              key={p.id}
              className="absolute bottom-0 animate-golden-particle opacity-0 text-[#dfb36c]"
              style={{
                left: `${p.left}%`,
                animationDuration: `${p.duration}s`,
                animationDelay: `${p.delay}s`,
              }}
            >
              {p.type === "heart" ? (
                <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              ) : (
                <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                </svg>
              )}
            </div>
          ))}
      </div>

      {/* ================= 2. الستارة الملكية + الختم الأحمـر المماثل للصورة ================= */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-1000 ease-in-out ${
          isOpen ? "pointer-events-none opacity-0 delay-700" : "opacity-100"
        }`}
      >
        {/* الستارة اليسرى */}
        <div
          className={`absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-[#2c1914] via-[#1c100c] to-[#120a08] border-r border-[#8a6d43]/40 shadow-2xl transition-transform duration-1000 ease-in-out ${
            isOpen ? "-translate-x-full" : "translate-x-0"
          }`}
        />
        
        {/* الستارة اليمنى */}
        <div
          className={`absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#2c1914] via-[#1c100c] to-[#120a08] border-l border-[#8a6d43]/40 shadow-2xl transition-transform duration-1000 ease-in-out ${
            isOpen ? "translate-x-full" : "translate-x-0"
          }`}
        />

        {/* تصميم الختم الأحمـر الشمعي المطابق للصورة */}
        <div className={`relative z-10 flex flex-col items-center gap-4 transition-opacity duration-500 ${isOpen ? "opacity-0" : "opacity-100"}`}>
          
          <button
            onClick={handleOpenCurtain}
            className="seal-button relative w-32 h-32 rounded-full cursor-pointer active:scale-90 transition transform flex items-center justify-center drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <defs>
                {/* تدرج لون الشمع الأحمر */}
                <radialGradient id="waxRed" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#a83232" />
                  <stop offset="50%" stopColor="#7a1c1c" />
                  <stop offset="100%" stopColor="#420b0b" />
                </radialGradient>
                {/* تدرج الذهب الخاص بالنفس والرموز */}
                <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffe89c" />
                  <stop offset="50%" stopColor="#d4af37" />
                  <stop offset="100%" stopColor="#aa7c11" />
                </linearGradient>
              </defs>

              {/* حافة الشمع الخارجية العشوائية */}
              <circle cx="100" cy="100" r="92" fill="url(#waxRed)" />
              <circle cx="100" cy="100" r="82" fill="none" stroke="#591313" strokeWidth="3" opacity="0.6" />
              <circle cx="100" cy="100" r="76" fill="none" stroke="url(#goldGradient)" strokeWidth="2.5" />

              {/* إكليل الغار الذهبي المحيط */}
              <g fill="none" stroke="url(#goldGradient)" strokeWidth="2" strokeLinecap="round">
                {/* أوراق النبات والزهور حول الحلقة */}
                <path d="M 50 100 A 50 50 0 0 1 150 100" strokeDasharray="4 4" />
                <path d="M 50 100 A 50 50 0 0 0 150 100" strokeDasharray="4 4" />
                
                {/* زخارف نباتية مبسطة */}
                <path d="M 60,70 Q 75,55 100,50 Q 125,55 140,70" strokeWidth="3" />
                <path d="M 60,130 Q 75,145 100,150 Q 125,145 140,130" strokeWidth="3" />
              </g>

              {/* الحرف الفخم في المنتصف (أو رمز مغلف) */}
              <text
                x="100"
                y="118"
                fontSize="54"
                fontFamily="'Times New Roman', serif"
                fontWeight="bold"
                fill="url(#goldGradient)"
                textAnchor="middle"
                style={{ filter: "drop-shadow(1px 2px 2px rgba(0,0,0,0.7))" }}
              >
                {invitation.name ? invitation.name.charAt(0) : "✉"}
              </text>
            </svg>
          </button>

          <p className="text-xs text-[#dfb36c] tracking-widest font-light mt-1 animate-pulse">
            إضغط الختم لفتح الدعوة
          </p>
        </div>
      </div>

      {/* ================= 3. خلفية الإضاءات والثريات ================= */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-1/4 bg-[radial-gradient(ellipse_at_left,_var(--tw-gradient-stops))] from-[#261a16] via-[#170f0d] to-transparent opacity-80 border-r border-[#2d201a]/30" />
        <div className="absolute inset-y-0 right-0 w-1/4 bg-[radial-gradient(ellipse_at_right,_var(--tw-gradient-stops))] from-[#261a16] via-[#170f0d] to-transparent opacity-80 border-l border-[#2d201a]/30" />
        
        <div className="absolute top-0 left-[22%] w-px h-36 bg-gradient-to-b from-transparent via-[#8a6d43] to-[#e2b774]" />
        <div className="absolute top-[144px] left-[22%] -translate-x-1/2 w-2 h-3 bg-[#e2b774] rounded-full blur-[1px] shadow-[0_0_10px_#e2b774]" />

        <div className="absolute top-0 right-[22%] w-px h-44 bg-gradient-to-b from-transparent via-[#8a6d43] to-[#e2b774]" />
        <div className="absolute top-[176px] right-[22%] translate-x-1/2 w-2 h-3 bg-[#e2b774] rounded-full blur-[1px] shadow-[0_0_10px_#e2b774]" />
      </div>

      {/* ================= 4. محتوى الدعوة الكارت الرئيسي (فوق الجزيئات z-10) ================= */}
      <div className={`relative z-10 transition-all duration-1000 px-4 py-6 max-w-lg mx-auto flex flex-col justify-between min-h-screen ${isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
        
        {/* الشريط العلوي */}
        <header className="flex justify-between items-center w-full pt-2">
          <div className="flex border border-[#3a2a24] bg-[#1c1412] rounded overflow-hidden text-xs">
            <button 
              onClick={() => setLang("ar")} 
              className={`px-3 py-1.5 transition ${lang === "ar" ? "bg-[#2a1e1a] text-white font-bold" : "text-gray-400"}`}
            >
              ع
            </button>
            <button 
              onClick={() => setLang("en")} 
              className={`px-3 py-1.5 transition ${lang === "en" ? "bg-[#2a1e1a] text-white font-bold" : "text-gray-400"}`}
            >
              EN
            </button>
          </div>

          <span className="text-xs text-gray-300 font-light tracking-wide">
            حفل زفاف {invitation.name}
          </span>
        </header>

        {/* الكارت الرئيسي */}
        <section className="my-auto py-6">
          <div className="p-2 border border-[#3b2a22]/60 rounded-3xl backdrop-blur-sm bg-[#160f0d]/85 shadow-2xl">
            <div className="border border-[#4a352b]/50 bg-[#1e1512] rounded-2xl px-6 py-10 text-center flex flex-col items-center justify-center">
              
              <p className="text-xs text-[#d4af72] mb-4 tracking-wider">
                {invitation.welcome_message || "بحضوركم تكتمل فرحتنا"}
              </p>

              <h1 className="font-aref text-4xl md:text-5xl font-bold text-[#f5ebd9] my-2 leading-relaxed">
                {invitation.name}
              </h1>

              <div className="w-2 h-2 rotate-45 bg-[#c8a265] my-5 opacity-80" />

              <p className="text-xs text-gray-300 font-light mb-6 tracking-wide">
                يتشرفان بدعوتكم لحضور حفل زفافهما
              </p>

              {invitation.date && (
                <div className="bg-[#dfb36c] text-[#1e1512] font-bold text-xs md:text-sm px-8 py-2.5 rounded-full shadow-md tracking-wider">
                  {invitation.date}
                </div>
              )}

            </div>
          </div>

          {/* العدّاد التنازلي */}
          <div className="grid grid-cols-4 gap-2 my-6 bg-[#1e1512]/90 p-3 rounded-2xl border border-[#4a352b]/50 text-center">
            <div className="flex flex-col">
              <span className="text-xl font-bold text-[#dfb36c]">{timeLeft.days}</span>
              <span className="text-[10px] text-gray-400">يوم</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-[#dfb36c]">{timeLeft.hours}</span>
              <span className="text-[10px] text-gray-400">ساعة</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-[#dfb36c]">{timeLeft.minutes}</span>
              <span className="text-[10px] text-gray-400">دقيقة</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-[#dfb36c]">{timeLeft.seconds}</span>
              <span className="text-[10px] text-gray-400">ثانية</span>
            </div>
          </div>

          {/* تفاصيل المكان */}
          {(invitation.time || invitation.location) && (
            <div className="bg-[#1e1512]/80 border border-[#4a352b]/40 rounded-2xl p-4 my-4 text-center space-y-2 text-xs">
              {invitation.time && <p className="text-[#d4af72]">⏰ {invitation.time}</p>}
              {invitation.location && <p className="text-gray-300">📍 {invitation.location}</p>}
              {invitation.location_url && (
                <a
                  href={invitation.location_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 px-5 py-2 rounded-full border border-[#dfb36c]/50 text-[#dfb36c] hover:bg-[#dfb36c] hover:text-black font-bold transition"
                >
                  عرض الموقع على الخريطة 🗺️
                </a>
              )}
            </div>
          )}

          {/* نموذج RSVP */}
          <div className="bg-[#1e1512]/95 border border-[#4a352b]/60 rounded-2xl p-5 my-4 text-right backdrop-blur-md">
            <h3 className="text-[#dfb36c] font-bold text-sm text-center mb-4">تأكيد الحضور (RSVP)</h3>
            
            {submitted ? (
              <p className="text-center text-emerald-400 font-medium text-xs">تم تسجيل ردك بنجاح، أهلاً وسهلاً بك! ✨</p>
            ) : (
              <form onSubmit={handleRSVP} className="space-y-3">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">الاسم الكريم</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="أدخل اسمك هنا"
                    className="w-full bg-[#140e0c] border border-[#4a352b] rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-[#dfb36c]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">حالة الحضور</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStatus("attending")}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                        status === "attending" ? "bg-[#dfb36c] text-[#1e1512] border-[#dfb36c]" : "border-[#4a352b] text-gray-300 hover:bg-[#2a1e1a]"
                      }`}
                    >
                      يشرفني الحضور ✨
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("apologize")}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                        status === "apologize" ? "bg-stone-800 text-white border-stone-600" : "border-[#4a352b] text-gray-300 hover:bg-[#2a1e1a]"
                      }`}
                    >
                      أعتذر عن الحضور 🤍
                    </button>
                  </div>
                </div>

                {status === "attending" && (
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">عدد المرافقين</label>
                    <select
                      value={attendeesCount}
                      onChange={(e) => setAttendeesCount(Number(e.target.value))}
                      className="w-full bg-[#140e0c] border border-[#4a352b] rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-[#dfb36c]"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num} className="bg-[#1e1512] text-white">
                          {num} {num === 1 ? "شخص" : "أشخاص"}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!status || !guestName}
                  className="w-full py-2.5 bg-[#dfb36c] hover:bg-[#c8a265] text-[#1e1512] font-bold rounded-lg text-xs transition disabled:opacity-40"
                >
                  تأكيد الإجابة
                </button>
              </form>
            )}
          </div>

          <div className="mt-4">
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="w-full py-2.5 border border-[#4a352b] rounded-xl text-[#dfb36c] text-xs font-bold hover:bg-[#1e1512] transition"
            >
              {copied ? "تم النسخ! ✓" : "نسخ رابط الدعوة"}
            </button>
          </div>
        </section>

        <footer className="h-4" />
      </div>
    </main>
  );
}