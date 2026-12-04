"use client";

import { useState } from "react";
/**
 * The form sends the product details.
 * The API assigns the product to the signed-in seller's store,
 * and Prisma supplies 'stock:0' and 'isActive:false' when those fields are omitted from the database write.
 */
export default function ProductForm({ categories }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  /** 'const form = event.currentTarget' and Event Propagation
   *  Event Propagation describes how an event travels through the elements on the page.
   *  You attached the handler function to the form with '<form onSubmit={handleSubmit}'
   *  Inside 'handleSubmit' function, 'event.currentTarget' is the '<form>' element, because that's where the async handler function is attached.
   */
  async function handleSubmit(event) {
    // Prevents the browser's normal form submission so our 'fetch()' call can handle it.
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    // This asks the browser to collect the form's current values.
    const fields = new FormData(form);
    /** Building the 'details object'
     *  The left side, for example 'price', is the property name that our API and service expect.
     *  The right side reads the form entry named "price"
     */
    const details = {
      name: fields.get("name"),
      price: fields.get("price"),
      categoryId: fields.get("categoryId"),
      description: fields.get("description"),
      stock: fields.get("stock"),
    };

    setIsSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        const apiError = result?.error;
        const errorMessage =
          typeof apiError === "string" ? apiError : apiError?.message;

        setError(errorMessage ?? "Could not create the product.");
        return;
      }
      form.reset();
      setMessage("Product saved as inactive.");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      {/* The response controls what happens to the form.
       * The fieldset is disabled while saving
       * Success clears the fields
       * An error keeps the entered values and displays the server's message. */}
       
      <fieldset disabled={isSubmitting} className="grid gap-4"> {/*<fieldset> is an HTML element that groups related form controls. 
       When 'isSubmitting' becomes true, the browser disables the inputs, dropdown and submit button inside it. */}
        <label className="grid gap-1">
          Product name
          <input name="name" required className="rounded border p-2" />
        </label>

        <label className="grid gap-1">
          Price
          <input
            name="price"
            type="text"
            inputMode="decimal"
            required
            className="rounded border p-2"
          />
        </label>
        
        {/* The server page(/seller/products/new/page.jsx) passes 'categories' as an array of objects with 'id' and 'name'.
          * '.map()' turns each object into one '<option>'.
          * For example, '{ id: "cat-123", name: "Books" }' produces an option with three distinct pieces:
          * 1. key={category.id} 2. value = {category.id} 3.{category.name}

          * So when the seller selects 'Books', 'fields.get("categoryId")' gives you 'cat-123',
          * and the service uses that ID to look up the category.
        */}

        <label className="grid gap-1">
          Category
          <select
            name="categoryId"
            defaultValue=""
            required
            className="rounded border p-2"
          >
            <option value="" disabled>
              Choose a category
            </option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {" "}
                {/*Its 'value' is that 'fields.get("categoryId")' reads */}
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1">
          Stock(Optional)
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            className="rounded border p-2"
          />
        </label>

        <button type="submit" className="rounded border p-2">
          {isSubmitting ? "Saving..." : "Add product"}
        </button>
      </fieldset>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
    </form>
  );
}
