import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Store } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
  clientSlug: z.string().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isClientUser, setIsClientUser] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data);
      const loggedInUser = useAuthStore.getState().user;
      if (!loggedInUser?.clientId) {
        navigate('/clients'); // Platform user → client management
      } else {
        navigate('/dashboard'); // Client user → dashboard
      }
    } catch (error) {
      // Error handled by auth context
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-(--bg-surface-2)">
      <Card className="w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="h-12 w-12 bg-(--primary-blue) rounded-lg flex items-center justify-center mb-3">
            <Store className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-(--text-dark)">ShopPilot</h1>
          <p className="text-sm text-(--text-medium) mt-1">Iniciá sesión en tu cuenta</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              placeholder="Ingresá tu email"
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="text-sm text-(--danger) mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              {...register('password')}
              placeholder="Ingresá tu contraseña"
              disabled={isSubmitting}
            />
            {errors.password && (
              <p className="text-sm text-(--danger) mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isClientUser"
              checked={isClientUser}
              onChange={(e) => setIsClientUser(e.target.checked)}
              className="rounded border-(--border-color)"
            />
            <Label htmlFor="isClientUser" className="font-normal">
              Ingreso como usuario de cliente
            </Label>
          </div>

          {isClientUser && (
            <div>
              <Label htmlFor="clientSlug">Slug del cliente</Label>
              <Input
                id="clientSlug"
                {...register('clientSlug')}
                placeholder="your-company"
                disabled={isSubmitting}
              />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
