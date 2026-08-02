import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { ProductList, ProductForm, ProductDetail } from './pages/products';
import { SalesOrderList, SalesOrderForm, SalesOrderDetail } from './pages/sales-orders';
import { PurchaseOrderList, PurchaseOrderForm, PurchaseOrderDetail } from './pages/purchase-orders';
import { InventoryList } from './pages/inventory';
import { CustomerList, CustomerForm } from './pages/customers';
import { SupplierList, SupplierForm } from './pages/suppliers';
import { ClientList, ClientForm, ClientDetail } from './pages/clients';
import { Settings } from './pages/settings';
import { ShopList, ShopForm, ShopDetail, ShopStorefront } from './pages/shops';
import MyShopList from './pages/shops/MyShopList';
import { UserList, UserForm, UserDetail } from './pages/users';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'products',
        children: [
          { index: true, element: <ProductList /> },
          { path: 'new', element: <ProductForm /> },
          { path: ':id', element: <ProductDetail /> },
          { path: ':id/edit', element: <ProductForm /> },
        ],
      },
      {
        path: 'sales-orders',
        children: [
          { index: true, element: <SalesOrderList /> },
          { path: 'new', element: <SalesOrderForm /> },
          { path: ':id', element: <SalesOrderDetail /> },
          { path: ':id/edit', element: <SalesOrderForm /> },
        ],
      },
      {
        path: 'purchase-orders',
        children: [
          { index: true, element: <PurchaseOrderList /> },
          { path: 'new', element: <PurchaseOrderForm /> },
          { path: ':id', element: <PurchaseOrderDetail /> },
          { path: ':id/edit', element: <PurchaseOrderForm /> },
        ],
      },
      {
        path: 'inventory',
        children: [
          { index: true, element: <InventoryList /> },
        ],
      },
      {
        path: 'customers',
        children: [
          { index: true, element: <CustomerList /> },
          { path: 'new', element: <CustomerForm /> },
          { path: ':id/edit', element: <CustomerForm /> },
        ],
      },
      {
        path: 'suppliers',
        children: [
          { index: true, element: <SupplierList /> },
          { path: 'new', element: <SupplierForm /> },
          { path: ':id/edit', element: <SupplierForm /> },
        ],
      },
      {
        path: 'shops',
        children: [
          { index: true, element: <ShopList /> },
          { path: 'new', element: <ShopForm /> },
          { path: ':id', element: <ShopDetail /> },
          { path: ':id/edit', element: <ShopForm /> },
          { path: ':id/storefront', element: <ShopStorefront /> },
        ],
      },
      {
        path: 'my-shops',
        element: <MyShopList />,
      },
      {
        path: 'users',
        children: [
          { index: true, element: <UserList /> },
          { path: 'new', element: <UserForm /> },
          { path: ':id', element: <UserDetail /> },
          { path: ':id/edit', element: <UserForm /> },
        ],
      },
      {
        path: 'clients',
        children: [
          { index: true, element: <ClientList /> },
          { path: 'new', element: <ClientForm /> },
          { path: ':id', element: <ClientDetail /> },
          { path: ':id/edit', element: <ClientForm /> },
        ],
      },
      {
        path: 'settings',
        element: <Settings />,
      },
    ],
  },
]);
