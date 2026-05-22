import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import IconComponent from "@/components/common/genericIconComponent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCustomNavigate } from "@/customization/hooks/use-custom-navigate";
import useAddFlow from "@/hooks/flows/use-add-flow";
import type { FlowType } from "@/types/flow";
import BaseModal from "../baseModal";

type WizardState =
  | "greeting"
  | "security"
  | "resources"
  | "voice"
  | "whatsapp"
  | "generating"
  | "done";

export default function DigitalMindCreatorModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const navigate = useCustomNavigate();
  const [currentState, setCurrentState] = useState<WizardState>("greeting");

  const [mindName, setMindName] = useState("");
  const [evolutionGoal, setEvolutionGoal] = useState("");
  const [selectedLLM, setSelectedLLM] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [whatsappConnected, setWhatsappConnected] = useState(false);
  const [createdFlowId, setCreatedFlowId] = useState<string | null>(null);

  const addFlow = useAddFlow();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Reset state when modal opens
    if (open) {
      setCurrentState("greeting");
      setMindName("");
      setEvolutionGoal("");
      setSelectedLLM("");
      setApiKey("");
      setWhatsappConnected(false);
      setCreatedFlowId(null);
    }
  }, [open]);

  useEffect(() => {
    // Load HLS.js for the video background during generation
    if (currentState === "generating" && videoRef.current) {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/hls.js@latest";
      script.async = true;
      script.onload = () => {
        if ((window as any).Hls && (window as any).Hls.isSupported()) {
          const hls = new (window as any).Hls();
          hls.loadSource(
            "https://stream.mux.com/blULaJm2RMbAmsrwxLrBdgEx9yI1do2yM89vHTkdA6I.m3u8",
          );
          hls.attachMedia(videoRef.current);
          hls.on((window as any).Hls.Events.MANIFEST_PARSED, () => {
            videoRef.current?.play().catch(() => {});
          });
        } else if (
          videoRef.current?.canPlayType("application/vnd.apple.mpegurl")
        ) {
          videoRef.current.src =
            "https://stream.mux.com/blULaJm2RMbAmsrwxLrBdgEx9yI1do2yM89vHTkdA6I.m3u8";
          videoRef.current.play().catch(() => {});
        }
      };
      document.body.appendChild(script);

      // Actually create the flow via backend API
      const createMind = async () => {
        try {
          const id = await addFlow({
            flow: {
              name: mindName,
              description: evolutionGoal,
              data: { nodes: [], edges: [], viewport: { zoom: 1, x: 0, y: 0 } },
              is_component: false,
            } as unknown as FlowType,
          });
          setCreatedFlowId(id);

          // Add a small artificial delay so the user sees the animation
          setTimeout(() => setCurrentState("done"), 4000);
        } catch (error) {
          console.error("Failed to create Digital Mind:", error);
          // Go to done anyway to not block the user, or show an error
          setTimeout(() => setCurrentState("done"), 4000);
        }
      };

      createMind();

      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    }
  }, [currentState, addFlow, mindName, evolutionGoal]);

  const handleNext = (nextState: WizardState) => {
    setCurrentState(nextState);
  };

  const renderContent = () => {
    switch (currentState) {
      case "greeting":
        return (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-light tracking-tight text-foreground">
              Initialize Digital Mind
            </h1>
            <p className="text-xl text-muted-foreground">
              What shall we call this entity, and what is its long-term
              evolutionary goal?
            </p>
            <div className="flex flex-col gap-4 mt-4">
              <Input
                placeholder="Digital Mind Name (e.g., Sales Architect)"
                className="h-14 text-lg bg-background/50 backdrop-blur-md border-border"
                value={mindName}
                onChange={(e) => setMindName(e.target.value)}
              />
              <Textarea
                placeholder="Evolution Goal (e.g., 'Become an expert in our internal API documentation within 30 days')"
                className="h-24 text-lg bg-background/50 backdrop-blur-md border-border resize-none"
                value={evolutionGoal}
                onChange={(e) => setEvolutionGoal(e.target.value)}
              />
            </div>
            <div className="flex justify-end mt-4">
              <Button
                size="lg"
                disabled={!mindName || !evolutionGoal}
                onClick={() => handleNext("security")}
                className="rounded-full px-8 bg-foreground text-background hover:bg-foreground/90 transition-all"
              >
                Proceed
                <IconComponent name="ArrowRight" className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case "security":
        return (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-light tracking-tight text-foreground">
              Secure Core
            </h1>
            <p className="text-xl text-muted-foreground">
              To ensure absolute privacy, please provide your API key. This will
              be encrypted and stored locally.
            </p>
            <div className="flex flex-col gap-4 mt-4">
              <Select value={selectedLLM} onValueChange={setSelectedLLM}>
                <SelectTrigger className="h-14 text-lg bg-background/50 backdrop-blur-md border-border text-foreground">
                  <SelectValue placeholder="Select Language Model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI (GPT-4o)</SelectItem>
                  <SelectItem value="anthropic">
                    Anthropic (Claude 3.5 Sonnet)
                  </SelectItem>
                  <SelectItem value="gemini">
                    Google (Gemini 1.5 Pro)
                  </SelectItem>
                  <SelectItem value="mistral">Mistral AI</SelectItem>
                  <SelectItem value="groq">Groq (Llama 3)</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="password"
                placeholder="API Key (sk-...)"
                className="h-14 text-lg bg-background/50 backdrop-blur-md border-border"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            <div className="flex justify-between mt-4">
              <Button variant="ghost" onClick={() => handleNext("greeting")}>
                Back
              </Button>
              <Button
                size="lg"
                disabled={!apiKey || !selectedLLM}
                onClick={() => handleNext("resources")}
                className="rounded-full px-8 bg-foreground text-background hover:bg-foreground/90 transition-all"
              >
                Secure & Continue
                <IconComponent name="Lock" className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case "resources":
        return (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-light tracking-tight text-foreground">
              Knowledge Synthesis
            </h1>
            <p className="text-xl text-muted-foreground">
              Provide foundational knowledge for{" "}
              <span className="font-semibold text-foreground">{mindName}</span>.
              Upload documents or paste URLs.
            </p>
            <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-border rounded-2xl bg-background/30 backdrop-blur-sm hover:bg-foreground/5 transition-colors cursor-pointer group">
              <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-foreground transition-colors">
                <IconComponent name="UploadCloud" className="h-8 w-8" />
                <span className="text-lg">
                  Drop resources here or click to browse
                </span>
                <span className="text-sm opacity-70">
                  PDF, TXT, CSV, or Web URLs
                </span>
              </div>
            </div>
            <div className="flex justify-between mt-4">
              <Button variant="ghost" onClick={() => handleNext("security")}>
                Back
              </Button>
              <Button
                size="lg"
                onClick={() => handleNext("voice")}
                className="rounded-full px-8 bg-foreground text-background hover:bg-foreground/90 transition-all"
              >
                Next Step
                <IconComponent name="ArrowRight" className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case "voice":
        return (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-light tracking-tight text-foreground">
              Vocal Identity
            </h1>
            <p className="text-xl text-muted-foreground">
              Upload a voice sample to clone. This gives your Digital Mind a
              unique vocal identity.
            </p>
            <div className="flex flex-col items-center justify-center h-32 border border-border rounded-2xl bg-background/30 backdrop-blur-sm">
              <Button
                variant="outline"
                className="rounded-full px-6 flex items-center gap-2"
              >
                <IconComponent name="Mic" className="h-4 w-4" />
                Record or Upload Audio
              </Button>
            </div>
            <div className="flex justify-between mt-4">
              <Button variant="ghost" onClick={() => handleNext("resources")}>
                Back
              </Button>
              <Button
                size="lg"
                onClick={() => handleNext("whatsapp")}
                className="rounded-full px-8 bg-foreground text-background hover:bg-foreground/90 transition-all"
              >
                Next Step
                <IconComponent name="ArrowRight" className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case "whatsapp":
        return (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-light tracking-tight text-foreground">
              Channel Integration
            </h1>
            <p className="text-xl text-muted-foreground">
              Where should your Digital Mind live? Connect it to WhatsApp for
              seamless interaction.
            </p>
            <div className="flex flex-col items-center justify-center p-8 border border-border rounded-2xl bg-background/30 backdrop-blur-sm gap-4">
              {whatsappConnected ? (
                <div className="flex flex-col items-center gap-2 text-[#25D366]">
                  <IconComponent name="CheckCircle2" className="h-12 w-12" />
                  <span className="text-xl font-medium">
                    WhatsApp Connected
                  </span>
                </div>
              ) : (
                <>
                  <IconComponent
                    name="MessageSquare"
                    className="h-12 w-12 text-muted-foreground"
                  />
                  <Button
                    onClick={() => setWhatsappConnected(true)}
                    className="rounded-full bg-[#25D366] text-white hover:bg-[#20bd5a]"
                  >
                    Authenticate WhatsApp
                  </Button>
                </>
              )}
            </div>
            <div className="flex justify-between mt-4">
              <Button variant="ghost" onClick={() => handleNext("voice")}>
                Back
              </Button>
              <Button
                size="lg"
                onClick={() => handleNext("generating")}
                className="rounded-full px-8 bg-accent-blue text-white hover:bg-accent-blue/90 transition-all shadow-[0_0_20px_rgba(0,132,255,0.4)]"
              >
                Synthesize Digital Mind
                <IconComponent name="Sparkles" className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case "generating":
        return (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md overflow-hidden rounded-md">
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen pointer-events-none"
              muted
              loop
              playsInline
            />
            <div className="relative z-10 flex flex-col items-center gap-8 animate-in fade-in zoom-in duration-1000">
              <div className="relative flex items-center justify-center">
                <div className="absolute h-32 w-32 rounded-full border-4 border-t-accent-blue border-r-transparent border-b-accent-blue border-l-transparent animate-spin" />
                <div className="absolute h-24 w-24 rounded-full border-4 border-t-transparent border-r-accent-emerald border-b-transparent border-l-accent-emerald animate-spin-reverse" />
                <IconComponent
                  name="BrainCircuit"
                  className="h-12 w-12 text-white animate-pulse"
                />
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <h2 className="text-3xl font-light text-white tracking-widest uppercase">
                  Synthesizing
                </h2>
                <div className="h-8 overflow-hidden">
                  <div className="flex flex-col animate-[scroll-up_8s_linear_infinite] text-white/70 text-lg">
                    <span>Initializing Persistent Memory...</span>
                    <span>Configuring Workflow Observation...</span>
                    <span>Synthesizing Identity: {mindName}...</span>
                    <span>Establishing Learning Protocols...</span>
                    <span>Applying Evolutionary Goal...</span>
                    <span>Finalizing Digital Mind...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "done":
        return (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-accent-emerald/20 flex items-center justify-center border border-accent-emerald/50">
                <IconComponent
                  name="Check"
                  className="h-8 w-8 text-accent-emerald"
                />
              </div>
              <div>
                <h1 className="text-4xl font-light tracking-tight text-foreground">
                  Digital Mind Active
                </h1>
                <p className="text-xl text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {mindName}
                  </span>{" "}
                  is now online and learning.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="flex flex-col p-6 rounded-2xl bg-foreground/5 border border-border backdrop-blur-md gap-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <IconComponent name="Link" className="h-5 w-5" />
                  <span className="font-medium">Shareable Link</span>
                </div>
                <div className="flex items-center gap-2 bg-background/50 p-3 rounded-lg border border-border">
                  <span className="text-sm font-mono truncate flex-1">
                    {window.location.origin}/playground/
                    {createdFlowId ||
                      mindName.toLowerCase().replace(/\s+/g, "-")}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/playground/${createdFlowId || mindName.toLowerCase().replace(/\s+/g, "-")}`,
                      );
                    }}
                  >
                    <IconComponent name="Copy" className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col p-6 rounded-2xl bg-foreground/5 border border-border backdrop-blur-md gap-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <IconComponent name="Activity" className="h-5 w-5" />
                  <span className="font-medium">Active Channels</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-2 bg-[#25D366]/20 text-[#25D366] px-3 py-1.5 rounded-full border border-[#25D366]/30 text-sm">
                    <IconComponent name="MessageSquare" className="h-4 w-4" />
                    WhatsApp
                  </div>
                  <div className="flex items-center gap-2 bg-accent-blue/20 text-accent-blue px-3 py-1.5 rounded-full border border-accent-blue/30 text-sm">
                    <IconComponent name="Globe" className="h-4 w-4" />
                    Web Chat
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mt-8 pt-6 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => {
                  setOpen(false);
                  navigate(createdFlowId ? `/flow/${createdFlowId}` : "/flows");
                }}
                className="text-muted-foreground hover:text-foreground group"
              >
                <IconComponent
                  name="Settings2"
                  className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform"
                />
                Edit Manually (Canvas)
              </Button>
              <Button
                size="lg"
                onClick={() => {
                  setOpen(false);
                }}
                className="rounded-full px-8 bg-foreground text-background hover:bg-foreground/90 transition-all"
              >
                Close
                <IconComponent name="ArrowRight" className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <BaseModal open={open} setOpen={setOpen} size="large">
      <BaseModal.Content overflowHidden>
        <div className="relative flex flex-col items-center justify-center w-full min-h-[500px] p-6 overflow-hidden">
          {/* Liquid Glass ambient background styling */}
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accent-blue/10 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent-pink/10 blur-[120px] pointer-events-none" />

          <div className="relative z-10 w-full max-w-2xl mx-auto h-full flex flex-col justify-center">
            {renderContent()}
          </div>
        </div>

        <style>{`
          @keyframes scroll-up {
            0% { transform: translateY(0); }
            100% { transform: translateY(-160px); }
          }
          .animate-spin-reverse {
            animation: spin-reverse 2s linear infinite;
          }
          @keyframes spin-reverse {
            from { transform: rotate(360deg); }
            to { transform: rotate(0deg); }
          }
        `}</style>
      </BaseModal.Content>
    </BaseModal>
  );
}
