// This page is for applicants viewing their own decisions.
// A customer can view a pending or rejected application, and an approved applicant can still view it after becoming a seller.

// We'll leave this as a server component by leaving out "use client". 
// That lets the page look up the session and query the database on the server.

// 'Link' is Next.js's component for navigating between pages. In this status page, it makes 'Sign in' clickable.
// Next.js renders 'Link' as a normal HTML '<a>' element. That gives users familiar browser behaviour like opening it in a new tab.
import Link from "next/link"; 
import NextAuth from "next-auth";
import { authOptions } from "@/auth";
import { getSellerApplicationByApplicantId } from "@/server/services/sellerApplication.service";

const { auth } = NextAuth(authOptions);

const statusLabels = {
    PENDING: "Pending review",
    APPROVED: "Approved review",
    REJECTED: "Rejected review",
}; 

// Next.js looks for a 'default' export in 'app/sell/status/page.jsx'.
// 'default' keyword below tells Next.js which component renders '/sell/status'.
export default async function MySellerApplication() {
    
        const session = await auth();
        // Use 'optional chaining(?)' to read the applicant ID.
        // When you're signed out, 'auth()' can return null.
        const applicantId = session?.user?.id;

        if(!applicantId) {
            return (
                <p>
                    <Link href="/login" className="underline">Sign in</Link> {" "}
                    to view your seller application status.
                </p>
            )
        };

        const application = await getSellerApplicationByApplicantId(applicantId);

        if(!application) {
            return (
                <main>
                    <h1>My Seller Application</h1>
                    <p>You have not submitted a seller application yet.</p>

                    {session.user.role === "CUSTOMER" && (
                        <Link href="/sell/apply" className="underline">
                            Apply to sell
                        </Link>
                    )}
                </main>
            );
        }

        return (
            <main>
                <h1>My Seller Application</h1>
                <p>Business name: {application.businessName}</p>
                <p>Status: {statusLabels[application.status]}</p>
                {application.status === "REJECTED" && application.rejectionReason && (
                    <p>Rejection Reason: {application.rejectionReason}</p>
                )}
            </main>
        )
    }
    
