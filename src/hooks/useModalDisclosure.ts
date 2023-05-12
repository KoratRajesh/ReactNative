import { useState } from 'react';

const useModalDisclosure = () => {
  const [isOpen, setIsOpen] = useState(false);
  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return {
    openModal,
    closeModal,
    isModalOpen: isOpen,
  };
};

export default useModalDisclosure;
