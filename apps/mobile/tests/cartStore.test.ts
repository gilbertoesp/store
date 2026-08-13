import { useCartStore } from '../src/store/cartStore';

describe('cartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('starts with an empty cart', () => {
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('adds items to the cart', () => {
    const { addItem } = useCartStore.getState();
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });
    addItem({ productId: '2', name: 'Product 2', price: '20.00' });

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(2);
    expect(items[0].quantity).toBe(1);
    expect(items[1].quantity).toBe(1);
  });

  it('increments quantity when the same product is added again', () => {
    const { addItem } = useCartStore.getState();
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it('removes an item from the cart', () => {
    const { addItem, removeItem } = useCartStore.getState();
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });
    removeItem('1');

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates the quantity of an item', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });
    updateQuantity('1', 3);

    expect(useCartStore.getState().items[0].quantity).toBe(3);
  });

  it('removes the item when quantity is updated to zero', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });
    updateQuantity('1', 0);

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('calculates the total from quantities and prices', () => {
    const { addItem, updateQuantity, getTotal } = useCartStore.getState();
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });
    addItem({ productId: '2', name: 'Product 2', price: '20.00' });
    updateQuantity('2', 2);

    expect(getTotal()).toBe(50);
  });

  it('clears all items from the cart', () => {
    const { addItem, clearCart } = useCartStore.getState();
    addItem({ productId: '1', name: 'Product 1', price: '10.00' });
    clearCart();

    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
