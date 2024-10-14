import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { BaseButton, DeleteIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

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
            <StyledText
              style={[styles.centerText, { color: colors.typography.onyx }]}
              variant="h3"
            >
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
          <StyledText
            style={[styles.centerText, { color: colors.typography.onyx }]}
            variant="h3"
          >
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
      <BaseButton
        label="Delete & Continue"
        icon={
          <DeleteIcon
            color={colors.common.white}
            fillColor={colors.common.transparent}
          />
        }
        onPress={onPressContinue}
      />
    </View>
  );
};

export default DeleteConnectedAccModal;
