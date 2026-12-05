import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  ImagePlus,
  Send,
  Sparkles,
  X,
  ArrowUpRight,
  Bookmark,
  Check,
  Palette,
  Loader2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import {
  prepareRoomImage,
  captureVideoFrame,
  sendRoomChat,
} from "../utils/chatService";
import { saveColorMatch } from "../utils/matchesService";

const QUICK_PROMPTS = [
  "Analyze this room and suggest the best wall & ceiling colors",
  "Match my curtains & floor tiles with a warm luxury Nigerian tone",
  "My room feels dark — recommend a bright, wipeable Satin palette",
  "Suggest weatherproof Texcoat exterior colors for my building",
];

function isLightHex(hex = "#88C0E0") {
  const clean = String(hex).replace("#", "");
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

export default function RoomChat() {
  const { setNavbar } = useNavbar();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([
    {
      id: "welcome-ai",
      role: "model",
      text: "Show me your room with your live camera or upload a photo — or just describe your space. I'll inspect your lighting, tiles, and curtains and recommend verified Finecoat / Shield paint codes.",
      recommendation: null,
    },
  ]);

  const [inputText, setInputText] = useState("");
  const [stagedImage, setStagedImage] = useState(null); // { previewUrl, mimeType, data }
  const [latestPhotoUrl, setLatestPhotoUrl] = useState(null);
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [savedIds, setSavedIds] = useState({});

  // Live Camera state
  const [cameraOpen, setCameraOpen] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    setNavbar({
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/saved")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip showLabelWhenGuest />,
    });
  }, [setNavbar, navigate]);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages, sending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (!inputText) {
      el.style.height = "";
      el.style.overflowY = "hidden";
      return;
    }
    el.style.height = "auto";
    const maxHeight = window.innerWidth >= 640 ? 160 : 140;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [inputText]);

  // Manage live camera MediaStream lifecycle cleanly
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const startCamera = async () => {
    setErrorBanner("");
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorBanner(
        "Live camera is not supported on this browser. Upload a room photo instead."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      try {
        // Fallback to any available webcam if rear-facing constraints fail
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        streamRef.current = stream;
        setCameraOpen(true);
      } catch {
        setErrorBanner(
          "Camera permission denied or unavailable. You can still upload a room photo."
        );
      }
    }
  };

  // Attach MediaStream to full-screen video element & support Escape to close
  useEffect(() => {
    if (!cameraOpen) return undefined;

    if (streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        setCameraOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cameraOpen]);

  const handleSnapFrame = () => {
    try {
      const activeVideo =
        videoRef.current && videoRef.current.videoWidth > 0 ? videoRef.current : null;
      if (!activeVideo) return;

      const shot = captureVideoFrame(activeVideo);
      setLatestPhotoUrl(shot.previewUrl);
      setStagedImage(shot);
      stopCamera();
    } catch (err) {
      stopCamera();
      setErrorBanner(err?.message || "Could not capture photo. Please try again.");
    }
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrorBanner("");
    try {
      const prepared = await prepareRoomImage(file);
      setStagedImage(prepared);
      setLatestPhotoUrl(prepared.previewUrl);
    } catch (err) {
      setErrorBanner(err?.message || "Could not load photo.");
    }
  };

  const handleSendMessage = async (overrideText = null, overrideImage = null) => {
    if (sending) return;

    const textToSend = (overrideText !== null ? overrideText : inputText).trim();
    const imageToSend = overrideImage !== null ? overrideImage : stagedImage;

    if (!textToSend && !imageToSend) return;

    setErrorBanner("");
    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend || "Analyze this room photo and recommend the best Nigerian paint shades.",
      image: imageToSend || null,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText("");
    setStagedImage(null);
    if (imageToSend?.previewUrl) {
      setLatestPhotoUrl(imageToSend.previewUrl);
    }

    setSending(true);
    try {
      // Exclude the static intro greeting when sending conversation history to Gemini
      const apiHistory = nextHistory.filter((m) => m.id !== "welcome-ai");
      const res = await sendRoomChat({
        messages: apiHistory,
        brand: profile.preferred_brand || "Finecoat / Shield",
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "model",
          text: res.reply,
          recommendation: res.recommendation,
        },
      ]);
    } catch (err) {
      setErrorBanner(err?.message || "AI could not respond right now. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleSaveRecommendation = async (msgId, rec) => {
    if (!rec) return;
    try {
      const saved = await saveColorMatch({
        user,
        quizState: {
          room: rec.room || "Living Room",
          paintType: rec.paintType || "Satin",
          who: "AI Room Vision",
          matching: ["Room Photo"],
        },
        result: {
          primary: rec.primary,
          pairings: rec.pairings,
          reason: rec.reason,
        },
      });
      setSavedIds((prev) => ({ ...prev, [msgId]: saved }));
      return saved;
    } catch {
      return null;
    }
  };

  const handleOpenResults = async (msgId, rec) => {
    let savedMatch = savedIds[msgId] || null;
    if (!savedMatch && profile.auto_save !== false) {
      savedMatch = await handleSaveRecommendation(msgId, rec);
    }
    navigate("/results", {
      state: {
        result: {
          primary: rec.primary,
          pairings: rec.pairings,
          reason: rec.reason,
        },
        savedMatch: savedMatch || {
          room: rec.room || "Living Room",
          paintType: rec.paintType || "Satin",
          who: "AI Room Vision",
        },
      },
    });
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: "welcome-ai",
        role: "model",
        text: "Fresh canvas! Snap your room with the camera or upload a photo and tell me what mood you want.",
        recommendation: null,
      },
    ]);
    setStagedImage(null);
    setLatestPhotoUrl(null);
    setErrorBanner("");
    setSavedIds({});
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
      {/* Hidden Gallery / Photo Upload Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePick}
        className="hidden"
      />

      {/* Main Responsive Workspace (max-w-6xl unified grid) */}
      <div className="flex-1 min-h-0 flex flex-col lg:px-8 lg:pt-2 lg:pb-6 overflow-hidden">
        <div className="flex-1 min-h-0 w-full max-w-6xl mx-auto flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 overflow-hidden">
          {/* LEFT 4 COLS (DESKTOP ONLY): Live Camera / Room Viewfinder Studio Panel */}
          <aside className="hidden lg:flex lg:col-span-4 flex-col gap-4 min-h-0">
            <div className="atelier-card rounded-[28px] p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-primary">
                    LIVE ROOM VISION
                  </p>
                  <h2 className="font-title text-[20px] font-black text-text leading-tight">
                    Show AI Your Space
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 bg-secondary-light text-secondary px-2.5 py-1 rounded-full font-heading text-[11px] font-semibold">
                  <Sparkles size={12} />
                  <span>Vision Ready</span>
                </span>
              </div>

              {/* Room Snapshot Preview Box */}
              <div className="relative aspect-[4/3] w-full rounded-[22px] overflow-hidden bg-[#171513] border border-black/10 shadow-inner flex items-center justify-center">
                {latestPhotoUrl ? (
                  <>
                    <img
                      src={latestPhotoUrl}
                      alt="Room snapshot preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 bg-black/55 backdrop-blur-md text-white px-3 py-1 rounded-full font-heading text-[11px] font-semibold">
                      Current room snapshot
                    </div>
                  </>
                ) : (
                  <div className="text-center px-6">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 text-[#F29B56] flex items-center justify-center mx-auto mb-3">
                      <Camera size={22} />
                    </div>
                    <p className="font-title text-sm font-bold text-white mb-1">
                      Point your camera or upload a photo
                    </p>
                    <p className="font-body text-xs text-white/65 leading-relaxed">
                      AI reads your wall lighting, curtains &amp; floor tiles to match Nigerian paint codes.
                    </p>
                  </div>
                )}
              </div>

              {/* Camera + Upload Action Row */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="h-11 rounded-full btn-terracotta text-white font-button text-[11px] font-bold tracking-[0.06em] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera size={15} />
                  <span>Live Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-11 rounded-full bg-white border border-border text-text font-heading text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-primary/40 transition-colors cursor-pointer"
                >
                  <ImagePlus size={15} className="text-primary" />
                  <span>Upload Photo</span>
                </button>
              </div>
            </div>

            {/* Desktop Quick Prompts */}
            <div className="atelier-card rounded-[24px] p-4 flex-1 min-h-0 overflow-y-auto scrollbar-none">
              <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-text-soft mb-2.5">
                TRY ASKING
              </p>
              <div className="space-y-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendMessage(q)}
                    disabled={sending}
                    className="w-full text-left px-3.5 py-2.5 rounded-[14px] bg-bg/90 hover:bg-primary-soft/50 border border-border/70 hover:border-primary/30 font-body text-xs text-text leading-snug transition-all cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* RIGHT 8 COLS (FULL WIDTH ON MOBILE): Atelier Chat Thread + Pinned Composer */}
          <section className="flex-1 min-h-0 lg:col-span-8 flex flex-col lg:atelier-card lg:rounded-[30px] overflow-hidden">
            {/* Chat Header Strip */}
            <div className="shrink-0 px-4 sm:px-6 py-2.5 lg:py-4 border-b border-black/6 flex items-center justify-between gap-3 bg-white/45 lg:bg-white/60 backdrop-blur-md">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-[#D96518] to-[#A94100] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles size={17} />
                </div>
                <div className="min-w-0">
                  <h1 className="font-title text-[16px] lg:text-[18px] font-black text-text leading-tight truncate">
                    AI Room <span className="font-brand text-primary">Consultant</span>
                  </h1>
                  <p className="font-body text-[11px] lg:text-xs text-text-muted truncate">
                    Snap your room or chat for verified Finecoat / Shield paint codes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="lg:hidden h-8 px-3 rounded-full bg-primary-soft text-primary font-heading text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera size={13} />
                  <span>Camera</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label="New chat"
                  title="Start fresh chat"
                  className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-white/80 border border-border text-text-muted hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            {/* Scrollable Messages Stream */}
            <div
              ref={messagesContainerRef}
              className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 scrollbar-none"
            >
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const rec = msg.recommendation;
                const isSaved = Boolean(savedIds[msg.id]);

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[80%] min-w-0 rounded-[22px] px-4 py-3 shadow-xs ${
                        isUser
                          ? "bg-gradient-to-br from-[#231F1D] to-[#141210] text-white rounded-br-md"
                          : "bg-white/92 border border-white text-text rounded-bl-md"
                      }`}
                    >
                      {msg.image?.previewUrl && (
                        <img
                          src={msg.image.previewUrl}
                          alt="Uploaded room"
                          className="w-full max-w-[260px] max-h-[200px] object-cover rounded-[14px] mb-2.5 border border-white/15"
                        />
                      )}
                      <p className="font-body text-[13.5px] lg:text-[14.5px] leading-relaxed whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    </div>

                    {/* Interactive Finecoat / Shield Swatch Card attached to AI Recommendation */}
                    {!isUser && rec?.primary && (
                      <div className="mt-2.5 w-full max-w-[94%] sm:max-w-[460px] atelier-card rounded-[24px] p-3.5 lg:p-4 border-primary/25 bg-[#FFFDF9] shadow-md">
                        <div className="flex items-start gap-3.5 mb-3">
                          <div
                            className="w-[68px] h-[68px] lg:w-[76px] lg:h-[76px] rounded-[18px] border border-black/10 p-2 flex flex-col justify-end shrink-0 shadow-inner"
                            style={{ backgroundColor: rec.primary.hex || "#88C0E0" }}
                          >
                            <span
                              className={`font-num text-[10.5px] font-extrabold ${
                                isLightHex(rec.primary.hex) ? "text-text/90" : "text-white/95"
                              }`}
                            >
                              {rec.primary.code}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                              <span className="font-button text-[9px] font-bold tracking-[0.08em] uppercase text-primary">
                                {rec.room || "ROOM MATCH"}
                              </span>
                              <span className="w-1 h-1 rounded-full bg-text-soft" />
                              <span className="font-heading text-[10px] font-semibold text-secondary bg-secondary-light px-2 py-0.5 rounded-full">
                                {rec.paintType || "Satin"}
                              </span>
                            </div>
                            <h3 className="font-title text-[18px] lg:text-[20px] font-black text-text leading-tight truncate">
                              {rec.primary.name}
                            </h3>
                            <p className="font-num text-[11px] font-bold text-text-muted mt-0.5">
                              Code {rec.primary.code} · {rec.primary.hex?.toUpperCase()}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSaveRecommendation(msg.id, rec)}
                            aria-label="Save palette"
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                              isSaved
                                ? "bg-secondary text-white"
                                : "bg-surface-alt text-text-muted hover:text-primary"
                            }`}
                          >
                            {isSaved ? <Check size={15} strokeWidth={3} /> : <Bookmark size={15} />}
                          </button>
                        </div>

                        {/* Pairings Pills */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {(rec.pairings || []).map((p, idx) => (
                            <div
                              key={idx}
                              className="inline-flex items-center gap-1.5 bg-bg border border-border/80 py-1 pl-1.5 pr-2.5 rounded-full"
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/15"
                                style={{ backgroundColor: p.hex || "#FFFFFF" }}
                              />
                              <span className="font-num text-[10.5px] font-bold text-text-muted">
                                {p.use}: {p.name} ({p.code})
                              </span>
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenResults(msg.id, rec)}
                          className="w-full h-10 rounded-full bg-gradient-to-br from-[#255E48] to-[#194232] text-white font-button text-[10.5px] font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          <Palette size={14} />
                          <span>Open Mixing Slip &amp; Share PNG</span>
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Mobile Quick Starter Chips (shown before user sends first message) */}
              {messages.length === 1 && !sending && (
                <div className="lg:hidden pt-1">
                  <p className="font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-text-soft mb-2">
                    QUICK STARTERS
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.slice(0, 3).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSendMessage(q)}
                        className="text-left px-3 py-2 rounded-2xl bg-white/85 border border-border/80 font-body text-xs text-text hover:border-primary/40 cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Typing / Vision Analysis Indicator */}
              {sending && (
                <div className="flex items-start">
                  <div className="bg-white/92 border border-white rounded-[20px] rounded-bl-md px-4 py-3 shadow-xs flex items-center gap-2.5 text-text-muted">
                    <Loader2 size={15} className="animate-spin text-primary" />
                    <span className="font-body text-xs lg:text-sm">
                      Inspecting lighting &amp; matching Finecoat / Shield codes…
                    </span>
                  </div>
                </div>
              )}

              {errorBanner && (
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs lg:text-sm font-body flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorBanner}</span>
                </div>
              )}
            </div>

            {/* Pinned Bottom Composer Bar */}
            <div className="shrink-0 px-3 sm:px-5 py-2.5 sm:py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] lg:pb-4 border-t border-black/6 bg-white/80 backdrop-blur-xl">
              {/* Staged Image Preview Chip */}
              {stagedImage && (
                <div className="mb-2.5 inline-flex items-center gap-2.5 bg-bg border border-primary/30 rounded-2xl p-1.5 pr-3">
                  <img
                    src={stagedImage.previewUrl}
                    alt="Attached room"
                    className="w-11 h-11 rounded-xl object-cover border border-black/10"
                  />
                  <div className="text-left">
                    <div className="font-heading text-xs font-semibold text-text">
                      Room photo attached
                    </div>
                    <div className="font-body text-[10.5px] text-text-muted">
                      Add a note or tap Send
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStagedImage(null)}
                    aria-label="Remove photo"
                    className="w-6 h-6 rounded-full bg-white text-text-muted hover:text-red-500 flex items-center justify-center cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-end gap-1.5 sm:gap-2 w-full min-w-0"
              >
                <button
                  type="button"
                  onClick={() => startCamera()}
                  aria-label="Open live camera"
                  title="Snap your room live"
                  className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 mb-[2px] sm:mb-0 rounded-full bg-bg border border-border text-text hover:text-primary hover:border-primary/40 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Camera size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload room photo"
                  title="Upload room photo"
                  className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 mb-[2px] sm:mb-0 rounded-full bg-bg border border-border text-text hover:text-primary hover:border-primary/40 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ImagePlus size={17} />
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing &&
                      window.matchMedia("(pointer: fine)").matches
                    ) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Ask about your room..."
                  className="block flex-1 min-w-0 w-full h-[40px] lg:h-[44px] min-h-[40px] lg:min-h-[44px] max-h-[140px] sm:max-h-[160px] bg-bg/95 border border-border focus:border-primary rounded-[22px] px-3.5 sm:px-4 py-[9px] lg:py-[11px] text-[16px] sm:text-sm leading-[1.35] font-body text-text placeholder:text-text-soft focus:outline-none transition-colors resize-none overflow-hidden break-words whitespace-pre-wrap scrollbar-none"
                />

                <button
                  type="submit"
                  disabled={sending || (!inputText.trim() && !stagedImage)}
                  aria-label="Send message"
                  className="w-10 h-10 lg:w-11 lg:h-11 rounded-full btn-terracotta text-white flex items-center justify-center shrink-0 disabled:opacity-45 active:scale-95 transition-all cursor-pointer"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>

      {/* UNIFIED FULL-SCREEN CAMERA OVERLAY (Mobile + Desktop) */}
      {cameraOpen &&
        createPortal(
          <div
            data-testid="fullscreen-camera"
            className="fixed inset-0 z-[200] w-screen h-[100dvh] bg-black overflow-hidden select-none"
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Exit button — only top control */}
            <button
              type="button"
              onClick={stopCamera}
              aria-label="Close camera"
              className="absolute top-[max(1.25rem,env(safe-area-inset-top))] right-5 z-10 w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/25 text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            >
              <X size={21} strokeWidth={2.2} />
            </button>

            {/* Round white click shutter — only bottom control */}
            <button
              type="button"
              onClick={handleSnapFrame}
              aria-label="Take photo"
              className="group absolute bottom-[max(2.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-10 w-[76px] h-[76px] rounded-full border-[4px] border-white p-[5px] bg-black/15 shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <span className="w-full h-full rounded-full bg-white group-hover:bg-white/92 group-active:scale-90 transition-transform" />
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
