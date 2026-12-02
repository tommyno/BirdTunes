import { useEffect } from "react";

// Stops the page behind a modal from scrolling while the modal is mounted
export const useBodyFreeze = () => {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);
};
