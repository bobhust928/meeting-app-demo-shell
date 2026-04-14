import { createMeetingOptions, validateMeetingForm } from '../form-state';
import { MeetingFormState } from '../types';

describe('meeting form state', () => {
  const baseForm: MeetingFormState = {
    roomName: '晨会演示房间',
    userName: '张三',
    roleType: '1',
    region: 'CN',
    duration: '30',
  };

  it('returns field errors for blank values', () => {
    expect(
      validateMeetingForm({
        ...baseForm,
        roomName: '',
        userName: '',
      }),
    ).toEqual({
      roomName: '房间名称不能为空',
      userName: '用户昵称不能为空',
    });
  });

  it('builds Chinese-only options for the demo form', () => {
    const options = createMeetingOptions();

    expect(options.roles.map((item) => item.label)).toEqual([
      '主持人',
      '参会人',
      '协作者',
    ]);
    expect(options.regions.map((item) => item.label)).toEqual([
      '中国',
      '北美',
      '欧洲',
      '亚太',
    ]);
    expect(options.durations.map((item) => item.label)).toEqual([
      '30 分钟',
      '60 分钟',
      '90 分钟',
    ]);
  });
});
