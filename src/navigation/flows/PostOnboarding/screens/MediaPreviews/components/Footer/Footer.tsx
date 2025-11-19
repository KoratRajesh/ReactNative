import {
  ArrowIcon,
  PrimaryButton,
  SendIcon,
  Show,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import styles from './styles';

const Footer = ({
  onTapBackward,
  onTapCompliment,
  onTapSendReply,
  onTapForward,
  showCompliment,
  currentIndex,
  totalItem,
  showSendMessage = false,
}: Props) => {
  return (
    <Show when={showCompliment || showSendMessage || totalItem > 1}>
      <View style={styles.footerView}>
        <Pressable
          style={[
            styles.prevBtn,
            {
              transform: [{ scaleX: -1 }],
              opacity: currentIndex !== 0 ? 1 : 0,
            },
          ]}
          onPress={onTapBackward}
        >
          <ArrowIcon
            color={colors.background.tidalGreen}
            size={dimensions[4]}
          />
        </Pressable>
        <Show
          when={showCompliment}
          fallback={
            <Show when={showSendMessage}>
              <PrimaryButton
                borderWidth={0}
                label=""
                size="md"
                customChild={
                  <View style={styles.sendMessage}>
                    <StyledText style={styles.sendMessageText}>
                      Send message
                    </StyledText>
                    <View style={styles.sendIcon}>
                      <SendIcon
                        color={colors.common.white}
                        fillColor={colors.common.transparent}
                        strokeWidth={2}
                      />
                    </View>
                  </View>
                }
                onPress={onTapSendReply}
              />
            </Show>
          }
        >
          <PrimaryButton
            borderWidth={0}
            label="Compliment"
            size="md"
            icon={
              <FastImage
                source={require('@images/common/Thunder3D.webp')}
                style={styles.complimentIcon}
              />
            }
            onPress={onTapCompliment}
          />
        </Show>
        <Pressable
          style={[
            styles.nextBtn,
            {
              opacity: currentIndex < totalItem - 1 ? 1 : 0,
            },
          ]}
          onPress={onTapForward}
        >
          <ArrowIcon
            color={colors.background.tidalGreen}
            size={dimensions[4]}
          />
        </Pressable>
      </View>
    </Show>
  );
};

export default Footer;
