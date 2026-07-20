import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { supplierService } from '@/services/supplier.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft } from 'lucide-react';

const supplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required'),
  email: z.string().email('Invalid email format').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  isActive: z.boolean().optional(),
});

type SupplierFormData = z.infer<typeof supplierSchema>;

export default function SupplierForm() {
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
  } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      isActive: true,
    },
  });

  const isActive = watch('isActive');

  useEffect(() => {
    if (isEdit && clientId && id) {
      loadSupplier();
    }
  }, [isEdit, clientId, id]);

  const loadSupplier = async () => {
    if (!clientId || !id) return;

    try {
      setLoading(true);
      const supplier = await supplierService.get(clientId, id);
      setValue('name', supplier.name);
      setValue('email', supplier.email || '');
      setValue('phone', supplier.phone || '');
      setValue('address', supplier.address || '');
      setValue('isActive', supplier.isActive);
    } catch (error: any) {
      toast.error('Failed to load supplier', error.response?.data?.message);
      navigate('/suppliers');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: SupplierFormData) => {
    if (!clientId) return;

    try {
      if (isEdit && id) {
        await supplierService.update(clientId, id, {
          name: data.name,
          email: data.email || undefined,
          phone: data.phone || undefined,
          address: data.address || undefined,
          isActive: data.isActive,
        });
        toast.success('Supplier updated successfully');
      } else {
        await supplierService.create(clientId, {
          name: data.name,
          email: data.email || undefined,
          phone: data.phone || undefined,
          address: data.address || undefined,
        });
        toast.success('Supplier created successfully');
      }
      navigate('/suppliers');
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update supplier' : 'Failed to create supplier',
        error.response?.data?.message
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Loading supplier...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/suppliers')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">
            {isEdit ? 'Edit Supplier' : 'New Supplier'}
          </h1>
          <p className="text-(--text-medium)">
            {isEdit ? 'Update supplier information' : 'Create a new supplier'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Supplier Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="name">Supplier Name *</Label>
              <Input id="name" {...register('name')} placeholder="Enter supplier name" />
              {errors.name && (
                <p className="text-sm text-(--danger) mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="supplier@example.com"
              />
              {errors.email && (
                <p className="text-sm text-(--danger) mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register('phone')} placeholder="+1 234 567 8900" />
              {errors.phone && (
                <p className="text-sm text-(--danger) mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                {...register('address')}
                placeholder="Enter supplier address"
              />
              {errors.address && (
                <p className="text-sm text-(--danger) mt-1">{errors.address.message}</p>
              )}
            </div>

            {isEdit && (
              <div className="md:col-span-2">
                <div className="flex items-center justify-between p-4 border border-(--border-color) rounded-lg">
                  <div>
                    <Label htmlFor="isActive" className="text-base">Active Status</Label>
                    <p className="text-sm text-(--text-medium)">
                      {isActive ? 'Supplier is active and available' : 'Supplier is inactive'}
                    </p>
                  </div>
                  <Switch
                    id="isActive"
                    checked={isActive}
                    onCheckedChange={(checked) => setValue('isActive', checked)}
                  />
                </div>
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/suppliers')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Supplier' : 'Create Supplier'}
          </Button>
        </div>
      </form>
    </div>
  );
}
