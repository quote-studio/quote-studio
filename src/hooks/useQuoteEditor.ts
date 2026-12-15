"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FONT_SIZE_BOUNDS } from "@/config/canvas";
import { getQuoteFont } from "@/config/fonts";
import { GRADIENT_PRESETS, SOLID_COLOR_PRESETS } from "@/config/palettes";
import { resolveAutoTextColor } from "@/lib/colorUtils";
import { generateQuoteOutput, triggerFileDownload } from "@/lib/exportQuote";
import { readUploadedImageFile } from "@/lib/imageUtils";
import { computeQuoteLayout } from "@/lib/textLayout";
import type {
  ActionState,
  BackgroundMode,
  DeviceMode,
  ExportFormat,
  GeneratedOutput,
  GradientConfig,
  GradientPreset,
  QuoteEditorState,
  QuoteFontId,
  TextAlign,
  TextColorMode,
  TextSizeMode,
} from "@/types/quote";

const INITIAL_GRADIENT = GRADIENT_PRESETS[0];

const INITIAL_STATE: QuoteEditorState = {
  quoteText: "Simplicity is about subtracting the obvious and adding the meaningful.",
  authorText: "John Maeda",
  fontId: "playfair",
  textSizeMode: "auto",
  customFontSize: FONT_SIZE_BOUNDS.defaultCustom,
  textColorMode: "auto",
  customTextColor: "#FFFFFF",
  textAlign: "center",
  deviceMode: "desktop",
  backgroundMode: "gradient",
  solidColor: SOLID_COLOR_PRESETS[0].hex,
  gradient: {
    startColor: INITIAL_GRADIENT.startColor,
    endColor: INITIAL_GRADIENT.endColor,
    style: INITIAL_GRADIENT.style,
  },
  uploadedImage: null,
  imageOverlayOpacity: 0,
  exportFormat: "png",
};

