import React, { useState, useEffect } from 'react';
import { Table, Typography, Tag, Space, Button, message, Card, Tabs, Row, Col, Statistic, Drawer, Descriptions, List } from 'antd';

const { Title } = Typography;

interface Submission {
  id: number;
  studentName?: string;
  email?: string;
  phone?: string;
  university: string;
  major: string;
  combination: string;
  priority: string;
  score: number;
  status: string;
  submittedDate: string;
  documents?: any[];
}

export default function AdminPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  useEffect(() => {
    fetch('http://localhost:3000/applications')
      .then(res => res.json())
      .then(data => setSubmissions(data))
      .catch(() => message.error('Không thể tải danh sách hồ sơ!'));
  }, []);

  // Logic tính toán số liệu Thống kê
  const statsStatus = { pending: 0, approved: 0, rejected: 0 };
  const statsUni: Record<string, number> = {};
  const statsMajor: Record<string, number> = {};

  submissions.forEach(sub => {
    if (sub.status === 'pending') statsStatus.pending++;
    else if (sub.status === 'approved') statsStatus.approved++;
    else if (sub.status === 'rejected') statsStatus.rejected++;

    statsUni[sub.university] = (statsUni[sub.university] || 0) + 1;
    statsMajor[sub.major] = (statsMajor[sub.major] || 0) + 1;
  });

  const updateStatus = (id: number, newStatus: string) => {
    fetch(`http://localhost:3000/applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
      .then(res => res.json())
      .then(() => {
        const updated = submissions.map(sub => 
          sub.id === id ? { ...sub, status: newStatus } : sub
        );
        setSubmissions(updated);
        
        if (newStatus === 'approved') message.success('Đã duyệt hồ sơ!');
        else message.warning('Đã từ chối hồ sơ!');
        
        // Nếu đang mở Drawer đúng cái hồ sơ vừa duyệt thì cập nhật luôn hiển thị
        if (selectedSubmission && selectedSubmission.id === id) {
          setSelectedSubmission({ ...selectedSubmission, status: newStatus });
        }
      })
      .catch(() => message.error('Cập nhật trạng thái thất bại!'));
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Tên thí sinh', dataIndex: 'studentName', key: 'studentName' },
    { title: 'Trường', dataIndex: 'university', key: 'university' },
    { title: 'Ngành', dataIndex: 'major', key: 'major' },
    { title: 'Tổ hợp', dataIndex: 'combination', key: 'combination' },
    { title: 'Điểm', dataIndex: 'score', key: 'score' },
    { title: 'Ngày nộp', dataIndex: 'submittedDate', key: 'submittedDate' },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'pending' ? 'blue' : status === 'approved' ? 'green' : 'red';
        const label = status === 'pending' ? 'Chờ duyệt' : status === 'approved' ? 'Đã duyệt' : 'Bị từ chối';
        return <Tag color={color}>{label}</Tag>;
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: Submission) => (
        <Space size="middle">
          <Button 
            size="small" 
            onClick={() => { setSelectedSubmission(record); setIsDrawerVisible(true); }}
          >
            Chi tiết
          </Button>
          <Button 
            type="primary" 
            size="small" 
            disabled={record.status !== 'pending'}
            onClick={() => updateStatus(record.id, 'approved')}
          >
            Duyệt
          </Button>
          <Button 
            danger 
            size="small" 
            disabled={record.status !== 'pending'}
            onClick={() => updateStatus(record.id, 'rejected')}
          >
            Từ chối
          </Button>
        </Space>
      ),
    },
  ];

  // Cấu hình Items cho thành phần Mô tả chi tiết trong Drawer
  const descriptionItems = selectedSubmission ? [
    { key: '1', label: 'ID', children: selectedSubmission.id },
    { key: '2', label: 'Tên thí sinh', children: selectedSubmission.studentName },
    { key: '3', label: 'Email', children: selectedSubmission.email },
    { key: '4', label: 'Số điện thoại', children: selectedSubmission.phone },
    { key: '5', label: 'Trường', children: selectedSubmission.university },
    { key: '6', label: 'Ngành', children: selectedSubmission.major },
    { key: '7', label: 'Tổ hợp', children: selectedSubmission.combination },
    { key: '8', label: 'Điểm', children: selectedSubmission.score },
    { 
      key: '9', 
      label: 'Trạng thái', 
      children: (
        <Tag color={selectedSubmission.status === 'pending' ? 'blue' : selectedSubmission.status === 'approved' ? 'green' : 'red'}>
          {selectedSubmission.status === 'pending' ? 'Chờ duyệt' : selectedSubmission.status === 'approved' ? 'Đã duyệt' : 'Bị từ chối'}
        </Tag>
      )
    },
    { key: '10', label: 'Ngày nộp', children: selectedSubmission.submittedDate },
    { 
      key: '11', 
      label: 'File minh chứng', 
      children: selectedSubmission.documents && selectedSubmission.documents.length > 0 ? (
        <ul style={{ paddingLeft: 20, margin: 0 }}>
          {selectedSubmission.documents.map((doc: any, index: number) => (
            <li key={index}>
              <a href={doc.url} target="_blank" rel="noreferrer">{doc.name}</a>
            </li>
          ))}
        </ul>
      ) : 'Không có tệp đính kèm'
    }
  ] : [];

  // Giao diện cho phần Tabs
  const tabItems = [
    {
      key: '1',
      label: 'Danh sách hồ sơ',
      children: <Table dataSource={submissions} columns={columns} rowKey="id" />
    },
    {
      key: '2',
      label: 'Thống kê',
      children: (
        <div>
          <Row gutter={16}>
            <Col span={8}>
              <Card><Statistic title="Chờ duyệt" value={statsStatus.pending} valueStyle={{ color: '#1890ff' }} /></Card>
            </Col>
            <Col span={8}>
              <Card><Statistic title="Đã duyệt" value={statsStatus.approved} valueStyle={{ color: '#3f8600' }} /></Card>
            </Col>
            <Col span={8}>
              <Card><Statistic title="Bị từ chối" value={statsStatus.rejected} valueStyle={{ color: '#cf1322' }} /></Card>
            </Col>
          </Row>
          <Row gutter={16} style={{ marginTop: 16 }}>
            <Col span={12}>
              <Card title="Thống kê theo trường">
                <List
                  size="small"
                  dataSource={Object.entries(statsUni)}
                  renderItem={item => <List.Item><Typography.Text strong>{item[0]}:</Typography.Text> {item[1]} hồ sơ</List.Item>}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Thống kê theo ngành">
                <List
                  size="small"
                  dataSource={Object.entries(statsMajor)}
                  renderItem={item => <List.Item><Typography.Text strong>{item[0]}:</Typography.Text> {item[1]} hồ sơ</List.Item>}
                />
              </Card>
            </Col>
          </Row>
        </div>
      )
    }
  ];

  return (
    <div style={{ padding: 24, backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
      <Card>
        <Title level={2}>Quản Trị Viên - Quản Lý Hồ Sơ</Title>
        <Tabs defaultActiveKey="1" items={tabItems} />
      </Card>

      <Drawer 
        title="Chi tiết hồ sơ tuyển sinh" 
        width={600} 
        open={isDrawerVisible} 
        onClose={() => setIsDrawerVisible(false)}
      >
        <Descriptions column={1} bordered items={descriptionItems} />
      </Drawer>
    </div>
  );
}