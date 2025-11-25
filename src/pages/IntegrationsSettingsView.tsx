import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Check, Copy, GitBranch, Server, Shield } from 'lucide-react';
import { useState } from 'react';
export function IntegrationsSettingsView() {
  const [canaryThreshold, setCanaryThreshold] = useState(5);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const handleSave = (section: string) => {
    toast.success(`${section} settings saved successfully!`);
  };
  const handleCopy = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-bold tracking-tight">Integrations & Settings</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Manage service accounts, policies, and tool connectors.
            </p>
          </motion.div>
          <Tabs defaultValue="policies" className="mt-8">
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
              <TabsTrigger value="policies">Policies</TabsTrigger>
              <TabsTrigger value="connectors">Connectors</TabsTrigger>
              <TabsTrigger value="accounts">Service Accounts</TabsTrigger>
              <TabsTrigger value="rbac">RBAC</TabsTrigger>
            </TabsList>
            <TabsContent value="policies" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Governance Policies</CardTitle>
                  <CardDescription>Define rules for canary rollouts, approvals, and rollbacks.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="space-y-4">
                    <Label>Canary Error Threshold (%)</Label>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[canaryThreshold]}
                        onValueChange={(value) => setCanaryThreshold(value[0])}
                        max={20}
                        step={1}
                      />
                      <span className="font-mono text-lg w-12 text-center">{canaryThreshold}%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Automatically halt or roll back a canary deployment if the error rate exceeds this threshold.
                    </p>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Require Multi-Party Sign-off for Emergency Rollbacks</Label>
                      <p className="text-sm text-muted-foreground">
                        Enforces at least two approvals for any production rollback outside a planned window.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
                <div className="p-6 pt-0">
                  <Button onClick={() => handleSave('Policy')}>Save Policies</Button>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="connectors" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tool Connectors</CardTitle>
                  <CardDescription>Enable or disable integrations with your toolchain.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {['ServiceNow', 'Jira', 'Jenkins', 'Splunk', 'GitHub', 'MS Teams'].map(tool => (
                    <div key={tool} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-muted rounded-md flex items-center justify-center">
                          {tool === 'ServiceNow' && <Shield className="w-5 h-5" />}
                          {tool === 'Jenkins' && <Server className="w-5 h-5" />}
                          {tool === 'GitHub' && <GitBranch className="w-5 h-5" />}
                        </div>
                        <span className="font-medium">{tool}</span>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="accounts" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Service Accounts</CardTitle>
                  <CardDescription>API keys and credentials used by the Copilot to interact with external tools.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="servicenow-key">ServiceNow API Key</Label>
                    <div className="flex gap-2">
                      <Input id="servicenow-key" type="password" defaultValue="••••••••••••••••••••" />
                      <Button variant="outline" size="icon" onClick={() => handleCopy('SNOW_API_KEY_123')}>
                        {copiedKey === 'SNOW_API_KEY_123' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="jenkins-token">Jenkins API Token</Label>
                    <div className="flex gap-2">
                      <Input id="jenkins-token" type="password" defaultValue="••••••••••••••••••••" />
                      <Button variant="outline" size="icon" onClick={() => handleCopy('JENKINS_TOKEN_ABC')}>
                        {copiedKey === 'JENKINS_TOKEN_ABC' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </CardContent>
                <div className="p-6 pt-0">
                  <Button onClick={() => handleSave('Service Account')}>Save Credentials</Button>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="rbac" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Role-Based Access Control (RBAC)</CardTitle>
                  <CardDescription>Manage user roles and permissions within the Copilot.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Role</TableHead>
                        <TableHead>Permissions</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Release Manager</TableCell>
                        <TableCell>Full control: Promote, Rollback, Edit Policies</TableCell>
                        <TableCell className="text-right"><Button variant="outline" size="sm">Edit</Button></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Developer</TableCell>
                        <TableCell>Read-only access to release flows and logs</TableCell>
                        <TableCell className="text-right"><Button variant="outline" size="sm">Edit</Button></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Auditor</TableCell>
                        <TableCell>Read-only access to audit logs and reports</TableCell>
                        <TableCell className="text-right"><Button variant="outline" size="sm">Edit</Button></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}