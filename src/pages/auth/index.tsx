import React, { useState } from 'react';
import { Form, Input, Button, Tabs, message, Card, Row, Col, Radio } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import styles from './index.less';

const { TabPane } = Tabs;

type AccountRole = 'student' | 'admin';

type DemoAccount = {
  username: string;
  password: string;
  role: AccountRole;
};

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'admin',
  },
  {
    username: 'student',
    password: 'student123',
    role: 'student',
  },
];

export default function AuthPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();

  const handleLogin = async (values: { username: string; password: string; role?: AccountRole }) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const account = DEMO_ACCOUNTS.find(
        (item) =>
          item.username === values.username &&
          item.password === values.password &&
          item.role === (values.role || item.role),
      );

      if (!account) {
        message.error('Sai tên đăng nhập, mật khẩu hoặc loại tài khoản!');
        return;
      }

      localStorage.setItem(
        'user',
        JSON.stringify({
          username: account.username,
          role: account.role,
          loginTime: new Date().toISOString(),
        }),
      );

      message.success('Đăng nhập thành công!');

      setTimeout(() => {
        if (account.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/candidate');
        }
      }, 500);
    } catch (error) {
      message.error('Đăng nhập thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: {
    username: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }) => {
    if (values.password !== values.confirmPassword) {
      message.error('Mật khẩu xác nhận không khớp!');
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      localStorage.setItem(
        'user',
        JSON.stringify({
          username: values.username,
          email: values.email,
          phone: values.phone,
          role: 'user',
          registerTime: new Date().toISOString(),
        }),
      );

      message.success('Đăng ký thành công! Vui lòng đăng nhập.');
      registerForm.resetFields();
      loginForm.setFieldsValue({ username: values.username });
    } catch (error) {
      message.error('Đăng ký thất bại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authViewport}>
        <Row justify="center" align="middle" style={{ width: '100%' }}>
          <Col xs={24} sm={20} md={12} lg={8}>
            <Card className={styles.authCard} bordered={false}>
              <h1 className={styles.title}>Hệ Thống Tuyển Sinh</h1>
              <p className={styles.subtitle}>Đăng nhập hoặc tạo tài khoản mới</p>
              <p className={styles.subtitle} style={{ marginBottom: 12 }}>
                Tài khoản mẫu: admin / admin123 hoặc student / student123
              </p>

              <Tabs defaultActiveKey="login">
                <TabPane tab="Đăng Nhập" key="login">
                  <Form
                    form={loginForm}
                    layout="vertical"
                    onFinish={handleLogin}
                    autoComplete="off"
                    initialValues={{ role: 'student', username: 'student' }}
                  >
                    <Form.Item
                      label="Tên đăng nhập"
                      name="username"
                      rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
                    >
                      <Input prefix={<UserOutlined />} placeholder="Nhập tên đăng nhập" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Mật khẩu"
                      name="password"
                      rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu" size="large" />
                    </Form.Item>

                    <Form.Item label="Loại tài khoản" name="role">
                      <Radio.Group>
                        <Radio value="student">Sinh viên</Radio>
                        <Radio value="admin">Quản trị viên</Radio>
                      </Radio.Group>
                    </Form.Item>

                    <Form.Item>
                      <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                        Đăng Nhập
                      </Button>
                    </Form.Item>
                  </Form>
                </TabPane>

                <TabPane tab="Đăng Ký" key="register">
                  <Form form={registerForm} layout="vertical" onFinish={handleRegister} autoComplete="off">
                    <Form.Item
                      label="Tên đăng nhập"
                      name="username"
                      rules={[
                        { required: true, message: 'Vui lòng nhập tên đăng nhập!' },
                        { min: 3, message: 'Tên đăng nhập ít nhất 3 ký tự!' },
                      ]}
                    >
                      <Input prefix={<UserOutlined />} placeholder="Chọn tên đăng nhập" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Email"
                      name="email"
                      rules={[
                        { required: true, message: 'Vui lòng nhập email!' },
                        { type: 'email', message: 'Email không hợp lệ!' },
                      ]}
                    >
                      <Input prefix={<MailOutlined />} placeholder="Nhập email của bạn" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Số điện thoại"
                      name="phone"
                      rules={[
                        { required: true, message: 'Vui lòng nhập số điện thoại!' },
                        { pattern: /^[0-9]{10}$/, message: 'Số điện thoại phải có 10 chữ số!' },
                      ]}
                    >
                      <Input prefix={<PhoneOutlined />} placeholder="Nhập số điện thoại (10 chữ số)" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Mật khẩu"
                      name="password"
                      rules={[
                        { required: true, message: 'Vui lòng nhập mật khẩu!' },
                        { min: 6, message: 'Mật khẩu ít nhất 6 ký tự!' },
                      ]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Xác nhận mật khẩu"
                      name="confirmPassword"
                      rules={[{ required: true, message: 'Vui lòng xác nhận mật khẩu!' }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="Xác nhận mật khẩu" size="large" />
                    </Form.Item>

                    <Form.Item>
                      <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                        Đăng Ký
                      </Button>
                    </Form.Item>
                  </Form>
                </TabPane>
              </Tabs>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}
