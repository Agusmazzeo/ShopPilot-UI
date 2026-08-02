import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { shopService } from '@/services/shop.service';
import { shopTemplateService } from '@/services/shopTemplate.service';
import { Shop } from '@/models/shop.model';
import { ShopTemplate } from '@/models/shopTemplate.model';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Eye, Globe, EyeOff } from 'lucide-react';

// Placeholder data so the preview renders something useful
const PREVIEW_DATA = {
  shop: { name: 'My Shop', slug: 'my-shop', description: '', email: '', phone: '', address: '', city: '', country: '' },
  products: [
    { id: '1', code: 'P1', name: 'Example Product', description: 'A great product', minPrice: 19.99, maxPrice: 29.99, inStock: true, variants: [
      { id: 'v1', sku: 'P1-S', name: 'Small', price: 19.99, quantity: 10, isDefault: true, inStock: true },
      { id: 'v2', sku: 'P1-L', name: 'Large', price: 29.99, quantity: 5, isDefault: false, inStock: true },
    ]},
    { id: '2', code: 'P2', name: 'Another Product', description: 'Another great product', minPrice: 49.99, maxPrice: 49.99, inStock: false, variants: [
      { id: 'v3', sku: 'P2-1', name: 'Standard', price: 49.99, quantity: 0, isDefault: true, inStock: false },
    ]},
  ],
};

function buildPreviewHtml(html: string, css: string): string {
  // Inject CSS into the template and inject window.SHOPPILOT before </body>
  const withCss = html.includes('</head>')
    ? html.replace('</head>', `<style>\n${css}\n</style>\n</head>`)
    : `<style>\n${css}\n</style>\n` + html;

  const script = `<script>window.SHOPPILOT = ${JSON.stringify(PREVIEW_DATA)};</script>`;
  return withCss.includes('</body>')
    ? withCss.replace('</body>', `${script}\n</body>`)
    : withCss + script;
}

