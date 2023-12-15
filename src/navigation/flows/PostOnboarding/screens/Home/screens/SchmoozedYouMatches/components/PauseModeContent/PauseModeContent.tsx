import { BaseButton, LoadingModal, Show, StyledText } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { convertBase100ToHex } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, Modal, Pressable, View } from 'react-native';

const PauseModeContent = () => {
  const { mutateAsync, isLoading } = useUserDetailsMutation();
  const { data: isPauseEnabled } = useUserDetailsQuery({
    select: (data) => data.pauseStatus,
  });
  return (
    <Show fallback={null} when={isPauseEnabled ?? false}>
      <Pressable
        style={{
          flex: 1,
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'absolute',
          top: 100,
        }}
      >
        <LinearGradient
          colors={['#C8E5F9', '#B7DEF7' + convertBase100ToHex(86), '#A4D5F5']}
          style={{
            height: Dimensions.get('screen').height - 200,
            width: Dimensions.get('screen').width,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
            alignContent: 'center',
          }}
        >
          <View
            style={{
              gap: 20,
            }}
          >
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
                }}
              />
            </View>
          </View>
        </LinearGradient>
        <Modal transparent animationType="fade" visible={isLoading}>
          <LoadingModal />
        </Modal>
      </Pressable>
    </Show>
  );
};

export default PauseModeContent;
