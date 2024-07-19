import { Pressable, StyleSheet, View } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  ChatIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useAIBotFeatureQuery, useAICreateChatroomMutation } from '@hooks';

import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';

const PersonaSelectionScreen = ({ navigation }: Props) => {
  const { data } = useAIBotFeatureQuery({});

  const { mutateAsync } = useAICreateChatroomMutation({});
  const navigateBack = () => {
    navigation.goBack();
  };

  const onPressOption = async (option: string) => {
    AnalyticsManager.logEvent({
      eventName: 'Select Persona',
      eventType: EventEnum.AIChatScreen,
      properties: { persona: option },
    });
    if (data?.chatroomDetails.chatroomMeta[option]) {
      navigation.replace('AIChatScreen', {
        chatroomId: data.chatroomDetails.chatroomMeta[option].chatroomId,
      });
    } else {
      await mutateAsync({});
      navigation.replace('AIChatScreen', {
        chatroomId: data?.chatroomDetails.chatroomMeta[option].chatroomId,
      });
    }
  };
  return (
    <ScreenFrame>
      <FastImage
        resizeMode="cover"
        source={require('@images/ai-bot-screen/ai-chat-bg.webp')}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.botIconWrapper}>
        <FastImage
          source={require('@images/ai-bot-screen/ai-bot-icon.webp')}
          style={styles.botIcon}
        >
          <View style={styles.beta}>
            <StyledText variant="c1-m">BETA</StyledText>
          </View>
        </FastImage>
        <StyledText style={styles.personaSetter} variant="h3">
          Set the personality of Schmooze AI
        </StyledText>

        <Pressable
          style={styles.aiOptionWrapper}
          onPress={() => onPressOption('roast')}
        >
          <View style={styles.logoWrapper}>
            <FastImage
              style={styles.optionLogo}
              source={{
                uri: data?.chatroomDetails.chatroomMeta['roast']?.image,
              }}
            />
          </View>
          <View style={styles.textWrapper}>
            <StyledText
              style={{ color: colors.typography.vampireBlack }}
              variant="h4"
            >
              Roast AI
            </StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="c1-m"
            >
              The AI behaves like a standup comedian designed to roast you
            </StyledText>
          </View>
          <ChatIcon />
        </Pressable>
        <Pressable
          style={styles.aiOptionWrapper}
          onPress={() => onPressOption('rant')}
        >
          <View style={styles.logoWrapper}>
            <FastImage
              style={styles.optionLogo}
              source={{
                uri: data?.chatroomDetails.chatroomMeta['rant']?.image,
              }}
            />
          </View>
          <View style={styles.textWrapper}>
            <StyledText
              style={{ color: colors.typography.vampireBlack }}
              variant="h4"
            >
              Rant AI
            </StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="c1-m"
            >
              Rant your heart-out, get support and advice with our empathetic
              therapist
            </StyledText>
          </View>
          <ChatIcon />
        </Pressable>
      </View>
      <View style={styles.backBtn}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          size="md"
          onPress={navigateBack}
        />
      </View>
    </ScreenFrame>
  );
};

export default PersonaSelectionScreen;
