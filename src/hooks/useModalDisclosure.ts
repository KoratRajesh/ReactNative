import { useState } from 'react';

const useModalDisclosure = () => {
  const [modalState, setModalState] = useState({
    initialIndex: 0,
    isOpen: false,
  });

  const openModal = (index = 0) =>
    setModalState({
      initialIndex: index,
      isOpen: true,
    });
  const closeModal = () =>
    setModalState((prevState) => ({ ...prevState, isOpen: false }));

  const setIndex = (index = 0) => {
    setModalState((prev) => ({ ...prev, initialIndex: index }));
  };
  return {
    openModal,
    closeModal,
    isModalOpen: modalState.isOpen,
    initialVisibleIndex: modalState.initialIndex,
    setIndex,
  };
};

export default useModalDisclosure;
