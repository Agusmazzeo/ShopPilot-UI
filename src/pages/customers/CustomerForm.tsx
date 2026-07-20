import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { customerService } from '@/services/customer.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';

const customerSchema = z.object({
  name: z.string().min(1, 'Customer name is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  isActive: z.boolean().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

export default function CustomerForm() {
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
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (isEdit && clientId && id) {
      loadCustomer();
    }
  }, [isEdit, clientId, id]);

  const loadCustomer = async () => {
    if (!clientId || !id) return;

    try {
      setLoading(true);
      const customer = await customerService.get(clientId, id);
      setValue('name', customer.name);
      setValue('email', customer.email || '');
      setValue('phone', customer.phone || '');
      setValue('address', customer.address || '');
      setValue('isActive', customer.isActive);
    } catch (error: any) {
      toast.error('Failed to load customer', error.response?.data?.message);
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: CustomerFormData) => {
    if (!clientId) return;

    try {
      if (isEdit && id) {
        await customerService.update(clientId, id, {
          name: data.name,
          email: data.email || undefined,
          phone: data.phone || undefined,
          address: data.address || undefined,
          isActive: data.isActive,
        });
        toast.success('Customer updated successfully');
      } else {
        await customerService.create(clientId, {
          name: data.name,
          email: data.email || undefined,
          phone: data.phone || undefined,
          address: data.address || undefined,
        });
        toast.success('Customer created successfully');
      }
      navigate('/customers');
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update customer' : 'Failed to create customer',
        error.response?.data?.message
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Loading customer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/customers')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">
            {isEdit ? 'Edit Customer' : 'New Customer'}
          </h1>
          <p className="text-(--text-medium)">
            {isEdit ? 'Update customer information' : 'Add a new customer to your database'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Customer Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="name">Customer Name *</Label>
              <Input id="name" {...register('name')} placeholder="Enter customer name" />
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
                placeholder="customer@example.com"
              />
              {errors.email && (
                <p className="text-sm text-(--danger) mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register('phone')} placeholder="+1 (555) 123-4567" />
              {errors.phone && (
                <p className="text-sm text-(--danger) mt-1">{errors.phone.message}</p>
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
                  <span className="text-sm font-medium text-(--text-dark)">Active Customer</span>
                </label>
                <p className="text-sm text-(--text-medium) mt-1">
                  Inactive customers will not appear in customer selection dropdowns
                </p>
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/customers')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Customer' : 'Create Customer'}
          </Button>
        </div>
      </form>
    </div>
  );
}
