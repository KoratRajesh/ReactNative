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
      description="Your profile will not be shown to new people. You can still swipe memes and chat with your existing matches. "
      icon={<PauseAccountIcon size={dimensions[5]} />}
      isEnabled={isEnabled}
      title="Pause Account"
      onChange={onChange}
    />
  );
};

export default PauseAccountTile;
