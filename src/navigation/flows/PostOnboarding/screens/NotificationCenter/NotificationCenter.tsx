import {
  DateHeader,
  EmptyNotificationContainer,
  NotificationItem,
} from './components';
import { FlatList, View } from 'react-native';

import { NotificationCenterItem } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import { Props } from './types';
import { ScreenFrame } from '@components';
import { getIsOnSameDay } from '@utils';
import { useNotificationCenterQuery } from '@hooks';

const NotificationCenterScreen = ({ navigation }: Props) => {
  const { data: notificationItems } = useNotificationCenterQuery();
  const items = notificationItems
    ? notificationItems.pages.flat(1)
    : ([] as NotificationCenterItem[]);
  console.log(navigation);

  const renderItem = ({
    item,
    index,
  }: {
    item: NotificationCenterItem;
    index: number;
  }) => {
    const onPressNotification = () => {
      switch (item.cta?.action) {
        case 'open_app':
          break;
        case 'open_url':
          break;
        case 'none':
          break;
      }
    };
    const isNewDay =
      index < items.length &&
      !getIsOnSameDay(item.createdAt, items[index + 1]?.createdAt ?? 0);
    if (isNewDay) {
      return (
        <View>
          <DateHeader time={item.createdAt} />
          <NotificationItem data={item} onPress={onPressNotification} />
        </View>
      );
    } else {
      return <NotificationItem data={item} onPress={onPressNotification} />;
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
