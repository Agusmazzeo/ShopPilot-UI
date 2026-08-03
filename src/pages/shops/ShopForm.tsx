import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { shopService } from '@/services/shop.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';
import { ImageUpload } from '@/components/ui/ImageUpload';

const shopSchema = z.object({
  name: z.string().min(1, 'Shop name is required'),
  slug: z.string().optional(),
  description: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  logoUrl: z.string().optional(),
  isActive: z.boolean().optional(),
});

type ShopFormData = z.infer<typeof shopSchema>;

export default function ShopForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const isEdit = !!id;
  const clientId = user?.clientId;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ShopFormData>({
    resolver: zodResolver(shopSchema),
    defaultValues: {
      name: '', slug: '', description: '', address: '', city: '',
      state: '', country: '', postalCode: '', phone: '', email: '',
      logoUrl: '', isActive: true,
    },
  });

  useEffect(() => {
    if (isEdit && clientId && id) loadShop();
  }, [isEdit, clientId, id]);

  const loadShop = async () => {
    if (!clientId || !id) return;
    try {
      setLoading(true);
      const shop = await shopService.get(clientId, id);
      setValue('name', shop.name);
      setValue('slug', shop.slug || '');
      setValue('description', shop.description || '');
      setValue('address', shop.address || '');
      setValue('city', shop.city || '');
      setValue('state', shop.state || '');
      setValue('country', shop.country || '');
      setValue('postalCode', shop.postalCode || '');
      setValue('phone', shop.phone || '');
      setValue('email', shop.email || '');
      setValue('logoUrl', shop.logoUrl || '');
      setValue('isActive', shop.isActive);
    } catch (error: any) {
      toast.error('Failed to load shop', error.response?.data?.message);
      navigate('/shops');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ShopFormData) => {
    if (!clientId) return;
    const payload = {
      name: data.name,
      slug: data.slug || undefined,
      description: data.description || undefined,
      address: data.address || undefined,
      city: data.city || undefined,
      state: data.state || undefined,
      country: data.country || undefined,
      postalCode: data.postalCode || undefined,
      phone: data.phone || undefined,
      email: data.email || undefined,
      logoUrl: data.logoUrl || undefined,
    };
    try {
      if (isEdit && id) {
        await shopService.update(clientId, id, { ...payload, isActive: data.isActive });
        toast.success('Shop updated successfully');
      } else {
        await shopService.create(clientId, payload);
        toast.success('Shop created successfully');
      }
      navigate('/shops');
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update shop' : 'Failed to create shop',
        error.response?.data?.message
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Cargando tienda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/shops')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">{isEdit ? 'Editar tienda' : 'Agregar tienda'}</h1>
          <p className="text-(--text-medium)">{isEdit ? 'Actualizá la información de la tienda' : 'Agregá una nueva tienda'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Información básica</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nombre de la tienda *</Label>
              <Input id="name" {...register('name')} placeholder="Mi Tienda" />
              {errors.name && <p className="text-sm text-(--danger) mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="slug">Slug (identificador en la URL)</Label>
              <Input id="slug" {...register('slug')} placeholder="my-shop" />
              <p className="text-xs text-(--text-medium) mt-1">Se usa en la URL pública de la tienda. Se genera automáticamente si se deja vacío.</p>
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="description">Descripción</Label>
              <Input id="description" {...register('description')} placeholder="Descripción breve de la tienda" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} placeholder="tienda@ejemplo.com" />
              {errors.email && <p className="text-sm text-(--danger) mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <Input id="phone" {...register('phone')} placeholder="+54 9 11 1234-5678" />
            </div>
            <div className="md:col-span-2">
              <Label>Logo de la tienda</Label>
              <ImageUpload
                value={watch('logoUrl') || ''}
                onChange={(result) => setValue('logoUrl', result ? result.url : '')}
                label="Subir logo de la tienda"
                className="mt-1"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Dirección</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="address">Calle</Label>
              <Input id="address" {...register('address')} placeholder="Av. Corrientes 1234" />
            </div>
            <div>
              <Label htmlFor="city">Ciudad</Label>
              <Input id="city" {...register('city')} placeholder="Buenos Aires" />
            </div>
            <div>
              <Label htmlFor="state">Provincia</Label>
              <Input id="state" {...register('state')} placeholder="CABA" />
            </div>
            <div>
              <Label htmlFor="postalCode">Código postal</Label>
              <Input id="postalCode" {...register('postalCode')} placeholder="C1414" />
            </div>
            <div>
              <Label htmlFor="country">País</Label>
              <Input id="country" {...register('country')} placeholder="AR" />
            </div>
          </div>
        </Card>

        {isEdit && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Estado</h2>
            <label className="flex items-center gap-2">
              <Checkbox
                checked={watch('isActive')}
                onCheckedChange={(checked) => setValue('isActive', checked as boolean)}
              />
              <span className="text-sm font-medium text-(--text-dark)">Tienda activa</span>
            </label>
            <p className="text-sm text-(--text-medium) mt-1">Las tiendas inactivas están ocultas en los selectores.</p>
          </Card>
        )}

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/shops')}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : isEdit ? 'Actualizar tienda' : 'Crear tienda'}
          </Button>
        </div>
      </form>
    </div>
  );
}
