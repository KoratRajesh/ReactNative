import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { BaseButton, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';

const DeleteConnectedAccModal = ({
  source,
  userLoginMethod,
  onPressContinue,
  selectedPtofile,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage source={source} style={styles.image} />
      <View style={{ gap: dimensions[3], marginBottom: dimensions[3] }}>
        <Show
          when={selectedPtofile !== -1}
          fallback={
            <StyledText style={styles.centerText} variant="h3">
              You are creating a new account with{' '}
              <StyledText
                style={{ color: colors.primary.blueShadesBlue_4 }}
                variant="h3"
              >
                {userLoginMethod}
              </StyledText>
            </StyledText>
          }
        >
          <StyledText style={styles.centerText} variant="h3">
            You&apos;ve selected to login with{' '}
            <StyledText
              style={{ color: colors.primary.blueShadesBlue_4 }}
              variant="h3"
            >
              {userLoginMethod}
            </StyledText>
          </StyledText>
        </Show>
        <StyledText
          style={[styles.centerText, { color: colors.typography.onyx }]}
          variant="b2-m"
        >
          All other accounts and purchases will be deleted.
        </StyledText>
      </View>
      <BaseButton label="Continue" onPress={onPressContinue} />
    </View>
  );
};

export default DeleteConnectedAccModal;
