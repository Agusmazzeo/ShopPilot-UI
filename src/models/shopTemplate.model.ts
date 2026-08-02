export interface ShopTemplate {
  id: string;
  clientId: string;
  shopId: string;
  htmlContent: string;
  cssContent: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaveTemplateRequest {
  htmlContent: string;
  cssContent: string;
}
