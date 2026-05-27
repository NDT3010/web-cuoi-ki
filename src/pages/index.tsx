import React from 'react';
import { Button, Card, Row, Col, Typography, Spin, Space, Tag } from 'antd';
import { UserOutlined, ControlOutlined, ReadOutlined, BookOutlined, TrophyOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import styles from './index.less';

const { Title, Paragraph, Text } = Typography;

const admissionArticles = [
  {
    title: 'Cách chọn ngành phù hợp với năng lực và sở thích',
    description:
      'Tìm hiểu cách đánh giá điểm mạnh cá nhân, xu hướng nghề nghiệp và yêu cầu của từng ngành để chọn đúng hướng đi.',
    tag: 'Tư vấn chọn ngành',
  },
  {
    title: 'Lịch xét tuyển đại học 2026: Thí sinh cần lưu ý gì?',
    description:
      'Cập nhật các mốc thời gian quan trọng như nộp hồ sơ, điều chỉnh nguyện vọng, xác nhận nhập học và nhập học.',
    tag: 'Lịch tuyển sinh',
  },
  {
    title: 'Hồ sơ xét tuyển gồm những gì?',
    description:
      'Tổng hợp giấy tờ cần thiết, lưu ý khi điền thông tin, cách chuẩn bị minh chứng và nộp hồ sơ đúng hạn.',
    tag: 'Hồ sơ',
  },
];

const benchmarkHighlights = [
  { university: 'Đại học CNTT', major: 'Khoa học máy tính', score: '27.5' },
  { university: 'Đại học CNTT', major: 'Kỹ thuật phần mềm', score: '26.8' },
  { university: 'Đại học Kinh tế', major: 'Quản trị kinh doanh', score: '25.0' },
  { university: 'Đại học KT-KD', major: 'Cơ khí', score: '24.6' },
  { university: 'Đại học Kinh tế', major: 'Kế toán', score: '24.1' },
  { university: 'Đại học KT-KD', major: 'Xây dựng', score: '23.8' },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className={styles.homepage}>
      <div className={styles.hero}>
        <Title level={1} className={styles.title}>
          Hệ Thống Quản Lý Tuyển Sinh
        </Title>
        <Paragraph className={styles.subtitle}>
          Nền tảng tuyển sinh điện tử hiện đại dành cho thí sinh, phụ huynh và nhà trường
        </Paragraph>
      </div>

      <Row gutter={[32, 32]} className={styles.content}>
        <Col xs={24} sm={12}>
          <Card className={styles.card} hoverable>
            <div className={styles.cardContent}>
              <UserOutlined className={styles.icon} />
              <Title level={3}>Nộp Hồ Sơ</Title>
              <Paragraph>
                Đăng ký hồ sơ tuyển sinh, theo dõi kết quả và cập nhật thông tin cá nhân theo từng bước.
              </Paragraph>
              <Button type="primary" size="large" onClick={() => navigate('/candidate')}>
                Vào Trang Nộp Hồ Sơ
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12}>
          <Card className={styles.card} hoverable>
            <div className={styles.cardContent}>
              <ControlOutlined className={styles.icon} />
              <Title level={3}>Dành Cho Quản Trị Viên</Title>
              <Paragraph>
                Quản lý hồ sơ thí sinh, duyệt đơn, phân loại kết quả và theo dõi số lượng hồ sơ.
              </Paragraph>
              <Button type="primary" danger size="large" onClick={() => navigate('/admin')}>
                Vào Trang Quản Trị
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      <div className={styles.features}>
        <Title level={2}>Bài Viết Tuyển Sinh Nổi Bật</Title>
        <Row gutter={[24, 24]}>
          {admissionArticles.map((article) => (
            <Col xs={24} md={8} key={article.title}>
              <Card className={styles.featureCard}>
                <Tag icon={<BookOutlined />} color="blue" style={{ marginBottom: 12 }}>
                  {article.tag}
                </Tag>
                <Title level={4}>{article.title}</Title>
                <Paragraph>{article.description}</Paragraph>
                <Space>
                  <Text strong>
                    <ReadOutlined /> Đọc thêm
                  </Text>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      <div className={styles.features} style={{ marginTop: 24 }}>
        <Title level={2}>Điểm Chuẩn Một Số Ngành</Title>
        <Paragraph style={{ textAlign: 'center', marginBottom: 24 }}>
          Tham khảo điểm chuẩn dự kiến và điểm chuẩn gần nhất của một số trường đại học để định hướng nguyện vọng.
        </Paragraph>
        <Row gutter={[16, 16]}>
          {benchmarkHighlights.map((item) => (
            <Col xs={24} sm={12} md={8} key={`${item.university}-${item.major}`}>
              <Card className={styles.featureCard}>
                <Title level={4} style={{ marginBottom: 8 }}>
                  {item.university}
                </Title>
                <Paragraph style={{ marginBottom: 8 }}>
                  Ngành: <Text strong>{item.major}</Text>
                </Paragraph>
                <Paragraph style={{ marginBottom: 0 }}>
                  Điểm chuẩn tham khảo: <Text strong>{item.score}</Text>
                </Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      <div className={styles.features} style={{ marginTop: 24 }}>
        <Title level={2}>Tính Năng Nổi Bật</Title>
        <Row gutter={[24, 24]}>
          <Col xs={24} sm={8}>
            <Card className={styles.featureCard}>
              <Title level={4}>✓ Đăng Ký Trực Tuyến</Title>
              <Paragraph>Thực hiện đăng ký hồ sơ dễ dàng qua nền tảng web</Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card className={styles.featureCard}>
              <Title level={4}>✓ Theo Dõi Hồ Sơ</Title>
              <Paragraph>Cập nhật trạng thái hồ sơ của bạn theo thời gian thực</Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card className={styles.featureCard}>
              <Title level={4}>✓ Quản Lý Tập Trung</Title>
              <Paragraph>Quản lý toàn bộ hồ sơ từ một nền tảng duy nhất</Paragraph>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}
