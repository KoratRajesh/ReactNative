import { View } from 'react-native';

import { Show } from '@components';
import { OtherUserBubbleTooltip, SelfBubbleTooltip } from '../BubbleTooltips';

import styles from './styles';

import type { Props } from './types';

const Bubble = ({ children, isSentBySelf, style, maxWidth, type }: Props) => {
  return (
    <View
      style={[
        styles.wrapper,
        // { overflow: 'hidden' },
        isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper,
        style,
        { padding: type == 'media' || type == 'mediaReply' ? 4 : 8 },
        maxWidth
          ? {
              maxWidth,
            }
          : null,
      ]}
    >
      {children}
      <View
        style={[
          styles.tooltipWrapper,
          isSentBySelf
            ? styles.selfTooltipWrapper
            : styles.otherUserTooltipWrapper,
        ]}
      >
        <View style={styles.tooltipContainer}>
          <Show fallback={<OtherUserBubbleTooltip />} when={isSentBySelf}>
            <SelfBubbleTooltip />
          </Show>
        </View>
      </View>
    </View>
  );
};

export default Bubble;
