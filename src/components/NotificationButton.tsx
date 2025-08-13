"use client";

import { useState, useEffect } from "react";
import { Icon, Button, Card, Text, Flex, Heading, Badge } from "@once-ui-system/core";

interface Notification {
  id: string;
  type: 'transaction' | 'security' | 'update' | 'payment';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  urgent: boolean;
}

export const NotificationButton = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      // For now, use mock data. In production, fetch from API
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'transaction',
          title: 'Payment Received',
          message: 'You received $25.00 from John Doe',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          read: false,
          urgent: false
        },
        {
          id: '2',
          type: 'security',
          title: 'Security Alert',
          message: 'New login detected from Chrome on Windows',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          read: false,
          urgent: true
        },
        {
          id: '3',
          type: 'payment',
          title: 'Payment Sent',
          message: 'Successfully sent $15.00 to recipient@example.com',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          read: true,
          urgent: false
        },
        {
          id: '4',
          type: 'update',
          title: 'Wallet Update',
          message: 'New features available: Multi-currency support and QR payments',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          read: true,
          urgent: false
        }
      ];

      setNotifications(mockNotifications);
      setUnreadCount(mockNotifications.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
    setUnreadCount(0);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'transaction': return '💰';
      case 'security': return '🔒';
      case 'payment': return '💸';
      case 'update': return '🆕';
      default: return '📄';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <div style={{ position: 'relative' }}>
      <Button
        variant="secondary"
        onClick={() => setShowNotifications(!showNotifications)}
        style={{ position: 'relative', padding: 0, minWidth: '40px', minHeight: '40px', borderRadius: '50%' }}
        aria-label="Notifications"
      >
        <Icon name="bellOutline" size="s" color="accent-medium" />
        {unreadCount > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#22c55e',
              border: '1px solid white',
              boxShadow: '0 0 6px #22c55e, 0 0 12px #22c55e80',
              animation: 'pulse 2s infinite',
              zIndex: 1
            }}
          />
        )}
        <style jsx>{`
          @keyframes pulse {
            0% {
              box-shadow: 0 0 6px #22c55e, 0 0 12px #22c55e80;
            }
            50% {
              box-shadow: 0 0 10px #22c55e, 0 0 20px #22c55e80, 0 0 30px #22c55e40;
            }
            100% {
              box-shadow: 0 0 6px #22c55e, 0 0 12px #22c55e80;
            }
          }
        `}</style>
      </Button>

      {showNotifications && (
        <>
          {/* Backdrop */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.1)',
              zIndex: 9998,
              backdropFilter: 'blur(2px)'
            }}
            onClick={() => setShowNotifications(false)}
          />
          
          {/* Notification Panel */}
          <Card
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              width: window?.innerWidth < 768 ? 'calc(100vw - 32px)' : '320px',
              maxHeight: '80vh',
              overflowY: 'auto',
              zIndex: 9999,
              boxShadow: '0 12px 48px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--neutral-border-medium)',
              padding: 0
            }}
          >
            <Flex direction="column">
              {/* Header */}
              <Flex
                paddingX="m"
                paddingY="s"
                horizontal="between"
                vertical="center"
                style={{ borderBottom: '1px solid var(--neutral-border-weak)' }}
              >
                <Heading variant="heading-strong-s">Notifications</Heading>
                {unreadCount > 0 && (
                  <Button
                    variant="secondary"
                    size="s"
                    onClick={markAllAsRead}
                  >
                    Mark all read
                  </Button>
                )}
              </Flex>

              {/* Notifications List */}
              {notifications.length === 0 ? (
                <Flex
                  direction="column"
                  gap="s"
                  paddingX="l"
                  paddingY="xl"
                  horizontal="center"
                >
                  <Icon name="notification" size="l" color="neutral-medium" />
                  <Text variant="body-default-s" color="neutral-medium" align="center">
                    No notifications yet
                  </Text>
                </Flex>
              ) : (
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {notifications.map((notification) => (
                    <Flex
                      key={notification.id}
                      direction="column"
                      gap="xs"
                      paddingX="m"
                      paddingY="s"
                    style={{
                      borderBottom: '1px solid var(--neutral-border-weak)',
                      background: notification.read ? 'transparent' : 'var(--neutral-alpha-weak)',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <Flex horizontal="between" vertical="start" gap="s">
                      <Flex gap="s" vertical="start">
                        <Text style={{ fontSize: '16px' }}>
                          {getNotificationIcon(notification.type)}
                        </Text>
                        <Flex direction="column" gap="xs">
                          <Flex gap="xs" vertical="center">
                            <Text 
                              variant="body-default-s" 
                              color={notification.read ? "neutral-medium" : "neutral-strong"}
                              style={{ fontWeight: notification.read ? 'normal' : '600' }}
                            >
                              {notification.title}
                            </Text>
                            {notification.urgent && (
                              <Badge>
                                <Text color="danger-medium">Urgent</Text>
                              </Badge>
                            )}
                          </Flex>
                          <Text 
                            variant="body-default-xs" 
                            color="neutral-medium"
                          >
                            {notification.message}
                          </Text>
                        </Flex>
                      </Flex>
                      <Text variant="body-default-xs" color="neutral-weak">
                        {formatTime(notification.timestamp)}
                      </Text>
                    </Flex>
                    {!notification.read && (
                      <div
                        style={{
                          width: '4px',
                          height: '4px',
                          borderRadius: '50%',
                          background: 'var(--accent-medium)',
                          position: 'absolute',
                          right: '8px',
                          top: '12px'
                        }}
                      />
                    )}
                    </Flex>
                  ))}
                </div>
              )}

              {/* Footer */}
              <Flex
                paddingX="m"
                paddingY="s"
                horizontal="center"
                style={{ borderTop: '1px solid var(--neutral-border-weak)' }}
              >
                <Button
                  variant="secondary"
                  size="s"
                  href="/notifications"
                  onClick={() => setShowNotifications(false)}
                >
                  View all notifications
                </Button>
              </Flex>
            </Flex>
          </Card>
        </>
      )}
    </div>
  );
};
