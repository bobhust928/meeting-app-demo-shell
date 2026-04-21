# Meeting Shell

一个面向客户交付的独立最小会议壳仓库，保留首页到进房的稳定主链路，适合直接接入现有会控环境。

## 环境变量

复制 `.env.example` 到 `.env`，并填写现有环境中的配置：

- `REACT_APP_AGORA_APP_ID`
- `REACT_APP_AGORA_APP_TOKEN_DOMAIN`
- 可选 `REACT_APP_AGORA_APP_SDK_DOMAIN`
- 可选 `REACT_APP_AGORA_APP_CERTIFICATE`

仓库已附带一个可直接联调的 `.env.example` 样例，其中 token server / SDK domain 默认指向当前已验证可用的测试环境；如果你有自己的环境，直接替换成对应域名即可。

## 本地运行

```bash
yarn install
yarn dev
```

## Electron 运行

```bash
yarn dev:electron
```

## 互通说明

该仓库默认兼容现有 `App ID` 和 token server。

- 当前壳层继续读取既有环境变量命名，因此可以直接复用已有配置。
- 如果现网已提供 token 服务，只需在 `.env` 中填入相同域名即可完成接入。
- 页面文案与元数据已清理为客户交付版本，不改变原有进房功能链路。
