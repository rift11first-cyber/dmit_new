import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AlertDropdown from "@/alerts/alertDropDown";
import ForwardedIconComponent from "@/components/common/genericIconComponent";
import ModelProviderCount from "@/components/common/modelProviderCountComponent";
import ShadTooltip from "@/components/common/shadTooltipComponent";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import CustomAccountMenu from "@/customization/components/custom-AccountMenu";
import CustomLangflowCounts from "@/customization/components/custom-langflow-counts";
import { CustomOrgSelector } from "@/customization/components/custom-org-selector";
import { useCustomNavigate } from "@/customization/hooks/use-custom-navigate";
import useTheme from "@/customization/hooks/use-custom-theme";
import useAlertStore from "@/stores/alertStore";
import FlowMenu from "./components/FlowMenu";

export default function AppHeader(): JSX.Element {
  const { t } = useTranslation();
  const notificationCenter = useAlertStore((state) => state.notificationCenter);
  const navigate = useCustomNavigate();
  const [activeState, setActiveState] = useState<"notifications" | null>(null);
  const notificationRef = useRef<HTMLButtonElement | null>(null);
  const notificationContentRef = useRef<HTMLDivElement | null>(null);
  useTheme();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const isNotificationButton = notificationRef.current?.contains(target);
      const isNotificationContent =
        notificationContentRef.current?.contains(target);
      if (!isNotificationButton && !isNotificationContent) {
        setActiveState(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getNotificationBadge = () => {
    const baseClasses = "absolute h-1.5 w-1.5 rounded-full";
    return notificationCenter
      ? `${baseClasses} right-[0.25rem] top-[4px]`
      : "hidden";
  };

  return (
    <div
      className="z-10 flex w-full items-center justify-center"
      style={{ padding: "10px 20px 0" }}
    >
      <div
        className="glass-dense flex h-[52px] w-full items-center justify-between pl-5 pr-5"
        data-testid="app-header"
        style={{
          borderRadius: "16px",
          maxWidth: "1600px",
        }}
      >
        {/* Left — DMIT wordmark + org selector */}
        <div className="z-30 flex shrink-0 items-center gap-2" data-testid="header_left_section_wrapper">
          <Button
            unstyled
            onClick={() => navigate("/")}
            className="mr-2 flex items-center"
            data-testid="icon-ChevronLeft"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-white/50 px-4 py-2 shadow-sm backdrop-blur-md border border-white/20 transition-all hover:bg-white/80">
              <img 
                src="https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_92x30dp.png" 
                alt="Google" 
                className="h-5 object-contain drop-shadow-sm" 
              />
              <span
                className="select-none text-lg font-bold tracking-[0.2em] uppercase"
                style={{
                  color: "#1F2937",
                  fontFamily: "'Outfit', sans-serif",
                }}
              >
                Twin
              </span>
            </div>
          </Button>
          <CustomOrgSelector />
          
        </div>

        {/* Middle — Flow name menu */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <FlowMenu />
        </div>

        {/* Right — actions */}
        <div className="relative left-3 z-30 flex shrink-0 items-center gap-3" data-testid="header_right_section_wrapper">
          {false && <ModelProviderCount />}
          <div className="hidden pr-2 whitespace-nowrap lg:inline-flex lg:items-center">
            <CustomLangflowCounts />
          </div>
          <AlertDropdown
            notificationRef={notificationContentRef}
            onClose={() => setActiveState(null)}
          >
            <ShadTooltip content={t("header.notifications")} side="bottom" styleClasses="z-10">
              <AlertDropdown onClose={() => setActiveState(null)}>
                <Button
                  ref={notificationRef}
                  unstyled
                  onClick={() =>
                    setActiveState((prev) =>
                      prev === "notifications" ? null : "notifications",
                    )
                  }
                  data-testid="notification_button"
                >
                  <div className="hit-area-hover group relative items-center rounded-md px-2 py-2">
                    <span
                      className={getNotificationBadge()}
                      style={{ backgroundColor: "#0084FF" }}
                    />
                    <ForwardedIconComponent
                      name="Bell"
                      className={`side-bar-button-size h-4 w-4 transition-colors ${
                        activeState === "notifications"
                          ? "text-[#0084FF]"
                          : "text-muted-foreground group-hover:text-[#0084FF]"
                      }`}
                      strokeWidth={2}
                    />
                    <span className="hidden whitespace-nowrap">
                      {t("header.notificationsLabel")}
                    </span>
                  </div>
                </Button>
              </AlertDropdown>
            </ShadTooltip>
          </AlertDropdown>
          <Separator
            orientation="vertical"
            className="my-auto h-5"
            style={{ background: "rgba(0, 0, 0, 0.08)" }}
          />
          <div className="flex">
            <CustomAccountMenu />
          </div>
        </div>
      </div>
    </div>
  );
}
