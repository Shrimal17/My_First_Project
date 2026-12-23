# E-commerce Checkout Test Plan

## Application Overview

Case Study 2 QA plan. Real UI coverage is separated from unsupported business rules that require mock/API simulation.

## Test Scenarios

### 1. 1. Requirement Analysis

**Seed:** `none`

#### 1.1. Functional requirements and support classification

**File:** `docs/test-plan.md`

**Steps:**
  1. Cover login, catalog and product selection, multiple distinct products, cart add/remove, checkout fields, displayed totals, confirmation, and logout.
    - expect: These are real-UI candidates only where SauceDemo exposes the behavior.
    - expect: Quantity controls, coupons, MUR shipping, stock, payments, idempotency, and order history are unsupported or clarification-required.
  2. Rate supplied rules by business risk.
    - expect: P1: checkout integrity, inventory, payment outcomes, duplicate-charge prevention.
    - expect: P2: coupons and shipping calculation accuracy.
    - expect: P2: order history and non-critical UI recovery.
    - expect: P3: sorting and presentation behavior.

### 2. 2. Assumptions and Clarification Questions

**Seed:** `none`

#### 2.1. Assumptions

**File:** `docs/test-plan.md`

**Steps:**
  1. Assume blank browser context, synthetic customer data, fixture users, and dynamic price reads.
    - expect: No cart or auth state is shared between tests.
    - expect: No product price or quantity is hardcoded.
    - expect: No shipping charge or MUR conversion is invented.
  2. Requires Clarification questions.
    - expect: Quantity model and permitted range.
    - expect: Which products are coupon-eligible and whether 10% applies before or after tax.
    - expect: Whether the MUR 5,000 threshold uses subtotal, discounted subtotal, or another value; free shipping applies only above MUR 5,000.
    - expect: Below-threshold shipping charge and the outcome at exactly MUR 5,000.
    - expect: Inventory reservation and concurrency behavior.
    - expect: Payment gateway states, timeout duration, and retry behavior.
    - expect: Whether a payment failure creates a failed or pending order record, and whether retry or cancellation is allowed to update that record.
    - expect: Idempotency key source and retention.
    - expect: Order-history fields and retention.
    - expect: Coupon validity, reuse, case sensitivity, and exact error behavior.
    - expect: Whether SauceDemo should be retained as demo coverage or replaced by a representative e-commerce application.

### 3. 3. Test Scenario Matrix

**Seed:** `none`

#### 3.1. Login and session scenarios

**File:** `docs/test-plan.md`

**Steps:**
  1. TC-L01 | Valid login | Positive | P1 | Inventory opens | Real UI
    - expect: standard_user and secret_sauce reach /inventory.html.
  2. TC-L02 | Invalid credentials | Negative | P1 | Authentication denied | Real UI
    - expect: Login remains visible and error is displayed.
  3. TC-L03 | Empty login fields | Boundary | P1 | Required-field validation | Real UI
    - expect: Missing username/password blocks login with the applicable message.
  4. TC-L04 | Locked-out user | Exception | P1 | Account rejected | Real UI
    - expect: Inventory is not opened and locked-out error is shown.
  5. TC-L05 | Logout | Recovery | P2 | Session ends | Real UI
    - expect: Login page is restored and protected inventory access is unavailable.

### 4. Test Scenario Matrix: catalog, cart, and checkout

**Seed:** `none`

#### 4.1. Catalog and cart scenarios

**File:** `docs/test-plan.md`

