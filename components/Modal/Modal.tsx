import React, { useEffect, useRef, useState } from "react";

import { useTranslation } from "hooks/useTranslation";
import { useBodyFreeze } from "hooks/useBodyFreeze";
import { classNames } from "utils/classNames";
import { Icon } from "components/Icon";
import styles from "./Modal.module.scss";

// labelledBy is the id of the heading that names the dialog
type Props = {
  labelledBy: string;
  onClose: () => void;
  children: React.ReactNode;
};

const FOCUSABLE_SELECTOR =
  'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])';

// Only mounted while open: closing unmounts it
export const Modal: React.FC<Props> = ({ labelledBy, onClose, children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();

  useBodyFreeze();

  // Starts hidden for one frame, so the fade-in has something to fade from
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsVisible(true);
  }, []);

  // Give focus back to whatever opened the dialog once it closes
  useEffect(() => {
    const previouslyFocused = document.activeElement;

    return () => {
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  // Move focus into the dialog, so keyboard and screen reader users land in
  // it. Waits until it's visible, since a hidden element can't take focus
  useEffect(() => {
    if (!isVisible) return;
    closeButtonRef.current?.focus({ preventScroll: true });
  }, [isVisible]);

  // Escape closes, Tab and Shift+Tab stay inside the dialog
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements =
        modalRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (!focusableElements || focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        lastElement.focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        firstElement.focus();
        event.preventDefault();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const overlayClass = classNames(
    styles.overlay,
    isVisible && styles.modalVisible
  );

  return (
    <div
      className={overlayClass}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div className={styles.wrap} ref={modalRef} tabIndex={-1}>
        <button
          ref={closeButtonRef}
          className={styles.closeButton}
          onClick={onClose}
          aria-label={t("closeWindow")}
          title={t("closeWindow")}
        >
          <Icon name="close" />
        </button>

        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
};
