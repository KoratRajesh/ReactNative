import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';

import FaqItem from '../FaqItem';
import styles from './styles';
import { Props } from './types';

const FaqWrapper = ({
  faqList,
  navigateToPrevScreen,
  sendCSMEssage,
  screen,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.headerWrapper}>
          <TopNavIconButton
            icon={<BackWithShaftIcon />}
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
            onPress={navigateToPrevScreen}
          />
          <OutlinedText>Frequently Asked</OutlinedText>
        </View>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          <View style={styles.faqWrapper}>
            {faqList?.map((faq, i) => (
              <FaqItem
                key={faq.title}
                faq={faq}
                i={i}
                screen={screen}
                totalItems={faqList?.length}
              />
            ))}
          </View>
          <View style={styles.extraQuery}>
            <StyledText>You have a different query?</StyledText>
            <BaseButton
              label="Chat with us"
              size="sm"
              onPress={sendCSMEssage}
            />
          </View>
        </ScrollView>
      </View>
    </ScreenFrame>
  );
};

export default FaqWrapper;
