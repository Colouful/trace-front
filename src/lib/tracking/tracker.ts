/**
 * 埋点监控追踪模块
 */

import { config } from "./config";
import { getObjectType, isNullOrEmpty } from "./utils";
import {
  getAcquisitionData,
  saveAcquisitionData,
  getAcquisitionClickData,
  saveAcquisitionClickData,
} from "./storage";
import { uploadInputData, uploadClickData } from "./upload";
import type { TrackingConfig } from "./types";

// 记录向上查找次数，document触发click置为0
let searchLevel = 0;

// 已绑定事件的元素集合（防止重复绑定）
const boundElements = new Map<string, HTMLElement>();
const TRACKING_KEYS_PREFIX = "TRACKING_KEYS_";

function isEventKeyAllowed(eleId: string, postConfig: TrackingConfig): boolean {
  const websiteId = postConfig?.websiteId;
  if (!websiteId) {
    return true;
  }

  const keys = localStorage.getItem(`${TRACKING_KEYS_PREFIX}${websiteId}`);
  if (keys) {
    let keyGroups: {
      activeKeys: string[];
      deprecateKeys: string[];
      archivedKeys: string[];
      draftKeys: string[];
    } | null = null;

    try {
      const parsed = JSON.parse(keys);
      if (Array.isArray(parsed)) {
        keyGroups = {
          activeKeys: parsed,
          deprecateKeys: [],
          archivedKeys: [],
          draftKeys: [],
        };
      } else if (parsed && typeof parsed === "object") {
        keyGroups = {
          activeKeys: Array.isArray(parsed.activeKeys) ? parsed.activeKeys : [],
          deprecateKeys: Array.isArray(parsed.deprecateKeys)
            ? parsed.deprecateKeys
            : [],
          archivedKeys: Array.isArray(parsed.archivedKeys)
            ? parsed.archivedKeys
            : [],
          draftKeys: Array.isArray(parsed.draftKeys) ? parsed.draftKeys : [],
        };
      }
    } catch (error) {
      console.error("埋点字典解析失败:", error);
      return true;
    }

    if (!keyGroups) {
      return true;
    }

    if (keyGroups.activeKeys.includes(eleId)) {
      return true;
    }

    let statusLabel = "";
    if (keyGroups.deprecateKeys.includes(eleId)) {
      statusLabel = "已停用";
    } else if (keyGroups.archivedKeys.includes(eleId)) {
      statusLabel = "已删除";
    } else if (keyGroups.draftKeys.includes(eleId)) {
      statusLabel = "未上线";
    }

    const type = eleId.startsWith("aci") ? "输入框" : "按钮";
    const statusPrefix = statusLabel ? `【${statusLabel}】` : "";
    console.error(
      `${statusPrefix}埋点字典中不存在该【${type}】事件, 事件id: 【${eleId}】\n  请联系产品在百观埋点系统进行配置！！！`,
    );
    return false;
  }
  return true;
}

/**
 * 向上查找上报节点
 */
export function getNearestParent(
  node: HTMLElement | null,
  idType: string,
): HTMLElement | null {
  if (!node) return null;

  const dataZybd = node.getAttribute("data-zybd");
  if (dataZybd && dataZybd.indexOf(idType) > -1) {
    return node;
  }

  searchLevel++;
  const parentNode = node.parentElement;

  if (!parentNode || getObjectType(parentNode) === getObjectType(document)) {
    return null;
  }

  if (searchLevel <= config.tracking.maxParentLevel) {
    return getNearestParent(parentNode, idType);
  }

  return null;
}

/**
 * 存储输入框操作信息
 */
export function storeInputTracking(
  eleId: string,
  element: HTMLInputElement | HTMLTextAreaElement,
  type: "0" | "1" | "2", // 0:input, 1:focus, 2:blur
  postConfig: TrackingConfig,
): void {
  const acquisitionData = getAcquisitionData();
  let idData = acquisitionData[eleId];
  const now = Date.now();

  if (isNullOrEmpty(idData)) {
    // 首次记录
    idData = {
      eleId,
      startTime: now,
      endTime: now,
      stayTime: 0,
      val: `:${element.value || ""}:${type}`,
    };
  } else {
    // 追加记录
    if (idData.val) {
      idData.val += ",";
    }
    idData.val += `${now - idData.startTime}:${element.value || ""}:${type}`;
    idData.endTime = now;
    idData.stayTime = idData.endTime - idData.startTime;
  }

  acquisitionData[eleId] = idData;

  // blur 时立即保存并触发上报
  const isBlur = type === "2";
  saveAcquisitionData(acquisitionData, isBlur);

  if (isBlur) {
    uploadInputData(postConfig);
  }
}

/**
 * 绑定输入框事件
 */
