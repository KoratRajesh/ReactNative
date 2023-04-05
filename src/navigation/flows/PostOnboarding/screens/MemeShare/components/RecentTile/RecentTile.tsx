import { Pressable } from 'react-native';
import { Image } from 'expo-image';

import styles from './styles';
import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { RecentTileProps } from './types';
const RecentTile = ({
  imageUrl,
  name,
  isSelected,
  onPress,
  isContact,
}: RecentTileProps) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <Image
        style={isSelected ? styles.selectedIcon : styles.icon}
        source={
          isContact
            ? require('@assets/images/share-modal/contact-icon.png')
            : imageUrl
        }
      />
      <StyledText
        variant="c1-m"
        style={{
          color: isSelected ? colors.trexPurple : colors.vampireBlack,
          marginTop: dimensions[1],
        }}
      >
        {name}
      </StyledText>
    </Pressable>
  );
};

export default RecentTile;
