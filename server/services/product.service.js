import { prisma } from "@/lib/prisma";
import { ValidationError } from "../errors/ValidationError";
import { NotFoundError } from "../errors/NotFoundError";

// takes a store ID and the information for one new product.
// 'storeId' tells the service which store will own the product.
// 'details' contains the fields the seller enters.
export async function submitStoreProducts(storeId, details) {
  if (!storeId) {
    throw new ValidationError("StoreID is not found!");
  }

  /** The expression 'details ?? {}' means use 'details' if it has a value other than 'null' or 'undefined'.
   *  Otherwise, use an empty object.
   *  The '??' operator uses its right-hand side only when the left-hand side is 'null' or 'undefined'.
   *  If the caller omits 'details' or passes 'null', the expression falls back to '{}'.
   */
  const { name, price, categoryId, description, stock } = details ?? {}; // Object destructuring: Creating local variables with the same names as the properties.

  if (typeof name !== "string" || name.trim().length === 0) {
    throw new ValidationError("Product name is required.");
  }

  const priceText = typeof price === "string" ? price.trim() : "";

  // The pattern allows one to eight digits before the decimal point,
  // and if there's a decimal point, one or two digits after it.
  // That fits our 'Decimal(10,2)' column in the prisma schema.
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(priceText) || Number(priceText) <= 0) {
    throw new ValidationError(
      "Enter a positive price with up to two decimal places.",
    );
  }

  if(typeof categoryId !== "string" || categoryId.trim().length === 0) {
    throw new ValidationError("Category ID must be entered.");
  }

  const productCategory = await prisma.category.findUnique({
    where: {
        id: categoryId.trim(), // We also trim here so we query with the same trimmed value that we've previously validated. 
    }
  });

  
  /** The order matters here:
   *  Prisma return 'null' when the ID does not match a category
   *  So handle that before reading '.isActive'.
   *  Each throw stops the function before it can create a product.
   */
  if(!productCategory) {
    throw new NotFoundError("Category was not found.")
  }

  if (!productCategory.isActive) {
    throw new ValidationError("Choose an active category.");
  }

  // Description is trimmed. If it's missing or blank, the service saves 'null'.
  if(description != null && typeof description !== "string") {
    throw new ValidationError("Description must be text.");
  }


  const stockText = typeof stock === "string" ? stock.trim() : stock;
  // 'stockWasOmitted' recors whether the field was blank or missing.
  const stockWasOmitted = stockText == null || stockText === ""; // Double quotes leaves 'stock' out of the DB write. Prisma supplies '0'.
  let stockQuantity;

  if(!stockWasOmitted) {
    stockQuantity = 
        typeof stockText === "string" && /^\d+$/.test(stockText)
            ? Number(stockText)
            : stockText;

    if (
        !Number.isInteger(stockQuantity) ||
        stockQuantity < 0 ||
        stockQuantity > 2_147_483_647
    ) {
        throw new ValidationError("Stock must be a whole number from 0 to 2_147_483_647.");
    }
  }

  // The 'data' object lists the exact fiels to write.
  const data = {
    storeId,
    categoryId: productCategory.id,
    name: name.trim(),
    price: priceText,
    description: description?.trim() || null,
  };

  if(!stockWasOmitted) {
    data.stock = stockQuantity;
  }

  /** This returns the database operation to the caller.
   *  The future API route can 'await' it to get the saved product.
   *  The distinction to remember:
   *  The API route will check 'who owns the store'.
   *  This service checks whether the product details are valid and saves them for the store it receives.
   */
  return prisma.product.create({ data });

}