export function bindInputEvents(
  target: HTMLElement,
  targetNode: HTMLElement,
  currentTargetNode: HTMLInputElement | HTMLTextAreaElement,
  eleId: string,
  postConfig: TrackingConfig,
): void {
  // 防止重复绑定
  const elementKey = `${eleId}_${currentTargetNode.tagName}_${
    currentTargetNode.type || ""
  }`;
  const existingElement = boundElements.get(elementKey);
  if (existingElement === currentTargetNode) {
    return;
  }

  if (!isEventKeyAllowed(eleId, postConfig)) {
    return;
  }

  boundElements.set(elementKey, currentTargetNode);

  // 绑定 input 事件
  currentTargetNode.addEventListener(
    "input",
    function (this: HTMLInputElement | HTMLTextAreaElement) {
      storeInputTracking(eleId, this, "0", postConfig);
    },
    { passive: true },
  );

  // 绑定 focus 事件
  currentTargetNode.addEventListener(
    "focus",
    function (this: HTMLInputElement | HTMLTextAreaElement) {
      storeInputTracking(eleId, this, "1", postConfig);
    },
    { passive: true },
  );

  // 绑定 blur 事件
  currentTargetNode.addEventListener(
    "blur",
    function (this: HTMLInputElement | HTMLTextAreaElement) {
      storeInputTracking(eleId, this, "2", postConfig);
    },
    { passive: true },
  );

  // 立即记录 focus 事件
  storeInputTracking(eleId, currentTargetNode, "1", postConfig);
}

/**
 * 检查是否为输入框元素
 */
export function isInputElement(target: HTMLElement): boolean {
  if (!target || !("type" in target)) {
    return false;
  }

  const inputElement = target as HTMLInputElement;
  const inputTypes = config.tracking.inputTypes;
  return (
    inputTypes.includes(inputElement.type.toLowerCase()) &&
    inputElement.disabled !== true &&
    !inputElement.readOnly
  );
}

/**
 * 存储按钮点击信息
 */
export function storeButtonClick(
  element: HTMLElement,
  postConfig: TrackingConfig,
): void {
  const eleId = element.getAttribute("data-zybd");

  if (!eleId || eleId.trim() === "") {
    return;
  }

  if (eleId) {
    if (!isEventKeyAllowed(eleId, postConfig)) {
      return;
    }
  }

  const currentClickData = {
    mid: "ACQ03",
    eleId: eleId,
    clickTime: new Date().toISOString().replace("T", " ").substring(0, 19),
  };

  // 保存当前点击数据
  const clickData = getAcquisitionClickData();

  clickData.push(currentClickData);
  saveAcquisitionClickData(clickData);

  // 点击按钮立即上报
  uploadClickData(postConfig);
}

// 全局点击事件处理器
let globalClickHandler: ((event: MouseEvent) => void) | null = null;

/**
 * 初始化输入框和按钮事件监听
 */
export function initTracker(postConfig: TrackingConfig): void {
  if (!config.tracking.enabledInput && !config.tracking.enabledButton) {
    return;
  }

  // 如果已经绑定过，先移除旧的监听器
  if (globalClickHandler) {
    document.body.removeEventListener("click", globalClickHandler);
  }

  // 创建新的点击事件处理器
  globalClickHandler = function (event: MouseEvent) {
    searchLevel = 0; // 查找次数置为0

    const target = event.target as HTMLElement;
    if (!target) return;

    // 处理输入框（仅在开启输入框监听时处理）
    if (config.tracking.enabledInput && isInputElement(target)) {
      const targetNode = getNearestParent(target, config.tracking.inputIdType);

      if (!targetNode) {
        return;
      }

      // 确定绑定目标节点
      let currentTargetNode: HTMLInputElement | HTMLTextAreaElement;
      if (searchLevel > 0) {
        currentTargetNode = target as HTMLInputElement | HTMLTextAreaElement;
      } else {
        currentTargetNode = targetNode as
          | HTMLInputElement
          | HTMLTextAreaElement;
      }

      // 检查是否已绑定过事件（bindInputEvents 内部做去重）
      const eleId = targetNode.getAttribute("data-zybd");
      if (eleId) {
        bindInputEvents(
          target,
          targetNode,
          currentTargetNode,
          eleId,
          postConfig,
        );
      }
      return;
    }

    // 处理按钮（仅在开启按钮监听时处理）
    if (config.tracking.enabledButton) {
      const buttonNode = getNearestParent(target, config.tracking.buttonIdType);
      if (buttonNode && !isNullOrEmpty(buttonNode)) {
        const eleId = buttonNode.getAttribute("data-zybd");
        storeButtonClick(buttonNode, postConfig);
        return;
      }
    }
  };

  // 在 document.body 上绑定点击事件（事件委托）
  document.body.addEventListener("click", globalClickHandler);
}

/**
 * 移除事件监听器
 */
export function removeTracker(): void {
  if (globalClickHandler) {
    document.body.removeEventListener("click", globalClickHandler);
    globalClickHandler = null;
  }
  clearBoundElements();
}

/**
 * 清除已绑定元素记录
 */
export function clearBoundElements(): void {
  boundElements.clear();
}

/**
 * 重置查找计数
 */
export function resetSearchCount(): void {
  searchLevel = 0;
}
