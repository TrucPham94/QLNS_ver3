import { Button, Space } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import "../../styles/common.css";

export default function PageHeader({ title, onAdd, addLabel = "Thêm", extra, lg = false }) {
  return (
    <div className={lg ? "page-header-lg" : "page-header"}>
      <h2>{title}</h2>
      <Space>
        {extra}
        {onAdd && (
          <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>
            {addLabel}
          </Button>
        )}
      </Space>
    </div>
  );
}
