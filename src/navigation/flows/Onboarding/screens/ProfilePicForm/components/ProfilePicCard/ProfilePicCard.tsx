import { ProfilePicCardProps } from './types';
import { ProfilePicImageTile, ProfilePicStatusTile } from '../ProfilePic';
import { Pressable, View } from 'react-native';
import { styles } from './styles';

/** Includes only the profile pic and the logic related to that pic upload process. */
const ProfilePicCard = ({
  sourceUri,
  buttonHandler,
  picState,
}: ProfilePicCardProps) => {
  return (
    <>
      <Pressable onPress={buttonHandler}>
        <View style={styles.placeholderImageWrapper}>
          <ProfilePicImageTile sourceUri={sourceUri} />
        </View>
      </Pressable>
      <ProfilePicStatusTile picState={picState} style={styles.statusTile} />
    </>
  );
};
export default ProfilePicCard;
