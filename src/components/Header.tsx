"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Flex, Line, ToggleButton, Button, Icon } from "@once-ui-system/core";
import { routes, display, person, dashboard, send, receive, history, profile } from "@/resources";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationButton } from "./NotificationButton";
import styles from "./Header.module.scss";

type TimeDisplayProps = {
  timeZone: string;
  locale?: string;
};

const TimeDisplay: React.FC<TimeDisplayProps> = ({ timeZone, locale = "en-GB" }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      const timeString = new Intl.DateTimeFormat(locale, options).format(now);
      setCurrentTime(timeString);
    };

    updateTime();
    const intervalId = setInterval(updateTime, 1000);
    return () => clearInterval(intervalId);
  }, [timeZone, locale]);

  return <>{currentTime}</>;
};

export const Header = () => {
  const pathname = usePathname() ?? "";
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    checkAuthStatus();
    
    const handleAuthChange = () => checkAuthStatus();
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    
    window.addEventListener('auth-change', handleAuthChange);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('auth-change', handleAuthChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [pathname]);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/check-auth');
      setIsAuthenticated(response.ok);
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <Flex
      as="header"
      className={`${styles.position} ${isScrolled ? styles.scrolled : ''}`}
      zIndex={9}
      fillWidth
      padding="8"
      horizontal="center"
    >
      <Flex fillWidth horizontal="center">
        <nav className={styles.nav}>
          <ToggleButton 
            prefixIcon="home" 
            href="/" 
            selected={pathname === "/"} 
            size="s"
          />
          <Line background="neutral-alpha-medium" vert maxHeight="24" />
          
          {/* Main Navigation */}
          {routes["/dashboard"] && (
            <ToggleButton
              prefixIcon="dashboard"
              href="/dashboard"
              label="Dashboard"
              selected={pathname === "/dashboard"}
              size="s"
            />
          )}
          {routes["/send"] && (
            <ToggleButton
              prefixIcon="send"
              href="/send"
              label="Send"
              selected={pathname.startsWith("/send")}
              size="s"
            />
          )}
          {routes["/receive"] && (
            <ToggleButton
              prefixIcon="receive"
              href="/receive"
              label="Receive"
              selected={pathname.startsWith("/receive")}
              size="s"
            />
          )}
          {routes["/history"] && (
            <ToggleButton
              prefixIcon="history"
              href="/history"
              label="History"
              selected={pathname.startsWith("/history")}
              size="s"
            />
          )}
          {routes["/profile"] && (
            <ToggleButton
              prefixIcon="person"
              href="/profile"
              label="Profile"
              selected={pathname.startsWith("/profile")}
              size="s"
            />
          )}

          <Line background="neutral-alpha-medium" vert maxHeight="24" />
          
          {/* Action Icons */}
          <NotificationButton />
          
          <Button 
            href="/settings" 
            variant="secondary" 
            size="s"
            aria-label="Settings"
          >
            <Icon name="gear" size="s" />
          </Button>

          {display.themeSwitcher && (
            <>
              <Line background="neutral-alpha-medium" vert maxHeight="24" />
              <ThemeToggle />
            </>
          )}
        </nav>
      </Flex>
      
      {/* Time Display */}
      <Flex
        fillWidth
        horizontal="end"
        vertical="center"
        style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)' }}
      >
        {display.time && (
          <Flex className={styles.hideOnMobile}>
            <TimeDisplay timeZone={person.location} />
          </Flex>
        )}
      </Flex>
    </Flex>
  );
};
