import { Stack } from '@components';
import { AppleSignInButton } from './AppleSignInButton';
import { GoogleSignInButton } from './GoogleSignInButton';

import { dimensions } from '@foundation';

const SocialLoginButtons = () => {
  return (
    <Stack gap={dimensions[3]}>
      {/* Apple Login Button */}
      <AppleSignInButton />

      {/* Google Login Button */}
      <GoogleSignInButton />
    </Stack>
  );
};

export { SocialLoginButtons };
