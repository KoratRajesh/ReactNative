import { BaseButton, PrimaryButton, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import { ConfirmationModal } from '@navigation/flows/Onboarding/components';
import { convertBase100ToHex } from '@utils';
import { useCallback } from 'react';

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
      {/* <View
        style={{
          position: 'absolute',
          alignSelf: 'center',
          backgroundColor: colors.common.white,

          alignItems: 'center',
          padding: dimensions[5],
          gap: dimensions[3],
          borderRadius: borderRadii.lg,
          alignContent: 'center',
          marginHorizontal: dimensions[8],
        }}
      >
        <StyledText variant="h3">Dismiss this profile?</StyledText>
        <StyledText
          style={{ textAlign: 'center', color: colors.typography.onyx }}
          variant="b2-m"
        >
          It will be removed from your poke queue permanently
        </StyledText>
        <View style={{ flexDirection: 'row', gap: dimensions[2] }}>
          <BaseButton label="No" variant="outline" onPress={() => {}} />
          <BaseButton label="Yes" variant="outline" onPress={() => {}} />
        </View>
      </View> */}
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
          onCancel={() => {}}
          onConfirm={() => {}}
        />
      </View>
    </Pressable>
  );
};

export default DismissPokeModal;
