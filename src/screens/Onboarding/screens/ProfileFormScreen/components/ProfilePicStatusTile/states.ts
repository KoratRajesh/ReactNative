import { Image } from 'react-native';

import { OnboardingScreenRoutes } from '@routes';

import { colors } from '@foundation';

// TODO: Add `satisfies ButtonStates` to `buttonStates` after Prettier upgrade.
// import { ButtonStates } from './types';

const NO_IMAGE_ICON =
  'https://res.cloudinary.com/schmooze/image/upload/v1668711663/react-native-app/Onboarding%20Screen/Profile%20Pic%20Status%20Icons/no-profile-pic-icon.webp';
const UPLOADING_ICON =
  'https://res.cloudinary.com/schmooze/image/upload/v1668711663/react-native-app/Onboarding%20Screen/Profile%20Pic%20Status%20Icons/uploading-profile-pic-icon.webp';
const APPROVED_ICON =
  'https://res.cloudinary.com/schmooze/image/upload/v1668711663/react-native-app/Onboarding%20Screen/Profile%20Pic%20Status%20Icons/approved-profile-pic-icon.webp';
const REJECTED_ICON =
  'https://res.cloudinary.com/schmooze/image/upload/v1668711663/react-native-app/Onboarding%20Screen/Profile%20Pic%20Status%20Icons/rejected-profile-pic-icon.webp';

Image.prefetch(NO_IMAGE_ICON);
Image.prefetch(UPLOADING_ICON);
Image.prefetch(APPROVED_ICON);
Image.prefetch(REJECTED_ICON);

// TODO: Add proper routes.
const states = {
  noImage: {
    title: 'Upload a photo with your face',
    iconUrl: NO_IMAGE_ICON,
    iconWidth: 35,
    iconAspectRatio: 35 / 39,
    isIconAnimated: false,
    tileColor: colors.flashWhite,
    button: {
      title: 'Community Guidelines',
      colorScheme: 'black',
      route: OnboardingScreenRoutes.Guidelines,
      params: { hasInvalidProfilePic: false },
    },
  },
  uploading: {
    title: 'Uploading...',
    iconUrl: UPLOADING_ICON,
    iconWidth: 42,
    iconAspectRatio: 1 / 1,
    isIconAnimated: true,
    tileColor: colors.flashWhite,
  },
  approved: {
    title: 'Awesome! this photo looks perfect',
    iconUrl: APPROVED_ICON,
    iconWidth: 33.23,
    iconAspectRatio: 33.23 / 33,
    isIconAnimated: false,
    tileColor: colors.aquamarineGreenLight,
  },
  rejected: {
    title: 'Uh-oh! Something went wrong',
    iconUrl: REJECTED_ICON,
    iconWidth: 32,
    iconAspectRatio: 1 / 1,
    isIconAnimated: false,
    tileColor: colors.redAccent,
    button: {
      title: 'What just happened',
      colorScheme: 'purple',
      route: OnboardingScreenRoutes.Guidelines,
      params: { hasInvalidProfilePic: true },
    },
  },
};

export { states };
