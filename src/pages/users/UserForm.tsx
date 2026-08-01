import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { userService } from '@/services/user.service';
import { clientService } from '@/services/client.service';
import { isPlatformUser } from '@/lib/roles';
import { Client } from '@/models/client.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

const userSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
});

type UserFormData = z.infer<typeof userSchema>;

export default function UserForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [originalRole, setOriginalRole] = useState<string>('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(
    searchParams.get('clientId') ?? user?.clientId ?? null
  );
  const isEdit = !!id;
  const isPlatform = isPlatformUser(user);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: '',
      username: '',
      password: '',
      firstName: '',
      lastName: '',
      phone: '',
    },
  });

  // Load clients list for the platform admin client picker
  useEffect(() => {
    if (isPlatform) {
      clientService.list(1, 200).then((r) => setClients(r.data)).catch(() => {});
    }
  }, [isPlatform]);

  useEffect(() => {
    if (isEdit && id) {
      loadUser();
    }
  }, [isEdit, id]);

  const loadUser = async () => {
    if (!id) return;
    try {
      setLoading(true);
      let userData;
      if (isPlatform) {
        try {
          userData = await userService.platform.get(id);
        } catch {
          if (selectedClientId) {
            userData = await userService.client.get(selectedClientId, id);
          }
        }
      } else if (selectedClientId) {
        userData = await userService.client.get(selectedClientId, id);
      }

      if (userData) {
        setValue('email', userData.email);
        setValue('username', userData.username);
        setValue('firstName', (userData as any).firstName ?? '');
        setValue('lastName', (userData as any).lastName ?? '');
        setValue('phone', userData.phone || '');
        const role = (userData as any).roleName ?? '';
        setSelectedRole(role);
        setOriginalRole(role);
      }
    } catch (error: any) {
      toast.error('Failed to load user', error.response?.data?.message);
      navigate('/users');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: UserFormData) => {
    try {
      if (isEdit && id) {
        const updateData = {
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone || undefined,
        };

        if (isPlatform) {
          await userService.platform.update(id, updateData as any);
        } else if (selectedClientId) {
          await userService.client.update(selectedClientId, id, updateData);
        }

        // Handle role change for client users
        if (!isPlatform && selectedRole !== originalRole) {
          if (originalRole) {
            await userService.client.removeRole(id, originalRole);
          }
          if (selectedRole) {
            await userService.client.assignRole(id, selectedRole);
          }
        }

        toast.success('User updated successfully');
      } else {
        if (!data.password) {
          toast.error('Password is required for new users');
          return;
        }

        const createData = {
          email: data.email,
          username: data.username,
          password: data.password,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone || undefined,
        };

        if (isPlatform) {
          if (!selectedClientId) {
            toast.error('Please select a client for this user');
            return;
          }
          const newUser = await userService.client.create(selectedClientId, createData);
          if (selectedRole) {
            await userService.client.assignRole(newUser.id, selectedRole);
          }
        } else if (selectedClientId) {
          const newUser = await userService.client.create(selectedClientId, createData);
          if (selectedRole) {
            await userService.client.assignRole(newUser.id, selectedRole);
          }
        } else {
          toast.error('No client context', 'Unable to determine which client to create user for');
          return;
        }
        toast.success('User created successfully');
      }

      // If we came from a client detail page, go back there
      const fromClientId = searchParams.get('clientId');
      if (fromClientId) {
        navigate(`/clients/${fromClientId}`);
      } else {
        navigate('/users');
      }
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update user' : 'Failed to create user',
        error.response?.data?.message
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Loading user...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">
            {isEdit ? 'Edit User' : 'New User'}
          </h1>
          <p className="text-(--text-medium)">
            {isEdit ? 'Update user information' : 'Add a new user to the system'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Client selector — shown only to platform admins when creating a new user */}
        {isPlatform && !isEdit && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Client Assignment</h2>
            <div>
              <Label htmlFor="client">Client *</Label>
              <Select
                value={selectedClientId ?? ''}
                onValueChange={(v) => setSelectedClientId(v)}
              >
                <SelectTrigger id="client" className="mt-1">
                  <SelectValue placeholder="Select a client..." />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!selectedClientId && (
                <p className="text-sm text-(--text-medium) mt-1">
                  Choose which client this user belongs to
                </p>
              )}
            </div>
          </Card>
        )}

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">User Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name *</Label>
              <Input id="firstName" {...register('firstName')} placeholder="Enter first name" />
              {errors.firstName && (
                <p className="text-sm text-(--danger) mt-1">{errors.firstName.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="lastName">Last Name *</Label>
              <Input id="lastName" {...register('lastName')} placeholder="Enter last name" />
              {errors.lastName && (
                <p className="text-sm text-(--danger) mt-1">{errors.lastName.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                {...register('username')}
                placeholder="Enter username"
                disabled={isEdit}
              />
              {errors.username && (
                <p className="text-sm text-(--danger) mt-1">{errors.username.message}</p>
              )}
              {isEdit && (
                <p className="text-sm text-(--text-medium) mt-1">Username cannot be changed</p>
              )}
            </div>

            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="user@example.com"
              />
              {errors.email && (
                <p className="text-sm text-(--danger) mt-1">{errors.email.message}</p>
              )}
            </div>

            {!isEdit && (
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  {...register('password')}
                  placeholder="Enter password (min 8 characters)"
                />
                {errors.password && (
                  <p className="text-sm text-(--danger) mt-1">{errors.password.message}</p>
                )}
              </div>
            )}

            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register('phone')} placeholder="+1 (555) 123-4567" />
              {errors.phone && (
                <p className="text-sm text-(--danger) mt-1">{errors.phone.message}</p>
              )}
            </div>

            {!isPlatform && (
              <div>
                <Label htmlFor="role">Role</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger id="role" className="mt-1">
                    <SelectValue placeholder="Select a role (optional)..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client_admin">Admin</SelectItem>
                    <SelectItem value="inventory_manager">Inventory Manager</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Update User' : 'Create User'}
          </Button>
        </div>
      </form>
    </div>
  );
}
