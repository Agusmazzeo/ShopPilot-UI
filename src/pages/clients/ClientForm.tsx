import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { isPlatformUser } from '@/lib/roles';
import { clientService } from '@/services/client.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

const clientSchema = z.object({
  name: z.string().min(1, 'Client name is required'),
  contactEmail: z.string().email('Invalid email address').min(1, 'Email is required'),
  contactPhone: z.string().optional(),
});

type ClientFormData = z.infer<typeof clientSchema>;

export default function ClientForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const isEdit = !!id;

  // Only allow platform users to access this page
  useEffect(() => {
    if (user && !isPlatformUser(user)) {
      toast.error('Access denied', 'Only platform administrators can manage clients');
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: '',
      contactEmail: '',
      contactPhone: '',
    } as ClientFormData,
  });

  useEffect(() => {
    if (isEdit && id) {
      loadClient();
    }
  }, [isEdit, id]);

  const loadClient = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const client = await clientService.get(id);
      setValue('name', client.name);
      setValue('contactEmail', client.contactEmail || '');
      setValue('contactPhone', client.contactPhone || '');
    } catch (error: any) {
      toast.error('Failed to load client', error.response?.data?.message);
      navigate('/clients');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ClientFormData) => {
    try {
      if (isEdit && id) {
        await clientService.update(id, {
          name: data.name,
          contactEmail: data.contactEmail || undefined,
          contactPhone: data.contactPhone || undefined,
        });
        toast.success('Client updated successfully');
      } else {
        await clientService.create({
          name: data.name,
          slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          contactEmail: data.contactEmail,
          contactPhone: data.contactPhone || undefined,
        });
        toast.success('Client created successfully');
      }
      navigate('/clients');
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update client' : 'Failed to create client',
        error.response?.data?.message
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Loading client...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/clients')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">
            {isEdit ? 'Edit Client' : 'New Client'}
          </h1>
          <p className="text-(--text-medium)">
            {isEdit ? 'Update client information' : 'Add a new client organization'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Client Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="name">Client Name *</Label>
              <Input id="name" {...register('name')} placeholder="Enter client organization name" />
              {errors.name && (
                <p className="text-sm text-(--danger) mt-1">{errors.name.message}</p>
              )}
              <p className="text-sm text-(--text-medium) mt-1">
                The slug will be automatically generated from the name
              </p>
            </div>

            <div>
              <Label htmlFor="contactEmail">Email</Label>
              <Input
                id="contactEmail"
                type="email"
                {...register('contactEmail')}
                placeholder="contact@client.com"
              />
              {errors.contactEmail && (
                <p className="text-sm text-(--danger) mt-1">{errors.contactEmail.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="contactPhone">Phone</Label>
              <Input id="contactPhone" {...register('contactPhone')} placeholder="+1 (555) 123-4567" />
              {errors.contactPhone && (
                <p className="text-sm text-(--danger) mt-1">{errors.contactPhone.message}</p>
              )}
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/clients')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Client' : 'Create Client'}
          </Button>
        </div>
      </form>
    </div>
  );
}
