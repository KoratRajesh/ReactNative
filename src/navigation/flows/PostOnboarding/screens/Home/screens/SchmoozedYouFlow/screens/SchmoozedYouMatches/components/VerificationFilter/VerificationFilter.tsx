import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BottomModal, BottomModalRef, StyledText, TickIcon } from '@components';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import { colors } from '@foundation';
import {
  SchmoozedYouCacheData,
  useSchmoozedYouCache,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
} from '@hooks';

import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { useCallback, useRef } from 'react';
import VerificationModal from '../VerificationModal';

const VerificationFilter = () => {
  const { data: isVerificationFilterEnabled } = useSchmoozedYouCache({
    select: (data) => data.isVerificationFilterEnabled,
  });

  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const { refetch } = useSchmoozedYouMatchesV2();
  const queryClient = useQueryClient();
  const verificationModalRef = useRef<BottomModalRef>(null);

  const onPressCheckbox = useCallback(() => {
    if (verificationState === 'VERIFIED') {
      queryClient.setQueryData<SchmoozedYouCacheData>(
        QueryKeyGenerator.SchmoozedYouCache(),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            isVerificationFilterEnabled: !prev.isVerificationFilterEnabled,
          };
        }
      );
      setTimeout(() => {
        refetch();
      }, 500);
    } else {
      verificationModalRef.current?.present();
    }
  }, [queryClient, refetch, verificationState]);

  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
        style={styles.verifyBadge}
      />
      <StyledText style={styles.text} variant="b2-m">
        See verified profiles only
      </StyledText>
      <Checkbox
        icon={<TickIcon color={colors.common.white} />}
        isSelected={isVerificationFilterEnabled ?? false}
        onPress={onPressCheckbox}
      />
      <BottomModal ref={verificationModalRef}>
        <VerificationModal
          onClose={() => verificationModalRef.current?.dismiss()}
        />
      </BottomModal>
    </View>
  );
};

export default VerificationFilter;
