import VendorNavbar from './VendorNavbar';

export default function VendorLayout({ children }) {
    return (
        <>
            <VendorNavbar />
            <main>{children}</main>
        </>
    );
}
