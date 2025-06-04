import { AnalyticsManager, EventEnum } from '@managers';
import {
  ChatIcon,
  LoadingModal,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Modal, Pressable, View } from 'react-native';
import { colors } from '@foundation';
import { useAIBotFeatureQuery, useAICreateChatroomMutation } from '@hooks';
import { useEffect, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useQueryClient } from '@providers';
import { useIsFocused } from '@react-navigation/native';

const PersonaSelectionScreen = ({ navigation }: Props) => {
  const { data } = useAIBotFeatureQuery({});

  const [isRoastUnread, setIsRoastUnread] = useState(false);
  const [isRantUnread, setIsRantUnread] = useState(false);
  const [isSexualWellnessUnread, setIsSexualWellnessUnread] = useState(false);
  const { mutateAsync, isLoading } = useAICreateChatroomMutation({});
  const client = useQueryClient();
  const userId = client.getQueryData<UserProfile>(
    QueryKeyGenerator.SelfUser()
  )?.userId;
  const isFocused = useIsFocused();

  useEffect(() => {
    const chatroomMeta = data?.chatroomDetails?.chatroomMeta;
    const checkAndFetch = async () => {
      const isEmpty = !['roast', 'rant', 'sexualWellness'].some(
        (key) => Object.keys(chatroomMeta?.[key] || {}).length > 0
      );
      if (isEmpty) {
        await mutateAsync({});
      }
    };
    checkAndFetch();
  }, [data?.chatroomDetails?.chatroomMeta, mutateAsync]);

  useEffect(() => {
    const query = firestore()
      .collection('ai-chatrooms')
      .where('user_ids', 'array-contains', userId);

    const unsubscribe = query.onSnapshot((snapshot) => {
      let roastUnread = false;
      let rantUnread = false;
      let sexualWellnessUnread = false;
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
            } else if (chatroom.bot_type === 'sexual_wellness') {
              sexualWellnessUnread = false;
            }
          }
        }
      });
      setIsRantUnread(rantUnread);
      setIsRoastUnread(roastUnread);
      setIsSexualWellnessUnread(sexualWellnessUnread);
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
          Choose the AI that fits your need and get the answers you’re looking
          for!
        </StyledText>

        <PersonaTile
          botType="roast"
          data={data}
          description="The AI behaves like a standup comedian designed to roast you"
          heading="Roast AI"
          isUnread={isRoastUnread}
          onPressOption={onPressOption}
        />
        <PersonaTile
          botType="rant"
          data={data}
          description="This is your personal diary so share your deepest secrets and see what it shares back"
          heading="Rant AI"
          isUnread={isRantUnread}
          onPressOption={onPressOption}
        />
        <PersonaTile
          botType="sexualWellness"
          data={data}
          description="Honest answers to everything you’ve been curious or shy to ask"
          heading="Sex Ed AI"
          isUnread={isSexualWellnessUnread}
          onPressOption={onPressOption}
        />
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading ? isFocused : false}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

const PersonaTile = ({
  data,
  isUnread,
  heading,
  description,
  onPressOption,
  botType,
}: {
  isUnread: boolean;
  onPressOption: (option: string) => void;
  heading: string;
  description: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  botType: string;
}) => {
  return (
    <Pressable
      style={styles.aiOptionWrapper}
      onPress={() => onPressOption(botType)}
    >
      <View style={styles.logoWrapper}>
        <FastImage
          style={styles.optionLogo}
          source={{
            uri: data?.chatroomDetails.chatroomMeta[botType]?.image,
          }}
        />
      </View>
      <View style={styles.textWrapper}>
        <StyledText
          style={{ color: colors.typography.vampireBlack }}
          variant="h4"
        >
          {heading}
        </StyledText>
        <StyledText style={{ color: colors.typography.onyx }} variant="c1-m">
          {description}
        </StyledText>
      </View>
      <View>
        <ChatIcon />
        {
          <Show when={isUnread}>
            <View style={styles.unreadDot} />
          </Show>
        }
      </View>
    </Pressable>
  );
};

export default PersonaSelectionScreen;
