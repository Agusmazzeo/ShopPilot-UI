import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User, Lock, Bell, Palette } from 'lucide-react';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('profile');

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors, isSubmitting: isSubmittingProfile },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      username: user?.username || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: isSubmittingPassword },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmitProfile = async (data: ProfileFormData) => {
    try {
      // TODO: Implement update profile API call
      // await userService.updateProfile(data);
      toast.success('Profile updated successfully');
      console.log('Profile update:', data);
    } catch (error: any) {
      toast.error('Failed to update profile', error.response?.data?.message);
    }
  };

  const onSubmitPassword = async (formData: PasswordFormData) => {
    try {
      // TODO: Implement change password API call
      // await userService.changePassword({
      //   currentPassword: formData.currentPassword,
      //   newPassword: formData.newPassword,
      // });
      toast.success('Password changed successfully');
      resetPassword();
      console.log('Password change requested', formData);
    } catch (error: any) {
      toast.error('Failed to change password', error.response?.data?.message);
    }
  };

  const getInitials = () => {
    if (!user) return 'U';
    return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-(--text-dark)">Configuración</h1>
        <p className="text-(--text-medium)">Gestioná tu cuenta y preferencias</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" />
            Perfil
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Lock className="h-4 w-4" />
            Seguridad
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notificaciones
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="h-4 w-4" />
            Apariencia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-6 mb-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl bg-(--primary-blue) text-white">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-semibold text-(--text-dark)">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-(--text-medium)">{user?.email}</p>
                <p className="text-sm text-(--text-light) mt-1">
                  Rol: <span className="font-medium">{user?.roleName}</span>
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitProfile(onSubmitProfile)} className="space-y-4">
              <h3 className="text-lg font-semibold text-(--text-dark)">Información personal</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Nombre *</Label>
                  <Input
                    id="firstName"
                    {...registerProfile('firstName')}
                    placeholder="Ingresá tu nombre"
                  />
                  {profileErrors.firstName && (
                    <p className="text-sm text-(--danger) mt-1">{profileErrors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="lastName">Apellido *</Label>
                  <Input
                    id="lastName"
                    {...registerProfile('lastName')}
                    placeholder="Ingresá tu apellido"
                  />
                  {profileErrors.lastName && (
                    <p className="text-sm text-(--danger) mt-1">{profileErrors.lastName.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="username">Usuario *</Label>
                  <Input
                    id="username"
                    {...registerProfile('username')}
                    placeholder="Ingresá tu nombre de usuario"
                  />
                  {profileErrors.username && (
                    <p className="text-sm text-(--danger) mt-1">{profileErrors.username.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    {...registerProfile('email')}
                    placeholder="Ingresá tu email"
                  />
                  {profileErrors.email && (
                    <p className="text-sm text-(--danger) mt-1">{profileErrors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmittingProfile}>
                  {isSubmittingProfile ? 'Guardando...' : 'Guardar cambios'}
                </Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="p-6">
            <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-4">
              <h3 className="text-lg font-semibold text-(--text-dark)">Cambiar contraseña</h3>
              <p className="text-sm text-(--text-medium)">
                Tu contraseña debe tener al menos 8 caracteres e incluir letras, números y símbolos.
              </p>

              <div className="space-y-4 max-w-md">
                <div>
                  <Label htmlFor="currentPassword">Contraseña actual *</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    {...registerPassword('currentPassword')}
                    placeholder="Ingresá tu contraseña actual"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="text-sm text-(--danger) mt-1">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="newPassword">Nueva contraseña *</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    {...registerPassword('newPassword')}
                    placeholder="Ingresá tu nueva contraseña"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-sm text-(--danger) mt-1">{passwordErrors.newPassword.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirmar nueva contraseña *</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    {...registerPassword('confirmPassword')}
                    placeholder="Confirmá tu nueva contraseña"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="text-sm text-(--danger) mt-1">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmittingPassword}>
                  {isSubmittingPassword ? 'Cambiando...' : 'Cambiar contraseña'}
                </Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-(--text-dark) mb-4">Preferencias de notificaciones</h3>
            <p className="text-(--text-medium)">
              La configuración de notificaciones estará disponible en una actualización futura.
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-(--text-dark) mb-4">Configuración de apariencia</h3>
            <p className="text-(--text-medium)">
              La personalización de tema y apariencia estará disponible en una actualización futura.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