**Steps:**
  1. TC-P01 | Sort inventory | Positive | P2 | Sort option changes order | Real UI
    - expect: Names/prices read from the UI remain consistent and each sort option produces the intended order.
  2. TC-P02 | Product details | Positive | P2 | Selected details and controls display | Real UI
    - expect: Details correspond to selected product and Back to products works.
  3. TC-C01 | Add multiple distinct products | Positive | P1 | All products appear once | Real UI
    - expect: Cart entries and cart badge reflect the selected distinct products.
  4. TC-C02 | Remove cart item | Positive | P1 | Item and count update | Real UI
    - expect: Removed item disappears and summary/badge update.
  5. TC-C03 | Repeat add of same product | Boundary | P2 | No duplicate inventory entry | Real UI
    - expect: SauceDemo exposes Remove instead of a quantity increase; quantity semantics beyond this require clarification.
  6. TC-C04 | Quantity control boundary | Boundary/Negative | P1 | Valid quantities accepted; invalid rejected | Mock/API
    - expect: Zero, negative, decimal, and above-stock quantities follow the clarified model; stock never becomes negative.
  7. TC-CH01 | Complete checkout | Positive | P1 | Order-confirmation screen reached | Real UI
    - expect: Synthetic identity fields continue to overview and finish; confirmation is displayed.
  8. TC-CH02 | Missing checkout fields | Negative | P1 | Continuation blocked | Real UI
    - expect: Each missing required field produces validation and no advance.
  9. TC-CH03 | Cancel checkout | Recovery | P2 | Previous valid state restored | Real UI
    - expect: Cancel returns to supported prior page and cart items remain unchanged.
  10. TC-PR01 | Item subtotal, tax, total | Positive | P1 | UI arithmetic reconciles | Real UI
    - expect: Read product prices dynamically and independently calculate item subtotal, tax, and total from the selected fixture products without deriving expected values from the UI. The UI subtotal equals the independent sum, displayed tax equals the independently calculated tax, and displayed total equals the independently calculated final amount.

### 5. Test Scenario Matrix: coupons, shipping, inventory, and payment

**Seed:** `none`

#### 5.1. Mock/API scenarios

**File:** `docs/test-plan.md`

**Steps:**
  1. TC-CP01 | Valid eligible coupon | Positive | P1 | 10% applies only to eligible products | Mock/API
    - expect: Independently calculate the eligible subtotal, 10% discount, tax basis, and final total from fixture product prices and the clarified tax/eligibility rules. Eligible subtotal decreases by 10%; excluded products do not; tax and total match the independent calculation.
  2. TC-CP02 | Invalid/expired coupon | Negative | P1 | Coupon rejected | Mock/API
    - expect: Independently calculate the original payable amount without any coupon or shipping adjustment, then confirm no discount or shipping change occurs and a coupon error is returned.
  3. TC-CP03 | Coupon mixed and boundary carts | Boundary | P1 | Eligibility and threshold correct | Mock/API
    - expect: Excluded-only, eligible-only, and mixed carts follow clarified eligibility; exact threshold semantics are not invented.
  4. TC-SP01 | MUR 5,000 shipping boundary | Boundary | P1 | Free shipping applies only above the threshold | Mock/API
    - expect: Just below, exactly at MUR 5,000, and just above MUR 5,000 are tested using a clarified eligible-order basis. Exactly MUR 5,000 is not assumed to qualify for free shipping; the below-threshold charge and the outcome at exactly MUR 5,000 remain Requires Clarification.
  5. TC-IV01 | Available/unavailable stock | Positive/Negative | P1 | Only available stock confirms | Mock/API
    - expect: Unavailable items are rejected or reserved per clarified requirement, are never presented as confirmed, and stock never becomes negative.
  6. TC-IV02 | Concurrent stock race | Exception/Recovery | P1 | One outcome wins | Mock/API
    - expect: Concurrent requests prevent confirmation of unavailable stock. At most one order reserves the last available stock; the losing request is rejected or recovered without negative stock or a confirmed unavailable item.
  7. TC-PAY01 | Payment success | Positive | P1 | One charge and order | Mock/API
    - expect: One confirmed order and one charge exist.
  8. TC-PAY02 | Payment decline | Negative/Recovery | P1 | Declined payment outcome prevents false confirmation | Mock/API
    - expect: The cart remains recoverable and retry is safe. The system may or may not create a failed/pending order record; exact persistence behavior remains Requires Clarification. No successful charge or confirmed order is allowed unless the payment result is successful.
  9. TC-PAY03 | Payment timeout | Exception/Recovery | P1 | Pending/retry-safe state | Mock/API
    - expect: False success is avoided and status checks do not duplicate a charge or order.
  10. TC-PAY04 | Duplicate submit | Boundary/Recovery | P1 | Exactly one charge and order | Mock/API
    - expect: Same idempotency key returns original outcome; partial retry creates no duplicate.

