import NextAuth from "next-auth";
import { authOptions } from "@/auth";
import Link from "next/link";
import ProductForm from "./ProductForm";

const { auth } = NextAuth(authOptions);

import { prisma } from "@/lib/prisma"; // Existing Prisma Client

export default async function NewSellerProduct(){
    const session = await auth();

    const userId = session?.user?.id;

    if(!userId) {
        return (
            <Link href="/login" className="underline">You are not authenticated. Click here to sign in!</Link>
        );
    }

    if(session.user.role !== "SELLER"){
        return (
            <Link href="/sell/status" className="underline">You are not a verified seller.</Link>
        )
    }

    const store = await prisma.store.findUnique({
        where: { ownerId: userId }, 
    });

    if(!store) {
        return (
            <main>
                <h1>My Store</h1>
                <p>You do not have a store yet.</p>
                <Link href="/sell/status" className="underline">View your seller application status.</Link>
            </main>
        )
    }

    // Use 'findMany' method because the seller can choose from several categories.
    const categories = await prisma.category.findMany({
        where: { isActive: true},
        select: { id: true, name: true }, // Because the form only needs each category's ID and display name.
        orderBy: { name: "asc" },
    });

    return(
        <main>
        <h1>Add a product to {store.name}</h1>
        {categories.length === 0 ? (
            <p>No active categories are available.</p>
        ) : (
            <ProductForm categories={categories} /> // "categories={categories}" passes the array from your server page into the form.
        )}
        </main>
    );
}