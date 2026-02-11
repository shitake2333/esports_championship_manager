# 公共模块设计 (Common Module Design)

## 1. 模块概述
**功能描述**: 提供系统通用的基础服务，供其他业务模块调用。
**主要特性**:
- **文件上传**: 统一的文件上传服务 (Local/S3/OSS)。
- **工具服务**: 通用工具函数或服务。

## 2. 接口设计 (API Design)
> 对应文件: `server/src/modules/common/common.controller.ts`

### 2.1 接口列表
| 方法 | 路径 | 描述 | 权限 |
|:---|:---|:---|:---|
| POST | /common/upload | 上传文件 (图片/图标) | Authenticated |

### 2.2 请求/响应示例
**Request**:
- `Content-Type`: `multipart/form-data`
- `file`: (Binary Data)

**Response**:
```json
{
  "url": "/uploads/images/uuid-filename.jpg",
  "filename": "uuid-filename.jpg",
  "mimetype": "image/jpeg"
}
```

## 3. 后端逻辑 (Backend Logic)
> 对应文件: `server/src/modules/common/upload.service.ts`

### 3.1 存储策略
- **初期 (MVP)**: 本地磁盘存储 (`server/uploads/`)，通过 Nginx 或 NestJS Static Assets 服务静态文件。
- **后期**: 抽象 `IStorageProvider` 接口，支持切换到 AWS S3 / Aliyun OSS。

### 3.2 安全限制
- **文件类型**: 仅允许图片 (`image/jpeg`, `image/png`, `image/webp`)。
- **大小限制**: Max 5MB。
- **文件名**: 使用 UUID 重命名，防止覆盖和文件名注入。

## 4. 前端集成
- **组件**: `CommonUpload` (通用上传组件)，封装 Axios 上传逻辑和进度显示。
- **使用方**:
    - `admin/GameIconUpload.vue` (调用 CommonUpload)
    - `user/AvatarUpload.vue` (调用 CommonUpload)
