import {
  BackWithShaftIcon,
  ForwardIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { FlatList, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const DeleteReasonsScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    flex: 1,
  };

  const renderItem = ({ item }) => {
    return (
      <View style={styles.itemWrapper}>
        <FastImage
          source={{
            uri: item.imageUrl,
          }}
        />
        <StyledText>{item.deleteReasons}</StyledText>
        <View style={{ flex: 1 }} />
        <ForwardIcon color={colors.blueTypo} />
      </View>
    );
  };
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon color={colors.tfBlue} size={dimensions[4]} />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
          <OutlinedText>Delete account</OutlinedText>
        </View>
        <FlatList data={[]} renderItem={renderItem} />
      </View>
    </ScreenFrame>
  );
};

export default DeleteReasonsScreen;
