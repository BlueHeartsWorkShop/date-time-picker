import * as React from "react";

export type DateTimePickerMode = "popover" | "dialog" | "auto";

export const DEFAULT_DESKTOP_MEDIA_QUERY = "(pointer: fine) and (min-width: 640px)";

export function useResolvedOverlayMode(
  mode: DateTimePickerMode,
  desktopModeMediaQuery = DEFAULT_DESKTOP_MEDIA_QUERY,
  open = false
): "popover" | "dialog" {
  const [mobile, setMobile] = React.useState(false);
  const [mediaResolved, setMediaResolved] = React.useState(false);

  React.useEffect(() => {
    if (mode !== "auto" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(desktopModeMediaQuery);
    const update = () => {
      setMobile(!mq.matches);
      setMediaResolved(true);
    };
    update();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
  }, [mode, desktopModeMediaQuery]);

  const preferredMode = mode === "auto" ? (mobile ? "dialog" : "popover") : mode;
  const [activeMode, setActiveMode] = React.useState<typeof preferredMode | null>(null);
  if (open && activeMode === null && mediaResolved) setActiveMode(preferredMode);
  if (!open && activeMode !== null) setActiveMode(null);

  return open && mode === "auto" ? (activeMode ?? preferredMode) : preferredMode;
}

export function useOnPickerClose(open: boolean, onClose?: () => void) {
  const wasOpen = React.useRef(open);
  React.useEffect(() => {
    const closed = wasOpen.current && !open;
    wasOpen.current = open;
    if (closed) onClose?.();
  }, [open, onClose]);
}
