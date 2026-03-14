/**
 * 数据表格组件
 * 使用Ant Design Table展示查询结果
 */

import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';

interface DataTableProps {
  data: any[];
  loading?: boolean;
  className?: string;
}

export function DataTable({ data, loading, className }: DataTableProps) {
  if (!data || data.length === 0) {
    return (
      <div style={{
        padding: 40,
        textAlign: 'center',
        color: '#999',
      }}>
        暂无列表数据
      </div>
    );
  }

  // 动态生成列配置
  const columns: ColumnsType<any> = Object.keys(data[0]).map((key) => ({
    title: key,
    dataIndex: key,
    key: key,
    ellipsis: true,
    width: 150,
    render: (value: any) => {
      // 处理不同类型的值
      if (value === null || value === undefined) {
        return <span style={{ color: '#ccc' }}>NULL</span>;
      }
      if (typeof value === 'object') {
        return JSON.stringify(value);
      }
      return String(value);
    },
  }));

  return (
    <div className={className}>
      <div style={{ marginBottom: 12, color: '#666', fontSize: 13 }}>
        共 {data.length} 条记录
      </div>
      <Table
        columns={columns}
        dataSource={data.map((row, index) => ({ ...row, _key: index }))}
        rowKey="_key"
        loading={loading}
        pagination={{
          pageSize: 20,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        scroll={{ x: 'max-content', y: 500 }}
        size="small"
      />
    </div>
  );
}
