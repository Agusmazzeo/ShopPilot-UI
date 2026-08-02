import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { purchaseOrderService } from '@/services/purchase-order.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { supplierService } from '@/services/supplier.service';
import { productService } from '@/services/product.service';
import { shopService } from '@/services/shop.service';
import { Supplier } from '@/models/supplier.model';
import { Shop } from '@/models/shop.model';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const itemSchema = z.object({
  variantId: z.string().min(1, 'Variant ID is required'),
  quantityOrdered: z.number().int().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Unit price must be positive'),
});

const purchaseOrderSchema = z.object({
  supplierId: z.string().min(1, 'Supplier ID is required'),
  shopId: z.string().min(1, 'Shop is required'),
  items: z.array(itemSchema).min(1, 'At least one item is required'),
});

type PurchaseOrderFormData = z.infer<typeof purchaseOrderSchema>;

export default function PurchaseOrderForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [variantOptions, setVariantOptions] = useState<{ id: string; label: string; price: number; cost?: number }[]>([]);
  const isEdit = !!id;

  const clientId = user?.clientId;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PurchaseOrderFormData>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: {
      supplierId: '',
      shopId: '',
      items: [
        {
          variantId: '',
          quantityOrdered: 1,
          unitPrice: 0,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  useEffect(() => {
    if (isEdit && clientId && id) {
      loadPurchaseOrder();
    }
  }, [isEdit, clientId, id]);

  useEffect(() => {
    if (clientId) {
      supplierService.list(clientId, 1, 100).then((result) => setSuppliers(result.data)).catch(() => {});
    }
  }, [clientId]);

  useEffect(() => {
    if (clientId) {
      shopService.list(clientId, 1, 100).then((result) => setShops(result.data)).catch(() => {});
    }
  }, [clientId]);

  useEffect(() => {
    if (clientId) {
      productService.list(clientId, undefined, 1, 100).then((result) => {
        const options = result.data.flatMap((product) =>
          (product.variants ?? []).map((v) => ({
            id: v.id,
            label: `${product.name} — ${v.name} (SKU: ${v.sku})`,
            price: v.price,
            cost: v.cost ?? undefined,
          }))
        );
        setVariantOptions(options);
      }).catch(() => {});
    }
  }, [clientId]);

  const loadPurchaseOrder = async () => {
    if (!clientId || !id) return;

    try {
      setLoading(true);
      const order = await purchaseOrderService.get(clientId, id);

      // Only allow editing draft orders
      if (order.status !== 'draft') {
        toast.warning('Cannot edit', 'Only draft purchase orders can be edited');
        navigate('/purchase-orders');
        return;
      }

      setValue('supplierId', order.supplierId);
      setValue('shopId', order.shopId ?? '');
      setValue(
        'items',
        order.items.map((item) => ({
          variantId: item.variantId,
          quantityOrdered: item.quantityOrdered,
          unitPrice: item.unitPrice,
        }))
      );
    } catch (error: any) {
      toast.error('Failed to load purchase order', error.response?.data?.message);
      navigate('/purchase-orders');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: PurchaseOrderFormData) => {
    if (!clientId) return;

    try {
      if (isEdit && id) {
        await purchaseOrderService.update(clientId, id, {
          supplierId: data.supplierId,
        });
        toast.success('Purchase order updated successfully');
      } else {
        const items = data.items.map((item) => ({
          variantId: item.variantId,
          quantityOrdered: item.quantityOrdered,
          unitPrice: item.unitPrice,
          totalPrice: item.quantityOrdered * item.unitPrice,
        }));
        const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);
        await purchaseOrderService.create(clientId, {
          supplierId: data.supplierId,
          shopId: data.shopId,
          orderDate: new Date().toISOString(),
          totalAmount,
          items,
        });
        toast.success('Purchase order created successfully');
      }
      navigate('/purchase-orders');
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update purchase order' : 'Failed to create purchase order',
        error.response?.data?.message
      );
    }
  };

  const handleAddItem = () => {
    append({
      variantId: '',
      quantityOrdered: 1,
      unitPrice: 0,
    });
  };

  const handleRemoveItem = (index: number) => {
    if (fields.length === 1) {
      toast.warning('Cannot remove', 'Purchase order must have at least one item');
      return;
    }
    remove(index);
  };

  const calculateItemTotal = (index: number) => {
    const quantityOrdered = watch(`items.${index}.quantityOrdered`) || 0;
    const unitPrice = watch(`items.${index}.unitPrice`) || 0;
    return quantityOrdered * unitPrice;
  };

  const calculateGrandTotal = () => {
    return fields.reduce((total, _, index) => {
      return total + calculateItemTotal(index);
    }, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Loading purchase order...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/purchase-orders')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">
            {isEdit ? 'Edit Purchase Order' : 'New Purchase Order'}
          </h1>
          <p className="text-(--text-medium)">
            {isEdit ? 'Update purchase order information' : 'Create a new purchase order'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Order Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="supplierId">Supplier *</Label>
              <Select
                value={watch('supplierId')}
                onValueChange={(value) => setValue('supplierId', value, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.supplierId && (
                <p className="text-sm text-(--danger) mt-1">{errors.supplierId.message}</p>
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
                <p className="text-sm text-(--danger) mt-1">{errors.shopId.message}</p>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-(--text-dark)">Order Items</h2>
            <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          {errors.items && (
            <p className="text-sm text-(--danger) mb-4">{errors.items.message}</p>
          )}

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="border border-(--border-color) rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-(--text-dark)">Item {index + 1}</h3>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(index)}
                      className="text-(--danger)"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-4">
                    <Label>Product Variant *</Label>
                    <Select
                      value={watch(`items.${index}.variantId`)}
                      onValueChange={(value) => {
                        setValue(`items.${index}.variantId`, value, { shouldValidate: true });
                        const variant = variantOptions.find((v) => v.id === value);
                        if (variant) {
                          setValue(`items.${index}.unitPrice`, variant.cost ?? variant.price);
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a product variant" />
                      </SelectTrigger>
                      <SelectContent>
                        {variantOptions.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.items?.[index]?.variantId && (
                      <p className="text-sm text-(--danger) mt-1">
                        {errors.items[index]?.variantId?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor={`items.${index}.quantityOrdered`}>Quantity *</Label>
                    <Input
                      id={`items.${index}.quantityOrdered`}
                      type="number"
                      min="1"
                      {...register(`items.${index}.quantityOrdered`, { valueAsNumber: true })}
                      placeholder="0"
                    />
                    {errors.items?.[index]?.quantityOrdered && (
                      <p className="text-sm text-(--danger) mt-1">
                        {errors.items[index]?.quantityOrdered?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor={`items.${index}.unitPrice`}>Unit Price *</Label>
                    <Input
                      id={`items.${index}.unitPrice`}
                      type="number"
                      step="0.01"
                      min="0"
                      {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                      placeholder="0.00"
                    />
                    {errors.items?.[index]?.unitPrice && (
                      <p className="text-sm text-(--danger) mt-1">
                        {errors.items[index]?.unitPrice?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-(--border-color)">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-(--text-medium)">Item Total:</span>
                    <span className="font-medium text-(--text-dark)">
                      {formatCurrency(calculateItemTotal(index))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-(--border-color)">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-(--text-dark)">Grand Total:</span>
              <span className="text-xl font-bold text-(--primary-blue)">
                {formatCurrency(calculateGrandTotal())}
              </span>
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/purchase-orders')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Purchase Order' : 'Create Purchase Order'}
          </Button>
        </div>
      </form>
    </div>
  );
}
