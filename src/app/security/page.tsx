"use client";

import { useState } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Grid,
  Icon,
  Badge,
  Input
} from "@once-ui-system/core";

interface SecurityFeature {
  title: string;
  description: string;
  status: 'enabled' | 'disabled' | 'recommended';
  icon: string;
  color: string;
}

const securityFeatures: SecurityFeature[] = [
  {
    title: 'Two-Factor Authentication',
    description: 'Add an extra layer of security with SMS or authenticator app',
    status: 'enabled',
    icon: 'shield',
    color: 'success-medium'
  },
  {
    title: 'Biometric Login',
    description: 'Use fingerprint or face recognition for quick secure access',
    status: 'enabled',
    icon: 'fingerprint',
    color: 'success-medium'
  },
  {
    title: 'Transaction PIN',
    description: 'Require PIN for transactions over $100',
    status: 'disabled',
    icon: 'lock',
    color: 'warning-medium'
  },
  {
    title: 'Device Notifications',
    description: 'Get notified when your account is accessed from new devices',
    status: 'enabled',
    icon: 'notifications',
    color: 'success-medium'
  },
  {
    title: 'Fraud Monitoring',
    description: 'AI-powered fraud detection monitors all transactions',
    status: 'enabled',
    icon: 'eye',
    color: 'info-medium'
  },
  {
    title: 'Session Timeout',
    description: 'Automatically log out after 15 minutes of inactivity',
    status: 'recommended',
    icon: 'timer',
    color: 'accent-medium'
  }
];

