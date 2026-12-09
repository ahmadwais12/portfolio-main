import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import PageLoader from '@/components/PageLoader';
import { SettingsManagerSkeleton } from '@/components/Skeletons';
import { Eye, EyeOff, KeyRound, Loader2, Search, ShieldCheck, ShieldOff, UserPlus, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';
import { initialsOf } from '@/lib/utils';
import { toast } from 'sonner';

type AdminUser = {
  id: string;
  email: string | null;
  display_name: string;
  avatar_url: string | null;
  role: string | null;
  created_at: string;
};

const isSuperAdmin = (user: AdminUser) => user.role === 'Super Admin';

const MIGRATION_HINT = /admin_create_user|admin_set_user_password/;
const friendlyRpcError = (message: string) => {
  if (MIGRATION_HINT.test(message) && /(schema cache|does not exist|could not find)/i.test(message)) {
    return 'Run the new Supabase migration first: supabase/migrations/20261121090000_admin_user_management.sql (SQL Editor), then try again.';
  }
  return message || 'Something went wrong';
};

const emptyCreate = { name: '', email: '', password: '', confirm: '', grant: true };
const emptyReset = { password: '', confirm: '' };

const UsersManager = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [changingId, setChangingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(emptyCreate);
  const [creating, setCreating] = useState(false);
  const [showCreatePassword, setShowCreatePassword] = useState(false);

  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [resetForm, setResetForm] = useState(emptyReset);
  const [resetting, setResetting] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const loadUsers = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    const [{ data: auth }, { data, error }] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from('users').select('id,email,display_name,avatar_url,role,created_at').order('created_at', { ascending: true }),
    ]);
    setCurrentId(auth.user?.id ?? null);
    if (error) setLoadError(error.message);
    else { setLoadError(null); setUsers((data ?? []) as AdminUser[]); }
    setLoading(false);
  }, []);

  useEffect(() => { void loadUsers(true); }, [loadUsers]);

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users
      .filter(user => !query || `${user.display_name} ${user.email ?? ''}`.toLowerCase().includes(query))
      .sort((a, b) => {
        if (a.id === currentId) return -1;
        if (b.id === currentId) return 1;
        if (isSuperAdmin(a) !== isSuperAdmin(b)) return isSuperAdmin(a) ? -1 : 1;
        return a.created_at.localeCompare(b.created_at);
      });
  }, [users, search, currentId]);

  const changeAccess = async (user: AdminUser, grant: boolean) => {
    if (user.id === currentId) {
      toast.error('You cannot change your own access. Ask another Super Admin.');
      return;
    }
    setChangingId(user.id);
    try {
      const { data, error } = await supabase
        .from('users')
        .update({ role: grant ? 'Super Admin' : null })
        .eq('id', user.id)
        .select('id,email,display_name,avatar_url,role,created_at')
        .single();
      if (error) throw new Error(error.message);
      setUsers(current => current.map(item => item.id === user.id ? (data as AdminUser) : item));
      toast.success(grant ? 'Dashboard access granted' : 'Dashboard access removed');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update access';
      toast.error(message.includes('last Super Admin') ? 'At least one Super Admin must remain.' : message);
    } finally {
      setChangingId(null);
    }
  };

  const handleCreate = async () => {
    if (createForm.password.length < 8) { toast.error('Password must be at least 8 characters.'); return; }
    if (createForm.password !== createForm.confirm) { toast.error('The passwords do not match.'); return; }
    setCreating(true);
    try {
      const { data: newId, error } = await supabase.rpc('admin_create_user', {
        account_email: createForm.email.trim(),
        account_password: createForm.password,
        full_name: createForm.name.trim(),
      });
      if (error) throw new Error(friendlyRpcError(error.message));

      let grantFailed = '';
      if (createForm.grant && newId) {
        const { error: roleError } = await supabase.from('users').update({ role: 'Super Admin' }).eq('id', newId);
        if (roleError) grantFailed = roleError.message;
      }

      await loadUsers();
      if (grantFailed) toast.error(`Account created, but granting access failed: ${grantFailed}`);
      else toast.success(createForm.grant ? 'Account created with dashboard access' : 'Account created');
      setCreateOpen(false);
      setCreateForm(emptyCreate);
    } catch (error) {
      toast.error(friendlyRpcError(error instanceof Error ? error.message : 'Unable to create the account'));
    } finally {
      setCreating(false);
    }
  };

  const handleReset = async () => {
    if (!resetTarget) return;
    if (resetForm.password.length < 8) { toast.error('Password must be at least 8 characters.'); return; }
    if (resetForm.password !== resetForm.confirm) { toast.error('The passwords do not match.'); return; }
    setResetting(true);
    try {
      const { error } = await supabase.rpc('admin_set_user_password', {
        target_user: resetTarget.id,
        new_password: resetForm.password,
      });
      if (error) throw new Error(friendlyRpcError(error.message));
      toast.success(`Password updated for ${resetTarget.display_name || resetTarget.email || 'the account'}`);
      setResetTarget(null);
      setResetForm(emptyReset);
    } catch (error) {
      toast.error(friendlyRpcError(error instanceof Error ? error.message : 'Unable to update the password'));
    } finally {
      setResetting(false);
    }
  };

  const passwordInput = (value: string, onChange: (value: string) => void, show: boolean, onToggle: () => void, id: string, placeholder: string) => (
    <div className="relative">
      <Input id={id} type={show ? 'text' : 'password'} autoComplete="new-password" minLength={8} value={value} onChange={event => onChange(event.target.value)} required className="pr-10" placeholder={placeholder} />
      <button type="button" onClick={onToggle} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );

  return (
    <PageLoader skeleton={<SettingsManagerSkeleton />} delay={600}>
    <div className="space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="p-2 rounded-lg bg-gradient-primary"><Users className="w-5 h-5 text-white" /></div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">Users</h1>
        </div>
        <p className="text-muted-foreground">Create accounts, reset passwords and control who can sign in. Only Super Admins have access.</p>
      </motion.div>

      {loadError && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="p-5">
            <p className="font-medium text-foreground">Unable to load users</p>
            <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
          </CardContent>
        </Card>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="glass-card border-0">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Accounts
              <Badge variant="secondary" className="ml-1 font-normal">{users.length}</Badge>
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search accounts..." className="pl-9" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading accounts…
              </div>
            ) : visibleUsers.length === 0 ? (
              <p className="py-10 text-center text-muted-foreground">No accounts match your search.</p>
            ) : (
              visibleUsers.map(user => {
                const admin = isSuperAdmin(user);
                const isSelf = user.id === currentId;
                const name = user.display_name.trim() || user.email || 'Unnamed account';
                return (
                  <div key={user.id} className="flex flex-col gap-3 rounded-xl border border-border/50 bg-background/40 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="h-10 w-10 shrink-0 border border-primary/20">
                        <AvatarImage src={user.avatar_url ?? undefined} alt={name} />
                        <AvatarFallback className="bg-gradient-primary text-white">{initialsOf(name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-medium">{name}</p>
                          {isSelf && <Badge variant="outline" className="text-xs">You</Badge>}
                          <Badge className={`border-0 text-xs font-medium ${admin ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                            {admin ? 'Super Admin' : 'No access'}
                          </Badge>
                        </div>
                        <p className="truncate text-sm text-muted-foreground">{user.email || 'No email on file'}</p>
                        <p className="text-xs text-muted-foreground">Joined {new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => { setResetTarget(user); setResetForm(emptyReset); setShowResetPassword(false); }}
                        className="gap-2 border-border/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <KeyRound className="h-4 w-4" />Reset password
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isSelf || changingId === user.id}
                        onClick={() => void changeAccess(user, !admin)}
                        className={`gap-2 ${admin ? 'border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive' : 'border-primary/40 text-primary hover:bg-primary/10 hover:text-primary'}`}
                      >
                        {changingId === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : admin ? <ShieldOff className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                        {admin ? 'Remove access' : 'Grant access'}
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="flex flex-col gap-3 border-t border-border/50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">Accounts created here are confirmed automatically and can sign in right away. The first account ever created is always a Super Admin.</p>
            <Button size="sm" onClick={() => { setCreateForm(emptyCreate); setShowCreatePassword(false); setCreateOpen(true); }} className="shrink-0 gap-2 bg-gradient-primary hover:opacity-90">
              <UserPlus className="h-4 w-4" />Create account
            </Button>
          </div>
        </Card>
      </motion.div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5 text-primary" />Create account</DialogTitle>
            <DialogDescription>The account is created with a confirmed email, so no confirmation link is needed.</DialogDescription>
          </DialogHeader>
          <form onSubmit={event => { event.preventDefault(); void handleCreate(); }} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-user-name">Full name</Label>
              <Input id="new-user-name" autoComplete="off" value={createForm.name} onChange={event => setCreateForm(current => ({ ...current, name: event.target.value }))} required placeholder="Their name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-user-email">Email</Label>
              <Input id="new-user-email" type="email" autoComplete="off" value={createForm.email} onChange={event => setCreateForm(current => ({ ...current, email: event.target.value }))} required placeholder="user@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-user-password">Password</Label>
              {passwordInput(createForm.password, value => setCreateForm(current => ({ ...current, password: value })), showCreatePassword, () => setShowCreatePassword(value => !value), 'new-user-password', 'At least 8 characters')}
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-user-confirm">Confirm password</Label>
              {passwordInput(createForm.confirm, value => setCreateForm(current => ({ ...current, confirm: value })), showCreatePassword, () => setShowCreatePassword(value => !value), 'new-user-confirm', 'Re-enter the password')}
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/30 p-3">
              <div>
                <Label>Grant dashboard access</Label>
                <p className="text-sm text-muted-foreground">Make this account a Super Admin</p>
              </div>
              <Switch checked={createForm.grant} onCheckedChange={checked => setCreateForm(current => ({ ...current, grant: checked }))} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={creating} className="gap-2 bg-gradient-primary hover:opacity-90">
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                {creating ? 'Creating…' : 'Create account'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(resetTarget)} onOpenChange={open => { if (!open) setResetTarget(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5 text-primary" />Reset password</DialogTitle>
            <DialogDescription>
              Set a new password for {resetTarget?.display_name || resetTarget?.email || 'this account'}. They can sign in with it immediately.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={event => { event.preventDefault(); void handleReset(); }} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="reset-password">New password</Label>
              {passwordInput(resetForm.password, value => setResetForm(current => ({ ...current, password: value })), showResetPassword, () => setShowResetPassword(value => !value), 'reset-password', 'At least 8 characters')}
            </div>
            <div className="space-y-2">
              <Label htmlFor="reset-confirm">Confirm new password</Label>
              {passwordInput(resetForm.confirm, value => setResetForm(current => ({ ...current, confirm: value })), showResetPassword, () => setShowResetPassword(value => !value), 'reset-confirm', 'Re-enter the password')}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setResetTarget(null)}>Cancel</Button>
              <Button type="submit" disabled={resetting} className="gap-2 bg-gradient-primary hover:opacity-90">
                {resetting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                {resetting ? 'Updating…' : 'Update password'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
    </PageLoader>
  );
};

export default UsersManager;
