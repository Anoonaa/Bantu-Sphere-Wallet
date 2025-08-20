"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { routes, protectedRoutes } from "@/resources";
import { Flex, Spinner, Heading, Column } from "@once-ui-system/core";
import NotFound from "@/app/not-found";
import { LoginForm } from "@/components/LoginForm";

interface RouteGuardProps {
  children: React.ReactNode;
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const pathname = usePathname();
  const [isRouteEnabled, setIsRouteEnabled] = useState(false);
  const [isPasswordRequired, setIsPasswordRequired] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const performChecks = async () => {
      setLoading(true);
      setIsRouteEnabled(false);
      setIsPasswordRequired(false);
      setIsAuthenticated(false);

      const checkRouteEnabled = () => {
        if (!pathname) return false;

        if (pathname in routes) {
          return routes[pathname as keyof typeof routes];
        }

        const dynamicRoutes = ["/blog", "/work", "/admin/loans/view", "/admin/loans/borrowers/view"] as const;
        for (const route of dynamicRoutes) {
          if (pathname?.startsWith(route) && routes[route]) {
            return true;
          }
        }

        return false;
      };

      const routeEnabled = checkRouteEnabled();
      setIsRouteEnabled(routeEnabled);

      // Get list of public routes
      const publicRoutes = [
        '/', 
        '/login', 
        '/signup', 
        '/about', 
        '/blog',
        '/admin',
        '/admin/loans',
        '/admin/loans/create',
        '/admin/loans/payments',
        '/admin/loans/borrowers',
        '/admin/loans/borrowers/create',
        '/admin/loans/borrowers/view',
        '/admin/loans/all',
        '/admin/loans/view',
        '/borrower',
        '/borrower/loans'
      ];
      
      // Check if current route is public
      const isPublicRoute = publicRoutes.includes(pathname || '') || 
                           pathname?.startsWith('/admin/') || 
                           pathname?.startsWith('/borrower/');
      
      if (isPublicRoute) {
        setLoading(false);
        return;
      }

      // Check if current route is protected
      const isProtectedRoute = protectedRoutes[pathname as keyof typeof protectedRoutes];
      setIsPasswordRequired(isProtectedRoute);

      // Only check authentication for protected routes
      if (isProtectedRoute) {
        try {
          const response = await fetch("/api/check-auth", {
            credentials: 'include'
          });
          
          const data = await response.json();
          
          if (response.ok && data.authenticated) {
            setIsAuthenticated(true);
          } else {
            // Redirect to landing page if not authenticated
            window.location.href = '/';
          }
        } catch (error) {
          console.error("Auth check failed:", error);
          // Redirect to landing page on error
          window.location.href = '/';
        }
      }

      setLoading(false);
    };

    performChecks();
  }, [pathname]);

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  if (!isRouteEnabled) {
    return <NotFound />;
  }

  if (isPasswordRequired && !isAuthenticated) {
    return (
      <Column paddingY="128" maxWidth={24} gap="24" center>
        <Heading align="center" wrap="balance">
          Welcome to Bantu Cash
        </Heading>
        <Column fillWidth gap="8" horizontal="center">
          <LoginForm />
        </Column>
      </Column>
    );
  }

  return <>{children}</>;
};

export { RouteGuard };
