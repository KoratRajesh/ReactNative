import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { BaseButton, DeleteIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

const DeleteConnectedAccModal = ({
  photoUrl,
  userLoginMethod,
  onPressContinue,
  selectedPtofile,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.accountDetailsWrapper}>
        <FastImage source={{ uri: photoUrl }} style={styles.image} />
        <View style={styles.topTextWrapper}>
          <StyledText variant="b2-m">
            {selectedPtofile === -1
              ? 'Create a new account'
              : 'You’ve selected this account'}
          </StyledText>
          <StyledText style={{ color: colors.typography.onyx }} variant="c1-m">
            Login with{' '}
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="c1-m"
            >
              {userLoginMethod}
            </StyledText>
          </StyledText>
        </View>
      </View>
      <View style={{ gap: dimensions[3] }}>
        <StyledText style={styles.centerText} variant="h3">
          All other accounts will be deleted
        </StyledText>
        <StyledText
          style={[styles.centerText, { color: colors.typography.onyx }]}
          variant="c1-m"
        >
          Active purchases in these accounts will also be deleted & cannot be
          transferred to other accounts.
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
