import { BaseButton, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import ImageLayout from '../ImageLayout';
import { NotificationCenterItem } from '@hooks';
import { NotificationTextStyle } from '@hooks/notificationCenter/useNotificationCenterQuery/types';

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
      }}
      onPress={onPress}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <ImageLayout meta={data.iconMeta} />
        {data.body.map((a) => {
          return (
            <StyledText
              key={a.text}
              style={{ color: a.color }}
              variant={
                a.style === NotificationTextStyle.GTMaruLight ? 'b2-m' : 'b2-b'
              }
            >
              {a.text}
            </StyledText>
          );
        })}
        <StyledText>{getRelativeTime(data.createdAt)}</StyledText>
      </View>
      {data.cta ? (
        <BaseButton label={data.cta.body[0].text} variant="outline" />
      ) : null}
    </Pressable>
  );
};

export default NotificationItem;
