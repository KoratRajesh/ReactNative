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
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { CustomerSupportFaq } from '@api';
import {
  useCreateCSTicket,
  useCsChatRoomDetailsQuery,
  useCSChatRoomIdQuery,
} from '@hooks';

import { FaqSheet, SearchFaqSheet } from '../CsFaq/components';
import {
  ChatWithUsSection,
  FaqCategorySheet,
  QueryDetailsForm,
  SearchSection,
} from './components';
import styles from './styles';
import { Props } from './types';

const CsFaqAnswerScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutate: createCSTicket } = useCreateCSTicket();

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

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressEdit = () => {
    if (route.params.searchQuery) {
      searchSheetRef.current?.present();
    } else {
      faqSheetRef.current?.present();
    }
  };

  const onPressFaq = (faq: CustomerSupportFaq) => {
    setFaqs([faq]);
    faqSheetRef.current?.dismiss();
  };

  const onSubmitSearch = (search: string, data: CustomerSupportFaq[]) => {
    searchSheetRef.current?.dismiss();
    setSearchQuery(search);
    setFaqs(data);
  };

  const navigateToChatMessages = () => {
    navigation.replace('ChatMessages', { screen: 'CSChatMessagesList' });
  };

  const onPressChatWithUs = () => {
    if (csChatRoomDetails?.queryStatus === 'OPEN') {
      navigateToChatMessages();
    } else {
      chatWithUsRef.current?.present();
    }
  };

  const onPressCategory = (tagId: number) => {
    createCSTicket({ tagId });
    navigateToChatMessages();
  };

  const onPressSend = () => {
    navigateToChatMessages();
  };

  const showChatWithUs = faqs[0]?.showChatWithUs || faqs.length > 1;

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <TopNavIconButton
              size="md"
              icon={
                <CrossIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4.5]}
                />
              }
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">Schmooze Support</OutlinedText>
          </View>
          <ScrollView
            contentContainerStyle={styles.innerWrapper}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.queryContainer}>
              <StyledText variant="h4">Your query</StyledText>
              <Pressable style={styles.questionWrapper} onPress={onPressEdit}>
                <StyledText
                  numberOfLines={3}
                  style={{ flex: 1 }}
                  variant="b2-b"
                >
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
            <Show when={showChatWithUs}>
              <ChatWithUsSection onPressChatWithUs={onPressChatWithUs} />
            </Show>
          </ScrollView>
        </View>
        <Show when={!faqs.length}>
          <View style={styles.buttonWrapper}>
            <BaseButton
              isDisabled={queryFormData.category === 'Select issue type'}
              label="Send"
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
    </BottomSheetProvider>
  );
};

export default CsFaqAnswerScreen;
