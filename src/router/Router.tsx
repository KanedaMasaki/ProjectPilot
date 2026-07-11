import { useState, useEffect, createContext, useContext } from 'react';
import type { ReactNode } from 'react';

interface RouterContextType {
  path: string;
  params: Record<string, string>;
  navigate: (path: string) => void;
}

const RouterContext = createContext<RouterContextType>({
  path: '/',
  params: {},
  navigate: () => {},
});

export function useRouter() {
  return useContext(RouterContext);
}

function getHashPath(): string {
  return window.location.hash.slice(1) || '/';
}

function matchRoute(pattern: string, path: string): Record<string, string> | null {
  const patternParts = pattern.split('/');
  const pathParts = path.split('/');
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

interface Route {
  path: string;
  component: React.ComponentType;
}

export function Router({ routes, fallback }: { routes: Route[]; fallback?: ReactNode }) {
  const [currentPath, setCurrentPath] = useState(getHashPath());
  useEffect(() => {
    const handleHashChange = () => setCurrentPath(getHashPath());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);
  const navigate = (path: string) => { window.location.hash = path; };
  for (const route of routes) {
    const params = matchRoute(route.path, currentPath);
    if (params !== null) {
      const Component = route.component;
      return (
        <RouterContext.Provider value={{ path: currentPath, params, navigate }}>
          <Component />
        </RouterContext.Provider>
      );
    }
  }
  return (
    <RouterContext.Provider value={{ path: currentPath, params: {}, navigate }}>
      {fallback || <div>Page not found</div>}
    </RouterContext.Provider>
  );
}
