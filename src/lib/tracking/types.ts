/**
 * 埋点监控模块类型定义
 */

/**
 * 上报配置
 */
export interface TrackingConfig {
  /** 应用ID */
  appid: string;
  /** 网站ID */
  websiteId?: string;
  /** 获取埋点字典 Key 的接口 */
  getKeysApi?: string;
  /** 页面ID */
  pageId: string;
  /** 页面路径 */
  path: string;
  /** 用户ID */
  zuid?: string;
  /** 用户组ID */
  userGid?: string;
  /** 区域代码 */
  district?: string;
  /** 应用版本 */
  appver?: string;
  /** 渠道 */
  ch?: string;
  /** 上报URL（可选，会覆盖全局配置） */
  url?: string;
  /** 业务用户信息（JSON字符串，包含userId/userName/tenantId） */
  businessUser?: string | null;
  /** 自定义上报方法 */
  reportFunction?: (url: string, data: TrackingData[], config: TrackingConfig) => Promise<any>;
  /** 成功回调 */
  success?: (data: any) => void;
  /** 失败回调 */
  error?: (error: any) => void;
  /** 其他上报回调 */
  otherUpload?: (data: TrackingData[]) => void;
}

/**
 * 模块配置
 */
export interface ModuleConfig {
  /** 存储前缀 */
  storePrefix?: string;
  /** 输入框数据存储key */
  inputStoreKey?: string;
  /** 按钮数据存储key */
  buttonStoreKey?: string;
  /** 上报URL */
  reportUrl?: string;
  /** 是否开启上报 */
  enabled?: boolean;
  /** 是否加密 */
  isEncryption?: boolean;
  /** 公钥 */
  publicKeys?: string;
  /** 私钥 */
  privateKeys?: string;
  /** H5版本号 */
  h5appver?: string;
  /** 用户ID存储key名称 */
  ugidName?: string;
  /** Token ID存储key名称 */
  tokenIdName?: string;
  /** 追踪配置 */
  tracking?: {
    /** 是否开启输入框监听 */
    enabledInput?: boolean;
    /** 是否开启按钮监听 */
    enabledButton?: boolean;
    /** 是否开启页面路由监听 */
    enabledRoute?: boolean;
    /** 最大向上查找层级 */
    maxParentLevel?: number;
    /** 支持的输入框类型 */
    inputTypes?: string[];
    /** 输入框标识类型 */
    inputIdType?: string;
    /** 按钮标识类型 */
    buttonIdType?: string;
  };
  /** 重试配置 */
  retry?: {
    /** 是否开启重试机制 */
    enabled?: boolean;
    /** 最大重试次数 */
    maxRetries?: number;
    /** 重试延迟（毫秒） */
    retryDelay?: number;
    /** 最大队列长度 */
    maxQueueLength?: number;
    /** 队列存储key */
    queueKey?: string;
    /** 达到最大重试次数后暂停重试的时间（毫秒） */
    suspendRetryAfterMax?: number;
    /** 轮询检查间隔时间（毫秒） */
    pollInterval?: number;
  };
  /** 缓存配置 */
  cache?: {
    /** 防抖延迟（毫秒） */
    debounceDelay?: number;
    /** 定时强制保存间隔（毫秒） */
    forceSaveInterval?: number;
  };
  /** 批量上报配置 */
  batchReport?: {
    /** 是否开启批量上报 */
    enabled?: boolean;
    /** 最大上报条数 */
    maxCount?: number;
  };
}

/**
 * 输入框行为数据
 */
export interface InputTrackingData {
  /** 元素ID */
  eleId: string;
  /** 开始时间戳（毫秒） */
  startTime: number;
  /** 结束时间戳（毫秒） */
  endTime: number;
  /** 停留时间（毫秒） */
  stayTime: number;
  /** 输入行为记录 */
  val: string;
}

/**
 * 按钮点击数据
 */
export interface ButtonTrackingData {
  /** 消息ID */
  mid: string;
  /** 元素ID */
  eleId: string;
  /** 点击时间 */
  clickTime: string;
}

/**
 * 上报数据
 */
export interface TrackingData {
  /** 消息ID */
  mid: string;
  /** 元素ID */
  eleId: string;
  /** 开始时间戳 */
  startTime?: number;
  /** 结束时间戳 */
  endTime?: number;
  /** 停留时间 */
  stayTime?: number;
  /** 输入行为记录 */
  val?: string;
  /** 点击时间 */
  clickTime?: string;
  /** 应用ID */
  appid: string;
  /** 页面ID */
  pageId: string;
  /** 页面路径 */
  path: string;
  /** 事件类型 */
  event: string;
  /** 创建时间 */
  ctime: number;
  /** 用户ID */
  zuid?: string;
  /** 用户代理 */
  ua: string;
  /** 版本号 */
  version: string;
  /** 应用版本 */
  appver?: string;
  /** 用户组ID */
  ugid?: string;
  /** 区域代码 */
  district?: string;
  /** 渠道 */
  ch?: string;
  /** Token ID */
  tokenId?: string;
  /** 会话ID */
  sessionId: string;
  /** 平台 */
  platform: string;
}

