type IosNavigator = Navigator & { standalone?: boolean };

// True when the site runs as an app opened from the home screen, not in a
// browser tab. Older iOS versions only report it through navigator.standalone
export const isStandaloneApp = () => {
  if (typeof window === "undefined") return false;

  const isIosStandalone = (navigator as IosNavigator).standalone === true;
  return (
    isIosStandalone || window.matchMedia("(display-mode: standalone)").matches
  );
};
