import { Pressable } from 'react-native';

import { pickProfilePic } from '../../utils';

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
      // TODO: Integrate with error logging service.
      // TODO: Remove console statements.
      console.error('Failed to obtain profile pic', error);
    }
  };

  return (
    <Pressable style={styles.wrapper} onPress={pressHandler}>
      {/* TODO: Add plus icon */}
    </Pressable>
  );
};

export { AddImageTile };
