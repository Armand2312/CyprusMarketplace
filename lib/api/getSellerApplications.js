// Client Helper Function
// Calls the API, returns the application array on success, and throws an error on failure.
// Shows a loading message, the application table, or an error.
export async function getSellerApplications() {
  const response = await fetch("/api/sellerApplications");

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.error ?? "Could not load seller applications.");
  }

  return response.json();
}