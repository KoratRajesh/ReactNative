import { Pressable, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  EditIcon,
  OutlinedText,
  ScreenFrame,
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
        <View style={styles.innerWrapper}>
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
        </View>
      </View>
      <BottomSheet ref={bottomSheetRef}>
        <FaqSheet selectedFaq={selectedFaq.category} onPressFaq={onPressFaq} />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default CsFaqAnswerScreen;
