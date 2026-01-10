/* InputTrace.jsx */
import React, { useMemo, useState, useEffect, useRef } from "react";
import styles from "./index.module.css";

/* ---------- 工具函数 ---------- */
function parseTrace(raw = "") {
  /* 例：::1,518:2:0,909:24:0 … */
  const segments = raw.split(",");
  const items = [];
  let lastTs = 0;

  segments.forEach((seg) => {
    // 格式 毫秒:内容:事件码
    const [ms, content = "", code = "0"] = seg.split(":");
    const ts = lastTs + Number(ms);
    lastTs = ts;
    items.push({
      ts, // 绝对时间戳
      delta: Number(ms), // 距上次间隔
      content, // 输入框内容
      code: Number(code), // 0输入 1聚焦 2失焦
    });
  });
  return items;
}

const codeMap = {
  0: { name: "输入", color: "#00ff41" }, // 绿色（赛博朋克风格）
  1: { name: "聚焦", color: "#00d8ff" }, // 青色（主题色）
  2: { name: "失焦", color: "#ffff00" }, // 黄色（赛博朋克风格）
};

/* ---------- 组件 ---------- */
export default function InputTrace({ raw }) {
  const list = useMemo(() => parseTrace(raw), [raw]);
  const [cursor, setCursor] = useState(-1); // 当前高亮索引
  const [playing, setPlaying] = useState(false);
  const currentIndexRef = useRef(-1); // 使用 ref 保存当前播放索引，避免依赖问题
  const timerRef = useRef<NodeJS.Timeout | null>(null); // 保存定时器引用

  // 判断是否播放完成
  const isCompleted = currentIndexRef.current >= list.length;

  /* 自动回放 */
  useEffect(() => {
    // 清理之前的定时器
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (!playing) {
      return;
    }

    // 判断是否需要从头开始（重新播放或首次播放）
    const shouldRestart =
      currentIndexRef.current < 0 || currentIndexRef.current >= list.length;

    if (shouldRestart) {
      // 从头开始：重置为0，立即显示第一个项目
      currentIndexRef.current = 0;
      setCursor(0);

      // 如果只有一个项目，不需要启动定时器
      if (list.length <= 1) {
        setPlaying(false);
        return;
      }
    } else {
      // 继续播放：从下一个位置继续（暂停后继续）
      currentIndexRef.current = currentIndexRef.current + 1;
      // 立即显示当前位置
      if (currentIndexRef.current < list.length) {
        setCursor(currentIndexRef.current);
      } else {
        // 如果已经超出范围，说明播放完成
        setPlaying(false);
        if (list.length > 0) {
          setCursor(list.length - 1);
        }
        currentIndexRef.current = list.length;
        return;
      }
    }

    // 启动定时器
    timerRef.current = setInterval(() => {
      // 先递增索引
      currentIndexRef.current += 1;

      if (currentIndexRef.current >= list.length) {
        // 播放完成：停止播放，保持显示最后一个项目的内容
        setPlaying(false);
        // 保持显示最后一个项目，让详情卡片持续显示
        if (list.length > 0) {
          setCursor(list.length - 1);
        }
        // 标记为已完成状态（用于按钮文字判断）
        currentIndexRef.current = list.length;
        return;
      }

      // 显示当前索引的项目
      setCursor(currentIndexRef.current);
    }, 300); // 每 300ms 一帧

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [playing, list.length]);

  // 当 cursor 手动改变时，同步更新 ref（仅在非播放状态下）
  useEffect(() => {
    if (cursor >= 0 && !playing && currentIndexRef.current < list.length) {
      currentIndexRef.current = cursor;
    }
  }, [cursor, playing, list.length]);

  const totalWidth = 800; // 画布总宽度 px
  const maxTs = list.length ? list[list.length - 1].ts : 1;

  const lastInputValue = raw?.split(",")?.pop()?.split(":")?.[1];
  return (
    <div className={styles.container}>
      <div className={styles.lastInputSection}>
        <div className={styles.title}>输入框最后一次输入的完整值：</div>
        <div className={styles.lastInputValue}>{lastInputValue}</div>
      </div>
      <h3 className={styles.title}>输入行为时间轴</h3>
      <div className={styles.buttonGroup}>
        <button
          className={styles.button}
          onClick={() => {
            if (isCompleted) {
              // 如果播放完成，点击重新播放：重置所有状态并从头开始
              // 先清理定时器
              if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
              }
              // 重置索引和光标
              currentIndexRef.current = -1;
              setCursor(-1);
              // 直接开始播放（useEffect 会检测到需要从头开始）
              // 如果 playing 已经是 false，直接设置为 true
              // 如果 playing 是 true（不应该发生），先设置为 false 再设置为 true
              if (playing) {
                setPlaying(false);
                // 使用微任务确保状态更新后再开始
                Promise.resolve().then(() => {
                  setPlaying(true);
                });
              } else {
                setPlaying(true);
              }
            } else {
              // 正常播放/暂停切换
              setPlaying((p) => !p);
            }
          }}
        >
          {isCompleted ? "重新播放" : playing ? "暂停回放" : "开始回放"}
        </button>
        <button
          className={`${styles.button} ${styles.buttonReset}`}
          onClick={() => {
            setPlaying(false);
            setCursor(-1);
            currentIndexRef.current = -1; // 重置时也重置 ref
          }}
        >
          重置
        </button>
      </div>
      {/* 时间轴主体 */}
      <div className={styles.timeline} style={{ width: totalWidth }}>
        {list.map((it, i) => {
          const left = (it.ts / maxTs) * totalWidth;
          const isActive = cursor === i;
          return (
            <div
              key={i}
              className={`${styles.timelineMarker} ${
                isActive
                  ? styles.timelineMarkerActive
                  : styles.timelineMarkerInactive
              }`}
              style={{
                left,
                background: codeMap[it.code].color,
                boxShadow: isActive
                  ? `0 0 15px ${codeMap[it.code].color}, 0 0 25px ${
                      codeMap[it.code].color
                    }`
                  : `0 0 5px ${codeMap[it.code].color}`,
              }}
              title={`${it.delta}ms 后 ${codeMap[it.code].name} | 内容："${
                it.content
              }"`}
              onClick={() => setCursor(i)}
            />
          );
        })}
      </div>
      {/* 图例 */}
      <div className={styles.legend}>
        {Object.entries(codeMap).map(([k, v]) => (
          <span key={k} className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{
                background: v.color,
                boxShadow: `0 0 8px ${v.color}`,
              }}
            />
            {v.name}
          </span>
        ))}
      </div>
      {/* 详情卡片 */}
      {cursor >= 0 && (
        <div className={styles.detailCard}>
          <div className={styles.detailItem}>
            序号：
            <span className={styles.detailValue}>
              {cursor + 1} / {list.length}
            </span>
          </div>
          <div className={styles.detailItem}>
            距上次：
            <span className={styles.detailValue}>{list[cursor].delta} ms</span>
          </div>
          <div className={styles.detailItem}>
            事件：
            <span style={{ color: codeMap[list[cursor].code].color }}>
              {codeMap[list[cursor].code].name}
            </span>
          </div>
          <div className={styles.detailItemLast}>
            内容：
            <span className={styles.detailValue}>
              {list[cursor].content || (
                <i className={styles.detailValueEmpty}>空</i>
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
