import { Modal, Pressable, View } from 'react-native';

import { BaseButton, LoadingModal, Show, StyledText } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { convertBase100ToHex } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import Toast from 'react-native-toast-message';
import styles from './styles';
import { colors } from '@foundation';

const PauseModeContent = () => {
  const { mutateAsync, isLoading } = useUserDetailsMutation();
  const { data: isPauseEnabled } = useUserDetailsQuery({
    select: (data) => data.pauseStatus,
  });
  return (
    <Show fallback={null} when={isPauseEnabled ?? false}>
      <>
        <View style={styles.container} />
        <Pressable style={styles.wrapper}>
          <LinearGradient
            style={styles.gradientWrapper}
            colors={[
              colors.background.arcticBlue,
              colors.background.arcticBlue + convertBase100ToHex(86),
              colors.background.arcticBlue,
            ]}
          >
            <View
              style={{
                gap: 20,
              }}
            >
              <View style={styles.iconWrapper}>
                <FastImage
                  source={require('@images/common/pause-icon.webp')}
                  style={{
                    flex: 1,
                  }}
                />
              </View>
              <StyledText
                variant="h3"
                style={{
                  textAlign: 'center',
                }}
              >
                {`You've paused your account`}
              </StyledText>
              <StyledText
                variant="b2-m"
                style={{
                  textAlign: 'center',
                }}
              >
                Your profile will be hidden till you unpause your account.
              </StyledText>
              <View
                style={{
                  alignSelf: 'center',
                }}
              >
                <BaseButton
                  label="Unpause Account"
                  size="sm"
                  onPress={() => {
                    mutateAsync({
                      pauseStatus: false,
                    });
                    Toast.show({
                      type: 'successToast',
                      text1: `Unpaused your account`,
                    });
                  }}
                />
              </View>
            </View>
          </LinearGradient>
          <Modal
            statusBarTranslucent
            transparent
            animationType="fade"
            visible={isLoading}
          >
            <LoadingModal />
          </Modal>
        </Pressable>
      </>
    </Show>
  );
};

export default PauseModeContent;
