import { BaseButton, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import ImageLayout from '../ImageLayout';
import { NotificationCenterItem } from '@hooks';
import { NotificationTextStyle } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import { colors } from '@foundation';

const NotificationItem = ({
  data,
  onPress,
}: {
  data: NotificationCenterItem;
  onPress: () => void;
}) => {
  const getRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years > 0) return `${years}y`;
    if (months > 0) return `${months}m`;
    if (weeks > 0) return `${weeks}w`;
    if (days > 0) return `${days}d`;
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
  };
  return (
    <Pressable
      style={{
        flexDirection: 'column',
        width: '100%',
        paddingHorizontal: 20,
        justifyContent: 'flex-start',

        gap: 8,
        marginBottom: 8,
      }}
      onPress={onPress}
    >
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <ImageLayout meta={data.iconMeta} />
        <StyledText
          style={{
            flex: 1,
          }}
        >
          {data.body.map((a, index) => {
            return (
              <StyledText
                key={a.text}
                style={{ color: a.color, flex: 1 }}
                variant={
                  a.style === NotificationTextStyle.GTMaruMedium
                    ? 'b2-m'
                    : 'b2-b'
                }
              >
                {index !== 0 ? ' ' + a.text : a.text}
              </StyledText>
            );
          })}
        </StyledText>
        <StyledText
          variant="c1"
          style={{
            color: colors.typography.onyx,
          }}
        >
          {getRelativeTime(data.updatedAt)}
        </StyledText>
      </View>
      {data.cta && data.cta.body ? (
        <View
          style={{
            flex: 1,
            left: 40,
          }}
        >
          <BaseButton
            label={data.cta.body.map((a) => a.text).join(' ')}
            size="xs"
            variant="outline"
            onPress={onPress}
          />
        </View>
      ) : null}
    </Pressable>
  );
};

export default NotificationItem;
