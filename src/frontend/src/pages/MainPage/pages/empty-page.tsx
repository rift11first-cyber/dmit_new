import { useTranslation } from "react-i18next";
import { ForwardedIconComponent } from "@/components/common/genericIconComponent";
import CardsWrapComponent from "@/components/core/cardsWrapComponent";
import { Button } from "@/components/ui/button";
import { useFolderStore } from "@/stores/foldersStore";
import useFileDrop from "../hooks/use-on-file-drop";

export const EmptyPageCommunity = ({
  setOpenModal,
}: {
  setOpenModal: (open: boolean) => void;
}) => {
  const { t } = useTranslation();
  const handleFileDrop = useFileDrop(undefined);
  const folders = useFolderStore((state) => state.folders);

  return (
    <CardsWrapComponent
      dragMessage={t("home.dragFlowsOrComponents")}
      onFileDrop={handleFileDrop}
    >
      {/* Full dark gradient background — no dot grid, no card containers */}
      <div
        className="relative h-full w-full overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg, #040b17 0%, #061428 55%, #070d1a 100%)",
        }}
      >
        {/* Ambient glow — top left cyan */}
        <div
          className="pointer-events-none absolute"
          style={{
            top: "-20%",
            left: "-10%",
            width: "60%",
            height: "70%",
            background:
              "radial-gradient(ellipse at center, rgba(0,200,212,0.08) 0%, transparent 68%)",
          }}
        />
        {/* Ambient glow — bottom right violet */}
        <div
          className="pointer-events-none absolute"
          style={{
            bottom: "-20%",
            right: "-10%",
            width: "55%",
            height: "65%",
            background:
              "radial-gradient(ellipse at center, rgba(124,58,237,0.09) 0%, transparent 68%)",
          }}
        />

        {/* Center content — floats directly on the gradient */}
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center">

          {/* DMIT wordmark */}
          <div className="mb-3">
            <span
              className="text-5xl font-black tracking-widest select-none"
              style={{
                background: "linear-gradient(90deg, #00e5f5 0%, #7c3aed 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "0.28em",
              }}
            >
              DMIT
            </span>
          </div>

          {/* Welcome line */}
          <h1
            data-testid="mainpage_title"
            className="mb-2 text-center text-2xl font-semibold"
            style={{ color: "#e8f4ff" }}
          >
            {folders?.length > 1
              ? t("page.emptyFolder")
              : t("page.welcomeTitle")}
          </h1>

          {/* Subtitle */}
          <p
            data-testid="empty_page_description"
            className="mb-12 text-center text-sm"
            style={{ color: "rgba(180,220,240,0.5)", maxWidth: "380px" }}
          >
            {folders?.length > 1
              ? t("page.emptyFolder")
              : t("page.welcomeDescription")}
          </p>

          {/* Create flow CTA — glowing, no card box */}
          <Button
            variant="default"
            className="mb-14 flex items-center gap-2 font-semibold"
            onClick={() => setOpenModal(true)}
            id="new-project-btn"
            data-testid="new_project_btn_empty_page"
            style={{
              background: "linear-gradient(90deg, #00c8d4, #0097a7)",
              color: "#040b17",
              borderRadius: "999px",
              padding: "0.7rem 2rem",
              border: "none",
              fontSize: "0.95rem",
              boxShadow: "0 0 32px rgba(0,200,212,0.28)",
            }}
          >
            <ForwardedIconComponent
              name="Plus"
              aria-hidden="true"
              className="h-4 w-4"
            />
            <span>{t("page.createFirstFlow")}</span>
          </Button>


          {/* Drag drop hint */}
          <p
            data-testid="empty_page_drag_and_drop_text"
            className="absolute bottom-5 left-0 right-0 text-center text-xs"
            style={{ color: "rgba(180,220,240,0.3)" }}
          >
            {t("page.dragAndDropText")}
          </p>
        </div>
      </div>
    </CardsWrapComponent>
  );
};

export default EmptyPageCommunity;
