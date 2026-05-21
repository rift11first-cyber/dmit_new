import { Outlet } from "react-router-dom";
import AppHeader from "@/components/core/appHeaderComponent";
import useTheme from "@/customization/hooks/use-custom-theme";

export function DashboardWrapperPage() {
  useTheme();

  return (
    <div
      className="relative flex h-screen w-full flex-col overflow-hidden"
      style={{ background: "#ffffff" }}
    >
      {/* Ambient blue glow — global light */}
      <div className="liquid-glass-glow glow-breathe" />
      <AppHeader />
      <div className="relative z-[1] flex w-full flex-1 flex-row overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
