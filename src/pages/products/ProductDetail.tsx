import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '@/services/product.service';
import { Product, ProductVariant } from '@/models/product.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { VariantTable } from '@/components/products/VariantTable';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
    loadVariants();
  }, [id]);

  const loadProduct = async () => {
    try {
      const data = await productService.get(id!);
      setProduct(data);
    } catch (error: any) {
      toast.error('Failed to load product', error.response?.data?.message);
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const loadVariants = async () => {
    try {
      const data = await productService.listVariants(id!);
      setVariants(data.data);
    } catch (error: any) {
      console.error('Failed to load variants:', error);
    }
  };

  if (loading || !product) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-[--text-medium]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/products')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-[--text-dark]">{product.name}</h1>
            <p className="text-[--text-medium]">{product.code}</p>
          </div>
        </div>
        <Button onClick={() => navigate(`/products/${id}/edit`)}>
          <Pencil className="h-4 w-4" />
          Edit Product
        </Button>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="variants">Variants ({variants.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="p-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-[--text-medium] mb-2">Status</h3>
                <Badge variant={product.isActive ? 'default' : 'secondary'}>
                  {product.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <div>
                <h3 className="text-sm font-medium text-[--text-medium] mb-2">Description</h3>
                <p className="text-[--text-dark]">{product.description || 'No description'}</p>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-6 border-t">
                <div>
                  <h3 className="text-sm font-medium text-[--text-medium] mb-1">Created</h3>
                  <p className="text-[--text-dark]">
                    {new Date(product.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-[--text-medium] mb-1">Last Updated</h3>
                  <p className="text-[--text-dark]">
                    {new Date(product.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="variants">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-[--text-dark]">Product Variants</h2>
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Variant
              </Button>
            </div>
            <VariantTable variants={variants} onUpdate={loadVariants} />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
