import { View } from 'react-native';
import { Show, StyledText } from '@components';
import styles from './styles';
import { Props, UsernameContainerProps } from './types';

import FastImage from 'react-native-fast-image';
import {
  OtherUserBubbleTooltip,
  SelfBubbleTooltip,
} from '../CommunityBubbleTooltips';
const uri =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/chat/women-group-1.webp';

const CommunityBubble = ({
  children,
  isSentBySelf,
  style,
  maxWidth,
  type,
  isVerified,
  username,
}: Props) => {
  return (
    <View style={{ flexDirection: isSentBySelf ? 'row-reverse' : 'row' }}>
      <View style={styles.tooltipContainer}>
        <View style={{ left: isSentBySelf ? -2 : 6 }}>
          <Show fallback={<SelfBubbleTooltip size={12} />} when={!isSentBySelf}>
            <OtherUserBubbleTooltip size={12} />
          </Show>
        </View>
        <Show when={!isSentBySelf}>
          <FastImage source={{ uri }} style={styles.userImage} />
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
        <UsernameContainer isVerified={isVerified} username={username} />
        {children}
      </View>
    </View>
  );
};

export default CommunityBubble;

const UsernameContainer = ({
  isVerified,
  username,
}: UsernameContainerProps) => {
  return (
    <View style={styles.usernameContainer}>
      <StyledText variant="c1-m">{username}</StyledText>
      <Show when={isVerified}>
        <FastImage
          source={require('@images/profile-verification-screen/verified-icon.webp')}
          style={styles.verifyIcon}
        />
      </Show>
    </View>
  );
};
