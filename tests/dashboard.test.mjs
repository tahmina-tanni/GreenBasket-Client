import assert from "node:assert/strict";
import { test } from "node:test";
import { dayLabel, niceMax, percentOf } from "../src/lib/chart.ts";
import { imageFileError, imageUrlError } from "../src/lib/imageFile.ts";
import { parseLimit, parsePage, toQuery, updateQuery } from "../src/lib/query.ts";
import { productFormSchema, toProductInput } from "../src/lib/validation/dashboard.ts";

const product = (overrides = {}) => ({
  name: "Organic Bananas",
  category: "c1",
  description: "Sweet, naturally ripened bananas.",
  images: ["https://images.example.com/a.jpg"],
  unit: "dozen",
  unitQuantity: "1",
  price: "120",
  discountPrice: "",
  stock: "50",
  lowStockThreshold: "10",
  isActive: true,
  isFeatured: false,
  ...overrides,
});
const errorsOf = (values) =>
  (productFormSchema.safeParse(values).error?.issues ?? []).map((issue) => issue.path[0]);

test("changing a filter returns to the first page and drops empty values", () => {
  const current = new URLSearchParams("search=rice&status=paid&page=4");
  assert.equal(updateQuery(current.entries(), { status: "" }), "?search=rice");
  assert.equal(updateQuery(current.entries(), { page: 5 }), "?search=rice&status=paid&page=5");
  assert.equal(updateQuery(current.entries(), { page: 1 }), "?search=rice&status=paid");
  assert.equal(updateQuery([], { search: "" }), "");
  assert.equal(
    toQuery({ a: 0, b: false, c: undefined, d: null, e: "x y&z" }),
    "?a=0&b=false&e=x+y%26z",
  );
});

test("an invalid page in the URL falls back to the first page", () => {
  for (const value of [null, "", "0", "-2", "1.5", "abc", "99999999"]) {
    assert.equal(parsePage(value), 1);
  }
  assert.equal(parsePage("7"), 7);
});

test("an invalid limit falls back to the page default and valid limits are kept", () => {
  for (const value of [null, "", "0", "-1", "1.5", "abc", "999", "51"]) {
    assert.equal(parseLimit(value, 10), 10);
  }
  assert.equal(parseLimit("2", 10), 2);
  assert.equal(parseLimit("10", 10), 10);
  assert.equal(parseLimit("50", 10), 50);
  assert.equal(parseLimit(undefined, 15), 15);
});

test("page 2 uses the requested limit and filter changes reset to page 1", () => {
  // Regression: UI must respect the URL limit (default 10) so page 2 fetches the right slice.
  const pageTwo = new URLSearchParams("page=2&limit=2");
  assert.equal(parsePage(pageTwo.get("page")), 2);
  assert.equal(parseLimit(pageTwo.get("limit"), 10), 2);
  assert.equal(
    toQuery({ search: "", status: "", paymentStatus: "", paymentMethod: "", page: 2, limit: 2 }),
    "?page=2&limit=2",
  );

  // Changing a filter/search resets page but keeps other params intact.
  const filtered = new URLSearchParams("search=old&status=pending&page=2&limit=2");
  assert.equal(
    updateQuery(filtered.entries(), { search: "A46FC8" }),
    "?search=A46FC8&status=pending&limit=2",
  );
  assert.equal(
    updateQuery(filtered.entries(), { status: "confirmed" }),
    "?search=old&status=confirmed&limit=2",
  );
  assert.equal(
    updateQuery(filtered.entries(), { paymentStatus: "paid" }),
    "?search=old&status=pending&limit=2&paymentStatus=paid",
  );

  // Clearing filters removes them and the page.
  assert.equal(updateQuery(filtered.entries(), { search: "", status: "" }), "?limit=2");
});

test("page 1 and empty-result requests build clean queries", () => {
  assert.equal(
    toQuery({ search: "", status: "", paymentStatus: "", paymentMethod: "", page: 1, limit: 10 }),
    "?page=1&limit=10",
  );
  assert.equal(
    updateQuery(new URLSearchParams("page=2&limit=10").entries(), { page: 1 }),
    "?limit=10",
  );
  assert.equal(updateQuery([], { search: "no-match" }), "?search=no-match");
});

function adminListQuery(url, fields) {
  const params = new URLSearchParams(url.split("?")[1] ?? "");
  const filters = Object.fromEntries(fields.map((field) => [field, params.get(field) ?? ""]));
  return {
    filters: {
      ...filters,
      page: parsePage(params.get("page")),
      limit: parseLimit(params.get("limit"), 15),
    },
    query: toQuery({
      ...filters,
      page: parsePage(params.get("page")),
      limit: parseLimit(params.get("limit"), 15),
    }),
  };
}

