import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { IconButton, PlusIcon, StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import { colors, dimensions } from '@foundation';

const BasicEmptyDataTile = ({ title, onPress, imageSource, style }: Props) => {
  return (
    <Pressable style={[style, styles.wrapper]} onPress={onPress}>
      <View style={styles.header}>
        <FastImage
          resizeMode="contain"
          source={imageSource}
          style={styles.icon}
        />
        <StyledText style={styles.headingText}>{title}</StyledText>
      </View>
      <IconButton
        icon={<PlusIcon color={colors.common.white} size={dimensions[3]} />}
        onPress={onPress}
      />
    </Pressable>
  );
};

export default BasicEmptyDataTile;
