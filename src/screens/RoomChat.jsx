import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  ImagePlus,
  ArrowUp,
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

const STARTER_PROMPTS = [
  {
    label: "Match my room light",
    prompt: "Analyze this room and suggest the best wall & ceiling colors",
  },
  {
    label: "Warm Nigerian luxury",
    prompt: "Match my curtains & floor tiles with a warm luxury Nigerian tone",
  },
  {
    label: "Bright wipeable Satin",
    prompt: "My room feels dark — recommend a bright, wipeable Satin palette",
  },
  {
    label: "Exterior Texcoat",
    prompt: "Suggest weatherproof Texcoat exterior colors for my building",
  },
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

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [stagedImage, setStagedImage] = useState(null); // { previewUrl, mimeType, data }
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [savedIds, setSavedIds] = useState({});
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

    setSending(true);
    try {
      const res = await sendRoomChat({
        messages: nextHistory,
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
    setMessages([]);
    setInputText("");
    setStagedImage(null);
    setErrorBanner("");
    setSavedIds({});
  };

  const isEmpty = messages.length === 0;
  const canSend = !sending && Boolean(inputText.trim() || stagedImage);
  const showStarterTray = isEmpty && !inputText.trim() && !stagedImage && !sending;

  const composerCard = (
    <form
      data-testid="chat-composer"
      onSubmit={(e) => {
        e.preventDefault();
        handleSendMessage();
      }}
      className="rounded-[26px] bg-white/92 backdrop-blur-2xl border border-black/[0.08] shadow-[0_10px_34px_rgba(26,20,14,0.07),0_2px_6px_rgba(26,20,14,0.03),inset_0_1px_0_rgba(255,255,255,0.95)] focus-within:border-primary/40 focus-within:shadow-[0_14px_40px_rgba(178,74,3,0.10),0_0_0_3px_rgba(178,74,3,0.07)] transition-all duration-200 overflow-hidden"
    >
      {/* Inline Staged Room Photo Attachment */}
      {stagedImage && (
        <div className="px-3.5 sm:px-4 pt-3.5 pb-1 flex items-center">
          <div className="inline-flex items-center gap-2.5 bg-bg/95 border border-black/[0.07] rounded-2xl p-1.5 pr-2.5">
            <img
              src={stagedImage.previewUrl}
              alt="Attached room"
              className="w-[52px] h-[52px] rounded-xl object-cover border border-black/10 shrink-0"
            />
            <div className="text-left min-w-0">
              <div className="font-heading text-xs font-semibold text-text">
                Room photo attached
              </div>
              <div className="font-body text-[11px] text-text-muted">
                Add details or send
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStagedImage(null)}
              aria-label="Remove photo"
              className="w-6 h-6 rounded-full bg-white text-text-muted hover:text-red-500 border border-black/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Full-width Auto-Growing Block Textarea */}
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
        placeholder="Describe your room, tiles & mood..."
        className="block w-full h-[48px] sm:h-[54px] min-h-[48px] sm:min-h-[54px] max-h-[140px] sm:max-h-[160px] bg-transparent px-4 sm:px-5 pt-3.5 pb-1.5 text-[16px] sm:text-[15px] leading-[1.45] font-body text-text placeholder:text-text-soft/90 focus:outline-none resize-none overflow-hidden break-words whitespace-pre-wrap scrollbar-none"
      />

      {/* Embedded Action Row Inside Chat Box */}
      <div className="px-3 sm:px-3.5 pb-3 pt-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => startCamera()}
            aria-label="Open live camera"
            title="Take a room photo"
            className="h-9 px-3 rounded-full bg-bg/90 hover:bg-primary-soft/75 border border-black/[0.06] hover:border-primary/25 text-text-muted hover:text-primary flex items-center gap-1.5 font-heading text-xs font-medium transition-colors cursor-pointer"
          >
            <Camera size={15} strokeWidth={2} className="shrink-0" />
            <span className="hidden sm:inline">Camera</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload room photo"
            title="Upload a room photo"
            className="h-9 px-3 rounded-full bg-bg/90 hover:bg-primary-soft/75 border border-black/[0.06] hover:border-primary/25 text-text-muted hover:text-primary flex items-center gap-1.5 font-heading text-xs font-medium transition-colors cursor-pointer"
          >
            <ImagePlus size={15} strokeWidth={2} className="shrink-0" />
            <span className="hidden sm:inline">Photo</span>
          </button>
        </div>

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
            canSend
              ? "btn-terracotta text-white active:scale-95 cursor-pointer"
              : "bg-black/[0.06] text-text-soft/70 cursor-not-allowed"
          }`}
        >
          <ArrowUp size={17} strokeWidth={2.4} />
        </button>
      </div>

      {/* Integrated Try Asking Tray Inside Chat Box */}
      {showStarterTray && (
        <div
          data-testid="try-asking-tray"
          className="border-t border-black/[0.05] bg-[#FAF7F2]/80 px-3.5 sm:px-4 py-2.5"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-button text-[9.5px] font-bold tracking-[0.09em] uppercase text-text-soft mr-1">
              Try asking
            </span>
            {STARTER_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSendMessage(item.prompt)}
                className="px-2.5 py-1 rounded-full bg-white/90 hover:bg-primary-soft/75 border border-black/[0.07] hover:border-primary/30 font-body text-[11.5px] sm:text-xs text-text-muted hover:text-primary transition-all cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </form>
  );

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

      {isEmpty ? (
        /* MINIMAL CENTERED EMPTY STATE (Mobile + Desktop Single Column) */
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 flex flex-col justify-center pb-[max(1.5rem,env(safe-area-inset-bottom))] scrollbar-none">
          <div className="w-full max-w-[700px] mx-auto my-auto py-6">
            <div className="text-center mb-6 sm:mb-8">
              <div className="w-10 h-10 rounded-2xl bg-primary-soft/90 border border-primary/15 text-primary flex items-center justify-center mx-auto mb-3.5 shadow-xs">
                <Sparkles size={18} />
              </div>
              <h1 className="font-title text-[28px] sm:text-[38px] lg:text-[42px] font-black text-text leading-[1.08] tracking-tight">
                Show AI your{" "}
                <span className="font-brand font-extrabold text-primary">room.</span>
              </h1>
              <p className="font-body text-[13.5px] sm:text-[15px] text-text-muted mt-2 max-w-md mx-auto leading-relaxed">
                Snap a photo, upload an image, or describe your tiles, curtains &amp; light for verified Nigerian paint codes.
              </p>
            </div>

            {errorBanner && (
              <div className="mb-3.5 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-body flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorBanner}</span>
              </div>
            )}

            {composerCard}

            <p className="hidden sm:block text-center font-body text-[11.5px] text-text-soft mt-3">
              Matched to verified Finecoat / Shield Nigerian paint charts
            </p>
          </div>
        </div>
      ) : (
        /* FOCUSED SINGLE-COLUMN ACTIVE THREAD */
        <div className="flex-1 min-h-0 flex flex-col w-full max-w-[760px] mx-auto overflow-hidden">
          {/* Quiet Top Bar with New Chat Action */}
          <div className="shrink-0 px-4 sm:px-6 pt-1 pb-2 flex items-center justify-between gap-3">
            <span className="font-heading text-xs sm:text-[13px] font-semibold text-text-muted flex items-center gap-1.5">
              <Sparkles size={13} className="text-primary" />
              <span>AI Room Consultant</span>
            </span>
            <button
              type="button"
              onClick={handleResetChat}
              className="rounded-full bg-white/80 hover:bg-white border border-black/[0.07] px-3 py-1.5 font-heading text-xs font-medium text-text-muted hover:text-text flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>New chat</span>
            </button>
          </div>

          {/* Scrollable Messages Stream */}
          <div
            ref={messagesContainerRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-3 space-y-5 scrollbar-none"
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

                  {/* Interactive Finecoat / Shield Swatch Card */}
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

          {/* Pinned Unified Composer Slot */}
          <div className="shrink-0 px-3.5 sm:px-6 pt-2 pb-[max(0.9rem,env(safe-area-inset-bottom))] lg:pb-5">
            {composerCard}
          </div>
        </div>
      )}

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
