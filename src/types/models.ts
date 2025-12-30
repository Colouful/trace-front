// 数据模型类型定义
// 这些类型应该与后端API返回的数据结构匹配
// 不依赖任何ORM或数据库相关库

export interface Website {
  id: string;
  userId: string;
  teamId?: string;
  name: string;
  domain?: string;
  shareId?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt?: Date | string;
  resetAt?: Date | string;
  [key: string]: any;
}

export interface Team {
  id: string;
  name: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt?: Date | string;
  [key: string]: any;
}

export interface Link {
  id: string;
  websiteId: string;
  name: string;
  url: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt?: Date | string;
  [key: string]: any;
}

export interface Pixel {
  id: string;
  websiteId: string;
  name: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt?: Date | string;
  [key: string]: any;
}

export interface User {
  id: string;
  username: string;
  role: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt?: Date | string;
  [key: string]: any;
}

export interface Session {
  id: string;
  websiteId: string;
  sessionId: string;
  createdAt: Date | string;
  [key: string]: any;
}

