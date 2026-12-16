/**
 * Minimal client-side router.
 * ---------------------------------------------------------------------------
 * A tiny stand-in for the small slice of `react-router-dom` this app uses:
 * Router, Routes, Route, Outlet, Link, NavLink, Navigate, useLocation,
 * useNavigate, useParams.
 *
 * It exists so the prototype runs with the dependencies already installed.
 * When the project gets a working package manager, install react-router-dom,
 * repoint the imports in `src/**` at it, and delete this file.
 */
import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const LocationContext = createContext(null);
const RouteContext = createContext({ params: {}, outlet: null });

/* ------------------------------- path utils ------------------------------- */

function splitPath(path = '/') {
  return String(path).split('/').filter(Boolean);
}

function joinPaths(parent = '/', child = '') {
  // A child that is already absolute wins (lets us reuse ROUTES constants).
  if (String(child).startsWith('/')) return normalize(String(child));
  return normalize('/' + [...splitPath(parent), ...splitPath(child)].join('/'));
}

function normalize(path) {
  return '/' + splitPath(path).join('/');
}

function readLocation() {
  const { pathname, search, hash } = window.location;
  return {
    pathname: pathname || '/',
    search: search || '',
    hash: hash || '',
    state: window.history.state ?? null,
  };
}

/** Match a pattern (supporting :param and *) against a pathname. */
function matchPath(pattern, pathname) {
  const patternSeg = splitPath(pattern);
  const pathSeg = splitPath(pathname);
  const params = {};

  for (let i = 0; i < patternSeg.length; i++) {
    const seg = patternSeg[i];
    if (seg === '*') {
      params['*'] = pathSeg.slice(i).join('/');
      return params;
    }
    if (i >= pathSeg.length) return null;
    if (seg.startsWith(':')) {
      params[seg.slice(1)] = decodeURIComponent(pathSeg[i]);
    } else if (seg !== pathSeg[i]) {
      return null;
    }
  }

  return pathSeg.length === patternSeg.length ? params : null;
}

/* ------------------------------ route objects ----------------------------- */

function toRouteObjects(children) {
  const routes = [];
  Children.forEach(children, (el) => {
    if (!isValidElement(el)) return;
    routes.push({
      path: el.props.path,
      element: el.props.element,
      children: toRouteObjects(el.props.children),
    });
  });
  return routes;
}

function flattenRoutes(routes, branch = [], branches = []) {
  for (const route of routes) {
    const parentPath = branch[branch.length - 1]?.fullPath ?? '/';
    const full = { ...route, fullPath: joinPaths(parentPath, route.path) };
    const next = [...branch, full];
    if (route.children.length) {
      flattenRoutes(route.children, next, branches);
    } else {
      branches.push(next);
    }
  }
  return branches;
}

function score(branch) {
  const leaf = branch[branch.length - 1];
  const segments = splitPath(leaf.fullPath);
  const isSplat = segments.includes('*');
  return (isSplat ? 0 : 1000) + segments.length * 10;
}

function pickMatch(branches, pathname) {
  let best = null;
  let bestScore = -1;
  branches.forEach((branch, index) => {
    const leaf = branch[branch.length - 1];
    const params = matchPath(leaf.fullPath, pathname);
    if (!params) return;
    const weighted = score(branch) * 1000 - index;
    if (weighted > bestScore) {
      bestScore = weighted;
      best = { branch, params };
    }
  });
  return best;
}

function renderBranch(branch, params, index) {
  const route = branch[index];
  const next = index + 1 < branch.length ? renderBranch(branch, params, index + 1) : null;
  return (
    <RouteContext.Provider key={index} value={{ params, outlet: next }}>
      {route.element ?? next}
    </RouteContext.Provider>
  );
}

/* --------------------------------- Router --------------------------------- */

export function Router({ children }) {
  const [location, setLocation] = useState(readLocation);

  useEffect(() => {
    const onPop = () => setLocation(readLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    if (typeof to !== 'string') return;
    const { replace = false, state = null } = options;
    const url = new URL(to, window.location.origin);
    const next = {
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      state,
    };
    if (replace) window.history.replaceState(state, '', url);
    else window.history.pushState(state, '', url);
    setLocation(next);
  }, []);

  const value = useMemo(() => ({ location, navigate }), [location, navigate]);
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function Routes({ children }) {
  const { pathname } = useLocation();
  const routeObjects = toRouteObjects(children);
  const branches = useMemo(() => flattenRoutes(routeObjects), [routeObjects]);
  const match = useMemo(() => pickMatch(branches, pathname), [branches, pathname]);
  if (!match) return null;
  return renderBranch(match.branch, match.params, 0);
}

/** Declarative only — Routes reads its props, this never renders on its own. */
export function Route() {
  return null;
}

export function Outlet() {
  const ctx = useContext(RouteContext);
  return ctx.outlet ?? null;
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used inside <Router>');
  return ctx.location;
}

export function useNavigate() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useNavigate must be used inside <Router>');
  return ctx.navigate;
}

export function useParams() {
  return useContext(RouteContext).params;
}

/* ---------------------------------- Links --------------------------------- */

export const Link = forwardRef(function Link(
  { to, replace = false, state = null, target, onClick, children, ...rest },
  ref,
) {
  const navigate = useNavigate();

  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (target && target !== '_self') return;
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    if (event.button !== 0) return;
    event.preventDefault();
    navigate(to, { replace, state });
  };

  return (
    <a ref={ref} href={to} target={target} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
});

export function NavLink({
  to,
  end = false,
  className,
  style,
  children,
  replace,
  state,
  ...rest
}) {
  const { pathname } = useLocation();
  const isActive = end
    ? pathname === to
    : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <Link
      to={to}
      replace={replace}
      state={state}
      aria-current={isActive ? 'page' : undefined}
      className={typeof className === 'function' ? className({ isActive }) : className}
      style={typeof style === 'function' ? style({ isActive }) : style}
      {...rest}
    >
      {typeof children === 'function' ? children({ isActive }) : children}
    </Link>
  );
}

export function Navigate({ to, replace = false, state = null }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace, state });
  }, [navigate, to, replace, state]);
  return null;
}
