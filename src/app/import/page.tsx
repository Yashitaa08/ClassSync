'use client';

import { useState } from 'react';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function parseCSV(text: string) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    // very basic CSV splitting; assumes no embedded commas/quotes
    return line.split(',').map((v) => v.trim());
  });
  return { headers, rows };
}

export default function ImportPage() {
  const [rawText, setRawText] = useState('name,email,role\nAlice,alice@example.com,Teacher\nBob,bob@example.com,Student');
  const [parsed, setParsed] = useState<{ headers: string[]; rows: string[][] } | null>(null);
  const [saved, setSaved] = useState(false);

  const handleParse = () => {
    try {
      const isJSON = rawText.trim().startsWith('[') || rawText.trim().startsWith('{');
      if (isJSON) {
        const data = JSON.parse(rawText);
        if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
          const headers = Object.keys(data[0]);
          const rows = data.map((r: any) => headers.map((h) => String(r[h] ?? '')));
          setParsed({ headers, rows });
        } else {
          setParsed({ headers: [], rows: [] });
        }
      } else {
        setParsed(parseCSV(rawText));
      }
      setSaved(false);
    } catch (e) {
      setParsed({ headers: [], rows: [] });
    }
  };

  const handleSave = () => {
    // Simulate save
    setSaved(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">Import Data</h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">Paste CSV or JSON and preview before saving. Uses local parsing only.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <Card>
              <CardHeader>
                <CardTitle>Source</CardTitle>
                <CardDescription>Paste CSV or JSON here</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea value={rawText} onChange={(e) => setRawText(e.target.value)} rows={12} />
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Button onClick={handleParse}>Parse</Button>
                  <label className="sm:ml-auto">
                    <Input type="file" accept=".csv,.json" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => setRawText(String(reader.result || ''));
                      reader.readAsText(file);
                    }} />
                  </label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
                <CardDescription>Detected columns and rows</CardDescription>
              </CardHeader>
              <CardContent>
                {parsed ? (
                  parsed.headers.length ? (
                    <>
                      <div className="border rounded-md overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              {parsed.headers.map((h) => (
                                <TableHead key={h}>{h}</TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {parsed.rows.map((r, i) => (
                              <TableRow key={i}>
                                {r.map((v, j) => (
                                  <TableCell key={j}>{v}</TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <Button onClick={handleSave} disabled={saved}> {saved ? 'Saved' : 'Simulate Save'} </Button>
                      </div>
                    </>
                  ) : (
                    <p className="text-muted-foreground">Nothing parsed yet. Click Parse to see a preview.</p>
                  )
                ) : (
                  <p className="text-muted-foreground">Paste data and click Parse.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
