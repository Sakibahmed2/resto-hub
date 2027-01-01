import { Outlet } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';
import CartDrawer from '../components/shared/CartDrawer';

export default function PublicLayout() {
    return (
        <>
            <Navbar />
            <CartDrawer />
            <Outlet />
        </>
    );
}