import { Pressable, View } from 'react-native';
import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  EditIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FaqSheet } from '../CsFaq/components';
import { useRef, useState } from 'react';
import { CustomerSupportFaq } from '@api';
import { SearchSection } from './components';
import { ScrollView } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';

const CsFaqAnswerScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [selectedFaq, setSelectedFaq] = useState<CustomerSupportFaq>(
    route.params.faq
  );

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressEdit = () => {
    bottomSheetRef.current?.present();
  };

  const onPressFaq = (faq: CustomerSupportFaq) => {
    setSelectedFaq(faq);
    bottomSheetRef.current?.close();
  };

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
              <StyledText variant="b1">{selectedFaq.question}</StyledText>
              <Pressable onPress={onPressEdit}>
                <EditIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
              </Pressable>
            </View>
          </View>
          <SearchSection faq={selectedFaq} />
          <Show when={selectedFaq.show_chat_with_us}>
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
        <FaqSheet selectedFaq={selectedFaq.category} onPressFaq={onPressFaq} />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default CsFaqAnswerScreen;
