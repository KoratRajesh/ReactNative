import { AnalyticsManager, EventEnum } from '@managers';
import {
  ConversationsSection,
  MatchGuideTip,
  NewMatchesSection,
} from './components';
import { Divider, Show, StyledText } from '@components';
import { Modal, RefreshControl, ScrollView, View } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';

import { ChatListScreenNavigationProp } from '../../types';
import ComplimentPrompt from './components/ComplimentPrompt';
import FastImage from 'react-native-fast-image';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import type { Props } from './types';
import { PurchasableGroupTypes } from '@types';
import { colors } from '@foundation';
import { getAge } from '@utils';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useRealm } from '@realm/react';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');

  const [chatRoomBooleans, setChatRoomBooleans] = useState({
    hasMatches: false,
    hasOutreach: false,
  });
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string,
    didBuySomething: boolean
  ) => {
    if (didBuySomething) {
      setType(type);
      setInvoiceTitle(label);
      setIsInvoiceModalVisible(true);
    }
  };

  const navigateToMatchGuide = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.ChatsScreen,
    //   eventName: 'Match Guide',
    // });
    navigation.navigate('ChatMatchGuide', { screen: 'chat' });
  };

  const navigateToSchmoozedYou = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Schmoozed You',
    });
    navigation.navigate('Home', { screen: 'SchmoozedYouMatches' });
  };

  const navigateToCompliments = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Compliments',
    });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'COMPLIMENT',
        isSwipeable: true,
        onSuccess: onPaymentSuccess,
      },
    });
  };

  const [refreshing, setRefreshing] = useState(false);

  const { refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob ?? ''));
  const isUnderage = age ? age < 18 : false;

  const realm = useRealm();

  const calculateHasMatches = useCallback((list) => {
    if (!list) return;
    if (list.length === 0) return;

    const hasOutreach = list.some((chatroom) => chatroom.type === 'OUTREACH');
    const hasMatches = list.some(
      (chatroom) =>
        chatroom.type === 'MATCH' ||
        chatroom.type === 'REWARDS' ||
        chatroom.type === 'EXTERNAL'
    );

    setChatRoomBooleans({
      hasMatches,
      hasOutreach,
    });
  }, []);

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'REWARDS']
    );
    calculateHasMatches(filteredObjects);

    filteredObjects.addListener((collection) => {
      calculateHasMatches(collection);
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [calculateHasMatches, realm]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refetchNewMatches();
      refreshConversations();
      setRefreshing(false);
    }, 2000);
  }, [refetchNewMatches, refreshConversations]);

  const showTip = useMemo(() => {
    if (chatRoomBooleans.hasMatches) return false;
    return true;
  }, [chatRoomBooleans.hasMatches]);

  return (
    <ScrollView
      contentContainerStyle={styles.wrapper}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Show when={showTip}>
        <PaddedWrapper>
          <MatchGuideTip
            navigateToMatchGuide={navigateToMatchGuide}
            navigateToSchmoozedYou={navigateToSchmoozedYou}
          />
        </PaddedWrapper>
      </Show>
      <Show
        when={chatRoomBooleans.hasMatches || chatRoomBooleans.hasOutreach}
        fallback={
          <PaddedWrapper>
            <View style={styles.emptyWrapper}>
              <View style={styles.fallbackWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/chat-list-screen/chat-new.webp')}
                  style={styles.image}
                />
                <StyledText style={styles.noMatchesText} variant="b2-m">
                  No {isUnderage ? 'BFF' : 'matches'} right now 😞
                </StyledText>
              </View>
              <Divider color={colors.divider.dividerBlueDiv} />
              <ComplimentPrompt navigateToCompliments={navigateToCompliments} />
            </View>
          </PaddedWrapper>
        }
      >
        <>
          <NewMatchesSection />
          <ConversationsSection
            maxVisibleCount={maxVisibleConversations}
            navigateToCompliments={navigateToCompliments}
          />
        </>
      </Show>

      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </ScrollView>
  );
};

export default MatchesTab;

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: 20 }}>{children}</View>;
};
