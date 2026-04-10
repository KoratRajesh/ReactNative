import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useCallback, useRef, useState } from 'react';

import { Persona } from '@api/v1/ai-bot/types';
import { ArrowIcon, Show, StyledText, Tag } from '@components';
import {
  RECENTLY_CALLED_KEY,
  SELECTED_LANDUAGE_AI_COMPANION_KEY,
} from '../../../AiBotV2/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LanguageSelectionModal from '../../../AiBotV2/components/LanguageSelectionModal';
import {
  useAIBotV2Personas,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { useNavigation } from '@react-navigation/native';
import { ChatListScreenNavigationProp } from '../../types';
import { primitiveStorage } from '@storage';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';

interface AICompanionChatroom {
  chatroomId: string;
  persona_id: number;
  user_ids: number[];
  current_conversation_id: string;
  last_message_details?: {
    sender: number;
    content: { text: string };
    created_at: number;
  } | null;
  users?: { user_id: number; last_read_time?: number }[];
}

interface BotCardProps {
  persona: Persona;
  index: number;
  chatroom?: AICompanionChatroom;
  isLastPersona: boolean;
}

const BotCard = React.memo(
  ({ persona, index, chatroom, isLastPersona }: BotCardProps) => {
    const navigation = useNavigation<ChatListScreenNavigationProp>();
    const selectedAgent = persona;
    const { data: initData } = useFetchInitData();
    const { data: userId } = useUserDetailsQuery({ select: (d) => d.userId });
    const lastMessage = chatroom?.last_message_details;
    const recentlyCalled = primitiveStorage.getNumber(
      RECENTLY_CALLED_KEY + '_' + persona.voiceAgentDetails.voiceAgentId
    );
    const lastReadTime =
      chatroom?.users?.find((u) => u.user_id === userId)?.last_read_time ?? 0;

    const isBotLastMessage =
      !!lastMessage?.content?.text && lastMessage.sender !== userId;

    const isMessageUnseen =
      isBotLastMessage && (lastMessage?.created_at ?? 0) > lastReadTime;

    const subtitle = isMessageUnseen
      ? lastMessage.content.text
      : recentlyCalled
      ? 'You recently had a call'
      : persona.personalityDetails.topics;

    const isCallingEnabled =
      !!selectedAgent?.voiceAgentDetails?.voiceEnabled &&
      !!selectedAgent?.voiceAgentDetails?.voiceAgentId &&
      initData?.aiCallStatus !== 'DISABLED';

    const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
    const selectedLanguageRef = useRef('');
    const invokeCallAfterLanguageRef = useRef(false);

    useEffect(() => {
      AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY).then((value) => {
        if (value) selectedLanguageRef.current = value;
      });
    }, []);

    const navigateToCall = useCallback(() => {
      navigation.navigate('PersonaSelectionScreen', {
        screen: 'ChatScreen',
        params: { chatroomId: '', selectedAgentIndex: index },
      });
      navigation.navigate('PersonaSelectionScreen', {
        screen: 'CallScreen',
        params: { selectedAgentIndex: index },
      });
    }, [navigation, index]);

    const onCardPress = () => {
      navigation.navigate('PersonaSelectionScreen', {
        screen: 'ChatScreen',
        params: { chatroomId: '', selectedAgentIndex: index },
      });
    };

    const handleCalling = useCallback(() => {
      if (!selectedLanguageRef.current) {
        invokeCallAfterLanguageRef.current = true;
        setIsLanguageModalVisible(true);
        return;
      }
      navigateToCall();
    }, [navigateToCall]);

    return (
      <>
        <Pressable style={styles.card} onPress={onCardPress}>
          <Image source={{ uri: persona.personaImage }} style={styles.avatar} />
          <View
            style={{
              alignItems: 'center',
              borderBottomColor: colors.divider.blueBorder,
              borderBottomWidth: isLastPersona ? 0 : 1,
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingBottom: dimensions[4],
            }}
          >
            <View style={styles.cardText}>
              <StyledText variant="b1-m">{persona.personaName}</StyledText>
              <StyledText
                numberOfLines={1}
                variant={isMessageUnseen ? 'b2-m' : 'b2-mi'}
                style={
                  isMessageUnseen ? styles.botLastMessage : styles.subtitle
                }
              >
                {subtitle}
              </StyledText>
            </View>
            <Show
              when={isMessageUnseen}
              fallback={
                <Show when={isCallingEnabled}>
                  <TouchableOpacity
                    style={styles.callButtonAnimated}
                    onPress={() => {
                      handleCalling();
                      AnalyticsManager.logEvent({
                        eventType: EventEnum.AIBotV2,
                        eventName: 'Chat Screen Call CTA',
                        properties: {
                          persona_id: selectedAgent?.personaId ?? '',
                          screen_ab_exp_name:
                            'ai_companion_monetisation_experiment',
                          screen_ab_exp_variant:
                            selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
                          screen_ab_platform: 'Growthbook',
                          type: 'call',
                        },
                      });
                    }}
                  >
                    <FastImage
                      source={require('@images/invite-crush/call.webp')}
                      style={styles.callButtonImage}
                      tintColor={colors.common.white}
                    />
                  </TouchableOpacity>
                </Show>
              }
            >
              <Tag
                colorScheme="lightBlue"
                fontVariant="c1-m"
                label="Reply"
                size="md"
              />
            </Show>
          </View>
        </Pressable>
        <Modal transparent visible={isLanguageModalVisible}>
          <LanguageSelectionModal
            onSelectLanguage={(language) => {
              selectedLanguageRef.current = language;
              setIsLanguageModalVisible(false);
              if (invokeCallAfterLanguageRef.current) {
                invokeCallAfterLanguageRef.current = false;
                setTimeout(() => navigateToCall(), 500);
              }
            }}
          />
        </Modal>
      </>
    );
  }
);

