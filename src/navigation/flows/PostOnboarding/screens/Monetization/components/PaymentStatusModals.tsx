import { Modal } from 'react-native';
import {
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
  TermsOfUseModal,
} from '../screens/Pricing/components';
import { PurchasableGroupTypes } from '@types';
import { SelectedPlan } from '../types';

interface Props {
  isPendingModalVisible: boolean;
  setIsPendingModalVisible: (visible: boolean) => void;
  isSuccessModalVisible: boolean;
  setIsSuccessModalVisible: (visible: boolean) => void;
  isErrorModalVisible: boolean;
  setIsErrorModalVisible: (visible: boolean) => void;
  isTermsOfUseVisible?: boolean;
  setIsTermsOfUseVisible?: (visible: boolean) => void;
  selectedPlanGroupType: PurchasableGroupTypes | '';
  onPressSuccessButton: () => void;
  // For TermsOfUseModal
  currentPlan?: SelectedPlan;
  buttonLabel?: string;
  hasInitiatedPurchase?: boolean;
  premiumInfoText?: string;
  premiumPurchaseTitle?: string;
}

export const PaymentStatusModals = ({
  isPendingModalVisible,
  setIsPendingModalVisible,
  isSuccessModalVisible,
  isErrorModalVisible,
  setIsErrorModalVisible,
  isTermsOfUseVisible,
  setIsTermsOfUseVisible,
  selectedPlanGroupType,
  onPressSuccessButton,
  currentPlan,
  buttonLabel,
  hasInitiatedPurchase = true,
  premiumInfoText,
  premiumPurchaseTitle,
}: Props) => {
  return (
    <>
      <PaymentPendingModal
        isModalVisible={isPendingModalVisible}
        onClose={() => setIsPendingModalVisible(false)}
      />

      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isErrorModalVisible ? hasInitiatedPurchase : false}
      >
        <PaymentFailedModal
          groupType={selectedPlanGroupType as PurchasableGroupTypes}
          onClose={() => setIsErrorModalVisible(false)}
        />
      </Modal>

      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isSuccessModalVisible ? hasInitiatedPurchase : false}
      >
        <PaymentSuccessWithInfoModal
          groupType={selectedPlanGroupType}
          premiumInfoText={premiumInfoText}
          title={premiumPurchaseTitle}
          onPressFooterButton={onPressSuccessButton}
        />
      </Modal>

      {!!setIsTermsOfUseVisible && currentPlan && buttonLabel ? (
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={!!isTermsOfUseVisible}
        >
          <TermsOfUseModal
            buttonLabel={buttonLabel}
            currentPlan={currentPlan}
            onClose={() => setIsTermsOfUseVisible(false)}
          />
        </Modal>
      ) : null}
    </>
  );
};
