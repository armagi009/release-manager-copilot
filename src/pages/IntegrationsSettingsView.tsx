import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Check, Copy, GitBranch, Server, Shield, User, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
const RoleSelector = ({ onRoleChange }: { onRoleChange: (role: string) => void }) => (
  <div className="flex items-center gap-2 mb-4">
    <Label>Simulate Role:</Label>
    <select
      defaultValue="admin"
      onChange={(e) => onRoleChange(e.target.value)}
      className="p-2 border rounded-md bg-background"
    >
      <option value="admin">Admin</option>
      <option value="developer">Developer</option>
      <option value="auditor">Auditor</option>
    </select>
  </div>
);
export function IntegrationsSettingsView() {
  const [canaryThreshold, setCanaryThreshold] = useState(5);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || 'developer');
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);
  const handleRoleChange = (role: string) => {
    localStorage.setItem('userRole', role);
    setUserRole(role);
    window.location.reload(); // Force reload to update sidebar and content
  };
  const handleSave = (section: string) => {
    toast.success(`${section} settings saved successfully!`);
  };
  const handleCopy = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };
  const renderProtectedContent = (adminContent: React.ReactNode) => {
    if (userRole === 'admin') {
      return adminContent;
    }
    return (
      <Card className="mt-6">
        <CardContent className="p-8 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
          <h3 className="text-xl font-semibold">Access Denied</h3>
          <p className="text-muted-foreground">You must be an administrator to view or edit these settings.</p>
        </CardContent>
      </Card>
    );
  };
  if (isLoading) {
    return (
      <AppLayout container>
        <Skeleton className="h-12 w-1/3 mb-2" />
        <Skeleton className="h-8 w-2/3 mb-8" />
        <Skeleton className="h-10 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </AppLayout>
    );
  }
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold tracking-tight">Integrations & Settings</h1>
                <p className="mt-2 text-lg text-muted-foreground">
                  Manage service accounts, policies, and tool connectors.
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Button onClick={() => toast.success('SSO login simulated!', { description: 'Prefilled credentials from identity provider.' })}>
                  <User className="mr-2 h-4 w-4" /> Mock SSO Login
                </Button>
                <RoleSelector onRoleChange={handleRoleChange} />
              </div>
            </div>
          </motion.div>
          <Tabs defaultValue="policies" className="mt-8">
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
              <TabsTrigger value="policies">Policies</TabsTrigger>
              <TabsTrigger value="connectors">Connectors</TabsTrigger>
              <TabsTrigger value="accounts">Service Accounts</TabsTrigger>
              <TabsTrigger value="rbac">RBAC</TabsTrigger>
            </TabsList>
            <TabsContent value="policies" className="mt-6">
              {renderProtectedContent(
                <Card>
                  <CardHeader>
                    <CardTitle>Governance Policies</CardTitle>
                    <CardDescription>Define rules for canary rollouts, approvals, and rollbacks.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="space-y-4">
                      <Label>Canary Error Threshold (%)</Label>
                      <div className="flex items-center gap-4">
                        <Slider value={[canaryThreshold]} onValueChange={(value) => setCanaryThreshold(value[0])} max={20} step={1} />
                        <span className="font-mono text-lg w-12 text-center">{canaryThreshold}%</span>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <Label>Require Multi-Party Sign-off for Emergency Rollbacks</Label>
                      <Switch defaultChecked />
                    </div>
                  </CardContent>
                  <div className="p-6 pt-0"><Button onClick={() => handleSave('Policy')}>Save Policies</Button></div>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="connectors" className="mt-6">
              {renderProtectedContent(
                <Card>
                  <CardHeader><CardTitle>Tool Connectors</CardTitle></CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {['ServiceNow', 'Jira', 'Jenkins', 'Splunk', 'GitHub', 'MS Teams'].map(tool => (
                      <div key={tool} className="flex items-center justify-between p-4 border rounded-lg">
                        <span className="font-medium">{tool}</span><Switch defaultChecked />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="accounts" className="mt-6">
              {renderProtectedContent(
                <Card>
                  <CardHeader><CardTitle>Service Accounts</CardTitle></CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label htmlFor="servicenow-key">ServiceNow API Key</Label>
                      <div className="flex gap-2">
                        <Input id="servicenow-key" type="password" defaultValue="••••••••••••••••••••" />
                        <Button variant="outline" size="icon" onClick={() => handleCopy('SNOW_API_KEY_123')}>{copiedKey === 'SNOW_API_KEY_123' ? <Check /> : <Copy />}</Button>
                      </div>
                    </div>
                  </CardContent>
                  <div className="p-6 pt-0"><Button onClick={() => handleSave('Service Account')}>Save Credentials</Button></div>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="rbac" className="mt-6">
              {renderProtectedContent(
                <Card>
                  <CardHeader><CardTitle>Role-Based Access Control (RBAC)</CardTitle></CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader><TableRow><TableHead>Role</TableHead><TableHead>Permissions</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                      <TableBody>
                        <TableRow><TableCell>Release Manager</TableCell><TableCell>Full control</TableCell><TableCell className="text-right"><Button variant="outline" size="sm">Edit</Button></TableCell></TableRow>
                        <TableRow><TableCell>Developer</TableCell><TableCell>Read-only access</TableCell><TableCell className="text-right"><Button variant="outline" size="sm">Edit</Button></TableCell></TableRow>
                        <TableRow><TableCell>Auditor</TableCell><TableCell>Read-only audit logs</TableCell><TableCell className="text-right"><Button variant="outline" size="sm">Edit</Button></TableCell></TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}