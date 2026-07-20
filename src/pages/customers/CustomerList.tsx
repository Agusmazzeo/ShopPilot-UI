import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { customerService } from '@/services/customer.service';
import { Customer } from '@/models/customer.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { CustomerTable } from '@/components/customers/CustomerTable';
import { Users, Plus, Search } from 'lucide-react';

export default function CustomerList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  const clientId = user?.clientId;

  useEffect(() => {
    if (clientId) {
      loadCustomers();
    }
  }, [clientId, page]);

  const loadCustomers = async () => {
    if (!clientId) return;

    try {
      setLoading(true);
      const result = await customerService.list(clientId, page, pageSize);
      setCustomers(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load customers', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!clientId) return;

    if (!searchQuery.trim()) {
      loadCustomers();
      return;
    }

    try {
      setLoading(true);
      const result = await customerService.search(clientId, searchQuery, page, pageSize);
      setCustomers(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Search failed', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (customerId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to delete this customer?')) return;

    try {
      await customerService.delete(clientId, customerId);
      toast.success('Customer deleted successfully');
      loadCustomers();
    } catch (error: any) {
      toast.error('Failed to delete customer', error.response?.data?.message);
    }
  };

  const handleView = (customerId: string) => {
    navigate(`/customers/${customerId}`);
  };

  const handleEdit = (customerId: string) => {
    navigate(`/customers/${customerId}/edit`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Customers</h1>
          <p className="text-(--text-medium)">Manage your customer database</p>
        </div>
        <Button onClick={() => navigate('/customers/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          New Customer
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
            <Input
              placeholder="Search customers by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-9"
            />
          </div>
          <Button onClick={handleSearch} variant="outline">
            Search
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Loading customers...</p>
          </div>
        </div>
      ) : customers.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No customers found</h3>
            <p className="text-(--text-medium) mb-4">
              {searchQuery ? 'Try a different search term' : 'Get started by adding your first customer'}
            </p>
            {!searchQuery && (
              <Button onClick={() => navigate('/customers/new')} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          <CustomerTable
            customers={customers}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

          {total > pageSize && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-(--text-medium)">
                Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} customers
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                  disabled={page * pageSize >= total}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
