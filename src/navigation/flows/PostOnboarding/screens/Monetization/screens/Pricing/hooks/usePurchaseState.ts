import { useCallback, useState } from 'react';

interface UsePurchaseStateProps {
  onSuccessCallback?: () => void;
}

export const usePurchaseState = ({
  onSuccessCallback,
}: UsePurchaseStateProps) => {
  const [loading, setLoading] = useState(false);
  const [pendingModalVisible, setPendingModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);

  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const openSuccessModal = useCallback(() => setSuccessModalVisible(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisible(false),
    []
  );

  const openPendingModal = useCallback(() => setPendingModalVisible(true), []);
  const closePendingModal = useCallback(
    () => setPendingModalVisible(false),
    []
  );

  const openErrorModal = useCallback(() => setErrorModalVisible(true), []);
  const closeErrorModal = useCallback(() => setErrorModalVisible(false), []);

  const onSuccess = useCallback(() => {
    stopLoading();
    onSuccessCallback?.();
    openSuccessModal();
  }, [onSuccessCallback, openSuccessModal, stopLoading]);

  return {
    loading,
    startLoading,
    stopLoading,
    pendingModalVisible,
    setPendingModalVisible,
    successModalVisible,
    setSuccessModalVisible,
    errorModalVisible,
    setErrorModalVisible,
    openSuccessModal,
    closeSuccessModal,
    openPendingModal,
    closePendingModal,
    openErrorModal,
    closeErrorModal,
    onSuccess,
  };
};
