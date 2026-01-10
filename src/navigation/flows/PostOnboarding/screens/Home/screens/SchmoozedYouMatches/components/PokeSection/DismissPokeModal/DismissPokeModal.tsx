import { Pressable, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import { ConfirmationModal } from '@navigation/flows/Onboarding/components';
import { convertBase100ToHex } from '@utils';

const DismissPokeModal = ({
  onPressYes,
  onPressNo,
  onDismiss,
}: {
  onPressYes: () => void;
  onPressNo: () => void;
  onDismiss: () => void;
}) => {
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.common.black + convertBase100ToHex(70),
      }}
      onPress={onDismiss}
    >
      <View
        style={{
          backgroundColor: colors.common.white,
          padding: dimensions[5],
          gap: dimensions[3],
          borderRadius: borderRadii.lg,
          alignContent: 'center',
          marginHorizontal: dimensions[8],
          alignItems: 'center',
        }}
      >
        <ConfirmationModal
          highlightWords={[]}
          subtitle="It will be removed from your poke queue permanently"
          title="Dismiss this profile?"
          onCancel={onPressNo}
          onConfirm={onPressYes}
        />
      </View>
    </Pressable>
  );
};

export default DismissPokeModal;
