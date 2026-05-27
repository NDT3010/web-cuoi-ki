import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Upload, message, Typography, Card, Row, Col, Table, Tag, Space, Drawer } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import styles from './index.less';

const { Title, Paragraph } = Typography;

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

export default function CandidatePage() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [step, setStep] = useState(1); // 1: Choose major, 2: Submit form
  const [selectedUniversity, setSelectedUniversity] = useState('');
  const [selectedMajor, setSelectedMajor] = useState('');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [universities, setUniversities] = useState<any[]>([]);
  const [majors, setMajors] = useState<any[]>([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  useEffect(() => {
    fetch('http://localhost:3000/universities').then(res => res.json()).then(setUniversities);
    fetch('http://localhost:3000/majors').then(res => res.json()).then(setMajors);
    fetch('http://localhost:3000/applications')
      .then(res => res.json())
      .then(data => {
        const candidateEmail = localStorage.getItem('candidateEmail');
        // Chỉ lấy những hồ sơ có email trùng với email thí sinh đang sử dụng
        const mySubmissions = candidateEmail ? data.filter((app: any) => app.email === candidateEmail) : [];
        setSubmissions(mySubmissions);
      });
  }, []);

  const combinations = [
    { value: 'A00', label: 'A00 (Toán, Lý, Hóa)' },
    { value: 'A01', label: 'A01 (Toán, Lý, Anh)' },
    { value: 'D01', label: 'D01 (Toán, Văn, Anh)' },
  ];

  const priorities = [
    { value: 'none', label: 'Không có' },
    { value: 'kv1', label: 'Khu vực 1 (Cộng 0.75)' },
    { value: 'kv2', label: 'Khu vực 2 (Cộng 0.25)' },
    { value: 'kv2nt', label: 'Khu vực 2 - NT (Cộng 0.5)' },
  ];

  const normFile = (e: any) => {
    if (Array.isArray(e)) return e;
    return e?.fileList;
  };

  const handleMajorSelect = () => {
    if (!selectedUniversity || !selectedMajor) {
      message.error('Vui lòng chọn trường và ngành!');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (values: any) => {
    try {
      const universityName = universities.find(u => u.id === selectedUniversity)?.name;
      const majorName = majors.find(m => m.id === selectedMajor)?.name;

      const newSubmission = {
        studentName: values.name,
        email: values.email,
        phone: values.phone,
        universityId: selectedUniversity,
        university: universityName || '',
        majorId: selectedMajor,
        major: majorName || '',
        combination: values.combination,
        priority: values.priority,
        score: parseFloat(values.score),
        // Chuyển file thành dạng có thể lưu trữ qua mock JSON
        documents: values.documents?.map((f: any) => ({ name: f.name, url: f.thumbUrl || '#' })) || [],
        status: 'pending',
        submittedDate: new Date().toLocaleDateString('vi-VN'),
      };

      const response = await fetch('http://localhost:3000/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSubmission),
      });

      if (response.ok) {
        const savedSubmission = await response.json();
        // Lưu email vào localStorage để đánh dấu phiên làm việc của thí sinh này
        localStorage.setItem('candidateEmail', values.email);
        setSubmissions([...submissions, savedSubmission]);
        message.success('Nộp hồ sơ thành công!');
        form.resetFields();
        setStep(1);
        setSelectedUniversity('');
        setSelectedMajor('');
      } else {
        message.error('Có lỗi xảy ra từ máy chủ!');
      }
    } catch (error) {
      message.error('Nộp hồ sơ thất bại!');
    }
  };

  const columns = [
    { title: 'Tên thí sinh', dataIndex: 'studentName', key: 'studentName' },
    { title: 'Trường', dataIndex: 'university', key: 'university' },
    { title: 'Ngành', dataIndex: 'major', key: 'major' },
    { title: 'Điểm', dataIndex: 'score', key: 'score' },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: { [key: string]: string } = {
          pending: 'blue',
          approved: 'green',
          rejected: 'red',
        };
        const labels: { [key: string]: string } = {
          pending: 'Chờ duyệt',
          approved: 'Được chấp nhận',
          rejected: 'Bị từ chối',
        };
        return <Tag color={colors[status]}>{labels[status]}</Tag>;
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: Submission) => (
        <Button type="link" onClick={() => {
          setSelectedSubmission(record);
          setDrawerVisible(true);
        }}>
          Xem chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Title level={2} style={{ margin: 0, color: 'white' }}>
            Tuyển sinh
          </Title>
        </div>
      </div>

      <div className={styles.content}>
        {step === 1 ? (
          <Card className={styles.card}>
            <Title level={3}>Chọn Trường và Ngành</Title>
            <Row gutter={[20, 20]}>
              <Col xs={24} sm={12}>
                <Form.Item label="Chọn trường">
                  <Select
                    placeholder="Chọn trường đại học"
                    onChange={setSelectedUniversity}
                    value={selectedUniversity || undefined}
                  >
                    {universities.map(u => (
                      <Select.Option key={u.id} value={u.id}>
                        {u.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Chọn ngành">
                  <Select
                    placeholder="Chọn ngành học"
                    disabled={!selectedUniversity}
                    onChange={setSelectedMajor}
                    value={selectedMajor || undefined}
                  >
                    {majors
                      .filter(m => m.universityId === selectedUniversity)
                      .map(m => (
                        <Select.Option key={m.id} value={m.id}>
                          {m.name}
                        </Select.Option>
                      ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <Button type="primary" size="large" onClick={handleMajorSelect}>
              Tiếp Tục
            </Button>
          </Card>
        ) : (
          <Card className={styles.card}>
            <Title level={3}>Nộp Hồ Sơ Tuyển Sinh</Title>
            <Paragraph>
              Trường: <strong>{universities.find(u => u.id === selectedUniversity)?.name}</strong>
              <br />
              Ngành: <strong>{majors.find(m => m.id === selectedMajor)?.name}</strong>
            </Paragraph>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{ priority: 'none' }}
              style={{ marginTop: 20 }}
            >
              <Form.Item
                label="Họ và tên"
                name="name"
                rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
              >
                <Input placeholder="Nhập họ và tên" size="large" />
              </Form.Item>

              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: 'Vui lòng nhập email!' },
                  { type: 'email', message: 'Email không hợp lệ!' }
                ]}
              >
                <Input placeholder="Nhập email" size="large" />
              </Form.Item>

              <Form.Item
                label="Số điện thoại"
                name="phone"
                rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
              >
                <Input placeholder="Nhập số điện thoại" size="large" />
              </Form.Item>

              <Form.Item
                label="Điểm"
                name="score"
                rules={[
                  { required: true, message: 'Vui lòng nhập điểm!' },
                  {
                    pattern: /^[0-9]*\.?[0-9]+$/,
                    message: 'Vui lòng nhập số hợp lệ!'
                  }
                ]}
              >
                <Input placeholder="Nhập điểm" size="large" />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Tổ hợp xét tuyển" name="combination" rules={[{ required: true, message: 'Vui lòng chọn tổ hợp!' }]}>
                    <Select placeholder="Chọn tổ hợp" options={combinations} size="large" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Đối tượng ưu tiên" name="priority">
                    <Select options={priorities} size="large" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Tải lên tài liệu (CCCD, Học bạ...)"
                name="documents"
                valuePropName="fileList"
                getValueFromEvent={normFile}
              >
                <Upload beforeUpload={() => false} multiple>
                  <Button icon={<UploadOutlined />}>Chọn file</Button>
                </Upload>
              </Form.Item>

              <Space>
                <Button onClick={() => setStep(1)}>Quay Lại</Button>
                <Button type="primary" htmlType="submit">
                  Nộp Hồ Sơ
                </Button>
              </Space>
            </Form>
          </Card>
        )}

        {submissions.length > 0 && (
          <Card className={styles.card} style={{ marginTop: 20 }}>
            <Title level={3}>Các Hồ Sơ Đã Nộp</Title>
            <Table
              dataSource={submissions}
              columns={columns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        )}
      </div>

      <Drawer
        title="Chi Tiết Hồ Sơ"
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
      >
        {selectedSubmission && (
          <Space direction="vertical" style={{ width: '100%' }}>
            <div>
              <strong>Tên thí sinh:</strong> {selectedSubmission.studentName}
            </div>
            <div>
              <strong>Trường:</strong> {selectedSubmission.university}
            </div>
            <div>
              <strong>Ngành:</strong> {selectedSubmission.major}
            </div>
            <div>
              <strong>Tổ hợp:</strong> {selectedSubmission.combination}
            </div>
            <div>
              <strong>Điểm ưu tiên:</strong> {priorities.find(p => p.value === selectedSubmission.priority)?.label}
            </div>
            <div>
              <strong>Điểm:</strong> {selectedSubmission.score}
            </div>
            <div>
              <strong>Trạng thái:</strong>{' '}
              <Tag color={selectedSubmission.status === 'pending' ? 'blue' : selectedSubmission.status === 'approved' ? 'green' : 'red'}>
                {selectedSubmission.status === 'pending' ? 'Chờ duyệt' : selectedSubmission.status === 'approved' ? 'Được chấp nhận' : 'Bị từ chối'}
              </Tag>
            </div>
            <div>
              <strong>Ngày nộp:</strong> {selectedSubmission.submittedDate}
            </div>
          </Space>
        )}
      </Drawer>
    </div>
  );
}
