// Public HTML routes shared by the static, preview and accessibility checks.
export const pages = ["/", "/action-plan/", "/logo-options/"].map(route => ({
  route,
  file: route.slice(1) + "index.html",
}));
