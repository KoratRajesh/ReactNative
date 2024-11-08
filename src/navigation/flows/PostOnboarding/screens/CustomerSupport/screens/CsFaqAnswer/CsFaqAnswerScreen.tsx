import { Fragment, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';

import {
  BaseButton,
  BottomSheet,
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

import { FaqSheet, SearchFaqSheet } from '../CsFaq/components';
import { QueryDetailsForm, SearchSection } from './components';
import styles from './styles';
import { Props } from './types';

const CsFaqAnswerScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const [searchQuery, setSearchQuery] = useState(route.params.searchQuery);
  const [faqs, setFaqs] = useState(route.params.faqs);
  const [selectedFaq, setSelectedFaq] = useState<
    CustomerSupportFaq | undefined
  >(faqs.length > 0 ? faqs[0] : undefined);

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const searchSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressEdit = () => {
    if (route.params.searchQuery) {
      searchSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.present();
    }
  };

  const onPressFaq = (faq: CustomerSupportFaq) => {
    setSelectedFaq(faq);
    bottomSheetRef.current?.dismiss();
  };

  const onSubmitSearch = (search: string, data: CustomerSupportFaq[]) => {
    setSelectedFaq(data.length > 0 ? data[0] : undefined);
    searchSheetRef.current?.dismiss();
    setSearchQuery(search);
    setFaqs(data);
  };

  const showChatWithUs = selectedFaq?.show_chat_with_us || faqs.length > 1;

  return (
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
        <ScrollView contentContainerStyle={styles.innerWrapper}>
          <View style={styles.queryContainer}>
            <StyledText variant="h4">Your query</StyledText>
            <View style={styles.questionWrapper}>
              <StyledText variant="b1">
                {searchQuery ?? selectedFaq?.question}
              </StyledText>
              <Pressable style={styles.editIcon} onPress={onPressEdit}>
                <EditIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
              </Pressable>
            </View>
          </View>
          <Show fallback={<QueryDetailsForm />} when={!!selectedFaq}>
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
            <View style={styles.chatWithUsContainer}>
              <StyledText variant="b2-m">Still need support?</StyledText>
              <BaseButton
                label="Chat with us"
                size="xs"
                variant="outline"
                icon={
                  <FastImage
                    source={require('@images/chat-list-screen/help-blue.webp')}
                    style={styles.helpline}
                  />
                }
              />
            </View>
          </Show>
        </ScrollView>
      </View>
      <BottomSheet ref={bottomSheetRef}>
        <FaqSheet
          selectedFaq={selectedFaq?.category ?? ''}
          onPressFaq={onPressFaq}
        />
      </BottomSheet>

      <BottomSheet ref={searchSheetRef}>
        <SearchFaqSheet onSubmitSearch={onSubmitSearch} />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default CsFaqAnswerScreen;
