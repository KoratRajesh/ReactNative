import { View } from 'react-native';
import { StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import { useCallback, useEffect, useRef } from 'react';
import { Compliment } from '@types';
import { useUpdateComplimentData } from '../../hooks';

const Interests = ({ interests, gender }: Props) => {
  const { updateComplimentData } = useUpdateComplimentData();
  const firstTimeRef = useRef(true);
  const setComplimentData = useCallback(() => {
    const compliment: Omit<Compliment, 'message'> = {
      complimentedOnAsset: {
        id: 0,
      },
      section: 'USER_INTERESTS',
      version: 2,
      meta: {
        userInterests: {
          interests: interests.map((item) => ({
            id: item.id,
            displayName: item.displayName,
            categoryId: item.categoryId,
          })),
        },
      },
    };
    updateComplimentData(compliment);
  }, [interests, updateComplimentData]);

  useEffect(() => {
    if (interests.length > 0 && firstTimeRef.current) {
      setComplimentData();
      firstTimeRef.current = false;
    }
  }, [interests.length, setComplimentData]);

  const title =
    gender === 'Non-Binary'
      ? 'Their interests!'
      : gender === 'Female'
      ? 'Her interests!'
      : 'His interests!';

  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrap}>
        <StyledText variant="h4">{title}</StyledText>
        <View style={styles.chipWrap}>
          {interests.map((item) => (
            <View key={item.id} style={styles.chipInside}>
              <StyledText style={styles.chipText} variant="b2-m">
                {item.displayName}
              </StyledText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default Interests;
