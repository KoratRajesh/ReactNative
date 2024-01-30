import {
  ScreenFrame,
  TopNavIconButton,
  CrossIcon,
  OutlinedText,
  StyledText,
  DashedLine,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useAuth } from '@hooks';
import { ContactsManager } from '@managers';
import { Logger } from '@utils';
import { useEffect, useState } from 'react';

import { View, Modal, Pressable, AppState } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InvitePreviewModal } from './components';
import styles from './styles';

const InviteInstructions = () => {
  const { top } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);
  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);

  const [isContactsEnabled, setIsContactsEnabled] = useState(false);
  const [isContactPrompted, setIsContactPrompted] = useState(false);

  const onPressHow = () => {
    setIsPreviewModalVisible(true);
  };

  console.log(isContactPrompted, isContactsEnabled);

  useEffect(() => {
    ContactsManager.getPermissionStatus().then((status) => {
      if (status === 'NOT_PROMPTED') {
        setIsContactPrompted(false);
      } else {
        setIsContactPrompted(true);
      }
    });
    const updateContactsPreference = async () => {
      try {
        const status = await ContactsManager.getPermissionStatus();
        setIsContactsEnabled(status === 'GRANTED');
      } catch (error) {
        Logger.error({ error });
      }
    };

    updateContactsPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateContactsPreference();
      }
    });

    return subscription.remove;
  }, [authToken]);

  return (
    <ScreenFrame>
      <View
        style={[
          styles.wrapper,
          {
            paddingTop: Math.max(top, 48),
          },
        ]}
      >
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
          />
          <OutlinedText>Invite your crush</OutlinedText>
        </View>
        <PaddedWrapper>
          <View
            style={{
              borderRadius: 20,
              backgroundColor: colors.blueL5,
              padding: 16,
              marginTop: 20,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                marginVertical: 12,
                alignItems: 'center',
                gap: 8,
              }}
            >
              <FastImage
                source={require('@images/invite-crush/how-it-works.webp')}
                style={{
                  height: 20,
                  width: 20,
                }}
              />
              <StyledText>How it works</StyledText>
            </View>
            <InstructionTile
              image={require('@images/invite-crush/send-message-crush.webp')}
              title={`Send an anonymous invite through Schmooze`}
            />
            <DottedLine />
            <InstructionTile
              image={require('@images/invite-crush/crush-joins.webp')}
              title={`Crush accepts and joins schmooze`}
            />
            <DottedLine />
            <InstructionTile
              image={require('@images/invite-crush/meme-compatible.webp')}
              title={`You are compatible based on meme swipes`}
            />
            <DottedLine />
            <InstructionTile
              image={require('@images/invite-crush/schmooze-crush.webp')}
              title={`You can schmooze your crush`}
            />
          </View>
        </PaddedWrapper>
        <View
          style={{
            width: '100%',
            flex: 1,
            backgroundColor: colors.white,
            marginTop: 24,
            padding: 20,
          }}
        >
          <StyledText>💌 Add details to send the invite</StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.onyx,
            }}
          >
            Message is sent through our official WhatsApp account, without
            mentioning your details
          </StyledText>
          <Pressable onPress={onPressHow}>
            <StyledText>How is the invite sent</StyledText>
          </Pressable>
        </View>
      </View>
      <Modal transparent animationType="fade" visible={isPreviewModalVisible}>
        <InvitePreviewModal onPress={() => setIsPreviewModalVisible(false)} />
      </Modal>
    </ScreenFrame>
  );
};

const InstructionTile = ({ title, image }) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 12,
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <FastImage
        resizeMode="contain"
        source={image}
        style={{
          width: 32,
          height: 32,
        }}
      />
      <StyledText
        variant="b2-m"
        style={{
          flex: 1,
          color: colors.onyxBlue,
        }}
      >
        {title}
      </StyledText>
    </View>
  );
};

const DottedLine = () => {
  return (
    <View
      style={{
        height: 20,

        width: 32,
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <DashedLine
        axis="vertical"
        dashColor={colors.dividerColor}
        dashGap={2}
        dashLength={5}
        dashStyle={{
          borderRadius: 1.2,
        }}
        style={{
          flex: 1,
        }}
      />
    </View>
  );
};

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};

export default InviteInstructions;
