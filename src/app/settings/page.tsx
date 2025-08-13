"use client";

import { Flex, Heading, Text, Card, Button, Grid, Icon } from "@once-ui-system/core";

export default function SettingsPage() {
  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex horizontal="between" vertical="center">
        <Heading variant="display-strong-s">Settings</Heading>
        <Button href="/dashboard" variant="secondary">Back to Dashboard</Button>
      </Flex>
      <Card padding="xl">
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">General</Heading>
          <Grid columns="2" gap="m">
            <Card padding="l">
              <Flex gap="m" vertical="center">
                <Icon name="person" size="m" />
                <Flex direction="column" gap="xs">
                  <Text variant="body-default-m" weight="strong">Profile</Text>
                  <Text variant="body-default-s" color="neutral-medium">Manage your personal information</Text>
                </Flex>
              </Flex>
              <Button href="/profile" variant="secondary" style={{ marginTop: '12px' }}>Open Profile</Button>
            </Card>
            <Card padding="l">
              <Flex gap="m" vertical="center">
                <Icon name="shield" size="m" />
                <Flex direction="column" gap="xs">
                  <Text variant="body-default-m" weight="strong">Security</Text>
                  <Text variant="body-default-s" color="neutral-medium">Two-factor, session timeout, and more</Text>
                </Flex>
              </Flex>
              <Button href="/security" variant="secondary" style={{ marginTop: '12px' }}>Open Security</Button>
            </Card>
          </Grid>
        </Flex>
      </Card>
    </Flex>
  );
}
