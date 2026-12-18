import assert from "node:assert/strict";
import { test } from "node:test";
import { localNow } from "../src/common/dates.js";
import { slugify } from "../src/common/text.js";
import { loginSchema, registerSchema } from "../src/validationSchema/authValidation.schema.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../src/validationSchema/categoryValidation.schema.js";
import {
  createMenuSchema,
  rateMenuSchema,
  updateMenuSchema,
} from "../src/validationSchema/menuValidation.schema.js";
import { createOrderSchema } from "../src/validationSchema/orderValidation.schema.js";
import { createReservationSchema } from "../src/validationSchema/reservationValidation.schema.js";
import { updateSettingsSchema } from "../src/validationSchema/settingsValidation.schema.js";

const firstError = (schema, data) => schema.safeParse(data).error?.issues[0].message;
const ok = (schema, data) => assert.equal(firstError(schema, data), undefined);
const bad = (schema, data) => assert.notEqual(firstError(schema, data), undefined);

test("a new password needs 8 characters, an old one still logs in", () => {
  const user = { first_name: "Al", last_name: "Amin", email: "a@b.com" };

  ok(registerSchema, { ...user, password: "12345678" });
  bad(registerSchema, { ...user, password: "1234567" });
  ok(loginSchema, { email: "a@b.com", password: "123456" });
});

test("nobody can register as an admin", () => {
  const { data } = registerSchema.safeParse({
    first_name: "Al",
    last_name: "Amin",
    email: "a@b.com",
    password: "12345678",
    role: "admin",
  });

  assert.equal("role" in data, false);
});

test("categories need a name and a web link for the picture", () => {
  bad(createCategorySchema, {});
  bad(updateCategorySchema, {});
  bad(createCategorySchema, { name: "Pizza", imageUrl: "javascript:alert(1)" });
  ok(createCategorySchema, { name: "Pizza", imageUrl: "https://example.com/p.jpg" });
});

test("food items need a real picture", () => {
  const item = { name: "Kacchi", category: "Rice" };
  const fake = `data:image/png;base64,${Buffer.from("<svg/>").toString("base64")}`;

  assert.equal(firstError(createMenuSchema, item), "Please choose an image");
  assert.equal(
    firstError(createMenuSchema, { ...item, image: fake }),
    "Use a JPG, PNG or WEBP image",
  );
  bad(createMenuSchema, { ...item, imageUrl: "javascript:alert(1)" });
  bad(updateMenuSchema, {});
});

test("an order needs items and a known payment method", () => {
  const order = { customerName: "Rahim", phone: "01700000000" };
  const items = [{ itemId: "a".repeat(24), quantity: 1 }];

  assert.equal(firstError(createOrderSchema, { ...order, items: [] }), "Your cart is empty");
  ok(createOrderSchema, { ...order, items, paymentMethod: "bkash" });
  bad(createOrderSchema, { ...order, items, paymentMethod: "gold" });
});

test("a reservation needs a real date, time and number of guests", () => {
  const booking = {
    name: "Rahim",
    email: "r@b.com",
    phone: "01700000000",
    date: "2026-12-31",
    time: "19:30",
    guests: 4,
  };

  ok(createReservationSchema, booking);
  bad(createReservationSchema, { ...booking, date: "2026-02-30" });
  bad(createReservationSchema, { ...booking, time: "25:00" });
  bad(createReservationSchema, { ...booking, guests: 0 });
});

test("slugs are made from names", () => {
  assert.equal(slugify("  Fast Food & Drinks! "), "fast-food-drinks");
  assert.equal(slugify("বিরিয়ানি"), "বিরিয়ানি");
  assert.equal(slugify("!!!"), "");
});

test("the local clock is six hours ahead of UTC", () => {
  assert.equal(localNow(Date.parse("2026-12-17T19:30:00Z")), "2026-12-18T01:30");
});

test("a rating is a whole number from 1 to 5", () => {
  for (const stars of [1, 5]) assert.equal(rateMenuSchema.safeParse({ stars }).success, true);
  for (const stars of [0, 6, 4.5, "5", undefined]) {
    assert.equal(rateMenuSchema.safeParse({ stars }).success, false);
  }
});

test("a social link is empty or a web address", () => {
  ok(updateSettingsSchema, { facebook: "" });
  ok(updateSettingsSchema, { facebook: "https://facebook.com/hungrymania" });
  bad(updateSettingsSchema, { facebook: "hungrymania" });
  bad(updateSettingsSchema, { x: "javascript:alert(1)" });
});

test("the About page numbers are a number, with or without a plus", () => {
  ok(updateSettingsSchema, { yearsExperience: "10+", happyCustomers: "" });
  bad(updateSettingsSchema, { happyCustomers: "many" });
});
