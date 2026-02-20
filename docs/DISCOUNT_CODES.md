# Discount codes

## Do I need a mapping table?

**No.** The discount amount is not stored in a separate mapping table. It works like this:

1. **`discount_codes`** – One row per code. Each row defines:
   - **`discount_type`**: `'percentage'` or `'fixed'`
   - **`discount_value`**: the percentage (e.g. `20` = 20%) or fixed amount in currency (e.g. `10` = £10 off)

2. **When a trip is created** with a code, the app calls `validateDiscountCode(code, payment_amount)` which:
   - Looks up the code in `discount_codes`
   - Computes **how much off** from that one row:
     - **Percentage:** `discount_amount = payment_amount × (discount_value / 100)`
     - **Fixed:** `discount_amount = min(discount_value, payment_amount)`
   - Returns `final_amount = payment_amount - discount_amount`

3. **`trips`** stores the result: `discount_code`, `discount_amount`, `discount_percentage`, `final_amount`.

4. **`discount_redemptions`** is a log of “this trip used this code for this amount” (for analytics and enforcing `max_uses`). It does not define “how much”; it records what was applied.

So: **one table of codes (with type + value), compute at apply time, store the result on the trip and in redemptions.** No code↔amount mapping table needed.

---

## How to add a discount code

After running the migration that creates `discount_codes`, insert rows. You can do this in the Supabase **SQL Editor** or via the Table Editor.

### Example: 20% off

```sql
INSERT INTO discount_codes (code, discount_type, discount_value, max_uses, valid_until)
VALUES ('SKI20', 'percentage', 20, 100, '2026-12-31 23:59:59+00');
```

- **Takes off:** 20% of the trip total (e.g. £10 trip → £2 off → £8 final).

### Example: £10 off (fixed)

```sql
INSERT INTO discount_codes (code, discount_type, discount_value, max_uses, valid_until)
VALUES ('TENOFF', 'fixed', 10, 50, '2026-12-31 23:59:59+00');
```

- **Takes off:** £10, or the full trip amount if the trip is less than £10 (e.g. £5 trip → £5 off → £0 final).

### Example: Unlimited uses, no end date

```sql
INSERT INTO discount_codes (code, discount_type, discount_value)
VALUES ('LAUNCH50', 'percentage', 50);
```

- **Takes off:** 50% of the trip total. No `max_uses` or `valid_until`, so it works until you set `is_active = false`.

### Columns

| Column          | Meaning |
|-----------------|--------|
| `code`          | The code string (e.g. `SKI20`). Stored uppercase. |
| `discount_type` | `'percentage'` or `'fixed'` |
| `discount_value`| Percentage (e.g. 20) or fixed amount in currency (e.g. 10) |
| `max_uses`      | Optional. Leave NULL for unlimited. |
| `current_uses`  | Set by the app/trigger when redemptions are inserted. |
| `is_active`     | Set to `false` to disable without deleting. |
| `valid_from`    | Optional. Defaults to now. |
| `valid_until`   | Optional. No end date if NULL. |

---

## Summary

- **No mapping table.** One row per code; amount off is computed from `discount_type` + `discount_value` when the user applies the code.
- **Add a code:** `INSERT` into `discount_codes` with `code`, `discount_type`, `discount_value`, and optional limits/dates.
- **Understanding how much it takes off:** For a given trip total, use the same logic as the app: percentage → `total * value / 100`; fixed → `min(value, total)`.
