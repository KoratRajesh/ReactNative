import { Image } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const PLACEHOLDER_IMAGE_WIDTH =
  gridSystem.screenGrid.getWidthByColumns(6) - dimensions[24];
const PLACEHOLDER_IMAGE_URL = `https://res.cloudinary.com/schmooze/image/upload/c_scale,w_${
  PLACEHOLDER_IMAGE_WIDTH + 20
}/v1668709569/react-native-app/Onboarding%20Screen/profile-photo-placeholder.webp`;

const ImageTile = ({ sourceUri }: Props) => {
  const isValidUri = sourceUri && sourceUri.length > 0;

  const placeholderImageStyle = { width: PLACEHOLDER_IMAGE_WIDTH };
  const picStyles = isValidUri
    ? styles.profileImage
    : [styles.placeholderImage, placeholderImageStyle];
  const picUri = isValidUri ? sourceUri : PLACEHOLDER_IMAGE_URL;

  return (
    <Image
      resizeMethod="scale"
      resizeMode="contain"
      source={{ uri: picUri }}
      style={picStyles}
    />
  );
};

export default ImageTile;
