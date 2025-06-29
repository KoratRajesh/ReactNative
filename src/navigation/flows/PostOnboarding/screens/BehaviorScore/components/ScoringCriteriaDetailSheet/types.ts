import {
  MemeSwipeSection,
  ProfileQualitySection,
  TrustSafetySection,
} from '@api/v2/users/behaviourScore/types';
import { ScoringCriteriaType } from '../../types';

export interface Props {
  onTapScore: () => void;
  onClose: () => void;
  type: ScoringCriteriaType;
  typeData?: ProfileQualitySection | MemeSwipeSection | TrustSafetySection;
}