const AICompanionTab = () => {
  const { data: personas, isLoading } = useAIBotV2Personas({});
  const { data: userId } = useUserDetailsQuery({ select: (d) => d.userId });
  const [chatrooms, setChatrooms] = useState<AICompanionChatroom[]>([]);
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  useEffect(() => {
    if (!userId || !personas?.length) return;

    const personaIds = personas.map((p) => p.personaId);
    const unsubscribe = firestore()
      .collection('ai-companion_chatrooms')
      .where('persona_id', 'in', personaIds)
      .where('user_ids', 'array-contains', userId)
      .onSnapshot((snapshot) => {
        const rooms: AICompanionChatroom[] = (snapshot?.docs ?? []).map(
          (doc) => ({
            chatroomId: doc.id,
            ...(doc.data() as Omit<AICompanionChatroom, 'chatroomId'>),
          })
        );
        setChatrooms(rooms);
      });

    return () => unsubscribe();
  }, [userId, personas]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={personas}
      keyExtractor={(item) => String(item.personaId)}
      showsVerticalScrollIndicator={false}
      ListFooterComponent={
        <TouchableOpacity
          style={{
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: dimensions[8],
            flexDirection: 'row',
          }}
          onPress={() => {
            navigation.navigate('PersonaSelectionScreen');
          }}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
            See all companions
          </StyledText>
          <View style={{ marginTop: dimensions[0.5] }}>
            <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
          </View>
        </TouchableOpacity>
      }
      ListHeaderComponent={
        <View
          style={{
            paddingHorizontal: dimensions[5],
            marginBottom: dimensions[5],
          }}
        >
          <StyledText style={{ marginTop: dimensions[2] }} variant="h4">
            Choose your AI companion
          </StyledText>
          <StyledText
            variant="b2-i"
            style={{
              marginTop: dimensions[1],
              color: colors.divider.dividerDark,
            }}
          >
            Judgement free zone
          </StyledText>
        </View>
      }
      renderItem={({ item, index }) => (
        <BotCard
          chatroom={chatrooms.find((c) => c.persona_id === item.personaId)}
          index={index}
          isLastPersona={index === personas.length - 1}
          persona={item}
        />
      )}
    />
  );
};

export default AICompanionTab;
