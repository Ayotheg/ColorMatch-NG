import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import posthog from "posthog-js";
import {
  Camera,
  ImagePlus,
  ArrowUp,
  X,
  ArrowUpRight,
  Bookmark,
  Check,
  Palette,
  AlertCircle,
  RotateCcw,
  ChevronLeft,
  Info,
  SwatchBook,
  Palette as PaletteIcon,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import { MatchiMark } from "../components/MatchiMark";
import {
  prepareRoomImage,
  captureVideoFrame,
  sendRoomChat,
} from "../utils/chatService";
import { isLightHex } from "../utils/colorEngine.js";
import {
  getChatQuota,
  recordChatUse,
  syncChatQuotaFromServer,
} from "../utils/chatQuota.js";
import {
  loadLocalChatHistory,
  saveLocalChatHistory,
  clearLocalChatHistory,
  fetchCloudChatHistory,
  syncCloudChatHistory,
  clearCloudChatHistory,
} from "../utils/chatHistoryService.js";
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

const MATCHI_COMING_SOON = true;

function MatchiComingSoon() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();

  useEffect(() => {
    setNavbar({
      left: (
        <div className="flex items-center gap-1.5 pl-0.5 sm:pl-1.5">
          <button
            type="button"
            onClick={() => navigate("/start")}
            aria-label="Close Matchi AI"
            title="Close"
            className="md:hidden w-8 h-8 rounded-full bg-[#F6F5F2] border border-black/[0.06] flex items-center justify-center text-text hover:bg-[#ECEAE5] active:scale-92 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
          >
            <X size={16} strokeWidth={2.2} />
          </button>
          <BrandLockup onClick={() => navigate("/start")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip showLabelWhenGuest />,
    });
  }, [setNavbar, navigate]);

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center bg-white px-6 py-10 text-center overflow-y-auto">
      <div className="w-full max-w-md flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-[#FFF3EE] border border-primary/15 flex items-center justify-center mb-6">
          <MatchiMark size={32} />
        </div>

        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF3EE] border border-primary/20 text-primary font-num text-[11px] font-bold uppercase tracking-[0.12em] mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          Coming Soon
        </span>

        <h1 className="font-display text-[30px] sm:text-[36px] font-extrabold text-text leading-[1.1] tracking-[-0.03em] mb-3">
          Matchi AI is <span className="text-primary">almost here</span>
        </h1>

        <p className="font-body text-[15px] text-text-muted leading-relaxed max-w-sm mb-8">
          Snap a photo of your room or wall for instant Nigerian Finecoat &amp; Prestige
          shade matches. We&apos;re putting the finishing touches on it.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full max-w-xs sm:max-w-none">
          <button
            type="button"
            onClick={() => navigate("/mix")}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-text hover:bg-primary text-white font-display text-sm font-bold transition-colors active:scale-[0.98] cursor-pointer"
          >
            <span>Try Direct Mix</span>
            <ArrowUpRight size={16} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/step1-room")}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F6F5F2] hover:bg-[#ECEAE5] border border-black/[0.06] text-text font-display text-sm font-bold transition-colors active:scale-[0.98] cursor-pointer"
          >
            <span>Open 6-Step Studio</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RoomChat() {
  if (MATCHI_COMING_SOON) {
    return <MatchiComingSoon />;
  }
  return <RoomChatLive />;
}

function RoomChatLive() {
  const { setNavbar } = useNavbar();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState(() => loadLocalChatHistory(user).messages);
  const [inputText, setInputText] = useState("");
  const [stagedImage, setStagedImage] = useState(null); // { previewUrl, mimeType, data }
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [recoveryState, setRecoveryState] = useState(null);
  const [quotaOverride, setQuotaOverride] = useState({ bucket: null, quota: null });
  const [savedIds, setSavedIds] = useState(() => loadLocalChatHistory(user).savedIds);
  const [cameraOpen, setCameraOpen] = useState(false);

  const quotaBucket = user?.id || "guest";
  const quota =
    quotaOverride.bucket === quotaBucket ? quotaOverride.quota : getChatQuota(user);
  const setQuota = (nextQuota) => setQuotaOverride({ bucket: quotaBucket, quota: nextQuota });

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);
  const pendingSubmissionRef = useRef(null);
  const msgSeqRef = useRef(0);
  const isMountedRef = useRef(true);
  const cameraRequestIdRef = useRef(0);
  const cameraPendingRef = useRef(false);
  const lastFocusedElRef = useRef(null);
  const cameraCloseBtnRef = useRef(null);
  const cameraShutterBtnRef = useRef(null);
  const savingIdsRef = useRef(new Set());
  const hydratedBucketRef = useRef(quotaBucket);

  const nextMsgId = (prefix) => `${prefix}-${Date.now()}-${++msgSeqRef.current}`;
  const isEmpty = messages.length === 0;

  // Hydrate when switching between guest & signed-in account, and pull newer cloud history if available
  useEffect(() => {
    let active = true;
    const local = loadLocalChatHistory(user);
    if (hydratedBucketRef.current !== quotaBucket) {
      hydratedBucketRef.current = quotaBucket;
      setMessages(local.messages);
      setSavedIds(local.savedIds);
    }

    if (user?.id) {
      fetchCloudChatHistory(user).then((cloud) => {
        if (!active || !cloud) return;
        if (cloud.messages.length > 0 && cloud.updatedAt > local.updatedAt) {
          setMessages(cloud.messages);
          setSavedIds(cloud.savedIds);
          saveLocalChatHistory(user, {
            messages: cloud.messages,
            savedIds: cloud.savedIds,
          });
        }
      });
    }

    return () => {
      active = false;
    };
  }, [user, quotaBucket]);

  // Persist finalized chat messages + savedIds automatically so leaving /chat never clears history
  useEffect(() => {
    if (sending) return;
    if (messages.length === 0) return;
    saveLocalChatHistory(user, { messages, savedIds });
    if (user?.id) {
      syncCloudChatHistory(user, { messages, savedIds });
    }
  }, [messages, savedIds, sending, user]);

  useEffect(() => {
    setNavbar({
      left: (
        <div className="flex items-center gap-1.5 pl-0.5 sm:pl-1.5">
          <button
            type="button"
            onClick={() => navigate("/saved")}
            aria-label="Close Matchi AI"
            title="Close"
            className="md:hidden w-8 h-8 rounded-full bg-[#F6F5F2] border border-black/[0.06] flex items-center justify-center text-text hover:bg-[#ECEAE5] active:scale-92 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
          >
            <X size={16} strokeWidth={2.2} />
          </button>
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

  const syncTextareaHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (!el.value) {
      el.style.height = "";
      el.style.overflowY = "hidden";
      return;
    }
    el.style.height = "auto";
    const maxHeight = window.innerWidth >= 640 ? 160 : 140;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, []);

  useEffect(() => {
    syncTextareaHeight();
  }, [inputText, isEmpty, syncTextareaHeight]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return undefined;

    let lastWidth = el.clientWidth;
    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextWidth = Math.round(entry.contentRect.width);
        if (nextWidth !== lastWidth) {
          lastWidth = nextWidth;
          syncTextareaHeight();
        }
      });
      observer.observe(el);
    }

    window.addEventListener("resize", syncTextareaHeight);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncTextareaHeight);
    };
  }, [syncTextareaHeight]);

  // Manage live camera MediaStream lifecycle cleanly
  const stopCamera = useCallback(() => {
    cameraRequestIdRef.current += 1;
    cameraPendingRef.current = false;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cameraRequestIdRef.current += 1;
      cameraPendingRef.current = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, []);

  const startCamera = async () => {
    if (cameraOpen || cameraPendingRef.current) return;
    setErrorBanner("");
    lastFocusedElRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorBanner(
        "Live camera is not supported on this browser. Upload a room photo instead."
      );
      return;
    }

    cameraPendingRef.current = true;
    const requestId = ++cameraRequestIdRef.current;

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
      } catch (err) {
        if (
          err?.name === "NotAllowedError" ||
          err?.name === "PermissionDeniedError" ||
          err?.name === "SecurityError"
        ) {
          throw err;
        }
        // Fallback to any available webcam if rear-facing constraints fail
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      if (!isMountedRef.current || cameraRequestIdRef.current !== requestId) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      if (!isMountedRef.current || cameraRequestIdRef.current !== requestId) {
        return;
      }
      setErrorBanner(
        "Camera permission denied or unavailable. You can still upload a room photo."
      );
    } finally {
      if (cameraRequestIdRef.current === requestId) {
        cameraPendingRef.current = false;
      }
    }
  };

  // Attach MediaStream to full-screen video element, trap dialog focus, & support Escape to close
  useEffect(() => {
    if (!cameraOpen) return undefined;

    if (streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }

    const rafId = requestAnimationFrame(() => {
      cameraShutterBtnRef.current?.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stopCamera();
        return;
      }
      if (e.key === "Tab") {
        const focusables = [cameraCloseBtnRef.current, cameraShutterBtnRef.current].filter(
          Boolean
        );
        if (focusables.length === 0) return;
        e.preventDefault();
        const idx = focusables.indexOf(document.activeElement);
        const nextIdx = e.shiftKey
          ? idx <= 0
            ? focusables.length - 1
            : idx - 1
          : idx === -1 || idx >= focusables.length - 1
            ? 0
            : idx + 1;
        focusables[nextIdx]?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      const prevFocused = lastFocusedElRef.current;
      if (prevFocused && prevFocused.isConnected) {
        requestAnimationFrame(() => {
          if (prevFocused.isConnected) {
            prevFocused.focus();
          }
        });
      }
    };
  }, [cameraOpen, stopCamera]);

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
    setRecoveryState(null);
    try {
      const prepared = await prepareRoomImage(file);
      setStagedImage(prepared);
    } catch (err) {
      setErrorBanner(err?.message || "Could not load photo.");
    }
  };

  const handleSendMessage = async (
    overrideText = null,
    overrideImage = null,
    { replaceMsgId = null } = {}
  ) => {
    if (sending || abortControllerRef.current) return;

    const textToSend = (overrideText !== null ? overrideText : inputText).trim();
    const imageToSend = overrideImage !== null ? overrideImage : stagedImage;

    if (!textToSend && !imageToSend) return;

    const liveQuota = getChatQuota(user);
    if (liveQuota.remaining <= 0) {
      posthog.capture("chat_limit_reached", { daily_limit: liveQuota.limit });
      setQuota(liveQuota);
      setErrorBanner("");
      setRecoveryState({
        type: "limit",
        message: `You've used today's ${liveQuota.limit} Matchi AI checks (resets tomorrow).`,
      });
      return;
    }

    setErrorBanner("");
    setRecoveryState(null);
    const userMsg = {
      id: nextMsgId("user"),
      role: "user",
      text: textToSend || "Analyze this room photo and recommend the best Nigerian paint shades.",
      image: imageToSend || null,
    };

    const controller = new AbortController();
    abortControllerRef.current = controller;
    pendingSubmissionRef.current = {
      id: userMsg.id,
      text: textToSend,
      image: imageToSend || null,
    };

    const baseMessages = replaceMsgId
      ? messages.filter((m) => m.id !== replaceMsgId)
      : messages;
    const nextHistory = [...baseMessages, userMsg];
    setMessages(nextHistory);
    if (!replaceMsgId) {
      setInputText("");
      setStagedImage(null);
    }

    posthog.capture("chat_message_sent", {
      has_photo: Boolean(imageToSend),
      is_retry: Boolean(replaceMsgId),
      is_starter_prompt: STARTER_PROMPTS.some((p) => p.prompt === textToSend),
      message_number: nextHistory.filter((m) => m.role === "user").length,
    });

    setSending(true);
    try {
      const res = await sendRoomChat({
        messages: nextHistory,
        signal: controller.signal,
        userId: user?.id || null,
        // Stable until "New chat", so AI Observability groups the turns into one session.
        conversationId: nextHistory[0].id,
      });

      if (controller.signal.aborted || abortControllerRef.current !== controller) {
        return;
      }

      pendingSubmissionRef.current = null;
      posthog.capture("chat_response_received", {
        has_recommendation: Boolean(res.recommendation),
      });
      setQuota(recordChatUse(user, res.quota));
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId("ai"),
          role: "model",
          text: res.reply,
          recommendation: res.recommendation,
        },
      ]);
    } catch (err) {
      if (
        err?.name === "AbortError" ||
        controller.signal.aborted ||
        abortControllerRef.current !== controller
      ) {
        return;
      }
      pendingSubmissionRef.current = null;
      if (err?.code === "DAILY_LIMIT_REACHED") {
        const synced = syncChatQuotaFromServer(user, err.quota);
        posthog.capture("chat_limit_reached", { daily_limit: synced.limit });
        setQuota(synced);
        setRecoveryState({
          type: "limit",
          message: `You've used today's ${synced.limit} Matchi AI checks (resets tomorrow).`,
        });
      } else {
        posthog.capture("chat_response_failed", {
          has_photo: Boolean(imageToSend),
          error_code: err?.code,
        });
        setRecoveryState({
          type: "error",
          message: err?.message || "Matchi AI is busy right now.",
          retryPayload: {
            replaceMsgId: userMsg.id,
            text: userMsg.text,
            image: userMsg.image,
          },
        });
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setSending(false);
      }
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setSending(false);
    setErrorBanner("");
    setRecoveryState(null);

    const pending = pendingSubmissionRef.current;
    pendingSubmissionRef.current = null;

    if (pending) {
      setMessages((prev) => prev.filter((m) => m.id !== pending.id));
      if (!inputText.trim() && !stagedImage) {
        if (pending.text) setInputText(pending.text);
        if (pending.image) setStagedImage(pending.image);
      }
      requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    }
  };

  const handleSaveRecommendation = async (msgId, rec, trigger = "manual") => {
    if (!rec) return null;
    if (savedIds[msgId]) return savedIds[msgId];
    if (savingIdsRef.current.has(msgId)) return null;
    savingIdsRef.current.add(msgId);
    try {
      const saved = await saveColorMatch({
        user,
        trigger,
        quizState: {
          room: rec.room || "Living Room",
          paintType: rec.paintType || "Satin",
          who: "Matchi AI",
          matching: ["Room Photo"],
        },
        result: {
          primary: rec.primary,
          pairings: rec.pairings,
          reason: rec.reason,
          pairingWhy: rec.pairingWhy,
          painterTip: rec.painterTip,
          singleColor: Boolean(rec.singleColor),
          showCeiling: rec.showCeiling,
        },
      });
      setSavedIds((prev) => ({ ...prev, [msgId]: saved }));
      return saved;
    } catch {
      return null;
    } finally {
      savingIdsRef.current.delete(msgId);
    }
  };

  const handleOpenResults = async (msgId, rec) => {
    let savedMatch = savedIds[msgId] || null;
    if (!savedMatch && profile.auto_save !== false) {
      savedMatch = await handleSaveRecommendation(msgId, rec, "auto");
    }
    navigate("/results", {
      state: {
        result: {
          primary: rec.primary,
          pairings: rec.pairings,
          reason: rec.reason,
          pairingWhy: rec.pairingWhy,
          painterTip: rec.painterTip,
          singleColor: Boolean(rec.singleColor),
          showCeiling: rec.showCeiling,
        },
        savedMatch: savedMatch || {
          room: rec.room || "Living Room",
          paintType: rec.paintType || "Satin",
          who: "Matchi AI",
        },
      },
    });
  };

  const handleResetChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    pendingSubmissionRef.current = null;
    setSending(false);
    setMessages([]);
    setInputText("");
    setStagedImage(null);
    setErrorBanner("");
    setRecoveryState(null);
    setSavedIds({});
    clearLocalChatHistory(user);
    clearCloudChatHistory(user);
  };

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
              className="w-6 h-6 rounded-full bg-white text-text-muted hover:text-red-500 border border-black/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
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
        aria-label="Message Matchi AI"
        placeholder="Ask Matchi about your room..."
        className="block w-full h-[48px] sm:h-[54px] min-h-[48px] sm:min-h-[54px] max-h-[140px] sm:max-h-[160px] bg-transparent px-4 sm:px-5 pt-3.5 pb-1.5 text-[16px] [@media(hover:hover)_and_(pointer:fine)]:text-[15px] leading-[1.45] font-body text-text placeholder:text-text-soft/90 focus:outline-none resize-none overflow-hidden break-words whitespace-pre-wrap scrollbar-none"
      />

      {/* Embedded Action Row Inside Chat Box */}
      <div className="px-3 sm:px-3.5 pb-3 pt-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => startCamera()}
            aria-label="Open live camera"
            title="Take a room photo"
            className="h-9 px-3 rounded-full bg-bg/90 hover:bg-primary-soft/75 border border-black/[0.06] hover:border-primary/25 text-text-muted hover:text-primary flex items-center gap-1.5 font-heading text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
          >
            <Camera size={15} strokeWidth={2} className="shrink-0" />
            <span className="hidden sm:inline">Camera</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload room photo"
            title="Upload a room photo"
            className="h-9 px-3 rounded-full bg-bg/90 hover:bg-primary-soft/75 border border-black/[0.06] hover:border-primary/25 text-text-muted hover:text-primary flex items-center gap-1.5 font-heading text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
          >
            <ImagePlus size={15} strokeWidth={2} className="shrink-0" />
            <span className="hidden sm:inline">Photo</span>
          </button>

          {!isEmpty && (
            <>
              <span className="w-px h-4 bg-black/10 mx-0.5 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="New chat"
                title="Start fresh chat"
                className="h-9 px-2.5 sm:px-3 rounded-full bg-transparent hover:bg-bg border border-transparent hover:border-black/[0.06] text-text-muted hover:text-text flex items-center gap-1.5 font-heading text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 shrink-0"
              >
                <RotateCcw size={14} strokeWidth={2} className="shrink-0" />
                <span className="hidden sm:inline">New</span>
              </button>
              <span
                data-testid="chat-active-quota-pill"
                className="px-2.5 py-1 rounded-full bg-bg/90 border border-black/[0.06] font-num text-[10.5px] font-bold text-text-muted whitespace-nowrap shrink-0"
              >
                {quota.remaining}/{quota.limit} left
              </span>
            </>
          )}
        </div>

        {sending ? (
          <button
            key="stop-response-btn"
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleStopGeneration();
            }}
            aria-label="Stop response"
            title="Stop generating"
            className="w-9 h-9 rounded-full bg-[#1B1816] hover:bg-[#2F2A27] text-white shadow-sm flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
          >
            <span className="w-3 h-3 rounded-[2.5px] bg-white block" />
          </button>
        ) : (
          <button
            key="send-message-btn"
            type="submit"
            disabled={!canSend}
            aria-label="Send message"
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2 ${
              canSend
                ? "btn-terracotta text-white active:scale-95 cursor-pointer"
                : "bg-black/[0.06] text-text-soft/70 cursor-not-allowed"
            }`}
          >
            <ArrowUp size={17} strokeWidth={2.4} />
          </button>
        )}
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
                disabled={sending}
                onClick={() => handleSendMessage(item.prompt)}
                className="px-2.5 py-1 rounded-full bg-white/90 hover:bg-primary-soft/75 border border-black/[0.07] hover:border-primary/30 font-body text-[11.5px] sm:text-xs text-text-muted hover:text-primary transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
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

      {/* Unified layout tree — keeps Slot 2 (composerCard) mounted across isEmpty flips */}
      <div
        className={
          isEmpty
            ? "flex-1 min-h-0 flex flex-col w-full mx-auto overflow-y-auto px-4 sm:px-6 scrollbar-none"
            : "flex-1 min-h-0 flex flex-col w-full max-w-[760px] mx-auto overflow-hidden"
        }
      >
        {/* Slot 0: Top flexible spacer (empty state only) */}
        {isEmpty ? <div className="flex-1 min-h-[16px]" aria-hidden="true" /> : null}

        {/* Slot 1: Empty Hero OR Scrollable Messages Stream */}
        {isEmpty ? (
          <div className="w-full max-w-[700px] mx-auto shrink-0 pt-2">
            <div className="text-center mb-4 sm:mb-5">
              <MatchiMark size={52} className="mx-auto mb-2.5" />
              <h1 className="font-display text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold text-text leading-[1.06] tracking-[-0.03em]">
                Matchi <span className="text-primary">AI</span>
              </h1>
              <p className="font-body text-[14px] sm:text-[15px] text-text-muted mt-1">
                Snap your space. Find your shade.
              </p>
              <p
                data-testid="photo-angle-tip"
                className="font-body text-[12px] sm:text-[12.5px] text-text-soft mt-1.5 max-w-md mx-auto leading-snug"
              >
                Photo tip: Stand at a doorway or corner in daylight showing walls, floor &amp; furniture.
              </p>
              <div
                data-testid="chat-quota-pill"
                className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-white/85 border border-black/[0.06] font-num text-[11px] font-bold text-text-muted"
              >
                <span>
                  {quota.remaining} of {quota.limit} daily AI{" "}
                  {quota.remaining === 1 ? "check" : "checks"} left
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={messagesContainerRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-busy={sending}
            aria-label="Matchi AI conversation"
            className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-2 pb-4 space-y-5 scrollbar-none"
          >
            <h1 className="sr-only">Matchi AI Chat</h1>
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const rec = msg.recommendation;
              const isSaved = Boolean(savedIds[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "items-start gap-2.5"}`}
                >
                  {!isUser && <MatchiMark size={26} className="mt-1 shrink-0" />}
                  <div
                    className={`min-w-0 flex flex-col ${
                      isUser ? "items-end max-w-[88%] sm:max-w-[80%]" : "items-start flex-1 max-w-full"
                    }`}
                  >
                    <div
                      className={`max-w-full rounded-[22px] px-4 py-3 shadow-xs ${
                        isUser
                          ? "bg-gradient-to-br from-[#231F1D] to-[#141210] text-white rounded-br-md"
                          : "max-w-[92%] sm:max-w-[85%] bg-white/92 border border-white text-text rounded-bl-md"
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
                      <div className="mt-2.5 w-full max-w-[96%] sm:max-w-[460px] atelier-card rounded-[24px] p-3.5 lg:p-4 border-primary/25 bg-[#FFFDF9] shadow-md">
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
                              {rec.primary.brandLabel && rec.primary.brandLabel !== "Finecoat & Prestige" && (
                                <span className="font-heading text-[10px] font-semibold text-primary bg-primary-soft px-2 py-0.5 rounded-full">
                                  {rec.primary.brandLabel}
                                </span>
                              )}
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
                            disabled={isSaved}
                            aria-pressed={isSaved}
                            aria-label={isSaved ? "Palette saved" : "Save palette"}
                            title={isSaved ? "Saved to your palettes" : "Save palette"}
                            onClick={() => handleSaveRecommendation(msg.id, rec)}
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 ${
                              isSaved
                                ? "bg-secondary text-white cursor-default"
                                : "bg-surface-alt text-text-muted hover:text-primary cursor-pointer"
                            }`}
                          >
                            {isSaved ? <Check size={15} strokeWidth={3} /> : <Bookmark size={15} />}
                          </button>
                        </div>

                        {/* Pairings Pills */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {(rec.pairings || []).map((p, idx) => {
                            const rawUse = String(p.use || "").trim();
                            const displayUse = /^accent(\s+wall)?$/i.test(rawUse)
                              ? "1 Standout Wall"
                              : rawUse || "Pairing";
                            return (
                              <div
                                key={idx}
                                className="inline-flex items-center gap-1.5 bg-bg border border-border/80 py-1 pl-1.5 pr-2.5 rounded-full"
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: p.hex || "#F8F8F5" }}
                                />
                                <span className="font-num text-[10.5px] font-bold text-text-muted">
                                  {displayUse}: {p.name} ({p.code})
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {rec.primary.shopNote && (
                          <div className="mb-3 px-2.5 py-2 rounded-xl bg-primary-soft/55 border border-primary/15 flex items-start gap-1.5 text-text-muted">
                            <Info size={13} className="shrink-0 mt-0.5 text-primary" />
                            <p className="font-body text-[11px] leading-snug">
                              {rec.primary.shopNote}
                            </p>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenResults(msg.id, rec)}
                          className="w-full h-10 rounded-full bg-gradient-to-br from-[#255E48] to-[#194232] text-white font-button text-[10.5px] font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 focus-visible:ring-offset-2"
                        >
                          <Palette size={14} />
                          <span>View Room Preview &amp; Shop List</span>
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div role="status" aria-live="polite" className="flex items-start gap-2.5">
                <MatchiMark size={26} className="mt-1 shrink-0 animate-pulse" />
                <div className="bg-white/92 border border-white rounded-[20px] rounded-bl-md px-4 py-3 shadow-xs flex items-center gap-2 text-text-muted">
                  <span className="font-body text-xs lg:text-sm">
                    Matchi is matching shades…
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Slot 2: Always-mounted Composer & Visible Error Alert */}
        <div
          className={
            isEmpty
              ? "w-full max-w-[700px] mx-auto shrink-0"
              : "shrink-0 px-3.5 sm:px-6 pt-2 pb-[max(0.9rem,env(safe-area-inset-bottom))] lg:pb-5"
          }
        >
          {errorBanner && (
            <div
              role="alert"
              className="mb-2.5 sm:mb-3 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-body flex items-start gap-2"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorBanner}</span>
            </div>
          )}

          {recoveryState && (
            <div
              data-testid="chat-recovery-card"
              role="alert"
              className="mb-2.5 sm:mb-3 p-3.5 sm:p-4 rounded-[22px] bg-white/95 border border-primary/25 shadow-sm space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  size={16}
                  className="shrink-0 mt-0.5 text-primary"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-xs sm:text-[13px] font-bold text-text">
                    {recoveryState.type === "limit"
                      ? "Daily Matchi AI Limit Reached"
                      : "Matchi AI couldn't respond right now"}
                  </p>
                  <p className="font-body text-xs text-text-muted mt-0.5 leading-snug">
                    {recoveryState.message} You can still get an instant match in our 6-Step Studio or pick any code in the Paint Catalog.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {recoveryState.type === "error" && recoveryState.retryPayload && (
                  <button
                    type="button"
                    data-testid="chat-retry-button"
                    onClick={() => {
                      const p = recoveryState.retryPayload;
                      handleSendMessage(p.text, p.image, { replaceMsgId: p.replaceMsgId });
                    }}
                    className="px-3 py-1.5 rounded-full bg-text text-white font-button text-[10.5px] font-bold tracking-wider uppercase inline-flex items-center gap-1.5 hover:brightness-110 cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>Try Again</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate("/step1-room")}
                  className="px-3 py-1.5 rounded-full btn-terracotta text-white font-button text-[10.5px] font-bold tracking-wider uppercase inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PaletteIcon size={13} />
                  <span>Use 6-Step Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/catalog")}
                  className="px-3 py-1.5 rounded-full bg-surface-alt hover:bg-white border border-border text-text font-heading text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <SwatchBook size={13} />
                  <span>Browse Paint Catalog</span>
                </button>
                {recoveryState.type === "limit" && !user && (
                  <button
                    type="button"
                    onClick={() => navigate("/auth")}
                    className="px-3 py-1.5 rounded-full bg-secondary-light text-secondary font-heading text-xs font-semibold inline-flex items-center gap-1 hover:brightness-95 transition-all cursor-pointer"
                  >
                    <span>Sign In for 3/day</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {composerCard}
        </div>

        {/* Slot 3: Bottom flexible spacer (empty state only) */}
        {isEmpty ? (
          <div
            className="flex-1 min-h-[max(1.5rem,env(safe-area-inset-bottom))]"
            aria-hidden="true"
          />
        ) : null}
      </div>

      {/* UNIFIED FULL-SCREEN CAMERA OVERLAY (Mobile + Desktop) */}
      {cameraOpen &&
        createPortal(
          <div
            data-testid="fullscreen-camera"
            role="dialog"
            aria-modal="true"
            aria-label="Live room camera"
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
              ref={cameraCloseBtnRef}
              type="button"
              onClick={stopCamera}
              aria-label="Close camera"
              className="absolute top-[max(1.25rem,env(safe-area-inset-top))] right-5 z-10 w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/25 text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <X size={21} strokeWidth={2.2} />
            </button>

            {/* Round white click shutter — only bottom control */}
            <button
              ref={cameraShutterBtnRef}
              type="button"
              onClick={handleSnapFrame}
              aria-label="Take photo"
              className="group absolute bottom-[max(2.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-10 w-[76px] h-[76px] rounded-full border-[4px] border-white p-[5px] bg-black/15 shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-black"
            >
              <span className="w-full h-full rounded-full bg-white group-hover:bg-white/92 group-active:scale-90 transition-transform" />
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
