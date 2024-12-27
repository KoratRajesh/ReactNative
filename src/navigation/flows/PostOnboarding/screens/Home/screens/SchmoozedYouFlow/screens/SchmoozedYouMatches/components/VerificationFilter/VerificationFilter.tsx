import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BottomModal, BottomModalRef, StyledText, TickIcon } from '@components';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import { colors } from '@foundation';
import {
  SYFiltersData,
  useFetchSYFilters,
  useSchmoozedYouMatchesV2,
  useUpdateSYFilters,
  useUserDetailsQuery,
} from '@hooks';

import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { useCallback, useRef } from 'react';
import VerificationModal from '../VerificationModal';

const VerificationFilter = () => {
  const { data: onlyVerifiedProfiles } = useFetchSYFilters({
    select: (data) => data.onlyVerifiedProfiles,
  });
  const { mutate: updateSYFilters } = useUpdateSYFilters();

  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const { refetch } = useSchmoozedYouMatchesV2();
  const queryClient = useQueryClient();
  const verificationModalRef = useRef<BottomModalRef>(null);

  const onPressCheckbox = useCallback(() => {
    if (verificationState !== 'VERIFIED') {
      queryClient.setQueryData<SYFiltersData>(
        QueryKeyGenerator.SyFilters(),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            onlyVerifiedProfiles: !prev.onlyVerifiedProfiles,
          };
        }
      );
      setTimeout(() => {
        refetch();
        updateSYFilters({
          payload: {
            only_verified_profiles: !onlyVerifiedProfiles,
          },
        });
      }, 500);
    } else {
      verificationModalRef.current?.present();
    }
  }, [
    onlyVerifiedProfiles,
    queryClient,
    refetch,
    updateSYFilters,
    verificationState,
  ]);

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
        isSelected={onlyVerifiedProfiles ?? false}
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
