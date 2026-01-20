import React, { useEffect, useRef, useMemo, useState } from 'react';
import * as echarts from 'echarts/core';
import { MapChart, ScatterChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { TooltipComponent, VisualMapComponent, GeoComponent } from 'echarts/components';
import chinaJson from './china.json';

// 注册 ECharts 组件
echarts.use([MapChart, ScatterChart, CanvasRenderer, TooltipComponent, VisualMapComponent, GeoComponent]);

// 省份名称映射：将完整名称转换为地图中的名称
const PROVINCE_NAME_MAP: Record<string, string> = {
  北京市: '北京',
  天津市: '天津',
  上海市: '上海',
  重庆市: '重庆',
  河北省: '河北',
  山西省: '山西',
  辽宁省: '辽宁',
  吉林省: '吉林',
  黑龙江省: '黑龙江',
  江苏省: '江苏',
  浙江省: '浙江',
  安徽省: '安徽',
  福建省: '福建',
  江西省: '江西',
  山东省: '山东',
  河南省: '河南',
  湖北省: '湖北',
  湖南省: '湖南',
  广东省: '广东',
  海南省: '海南',
  四川省: '四川',
  贵州省: '贵州',
  云南省: '云南',
  陕西省: '陕西',
  甘肃省: '甘肃',
  青海省: '青海',
  台湾省: '台湾',
  内蒙古自治区: '内蒙古',
  广西壮族自治区: '广西',
  西藏自治区: '西藏',
  宁夏回族自治区: '宁夏',
  新疆维吾尔自治区: '新疆',
  香港特别行政区: '香港',
  澳门特别行政区: '澳门',
};

// 组件 Props 接口
export interface ChinaHeatMapProps {
  /** 数据数组，格式: [{ x: "北京市", y: 1, country: "CN" }] */
  data: Array<{ x: string; y: number; country?: string }>;
  /** 容器高度，默认为 '100%' */
  height?: number | string;
  /** 是否显示标签（省份名称和数值） */
  showLabel?: boolean;
  /** 是否允许缩放和平移 */
  roam?: boolean;
}

/**
 * 中国省份用户地域分布图组件
 * 
 * @example
 * ```tsx
 * <ChinaHeatMap 
 *   data={[
 *     { x: "北京市", y: 177, country: "CN" },
 *     { x: "上海市", y: 116, country: "CN" }
 *   ]}
 *   height="600px"
 * />
 * ```
 */
export default function ChinaHeatMap({
  data = [],
  height = 600,
  showLabel = true,
  roam = false,
}: ChinaHeatMapProps) {
  const domRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const isMapRegisteredRef = useRef(false);
  const geoJsonRef = useRef<any>(null);
  const [geoCoordMap, setGeoCoordMap] = useState<Record<string, [number, number]>>({});

  // 注册地图数据
  useEffect(() => {
    if (isMapRegisteredRef.current) return;

    try {
      // 处理 Vite JSON 导入的兼容性
      const geoJson = (chinaJson as any).default || chinaJson;
      geoJsonRef.current = geoJson;

      // 验证 GeoJSON 数据格式
      if (geoJson && geoJson.features && Array.isArray(geoJson.features)) {
        // 检查是否包含省份级别的数据
        const hasProvinceData = geoJson.features.some((feature: any) => {
          const name = feature?.properties?.name;
          return name && name !== '中华人民共和国' && name !== 'China';
        });

        if (!hasProvinceData) {
          // 地图数据不完整时静默处理，避免控制台噪音
        }

        // 省份名称调试输出已移除

        echarts.registerMap('china', geoJson);
        isMapRegisteredRef.current = true;

        // 从 ECharts 注册后的地图中获取省份中心点
        const map = echarts.getMap('china');
        const features = map?.geoJson?.features || geoJson.features;
        const coordMap: Record<string, [number, number]> = {};
        features.forEach((feature: any) => {
          const name = feature?.properties?.name;
          const cp = feature?.properties?.cp;
          const centroid = feature?.properties?.centroid;
          const center = feature?.properties?.center;
          const coord = cp || centroid || center;
          if (name && coord && coord.length === 2) {
            coordMap[name] = coord as [number, number];
          }
        });
        setGeoCoordMap(coordMap);
      } else {
        // 地图数据格式异常时不输出日志
      }
    } catch (error) {
      // 注册地图失败时不输出日志
    }
  }, []);

  // 处理数据：转换省份名称并过滤无效数据
  const seriesData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }

    const processed = data
      .filter((item) => {
        // 过滤无效数据
        if (!item || !item.x) {
          // 无效数据项静默过滤
          return false;
        }
        const value = Number(item.y);
        if (isNaN(value) || value < 0) {
          // 无效数值静默过滤
          return false;
        }
        return true;
      })
      .map((item) => {
        const provinceName = item.x.trim();
        // 优先使用原始名称，因为新下载的地图 GeoJSON 使用完整省份名称
        // 如果原始名称不匹配，再尝试使用映射后的名称
        const mappedName = PROVINCE_NAME_MAP[provinceName] || provinceName;
        const numValue = Number(item.y);
        const finalValue = isNaN(numValue) ? 0 : numValue;
        
        // 新地图使用完整名称（如"北京市"），所以优先使用原始名称
        return {
          name: provinceName, // 直接使用原始名称，因为地图中就是完整名称
          value: finalValue,
          originalName: provinceName, // 保留原始名称用于调试
          mappedName: mappedName, // 保留映射名称作为备用
        };
      });

    // 调试输出已移除

    return processed;
  }, [data]);

  // 计算数值范围
  const { minValue, maxValue } = useMemo(() => {
    if (seriesData.length === 0) {
      return { minValue: 0, maxValue: 100 };
    }
    const values = seriesData.map((d) => d.value);
    return {
      minValue: Math.min(...values),
      maxValue: Math.max(...values),
    };
  }, [seriesData]);

  const convertData = useMemo(() => {
    if (!geoCoordMap || Object.keys(geoCoordMap).length === 0) {
      return [];
    }
    return seriesData
      .map((item) => {
        const coord = geoCoordMap[item.name];
        if (!coord) return null;
        return {
          name: item.name,
          value: [coord[0], coord[1], item.value],
        };
      })
      .filter(Boolean) as Array<{ name: string; value: [number, number, number] }>;
  }, [seriesData, geoCoordMap]);

  // 初始化图表
  useEffect(() => {
    if (!domRef.current || !isMapRegisteredRef.current || seriesData.length === 0) {
      return;
    }

    // 如果图表已存在，先销毁
    if (chartRef.current) {
      chartRef.current.dispose();
    }

    // 初始化图表
    // 确保使用容器的实际尺寸
    const container = domRef.current;
    if (!container) return;
    
    const chart = echarts.init(container, null, {
      renderer: 'canvas',
    });
    chartRef.current = chart;

    // 配置选项
    const option: echarts.EChartsCoreOption = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const name = params.name || '未知';
          let value = 0;
          
          // scatter/pin 的 value 是 [lng, lat, value]
          if (Array.isArray(params.value)) {
            value = Number(params.value[2]);
          } else if (params.data && params.data.value !== undefined) {
            value = Number(params.data.value);
          } else if (params.value !== undefined && params.value !== null) {
            value = Number(params.value);
          }
          
          // 确保不是 NaN
          if (isNaN(value)) {
            value = 0;
          }
          
          return `${name}<br/>用户数量: ${value}`;
        },
      },
      geo: {
        map: 'china',
        roam,
        zoom: roam ? 3 : 1.3,
        layoutCenter: ['50%', '65%'],
        layoutSize: '90%',
        label: {
          show: showLabel,
          color: '#ffffff',
          fontSize: 12,
          fontWeight: 600,
          formatter: (params: any) => params?.name || '',
        },
        itemStyle: {},
        emphasis: {
          label: {
            show: showLabel,
            color: '#ffffff',
          },
          itemStyle: {},
        },
      },
      visualMap: {
        left: 'left',
        bottom: '5%',
        min: minValue,
        max: maxValue,
        text: ['高', '低'],
        textStyle: {
          color: '#fff',
        },
        realtime: true,
        calculable: true,
        orient: 'vertical',
        itemHeight: 200,
        inRange: {},
        outOfRange: {},
      },
      series: [
        {
          name: '用户分布',
          type: 'map',
          map: 'china',
          geoIndex: 0,
          roam,
          label: {
            show: false,
          },
          itemStyle: {
            areaColor: (params: any) =>
              params?.data?.value > 0 ? '#BED358' : undefined,
          },
          emphasis: {
            itemStyle: {},
          },
          data: seriesData,
        },
        {
          name: '用户数',
          type: 'scatter',
          coordinateSystem: 'geo',
          symbol: 'pin',
          symbolSize: (val: number[]) => {
            const max = maxValue || 1;
            const min = minValue || 0;
            const maxSize = 40;
            const minSize = 18;
            const value = val[2] ?? 0;
            const a = (maxSize - minSize) / Math.max(max - min, 1);
            const b = minSize - a * min;
            return a * value + b;
          },
          label: {
            show: true,
            color: '#fff',
            fontSize: 10,
            fontWeight: 600,
            formatter: (params: any) => {
              const value = Array.isArray(params.value) ? params.value[2] : 0;
              return `${value}`;
            },
          },
          itemStyle: {
            color: '#F62157',
          },
          zlevel: 6,
          data: convertData,
        },
      ],
    };

    chart.setOption(option);

    // 调试输出已移除

    // 处理窗口大小变化
    const handleResize = () => {
      if (chart && !chart.isDisposed()) {
        chart.resize();
      }
    };

    // 延迟执行 resize，确保容器尺寸已计算
    // 使用 requestAnimationFrame 确保 DOM 已渲染
    requestAnimationFrame(() => {
      setTimeout(() => {
        handleResize();
        // 再次确保尺寸正确
        setTimeout(() => {
          handleResize();
        }, 100);
      }, 0);
    });
    window.addEventListener('resize', handleResize);

    // 监听容器尺寸变化，确保 canvas 高度与父容器一致
    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);

    // 清理函数
    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      if (chart && !chart.isDisposed()) {
        chart.dispose();
      }
    };
  }, [seriesData, minValue, maxValue, showLabel, roam]);

  // 如果没有数据，显示提示
  if (seriesData.length === 0) {
    return (
      <div
        style={{
          width: '100%',
          height: typeof height === 'number' ? `${height}px` : height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#999',
        }}
      >
        暂无数据
      </div>
    );
  }

  // 如果地图未注册，显示加载提示
  if (!isMapRegisteredRef.current) {
    return (
      <div
        style={{
          width: '100%',
          height: typeof height === 'number' ? `${height}px` : height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#999',
        }}
      >
        正在加载地图数据...
      </div>
    );
  }

  return (
    <div
      ref={domRef}
      style={{
        width: '100%',
        height: typeof height === 'number' ? `${height}px` : height,
        minHeight: height === '100%' ? '813px' : undefined,
        flex: height === '100%' ? '1 1 auto' : undefined,
        position: 'relative',
        overflow: 'hidden',
      }}
    />
  );
}
