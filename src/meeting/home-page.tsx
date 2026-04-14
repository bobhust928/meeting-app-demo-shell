import { REACT_APP_AGORA_APP_CERTIFICATE } from '../env';
import { RtmRole, RtmTokenBuilder } from 'agora-access-token';
import { FormEvent, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { fetchRoomCredential, resolveTokenDomain } from './api';
import { meetingCopy } from './copy';
import { createMeetingOptions, validateMeetingForm } from './form-state';
import { buildMeetingLaunchConfig, resolveEnvironmentSummary } from './launch-config';
import { makeInitialFormState, writeLaunchConfig } from './storage';
import {
  MEETING_SCENE_TYPE,
  MeetingEnvironmentSummary,
  MeetingFieldErrors,
  MeetingFormState,
  MeetingPageFormState,
  MeetingRegion,
  MeetingRole,
} from './types';

const md5: (value: string) => string = require('js-md5');

type MeetingHomePageViewProps = {
  form: MeetingPageFormState;
  options: ReturnType<typeof createMeetingOptions>;
  errors: MeetingFieldErrors;
  environmentSummary: MeetingEnvironmentSummary;
  submitting: boolean;
  onFieldChange: <K extends keyof MeetingPageFormState>(
    field: K,
    value: MeetingPageFormState[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

type MeetingHomePageHistory = {
  push: (path: string) => void;
};

type LaunchMeetingHomePageDeps = {
  fetchCredential?: typeof fetchRoomCredential;
  buildLaunchConfig?: typeof buildMeetingLaunchConfig;
  writeConfig?: typeof writeLaunchConfig;
  buildRtmToken?: typeof RtmTokenBuilder.buildToken;
  certificate?: string;
};

const hasErrors = (errors: MeetingFieldErrors) =>
  Object.values(errors).some(Boolean);

const buildCredentialPayload = (form: MeetingPageFormState) => {
  const roleType = Number(form.roleType);

  return {
    roleType,
    userUuid: `${md5(form.userName.trim())}${roleType}`,
    roomUuid: `${md5(form.roomName.trim())}${MEETING_SCENE_TYPE}`,
  };
};

export const validateMeetingHomePageSubmission = ({
  form,
  tokenHost,
}: {
  form: MeetingPageFormState;
  tokenHost: string;
}): MeetingFieldErrors => {
  const fieldErrors = validateMeetingForm(form);

  if (hasErrors(fieldErrors)) {
    return fieldErrors;
  }

  if (!tokenHost) {
    return { environment: meetingCopy.tokenDomainMissing };
  }

  return {};
};

export const launchMeetingHomePage = ({
  form,
  history,
  deps,
}: {
  form: MeetingPageFormState;
  history: MeetingHomePageHistory;
  deps?: LaunchMeetingHomePageDeps;
}): Promise<MeetingFieldErrors> => {
  const {
    fetchCredential = fetchRoomCredential,
    buildLaunchConfig = buildMeetingLaunchConfig,
    writeConfig = writeLaunchConfig,
    buildRtmToken = RtmTokenBuilder.buildToken,
    certificate = REACT_APP_AGORA_APP_CERTIFICATE,
  } = deps || {};

  const { roleType, roomUuid, userUuid } = buildCredentialPayload(form);

  return fetchCredential({
    region: form.region,
    roomUuid,
    userUuid,
    role: roleType,
  })
    .then((credential) => {
      const launchConfig = buildLaunchConfig({ form, credential });

      if (certificate) {
        launchConfig.rtmToken = buildRtmToken(
          launchConfig.appId,
          certificate,
          launchConfig.userUuid,
          RtmRole.Rtm_User,
          0,
        );
      }

      writeConfig(launchConfig);
      history.push('/launch');

      return {};
    })
    .catch((submitError) => ({
      environment:
        submitError instanceof Error ? submitError.message : '进入会议失败',
    }));
};

export const MeetingHomePageView = ({
  form,
  options,
  errors,
  environmentSummary,
  submitting,
  onFieldChange,
  onSubmit,
}: MeetingHomePageViewProps) => {
  return (
    <div className="meeting-home">
      <section className="meeting-hero">
        <div className="meeting-hero-copy">
          <span className="meeting-badge">{meetingCopy.badge}</span>
          <h1>{meetingCopy.heroTitle}</h1>
          <p>{meetingCopy.heroBody}</p>
          <ul className="meeting-points">
            {meetingCopy.heroPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <div className="meeting-note">
          <div>
            <span className="meeting-card-kicker">{meetingCopy.environmentTitle}</span>
            <h2>{meetingCopy.environmentTitle}</h2>
          </div>

          <div className="meeting-status-grid">
            <article className="meeting-status-card">
              <span className="meeting-status-label">{meetingCopy.environmentSdk}</span>
              <strong className="meeting-status-value">{environmentSummary.sdkHost}</strong>
            </article>

            <article className="meeting-status-card">
              <span className="meeting-status-label">{meetingCopy.environmentToken}</span>
              <strong className="meeting-status-value">
                {environmentSummary.tokenHost}
              </strong>
              <span
                className={`meeting-status-pill${
                  environmentSummary.tokenReady
                    ? ' meeting-status-pill--ready'
                    : ' meeting-status-pill--pending'
                }`}>
                {environmentSummary.tokenReady ? '已就绪' : '待配置'}
              </span>
            </article>
          </div>

          {errors.environment ? (
            <div className="meeting-error meeting-error--inline" role="alert">
              {errors.environment}
            </div>
          ) : null}
        </div>
      </section>

      <section className="meeting-panel">
        <div className="meeting-card">
          <div className="meeting-card-header">
            <div>
              <p className="meeting-card-kicker">{meetingCopy.badge}</p>
              <h2>{meetingCopy.configTitle}</h2>
            </div>
            <p>{meetingCopy.configBody}</p>
          </div>

          <form className="meeting-form" onSubmit={onSubmit}>
            <label>
              <span>{meetingCopy.roomName}</span>
              <input
                value={form.roomName}
                onChange={(event) => onFieldChange('roomName', event.target.value)}
                placeholder={meetingCopy.roomPlaceholder}
              />
              {errors.roomName ? (
                <span className="meeting-field-error" role="alert">
                  {errors.roomName}
                </span>
              ) : null}
            </label>

            <div className="meeting-grid">
              <label>
                <span>{meetingCopy.userName}</span>
                <input
                  value={form.userName}
                  onChange={(event) => onFieldChange('userName', event.target.value)}
                  placeholder={meetingCopy.userPlaceholder}
                />
                {errors.userName ? (
                  <span className="meeting-field-error" role="alert">
                    {errors.userName}
                  </span>
                ) : null}
              </label>

              <label>
                <span>{meetingCopy.roleType}</span>
                <select
                  value={form.roleType}
                  onChange={(event) =>
                    onFieldChange('roleType', event.target.value as MeetingRole)
                  }>
                  {options.roles.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="meeting-grid">
              <label>
                <span>{meetingCopy.region}</span>
                <select
                  value={form.region}
                  onChange={(event) =>
                    onFieldChange('region', event.target.value as MeetingRegion)
                  }>
                  {options.regions.map((region) => (
                    <option key={region.value} value={region.value}>
                      {region.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>{meetingCopy.duration}</span>
                <select
                  value={form.duration}
                  onChange={(event) =>
                    onFieldChange(
                      'duration',
                      event.target.value as MeetingFormState['duration'],
                    )
                  }>
                  {options.durations.map((duration) => (
                    <option key={duration.value} value={duration.value}>
                      {duration.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button className="meeting-primary-button" type="submit" disabled={submitting}>
              {submitting ? meetingCopy.launching : meetingCopy.launch}
            </button>
          </form>

          <p className="meeting-footer">{meetingCopy.footer}</p>
        </div>
      </section>
    </div>
  );
};

export const MeetingHomePage = () => {
  const history = useHistory();
  const [form, setForm] = useState<MeetingPageFormState>(() => makeInitialFormState());
  const [errors, setErrors] = useState<MeetingFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const options = createMeetingOptions();
  const tokenHost = resolveTokenDomain(form.region);
  const environmentSummary = resolveEnvironmentSummary(tokenHost);

  const updateField = <K extends keyof MeetingPageFormState>(
    field: K,
    value: MeetingPageFormState[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => {
      const next = { ...current };

      if (field === 'roomName') {
        delete next.roomName;
      }

      if (field === 'userName') {
        delete next.userName;
      }

      if (field === 'region') {
        delete next.environment;
      }

      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const nextErrors = validateMeetingHomePageSubmission({ form, tokenHost });

    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const launchErrors = await launchMeetingHomePage({
        form,
        history,
      });

      if (hasErrors(launchErrors)) {
        setErrors(launchErrors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MeetingHomePageView
      form={form}
      options={options}
      errors={errors}
      environmentSummary={environmentSummary}
      submitting={submitting}
      onFieldChange={updateField}
      onSubmit={handleSubmit}
    />
  );
};
