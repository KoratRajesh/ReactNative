import { Show, StyledText } from '@components';
import {
  OtherUserBubbleTooltip,
  SelfBubbleTooltip,
} from '../CommunityBubbleTooltips';
import { Props, UsernameContainerProps } from './types';

import FastImage from '@d11/react-native-fast-image';
import { colors, gridSystem } from '@foundation';
import { UserSentMessage } from '@types';
import { View } from 'react-native';
import styles from './styles';

const CommunityBubble = ({
  children,
  isSentBySelf,
  style,
  maxWidth = gridSystem.screenGrid.getWidthByColumns(5),
  type,
  isVerified,
  username,
  showDetails,
  userPhoto,
}: Props) => {
  return (
    <View style={{ flexDirection: 'row' }}>
      {!isSentBySelf && (
        <View style={styles.tooltipContainer}>
          <View
            style={[
              { left: isSentBySelf ? -2.5 : showDetails ? 6.2 : 2.2 },
              { top: -0.7 },
            ]}
          >
            <Show
              fallback={<SelfBubbleTooltip size={12} />}
              when={!isSentBySelf}
            >
              <OtherUserBubbleTooltip size={12} />
            </Show>
          </View>
          <Show when={!isSentBySelf && showDetails}>
            <FastImage source={{ uri: userPhoto }} style={styles.userImage} />
          </Show>
        </View>
      )}

      <View
        style={[
          styles.wrapper,
          isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper,
          {
            padding: ['media', 'profileSectionReply'].includes(type) ? 4 : 8,
          },
          style,
          maxWidth ? { maxWidth } : null,
        ]}
      >
        <Show when={showDetails}>
          <UsernameContainer
            isSentBySelf={isSentBySelf}
            isVerified={isVerified}
            type={type}
            username={username}
          />
        </Show>
        {children}
      </View>
      {isSentBySelf ? (
        <View style={styles.tooltipContainer}>
          <View
            style={[
              { left: isSentBySelf ? -2.5 : showDetails ? 6.2 : 2.2 },
              { top: -0.7 },
            ]}
          >
            <Show
              fallback={<SelfBubbleTooltip size={12} />}
              when={!isSentBySelf}
            >
              <OtherUserBubbleTooltip size={12} />
            </Show>
          </View>
          <Show when={!isSentBySelf && showDetails}>
            <FastImage source={{ uri: userPhoto }} style={styles.userImage} />
          </Show>
        </View>
      ) : null}
    </View>
  );
};

export default CommunityBubble;

const UsernameContainer = ({
  isVerified,
  username,
  isSentBySelf,
  type,
}: UsernameContainerProps) => {
  const marginTypes: UserSentMessage['type'][] = ['media', 'mediaReply'];
  return (
    <View
      style={[
        styles.usernameContainer,
        { marginBottom: marginTypes.includes(type) ? 8 : 4 },
      ]}
    >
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
