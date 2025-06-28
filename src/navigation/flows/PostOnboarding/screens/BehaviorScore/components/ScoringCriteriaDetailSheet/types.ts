import {
  MemeSwipeSection,
  ProfileQualitySection,
  TrustSafetySection,
} from '@api/v2/users/behaviourScore/types';
import { ScoringCriteriaType } from '../../types';

export interface Props {
  onClose: () => void;
  type: ScoringCriteriaType;
  typeData?: ProfileQualitySection | MemeSwipeSection | TrustSafetySection;
}
