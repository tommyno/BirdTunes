import React, { createContext, useContext, useMemo, useState } from "react";

import { BirdModalData } from "types/birdModal";
import { BirdModal } from "components/BirdModal";

type ModalContextType = {
  openBirdModal: (bird: BirdModalData) => void;
};

const ModalContext = createContext<ModalContextType | undefined>(undefined);

type Props = {
  children: React.ReactNode;
};

export const ModalProvider: React.FC<Props> = ({ children }) => {
  const [bird, setBird] = useState<BirdModalData | null>(null);

  // Stable, so opening or closing the modal doesn't re-render every bird card
  const value = useMemo(() => ({ openBirdModal: setBird }), []);

  const handleClose = () => setBird(null);

  return (
    <ModalContext.Provider value={value}>
      {children}
      {bird && <BirdModal data={bird} onClose={handleClose} />}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
};
