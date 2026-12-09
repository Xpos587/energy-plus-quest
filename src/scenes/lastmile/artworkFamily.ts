import type { SceneContext } from '../types';

const lastmileRigRevision = 'scene-art/lastmile-family-v1/revision-33';
// revision-21: tundra flight (parcel/boat), one pipe-carrier plate and a calmer rover-boat, approved 18.11.
const lastmileTundraRevision = 'scene-art/lastmile-family-v1/revision-21';
// revision-22: revision-21 flights with the white «3» on the Mi-8 nose and a regenerated rover-boat (.tmp-work/s5-r22).
const lastmileRevision22 = 'scene-art/lastmile-family-v1/revision-22';

export function lastmileChoiceImage() {
  return 'scene-art/lastmile-family-v1/revision-34/choice-wide.webp';
}

export function lastmileFlightImage(context: SceneContext) {
  const gift = context.parcel === 'boat' ? 'boat' : 'parcel';
  const recipient = context.recipient === 'arseniy' ? '-arseniy' : '';
  return `${lastmileRigRevision}/flight-${gift}${recipient}-tall.webp`;
}

// revision-19 (03.12: robot-parcel-bow — объемный бант, правка Гриши): sunny closeups approved 16.11 (rover, ground helicopter, robot) on the R5 bog/tundra; one rover plate for all recipients.
const lastmileOutcomeRevision = 'scene-art/lastmile-family-v1/revision-19';

export function lastmileOutcomeImage(option: string, context: SceneContext) {
  const boat = context.parcel === 'boat';
  switch (option) {
    case 'rover':
      return boat ? `${lastmileRevision22}/rover-boat.webp` : `${lastmileOutcomeRevision}/rover-parcel.webp`;
    case 'pipe-carrier':
      return `${lastmileTundraRevision}/pipe-carrier-tall.webp`;
    case 'helicopter':
      if (context.recipient === 'arseniy') return lastmileFlightImage(context);
      return `${lastmileOutcomeRevision}/ground-${context.recipient === 'khor' ? 'khor-' : boat ? '' : 'alva-'}${boat ? 'boat' : 'parcel'}.webp`;
    case 'robot':
      return `${lastmileOutcomeRevision}/robot-${boat ? 'boat' : 'parcel-bow'}.webp`;
    default:
      return undefined;
  }
}
