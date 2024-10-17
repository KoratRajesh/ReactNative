import { NotificationCenterItem } from '@hooks';
import { View } from 'react-native';

const ImageLayout = ({
  meta,
}: {
  meta: NotificationCenterItem['iconMeta'];
}) => {
  console.log(meta);
  return <View />;
};

export default ImageLayout;
