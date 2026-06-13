"use client";

import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Building2, Link as LinkIcon, Database, Bell } from "lucide-react";

const TABS = [
  { id: "organization", label: "Organization" },
  { id: "integrations", label: "Integrations" },
  { id: "retention", label: "Data Retention" },
  { id: "notifications", label: "Notifications" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>("organization");

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your organization settings and preferences
          </p>
        </div>

        {/* TAB BAR */}
        <div
          className="flex gap-1 border-b-2 overflow-x-auto"
          style={{ borderColor: "var(--brutalist-border)" }}
          role="tablist"
        >
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className="text-sm font-bold tracking-widest whitespace-nowrap transition-colors"
                style={{
                  background: "transparent",
                  border: active
                    ? "2px solid var(--brutalist-accent)"
                    : "2px solid transparent",
                  color: active ? "var(--brutalist-accent)" : "var(--brutalist-muted)",
                  padding: "1rem 1.75rem",
                  marginBottom: "-2px",
                  cursor: "pointer",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* PANELS */}
        {tab === "organization" && (
          <div className="space-y-6" role="tabpanel">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  <CardTitle>Organization Details</CardTitle>
                </div>
                <CardDescription>
                  Manage your organization information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="org-name">Organization Name</Label>
                  <Input id="org-name" placeholder="Acme Corp" defaultValue="Acme Corp" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-email">Contact Email</Label>
                  <Input id="org-email" type="email" placeholder="contact@acme.com" defaultValue="contact@acme.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-domain">Domain</Label>
                  <Input id="org-domain" placeholder="acme.com" defaultValue="acme.com" />
                </div>
                <Separator />
                <div className="flex justify-end">
                  <Button>Save Changes</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  20 active users across 6 teams
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span className="font-medium">Engineering</span>
                    <Badge variant="outline">6 members</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span className="font-medium">Product</span>
                    <Badge variant="outline">3 members</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span className="font-medium">Design</span>
                    <Badge variant="outline">3 members</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span className="font-medium">Sales</span>
                    <Badge variant="outline">2 members</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span className="font-medium">Marketing</span>
                    <Badge variant="outline">2 members</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span className="font-medium">HR</span>
                    <Badge variant="outline">2 members</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span className="font-medium">Finance</span>
                    <Badge variant="outline">2 members</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "integrations" && (
          <div className="space-y-6" role="tabpanel">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <LinkIcon className="h-5 w-5" />
                  <CardTitle>AI Provider Integrations</CardTitle>
                </div>
                <CardDescription>
                  Connect and manage your AI service providers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">OAI</span>
                    </div>
                    <div>
                      <p className="font-medium">OpenAI</p>
                      <p className="text-sm text-muted-foreground">Connected</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                      <span className="font-semibold text-orange-600 dark:text-orange-400">A</span>
                    </div>
                    <div>
                      <p className="font-medium">Anthropic</p>
                      <p className="text-sm text-muted-foreground">Connected</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">G</span>
                    </div>
                    <div>
                      <p className="font-medium">Google AI</p>
                      <p className="text-sm text-muted-foreground">Connected</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-dashed">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                      <LinkIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">Add New Integration</p>
                      <p className="text-sm text-muted-foreground">Connect additional AI providers</p>
                    </div>
                  </div>
                  <Button variant="outline">Connect</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "retention" && (
          <div className="space-y-6" role="tabpanel">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  <CardTitle>Data Retention Policies</CardTitle>
                </div>
                <CardDescription>
                  Configure how long data is stored in the system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="prompts-retention">Prompts Retention Period</Label>
                  <Input id="prompts-retention" placeholder="90 days" defaultValue="90 days" />
                  <p className="text-sm text-muted-foreground">
                    Prompts will be automatically deleted after this period
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logs-retention">Activity Logs Retention</Label>
                  <Input id="logs-retention" placeholder="180 days" defaultValue="180 days" />
                  <p className="text-sm text-muted-foreground">
                    Activity logs will be retained for compliance purposes
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="analytics-retention">Analytics Data Retention</Label>
                  <Input id="analytics-retention" placeholder="365 days" defaultValue="365 days" />
                  <p className="text-sm text-muted-foreground">
                    Aggregated analytics data for reporting
                  </p>
                </div>

                <Separator />
                <div className="flex justify-end">
                  <Button>Save Policies</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "notifications" && (
          <div className="space-y-6" role="tabpanel">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  <CardTitle>Notification Preferences</CardTitle>
                </div>
                <CardDescription>
                  Choose which notifications you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">High Risk Alerts</p>
                    <p className="text-sm text-muted-foreground">Get notified when high-risk prompts are detected</p>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Enabled</Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">Weekly Reports</p>
                    <p className="text-sm text-muted-foreground">Receive weekly usage and risk summary</p>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Enabled</Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">New User Onboarding</p>
                    <p className="text-sm text-muted-foreground">Notifications when new users join</p>
                  </div>
                  <Badge variant="outline">Disabled</Badge>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">Compliance Alerts</p>
                    <p className="text-sm text-muted-foreground">Policy violations and compliance issues</p>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Enabled</Badge>
                </div>

                <Separator />
                <div className="flex justify-end">
                  <Button>Update Preferences</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
