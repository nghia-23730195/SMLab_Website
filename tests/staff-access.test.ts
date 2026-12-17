import test from "node:test";
import assert from "node:assert/strict";
import { hasStaffPermission, operationPermission } from "../src/lib/staff-access";
import { productPublicationError } from "../src/lib/publication";

test("Staff changes require an active account and current module permission", () => {
  const account = { status:"ACTIVE", role:{code:"OPERATIONS", permissions:'["m11:write","m07:read"]'} };
  const allows = (name:string) => hasStaffPermission(account,"OPERATIONS",operationPermission.get(name));
  assert.ok(allows("inventory"));
  for(const name of ["printJob","cms","automation","unknown","__proto__"]) assert.equal(allows(name),false);
  assert.equal(hasStaffPermission(account,"OPERATIONS","m07:write"),false);
  assert.equal(hasStaffPermission(account,"SUPER_ADMIN","m11:write"),false);
  account.status="DISABLED";
  assert.equal(allows("inventory"),false);
  assert.equal(hasStaffPermission(null,"SUPER_ADMIN","m11:write"),false);
});

test("Component publication requires a sale price", () => {
  const item={category:"COMPONENT", name:"LED", summary:"Đèn LED", imageUrl:"/images/led.webp"};
  assert.ok(productPublicationError({...item,priceVnd:0}));
  assert.equal(productPublicationError({...item,priceVnd:2000}),null);
});
