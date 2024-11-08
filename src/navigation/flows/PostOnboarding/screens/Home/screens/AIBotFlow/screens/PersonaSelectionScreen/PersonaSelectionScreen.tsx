import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  ChatIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { useAIBotFeatureQuery, useAICreateChatroomMutation } from '@hooks';
import { useEffect, useState } from 'react';

import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useQueryClient } from '@providers';

const PersonaSelectionScreen = ({ navigation }: Props) => {
  const { data } = useAIBotFeatureQuery({});
  const [isRoastUnread, setIsRoastUnread] = useState(false);
  const [isRantUnread, setIsRantUnread] = useState(false);
  const { mutateAsync } = useAICreateChatroomMutation({});
  const client = useQueryClient();
  const userId = client.getQueryData<UserProfile>(
    QueryKeyGenerator.SelfUser()
  )?.userId;
  const navigateBack = () => {
    navigation.goBack();
  };

  useEffect(() => {
    const query = firestore()
      .collection('ai-chatrooms')
      .where('user_ids', 'array-contains', userId);

    const unsubscribe = query.onSnapshot((snapshot) => {
      let roastUnread = false;
      let rantUnread = false;
      snapshot.docChanges().forEach(async (changedSnapshot) => {
        const chatroom = changedSnapshot.doc.data();
        if (chatroom) {
          const lastMessageDetails = chatroom.last_message_details;
          const users = chatroom.users;
          const user = users?.find((user) => user.user_id === userId);
          const lastReadTime = user?.last_read_time ?? 0;

          if (
            !!lastMessageDetails &&
            lastMessageDetails.created_at > lastReadTime &&
            lastMessageDetails.sender_id !== userId
          ) {
            if (chatroom.bot_type === 'roast') {
              roastUnread = true;
            } else if (chatroom.bot_type === 'rant') {
              rantUnread = false;
            }
          }
        }
      });
      setIsRantUnread(rantUnread);
      setIsRoastUnread(roastUnread);
    });
    return () => {
      unsubscribe();
    };
  }, [userId]);

  const onPressOption = async (option: string) => {
    AnalyticsManager.logEvent({
      eventName: 'Select Persona',
      eventType: EventEnum.AIChatScreen,
      properties: { persona: option },
    });
    if (data?.chatroomDetails.chatroomMeta[option]) {
      navigation.navigate('AIChatScreen', {
        chatroomId: data.chatroomDetails.chatroomMeta[option].chatroomId,
      });
    } else {
      await mutateAsync({});
      navigation.navigate('AIChatScreen', {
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
          <View>
            <ChatIcon />
            {
              <Show when={isRoastUnread}>
                <View
                  style={{
                    position: 'absolute',
                    backgroundColor: colors.semantics.cinnamonRed,
                    borderColor: colors.background.tidalGreen,
                    borderWidth: 1.6,
                    height: dimensions[3],
                    width: dimensions[3],
                    borderRadius: borderRadii['full'],
                    top: -3,
                    right: -3,
                  }}
                />
              </Show>
            }
          </View>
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
              This is your personal diary so share your deepest secrets and see
              what it shares back
            </StyledText>
          </View>
          <View>
            <ChatIcon />
            {
              <Show when={isRantUnread}>
                <View
                  style={{
                    position: 'absolute',
                    backgroundColor: colors.semantics.cinnamonRed,
                    borderColor: colors.background.tidalGreen,
                    borderWidth: 1.6,
                    height: dimensions[3],
                    width: dimensions[3],
                    borderRadius: borderRadii['full'],
                    top: -3,
                    right: -3,
                  }}
                />
              </Show>
            }
          </View>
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
