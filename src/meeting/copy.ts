export const DEMO_LANGUAGE = 'zh' as const;

export const meetingCopy = {
  badge: 'MEETING APP',
  heroTitle: '让会议演示第一屏像产品，而不是样板页',
  heroBody:
    '基于 FCR Scene UI 的会议演示入口，保留稳定进房主链路，并把首页体验打磨到适合当天展示的产品状态。',
  heroPoints: [
    '进房主链路清晰稳定，可重复演示',
    '首页展示产品感，启动过程展示确定性',
    '当前壳层后续可迁回正式主链路',
  ],
  configTitle: '进入会议',
  configBody: '填写必要信息后即可进入会议。所有演示界面默认使用中文。',
  roomName: '房间名称',
  userName: '用户昵称',
  roleType: '参会角色',
  region: '服务区域',
  duration: '会议时长',
  roomPlaceholder: '请输入 6-50 位房间名称',
  userPlaceholder: '请输入 3-25 位昵称',
  launch: '进入会议',
  launching: '正在准备会议...',
  back: '返回首页',
  roomErrorEmpty: '房间名称不能为空',
  roomErrorLimit: '房间名称长度需要在 6 到 50 个字符之间',
  userErrorEmpty: '用户昵称不能为空',
  userErrorLimit: '用户昵称长度需要在 3 到 25 个字符之间',
  tokenDomainMissing: '缺少 token 服务域名配置，无法继续启动。',
  environmentTitle: '准备状态',
  environmentSdk: 'SDK 服务',
  environmentToken: 'Token 服务',
  footer: '本页为今天的会议演示入口，优先保证展示效果和稳定进房。',
  optionLabels: {
    roles: ['主持人', '参会人', '协作者'] as const,
    regions: ['中国', '北美', '欧洲', '亚太'] as const,
    durations: ['30 分钟', '60 分钟', '90 分钟'] as const,
  },
} as const;
