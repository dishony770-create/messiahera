import { describe, it, expect } from "vitest";
import { ADMIN_NAV, ADMIN_GROUPS, visibleAdminGroups, adminNavActive, currentAdminNav } from "@/lib/admin-navigation";
import type { PermissionKey } from "@/hooks/use-auth";
const titles = (permissions: PermissionKey[], superAdmin = false) => visibleAdminGroups(p => permissions.includes(p), superAdmin).flatMap(g => g.items.map(i => i.title));
describe("Admin navigation", () => {
  it("shows the five approved groups for super admins without inactive entries", () => {
    expect(visibleAdminGroups(() => false, true).map(g => g.title)).toEqual(ADMIN_GROUPS);
    expect(titles([], true)).toHaveLength(14);
    for (const title of ["Donations", "WhatsApp", "Article Views"]) expect(titles([], true)).not.toContain(title);
  });
  it("shows Pages SEO only to site content editors", () => {
    expect(titles(["site_content"])).toEqual(["Dashboard", "Pages SEO"]);
    expect(currentAdminNav("/admin/pages-seo", "").title).toBe("Pages SEO");
  });
  it("keeps dashboard and hides empty groups without granted permissions", () => {
    expect(titles([])).toEqual(["Dashboard"]);
    expect(visibleAdminGroups(() => false, false)).toHaveLength(1);
  });
  it("retains content, inbox and analytics permission mappings", () => {
    expect(titles(["articles"])).toEqual(["Dashboard", "Articles"]);
    expect(titles(["inbox"])).toEqual(["Dashboard", "Q&A", "Inbox"]);
    expect(titles(["analytics"])).toEqual(["Dashboard", "Analytics", "Content Insights"]);
    expect(titles(["community", "contacts", "newsletter"])).toEqual(["Dashboard", "Community", "Contacts", "Newsletter"]);
  });
  it("keeps Gmail and Cron super-only, even for user managers", () => {
    expect(titles(["manage_users"])).toEqual(["Dashboard", "Users & Permissions", "Audit Log"]);
    expect(titles([], true)).toContain("Gmail · AI");
    expect(titles([], true)).toContain("Cron Runs");
  });
  it("activates exactly one analytics link and shares its page title", () => {
    for (const search of ["", "?days=7", "?tab=traffic", "?tab=insights&days=30"]) {
      const matches = ADMIN_NAV.filter(i => adminNavActive(i, "/admin/analytics", search));
      expect(matches.map(i => i.title)).toEqual([search.includes("insights") ? "Content Insights" : "Analytics"]);
      expect(currentAdminNav("/admin/analytics", search)).toBe(matches[0]);
    }
  });
  it("matches nested pages without matching unrelated path prefixes", () => {
    expect(currentAdminNav("/admin/articles/new", "").title).toBe("Articles");
    expect(ADMIN_NAV.filter(i => adminNavActive(i, "/admin/articles-extra", ""))).toHaveLength(0);
  });
  it("retains hidden page metadata and original permission requirements", () => {
    for (const [path, title, perm] of [["views", "Article Views", "views"], ["donations", "Donations", "donations"], ["whatsapp", "WhatsApp", "whatsapp"]]) {
      const item = currentAdminNav(`/admin/${path}`, "");
      expect(item.title).toBe(title); expect(item.perm).toBe(perm); expect(item.group).toBeUndefined();
    }
  });
});
