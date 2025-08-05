import { Flex, Heading, Text, Column, Button } from "@once-ui-system/core";
import { LoginForm } from "@/components";

export default function Login() {
  return (
    <Column paddingY="128" fillWidth horizontal="center" className="centered-form">
      <Flex direction="column" gap="xl" maxWidth={32} horizontal="center" style={{ width: '100%' }}>
        <Flex direction="column" gap="m" horizontal="center">
          <Heading variant="display-strong-l" align="center">
            Welcome to Bantu-Sphere
          </Heading>
          <Text variant="heading-default-m" color="neutral-medium" align="center" wrap="balance">
            Your secure digital wallet for fast, easy payments and transfers
          </Text>
        </Flex>
        
        <Flex horizontal="center" style={{ width: '100%' }}>
          <LoginForm />
        </Flex>

        {/* Signup Link */}
        <Flex direction="column" gap="m" horizontal="center">
          <Text variant="body-default-s" color="neutral-medium" align="center">
            Don't have an account yet?
          </Text>
          <Button href="/signup" variant="secondary" size="m">
            Create Your Account with Subscription
          </Button>
        </Flex>

        {/* Feature highlights */}
        <Flex direction="column" gap="l" paddingTop="xl">
          <Heading variant="heading-strong-m" align="center">
            Why Choose Bantu-Sphere?
          </Heading>
          
          <Flex direction="column" gap="m">
            <Flex direction="column" gap="xs">
              <Text variant="body-default-m" weight="strong">
                🔒 Bank-Level Security
              </Text>
              <Text variant="body-default-s" color="neutral-medium">
                Your funds are protected with enterprise-grade encryption and multi-factor authentication
              </Text>
            </Flex>

            <Flex direction="column" gap="xs">
              <Text variant="body-default-m" weight="strong">
                ⚡ Instant Transfers
              </Text>
              <Text variant="body-default-s" color="neutral-medium">
                Send and receive money instantly with just an email address
              </Text>
            </Flex>

            <Flex direction="column" gap="xs">
              <Text variant="body-default-m" weight="strong">
                💳 Easy Deposits
              </Text>
              <Text variant="body-default-s" color="neutral-medium">
                Add money to your wallet using any major credit card or bank transfer
              </Text>
            </Flex>

            <Flex direction="column" gap="xs">
              <Text variant="body-default-m" weight="strong">
                📱 Mobile Optimized
              </Text>
              <Text variant="body-default-s" color="neutral-medium">
                Access your wallet anytime, anywhere with our responsive web app
              </Text>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Column>
  );
}