export default function ShopStorefront() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [shop, setShop] = useState<Shop | null>(null);
  const [template, setTemplate] = useState<ShopTemplate | null>(null);
  const [html, setHtml] = useState('');
  const [css, setCss] = useState('');
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const clientId = user?.clientId;

  useEffect(() => {
    if (clientId && id) load();
  }, [clientId, id]);

  const load = async () => {
    if (!clientId || !id) return;
    try {
      setLoading(true);
      const [shopData, tmplData] = await Promise.all([
        shopService.get(clientId, id),
        shopTemplateService.get(clientId, id),
      ]);
      setShop(shopData);
      setTemplate(tmplData);
      setHtml(tmplData?.htmlContent ?? DEFAULT_HTML);
      setCss(tmplData?.cssContent ?? DEFAULT_CSS);
    } catch (error: any) {
      toast.error('Failed to load template', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!clientId || !id) return;
    setSaving(true);
    try {
      const saved = await shopTemplateService.save(clientId, id, { htmlContent: html, cssContent: css });
      setTemplate(saved);
      toast.success('Template saved');
    } catch (error: any) {
      toast.error('Failed to save template', error.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!clientId || !id) return;
    setSaving(true);
    try {
      await shopTemplateService.save(clientId, id, { htmlContent: html, cssContent: css });
      await shopTemplateService.publish(clientId, id);
      setTemplate((prev) => prev ? { ...prev, isPublished: true } : null);
      toast.success('Template published — storefront is live');
    } catch (error: any) {
      toast.error('Failed to publish', error.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUnpublish = async () => {
    if (!clientId || !id || !confirm('Unpublish the storefront?')) return;
    try {
      await shopTemplateService.unpublish(clientId, id);
      setTemplate((prev) => prev ? { ...prev, isPublished: false } : null);
      toast.success('Storefront unpublished');
    } catch (error: any) {
      toast.error('Failed to unpublish', error.response?.data?.message);
    }
  };

  const handlePreview = () => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(buildPreviewHtml(html, css));
        doc.close();
      }
    }
    setShowPreview(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/shops/${id}`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-(--text-dark)">Storefront Template</h1>
              {template?.isPublished ? (
                <Badge className="bg-green-100 text-green-700">Published</Badge>
              ) : (
                <Badge variant="secondary">Draft</Badge>
              )}
            </div>
            <p className="text-sm text-(--text-medium)">{shop?.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePreview}>
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button variant="outline" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Draft'}
          </Button>
          {template?.isPublished ? (
            <Button variant="outline" onClick={handleUnpublish} className="text-(--danger) border-(--danger)">
              <EyeOff className="h-4 w-4 mr-2" />
              Unpublish
            </Button>
          ) : (
            <Button onClick={handlePublish} disabled={saving}>
              <Globe className="h-4 w-4 mr-2" />
              Publish
            </Button>
          )}
        </div>
      </div>

      {/* Info banner */}
      <Card className="p-3 bg-(--accent-light) border-0">
        <p className="text-sm text-(--text-medium)">
          Write HTML and CSS to design your storefront page. The storefront server injects
          <code className="mx-1 px-1 bg-white rounded text-xs">window.SHOPPILOT</code>
          (containing your shop info and products) before <code className="px-1 bg-white rounded text-xs">&lt;/body&gt;</code>.
          Click Preview to see how it looks with sample data.
        </p>
      </Card>

      {/* Editors + Preview */}
      {showPreview ? (
        <div className="flex flex-col gap-4 flex-1">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-(--text-dark)">Preview (sample data)</h2>
            <Button variant="outline" size="sm" onClick={() => setShowPreview(false)}>
              Back to Editor
            </Button>
          </div>
          <iframe
            ref={iframeRef}
            className="flex-1 w-full border border-(--border-color) rounded-lg min-h-[600px]"
            title="Storefront Preview"
            sandbox="allow-scripts"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-(--text-dark)">HTML</label>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              className="flex-1 min-h-[500px] font-mono text-sm border border-(--border-color) rounded-lg p-3 bg-(--bg-surface) text-(--text-dark) resize-none focus:outline-none focus:ring-2 focus:ring-(--primary-blue)"
              spellCheck={false}
              placeholder="Write your HTML here..."
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-(--text-dark)">CSS</label>
            <textarea
              value={css}
              onChange={(e) => setCss(e.target.value)}
              className="flex-1 min-h-[500px] font-mono text-sm border border-(--border-color) rounded-lg p-3 bg-(--bg-surface) text-(--text-dark) resize-none focus:outline-none focus:ring-2 focus:ring-(--primary-blue)"
              spellCheck={false}
              placeholder="Write your CSS here..."
            />
          </div>
        </div>
      )}
    </div>
  );
}

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Shop</title>
</head>
<body>
  <header>
    <h1 id="shop-name"></h1>
  </header>

  <main>
    <div id="product-grid"></div>
  </main>

  <script>
    // window.SHOPPILOT is injected by the server before this script runs
    document.getElementById('shop-name').textContent = window.SHOPPILOT.shop.name;

    const grid = document.getElementById('product-grid');
    window.SHOPPILOT.products.forEach(function(p) {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML =
        '<h2>' + p.name + '</h2>' +
        '<p>' + p.description + '</p>' +
        '<p class="price">From $' + p.minPrice.toFixed(2) + '</p>' +
        '<span class="stock">' + (p.inStock ? 'In stock' : 'Out of stock') + '</span>';
      grid.appendChild(card);
    });
  </script>
</body>
</html>`;

const DEFAULT_CSS = `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, sans-serif; max-width: 960px; margin: 0 auto; padding: 24px; color: #1a1a1a; }
header { margin-bottom: 32px; }
h1 { font-size: 2rem; font-weight: 700; }
#product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
.product-card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 18px; }
.product-card h2 { font-size: 1.1rem; font-weight: 600; margin-bottom: 8px; }
.product-card p { font-size: 0.9rem; color: #6b7280; margin-bottom: 8px; }
.price { font-weight: 700; color: #111827; }
.stock { font-size: 0.8rem; color: #16a34a; }`;
