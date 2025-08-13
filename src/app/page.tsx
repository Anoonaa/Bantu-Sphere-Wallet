import React from "react";
import { cookies } from "next/headers";
import { Column, Flex, Heading, Text, Button } from "@once-ui-system/core";
import DashboardPage from "./dashboard/page";
import { home } from "@/resources";

export default async function Home() {
  // Server-side check: show marketing/landing for guests, dashboard for authenticated users
  const cookieStore = await cookies();
  const authRaw = cookieStore.get("auth-token")?.value;
  let isAuthed = false;
  try {
    if (authRaw) {
      const parsed = JSON.parse(authRaw);
      isAuthed = Boolean(parsed?.id);
    }
  } catch {}

  if (isAuthed) {
    return <DashboardPage />;
  }

  // Landing page (unauthenticated)
  return (
    <Column paddingY="128" fillWidth horizontal="center">
      <Flex direction="column" gap="l" horizontal="center" style={{ maxWidth: 900, width: "100%" }}>
        <Heading variant="display-strong-l" align="center" className="hero-title">
          {home.headline}
        </Heading>
        <Text variant="heading-default-m" color="neutral-medium" align="center" className="hero-subtitle">
          {home.subline}
        </Text>
        <Flex gap="m" horizontal="center" paddingTop="l">
          <Button href="/login" variant="primary" size="l">Sign In</Button>
          <Button href="/signup" variant="secondary" size="l">Create Account</Button>
        </Flex>
      </Flex>
    </Column>
  );
}
