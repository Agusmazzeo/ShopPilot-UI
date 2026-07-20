import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { productService } from '@/services/product.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { shopService } from '@/services/shop.service';
import { Shop } from '@/models/shop.model';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const variantSchema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  name: z.string().min(1, 'Variant name is required'),
  price: z.number().min(0, 'Price must be positive'),
  cost: z.number().min(0, 'Cost must be positive').optional(),
  inventory: z.number().int().min(0, 'Inventory must be non-negative'),
  isDefault: z.boolean(),
});

const productSchema = z.object({
  shopId: z.string().min(1, 'Shop is required'),
  name: z.string().min(1, 'Product name is required'),
  description: z.string().optional(),
  code: z.string().min(1, 'Product code is required'),
  category: z.string().optional(),
  variants: z.array(variantSchema).min(1, 'At least one variant is required'),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [shops, setShops] = useState<Shop[]>([]);
  const isEdit = !!id;

  const clientId = user?.clientId;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      shopId: '',
      name: '',
      description: '',
      code: '',
      category: '',
      variants: [
        {
          sku: '',
          name: 'Default',
          price: 0,
          cost: 0,
          inventory: 0,
          isDefault: true,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants',
  });

  useEffect(() => {
    if (isEdit && clientId && id) {
      loadProduct();
    }
  }, [isEdit, clientId, id]);

  useEffect(() => {
    if (clientId) {
      shopService.list(clientId, 1, 100).then((result) => setShops(result.data)).catch(() => {});
    }
  }, [clientId]);

  const loadProduct = async () => {
    if (!clientId || !id) return;

    try {
      setLoading(true);
      const product = await productService.get(clientId, id);
      setValue('shopId', product.shopId);
      setValue('name', product.name);
      setValue('description', product.description || '');
      setValue('code', product.code);
      setValue('category', product.category || '');
      setValue(
        'variants',
        product.variants.map((v) => ({
          sku: v.sku,
          name: v.name,
          price: v.price,
          cost: v.cost || 0,
          inventory: v.inventory,
          isDefault: v.isDefault,
        }))
      );
    } catch (error: any) {
      toast.error('Failed to load product', error.response?.data?.message);
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!clientId) return;

    try {
      if (isEdit && id) {
        await productService.update(clientId, id, {
          name: data.name,
          description: data.description,
          code: data.code,
          category: data.category,
        });
        toast.success('Product updated successfully');
      } else {
        await productService.create(clientId, data);
        toast.success('Product created successfully');
      }
      navigate('/products');
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update product' : 'Failed to create product',
        error.response?.data?.message
      );
    }
  };

  const handleAddVariant = () => {
    append({
      sku: '',
      name: '',
      price: 0,
      cost: 0,
      inventory: 0,
      isDefault: false,
    });
  };

  const handleRemoveVariant = (index: number) => {
    if (fields.length === 1) {
      toast.warning('Cannot remove', 'Product must have at least one variant');
      return;
    }
    remove(index);
  };

  const handleSetDefault = (index: number) => {
    fields.forEach((_, i) => {
      setValue(`variants.${i}.isDefault`, i === index);
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-[--text-medium]">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/products')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-[--text-dark]">
            {isEdit ? 'Edit Product' : 'New Product'}
          </h1>
          <p className="text-[--text-medium]">
            {isEdit ? 'Update product information' : 'Create a new product'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-[--text-dark] mb-4">Product Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="code">Product Code *</Label>
              <Input id="code" {...register('code')} placeholder="PROD-001" />
              {errors.code && (
                <p className="text-sm text-[--danger] mt-1">{errors.code.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="shopId">Shop *</Label>
              <Select
                value={watch('shopId')}
                onValueChange={(value) => setValue('shopId', value, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a shop" />
                </SelectTrigger>
                <SelectContent>
                  {shops.map((shop) => (
                    <SelectItem key={shop.id} value={shop.id}>
                      {shop.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.shopId && (
                <p className="text-sm text-[--danger] mt-1">{errors.shopId.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input id="name" {...register('name')} placeholder="Enter product name" />
              {errors.name && (
                <p className="text-sm text-[--danger] mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                {...register('description')}
                placeholder="Product description (optional)"
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Input id="category" {...register('category')} placeholder="e.g., Electronics" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[--text-dark]">Product Variants</h2>
            <Button type="button" variant="outline" size="sm" onClick={handleAddVariant}>
              <Plus className="h-4 w-4 mr-2" />
              Add Variant
            </Button>
          </div>

          {errors.variants && (
            <p className="text-sm text-[--danger] mb-4">{errors.variants.message}</p>
          )}

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="border border-[--border-color] rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-[--text-dark]">Variant {index + 1}</h3>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={watch(`variants.${index}.isDefault`)}
                        onCheckedChange={() => handleSetDefault(index)}
                      />
                      <span className="text-[--text-medium]">Default</span>
                    </label>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveVariant(index)}
                        className="text-[--danger]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor={`variants.${index}.sku`}>SKU *</Label>
                    <Input
                      id={`variants.${index}.sku`}
                      {...register(`variants.${index}.sku`)}
                      placeholder="SKU-001"
                    />
                    {errors.variants?.[index]?.sku && (
                      <p className="text-sm text-[--danger] mt-1">
                        {errors.variants[index]?.sku?.message}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor={`variants.${index}.name`}>Variant Name *</Label>
                    <Input
                      id={`variants.${index}.name`}
                      {...register(`variants.${index}.name`)}
                      placeholder="e.g., Small, Red, 16GB"
                    />
                    {errors.variants?.[index]?.name && (
                      <p className="text-sm text-[--danger] mt-1">
                        {errors.variants[index]?.name?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor={`variants.${index}.price`}>Price *</Label>
                    <Input
                      id={`variants.${index}.price`}
                      type="number"
                      step="0.01"
                      {...register(`variants.${index}.price`, { valueAsNumber: true })}
                      placeholder="0.00"
                    />
                    {errors.variants?.[index]?.price && (
                      <p className="text-sm text-[--danger] mt-1">
                        {errors.variants[index]?.price?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor={`variants.${index}.cost`}>Cost</Label>
                    <Input
                      id={`variants.${index}.cost`}
                      type="number"
                      step="0.01"
                      {...register(`variants.${index}.cost`, { valueAsNumber: true })}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <Label htmlFor={`variants.${index}.inventory`}>Inventory *</Label>
                    <Input
                      id={`variants.${index}.inventory`}
                      type="number"
                      {...register(`variants.${index}.inventory`, { valueAsNumber: true })}
                      placeholder="0"
                    />
                    {errors.variants?.[index]?.inventory && (
                      <p className="text-sm text-[--danger] mt-1">
                        {errors.variants[index]?.inventory?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/products')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}
