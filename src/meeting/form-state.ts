import { meetingCopy } from './copy';
import {
  MeetingFieldErrors,
  MeetingFormState,
  MeetingOption,
  MeetingRegion,
  MeetingRole,
} from './types';

const ROLE_VALUES: MeetingRole[] = ['1', '2', '3'];
const REGION_VALUES: MeetingRegion[] = ['CN', 'NA', 'EU', 'AP'];
const DURATION_VALUES: MeetingFormState['duration'][] = ['30', '60', '90'];

export const createMeetingOptions = (): {
  roles: MeetingOption<MeetingRole>[];
  regions: MeetingOption<MeetingRegion>[];
  durations: MeetingOption<MeetingFormState['duration']>[];
} => {
  const { optionLabels } = meetingCopy;

  return {
    roles: ROLE_VALUES.map((value, index) => ({
      value,
      label: optionLabels.roles[index],
    })),
    regions: REGION_VALUES.map((value, index) => ({
      value,
      label: optionLabels.regions[index],
    })),
    durations: DURATION_VALUES.map((value, index) => ({
      value,
      label: optionLabels.durations[index],
    })),
  };
};

export const validateMeetingForm = (
  form: MeetingFormState,
): MeetingFieldErrors => {
  const roomName = form.roomName.trim();
  const userName = form.userName.trim();
  const errors: MeetingFieldErrors = {};

  if (!roomName) {
    errors.roomName = meetingCopy.roomErrorEmpty;
  } else if (roomName.length < 6 || roomName.length > 50) {
    errors.roomName = meetingCopy.roomErrorLimit;
  }

  if (!userName) {
    errors.userName = meetingCopy.userErrorEmpty;
  } else if (userName.length < 3 || userName.length > 25) {
    errors.userName = meetingCopy.userErrorLimit;
  }

  return errors;
};
