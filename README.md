# Meeting App Demo Shell

一个客户交付版的最小会议壳 demo repo。

## 环境变量

复制 `.env.example` 到 `.env`，并填写：

- `REACT_APP_AGORA_APP_ID`
- `REACT_APP_AGORA_APP_TOKEN_DOMAIN`
- 可选 `REACT_APP_AGORA_APP_SDK_DOMAIN`
- 可选 `REACT_APP_AGORA_APP_CERTIFICATE`

## 本地运行

```bash
yarn install
yarn dev
```

## 互通说明

该仓库默认兼容现有 demo 的 `App ID` 和 token server，只要 `.env` 中复用相同配置即可。
