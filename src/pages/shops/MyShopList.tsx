import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { shopService } from '@/services/shop.service';
import { Shop } from '@/models/shop.model';
import { Card } from '@/components/ui/card';
import { Store } from 'lucide-react';

export default function MyShopList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const clientId = user?.clientId;

  useEffect(() => {
    if (!clientId) return;
    shopService
      .listMine(clientId)
      .then((result) => setShops(result.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [clientId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-(--text-dark)">My Shops</h1>
        <p className="text-(--text-medium)">Shops assigned to you</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        </div>
      ) : shops.length === 0 ? (
        <Card className="p-12 text-center">
          <Store className="h-12 w-12 mx-auto text-(--text-light) mb-4" />
          <p className="text-(--text-medium)">No shops are assigned to you yet.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shops.map((shop) => (
            <button
              key={shop.id}
              onClick={() => navigate(`/products?shopId=${shop.id}`)}
              className="bg-(--bg-surface) border border-(--border-color) rounded-xl p-5 text-left hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-(--text-dark)">{shop.name}</h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    shop.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {shop.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-sm text-(--text-medium)">{shop.address || 'No address'}</p>
              <p className="text-xs text-(--text-light) mt-3">Click to view products →</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
