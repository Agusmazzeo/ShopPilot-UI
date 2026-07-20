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

const shopSchema = z.object({
  name: z.string().min(1, 'Shop name is required'),
  address: z.string().optional(),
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
      name: '',
      address: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (isEdit && clientId && id) {
      loadShop();
    }
  }, [isEdit, clientId, id]);

  const loadShop = async () => {
    if (!clientId || !id) return;

    try {
      setLoading(true);
      const shop = await shopService.get(clientId, id);
      setValue('name', shop.name);
      setValue('address', shop.address || '');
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

    try {
      if (isEdit && id) {
        await shopService.update(clientId, id, {
          name: data.name,
          address: data.address || undefined,
          isActive: data.isActive,
        });
        toast.success('Shop updated successfully');
      } else {
        await shopService.create(clientId, {
          name: data.name,
          address: data.address || undefined,
        });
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
          <p className="text-(--text-medium)">Loading shop...</p>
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
          <h1 className="text-2xl font-bold text-(--text-dark)">
            {isEdit ? 'Edit Shop' : 'New Shop'}
          </h1>
          <p className="text-(--text-medium)">
            {isEdit ? 'Update shop information' : 'Add a new shop location'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Shop Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="name">Shop Name *</Label>
              <Input id="name" {...register('name')} placeholder="Enter shop name" />
              {errors.name && (
                <p className="text-sm text-(--danger) mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                {...register('address')}
                placeholder="Street address, city, state, ZIP"
              />
              {errors.address && (
                <p className="text-sm text-(--danger) mt-1">{errors.address.message}</p>
              )}
            </div>

            {isEdit && (
              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <Checkbox
                    checked={watch('isActive')}
                    onCheckedChange={(checked) => setValue('isActive', checked as boolean)}
                  />
                  <span className="text-sm font-medium text-(--text-dark)">Active Shop</span>
                </label>
                <p className="text-sm text-(--text-medium) mt-1">
                  Inactive shops will not appear in shop selection dropdowns
                </p>
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/shops')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Shop' : 'Create Shop'}
          </Button>
        </div>
      </form>
    </div>
  );
}
