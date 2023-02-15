import { Pressable } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

import { getProfilePicFromGallery, Logger } from '@utils';

import styles from './styles';

import { Props } from './types';

const AddImageTile = ({ onImageSelect }: Props) => {
  const pressHandler = async () => {
    try {
      const profilePic = await getProfilePicFromGallery();

      if (onImageSelect) {
        await onImageSelect(profilePic);
      }
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  return (
    <Pressable style={styles.wrapper} onPress={pressHandler}>
      <PlusLargeIcon />
    </Pressable>
  );
};

const PlusLargeIcon = () => {
  return (
    <Svg fill="none" height={dimensions[8]} width={dimensions[8]}>
      <Path
        d="M16 4.364v23.272M4.364 16h23.272"
        stroke={colors.trexPurple}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
    </Svg>
  );
};

export default AddImageTile;
