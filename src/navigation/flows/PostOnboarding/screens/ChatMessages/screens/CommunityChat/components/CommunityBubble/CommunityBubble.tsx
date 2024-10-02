import {
  OtherUserBubbleTooltip,
  SelfBubbleTooltip,
} from '../CommunityBubbleTooltips';
import { Props, UsernameContainerProps } from './types';
import { Show, StyledText } from '@components';

import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';

const CommunityBubble = ({
  children,
  isSentBySelf,
  style,
  maxWidth,
  type,
  isVerified,
  username,
  showDetails,
  userPhoto,
}: Props) => {
  return (
    <View style={{ flexDirection: isSentBySelf ? 'row-reverse' : 'row' }}>
      <View style={styles.tooltipContainer}>
        <View style={{ left: isSentBySelf ? -2 : showDetails ? 6 : 2 }}>
          <Show fallback={<SelfBubbleTooltip size={12} />} when={!isSentBySelf}>
            <OtherUserBubbleTooltip size={12} />
          </Show>
        </View>
        <Show when={!isSentBySelf && showDetails}>
          <FastImage source={{ uri: userPhoto }} style={styles.userImage} />
        </Show>
      </View>

      <View
        style={[
          styles.wrapper,
          isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper,
          style,
          { padding: ['media', 'mediaReply'].includes(type) ? 4 : 8 },
          maxWidth ? { maxWidth } : null,
        ]}
      >
        <Show when={showDetails}>
          <UsernameContainer
            isSentBySelf={isSentBySelf}
            isVerified={isVerified}
            username={username}
          />
        </Show>
        {children}
      </View>
    </View>
  );
};

export default CommunityBubble;

const UsernameContainer = ({
  isVerified,
  username,
  isSentBySelf,
}: UsernameContainerProps) => {
  return (
    <View style={styles.usernameContainer}>
      <StyledText
        variant="c1-m"
        style={{
          color: isSentBySelf
            ? colors.typography.onyx
            : colors.greenShades.gShadesGreen_4,
        }}
      >
        {username}
      </StyledText>
      <Show when={isVerified}>
        <FastImage
          source={require('@images/profile-verification-screen/verified-icon.webp')}
          style={styles.verifyIcon}
        />
      </Show>
    </View>
  );
};
