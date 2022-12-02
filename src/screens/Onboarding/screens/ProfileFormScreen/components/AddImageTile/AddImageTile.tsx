import { Pressable } from 'react-native';

import { pickProfilePic } from '../../utils';
import { Logger } from '@utils';

import { styles } from './styles';

import { Props } from './types';

const AddImageTile = ({ onImageSelect }: Props) => {
  const pressHandler = async () => {
    try {
      const profilePic = await pickProfilePic();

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
      {/* TODO: Add plus icon */}
    </Pressable>
  );
};

export { AddImageTile };
