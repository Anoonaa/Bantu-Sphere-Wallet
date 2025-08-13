"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { Flex, Line, ToggleButton, Button, Icon } from "@once-ui-system/core";
import { routes, display, person, dashboard, send, receive, history, profile } from "@/resources";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationButton } from "./NotificationButton";
import styles from "./Header.module.scss";



export const Header = () => {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const handleNavigation = useCallback((path: string) => {
    router.push(path);
  }, [router]);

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
          <Button 
            prefixIcon="home"
            onClick={() => handleNavigation('/')}
            size="s"
            variant="secondary"
            className={`${styles.navButton} ${pathname === "/" ? styles.active : ''}`}
          />
          <Line background="neutral-alpha-medium" vert maxHeight="24" />
          
          {/* Main Navigation */}
          {routes["/dashboard"] && (
            <Button 
              prefixIcon="dashboard"
              onClick={() => handleNavigation('/dashboard')}
              size="s"
              variant="secondary"
              className={`${styles.navButton} ${pathname === "/dashboard" ? styles.active : ''}`}
            >
              Dashboard
            </Button>
          )}
          {routes["/send"] && (
            <Button
              prefixIcon="send"
              onClick={() => handleNavigation('/send')}
              size="s"
              variant="secondary"
              className={`${styles.navButton} ${pathname.startsWith("/send") ? styles.active : ''}`}
            >
              Send
            </Button>
          )}
          {routes["/receive"] && (
            <Button
              prefixIcon="receive"
              onClick={() => handleNavigation('/receive')}
              size="s"
              variant="secondary"
              className={`${styles.navButton} ${pathname.startsWith("/receive") ? styles.active : ''}`}
            >
              Receive
            </Button>
          )}
          {routes["/history"] && (
            <Button
              prefixIcon="history"
              onClick={() => handleNavigation('/history')}
              size="s"
              variant="secondary"
              className={`${styles.navButton} ${pathname.startsWith("/history") ? styles.active : ''}`}
            >
              History
            </Button>
          )}
          {routes["/profile"] && (
            <Button
              prefixIcon="person"
              onClick={() => handleNavigation('/profile')}
              size="s"
              variant="secondary"
              className={`${styles.navButton} ${pathname.startsWith("/profile") ? styles.active : ''}`}
            >
              Profile
            </Button>
          )}

          <Line background="neutral-alpha-medium" vert maxHeight="24" />
          
          {/* Action Icons */}
          <NotificationButton />
          
          <Button 
            onClick={() => handleNavigation('/settings')}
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
      

    </Flex>
  );
};