export default function Security() {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'enabled':
        return <Badge background="success-alpha-weak" color="success-medium">Enabled</Badge>;
      case 'disabled':
        return <Badge background="danger-alpha-weak" color="danger-medium">Disabled</Badge>;
      case 'recommended':
        return <Badge background="warning-alpha-weak" color="warning-medium">Recommended</Badge>;
      default:
        return <Badge background="neutral-alpha-weak" color="neutral-medium">Unknown</Badge>;
    }
  };

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Security & Privacy
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Security Score */}
      <Card padding="xl" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--info-alpha-weak) 100%)',
        border: '1px solid var(--success-border-medium)'
      }}>
        <Flex direction="column" gap="m" horizontal="center">
          <Icon name="shield" size="xl" color="success-medium" />
          <Heading variant="display-strong-l" color="success-strong" align="center">
            Excellent Security
          </Heading>
          <Text variant="body-default-m" color="success-medium" align="center">
            Your account security score: 9/10
          </Text>
          <Badge background="success-alpha-weak" color="success-medium">
            Bank-Grade Protection Active
          </Badge>
        </Flex>
      </Card>

      {/* Security Features */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Security Features</Heading>
          <Grid columns="2" gap="m" fillWidth>
            {securityFeatures.map((feature) => (
              <Card 
                key={feature.title}
                padding="l" 
                style={{ 
                  border: '1px solid var(--neutral-border-weak)',
                  transition: 'all 0.2s ease'
                }}
              >
                <Flex direction="column" gap="m">
                  <Flex horizontal="between" vertical="center">
                    <Flex gap="m" vertical="center">
                      <Icon name={feature.icon} size="m" color={feature.color} />
                      <Text variant="body-default-m" weight="strong">{feature.title}</Text>
                    </Flex>
                    {getStatusBadge(feature.status)}
                  </Flex>
                  
                  <Text variant="body-default-s" color="neutral-medium">
                    {feature.description}
                  </Text>
                  
                  <Flex gap="s">
                    {feature.status === 'disabled' || feature.status === 'recommended' ? (
                      <Button variant="primary" size="s">
                        Enable
                      </Button>
                    ) : (
                      <Button variant="secondary" size="s">
                        Configure
                      </Button>
                    )}
                    <Button variant="tertiary" size="s">
                      Learn More
                    </Button>
                  </Flex>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Flex>
      </Card>

      {/* Recent Security Activity */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Recent Security Activity</Heading>
          <Flex direction="column" gap="m">
            {[
              { 
                action: 'Successful login from Chrome on Windows',
                time: '2 hours ago',
                location: 'New York, US',
                status: 'success',
                icon: 'login'
              },
              { 
                action: 'Password changed successfully',
                time: '3 days ago',
                location: 'New York, US',
                status: 'info',
                icon: 'key'
              },
              { 
                action: 'New device detected and blocked',
                time: '1 week ago',
                location: 'Unknown location',
                status: 'warning',
                icon: 'block'
              },
              { 
                action: 'Two-factor authentication enabled',
                time: '2 weeks ago',
                location: 'New York, US',
                status: 'success',
                icon: 'shield'
              }
            ].map((activity, index) => (
              <Flex 
                key={index}
                horizontal="between" 
                vertical="center"
                paddingY="m"
                paddingX="l"
                radius="s"
                style={{ border: '1px solid var(--neutral-border-weak)' }}
              >
                <Flex gap="m" vertical="center">
                  <Icon 
                    name={activity.icon} 
                    size="s" 
                    color={
                      activity.status === 'success' ? 'success-medium' :
                      activity.status === 'warning' ? 'warning-medium' :
                      'info-medium'
                    } 
                  />
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-m">{activity.action}</Text>
                    <Text variant="body-default-xs" color="neutral-medium">
                      {activity.location} • {activity.time}
                    </Text>
                  </Flex>
                </Flex>
                <Badge 
                  background={`${activity.status}-alpha-weak` as any} 
                  color={`${activity.status}-medium` as any}
                >
                  {activity.status}
                </Badge>
              </Flex>
            ))}
          </Flex>
        </Flex>
      </Card>

      {/* Change Password */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Password Management</Heading>
            <Button 
              variant="secondary" 
              onClick={() => setShowChangePassword(!showChangePassword)}
            >
              {showChangePassword ? 'Cancel' : 'Change Password'}
            </Button>
          </Flex>
          
          {showChangePassword ? (
            <Grid columns="2" gap="m" fillWidth>
              <Flex direction="column" gap="m">
                <Input
                  id="currentPassword"
                  type="password"
                  label="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <Input
                  id="newPassword"
                  type="password"
                  label="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <Input
                  id="confirmPassword"
                  type="password"
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <Button variant="primary">
                  Update Password
                </Button>
              </Flex>
              <Flex direction="column" gap="s">
                <Text variant="body-default-m" weight="strong">Password Requirements:</Text>
                <Flex direction="column" gap="xs">
                  <Flex gap="s" vertical="center">
                    <Icon name="check" size="xs" color="success-medium" />
                    <Text variant="body-default-s">At least 8 characters</Text>
                  </Flex>
                  <Flex gap="s" vertical="center">
                    <Icon name="check" size="xs" color="success-medium" />
                    <Text variant="body-default-s">Include uppercase letters</Text>
                  </Flex>
                  <Flex gap="s" vertical="center">
                    <Icon name="check" size="xs" color="success-medium" />
                    <Text variant="body-default-s">Include numbers</Text>
                  </Flex>
                  <Flex gap="s" vertical="center">
                    <Icon name="check" size="xs" color="success-medium" />
                    <Text variant="body-default-s">Include special characters</Text>
                  </Flex>
                </Flex>
              </Flex>
            </Grid>
          ) : (
            <Flex direction="column" gap="s">
              <Text variant="body-default-s" color="neutral-medium">
                Last password change: 3 days ago
              </Text>
              <Text variant="body-default-s" color="success-medium">
                Your password strength: Strong
              </Text>
            </Flex>
          )}
        </Flex>
      </Card>

      {/* Privacy Settings */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Privacy Settings</Heading>
          <Grid columns="2" gap="m" fillWidth>
            <Flex direction="column" gap="s">
              <Text variant="body-default-m" weight="strong">Data Sharing</Text>
              <Text variant="body-default-s" color="neutral-medium">
                Control how your data is used for analytics and improvements
              </Text>
              <Button variant="secondary" size="s">
                Manage Preferences
              </Button>
            </Flex>
            <Flex direction="column" gap="s">
              <Text variant="body-default-m" weight="strong">Account Visibility</Text>
              <Text variant="body-default-s" color="neutral-medium">
                Choose who can find your account and send you money
              </Text>
              <Button variant="secondary" size="s">
                Privacy Controls
              </Button>
            </Flex>
          </Grid>
        </Flex>
      </Card>

      {/* Compliance & Certifications */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Security Certifications</Heading>
          <Grid columns="4" gap="m" fillWidth>
            <Flex direction="column" gap="s" horizontal="center">
              <Icon name="shield" size="l" color="success-medium" />
              <Text variant="body-default-s" weight="strong" align="center">SOC 2 Type II</Text>
              <Text variant="body-default-xs" color="neutral-medium" align="center">
                Security compliance certified
              </Text>
            </Flex>
            <Flex direction="column" gap="s" horizontal="center">
              <Icon name="lock" size="l" color="info-medium" />
              <Text variant="body-default-s" weight="strong" align="center">256-bit SSL</Text>
              <Text variant="body-default-xs" color="neutral-medium" align="center">
                Bank-grade encryption
              </Text>
            </Flex>
            <Flex direction="column" gap="s" horizontal="center">
              <Icon name="eye" size="l" color="accent-medium" />
              <Text variant="body-default-s" weight="strong" align="center">PCI DSS</Text>
              <Text variant="body-default-xs" color="neutral-medium" align="center">
                Payment card security
              </Text>
            </Flex>
            <Flex direction="column" gap="s" horizontal="center">
              <Icon name="verified" size="l" color="warning-medium" />
              <Text variant="body-default-s" weight="strong" align="center">FDIC Insured</Text>
              <Text variant="body-default-xs" color="neutral-medium" align="center">
                Up to $250,000 protected
              </Text>
            </Flex>
          </Grid>
        </Flex>
      </Card>
    </Flex>
  );
}
