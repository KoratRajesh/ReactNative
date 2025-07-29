// import { AnalyticsManager, EventEnum } from '@managers';
import {
  ConversationsSection,
  MatchesEmptyStates,
  NewMatchesSection,
} from './components';
import { RefreshControl, ScrollView } from 'react-native';
import { Show } from '@components';
import { useCallback, useEffect, useState } from 'react';
import { useChatListQuery } from '@hooks';

// import { ChatListScreenNavigationProp } from '../../types';
// import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import type { Props } from './types';
// import { PurchasableGroupTypes } from '@types';
import styles from './styles';
// import { useNavigation } from '@react-navigation/native';
import { useRealm } from '@realm/react';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  // const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  // const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  // const [invoiceTitle, setInvoiceTitle] = useState('');

  const [chatRoomBooleans, setChatRoomBooleans] = useState({
    hasMatches: false,
    hasOutreach: false,
  });
  // const navigation = useNavigation<ChatListScreenNavigationProp>();

  // const onPaymentSuccess = (
  //   type: PurchasableGroupTypes | '',
  //   label: string,
  //   didBuySomething: boolean
  // ) => {
  //   if (didBuySomething) {
  //     setType(type);
  //     setInvoiceTitle(label);
  //     setIsInvoiceModalVisible(true);
  //   }
  // };

  // const navigateToMatchGuide = () => {
  //   // AnalyticsManager.logEvent({
  //   //   eventType: EventEnum.ChatsScreen,
  //   //   eventName: 'Match Guide',
  //   // });
  //   navigation.navigate('ChatMatchGuide', { screen: 'chat' });
  // };

  // const navigateToSchmoozedYou = () => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.ChatsScreen,
  //     eventName: 'Schmoozed You',
  //   });
  //   navigation.navigate('Home', { screen: 'SchmoozedYou' });
  // };

  // const navigateToCompliments = () => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.ChatsScreen,
  //     eventName: 'Compliments',
  //   });
  //   navigation.navigate('Monetization', {
  //     screen: 'Pricing',
  //     params: {
  //       groupType: 'COMPLIMENT',
  //       isSwipeable: true,
  //       onSuccess: onPaymentSuccess,
  //       source: 'Empty Chats Tab',
  //     },
  //   });
  // };

  const [refreshing, setRefreshing] = useState(false);

  const { refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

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

  return (
    <Show
      when={chatRoomBooleans.hasMatches}
      fallback={
        <MatchesEmptyStates hasOutreach={chatRoomBooleans.hasOutreach} />
      }
    >
      <ScrollView
        contentContainerStyle={styles.wrapper}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <NewMatchesSection />
        <ConversationsSection maxVisibleCount={maxVisibleConversations} />
        {/* <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Modal> */}
      </ScrollView>
    </Show>
  );
};

export default MatchesTab;
