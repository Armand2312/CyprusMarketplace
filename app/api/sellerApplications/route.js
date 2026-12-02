// Route Handler
// Who can make this request, and what HTTP response should they get?
// Checks the session and admin role before querying the DB. Returns 200, 401, or 403 depending on the result.
import { prisma } from "@/lib/prisma";
// Add these imports and initialize 'auth' check above 'GET' request, as we did in the approval and rejection routes.
import NextAuth from "next-auth";
import { authOptions } from "@/auth";
import { ValidationError } from "@/server/errors/ValidationError";
import { handleApiError } from "@/server/utils/handleApiError";
import { submitSellerApplication } from "@/server/services/sellerApplication.service";

const { auth } = NextAuth(authOptions);
export async function GET() {
    try {
        const session = await auth();
        if(!session?.user) {
            return Response.json({ error: "Sign in to view seller application." }, {
                status: 401,
            })
        }
        if(session.user.role !== "ADMIN") {
            return Response.json({ error: "Only admins can view seller application."}, {
                status: 403
            })
        }
        const sellerApplications = await prisma.sellerApplication.findMany({
            orderBy: {
                createdAt: "desc",
            }
        });
        return new Response(JSON.stringify(sellerApplications), { status: 200 })
    } catch (error) {
        console.error("Error fetching seller applications:", error);
        return new Response(JSON.stringify({ error: "Failed to fetch seller applications" }), { status: 500 });
    }
}

export async function POST(request){
    try {
        const session = await auth();
        // We use '?' because 'auth()' can return 'null' when someone is signed out.
        if(!session?.user){
            return Response.json({ error: "Sign in to create seller applications."}, { status: 401 });
        }
        if(session.user.role !== "CUSTOMER") {
            return Response.json({ error: "Only customers can create seller applications."}, { status: 403 });
        }
        const details = await request.json().catch(() => {
            throw new ValidationError("Request body must be valid JSON");
        });
        // 'session.user.id' identifies the applicant(comes from the session), and 'details' contains the business fields(come from the form).
        const application = await submitSellerApplication(session.user.id, details);
        return Response.json({ success: true, application }, { status: 201 });
    } catch(error) {
         // If the server throws a known error, 'handleApiError' converts it to an HTTP response the page can display.
         // So validation and duplicate submissions return '400' and '409'.
        return handleApiError(error);
    }
}