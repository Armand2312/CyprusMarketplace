import { prisma } from "@/lib/prisma";

import { submitStoreProducts } from "@/server/services/product.service";

import { NotFoundError } from "@/server/errors/NotFoundError";
import { ValidationError } from "@/server/errors/ValidationError";
import { handleApiError } from "@/server/utils/handleApiError";

import NextAuth from "next-auth";
import { authOptions } from "@/auth";
const { auth } = NextAuth(authOptions);

export async function GET() {
    try {
        const products = await prisma.product.findMany({
            where: { isActive: true},
            orderBy: {
                createdAt: "desc",
            }
        });
        return new Response(JSON.stringify(products), { status: 200 });
    } catch (error) {
        console.error("Error fetching products:", error);
        return new Response(JSON.stringify({ error: "Failed to fetch products" }), { status: 500 });
    }
}

// This route handler creates products!
export async function POST(request){
    try {
        // 'await' auth, it returns a promise.
        const session = await auth();

    if(!session?.user?.id) {
        return Response.json({ error: "Sign in to add a product." }, {
            status: 401
        });
    }

    if(session.user.role !== "SELLER") {
        return Response.json({ error: "You must be a seller in order to complete this process."}, {
            status: 403
        });
    }

    const sellerStore = await prisma.store.findUnique({
        where: { ownerId: session.user.id }, 
    });

    if(!sellerStore){
        throw new NotFoundError("You do not have a store yet.")
    }

    // The request body supplies the product details.
    const details = await request.json().catch(() => {
        throw new ValidationError("Request must be valid JSON.")
    });

    const product = await submitStoreProducts(sellerStore.id, details)
    return Response.json({ success:true, product }, { status: 201 });

    } catch(error) {
        // If the server throws a known error, 'handleApiError' converts it to an HTTP response the page can display.
        return handleApiError(error);
    }
}

