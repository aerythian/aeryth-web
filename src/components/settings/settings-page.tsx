import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui-elements/ui/card';
import { Input } from '@/ui-elements/ui/input';
import { Button } from '@/ui-elements/ui/button';
import { Label } from '@/ui-elements/ui/label';
import { Separator } from '@/ui-elements/ui/separator';
import { Badge } from '@/ui-elements/ui/badge';
import { Building2, Link as LinkIcon, Database, Bell, ShieldCheck } from 'lucide-react';
import { useIntl } from 'react-intl';
import { ProcessingPolicyPanel } from './processing-policy-panel';

type TabId = 'organization' | 'integrations' | 'processing' | 'retention' | 'notifications';

export function SettingsPage() {
  const intl = useIntl();
  const [tab, setTab] = useState<TabId>('organization');
  const tabs: { id: TabId; label: string }[] = [
    { id: 'organization', label: intl.formatMessage({ defaultMessage: 'Organization' }) },
    { id: 'integrations', label: intl.formatMessage({ defaultMessage: 'Integrations' }) },
    { id: 'processing', label: intl.formatMessage({ defaultMessage: 'Data Processing' }) },
    { id: 'retention', label: intl.formatMessage({ defaultMessage: 'Data Retention' }) },
    { id: 'notifications', label: intl.formatMessage({ defaultMessage: 'Notifications' }) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{intl.formatMessage({ defaultMessage: 'Settings' })}</h1>
        <p className="text-muted-foreground">
          {intl.formatMessage({ defaultMessage: 'Manage your organization settings and preferences' })}
        </p>
      </div>

      {/* TAB BAR */}
      <div
        className="flex gap-1 border-b-2 overflow-x-auto"
        style={{ borderColor: 'var(--brutalist-border)' }}
        role="tablist"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className="text-sm font-bold tracking-widest whitespace-nowrap transition-colors"
              style={{
                background: 'transparent',
                border: active ? '2px solid var(--brutalist-accent)' : '2px solid transparent',
                color: active ? 'var(--brutalist-accent)' : 'var(--brutalist-muted)',
                padding: '1rem 1.75rem',
                marginBottom: '-2px',
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* PANELS */}
      {tab === 'organization' && (
        <div className="space-y-6" role="tabpanel">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                <CardTitle>{intl.formatMessage({ defaultMessage: 'Organization Details' })}</CardTitle>
              </div>
              <CardDescription>
                {intl.formatMessage({ defaultMessage: 'Manage your organization information' })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="org-name">{intl.formatMessage({ defaultMessage: 'Organization Name' })}</Label>
                <Input id="org-name" placeholder="Acme Corp" defaultValue="Acme Corp" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-email">{intl.formatMessage({ defaultMessage: 'Contact Email' })}</Label>
                <Input id="org-email" type="email" placeholder="contact@acme.com" defaultValue="contact@acme.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-domain">{intl.formatMessage({ defaultMessage: 'Domain' })}</Label>
                <Input id="org-domain" placeholder="acme.com" defaultValue="acme.com" />
              </div>
              <Separator />
              <div className="flex justify-end">
                <Button>{intl.formatMessage({ defaultMessage: 'Save Changes' })}</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{intl.formatMessage({ defaultMessage: 'Team Members' })}</CardTitle>
              <CardDescription>
                {intl.formatMessage(
                  { defaultMessage: '{users} active users across {teams} teams' },
                  { users: 20, teams: 6 },
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="font-medium">{intl.formatMessage({ defaultMessage: 'Engineering' })}</span>
                  <Badge variant="outline">
                    {intl.formatMessage({ defaultMessage: '{count} members' }, { count: 6 })}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="font-medium">{intl.formatMessage({ defaultMessage: 'Product' })}</span>
                  <Badge variant="outline">
                    {intl.formatMessage({ defaultMessage: '{count} members' }, { count: 3 })}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="font-medium">{intl.formatMessage({ defaultMessage: 'Design' })}</span>
                  <Badge variant="outline">
                    {intl.formatMessage({ defaultMessage: '{count} members' }, { count: 3 })}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="font-medium">{intl.formatMessage({ defaultMessage: 'Sales' })}</span>
                  <Badge variant="outline">
                    {intl.formatMessage({ defaultMessage: '{count} members' }, { count: 2 })}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="font-medium">{intl.formatMessage({ defaultMessage: 'Marketing' })}</span>
                  <Badge variant="outline">
                    {intl.formatMessage({ defaultMessage: '{count} members' }, { count: 2 })}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="font-medium">{intl.formatMessage({ defaultMessage: 'HR' })}</span>
                  <Badge variant="outline">
                    {intl.formatMessage({ defaultMessage: '{count} members' }, { count: 2 })}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="font-medium">{intl.formatMessage({ defaultMessage: 'Finance' })}</span>
                  <Badge variant="outline">
                    {intl.formatMessage({ defaultMessage: '{count} members' }, { count: 2 })}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'integrations' && (
        <div className="space-y-6" role="tabpanel">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <LinkIcon className="h-5 w-5" />
                <CardTitle>{intl.formatMessage({ defaultMessage: 'AI Provider Integrations' })}</CardTitle>
              </div>
              <CardDescription>
                {intl.formatMessage({ defaultMessage: 'Connect and manage your AI service providers' })}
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
                    <p className="text-sm text-muted-foreground">
                      {intl.formatMessage({ defaultMessage: 'Connected' })}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  {intl.formatMessage({ defaultMessage: 'Active' })}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                    <span className="font-semibold text-orange-600 dark:text-orange-400">A</span>
                  </div>
                  <div>
                    <p className="font-medium">Anthropic</p>
                    <p className="text-sm text-muted-foreground">
                      {intl.formatMessage({ defaultMessage: 'Connected' })}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  {intl.formatMessage({ defaultMessage: 'Active' })}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">G</span>
                  </div>
                  <div>
                    <p className="font-medium">Google AI</p>
                    <p className="text-sm text-muted-foreground">
                      {intl.formatMessage({ defaultMessage: 'Connected' })}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  {intl.formatMessage({ defaultMessage: 'Active' })}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border border-dashed">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <LinkIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">{intl.formatMessage({ defaultMessage: 'Add New Integration' })}</p>
                    <p className="text-sm text-muted-foreground">
                      {intl.formatMessage({ defaultMessage: 'Connect additional AI providers' })}
                    </p>
                  </div>
                </div>
                <Button variant="outline">{intl.formatMessage({ defaultMessage: 'Connect' })}</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'retention' && (
        <div className="space-y-6" role="tabpanel">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                <CardTitle>{intl.formatMessage({ defaultMessage: 'Data Retention Policies' })}</CardTitle>
              </div>
              <CardDescription>
                {intl.formatMessage({ defaultMessage: 'Configure how long data is stored in the system' })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="prompts-retention">
                  {intl.formatMessage({ defaultMessage: 'Prompts Retention Period' })}
                </Label>
                <Input
                  id="prompts-retention"
                  placeholder={intl.formatMessage({ defaultMessage: '90 days' })}
                  defaultValue={intl.formatMessage({ defaultMessage: '90 days' })}
                />
                <p className="text-sm text-muted-foreground">
                  {intl.formatMessage({ defaultMessage: 'Prompts will be automatically deleted after this period' })}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="logs-retention">
                  {intl.formatMessage({ defaultMessage: 'Activity Logs Retention' })}
                </Label>
                <Input
                  id="logs-retention"
                  placeholder={intl.formatMessage({ defaultMessage: '180 days' })}
                  defaultValue={intl.formatMessage({ defaultMessage: '180 days' })}
                />
                <p className="text-sm text-muted-foreground">
                  {intl.formatMessage({ defaultMessage: 'Activity logs will be retained for compliance purposes' })}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="analytics-retention">
                  {intl.formatMessage({ defaultMessage: 'Analytics Data Retention' })}
                </Label>
                <Input
                  id="analytics-retention"
                  placeholder={intl.formatMessage({ defaultMessage: '365 days' })}
                  defaultValue={intl.formatMessage({ defaultMessage: '365 days' })}
                />
                <p className="text-sm text-muted-foreground">
                  {intl.formatMessage({ defaultMessage: 'Aggregated analytics data for reporting' })}
                </p>
              </div>

              <Separator />
              <div className="flex justify-end">
                <Button>{intl.formatMessage({ defaultMessage: 'Save Policies' })}</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'processing' && (
        <div className="space-y-6" role="tabpanel">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" />
                <CardTitle>{intl.formatMessage({ defaultMessage: 'Processing Mode' })}</CardTitle>
              </div>
              <CardDescription>
                {intl.formatMessage({ defaultMessage: 'Control how AI usage data is processed for your organization' })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProcessingPolicyPanel />
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-6" role="tabpanel">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                <CardTitle>{intl.formatMessage({ defaultMessage: 'Notification Preferences' })}</CardTitle>
              </div>
              <CardDescription>
                {intl.formatMessage({ defaultMessage: 'Choose which notifications you want to receive' })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium">{intl.formatMessage({ defaultMessage: 'High Risk Alerts' })}</p>
                  <p className="text-sm text-muted-foreground">
                    {intl.formatMessage({ defaultMessage: 'Get notified when high-risk prompts are detected' })}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  {intl.formatMessage({ defaultMessage: 'Enabled' })}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium">{intl.formatMessage({ defaultMessage: 'Weekly Reports' })}</p>
                  <p className="text-sm text-muted-foreground">
                    {intl.formatMessage({ defaultMessage: 'Receive weekly usage and risk summary' })}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  {intl.formatMessage({ defaultMessage: 'Enabled' })}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium">{intl.formatMessage({ defaultMessage: 'New User Onboarding' })}</p>
                  <p className="text-sm text-muted-foreground">
                    {intl.formatMessage({ defaultMessage: 'Notifications when new users join' })}
                  </p>
                </div>
                <Badge variant="outline">{intl.formatMessage({ defaultMessage: 'Disabled' })}</Badge>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-medium">{intl.formatMessage({ defaultMessage: 'Compliance Alerts' })}</p>
                  <p className="text-sm text-muted-foreground">
                    {intl.formatMessage({ defaultMessage: 'Policy violations and compliance issues' })}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  {intl.formatMessage({ defaultMessage: 'Enabled' })}
                </Badge>
              </div>

              <Separator />
              <div className="flex justify-end">
                <Button>{intl.formatMessage({ defaultMessage: 'Update Preferences' })}</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