export function useQuoteEditor() {
  const [state, setState] = useState<QuoteEditorState>(INITIAL_STATE);
  const [actionState, setActionState] = useState<ActionState>("generate");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState<GeneratedOutput | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fontMetricsTick, setFontMetricsTick] = useState(0);

  const activeBlobUrlRef = useRef<string | null>(null);
  const hasManualDeviceChoiceRef = useRef(false);

  const revokeGeneratedUrl = useCallback(() => {
    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const readyPromise =
      typeof document !== "undefined" && "fonts" in document
        ? document.fonts.ready
        : Promise.resolve();

    readyPromise.then(() => {
      if (!cancelled) {
        setFontMetricsTick((n) => n + 1);
      }
    });
    return () => {
      cancelled = true;
      revokeGeneratedUrl();
    };
  }, [revokeGeneratedUrl]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(max-width: 1023px)");

    const syncViewportDeviceMode = (isSmallScreen: boolean) => {
      if (hasManualDeviceChoiceRef.current) return;
      setState((prev) => {
        if (prev.uploadedImage !== null) return prev;
        const targetMode: DeviceMode = isSmallScreen ? "mobile" : "desktop";
        return prev.deviceMode === targetMode
          ? prev
          : { ...prev, deviceMode: targetMode };
      });
    };

    const rafId = window.requestAnimationFrame(() => {
      syncViewportDeviceMode(mediaQuery.matches);
    });

    const handleChange = (event: MediaQueryListEvent) => {
      syncViewportDeviceMode(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const updateState = useCallback(
    (updater: (prev: QuoteEditorState) => QuoteEditorState) => {
      revokeGeneratedUrl();
      setGeneratedOutput(null);
      setActionState("generate");
      setErrorMessage(null);
      setState(updater);
    },
    [revokeGeneratedUrl]
  );

  const activeFont = useMemo(() => getQuoteFont(state.fontId), [state.fontId]);

  const resolvedTextColor = useMemo(() => {
    if (state.textColorMode === "custom") {
      return state.customTextColor;
    }
    return resolveAutoTextColor({
      backgroundMode: state.backgroundMode,
      solidColor: state.solidColor,
      gradient: state.gradient,
      uploadedImage: state.uploadedImage,
      imageOverlayOpacity: state.imageOverlayOpacity,
    });
  }, [
    state.textColorMode,
    state.customTextColor,
    state.backgroundMode,
    state.solidColor,
    state.gradient,
    state.uploadedImage,
    state.imageOverlayOpacity,
  ]);

  const layout = useMemo(() => {
    return computeQuoteLayout({
      quoteText: state.quoteText,
      authorText: state.authorText,
      deviceMode: state.deviceMode,
      font: activeFont,
      textSizeMode: state.textSizeMode,
      customFontSize: state.customFontSize,
      textAlign: state.textAlign,
      useCanvasMeasurement: fontMetricsTick > 0,
    });
  }, [
    fontMetricsTick,
    state.quoteText,
    state.authorText,
    state.deviceMode,
    activeFont,
    state.textSizeMode,
    state.customFontSize,
    state.textAlign,
  ]);

  const setQuoteText = useCallback(
    (quoteText: string) => updateState((prev) => ({ ...prev, quoteText })),
    [updateState]
  );

  const setAuthorText = useCallback(
    (authorText: string) => updateState((prev) => ({ ...prev, authorText })),
    [updateState]
  );

  const setFontId = useCallback(
    (fontId: QuoteFontId) => {
      updateState((prev) => ({ ...prev, fontId }));
      if (typeof document !== "undefined" && "fonts" in document) {
        document.fonts.ready.then(() => setFontMetricsTick((n) => n + 1));
      }
    },
    [updateState]
  );

  const setTextSizeMode = useCallback(
    (textSizeMode: TextSizeMode) =>
      updateState((prev) => ({ ...prev, textSizeMode })),
    [updateState]
  );

  const setCustomFontSize = useCallback(
    (customFontSize: number) =>
      updateState((prev) => ({
        ...prev,
        textSizeMode: "custom",
        customFontSize,
      })),
    [updateState]
  );

  const setTextColorMode = useCallback(
    (textColorMode: TextColorMode) =>
      updateState((prev) => ({ ...prev, textColorMode })),
    [updateState]
  );

  const setCustomTextColor = useCallback(
    (customTextColor: string) =>
      updateState((prev) => ({
        ...prev,
        textColorMode: "custom",
        customTextColor,
      })),
    [updateState]
  );

  const setTextAlign = useCallback(
    (textAlign: TextAlign) => updateState((prev) => ({ ...prev, textAlign })),
    [updateState]
  );

  const setDeviceMode = useCallback(
    (deviceMode: DeviceMode) => {
      hasManualDeviceChoiceRef.current = true;
      updateState((prev) => ({ ...prev, deviceMode }));
    },
    [updateState]
  );

  const setBackgroundMode = useCallback(
    (backgroundMode: BackgroundMode) =>
      updateState((prev) => ({ ...prev, backgroundMode })),
    [updateState]
  );

  const setSolidColor = useCallback(
    (solidColor: string) =>
      updateState((prev) => ({
        ...prev,
        backgroundMode: "solid",
        solidColor,
      })),
    [updateState]
  );

  const setGradient = useCallback(
    (patch: Partial<GradientConfig>) =>
      updateState((prev) => ({
        ...prev,
        backgroundMode: "gradient",
        gradient: { ...prev.gradient, ...patch },
      })),
    [updateState]
  );

  const applyGradientPreset = useCallback(
    (preset: GradientPreset) =>
      updateState((prev) => ({
        ...prev,
        backgroundMode: "gradient",
        gradient: {
          startColor: preset.startColor,
          endColor: preset.endColor,
          style: preset.style,
        },
      })),
    [updateState]
  );

  const uploadImage = useCallback(
    async (file: File) => {
      try {
        setErrorMessage(null);
        const loaded = await readUploadedImageFile(file);
        updateState((prev) => ({
          ...prev,
          backgroundMode: "image",
          uploadedImage: loaded,
          deviceMode: loaded.detectedOrientation,
        }));
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to load image."
        );
      }
    },
    [updateState]
  );

  const removeUploadedImage = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      uploadedImage: null,
      backgroundMode: prev.backgroundMode === "image" ? "gradient" : prev.backgroundMode,
      imageOverlayOpacity: 0,
    }));
  }, [updateState]);

  const setImageOverlayOpacity = useCallback(
    (imageOverlayOpacity: number) =>
      updateState((prev) => ({ ...prev, imageOverlayOpacity })),
    [updateState]
  );

  const setExportFormat = useCallback(
    (exportFormat: ExportFormat) =>
      updateState((prev) => ({ ...prev, exportFormat })),
    [updateState]
  );

  const handlePrimaryAction = useCallback(async () => {
    if (actionState === "download" && generatedOutput) {
      triggerFileDownload(generatedOutput.blobUrl, generatedOutput.fileName);
      return;
    }

    try {
      setIsGenerating(true);
      setErrorMessage(null);
      revokeGeneratedUrl();

      const output = await generateQuoteOutput({
        state,
        layout,
        font: activeFont,
        textColor: resolvedTextColor,
      });

      activeBlobUrlRef.current = output.blobUrl;
      setGeneratedOutput(output);
      setActionState("download");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not generate quote image."
      );
      setActionState("generate");
    } finally {
      setIsGenerating(false);
    }
  }, [
    actionState,
    generatedOutput,
    revokeGeneratedUrl,
    state,
    layout,
    activeFont,
    resolvedTextColor,
  ]);

  return {
    state,
    activeFont,
    resolvedTextColor,
    layout,
    actionState,
    isGenerating,
    generatedOutput,
    errorMessage,
    actions: {
      setQuoteText,
      setAuthorText,
      setFontId,
      setTextSizeMode,
      setCustomFontSize,
      setTextColorMode,
      setCustomTextColor,
      setTextAlign,
      setDeviceMode,
      setBackgroundMode,
      setSolidColor,
      setGradient,
      applyGradientPreset,
      uploadImage,
      removeUploadedImage,
      setImageOverlayOpacity,
      setExportFormat,
      handlePrimaryAction,
    },
  };
}
