import NextAuth from "next-auth";
import { authOptions } from "@/auth";
import Link from "next/link";

const { auth } = NextAuth(authOptions);

import { prisma } from "@/lib/prisma"; // Existing Prisma Client

export default async function SellerPage() {
    const session = await auth();

    const userId = session?.user?.id;

    if(!userId) {
        return (
        <Link href="/login" className="underline">You are not authenticated. Click here to sign in!</Link>
        );
    }

    const store = await prisma.store.findUnique({
        where: { ownerId: userId },
    });

    if(!store) {
        return (
            <main>
                <h1>My Store</h1>
                <p>You do not have a store yet.</p>
                <Link href="/sell/status" className="underline">View your seller application status</Link>
            </main>
        );
    }

    const products = await prisma.product.findMany({
        where: { 
            storeId: store.id,
        },
        orderBy: {
            createdAt: "desc"
        }
    })

    if(!products) {
        return (
            <div>
            <h1>Your store is: {store.name}</h1>
            <Link href="/seller/products/new" className="underline">Click here to add new product.</Link>
            </div>
        )
    }

    return (
      <main>
        <section>
            <h2>My products</h2>

            {products.length === 0 ? (
                <p>You have not added any products yet.</p>
            ) : (
                <ul className="space-y-3">
                {/* Inside the list, '.map()' turns each product into one '<li>'. 'key = {product.id}' gives React a stable identifier for each item.*/}
                    {products.map((product) => (
                        <li key={product.id} className="rounded border p-3">
                            <h3>{product.name}</h3>
                            <p>Price: {product.price.toFixed(2)}</p>
                            <p>Stock: {product.stock}</p>
                            <p>Status: {product.isActive ? "Active" : "Inactive"}</p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
      </main>
    );
}