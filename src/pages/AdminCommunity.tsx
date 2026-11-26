import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Download, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Member = {
  id: string;
  full_name: string;
  father_name: string;
  email: string;
  country: string | null;
  city: string | null;
  phone: string | null;
  certificate_number: string;
  accepted_at: string;
  signature_data_url: string;
  download_token: string;
};

const AdminCommunity = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const supaUrl = import.meta.env.VITE_SUPABASE_URL;

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("community_members")
        .select("id, full_name, father_name, email, country, city, phone, certificate_number, accepted_at, signature_data_url, download_token")
        .order("created_at", { ascending: false });
      if (error) {
        setLoading(false);
        return;
      }
      setMembers((data ?? []) as Member[]);
      setLoading(false);
    })();
  }, [authLoading, user, isAdmin, navigate]);

  if (!authLoading && user && !isAdmin) {
    return (
      <>
        <article dir="rtl" className="container mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-serif text-2xl text-primary">אין הרשאה</h1>
          <p className="mt-3 text-sm text-muted-foreground">דף זה מיועד למנהלים בלבד.</p>
        </article>
      </>
    );
  }

  const filtered = members.filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.full_name.toLowerCase().includes(q) ||
      m.father_name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.certificate_number.toLowerCase().includes(q)
    );
  });

  const exportCsv = () => {
    const header = ["Certificate", "Full Name", "Father", "Email", "Country", "City", "Phone", "Date"];
    const rows = filtered.map((m) => [
      m.certificate_number, m.full_name, m.father_name, m.email,
      m.country ?? "", m.city ?? "", m.phone ?? "", new Date(m.accepted_at).toISOString(),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map(csvCell).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bnei-noach-members-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <article dir="rtl" className="container mx-auto max-w-7xl px-4 py-10">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-primary">חברי קהילת בני נח</h1>
            <p className="text-sm text-muted-foreground">סך הכל: {members.length} חברים</p>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="חיפוש לפי שם / מייל / מספר תעודה"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-72"
            />
            <Button variant="outline" onClick={exportCsv} disabled={!filtered.length}>
              <Download className="mr-2 h-4 w-4" /> ייצוא CSV
            </Button>
          </div>
        </header>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
        ) : (
          <div className="rounded-md border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>מס׳ תעודה</TableHead>
                  <TableHead>שם מלא</TableHead>
                  <TableHead>שם האב</TableHead>
                  <TableHead>אימייל</TableHead>
                  <TableHead>מדינה / עיר</TableHead>
                  <TableHead>טלפון</TableHead>
                  <TableHead>חתימה</TableHead>
                  <TableHead>תאריך</TableHead>
                  <TableHead>תעודה</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-mono text-xs">{m.certificate_number}</TableCell>
                    <TableCell>{m.full_name}</TableCell>
                    <TableCell>{m.father_name}</TableCell>
                    <TableCell dir="ltr" className="text-xs">{m.email}</TableCell>
                    <TableCell className="text-xs">{[m.country, m.city].filter(Boolean).join(" / ")}</TableCell>
                    <TableCell dir="ltr" className="text-xs">{m.phone ?? "—"}</TableCell>
                    <TableCell>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.signature_data_url} alt="signature" className="h-10 w-24 rounded border border-border bg-background object-contain" />
                    </TableCell>
                    <TableCell className="text-xs">{new Date(m.accepted_at).toLocaleDateString("he-IL")}</TableCell>
                    <TableCell>
                      <a
                        href={`${supaUrl}/functions/v1/generate-community-certificate?id=${m.id}&token=${m.download_token}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                      >
                        <Download className="h-3 w-3" /> PDF
                      </a>
                    </TableCell>
                  </TableRow>
                ))}
                {!filtered.length && (
                  <TableRow><TableCell colSpan={9} className="py-10 text-center text-muted-foreground">אין נרשמים להצגה</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </article>
    </>
  );
};

const csvCell = (c: unknown) => {
  let s = String(c ?? "");
  // Neutralize spreadsheet formulas planted by visitors.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export default AdminCommunity;
