/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from 'react';
import type { MenuItem } from '../types';

export interface CartItem extends MenuItem {
    quantity: number;
}

interface CartContextValue {
    items: CartItem[];
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    addItem: (menuItem: MenuItem, qty?: number) => void;
    removeItem: (id: number) => void;
    toggleItem: (menuItem: MenuItem) => void;
    isInCart: (id: number) => boolean;
    updateQty: (id: number, delta: number) => void;
    clearCart: () => void;
    count: number;
    subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const addItem = (menuItem: MenuItem, qty = 1) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.id === menuItem.id);
            if (existing) {
                return prev.map((i) =>
                    i.id === menuItem.id ? { ...i, quantity: i.quantity + qty } : i
                );
            }
            return [...prev, { ...menuItem, quantity: qty }];
        });
    };

    const removeItem = (id: number) => {
        setItems((prev) => prev.filter((i) => i.id !== id));
    };

    const isInCart = (id: number) => items.some((i) => i.id === id);

    const toggleItem = (menuItem: MenuItem) => {
        setItems((prev) => {
            const exists = prev.some((i) => i.id === menuItem.id);
            return exists
                ? prev.filter((i) => i.id !== menuItem.id)
                : [...prev, { ...menuItem, quantity: 1 }];
        });
    };

    const updateQty = (id: number, delta: number) => {
        setItems((prev) =>
            prev
                .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
                .filter((i) => i.quantity > 0)
        );
    };

    const clearCart = () => setItems([]);

    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                items,
                isOpen,
                setIsOpen,
                addItem,
                removeItem,
                toggleItem,
                isInCart,
                updateQty,
                clearCart,
                count,
                subtotal,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
}