test("admin orders pagination uses URL page and limit", () => {
  const fields = ["search", "status", "paymentStatus", "paymentMethod"];
  assert.equal(adminListQuery("/dashboard/orders", fields).query, "?page=1&limit=15");
  assert.equal(adminListQuery("/dashboard/orders?page=1&limit=2", fields).query, "?page=1&limit=2");
  assert.equal(adminListQuery("/dashboard/orders?page=2&limit=2", fields).query, "?page=2&limit=2");
  assert.equal(
    adminListQuery("/dashboard/orders?status=confirmed&paymentMethod=stripe&page=2&limit=2", fields)
      .query,
    "?status=confirmed&paymentMethod=stripe&page=2&limit=2",
  );
  const filtered = new URLSearchParams("status=confirmed&paymentMethod=stripe&page=2&limit=2");
  assert.equal(
    updateQuery(filtered.entries(), { status: "delivered" }),
    "?status=delivered&paymentMethod=stripe&limit=2",
  );
  assert.equal(updateQuery(filtered.entries(), { paymentMethod: "" }), "?status=confirmed&limit=2");
});

test("admin transactions pagination uses URL page and limit", () => {
  const fields = ["search", "status", "method"];
  assert.equal(adminListQuery("/dashboard/transactions", fields).query, "?page=1&limit=15");
  assert.equal(
    adminListQuery("/dashboard/transactions?page=1&limit=2", fields).query,
    "?page=1&limit=2",
  );
  assert.equal(
    adminListQuery("/dashboard/transactions?page=2&limit=2", fields).query,
    "?page=2&limit=2",
  );
  assert.equal(
    adminListQuery("/dashboard/transactions?status=paid&method=stripe&page=2&limit=2", fields)
      .query,
    "?status=paid&method=stripe&page=2&limit=2",
  );
  const filtered = new URLSearchParams("status=paid&method=stripe&page=2&limit=2");
  assert.equal(
    updateQuery(filtered.entries(), { method: "cod" }),
    "?status=paid&method=cod&limit=2",
  );
  assert.equal(adminListQuery("/dashboard/transactions?page=2&limit=51", fields).filters.limit, 15);
});

test("image files are checked for type and size before uploading", () => {
  const MB = 1024 * 1024;
  assert.equal(imageFileError({ type: "image/png", size: 5 * MB }), null);
  assert.match(imageFileError({ type: "image/png", size: 5 * MB + 1 }), /5 MB or smaller/);
  assert.match(imageFileError({ type: "image/svg+xml", size: 10 }), /JPG, PNG, WEBP or AVIF/);
  assert.match(imageFileError({ type: "application/pdf", size: 10 }), /JPG, PNG, WEBP or AVIF/);
  assert.match(imageFileError({ type: "image/jpeg", size: 0 }), /empty/);
});

test("image addresses must be https and not repeat", () => {
  assert.equal(imageUrlError("https://images.example.com/a.jpg"), null);
  for (const value of ["", "a.jpg", "http://example.com/a.jpg", "javascript:alert(1)"]) {
    assert.match(imageUrlError(value), /https:\/\//);
  }
  assert.match(imageUrlError("https://a.co/1.jpg", ["https://a.co/1.jpg"]), /already added/);
});

test("the product form applies the API's price and stock rules", () => {
  assert.deepEqual(errorsOf(product()), []);
  assert.deepEqual(errorsOf(product({ discountPrice: "99.50" })), []);
  for (const discountPrice of ["120", "150", "0", "abc", "9.999"]) {
    assert.deepEqual(errorsOf(product({ discountPrice })), ["discountPrice"]);
  }
  assert.deepEqual(errorsOf(product({ price: "" })), ["price"]);
  assert.deepEqual(errorsOf(product({ price: "12.345" })), ["price"]);
  assert.deepEqual(errorsOf(product({ stock: "1.5" })), ["stock"]);
  assert.deepEqual(errorsOf(product({ stock: "-1" })), ["stock"]);
  assert.deepEqual(errorsOf(product({ images: [] })), ["images"]);
});

test("form text becomes numbers, and an empty sale price removes the discount", () => {
  const input = toProductInput(product({ price: "99.50" }));
  assert.equal(input.price, 99.5);
  assert.equal(input.stock, 50);
  assert.equal(input.discountPrice, null);
  assert.equal(toProductInput(product({ discountPrice: "80" })).discountPrice, 80);
});

test("chart helpers give readable axes, shares and days", () => {
  assert.deepEqual([0, 7, 21, 820.5, 1000].map(niceMax), [1, 10, 25, 1000, 1000]);
  assert.equal(percentOf(1, 3), 33);
  assert.equal(percentOf(0, 0), 0);
  assert.equal(dayLabel("2026-12-05"), "5 Dec");
});