### 6. Test Scenario Matrix: confirmation and history

**Seed:** `none`

#### 6.1. Order scenarios

**File:** `docs/test-plan.md`

**Steps:**
  1. TC-O01 | SauceDemo and mocked confirmation | Positive | P1 | Clear confirmation | Real UI + Mock/API
    - expect: Real UI shows THANK YOU FOR YOUR ORDER. Mocked target confirmation has a stable id and reconciled totals.
  2. TC-O02 | Order history | Positive/Negative | P2 | Confirmed orders appear once | Mock/API
    - expect: Only confirmed orders appear; failed/abandoned visibility follows clarification; duplicates do not create extra history entries.

### 7. 4. SauceDemo Supported Functionality

**Seed:** `none`

#### 7.1. Supported and unsupported behavior

**File:** `docs/test-plan.md`

**Steps:**
  1. Supported: login/logout, invalid credentials, locked-out fixture, inventory browsing/sorting/details, add/remove cart, checkout fields, overview arithmetic, finish, confirmation.
    - expect: Only these behaviors are suitable for direct real-UI tests.
  2. Unsupported: quantities, coupons, MUR shipping, stock APIs, payment, idempotency, and order history.
    - expect: These require mock/API simulation or clarification and must not be represented as SauceDemo support.

### 8. 5. Mock/API Simulation Requirements

**Seed:** `none`

#### 8.1. Deterministic mock boundaries

**File:** `docs/test-plan.md`

**Steps:**
  1. Mock coupon validation, shipping calculation, stock availability, payment success/decline/timeout, idempotency, confirmation, and history.
    - expect: Mocks return deterministic success, failure, timeout, boundary, and race states.
    - expect: Synthetic data only; no real payment or production endpoint.
    - expect: Invented eligibility lists, shipping fees, timeout durations, and stock counts are excluded until clarified.

### 9. 6. Recommended POM Structure

**Seed:** `none`

#### 9.1. Page objects and helpers

**File:** `docs/test-plan.md`

**Steps:**
  1. LoginPage, InventoryPage, ProductDetailPage, CartPage, CheckoutInformationPage, CheckoutOverviewPage, CheckoutCompletePage.
    - expect: Each object owns locators and actions for one page; assertions stay in tests or focused verification helpers.
  2. ApiSimulationFacade plus CouponFixtures, InventoryFixtures, PaymentFixtures, OrderFixtures.
    - expect: Mocks are isolated behind TypeScript interfaces/factories and are not mixed with page objects.

### 10. 7. Test Data Strategy

**Seed:** `none`

#### 10.1. Reusable synthetic fixtures

**File:** `docs/test-plan.md`

**Steps:**
  1. Use SauceDemo fixture users, synthetic customer names/postal codes, dynamic product names/prices, and unique mock order/payment identifiers.
    - expect: Fresh browser context per test.
    - expect: No hardcoded prices or quantities.
    - expect: Mock cart and stock state reset between tests.

### 11. 8. Risks and Limitations

**Seed:** `none`

#### 11.1. Prioritized risks

**File:** `docs/test-plan.md`

**Steps:**
  1. P1 risks.
    - expect: Checkout failure, inventory integrity, stock negatives, payment ambiguity, and duplicate charges/orders.
  2. P2 risks.
    - expect: Coupon and shipping business-rule interpretation, order confirmation persistence, and order history.
  3. P3 risks.
    - expect: Sorting and presentation details.
    - expect: Public demo availability and UI changes can affect real-UI tests.
    - expect: Mocked results do not prove a production backend works.
