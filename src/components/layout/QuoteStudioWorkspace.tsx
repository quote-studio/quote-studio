"use client";

import { useState } from "react";
import { Image as ImageIcon, MessageSquareQuote, Type, X } from "lucide-react";
import { BackgroundControl } from "@/components/editor/BackgroundControl";
import { GenerateActionBar } from "@/components/editor/GenerateActionBar";
import { QuoteTextControl } from "@/components/editor/QuoteTextControl";
import { TypographyControl } from "@/components/editor/TypographyControl";
import { PreviewStage } from "@/components/preview/PreviewStage";
import { useQuoteEditor } from "@/hooks/useQuoteEditor";

type MobileTabId = "quote" | "style" | "background";

const MOBILE_TABS: {
  id: MobileTabId;
  label: string;
  icon: typeof MessageSquareQuote;
}[] = [
  { id: "quote", label: "Quote", icon: MessageSquareQuote },
  { id: "style", label: "Font & Size", icon: Type },
  { id: "background", label: "Background", icon: ImageIcon },
];

export function QuoteStudioWorkspace() {
  const {
    state,
    activeFont,
    resolvedTextColor,
    layout,
    actionState,
    isGenerating,
    generatedOutput,
    errorMessage,
    actions,
  } = useQuoteEditor();

  const [mobileOpenTab, setMobileOpenTab] = useState<MobileTabId | null>(null);

  const quoteSection = (
    <QuoteTextControl
      quoteText={state.quoteText}
      authorText={state.authorText}
      onQuoteChange={actions.setQuoteText}
      onAuthorChange={actions.setAuthorText}
    />
  );

  const typographySection = (
    <TypographyControl
      fontId={state.fontId}
      textSizeMode={state.textSizeMode}
      customFontSize={state.customFontSize}
      computedFontSize={layout.fontSize}
      deviceMode={state.deviceMode}
      textColorMode={state.textColorMode}
      customTextColor={state.customTextColor}
      resolvedTextColor={resolvedTextColor}
      textAlign={state.textAlign}
      onFontChange={actions.setFontId}
      onTextSizeModeChange={actions.setTextSizeMode}
      onCustomFontSizeChange={actions.setCustomFontSize}
      onTextColorModeChange={actions.setTextColorMode}
      onCustomTextColorChange={actions.setCustomTextColor}
      onTextAlignChange={actions.setTextAlign}
    />
  );

  const backgroundSection = (
    <BackgroundControl
      backgroundMode={state.backgroundMode}
      solidColor={state.solidColor}
      gradient={state.gradient}
      uploadedImage={state.uploadedImage}
      imageOverlayOpacity={state.imageOverlayOpacity}
      onBackgroundModeChange={actions.setBackgroundMode}
      onSolidColorChange={actions.setSolidColor}
      onGradientChange={actions.setGradient}
      onApplyGradientPreset={actions.applyGradientPreset}
      onUploadImage={actions.uploadImage}
      onRemoveImage={actions.removeUploadedImage}
      onImageOverlayChange={actions.setImageOverlayOpacity}
    />
  );

  const actionBar = (
    <GenerateActionBar
      exportFormat={state.exportFormat}
      actionState={actionState}
      isGenerating={isGenerating}
      generatedOutput={generatedOutput}
      errorMessage={errorMessage}
      onFormatChange={actions.setExportFormat}
      onPrimaryAction={actions.handlePrimaryAction}
    />
  );

  return (
    <div className="flex h-dvh w-screen flex-col overflow-hidden bg-[var(--canvas-stage)] text-[var(--foreground)] lg:flex-row">
      {/* Desktop Left Sidebar Tool Panel */}
      <aside className="hidden lg:flex lg:w-[376px] xl:w-[396px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {quoteSection}
          <div className="border-t border-[var(--border)]" />
          {typographySection}
          <div className="border-t border-[var(--border)]" />
          {backgroundSection}
        </div>

        <div className="shrink-0 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4">
          {actionBar}
        </div>
      </aside>

      {/* Center Live Preview */}
      <PreviewStage
        state={state}
        layout={layout}
        font={activeFont}
        textColor={resolvedTextColor}
        onDeviceModeChange={actions.setDeviceMode}
      />

      {/* Tablet & Mobile Bottom Sheet + Bottom Navigation */}
      <div className="lg:hidden shrink-0 border-t border-[var(--border)] bg-[var(--surface)]">
        {mobileOpenTab && (
          <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 pb-4 pt-3 max-h-[52dvh] overflow-y-auto">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                {MOBILE_TABS.find((t) => t.id === mobileOpenTab)?.label}
              </span>
              <button
                type="button"
                aria-label="Close panel"
                onClick={() => setMobileOpenTab(null)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {mobileOpenTab === "quote" && quoteSection}
            {mobileOpenTab === "style" && typographySection}
            {mobileOpenTab === "background" && backgroundSection}
          </div>
        )}

        <div className="px-4 pt-2.5 pb-2 border-b border-[var(--border)]">
          {actionBar}
        </div>

        <nav
          aria-label="Quote editor tools"
          className="grid grid-cols-3 gap-1 px-2 py-1.5"
        >
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = mobileOpenTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-expanded={active}
                onClick={() =>
                  setMobileOpenTab((current) =>
                    current === tab.id ? null : tab.id
                  )
                }
                className={[
                  "flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--surface-muted)] text-[var(--foreground)]"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
