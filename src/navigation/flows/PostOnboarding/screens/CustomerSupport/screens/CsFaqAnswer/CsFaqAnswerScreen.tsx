import { Fragment, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';

import {
  BaseButton,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  Divider,
  EditIcon,
  LoadingModal,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { CustomerSupportFaq } from '@api';
import {
  CreateTicketLocalCacheData,
  useCreateCSTicket,
  useCsChatRoomDetailsQuery,
  useCSChatRoomIdQuery,
  useSendCSMessageMutation,
  useUserDetailsQuery,
} from '@hooks';

import { FaqSheet, SearchFaqSheet } from '../CsFaq/components';
import {
  // ChatWithUsSection,
  FaqCategorySheet,
  QueryDetailsForm,
  SearchSection,
} from './components';
import styles from './styles';
import { Props } from './types';
import { createTextMessage, QueryKeyGenerator } from '@utils';
import { Modal } from 'react-native';
import { useQueryClient } from '@providers';
import { AnalyticsManager, EventEnum } from '@managers';

const CsFaqAnswerScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { mutate: createCSTicket, isLoading } = useCreateCSTicket({
    onSuccess: () => {
      setTimeout(() => {
        navigation.replace('CSChatMessages');
      }, 100);
    },
  });

  const { mutate: sendCSMessage } = useSendCSMessageMutation();

  const { data: csChatRoomId } = useCSChatRoomIdQuery();
  const { data: csChatRoomDetails } = useCsChatRoomDetailsQuery({
    roomId: csChatRoomId ?? '',
  });

  const [searchQuery, setSearchQuery] = useState(route.params.searchQuery);
  const [faqs, setFaqs] = useState(route.params.faqs);
  const [queryFormData, setQueryFormData] = useState({
    category: 'Select issue type',
    tagId: 0,
    extraText: '',
  });

  const faqSheetRef = useRef<BottomSheetRef>(null);
  const searchSheetRef = useRef<BottomSheetRef>(null);
  const chatWithUsRef = useRef<BottomSheetRef>(null);

  const queryClient = useQueryClient();

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressEdit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Edit FAQ in FAQ answer',
      properties: {
        searchQuery: searchQuery ?? faqs[0]?.question,
      },
    });
    if (route.params.searchQuery) {
      searchSheetRef.current?.present();
    } else {
      faqSheetRef.current?.present();
    }
  };

  const onPressFaq = (faq: CustomerSupportFaq) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'FAQ clicked in FAQ answer',
      properties: {
        faq: faq.question,
      },
    });
    setFaqs([faq]);
    faqSheetRef.current?.dismiss();
  };

  const onSubmitSearch = (search: string, data: CustomerSupportFaq[]) => {
    searchSheetRef.current?.dismiss();
    setSearchQuery(search);
    setFaqs(data);
  };

  // const onPressChatWithUs = () => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.CustomerSupport,
  //     eventName: 'Chat with us in FAQ answer',
  //   });
  //   if (
  //     csChatRoomDetails?.queryStatus &&
  //     csChatRoomDetails?.queryStatus !== 'RESOLVED'
  //   ) {
  //     navigation.replace('CSChatMessages');
  //   } else {
  //     chatWithUsRef.current?.present();
  //   }
  // };

  const onPressCategory = (tagId: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Category clicked in FAQ category sheet',
      properties: {
        tagId,
      },
    });
    /**
     * We store data in local cache so that when the user goes to the chat messages screen and sends the message, the ticket is created with the tagId
     */
    queryClient.setQueryData<CreateTicketLocalCacheData>(
      QueryKeyGenerator.CreateTicketLocalCache(),
      { payload: { tagId } }
    );
    navigation.replace('CSChatMessages');
  };

  const onPressSend = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Send pressed in FAQ answer',
    });
    let messageText = searchQuery ?? faqs[0]?.question;
    if (queryFormData.extraText) {
      messageText = `${messageText}\n\n${queryFormData.extraText}`;
    }
    const message = createTextMessage({
      content: messageText,
      senderId: userId ?? 0,
      type: 'text',
    });

    if (
      csChatRoomDetails?.queryStatus === 'OPEN' ||
      csChatRoomDetails?.queryStatus === 'ASSIGNED'
    ) {
      sendCSMessage({
        chatRoomId: csChatRoomId ?? '',
        message,
        sentFrom: 'CUSTOMER',
      });
      navigation.replace('CSChatMessages');
      return;
    }

    createCSTicket({
      tagId: queryFormData.tagId,
      messageDetails: {
        message,
        sentFrom: 'CUSTOMER',
      },
    });
  };

  const isQueryActive =
    csChatRoomDetails?.queryStatus === 'OPEN' ||
    csChatRoomDetails?.queryStatus === 'ASSIGNED';

  // const showChatWithUs =
  //   (faqs[0]?.showChatWithUs || faqs.length > 1) && isQueryActive;

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <TopNavIconButton
              icon={
                <CrossIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[6]}
                />
              }
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">Schmooze Support</OutlinedText>
          </View>
          <ScrollView
            bounces={false}
            contentContainerStyle={styles.innerWrapper}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.queryContainer}>
              <StyledText variant="h4">Your query</StyledText>
              <Pressable style={styles.questionWrapper} onPress={onPressEdit}>
                <StyledText numberOfLines={3} style={{ flex: 1 }} variant="b1">
                  {searchQuery ?? faqs[0]?.question}
                </StyledText>
                <View style={styles.editIcon}>
                  <EditIcon
                    color={colors.primary.yaleBlue}
                    size={dimensions[4]}
                  />
                </View>
              </Pressable>
            </View>
            <Show
              when={!!faqs.length}
              fallback={
                <QueryDetailsForm
                  formData={queryFormData}
                  setFormData={setQueryFormData}
                />
              }
            >
              <View style={{ gap: dimensions[3] }}>
                <StyledText variant="h4">Search Results</StyledText>
                <View style={styles.answersWrapper}>
                  {faqs.map((faq, index) => {
                    const isLastItem = index === faqs.length - 1;
                    return (
                      <Fragment key={faq.question}>
                        <SearchSection
                          faq={faq}
                          initialExpanded={faqs.length === 1}
                        />
                        <Show when={!isLastItem}>
                          <Divider color={colors.divider.dividerWhiteDiv} />
                        </Show>
                      </Fragment>
                    );
                  })}
                </View>
              </View>
            </Show>
            {/* <Show when={showChatWithUs}>
              <ChatWithUsSection onPressChatWithUs={onPressChatWithUs} />
            </Show> */}
          </ScrollView>
        </View>
        <Show when={!faqs.length && isQueryActive}>
          <View style={styles.buttonWrapper}>
            <BaseButton
              isLoading={isLoading}
              label="Send"
              isDisabled={
                queryFormData.category === 'Select issue type' || isLoading
              }
              onPress={onPressSend}
            />
          </View>
        </Show>
        <BottomSheet ref={faqSheetRef}>
          <FaqSheet
            selectedFaq={faqs[0]?.category ?? ''}
            onPressFaq={onPressFaq}
          />
        </BottomSheet>

        <BottomSheet ref={searchSheetRef}>
          <SearchFaqSheet onSubmitSearch={onSubmitSearch} />
        </BottomSheet>

        <BottomSheet ref={chatWithUsRef}>
          <FaqCategorySheet onPressCategory={onPressCategory} />
        </BottomSheet>
      </ScreenFrame>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </BottomSheetProvider>
  );
};

export default CsFaqAnswerScreen;
