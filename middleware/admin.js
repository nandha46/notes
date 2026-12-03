export default function adminOnly(req, res, next) {
  if (!res.locals.user?.isAdmin) {
    const isApi = req.originalUrl.startsWith("/api") || req.xhr;
    return isApi
      ? res.status(403).json({ error: "Forbidden" })
      : res.status(403).render("auth/error", { code: 403 });
  }
  next();
}
