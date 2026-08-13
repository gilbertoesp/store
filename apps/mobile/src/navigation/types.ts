export type RootStackParamList = {
  Catalog: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  Checkout: undefined;
  OrderConfirmation: { orderId: string; total: number };
};
