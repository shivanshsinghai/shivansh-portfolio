import { useEffect, useState } from "react";
import PublicSettingsContext from "./PublicSettingsContext";
import { getPublicSiteSettings } from "../services/public/siteSettingsService";

export default function PublicSettingsProvider({ children }) {
  const [state, setState] = useState({ loading: true, settings: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getPublicSiteSettings({ signal: controller.signal }).then(settings => {
      if (!controller.signal.aborted) setState({ loading: false, settings });
    }).catch(() => {
      if (!controller.signal.aborted) setState({ loading: false, settings: null });
    });
    return () => controller.abort();
  }, [attempt]);
  const settings = state.settings;
  useEffect(() => {
    if (!settings) return;
    const restore = [];
    const update = (selector, attribute, value) => {
      const node = document.querySelector(selector);
      if (!node || typeof value !== "string" || !value.trim()) return;
      const old = node.getAttribute(attribute);
      node.setAttribute(attribute, value);
      restore.push(() => old === null ? node.removeAttribute(attribute) : node.setAttribute(attribute, old));
    };
    const oldTitle = document.title;
    if (settings.site_title) document.title = settings.site_title;
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) update(selector, "content", settings.site_title);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) update(selector, "content", settings.site_description);
    update('meta[property="og:site_name"]', "content", settings.site_name);
    try {
      const url = new URL(settings.site_url);
      if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) {
        update('link[rel="canonical"]', "href", url.href);
        update('meta[property="og:url"]', "content", url.href);
      }
    } catch { /* Keep static canonical URL. */ }
    return () => { document.title = oldTitle; restore.reverse().forEach(fn => fn()); };
  }, [settings]);
  if (state.loading || !settings || settings.maintenance_mode) return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#050810] text-white p-8 text-center gap-5">
      <h1 className="text-3xl font-bold">{state.loading ? "Loading portfolio…" : settings ? "Under maintenance" : "Portfolio temporarily unavailable"}</h1>
      <p className="text-slate-400">{state.loading ? "Please wait." : "Please try again shortly."}</p>
      {!state.loading && <button className="border border-cyan-400 rounded-lg px-5 py-3 text-cyan-400" onClick={() => { setState({ loading: true, settings: null }); setAttempt(n => n + 1); }}>Try again</button>}
    </main>
  );
  return <PublicSettingsContext.Provider value={settings}>{children}</PublicSettingsContext.Provider>;
}
