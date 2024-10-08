import {
  DateHeader,
  EmptyNotificationContainer,
  NotificationItem,
} from './components';
import { FlatList, View } from 'react-native';

import { NotificationCenterItem } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import { ScreenFrame } from '@components';
import { getIsOnSameDay } from '@utils';
import { useNotificationCenterQuery } from '@hooks';

const NotificationCenterScreen = () => {
  const { data: notificationItems } = useNotificationCenterQuery();
  const items = notificationItems
    ? notificationItems.pages.flat(1)
    : ([] as NotificationCenterItem[]);
  const renderItem = ({ item, index }) => {
    const isNewDay =
      index < items.length &&
      !getIsOnSameDay(item.createdAt, items[index + 1]?.createdAt ?? 0);
    if (isNewDay) {
      return (
        <View>
          <DateHeader time={item.createdAt} />
          <NotificationItem data={item} />
        </View>
      );
    } else {
      return <NotificationItem data={item} />;
    }
  };
  return (
    <ScreenFrame>
      {items.length > 0 ? (
        <FlatList data={items} renderItem={renderItem} />
      ) : (
        <EmptyNotificationContainer />
      )}
    </ScreenFrame>
  );
};

export default NotificationCenterScreen;
