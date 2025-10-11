import { useEffect, useState } from 'react';
import Tile from '../../../Tile';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { PauseAccountIcon } from '@components';
import { dimensions } from '@foundation';

const PauseAccountTile = () => {
  const { mutateAsync } = useUserDetailsMutation();
  const { data } = useUserDetailsQuery({
    select: (data) => data.pauseStatus,
  });
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    if (!data) {
      setIsEnabled(false);
    } else {
      setIsEnabled(data);
    }
  }, [data]);

  const onChange = async (pause: boolean) => {
    mutateAsync({ pauseStatus: pause });
    setIsEnabled(pause);
  };
  return (
    <Tile
      description="Hide your profile from new people. You can still chat with current matches and swipe memes. "
      icon={<PauseAccountIcon size={dimensions[5]} />}
      isEnabled={isEnabled}
      title="Pause Account"
      onChange={onChange}
    />
  );
};

export default PauseAccountTile;
