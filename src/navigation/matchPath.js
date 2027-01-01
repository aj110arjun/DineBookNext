/**
 * Route pattern matching for React-Router-style patterns (`/a/:id`, `/a/:tab?`, `/a/*`).
 *
 * Ported from React Router 6 so `routeMetadata.js` and breadcrumbs keep their
 * exact matching rules after the move to the Next.js App Router. Pure JS so
 * Node tests can import it.
 */

function compilePath(path, caseSensitive = false, end = true) {
  const params = [];
  let regexpSource =
    "^" +
    path
      .replace(/\/*\*?$/, "")
      .replace(/^\/*/, "/")
      .replace(/[\\.*+^${}|()[\]]/g, "\\$&")
      .replace(/\/:([\w-]+)(\?)?/g, (_, paramName, isOptional) => {
        params.push({ paramName, isOptional: isOptional != null });
        return isOptional ? "/?([^\\/]+)?" : "/([^\\/]+)";
      });
  if (path.endsWith("*")) {
    params.push({ paramName: "*" });
    regexpSource +=
      path === "*" || path === "/*" ? "(.*)$" : "(?:\\/(.+)|\\/*)$";
  } else if (end) {
    regexpSource += "\\/*$";
  } else if (path !== "" && path !== "/") {
    regexpSource += "(?:(?=\\/|$))";
  }
  return [new RegExp(regexpSource, caseSensitive ? undefined : "i"), params];
}

/**
 * Match `pathname` against a pattern string or `{ path, caseSensitive, end }`.
 * Returns `{ params, pathname, pathnameBase, pattern }` or `null`.
 */
export function matchPath(pattern, pathname) {
  const options =
    typeof pattern === "string"
      ? { path: pattern, caseSensitive: false, end: true }
      : pattern;
  const [matcher, compiledParams] = compilePath(
    options.path,
    options.caseSensitive,
    options.end ?? true,
  );
  const match = pathname.match(matcher);
  if (!match) return null;
  const matchedPathname = match[0];
  let pathnameBase = matchedPathname.replace(/(.)\/+$/, "$1");
  const captureGroups = match.slice(1);
  const params = compiledParams.reduce(
    (memo, { paramName, isOptional }, index) => {
      if (paramName === "*") {
        const splatValue = captureGroups[index] || "";
        pathnameBase = matchedPathname
          .slice(0, matchedPathname.length - splatValue.length)
          .replace(/(.)\/+$/, "$1");
      }
      const value = captureGroups[index];
      memo[paramName] =
        isOptional && !value ? undefined : (value || "").replace(/%2F/g, "/");
      return memo;
    },
    {},
  );
  return { params, pathname: matchedPathname, pathnameBase, pattern: options };
}
