import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ProductVariant } from '@/models/product.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

const schema = z.object({
  sku: z.string().min(1, 'SKU required'),
  name: z.string().min(1, 'Name required'),
  price: z.number().min(0),
  compareAtPrice: z.number().min(0).optional(),
  cost: z.number().min(0).optional(),
  quantity: z.number().int().min(0),
  weight: z.number().min(0).optional(),
  weightUnit: z.string().optional(),
  requiresShipping: z.boolean().default(false),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

type VariantFormData = z.infer<typeof schema>;

interface VariantFormProps {
  initial?: ProductVariant;
  onSave: (data: VariantFormData) => Promise<void>;
  onCancel: () => void;
}

export function VariantForm({ initial, onSave, onCancel }: VariantFormProps) {
  const {
    register, handleSubmit, setValue, watch,
    formState: { errors, isSubmitting },
  } = useForm<VariantFormData>({
    resolver: zodResolver(schema),
    defaultValues: initial ? {
      sku: initial.sku,
      name: initial.name,
      price: initial.price,
      compareAtPrice: initial.compareAtPrice ?? undefined,
      cost: initial.cost ?? undefined,
      quantity: initial.quantity,
      weight: initial.weight ?? undefined,
      weightUnit: initial.weightUnit || '',
      requiresShipping: initial.requiresShipping ?? false,
      isDefault: initial.isDefault,
      isActive: initial.isActive,
    } : { quantity: 0, price: 0, isDefault: false, isActive: true, requiresShipping: false },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="border border-(--border-color) rounded-lg p-4 mt-4 bg-(--bg-surface-2)">
      <h3 className="font-medium text-(--text-dark) mb-4">{initial ? 'Edit Variant' : 'New Variant'}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>SKU *</Label>
          <Input {...register('sku')} placeholder="SKU-001" />
          {errors.sku && <p className="text-xs text-(--danger) mt-1">{errors.sku.message}</p>}
        </div>
        <div className="md:col-span-2">
          <Label>Name *</Label>
          <Input {...register('name')} placeholder="e.g., Small / Red" />
          {errors.name && <p className="text-xs text-(--danger) mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <Label>Price *</Label>
          <Input type="number" step="0.01" {...register('price', { valueAsNumber: true })} placeholder="0.00" />
        </div>
        <div>
          <Label>Compare At</Label>
          <Input type="number" step="0.01" {...register('compareAtPrice', { valueAsNumber: true })} placeholder="0.00" />
        </div>
        <div>
          <Label>Cost</Label>
          <Input type="number" step="0.01" {...register('cost', { valueAsNumber: true })} placeholder="0.00" />
        </div>
        <div>
          <Label>Quantity *</Label>
          <Input type="number" {...register('quantity', { valueAsNumber: true })} placeholder="0" />
        </div>
        <div>
          <Label>Weight</Label>
          <div className="flex gap-2">
            <Input type="number" step="0.01" className="flex-1" {...register('weight', { valueAsNumber: true })} placeholder="0.00" />
            <Input className="w-20" {...register('weightUnit')} placeholder="kg" />
          </div>
        </div>
        <div className="flex flex-col gap-2 justify-end">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={watch('requiresShipping')} onCheckedChange={(v) => setValue('requiresShipping', !!v)} />
            Requires shipping
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={watch('isDefault')} onCheckedChange={(v) => setValue('isDefault', !!v)} />
            Default variant
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={watch('isActive')} onCheckedChange={(v) => setValue('isActive', !!v)} />
            Active
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : initial ? 'Update' : 'Add Variant'}
        </Button>
      </div>
    </form>
  );
}
